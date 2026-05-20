import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '@/services/authService'
import type { FirstAdminSetupPayload, LoginPayload } from '@/types/auth.types'
import { tokenUtils } from '@/utils/tokenUtils'
import { authApi } from '@/config/authApi'
import toast from 'react-hot-toast'
import PhoneSVG from '@/assets/Phone.svg'
import TabletSVG from '@/assets/Tablet.svg'
import Loading from '@/components/Loading'
import { useAuthStore } from '@/store/authStore'

const getApiErrorMessage = (err: unknown, fallback: string) => {
  if (typeof err === 'object' && err !== null && 'response' in err) {
    const response = (err as { response?: { data?: { message?: string } } }).response
    return response?.data?.message || fallback
  }

  return err instanceof Error && err.message ? err.message : fallback
}

const LoginPage: React.FC = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [btnHovered, setBtnHovered] = useState(false)
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false)
  const [forgotStep, setForgotStep] = useState<'email' | 'verify' | 'reset'>('email')
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotOtp, setForgotOtp] = useState('')
  const [forgotOtpExpiresAt, setForgotOtpExpiresAt] = useState<number | null>(null)
  const [forgotOtpSecondsLeft, setForgotOtpSecondsLeft] = useState(0)
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false)
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotMessage, setForgotMessage] = useState('')
  const [hasAdminAccount, setHasAdminAccount] = useState(true)
  const [checkingAdminAccount, setCheckingAdminAccount] = useState(true)
  const [showFirstAdminModal, setShowFirstAdminModal] = useState(false)
  const [showFirstAdminOtpModal, setShowFirstAdminOtpModal] = useState(false)
  const [firstAdminLoading, setFirstAdminLoading] = useState(false)
  const [firstAdminOtpLoading, setFirstAdminOtpLoading] = useState(false)
  const [firstAdminError, setFirstAdminError] = useState('')
  const [firstAdminOtpError, setFirstAdminOtpError] = useState('')
  const [showFirstAdminPassword, setShowFirstAdminPassword] = useState(false)
  const [showFirstAdminConfirmPassword, setShowFirstAdminConfirmPassword] = useState(false)
  const [firstAdminOtp, setFirstAdminOtp] = useState('')
  const [firstAdminOtpExpiresAt, setFirstAdminOtpExpiresAt] = useState<number | null>(null)
  const [firstAdminOtpSecondsLeft, setFirstAdminOtpSecondsLeft] = useState(0)
  const [firstAdminForm, setFirstAdminForm] = useState<FirstAdminSetupPayload>({
    firstname: '',
    lastname: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
  })

  useEffect(() => {
    if (tokenUtils.isAuthenticated()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    let isMounted = true

    const loadAdminSetupStatus = async () => {
      try {
        setCheckingAdminAccount(true)
        const response = await authApi.getAdminSetupStatus()

        if (isMounted) {
          setHasAdminAccount(response.data.hasAdmin)
        }
      } catch {
        if (isMounted) {
          setHasAdminAccount(false)
        }
      } finally {
        if (isMounted) {
          setCheckingAdminAccount(false)
        }
      }
    }

    loadAdminSetupStatus()

    return () => {
      isMounted = false
    }
  }, [])

  const handleLogin = async () => {
    setError('')

    //email:testadmin
    //password:testadmin
    if (!email || !password) {
      setError('Please enter your email and password.')
      return
    }

    setIsLoading(true)

    try {
      const payload: LoginPayload = { email, password }
      await authService.login(payload)
      navigate('/dashboard')
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, 'Invalid credentials. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin()
  }

  const openForgotPasswordModal = () => {
    setForgotEmail(email)
    setForgotOtp('')
    setForgotOtpExpiresAt(null)
    setForgotOtpSecondsLeft(0)
    setNewPassword('')
    setConfirmNewPassword('')
    setForgotMessage('')
    setForgotStep('email')
    setShowForgotPasswordModal(true)
  }

  const closeForgotPasswordModal = () => {
    setShowForgotPasswordModal(false)
    setForgotStep('email')
    setForgotMessage('')
    setForgotOtp('')
    setForgotOtpExpiresAt(null)
    setForgotOtpSecondsLeft(0)
    setNewPassword('')
    setConfirmNewPassword('')
  }

  const openFirstAdminModal = () => {
    setFirstAdminError('')
    setFirstAdminOtpError('')
    setShowFirstAdminPassword(false)
    setShowFirstAdminConfirmPassword(false)
    setFirstAdminForm((current) => ({
      ...current,
      email: current.email || email,
    }))
    setShowFirstAdminModal(true)
  }

  const closeFirstAdminModal = () => {
    setShowFirstAdminModal(false)
    setFirstAdminLoading(false)
    setFirstAdminError('')
    setShowFirstAdminOtpModal(false)
    setFirstAdminOtpLoading(false)
    setFirstAdminOtpError('')
    setFirstAdminOtp('')
    setFirstAdminOtpExpiresAt(null)
    setFirstAdminOtpSecondsLeft(0)
    setShowFirstAdminPassword(false)
    setShowFirstAdminConfirmPassword(false)
  }

  const openFirstAdminOtpModal = (expiresAt?: string) => {
    const expiryTime = expiresAt ? new Date(expiresAt).getTime() : Date.now() + 60 * 1000

    setFirstAdminOtp('')
    setFirstAdminOtpError('')
    setFirstAdminOtpExpiresAt(expiryTime)
    setFirstAdminOtpSecondsLeft(Math.max(0, Math.ceil((expiryTime - Date.now()) / 1000)))
    setShowFirstAdminModal(false)
    setShowFirstAdminOtpModal(true)
  }

  const handleBackFromFirstAdminOtp = () => {
    setShowFirstAdminOtpModal(false)
    setFirstAdminOtpLoading(false)
    setFirstAdminOtpError('')
    setShowFirstAdminModal(true)
  }

  const hasActiveFirstAdminOtp =
    firstAdminOtpExpiresAt !== null && firstAdminOtpExpiresAt > Date.now()

  const handleRequestFirstAdminOtp = async () => {
    const { firstname, lastname, email, password, confirmPassword } = firstAdminForm

    if (!firstname.trim() || !lastname.trim() || !email.trim() || !password || !confirmPassword) {
      setFirstAdminError('Please complete all fields.')
      return
    }

    if (password !== confirmPassword) {
      setFirstAdminError('Passwords do not match.')
      return
    }

    setFirstAdminLoading(true)
    setFirstAdminError('')

    if (hasActiveFirstAdminOtp) {
      setFirstAdminLoading(false)
      setFirstAdminOtpLoading(false)
      setShowFirstAdminModal(false)
      setShowFirstAdminOtpModal(true)
      return
    }

    try {
      const response = await authApi.requestFirstAdminOtp({
        firstname: firstname.trim(),
        lastname: lastname.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        phone: firstAdminForm.phone?.trim() || undefined,
        address: firstAdminForm.address?.trim() || undefined,
      })

      toast.success(response.data.message || 'OTP sent to your email.')
      openFirstAdminOtpModal(response.data.expiresAt)
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Unable to send the OTP for the first admin account.')
      setFirstAdminError(message)
      toast.error(message)
    } finally {
      setFirstAdminLoading(false)
    }
  }

  const handleVerifyFirstAdminOtp = async () => {
    if (!firstAdminForm.email.trim() || !firstAdminOtp.trim()) {
      setFirstAdminOtpError('Please enter the OTP sent to your email.')
      return
    }

    if (firstAdminOtpSecondsLeft <= 0) {
      setFirstAdminOtpError('OTP has expired. Please request a new code.')
      return
    }

    setFirstAdminOtpLoading(true)
    setFirstAdminOtpError('')

    try {
      const response = await authApi.verifyFirstAdminSetup({
        email: firstAdminForm.email.trim(),
        otp: firstAdminOtp.trim(),
      })

      const user = response.data.user

      if (!user) {
        throw new Error('Failed to create admin account')
      }

      tokenUtils.saveToken(user.token)
      tokenUtils.saveRefreshToken(user.refreshToken)
      useAuthStore.getState().setAuth(user, user.token, user.refreshToken)

      setHasAdminAccount(true)
      toast.success(response.data.message || 'First admin account created successfully.')
      closeFirstAdminModal()
      navigate('/dashboard', { replace: true })
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Unable to verify the OTP. Please try again.')
      setFirstAdminOtpError(message)
      toast.error(message)
    } finally {
      setFirstAdminOtpLoading(false)
    }
  }

  const handleSendOtp = async () => {
    if (!forgotEmail.trim()) {
      setForgotMessage('Please enter your email.')
      return
    }

    setForgotLoading(true)
    setForgotMessage('')

    try {
      await authApi.forgotPassword({ email: forgotEmail.trim() })
      setForgotStep('verify')
      setForgotOtpExpiresAt(Date.now() + 60 * 1000)
      setForgotOtpSecondsLeft(60)
      toast.success('OTP sent to your email.')
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Unable to send OTP. Please try again.')
      setForgotMessage(message)
      toast.error(message)
    } finally {
      setForgotLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!forgotEmail.trim() || !forgotOtp.trim()) {
      setForgotMessage('Please enter the OTP sent to your email.')
      return
    }

    if (forgotOtpSecondsLeft <= 0) {
      toast.error('OTP has expired. Please request a new code.')
      return
    }

    setForgotLoading(true)
    setForgotMessage('')

    try {
      await authApi.verifyOtp({ email: forgotEmail.trim(), otp: forgotOtp.trim() })
      setForgotStep('reset')
      toast.success('OTP verified successfully.')
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Invalid OTP. Please try again.')
      setForgotMessage(message)
      toast.error(message)
    } finally {
      setForgotLoading(false)
    }
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (showForgotPasswordModal && forgotStep === 'verify' && forgotOtpExpiresAt) {
        const remaining = Math.max(0, Math.ceil((forgotOtpExpiresAt - Date.now()) / 1000))
        setForgotOtpSecondsLeft(remaining)
      }

      if (showFirstAdminOtpModal && firstAdminOtpExpiresAt) {
        const remaining = Math.max(0, Math.ceil((firstAdminOtpExpiresAt - Date.now()) / 1000))
        setFirstAdminOtpSecondsLeft(remaining)

        if (remaining === 0) {
          setFirstAdminOtpError('OTP has expired. Please request a new code.')
        }
      }
    }, 1000)

    return () => window.clearInterval(interval)
  }, [
    forgotOtpExpiresAt,
    forgotStep,
    firstAdminOtpExpiresAt,
    showForgotPasswordModal,
    showFirstAdminOtpModal,
  ])

  const handleResetPassword = async () => {
    if (!forgotEmail.trim() || !newPassword || !confirmNewPassword) {
      setForgotMessage('Please complete all fields.')
      return
    }

    if (newPassword !== confirmNewPassword) {
      setForgotMessage('Passwords do not match.')
      return
    }

    setForgotLoading(true)
    setForgotMessage('')

    try {
      const response = await authApi.resetPassword({
        email: forgotEmail.trim(),
        newPassword,
      })

      toast.success(response.data.message || 'Password reset successfully.')
      closeForgotPasswordModal()
      setForgotOtp('')
      setNewPassword('')
      setConfirmNewPassword('')
    } catch (err: unknown) {
      const message = getApiErrorMessage(err, 'Failed to reset password.')
      setForgotMessage(message)
      toast.error(message)
    } finally {
      setForgotLoading(false)
    }
  }

  const inputStyle = (name: string): React.CSSProperties => ({
    width: '100%',
    padding: '11px 12px 11px 40px',
    border: `1.5px solid ${focusedField === name ? '#2F398A' : '#dde0ef'}`,
    borderRadius: 10,
    fontSize: 14,
    fontFamily: "'Sora', 'Segoe UI', sans-serif",
    color: '#1a2060',
    background: focusedField === name ? '#fff' : '#f7f8fc',
    outline: 'none',
    boxShadow: focusedField === name ? '0 0 0 3px rgba(47,57,138,0.15)' : 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s, background 0.2s',
  })

  return (
    <div style={{
      minHeight: '100vh',
      background: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Sora', 'Segoe UI', sans-serif",
      padding: '40px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* background decorations */}
      <div style={{ position: 'absolute', top: -180, left: -180, width: 520, height: 520, borderRadius: '50%', background: 'rgba(47,57,138,0.06)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: -140, right: -120, width: 420, height: 420, borderRadius: '50%', background: 'rgba(47,57,138,0.05)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(circle, rgba(47,57,138,0.08) 1px, transparent 1px)', backgroundSize: '28px 28px', pointerEvents: 'none' }} />

      {/* Device and Login card container*/}
      <div style={{ display: 'flex', gap: 80, alignItems: 'center', justifyContent: 'center', width: '100%', maxWidth: 1200 }}>
        
        {/* Left Section: Title + Devices */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', flex: 1 }}>
          <div style={{ marginBottom: 50 }}>
            <h1 style={{ 
              fontSize: 82, 
              fontWeight: 700, 
              color: '#2F398A', 
              letterSpacing: '-0.03em', 
              margin: 0,
              lineHeight: 0.9,
              background: 'linear-gradient(135deg, #2F398A 0%, #5a6fd6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textTransform: 'none',
            }}>
              Ride Motto
            </h1>
            <p style={{ 
              fontSize: 20, 
              color: '#6b7280', 
              marginTop: 16, 
              fontWeight: 500,
              maxWidth: 480,
              lineHeight: 1.5 
            }}>
              The motto for your ride's maintenance and repair.
            </p>
          </div>

          {/* Device Container */}
          <div style={{ 
            position: 'relative', 
            width: '100%', 
            maxWidth: 500, 
            height: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            userSelect: 'none'
          }}>
            {/* Tablet (Larger, Back) */}
            <div style={{
              position: 'absolute',
              left: '0',
              top: '0',
              width: '85%',
              zIndex: 1,
              filter: 'drop-shadow(0 25px 50px rgba(47,57,138,0.15))',
              animation: 'float 6s ease-in-out infinite'
            }}>
              <img 
                src={TabletSVG} 
                alt="Admin Tablet View" 
                style={{ width: '100%', height: 'auto', borderRadius: '38px' }} 
              />
            </div>

            {/* Phone (Smaller, Front) */}
            <div style={{
              position: 'absolute',
              right: '0',
              bottom: '0',
              width: '50%',
              zIndex: 2,
              filter: 'drop-shadow(0 25px 50px rgba(0,0,0,0.2))',
              animation: 'float 6s ease-in-out infinite 1s'
            }}>
              <img 
                src={PhoneSVG} 
                alt="Admin Phone View" 
                style={{ width: '100%', height: 'auto', borderRadius: '32px' }} 
              />
            </div>
          </div>
        </div>

      {/* login card */}
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: 440 }}>
        <div style={{
          background: '#ffffff',
          borderRadius: 20,
          border: '1px solid rgba(47,57,138,0.12)',
          boxShadow: '0 8px 40px rgba(47,57,138,0.12), 0 2px 8px rgba(47,57,138,0.06)',
          overflow: 'hidden',
        }}>

          {/* top color bar */}
          <div style={{ height: 4, background: 'linear-gradient(90deg, #2F398A, #5a6fd6)' }} />

          {/* header */}
          <div style={{ padding: '32px 40px 26px', borderBottom: '1px solid #eef0f8' }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#111827', letterSpacing: '-0.03em', lineHeight: 1.2, margin: 0 }}>
              Welcome back
            </h1>
            <p style={{ marginTop: 6, fontSize: 13, color: '#6b7280', fontWeight: 400, lineHeight: 1.5 }}>
              Authorized personnel only · All sessions are logged
            </p>
          </div>

          {/* form */}
          <div style={{ padding: '28px 40px 40px' }}>

            {/* email field */}
            <div style={{ marginBottom: 18 }}>
              <label htmlFor="login-email" style={{
                display: 'block', marginBottom: 7,
                fontSize: 10.5, fontWeight: 600, color: '#374151',
                letterSpacing: '0.08em', textTransform: 'uppercase',
              }}>
                Admin Email
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: 13, color: focusedField === 'email' ? '#2F398A' : '#9ca3af', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                    <polyline points="22,6 12,13 2,6"/>
                  </svg>
                </span>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your Email"
                  autoComplete="email"
                  autoFocus
                  style={inputStyle('email')}
                />
              </div>
            </div>

            {/* password field */}
            <div style={{ marginBottom: 15 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <label htmlFor="login-password" style={{
                  fontSize: 10.5, fontWeight: 600, color: '#374151',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>
                  Password
                </label>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: 13, color: focusedField === 'password' ? '#2F398A' : '#9ca3af', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  style={{ ...inputStyle('password'), paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 4 }}
                >
                  {showPassword ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                  
                </button>
                
              </div>
            </div>

            {error && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 8,
                marginTop: -4,
                marginBottom: 14,
                fontSize: 13,
                color: '#dc2626',
                lineHeight: 1.45,
              }}>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
                <span>{error}</span>
              </div>
            )}

            {/* login button */}
            <button
              type="button"
              onClick={handleLogin}
              disabled={isLoading}
              onMouseEnter={() => setBtnHovered(true)}
              onMouseLeave={() => setBtnHovered(false)}
              style={{
                width: '100%',
                padding: '13px 20px',
                  background: isLoading ? '#232d72' : btnHovered ? '#3a44a8' : '#2F398A',
                border: 'none',
                borderRadius: 11,
                color: '#ffffff',
                fontSize: 14.5,
                fontWeight: 600,
                cursor: isLoading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                  boxShadow: btnHovered && !isLoading ? '0 8px 28px rgba(47,57,138,0.45)' : '0 4px 16px rgba(47,57,138,0.3)',
                transition: 'background 0.2s, box-shadow 0.2s',
              }}
            >
              {isLoading ? (
                <Loading variant="button" size="sm" message="Signing in..." />
              ) : (
                'Sign in'
              )}
            </button>

            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <button
                type="button"
                onClick={openForgotPasswordModal}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#2F398A',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  padding: 0,
                }}
              >
                Forgot password?
              </button>
            </div>

            {checkingAdminAccount && (
              <div style={{ marginTop: 14, textAlign: 'center' }}>
                <Loading variant="inline" size="sm" message="Checking admin status..." />
              </div>
            )}

            {!checkingAdminAccount && !hasAdminAccount && (
              <div style={{ marginTop: 14, textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={openFirstAdminModal}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    color: '#2F398A',
                    fontSize: 12.5,
                    fontWeight: 600,
                    textDecoration: 'underline',
                    textUnderlineOffset: 3,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Create first admin account
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
        {showForgotPasswordModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 9999,
          }}>
            <div style={{
              width: '100%',
              maxWidth: 460,
              background: '#ffffff',
              borderRadius: 18,
              border: '1px solid rgba(47,57,138,0.12)',
              boxShadow: '0 24px 80px rgba(15, 23, 42, 0.24)',
              overflow: 'hidden',
            }}>
              <div style={{ padding: '22px 24px 18px', borderBottom: '1px solid #eef0f8' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 6 }}>
                  Reset password
                </div>
                <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>
                  {forgotStep === 'email'
                    ? 'Enter the email address used for the admin account. We will send an OTP first.'
                    : 'Enter the OTP from your email and choose a new password.'}
                </div>
              </div>

              <div style={{ padding: '20px 24px 24px' }}>
                <div style={{ display: 'grid', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: '#374151' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      disabled={forgotLoading}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                  </div>

                  {forgotStep === 'verify' && (
                    <div>
                      <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: '#374151' }}>
                        OTP
                      </label>
                      <input
                        type="text"
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value)}
                        disabled={forgotLoading}
                        placeholder="Enter the OTP from your email"
                        style={{
                          width: '100%',
                          boxSizing: 'border-box',
                          padding: '11px 12px',
                          borderRadius: 10,
                          border: '1.5px solid #dde0ef',
                          outline: 'none',
                          fontSize: 14,
                          fontFamily: "'Sora', 'Segoe UI', sans-serif",
                          color: '#1a2060',
                          background: '#f7f8fc',
                        }}
                      />
                      <div style={{ marginTop: 6, fontSize: 12, color: forgotOtpSecondsLeft > 0 ? '#64748b' : '#dc2626', fontWeight: 600 }}>
                        {forgotOtpSecondsLeft > 0 ? (
                          `OTP expires in ${forgotOtpSecondsLeft}s`
                        ) : (
                          <>
                            <span>OTP has expired. </span>
                            <button
                              type="button"
                              onClick={handleSendOtp}
                              disabled={forgotLoading}
                              style={{
                                border: 'none',
                                background: 'transparent',
                                color: '#dc2626',
                                fontSize: 12,
                                fontWeight: 700,
                                textDecoration: 'underline',
                                textUnderlineOffset: 2,
                                cursor: forgotLoading ? 'not-allowed' : 'pointer',
                                padding: 0,
                              }}
                            >
                              Request a new code
                            </button>
                            <span>.</span>
                          </>
                        )}
                      </div>
                    </div>
                  )}

                  {forgotStep === 'reset' && (
                    <>
                      <div>
                        <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: '#374151' }}>
                          New password
                        </label>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            disabled={forgotLoading}
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              padding: '11px 12px 11px 12px',
                              paddingRight: 40,
                              borderRadius: 10,
                              border: '1.5px solid #dde0ef',
                              outline: 'none',
                              fontSize: 14,
                              fontFamily: "'Sora', 'Segoe UI', sans-serif",
                              color: '#1a2060',
                              background: '#f7f8fc',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            disabled={forgotLoading}
                            style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: forgotLoading ? 'not-allowed' : 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 4, opacity: forgotLoading ? 0.5 : 1 }}
                          >
                            {showNewPassword ? (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                                <line x1="1" y1="1" x2="23" y2="23"/>
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                <circle cx="12" cy="12" r="3"/>
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: '#374151' }}>
                          Confirm new password
                        </label>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                          <input
                            type={showConfirmNewPassword ? 'text' : 'password'}
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            disabled={forgotLoading}
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              padding: '11px 12px 11px 12px',
                              paddingRight: 40,
                              borderRadius: 10,
                              border: '1.5px solid #dde0ef',
                              outline: 'none',
                              fontSize: 14,
                              fontFamily: "'Sora', 'Segoe UI', sans-serif",
                              color: '#1a2060',
                              background: '#f7f8fc',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmNewPassword(!showConfirmNewPassword)}
                            disabled={forgotLoading}
                            style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: forgotLoading ? 'not-allowed' : 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 4, opacity: forgotLoading ? 0.5 : 1 }}
                          >
                            {showConfirmNewPassword ? (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                                <line x1="1" y1="1" x2="23" y2="23"/>
                              </svg>
                            ) : (
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                                <circle cx="12" cy="12" r="3"/>
                              </svg>
                            )}
                          </button>
                        </div>
                      </div>
                    </>
                  )}

                  {forgotMessage && forgotMessage !== 'OTP has expired. Please request a new code.' && (
                    <div style={{ fontSize: 13, color: '#dc2626', lineHeight: 1.4 }}>
                      {forgotMessage}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={closeForgotPasswordModal}
                      disabled={forgotLoading}
                      style={{
                        flex: 1,
                        padding: '12px 16px',
                        borderRadius: 11,
                        border: '1px solid #e2e8f0',
                        background: '#f8fafc',
                        color: '#334155',
                        cursor: 'pointer',
                        fontSize: 14,
                        fontWeight: 600,
                      }}
                    >
                      Cancel
                    </button>

                    {forgotStep === 'email' ? (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={forgotLoading}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          borderRadius: 11,
                          border: 'none',
                          background: forgotLoading ? '#232d72' : '#2F398A',
                          color: '#ffffff',
                          cursor: forgotLoading ? 'not-allowed' : 'pointer',
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {forgotLoading ? <Loading variant="button" size="sm" message="Sending..." /> : 'Send OTP'}
                      </button>
                    ) : forgotStep === 'verify' ? (
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={forgotLoading || forgotOtpSecondsLeft <= 0}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          borderRadius: 11,
                          border: 'none',
                          background: forgotLoading || forgotOtpSecondsLeft <= 0 ? '#8b96da' : '#2F398A',
                          color: '#ffffff',
                          cursor: forgotLoading || forgotOtpSecondsLeft <= 0 ? 'not-allowed' : 'pointer',
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {forgotLoading ? <Loading variant="button" size="sm" message="Verifying..." /> : 'Verify OTP'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResetPassword}
                        disabled={forgotLoading}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          borderRadius: 11,
                          border: 'none',
                          background: forgotLoading ? '#232d72' : '#2F398A',
                          color: '#ffffff',
                          cursor: forgotLoading ? 'not-allowed' : 'pointer',
                          fontSize: 14,
                          fontWeight: 600,
                        }}
                      >
                        {forgotLoading ? <Loading variant="button" size="sm" message="Saving..." /> : 'Reset Password'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {showFirstAdminModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.58)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 10000,
          }}>
            <div style={{
              width: '100%',
              maxWidth: 520,
              background: '#ffffff',
              borderRadius: 18,
              border: '1px solid rgba(47,57,138,0.12)',
              boxShadow: '0 24px 80px rgba(15, 23, 42, 0.24)',
              overflow: 'hidden',
            }}>
              <div style={{ padding: '22px 24px 18px', borderBottom: '1px solid #eef0f8' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 6 }}>
                  Create first admin account
                </div>
                <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>
                  This will only work if no admin account exists yet.
                </div>
              </div>

              <div style={{ padding: '20px 24px 24px' }}>
                  {firstAdminError && (
                  <div style={{ marginBottom: 16, fontSize: 13, color: '#dc2626', lineHeight: 1.4 }}>
                    {firstAdminError}
                  </div>
                )}

                <div style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                    <input
                      type="text"
                      value={firstAdminForm.firstname}
                      onChange={(e) => setFirstAdminForm((current) => ({ ...current, firstname: e.target.value }))}
                      placeholder="First name"
                      disabled={firstAdminLoading}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                    <input
                      type="text"
                      value={firstAdminForm.lastname}
                      onChange={(e) => setFirstAdminForm((current) => ({ ...current, lastname: e.target.value }))}
                      placeholder="Last name"
                      disabled={firstAdminLoading}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                  </div>

                  <input
                    type="email"
                    value={firstAdminForm.email}
                    onChange={(e) => setFirstAdminForm((current) => ({ ...current, email: e.target.value }))}
                    placeholder="Admin email"
                    disabled={firstAdminLoading}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: '1.5px solid #dde0ef',
                      outline: 'none',
                      fontSize: 14,
                      fontFamily: "'Sora', 'Segoe UI', sans-serif",
                      color: '#1a2060',
                      background: '#f7f8fc',
                    }}
                  />

                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type={showFirstAdminPassword ? 'text' : 'password'}
                      value={firstAdminForm.password}
                      onChange={(e) => setFirstAdminForm((current) => ({ ...current, password: e.target.value }))}
                      placeholder="Password"
                      disabled={firstAdminLoading}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        paddingRight: 40,
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowFirstAdminPassword((current) => !current)}
                      disabled={firstAdminLoading}
                      style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: firstAdminLoading ? 'not-allowed' : 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 4, opacity: firstAdminLoading ? 0.5 : 1 }}
                    >
                      {showFirstAdminPassword ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>

                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type={showFirstAdminConfirmPassword ? 'text' : 'password'}
                      value={firstAdminForm.confirmPassword}
                      onChange={(e) => setFirstAdminForm((current) => ({ ...current, confirmPassword: e.target.value }))}
                      placeholder="Confirm password"
                      disabled={firstAdminLoading}
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        paddingRight: 40,
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowFirstAdminConfirmPassword((current) => !current)}
                      disabled={firstAdminLoading}
                      style={{ position: 'absolute', right: 12, background: 'none', border: 'none', cursor: firstAdminLoading ? 'not-allowed' : 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center', padding: 4, opacity: firstAdminLoading ? 0.5 : 1 }}
                    >
                      {showFirstAdminConfirmPassword ? (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                          <line x1="1" y1="1" x2="23" y2="23"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                          <circle cx="12" cy="12" r="3"/>
                        </svg>
                      )}
                    </button>
                  </div>

                  <input
                    type="text"
                    value={firstAdminForm.phone || ''}
                    onChange={(e) => setFirstAdminForm((current) => ({ ...current, phone: e.target.value }))}
                    placeholder="Phone number (optional)"
                    disabled={firstAdminLoading}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: '1.5px solid #dde0ef',
                      outline: 'none',
                      fontSize: 14,
                      fontFamily: "'Sora', 'Segoe UI', sans-serif",
                      color: '#1a2060',
                      background: '#f7f8fc',
                    }}
                  />

                  <input
                    type="text"
                    value={firstAdminForm.address || ''}
                    onChange={(e) => setFirstAdminForm((current) => ({ ...current, address: e.target.value }))}
                    placeholder="Address (optional)"
                    disabled={firstAdminLoading}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '11px 12px',
                      borderRadius: 10,
                      border: '1.5px solid #dde0ef',
                      outline: 'none',
                      fontSize: 14,
                      fontFamily: "'Sora', 'Segoe UI', sans-serif",
                      color: '#1a2060',
                      background: '#f7f8fc',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    onClick={closeFirstAdminModal}
                    disabled={firstAdminLoading}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: 11,
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      color: '#334155',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleRequestFirstAdminOtp}
                    disabled={firstAdminLoading}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: 11,
                      border: 'none',
                      background: firstAdminLoading ? '#232d72' : '#2F398A',
                      color: '#ffffff',
                      cursor: firstAdminLoading ? 'not-allowed' : 'pointer',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    {firstAdminLoading ? <Loading variant="button" size="sm" message="Sending OTP..." /> : 'Create admin'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showFirstAdminOtpModal && (
          <div style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.58)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            zIndex: 10001,
          }}>
            <div style={{
              width: '100%',
              maxWidth: 460,
              background: '#ffffff',
              borderRadius: 18,
              border: '1px solid rgba(47,57,138,0.12)',
              boxShadow: '0 24px 80px rgba(15, 23, 42, 0.24)',
              overflow: 'hidden',
            }}>
              <div style={{ padding: '22px 24px 18px', borderBottom: '1px solid #eef0f8' }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: '#111827', marginBottom: 6 }}>
                  Verify admin OTP
                </div>
                <div style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.5 }}>
                  Enter the OTP we sent to {firstAdminForm.email.trim()} to create the first admin account.
                </div>
              </div>

              <div style={{ padding: '20px 24px 24px' }}>
                {firstAdminOtpError ? (
                  <div style={{ marginBottom: 16, fontSize: 13, color: '#dc2626', lineHeight: 1.4 }}>
                    {firstAdminOtpError}
                  </div>
                ) : null}

                <div style={{ display: 'grid', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 600, color: '#374151' }}>
                      OTP
                    </label>
                    <input
                      type="text"
                      value={firstAdminOtp}
                      onChange={(e) => setFirstAdminOtp(e.target.value)}
                      disabled={firstAdminOtpLoading}
                      placeholder="Enter the OTP from your email"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '11px 12px',
                        borderRadius: 10,
                        border: '1.5px solid #dde0ef',
                        outline: 'none',
                        fontSize: 14,
                        fontFamily: "'Sora', 'Segoe UI', sans-serif",
                        color: '#1a2060',
                        background: '#f7f8fc',
                      }}
                    />
                    <div style={{ marginTop: 6, fontSize: 12, color: firstAdminOtpSecondsLeft > 0 ? '#64748b' : '#dc2626', fontWeight: 600 }}>
                      {firstAdminOtpSecondsLeft > 0 ? (
                        `OTP expires in ${firstAdminOtpSecondsLeft}s`
                      ) : (
                        <>
                          <span>OTP has expired. </span>
                          <button
                            type="button"
                            onClick={handleRequestFirstAdminOtp}
                            disabled={firstAdminLoading || firstAdminOtpLoading}
                            style={{
                              border: 'none',
                              background: 'transparent',
                              color: '#dc2626',
                              fontSize: 12,
                              fontWeight: 700,
                              textDecoration: 'underline',
                              textUnderlineOffset: 2,
                              cursor: firstAdminLoading || firstAdminOtpLoading ? 'not-allowed' : 'pointer',
                              padding: 0,
                            }}
                          >
                            Request a new code
                          </button>
                          <span>.</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    onClick={handleBackFromFirstAdminOtp}
                    disabled={firstAdminOtpLoading}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: 11,
                      border: '1px solid #e2e8f0',
                      background: '#f8fafc',
                      color: '#334155',
                      cursor: 'pointer',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleVerifyFirstAdminOtp}
                    disabled={firstAdminOtpLoading || firstAdminOtpSecondsLeft <= 0}
                    style={{
                      flex: 1,
                      padding: '12px 16px',
                      borderRadius: 11,
                      border: 'none',
                      background: firstAdminOtpLoading || firstAdminOtpSecondsLeft <= 0 ? '#8b96da' : '#2F398A',
                      color: '#ffffff',
                      cursor: firstAdminOtpLoading || firstAdminOtpSecondsLeft <= 0 ? 'not-allowed' : 'pointer',
                      fontSize: 14,
                      fontWeight: 600,
                    }}
                  >
                    {firstAdminOtpLoading ? <Loading variant="button" size="sm" message="Verifying..." /> : 'Verify OTP'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* bottom status */}
        {/* <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{
              width: 5, height: 5, borderRadius: '50%',
              background: '#22c55e', display: 'inline-block',
              animation: 'pulse 2s infinite',
            }} />
            <span style={{ fontSize: 10.5, color: '#9ca3af' }}>Systems operational</span>
          </div>
        </div> */}

      </div>
    </div>
  )
}

export default LoginPage
