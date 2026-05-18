import { Navigate } from "react-router-dom"
import { tokenUtils } from "@/utils/tokenUtils"
import { useAuthStore } from "@/store/authStore"

interface Props {
  children: React.ReactNode
}

const ProtectedRoute = ({ children }: Props) => {
  const user = useAuthStore((state) => state.user)
  const allowedRoles = ['admin', 'staff']

  // check if may token
  if (!tokenUtils.isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  // check if admin or staff lang — customer at mechanic hindi pwede!
  if (!user || !allowedRoles.includes(user.role)) {
    tokenUtils.clearAll()
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default ProtectedRoute
