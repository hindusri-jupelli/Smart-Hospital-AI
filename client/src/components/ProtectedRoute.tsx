import { Navigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

interface ProtectedRouteProps {
  children: any
  // one role or array of roles that are allowed to view the content
  roles?: string | string[]
}

export default function ProtectedRoute({ children, roles }: ProtectedRouteProps) {

  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    const from = location.pathname + location.search
    return (
      <Navigate
        to={`/login?redirect=${encodeURIComponent(from)}`}
        state={{ from: location }}
        replace
      />
    )
  }

  if (roles && user) {
    const allowed = Array.isArray(roles) ? roles : [roles]
    if (!allowed.includes(user.role)) {
      // unauthorized – redirect home (could show 403 page)
      return <Navigate to="/" replace />
    }
  }

  return children
}