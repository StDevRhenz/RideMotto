import React, { useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useAuthStore } from "@/store/authStore"
import { authService } from "@/services/authService"
import { getImageUrl } from "@/utils/Helpers"
import Loading from "@/components/Loading"
import toast from "react-hot-toast"
import type { AuthUser } from "@/types/auth.types"

interface ProfileModalProps {
  onClose: () => void
}

type Mode = "view" | "edit"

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
const IconUpload  = () => <Icon d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12" size={16} />
const IconTrash   = () => <Icon d="M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v6 M14 11v6" size={16} />
const IconEyeOpen = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
const IconEyeOff = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
)

const FONT = "'DM Sans', system-ui, sans-serif"
const CROP_FRAME_SIZE = 176
const CROPPED_IMAGE_SIZE = 512

const s = {
  overlay: {
    position: "fixed", inset: 0, zIndex: 99999,
    background: "rgba(0,0,0,0.4)",
    display: "flex", alignItems: "center", justifyContent: "center",
    backdropFilter: "blur(2px)", padding: 16,
  } as React.CSSProperties,
  modal: {
    background: "#fff",
    border: "0.5px solid #E5E7EB",
    borderRadius: 20,
    width: 420,
    maxHeight: "92vh",
    overflow: "hidden",
    fontFamily: FONT,
    boxShadow: "0 24px 60px rgba(0,0,0,0.12)",
    display: "flex",
    flexDirection: "column",
  } as React.CSSProperties,
  header: {
    padding: "22px 22px 18px",
    display: "flex", alignItems: "center", gap: 14,
    borderBottom: "0.5px solid #F1F5F9",
  } as React.CSSProperties,
  avatar: {
    width: 58, height: 58, borderRadius: "50%",
    background: "#EEEDFE",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, fontWeight: 600, color: "#3C3489",
    flexShrink: 0, letterSpacing: ".5px",
    fontFamily: FONT, overflow: "hidden",
  } as React.CSSProperties,
  avatarImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  } as React.CSSProperties,
  roleBadge: {
    fontSize: 11, padding: "3px 9px", borderRadius: 99,
    background: "#EEEDFE", color: "#3C3489",
    fontWeight: 500, textTransform: "capitalize",
  } as React.CSSProperties,
  body: {
    overflowY: "auto",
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
    maxWidth: 210, textAlign: "right", wordBreak: "break-word",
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
  uploadArea: {
    border: "1.5px dashed #CBD5E1",
    borderRadius: 14,
    background: "#F8FAFC",
    padding: 14,
    minHeight: 92,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    cursor: "pointer",
    transition: "border-color .18s, background .18s",
  } as React.CSSProperties,
  cropFrame: {
    width: CROP_FRAME_SIZE,
    height: CROP_FRAME_SIZE,
    borderRadius: "50%",
    overflow: "hidden",
    position: "relative",
    background: "#EEF2FF",
    boxShadow: "inset 0 0 0 2px rgba(47,57,138,0.25), 0 12px 26px rgba(15,23,42,0.12)",
    touchAction: "none",
    cursor: "grab",
    flexShrink: 0,
  } as React.CSSProperties,
  cropImg: {
    position: "absolute",
    top: "50%",
    left: "50%",
    maxWidth: "none",
    userSelect: "none",
    pointerEvents: "none",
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
  smallButton: {
    padding: "8px 11px",
    borderRadius: 10,
    border: "0.5px solid #E5E7EB",
    background: "#FFFFFF",
    color: "#374151",
    fontSize: 12,
    cursor: "pointer",
    fontFamily: FONT,
    fontWeight: 600,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  } as React.CSSProperties,
  successBanner: {
    margin: "14px 22px 0",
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

const viewRows = (user: AuthUser | null) => [
  { label: "Email",   value: user?.email     ?? "-", icon: <IconMail />   },
  { label: "Phone",   value: user?.phone     ?? "-", icon: <IconPhone />  },
  { label: "Address", value: user?.address   ?? "-", icon: <IconPin />    },
  ...(user?.role === "mechanic"
    ? [{ label: "Specialty", value: user.specialty ?? "-", icon: <IconWrench /> }]
    : []),
]

const getBaseCropSize = (image: HTMLImageElement) => {
  const aspect = image.naturalWidth / image.naturalHeight
  return aspect >= 1
    ? { width: CROP_FRAME_SIZE * aspect, height: CROP_FRAME_SIZE }
    : { width: CROP_FRAME_SIZE, height: CROP_FRAME_SIZE / aspect }
}

const createCroppedImageFile = async (
  image: HTMLImageElement,
  offset: { x: number; y: number },
  zoom: number,
): Promise<File> => {
  const canvas = document.createElement("canvas")
  canvas.width = CROPPED_IMAGE_SIZE
  canvas.height = CROPPED_IMAGE_SIZE
  const context = canvas.getContext("2d")

  if (!context) throw new Error("Unable to crop image.")

  context.fillStyle = "#ffffff"
  context.fillRect(0, 0, CROPPED_IMAGE_SIZE, CROPPED_IMAGE_SIZE)

  const base = getBaseCropSize(image)
  const scale = CROPPED_IMAGE_SIZE / CROP_FRAME_SIZE
  const drawWidth = base.width * zoom * scale
  const drawHeight = base.height * zoom * scale
  const drawX = CROPPED_IMAGE_SIZE / 2 - drawWidth / 2 + offset.x * scale
  const drawY = CROPPED_IMAGE_SIZE / 2 - drawHeight / 2 + offset.y * scale

  context.drawImage(image, drawX, drawY, drawWidth, drawHeight)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, "image/jpeg", 0.92)
  })

  if (!blob) throw new Error("Unable to prepare image.")
  return new File([blob], `profile_${Date.now()}.jpg`, { type: "image/jpeg" })
}

