import { useEffect, useRef, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useLocation } from "react-router-dom";
import type { AppRoutes } from "@/types/navigationTypes";
import useAppNavigate from "@/hooks/useAppNavigate";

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
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const location = useLocation()
  const { goTo } = useAppNavigate()
  const [isProfilePopoverOpen, setIsProfilePopoverOpen] = useState(false)
  const profilePopoverRef = useRef<HTMLDivElement | null>(null)

  const currentPage = pageTitles[location.pathname as AppRoutes]
  const initial = user ? user.firstname.charAt(0).toUpperCase() : "?"

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (!profilePopoverRef.current) return

      if (!profilePopoverRef.current.contains(event.target as Node)) {
        setIsProfilePopoverOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsProfilePopoverOpen(false)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [])

  const handleLogout = () => {
    clearAuth()
    localStorage.clear()
    setIsProfilePopoverOpen(false)
    goTo("/login")
  }

  return (
    <header style={{
      width: "100%",
      height: 80,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "0 24px",
      background: "rgba(255, 255, 255, 0.9)",
      backdropFilter: "blur(12px)",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.08)",
      borderBottom: "1px solid #E8E8EF"
    }}>

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <h2 style={{ margin: 0, color: "#111827", fontSize: 24, lineHeight: 1.1 }}>{currentPage?.title}</h2>
        <span style={{ fontSize: 14, color: "#6B7280" }}>{currentPage?.subtitle}</span>
      </div>

      <div ref={profilePopoverRef} style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
          <span style={{ fontWeight: 600, color: "#111827" }}>{user?.firstname}</span>
          <span style={{ fontSize: 12, color: "#6B7280", textTransform: "capitalize" }}>{user?.role}</span>
        </div>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={isProfilePopoverOpen}
          aria-label="Open profile menu"
          onClick={() => setIsProfilePopoverOpen((prev) => !prev)}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #2F398A 0%, #5560D8 100%)",
            color: "#FFFFFF",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            fontSize: 13,
            fontWeight: 700,
            border: "none",
            cursor: "pointer",
            boxShadow: "0 8px 18px rgba(47, 57, 138, 0.25)",
          }}
        >
          {initial}
        </button>

        {isProfilePopoverOpen && (
          <div style={{
            zIndex: 9999,
            position: "absolute",
            top: "calc(100% + 12px)",
            right: 0,
            minWidth: 220,
            borderRadius: 16,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 18px 40px rgba(15, 23, 42, 0.16)",
            border: "1px solid #E8E8EF",
            overflow: "hidden",
            // zIndex: 100,
          }}>
            {/* <div style={{ padding: "14px 16px", borderBottom: "1px solid #F1F5F9" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{user?.firstname}</div>
              <div style={{ fontSize: 12, color: "#6B7280", marginTop: 2 }}>{user?.role}</div>
            </div> */}
            <button type="button" onClick={() => setIsProfilePopoverOpen(false)} style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 16px",
              background: "transparent",
              border: "none",
              fontSize: 14,
              cursor: "pointer",
            }}>
              View Profile
            </button>
            <button type="button" onClick={() => setIsProfilePopoverOpen(false)} style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 16px",
              background: "transparent",
              border: "none",
              fontSize: 14,
              cursor: "pointer",
              borderTop: "1px solid #F1F5F9",
            }}>
              Edit Profile
            </button>
            <button type="button" onClick={handleLogout} style={{
              width: "100%",
              textAlign: "left",
              padding: "12px 16px",
              background: "transparent",
              border: "none",
              fontSize: 14,
              cursor: "pointer",
              color: "#C0392B",
              borderTop: "1px solid #F1F5F9",
              fontWeight: 600,
            }}>
              Logout
            </button>
          </div>
        )}
      </div>

    </header>
  )
}

export default TopBar