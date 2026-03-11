import { useAuthStore } from "@/store/authStore";
import { useLocation } from "react-router-dom";
import type { AppRoutes } from "@/types/navigationTypes";

const pageTitles: Record<AppRoutes, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard',    subtitle: 'Manage your motorcycle service business' },
  '/users':     { title: 'Users',        subtitle: 'Manage user accounts' },
  '/bookings':  { title: 'Appointments', subtitle: 'View and manage appointments' },
  '/products':  { title: 'Products',     subtitle: 'Manage your products' },
  '/services':  { title: 'Services',     subtitle: 'Manage your services' },
  '/gps':       { title: 'GPS Tracking', subtitle: 'Track motorcycles in real time' },
  '/login':     { title: 'Login',        subtitle: '' },
}

const TopBar: React.FC = () => {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()

  const currentPage = pageTitles[location.pathname as AppRoutes]
  const fullName = user ? `${user.firstname} ${user.lastname}` : ""
  const initial = user ? user.firstname.charAt(0).toUpperCase() : "?"

  return (
    <header style={{
      width: "100%",
      height: 80,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "0 20px",
      boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
      borderBottom: "1px solid rgba(255,255,255,0.2)"
    }}>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <h2 style={{ margin: 0 }}>{currentPage?.title}</h2>
        <span style={{ fontSize: 14, color: "#828181" }}>{currentPage?.subtitle}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <span>{user?.firstname}</span>
          <span style={{ fontSize: 12, color: "#828181" }}>{user?.role}</span>
        </div>
        <div style={{
          width: 30,
          height: 30,
          borderRadius: "50%",
          backgroundColor: "#2F398A",
          color: "#FFFFFF",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: 12,
          fontWeight: "bold",
        }}>
          {initial}
        </div>
      </div>

    </header>
  )
}

export default TopBar