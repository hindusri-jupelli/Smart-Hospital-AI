import { createContext, useContext, useState, useEffect } from "react"
import { authService, User } from "../services/authService"

interface AuthContextType {
  user: User | null
  login: (data: any) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: any) {

  const [user, setUser] = useState(() => {
    try {
      // use helper to ensure _id -> id mapping
      return authService.getStoredUser()
    } catch {
      return null
    }
  })

  // derive authentication flag from presence of user
  const isAuthenticated = !!user

  // if a doctor user logs in and the backend didn't include a doctorId,
  // look it up so the dashboard can operate correctly
  useEffect(() => {
    if (user?.role === 'doctor' && !user.doctorId) {
      import("../services/doctorService").then(({ doctorService }) => {
        doctorService.getAllDoctors().then((list) => {
          const match = list.find((d) => d.name === user.name)
          if (match) {
            const updated = { ...user, doctorId: match.id }
            setUser(updated)
            localStorage.setItem("user", JSON.stringify(updated))
          }
        })
      })
    }
  }, [user])

  const normalizeUser = (raw: any) => {
    if (!raw) return null
    // unwrap common response wrappers
    if (raw.data) {
      if ((raw.data._id || raw.data.id) && !raw.data.user) {
        raw = raw.data
      } else if (raw.data.user) {
        raw = raw.data.user
      }
    } else if (raw.user) {
      raw = raw.user
    }

    // map _id -> id
    if (raw && raw._id) {
      raw.id = raw._id
      delete raw._id
    }

    // normalize role casing
    if (raw && raw.role) {
      raw.role = raw.role.toString().toLowerCase()
    }

    return raw
  }

  const login = async (data: any) => {
    const res = await authService.login(data)
    const token = res.token
    const userData = normalizeUser(res)

    if (token) {
      localStorage.setItem("token", token)
    }
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData))
    }

    setUser(userData)
  }

  const register = async (data: any) => {
    const res = await authService.register(data)
    const token = res.token
    const userData = normalizeUser(res)

    if (token) {
      localStorage.setItem("token", token)
    }
    if (userData) {
      localStorage.setItem("user", JSON.stringify(userData))
    }
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setUser(null)
  }

  // if another tab clears the token/user (e.g. due to 401 interceptor), sync state
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if ((e.key === "token" || e.key === "user") && !e.newValue) {
        setUser(null)
      }
    }
    window.addEventListener("storage", handleStorage)
    return () => window.removeEventListener("storage", handleStorage)
  }, [])

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    // this should never happen if the provider is mounted
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
