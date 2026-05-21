import { Navigate } from "react-router-dom"
import { tokenUtils } from "@/utils/tokenUtils"
import { useAuthStore } from "@/store/authStore"

interface Props {
  children: React.ReactNode
}

const ProtectedRoute = ({ children }: Props) => {
  const user = useAuthStore((state) => state.user)
  const allowedRoles = ['admin']

  // check if may token
  if (!tokenUtils.isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  // only allow admin users — customers and mechanics are not allowed
  if (!user || !allowedRoles.includes(user.role)) {
    tokenUtils.clearAll()
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
