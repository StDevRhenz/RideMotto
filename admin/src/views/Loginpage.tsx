import React, { useState, useEffect, useRef } from 'react'

const BLUE = '#2F398A'
const BLUE_DIM = '#232d72'
const BLUE_FOCUS = 'rgba(47,57,138,0.15)'

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 520 : false
  )
  const [focusedField, setFocusedField] = useState<string | null>(null)
  const [btnHovered, setBtnHovered] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 520)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const raf = requestAnimationFrame(() => el.classList.add('lp-mounted'))
    return () => cancelAnimationFrame(raf)
  }, [])

  const handleLogin = () => {

  }

  const handleForgotPassword = () => {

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
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.35} }
        @keyframes lpFadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { margin: 0; }
        .lp-wrapper { opacity: 0; }
        .lp-wrapper.lp-mounted { animation: lpFadeUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
      `}</style>

      <div style={{
        minHeight: '100vh',
        background: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Sora', 'Segoe UI', sans-serif",
        padding: isMobile ? '20px 16px' : '40px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}>

        <div style={{
          position: 'absolute', top: -180, left: -180,
          width: 520, height: 520, borderRadius: '50%',
          background: 'rgba(47,57,138,0.06)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -140, right: -120,
          width: 420, height: 420, borderRadius: '50%',
          background: 'rgba(47,57,138,0.05)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', top: '55%', right: -60,
          width: 200, height: 200, borderRadius: '50%',
          background: 'rgba(47,57,138,0.04)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(47,57,138,0.08) 1px, transparent 1px)',
          backgroundSize: '28px 28px', pointerEvents: 'none',
        }} />

        <div ref={wrapperRef} className="lp-wrapper" style={{
          position: 'relative', zIndex: 2,
          width: '100%', maxWidth: 440,
        }}>

          <div style={{
            background: '#ffffff',
            borderRadius: 20,
            border: '1px solid rgba(47,57,138,0.12)',
            boxShadow: '0 8px 40px rgba(47,57,138,0.12), 0 2px 8px rgba(47,57,138,0.06)',
            overflow: 'hidden',
          }}>

            <div style={{ height: 4, background: `linear-gradient(90deg, ${BLUE}, #5a6fd6)` }} />

            <div style={{
              padding: isMobile ? '24px 24px 20px' : '32px 40px 26px',
              borderBottom: '1px solid #eef0f8',
            }}>
              <h1 style={{
                fontSize: isMobile ? 22 : 26,
                fontWeight: 700, color: '#111827',
                letterSpacing: '-0.03em', lineHeight: 1.2, margin: 0,
              }}>Welcome back</h1>
              <p style={{
                marginTop: 6, fontSize: 13,
                color: '#6b7280', fontWeight: 400, lineHeight: 1.5,
              }}>
                Authorized personnel only · All sessions are logged
              </p>
            </div>

            <div style={{ padding: isMobile ? '22px 24px 32px' : '28px 40px 40px' }}>

              {error && (
                <div style={{
                  display: 'flex', alignItems: 'flex-start', gap: 9,
                  background: '#fef2f2', border: '1px solid #fecaca',
                  borderRadius: 10, padding: '10px 14px', marginBottom: 20,
                  animation: 'lpFadeUp 0.2s ease',
                }}>
                  <svg style={{ flexShrink: 0, marginTop: 1 }} width="14" height="14"
                    viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="12" y1="8" x2="12" y2="12"/>
                    <line x1="12" y1="16" x2="12.01" y2="16"/>
                  </svg>
                  <span style={{ fontSize: 13, color: '#dc2626', lineHeight: 1.4 }}>{error}</span>
                </div>
              )}

              <div style={{ marginBottom: 18 }}>
                <label htmlFor="login-email" style={{
                  display: 'block', marginBottom: 7,
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: 10.5, fontWeight: 600, color: '#374151',
                  letterSpacing: '0.08em', textTransform: 'uppercase' as const,
                }}>Admin Email</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    position: 'absolute', left: 13,
                    color: focusedField === 'email' ? BLUE : '#9ca3af',
                    pointerEvents: 'none', display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s',
                  }}>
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
                    placeholder="admin@email.com"
                    autoComplete="username"
                    autoFocus
                    style={inputStyle('email')}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                  <label htmlFor="login-password" style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10.5, fontWeight: 600, color: '#374151',
                    letterSpacing: '0.08em', textTransform: 'uppercase' as const,
                  }}>Password</label>
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    style={{
                      background: 'none', border: 'none', padding: 0,
                      fontSize: 12.5, color: BLUE, cursor: 'pointer',
                      fontWeight: 500, opacity: 0.8,
                      fontFamily: "'Sora', 'Segoe UI', sans-serif",
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <span style={{
                    position: 'absolute', left: 13,
                    color: focusedField === 'password' ? BLUE : '#9ca3af',
                    pointerEvents: 'none', display: 'flex', alignItems: 'center',
                    transition: 'color 0.2s',
                  }}>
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
                    aria-label="Toggle password visibility"
                    style={{
                      position: 'absolute', right: 12,
                      background: 'none', border: 'none',
                      cursor: 'pointer', color: '#9ca3af',
                      display: 'flex', alignItems: 'center', padding: 4,
                    }}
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
                  fontFamily: "'Sora', sans-serif",
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  boxShadow: btnHovered && !isLoading
                    ? '0 8px 28px rgba(47,57,138,0.45)'
                    : '0 4px 16px rgba(47,57,138,0.3)',
                  transition: 'background 0.2s, box-shadow 0.2s',
                  letterSpacing: '0.01em',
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

          <div style={{
            display: 'flex', justifyContent: 'center',
            flexWrap: 'wrap' as const, gap: isMobile ? 12 : 20,
            marginTop: 18,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{
                width: 5, height: 5, borderRadius: '50%',
                background: '#22c55e', display: 'inline-block',
                animation: 'pulse 2s infinite',
              }} />
              <span style={{
                fontSize: 10.5, fontFamily: "'JetBrains Mono', monospace", color: '#9ca3af',
              }}>Systems operational</span>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}

export default LoginPage