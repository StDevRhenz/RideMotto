import { useState } from "react"
import { createPortal } from "react-dom"
import { useAuthStore } from "@/store/authStore"
import { authService } from "@/services/authService"
import toast from "react-hot-toast"

interface ProfileModalProps {
  onClose: () => void
}

type Mode = "view" | "edit"

/* ── Tiny icon components (no extra deps) ── */
const Icon = ({ d, size = 15 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)
const IconMail    = () => <Icon d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zm18 2-10 7L2 6" />
const IconPhone   = () => <Icon d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.14 13.5a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.06 2.75h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.09 10.09a16 16 0 0 0 6.72 6.72l1.41-1.41a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17.92v-.99z" />
const IconPin     = () => <Icon d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
const IconWrench  = () => <Icon d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
const IconPencil  = () => <Icon d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
const IconCheck   = () => <Icon d="M20 6L9 17l-5-5" size={16} />

const FONT = "'DM Sans', system-ui, sans-serif"

const s = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 99999,
    background: "rgba(0,0,0,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    backdropFilter: "blur(2px)",
  } as React.CSSProperties,

  modal: {
    background: "#fff",
    border: "0.5px solid #E5E7EB",
    borderRadius: 20,
    width: 360,
    overflow: "hidden",
    fontFamily: FONT,
    boxShadow: "0 24px 60px rgba(0,0,0,0.12)",
  } as React.CSSProperties,

  header: {
    padding: "22px 22px 18px",
    display: "flex", alignItems: "center", gap: 14,
    borderBottom: "0.5px solid #F1F5F9",
  } as React.CSSProperties,

  avatar: {
    width: 54, height: 54, borderRadius: "50%",
    background: "#EEEDFE",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, fontWeight: 600, color: "#3C3489",
    flexShrink: 0, letterSpacing: ".5px",
    fontFamily: FONT,
  } as React.CSSProperties,

  roleBadge: {
    fontSize: 11, padding: "3px 9px", borderRadius: 99,
    background: "#EEEDFE", color: "#3C3489",
    fontWeight: 500, textTransform: "capitalize",
  } as React.CSSProperties,

  row: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", padding: "11px 0",
    borderBottom: "0.5px solid #F1F5F9",
  } as React.CSSProperties,

  rowLabel: {
    fontSize: 12, color: "#9CA3AF",
    display: "flex", alignItems: "center", gap: 7,
  } as React.CSSProperties,

  rowVal: {
    fontSize: 13, color: "#111827",
    maxWidth: 180, textAlign: "right", wordBreak: "break-word",
  } as React.CSSProperties,

  field: { display: "flex", flexDirection: "column", gap: 5 } as React.CSSProperties,

  label: {
    fontSize: 10, color: "#9CA3AF", fontWeight: 500,
    letterSpacing: ".5px", textTransform: "uppercase",
  } as React.CSSProperties,

  input: {
    width: "100%", padding: "9px 11px",
    border: "0.5px solid #E5E7EB", borderRadius: 10,
    fontSize: 13, background: "#F9FAFB",
    color: "#111827", boxSizing: "border-box", outline: "none",
    fontFamily: FONT, transition: "border .15s",
  } as React.CSSProperties,

  inputFocus: {
    border: "0.5px solid #7F77DD",
  } as React.CSSProperties,

  footer: {
    padding: "14px 22px", display: "flex",
    gap: 8, borderTop: "0.5px solid #F1F5F9",
  } as React.CSSProperties,

  btnGhost: {
    flex: 1, padding: "9px",
    background: "transparent",
    border: "0.5px solid #E5E7EB", borderRadius: 10,
    fontSize: 13, color: "#374151", cursor: "pointer",
    fontFamily: FONT, fontWeight: 500,
  } as React.CSSProperties,

  btnPrimary: {
    flex: 1, padding: "9px",
    background: "#2F398A",
    border: "none", borderRadius: 10,
    fontSize: 13, color: "#fff", cursor: "pointer",
    fontFamily: FONT, fontWeight: 500, letterSpacing: ".2px",
  } as React.CSSProperties,

  btnDisabled: {
    flex: 1, padding: "9px",
    background: "#D1D5DB",
    border: "none", borderRadius: 10,
    fontSize: 13, color: "#fff", cursor: "not-allowed",
    fontFamily: FONT, fontWeight: 500,
  } as React.CSSProperties,

  successBanner: {
    margin: "0 22px 14px",
    background: "#F0FDF4",
    border: "0.5px solid #BBF7D0",
    borderRadius: 10, padding: "10px 14px",
    display: "flex", alignItems: "center", gap: 8,
    fontSize: 13, color: "#15803D",
  } as React.CSSProperties,

  errorBanner: {
    background: "#FEF2F2",
    border: "0.5px solid #FECACA",
    borderRadius: 10, padding: "10px 14px",
    fontSize: 12, color: "#DC2626",
  } as React.CSSProperties,
}

