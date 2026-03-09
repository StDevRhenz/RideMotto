import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '@/services/authService'
import type { LoginPayload } from '@/types/auth.types'
import { tokenUtils } from '@/utils/tokenUtils'
// import { tokenUtils } from '@/utils/tokenUtils'

const BLUE = '#2F398A'
const BLUE_DIM = '#232d72'
const BLUE_FOCUS = 'rgba(47,57,138,0.15)'

const LoginPage: React.FC = () => {
  const navigate = useNavigate()


  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [btnHovered, setBtnHovered] = useState(false)

  useEffect(() => {
    if (tokenUtils.isAuthenticated()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);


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
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }
  


  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleLogin()
  }

  const inputStyle = (name: string): React.CSSProperties => ({
    width: '100%',
    padding: '11px 12px 11px 40px',
    border: `1.5px solid ${focusedField === name ? BLUE : '#dde0ef'}`,
    borderRadius: 10,
    fontSize: 14,
    fontFamily: "'Sora', 'Segoe UI', sans-serif",
    color: '#1a2060',
    background: focusedField === name ? '#fff' : '#f7f8fc',
    outline: 'none',
    boxShadow: focusedField === name ? `0 0 0 3px ${BLUE_FOCUS}` : 'none',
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
          <div style={{ height: 4, background: `linear-gradient(90deg, ${BLUE}, #5a6fd6)` }} />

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

            {/* error message */}
            {error && (
              <div style={{
                display: 'flex', alignItems: 'flex-start', gap: 9,
                background: '#fef2f2', border: '1px solid #fecaca',
                borderRadius: 10, padding: '10px 14px', marginBottom: 20,
              }}>
                <svg style={{ flexShrink: 0, marginTop: 1 }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span style={{ fontSize: 13, color: '#dc2626', lineHeight: 1.4 }}>{error}</span>
              </div>
            )}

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
                <span style={{ position: 'absolute', left: 13, color: focusedField === 'email' ? BLUE : '#9ca3af', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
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
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <label htmlFor="login-password" style={{
                  fontSize: 10.5, fontWeight: 600, color: '#374151',
                  letterSpacing: '0.08em', textTransform: 'uppercase',
                }}>
                  Password
                </label>
              </div>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <span style={{ position: 'absolute', left: 13, color: focusedField === 'password' ? BLUE : '#9ca3af', pointerEvents: 'none', display: 'flex', alignItems: 'center' }}>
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
                background: isLoading ? BLUE_DIM : btnHovered ? '#3a44a8' : BLUE,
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
                <>
                  <span style={{
                    width: 18, height: 18,
                    border: '2px solid rgba(255,255,255,0.35)',
                    borderTopColor: '#fff',
                    borderRadius: '50%',
                    display: 'inline-block',
                    animation: 'spin 0.7s linear infinite',
                    flexShrink: 0,
                  }} />
                  <span>Signing in…</span>
                </>
              ) : (
                'Sign in'
              )}
            </button>

          </div>
        </div>

        {/* bottom status */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <span style={{
              width: 5, height: 5, borderRadius: '50%',
              background: '#22c55e', display: 'inline-block',
              animation: 'pulse 2s infinite',
            }} />
            <span style={{ fontSize: 10.5, color: '#9ca3af' }}>Systems operational</span>
          </div>
        </div>

      </div>
    </div>
  )
}

export default LoginPage