import { useNavigate } from 'react-router-dom'
import type { AppRoutes } from '@/types/navigationTypes'

const useAppNavigate = () => {
  const navigate = useNavigate()

  const goTo = (route: AppRoutes) => {
    navigate(route)
  }

  return { goTo }
}

export default useAppNavigate