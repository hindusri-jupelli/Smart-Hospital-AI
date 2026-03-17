import api from "./api"

export interface User {
  id: string
  name: string
  email: string
  role?: string // admin | doctor | patient; comes from backend
  doctorId?: string // populated when a doctor logs in
}

export const authService = {

  async login(data: any) {
    const res = await api.post("/auth/login", data)
    return res.data
  },

  async register(data: any) {
    const res = await api.post("/auth/register", data)
    return res.data
  },

  logout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
  },

  getToken() {
    return localStorage.getItem("token")
  },

  getStoredUser() {
    const user = localStorage.getItem("user")
    if (!user) return null
    try {
      let parsed: any = JSON.parse(user)
      // unwrap wrappers
      if (parsed.data && parsed.data.user) parsed = parsed.data.user
      else if (parsed.user) parsed = parsed.user
      if (parsed && parsed._id) {
        parsed.id = parsed._id
        delete parsed._id
      }
      // ensure the object looks like a valid user; if not, drop it
      if (!parsed || !(parsed.id || parsed._id) || !parsed.role) {
        localStorage.removeItem("user")
        return null
      }
      return parsed
    } catch {
      return null
    }
  }

}