import { useState } from "react"
import { createPortal } from "react-dom"
import { useAuthStore } from "@/store/authStore"
import { authService } from "@/services/authService"
import toast from "react-hot-toast"

interface ProfileModalProps {
  onClose: () => void
}

type Mode = "view" | "edit"

const styles = {
  field: { display: "flex", flexDirection: "column", gap: 5 } as React.CSSProperties,
  label: { fontSize: 11, color: "#6B7280" } as React.CSSProperties,
  input: {
    width: "100%", padding: "8px 10px",
    border: "0.5px solid #D1D5DB", borderRadius: 8,
    fontSize: 13, background: "#F9FAFB",
    color: "#111827", boxSizing: "border-box", outline: "none",
  } as React.CSSProperties,
  inputError: {
    width: "100%", padding: "8px 10px",
    border: "0.5px solid #E24B4A", borderRadius: 8,
    fontSize: 13, background: "#FEF2F2",
    color: "#111827", boxSizing: "border-box", outline: "none",
  } as React.CSSProperties,
  row: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", padding: "10px 0",
    borderBottom: "0.5px solid #F1F5F9",
  } as React.CSSProperties,
  btnGhost: {
    flex: 1, padding: "9px", background: "transparent",
    border: "0.5px solid #D1D5DB", borderRadius: 8,
    fontSize: 13, color: "#111827", cursor: "pointer",
  } as React.CSSProperties,
  btnPrimary: {
    flex: 1, padding: "9px", background: "#2F398A",
    border: "none", borderRadius: 8,
    fontSize: 13, color: "#fff", cursor: "pointer",
  } as React.CSSProperties,
  btnPrimaryDisabled: {
    flex: 1, padding: "9px", background: "#9CA3AF",
    border: "none", borderRadius: 8,
    fontSize: 13, color: "#fff", cursor: "not-allowed",
  } as React.CSSProperties,
}

const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const user = useAuthStore((state) => state.user)

  const [mode, setMode]       = useState<Mode>("view")
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState<string | null>(null)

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
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSave = async () => {
    setLoading(true)
    setError(null)

    try {
      await authService.updateProfile({
        firstname: form.firstname,
        lastname:  form.lastname,
        phone:     form.phone,
        address:   form.address,
      })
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
    setMode("view")
  }

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 99999,
        background: "rgba(0,0,0,0.35)",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff", border: "0.5px solid #E8E8EF",
          borderRadius: 16, width: 340, overflow: "hidden",
        }}
      >
        {/* ── Header ── */}
        <div style={{
          padding: "20px 20px 16px", display: "flex",
          alignItems: "center", gap: 14,
          borderBottom: "0.5px solid #F1F5F9",
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: "50%",
            background: "#EEEDFE", display: "flex",
            alignItems: "center", justifyContent: "center",
            fontSize: 17, fontWeight: 500, color: "#3C3489", flexShrink: 0,
          }}>
            {initial}
          </div>

          {mode === "view" ? (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 4 }}>
                {user?.firstname} {user?.lastname}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{
                  fontSize: 11, padding: "2px 8px", borderRadius: 99,
                  background: "#EEEDFE", color: "#3C3489", textTransform: "capitalize",
                }}>
                  {user?.role}
                </span>
                <span style={{ fontSize: 11, color: "#9CA3AF" }}>ID #{user?.user_id}</span>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Edit profile</div>
              <div style={{ fontSize: 12, color: "#6B7280" }}>Update your information</div>
            </div>
          )}
        </div>

        {/* ── View mode ── */}
        {mode === "view" && (
          <div style={{ padding: "4px 20px 8px" }}>
            {[
              { label: "Email",   value: user?.email   ?? "—" },
              { label: "Phone",   value: user?.phone   ?? "—" },
              { label: "Address", value: user?.address ?? "—" },
              ...(user?.role === "mechanic"
                ? [{ label: "Specialty", value: user.specialty ?? "—" }]
                : []),
            ].map(({ label: l, value }) => (
              <div key={l} style={styles.row}>
                <span style={{ fontSize: 12, color: "#6B7280" }}>{l}</span>
                <span style={{
                  fontSize: 13, color: "#111827",
                  maxWidth: 180, textAlign: "right", wordBreak: "break-word",
                }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ── Edit mode ── */}
        {mode === "edit" && (
          <div style={{ padding: "14px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={styles.field}>
                <label style={styles.label}>First name</label>
                <input
                  name="firstname"
                  value={form.firstname}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Last name</label>
                <input
                  name="lastname"
                  value={form.lastname}
                  onChange={handleChange}
                  style={styles.input}
                />
              </div>
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Phone</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Address</label>
              <input
                name="address"
                value={form.address}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            {error && (
              <div style={{
                fontSize: 12, color: "#E24B4A",
                background: "#FEF2F2", borderRadius: 8,
                padding: "8px 10px", border: "0.5px solid #FECACA",
              }}>
                {error}
              </div>
            )}
          </div>
        )}

        {/* ── Footer ── */}
        <div style={{
          padding: "12px 20px", display: "flex",
          gap: 8, borderTop: "0.5px solid #F1F5F9",
        }}>
          {mode === "view" ? (
            <>
              <button type="button" onClick={onClose} style={styles.btnGhost}>Close</button>
              <button type="button" onClick={() => setMode("edit")} style={styles.btnPrimary}>Edit profile</button>
            </>
          ) : (
            <>
              <button type="button" onClick={handleCancel} disabled={loading} style={styles.btnGhost}>
                Cancel
              </button>
              <button type="button" onClick={handleSave} disabled={loading}
                style={loading ? styles.btnPrimaryDisabled : styles.btnPrimary}
              >
                {loading ? "Saving..." : "Save changes"}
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