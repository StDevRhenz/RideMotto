import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useAuthStore } from "@/store/authStore";
import { useLocation } from "react-router-dom";
import type { AppRoutes } from "@/types/navigationTypes";
import useAppNavigate from "@/hooks/useAppNavigate";
import ProfileModal from "@/components/ProfileModal"
import { getImageUrl } from "@/utils/Helpers";

const pageTitles: Record<AppRoutes, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard',    subtitle: 'Manage your motorcycle service business' },
  '/users':     { title: 'Users',        subtitle: 'Manage user accounts' },
  '/appointments':  { title: 'Appointments', subtitle: 'View and manage appointments' },
  '/products':  { title: 'Products',     subtitle: 'Manage your products' },
  '/services':  { title: 'Services',     subtitle: 'Manage your services' },
  '/rescuemonitoring': { title: 'Rescue Monitoring', subtitle: 'Track motorcycles in real time' },
  '/login':     { title: 'Login',        subtitle: '' },
}

const TopBar: React.FC = () => {
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const location = useLocation()
  const { goTo } = useAppNavigate()
  const [isProfilePopoverOpen, setIsProfilePopoverOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const profilePopoverRef = useRef<HTMLDivElement | null>(null)
  const profileMenuRef = useRef<HTMLDivElement | null>(null)
  const profileButtonRef = useRef<HTMLButtonElement | null>(null)
  const [profileMenuPosition, setProfileMenuPosition] = useState<{ top: number; right: number } | null>(null)

  const currentPage = pageTitles[location.pathname as AppRoutes]
  const initial = user ? user.firstname.charAt(0).toUpperCase() : "?"
  const profileImage = user?.image_url ? getImageUrl(user.image_url) : ""

  const updateMenuPosition = useCallback(() => {
    if (!profileButtonRef.current) return

    const rect = profileButtonRef.current.getBoundingClientRect()
    setProfileMenuPosition({
      top: rect.bottom + 12,
      right: Math.max(16, window.innerWidth - rect.right),
    })
  }, [])

  const closeProfileMenu = useCallback(() => {
    setIsProfilePopoverOpen(false)
    setProfileMenuPosition(null)
  }, [])

  const toggleProfileMenu = () => {
    if (isProfilePopoverOpen) {
      closeProfileMenu()
      return
    }

    updateMenuPosition()
    setIsProfilePopoverOpen(true)
  }

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      const isInsideTrigger = profilePopoverRef.current?.contains(target) ?? false
      const isInsideMenu = profileMenuRef.current?.contains(target) ?? false

      if (!isInsideTrigger && !isInsideMenu) {
        closeProfileMenu()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeProfileMenu()
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    document.addEventListener("keydown", handleEscape)

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [closeProfileMenu])

  useEffect(() => {
    if (!isProfilePopoverOpen) return

    window.addEventListener("resize", updateMenuPosition)

    return () => {
      window.removeEventListener("resize", updateMenuPosition)
    }
  }, [isProfilePopoverOpen, updateMenuPosition])

  const handleLogout = () => {
    clearAuth()
    localStorage.clear()
    closeProfileMenu()
    goTo("/login")
  }

  return (
    <>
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
            ref={profileButtonRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={isProfilePopoverOpen}
            aria-label="Open profile menu"
            onClick={toggleProfileMenu}
            style={{
              position: "relative",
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
            {profileImage ? (
              <img
                src={profileImage}
                alt=""
                style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
              />
            ) : (
              initial
            )}
            <span style={{
              position: "absolute",
              bottom: -3,
              right: -4,
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#FFFFFF",
              border: "1px solid #E8E8EF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              <svg width="7" height="7" viewBox="0 0 8 8" fill="none">
                <path d="M1.5 3L4 5.5L6.5 3" stroke="#6B7280" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </button>

          {isProfilePopoverOpen && profileMenuPosition && createPortal(
            <div
              ref={profileMenuRef}
              style={{
                zIndex: 214748364,
                position: "fixed",
                top: profileMenuPosition.top,
                right: profileMenuPosition.right,
                minWidth: 200,
                borderRadius: 16,
                backgroundColor: "#FFFFFF",
                boxShadow: "0 18px 40px rgba(15, 23, 42, 0.16)",
                border: "1px solid #E8E8EF",
                overflow: "hidden",
              }}
            >
              {/* Mini header */}
              <div style={{
                padding: "10px 14px 8px",
                borderBottom: "1px solid #F1F5F9",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #2F398A 0%, #5560D8 100%)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 600,
                  flexShrink: 0,
                }}>
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt=""
                      style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }}
                    />
                  ) : (
                    initial
                  )}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>{user?.firstname}</div>
                  <div style={{ fontSize: 11, color: "#6B7280", textTransform: "capitalize" }}>{user?.role}</div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  closeProfileMenu()
                  setIsProfileModalOpen(true)
                }}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  fontSize: 13,
                  cursor: "pointer",
                  color: "#111827",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="5" r="3" stroke="currentColor" strokeWidth="1.2" />
                  <path d="M2 14c0-3.314 2.686-5 6-5s6 1.686 6 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                View Profile
              </button>

              <button
                type="button"
                onClick={handleLogout}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 14px",
                  background: "transparent",
                  border: "none",
                  borderTop: "1px solid #F1F5F9",
                  fontSize: 13,
                  cursor: "pointer",
                  color: "#C0392B",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                Logout
              </button>
            </div>,
            document.body
          )}
        </div>
      </header>

      {isProfileModalOpen && (
        <ProfileModal onClose={() => setIsProfileModalOpen(false)} />
      )}
    </>
  )
}

export default TopBar