/* ── Field rows for view mode ── */
const viewRows = (user: any) => [
  { label: "Email",   value: user?.email     ?? "—", icon: <IconMail />   },
  { label: "Phone",   value: user?.phone     ?? "—", icon: <IconPhone />  },
  { label: "Address", value: user?.address   ?? "—", icon: <IconPin />    },
  ...(user?.role === "mechanic"
    ? [{ label: "Specialty", value: user.specialty ?? "—", icon: <IconWrench /> }]
    : []),
]

const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const user = useAuthStore((state) => state.user)

  const [mode, setMode]         = useState<Mode>("view")
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState<string | null>(null)
  const [saved, setSaved]       = useState(false)
  const [focused, setFocused]   = useState<string | null>(null)

  const [form, setForm] = useState({
    firstname: user?.firstname ?? "",
    lastname:  user?.lastname  ?? "",
    phone:     user?.phone     ?? "",
    address:   user?.address   ?? "",
  })

  const initial = user
    ? `${user.firstname.charAt(0)}${user.lastname.charAt(0)}`.toUpperCase()
    : "?"

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    setSaved(false)
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSave = async () => {
    setLoading(true)
    setError(null)
    setSaved(false)
    try {
      await authService.updateProfile(form)
      setSaved(true)
      setMode("view")
      toast.success("Profile updated successfully.")
    } catch (err: any) {
      const msg = err?.message ?? "Something went wrong."
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setForm({
      firstname: user?.firstname ?? "",
      lastname:  user?.lastname  ?? "",
      phone:     user?.phone     ?? "",
      address:   user?.address   ?? "",
    })
    setError(null)
    setSaved(false)
    setMode("view")
  }

  const inputStyle = (name: string) => ({
    ...s.input,
    ...(focused === name ? s.inputFocus : {}),
  })

  return createPortal(
    <div onClick={onClose} style={s.overlay}>
      <div onClick={(e) => e.stopPropagation()} style={s.modal}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div style={s.avatar}>{initial}</div>

          {mode === "view" ? (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 5 }}>
                {user?.firstname} {user?.lastname}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={s.roleBadge}>{user?.role}</span>
                {/* <span style={{ fontSize: 11, color: "#9CA3AF" }}>ID #{user?.user_id}</span> */}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#6B7280" }}>
              <IconPencil />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Edit profile</div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>Update your information</div>
              </div>
            </div>
          )}
        </div>

        {/* ── Success banner (shows after save) ── */}
        {saved && mode === "view" && (
          <div style={s.successBanner}>
            <IconCheck />
            Profile updated successfully!
          </div>
        )}

        {/* ── View mode ── */}
        {mode === "view" && (
          <div style={{ padding: "4px 22px 8px" }}>
            {viewRows(user).map(({ label, value, icon }) => (
              <div key={label} style={s.row}>
                <span style={s.rowLabel}>
                  <span style={{ color: "#AFA9EC" }}>{icon}</span>
                  {label}
                </span>
                <span style={s.rowVal}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* ── Edit mode ── */}
        {mode === "edit" && (
          <div style={{ padding: "16px 22px 4px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={s.field}>
                <label style={s.label}>First name</label>
                <input
                  name="firstname" value={form.firstname}
                  onChange={handleChange}
                  onFocus={() => setFocused("firstname")}
                  onBlur={() => setFocused(null)}
                  style={inputStyle("firstname")}
                />
              </div>
              <div style={s.field}>
                <label style={s.label}>Last name</label>
                <input
                  name="lastname" value={form.lastname}
                  onChange={handleChange}
                  onFocus={() => setFocused("lastname")}
                  onBlur={() => setFocused(null)}
                  style={inputStyle("lastname")}
                />
              </div>
            </div>
            <div style={s.field}>
              <label style={s.label}>Phone</label>
              <input
                name="phone" value={form.phone}
                onChange={handleChange}
                onFocus={() => setFocused("phone")}
                onBlur={() => setFocused(null)}
                style={inputStyle("phone")}
              />
            </div>
            <div style={s.field}>
              <label style={s.label}>Address</label>
              <input
                name="address" value={form.address}
                onChange={handleChange}
                onFocus={() => setFocused("address")}
                onBlur={() => setFocused(null)}
                style={inputStyle("address")}
              />
            </div>

            {error && <div style={s.errorBanner}>{error}</div>}
          </div>
        )}

        {/* ── Footer ── */}
        <div style={s.footer}>
          {mode === "view" ? (
            <>
              <button type="button" onClick={onClose} style={s.btnGhost}>Close</button>
              <button type="button" onClick={() => { setSaved(false); setMode("edit") }} style={s.btnPrimary}>
                Edit profile
              </button>
            </>
          ) : (
            <>
              <button type="button" onClick={handleCancel} disabled={loading} style={s.btnGhost}>
                Cancel
              </button>
              <button type="button" onClick={handleSave} disabled={loading}
                style={loading ? s.btnDisabled : s.btnPrimary}
              >
                {loading ? "Saving…" : "Save changes"}
              </button>
            </>
          )}
        </div>

      </div>
    </div>,
    document.body
  )
}

export default ProfileModal