const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const user = useAuthStore((state) => state.user)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const cropImageRef = useRef<HTMLImageElement | null>(null)
  const dragStartRef = useRef<{ pointerId: number; x: number; y: number; offsetX: number; offsetY: number } | null>(null)
  const cropSourceUrlRef = useRef<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)

  const [mode, setMode] = useState<Mode>("view")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [showPasswordFields, setShowPasswordFields] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")
  const [cropSourceUrl, setCropSourceUrl] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 })
  const [cropZoom, setCropZoom] = useState(1)
  const [cropImageLoaded, setCropImageLoaded] = useState(false)
  const [cropBaseSize, setCropBaseSize] = useState<Pick<React.CSSProperties, "width" | "height">>({})

  const [form, setForm] = useState({
    firstname: user?.firstname ?? "",
    lastname: user?.lastname ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
  })

  const initial = user
    ? `${user.firstname.charAt(0)}${user.lastname.charAt(0)}`.toUpperCase()
    : "?"

  const serverImageUrl = useMemo(
    () => user?.image_url ? getImageUrl(user.image_url) : "",
    [user?.image_url],
  )
  const avatarSrc = previewUrl || serverImageUrl

  useEffect(() => {
    cropSourceUrlRef.current = cropSourceUrl
  }, [cropSourceUrl])

  useEffect(() => {
    previewUrlRef.current = previewUrl
  }, [previewUrl])

  useEffect(() => {
    return () => {
      const source = cropSourceUrlRef.current
      const preview = previewUrlRef.current
      if (source) URL.revokeObjectURL(source)
      if (preview?.startsWith("blob:") && preview !== source) URL.revokeObjectURL(preview)
    }
  }, [])

  const resetImageState = () => {
    if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl)
    if (previewUrl?.startsWith("blob:") && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl)
    setCropSourceUrl(null)
    setPreviewUrl(null)
    setSelectedImage(null)
    setCropOffset({ x: 0, y: 0 })
    setCropZoom(1)
    setCropImageLoaded(false)
    setCropBaseSize({})
    if (inputRef.current) inputRef.current.value = ""
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null)
    setSaved(false)
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const selectImage = (file?: File) => {
    if (!file) return
    if (!file.type.startsWith("image/")) {
      const msg = "Please select a valid image file."
      setError(msg)
      toast.error(msg)
      return
    }

    if (cropSourceUrl) URL.revokeObjectURL(cropSourceUrl)
    if (previewUrl?.startsWith("blob:") && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl)

    const nextUrl = URL.createObjectURL(file)
    setCropSourceUrl(nextUrl)
    setPreviewUrl(nextUrl)
    setSelectedImage(file)
    setCropOffset({ x: 0, y: 0 })
    setCropZoom(1)
    setCropImageLoaded(false)
    setCropBaseSize({})
    setError(null)
    setSaved(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    selectImage(event.dataTransfer.files?.[0])
  }

  const handleApplyCrop = async () => {
    const image = cropImageRef.current
    if (!image) return

    try {
      const croppedFile = await createCroppedImageFile(image, cropOffset, cropZoom)
      const croppedUrl = URL.createObjectURL(croppedFile)
      if (previewUrl?.startsWith("blob:") && previewUrl !== cropSourceUrl) URL.revokeObjectURL(previewUrl)
      setPreviewUrl(croppedUrl)
      setSelectedImage(croppedFile)
      toast.success("Profile image cropped.")
    } catch (err: unknown) {
      const msg = err instanceof Error && err.message ? err.message : "Unable to crop image."
      setError(msg)
      toast.error(msg)
    }
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!cropSourceUrl) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStartRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offsetX: cropOffset.x,
      offsetY: cropOffset.y,
    }
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current
    if (!start || start.pointerId !== event.pointerId) return

    setCropOffset({
      x: start.offsetX + event.clientX - start.x,
      y: start.offsetY + event.clientY - start.y,
    })
  }

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null
    }
  }

  const handleSave = async () => {
    setLoading(true)
    setError(null)
    setSaved(false)

    if (showPasswordFields) {
      if (!newPassword || !confirmNewPassword) {
        setLoading(false)
        setError("Please complete both password fields.")
        return
      }

      if (newPassword !== confirmNewPassword) {
        setLoading(false)
        setError("Passwords do not match.")
        return
      }
    }

    try {
      await authService.updateProfile({
        ...form,
        image: selectedImage,
        password: showPasswordFields ? newPassword : undefined,
      })
      setSaved(true)
      setMode("view")
      setCropSourceUrl(null)
      setSelectedImage(null)
      setShowPasswordFields(false)
      setShowNewPassword(false)
      setShowConfirmNewPassword(false)
      setNewPassword("")
      setConfirmNewPassword("")
      toast.success("Profile updated successfully.")
    } catch (err: unknown) {
      const msg = err instanceof Error && err.message ? err.message : "Something went wrong."
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    setForm({
      firstname: user?.firstname ?? "",
      lastname: user?.lastname ?? "",
      phone: user?.phone ?? "",
      address: user?.address ?? "",
    })
    setShowPasswordFields(false)
    setShowNewPassword(false)
    setShowConfirmNewPassword(false)
    setNewPassword("")
    setConfirmNewPassword("")
    resetImageState()
    setError(null)
    setSaved(false)
    setMode("view")
  }

  const inputStyle = (name: string) => ({
    ...s.input,
    ...(focused === name ? s.inputFocus : {}),
  })

  const cropImageStyle = {
    ...s.cropImg,
    ...cropBaseSize,
    transform: `translate(calc(-50% + ${cropOffset.x}px), calc(-50% + ${cropOffset.y}px)) scale(${cropZoom})`,
  }

  return createPortal(
    <div onClick={onClose} style={s.overlay}>
      <div onClick={(e) => e.stopPropagation()} style={s.modal}>
        <div style={s.header}>
          <div style={s.avatar}>
            {avatarSrc ? <img src={avatarSrc} alt="" style={s.avatarImg} /> : initial}
          </div>

          {mode === "view" ? (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 5 }}>
                {user?.firstname} {user?.lastname}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={s.roleBadge}>{user?.role}</span>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#6B7280" }}>
              <IconPencil />
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#111827" }}>Edit profile</div>
                <div style={{ fontSize: 12, color: "#9CA3AF", marginTop: 2 }}>Update your information and photo</div>
              </div>
            </div>
          )}
        </div>

        <div style={s.body}>
          {/* {saved && mode === "view" && (
            <div style={s.successBanner}>
              <IconCheck />
              Profile updated successfully!
            </div>
          )} */}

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

          {mode === "edit" && (
            <div style={{ padding: "16px 22px 4px", display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={s.field}>
                <label style={s.label}>Profile image</label>
                <div
                  onClick={() => inputRef.current?.click()}
                  onDragOver={(event) => {
                    event.preventDefault()
                    setDragActive(true)
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  style={{
                    ...s.uploadArea,
                    borderColor: dragActive ? "#2F398A" : "#CBD5E1",
                    background: dragActive ? "#EEF2FF" : "#F8FAFC",
                  }}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={(event) => selectImage(event.target.files?.[0])}
                  />
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    overflow: "hidden",
                    background: "#EEEDFE",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#3C3489",
                    flexShrink: 0,
                  }}>
                    {avatarSrc ? <img src={avatarSrc} alt="" style={s.avatarImg} /> : <IconUpload />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, color: "#111827", fontWeight: 700 }}>Select image or drop here</div>
                    <div style={{ fontSize: 11, color: "#64748B", marginTop: 3 }}>JPG, PNG, or WEBP. Crop before saving.</div>
                  </div>
                </div>
              </div>

              {cropSourceUrl && (
                <div style={{
                  border: "0.5px solid #E5E7EB",
                  borderRadius: 16,
                  padding: 14,
                  background: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 12,
                }}>
                  <div
                    style={s.cropFrame}
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                  >
                    <img
                      ref={cropImageRef}
                      src={cropSourceUrl}
                      alt=""
                      draggable={false}
                      onLoad={(event) => {
                        setCropBaseSize(getBaseCropSize(event.currentTarget))
                        setCropImageLoaded(true)
                      }}
                      style={cropImageStyle}
                    />
                  </div>

                  <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 7 }}>
                    <label style={{ ...s.label, textAlign: "center" }}>Zoom</label>
                    <input
                      type="range"
                      min={1}
                      max={2.6}
                      step={0.05}
                      value={cropZoom}
                      onChange={(event) => setCropZoom(Number(event.target.value))}
                      style={{ width: "100%" }}
                    />
                  </div>

                  <div style={{ display: "flex", gap: 8, width: "100%" }}>
                    <button
                      type="button"
                      style={{ ...s.smallButton, flex: 1, justifyContent: "center" }}
                      onClick={handleApplyCrop}
                      disabled={!cropImageLoaded}
                    >
                      <IconCheck />
                      Use crop
                    </button>
                    <button
                      type="button"
                      style={{ ...s.smallButton, color: "#B91C1C", flex: 1, justifyContent: "center" }}
                      onClick={resetImageState}
                    >
                      <IconTrash />
                      Remove
                    </button>
                  </div>
                </div>
              )}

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

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontSize: 10, color: "#9CA3AF", fontWeight: 500, letterSpacing: ".5px", textTransform: "uppercase" }}>
                    Change password
                  </div>
                  {/* <div style={{ fontSize: 12, color: "#6B7280", marginTop: 3 }}>
                    Optional. Leave blank if you do not want to change it.
                  </div> */}
                </div>
                <button
                  type="button"
                  onClick={() => setShowPasswordFields((current) => !current)}
                  style={s.smallButton}
                >
                  {showPasswordFields ? "Hide" : "Change password"}
                </button>
              </div>

              {showPasswordFields && (
                <>
                  <div style={s.field}>
                    <label style={s.label}>New password</label>
                    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        onFocus={() => setFocused("newPassword")}
                        onBlur={() => setFocused(null)}
                        style={{ ...inputStyle("newPassword"), paddingRight: 42 }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((current) => !current)}
                        style={{ position: "absolute", right: 10, display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: "transparent", color: "#9CA3AF", cursor: "pointer", padding: 4 }}
                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      >
                        {showNewPassword ? <IconEyeOff /> : <IconEyeOpen />}
                      </button>
                    </div>
                  </div>
                  <div style={s.field}>
                    <label style={s.label}>Confirm new password</label>
                    <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                      <input
                        type={showConfirmNewPassword ? "text" : "password"}
                        value={confirmNewPassword}
                        onChange={(event) => setConfirmNewPassword(event.target.value)}
                        onFocus={() => setFocused("confirmNewPassword")}
                        onBlur={() => setFocused(null)}
                        style={{ ...inputStyle("confirmNewPassword"), paddingRight: 42 }}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmNewPassword((current) => !current)}
                        style={{ position: "absolute", right: 10, display: "flex", alignItems: "center", justifyContent: "center", border: "none", background: "transparent", color: "#9CA3AF", cursor: "pointer", padding: 4 }}
                        aria-label={showConfirmNewPassword ? "Hide confirm password" : "Show confirm password"}
                      >
                        {showConfirmNewPassword ? <IconEyeOff /> : <IconEyeOpen />}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {error && <div style={s.errorBanner}>{error}</div>}
            </div>
          )}
        </div>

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
                {loading ? <Loading variant="button" size="sm" message="Saving..." /> : "Save changes"}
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
