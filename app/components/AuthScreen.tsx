'use client'

// AuthScreen.tsx
// The login/signup screen — the first thing the user sees.
// Matches the exact design from your demo HTML.

import { useState } from 'react'

interface AuthScreenProps {
  onLogin: (name: string) => void
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [activeTab, setActiveTab]   = useState<'signin' | 'signup'>('signin')
  const [email,     setEmail]       = useState('')
  const [password,  setPassword]    = useState('')
  const [name,      setName]        = useState('')
  const [workEmail, setWorkEmail]   = useState('')
  const [org,       setOrg]         = useState('')
  const [signupPwd, setSignupPwd]   = useState('')
  const [agreed,    setAgreed]      = useState(false)
  const [strength,  setStrength]    = useState(0)
  const [strengthTxt, setStrengthTxt] = useState('Password strength')
  const [strengthColor, setStrengthColor] = useState('#ef4444')

  // Password strength checker — same logic as the original demo
  const checkStrength = (val: string) => {
    let score = 0
    if (val.length >= 8)            score++
    if (/[A-Z]/.test(val))          score++
    if (/[0-9]/.test(val))          score++
    if (/[^A-Za-z0-9]/.test(val))   score++
    const pct   = [0, 25, 50, 75, 100][score]
    const col   = ['#ef4444','#ef4444','#f59e0b','#eab308','#22c55e'][score]
    const txt   = ['','Weak','Fair','Good','Strong'][score]
    setStrength(pct)
    setStrengthColor(col)
    setStrengthTxt(score === 0 ? 'Password strength' : txt)
    setSignupPwd(val)
  }

  const handleSignIn = () => {
    const uname = email ? email.split('@')[0] : 'admin.root'
    onLogin(uname)
  }

  const handleSignUp = () => {
    if (!agreed) return
    const uname = name || 'New User'
    onLogin(uname)
  }

  return (
    <div id="auth-screen">
      <div className="auth-bg" />
      <div className="auth-grid" />

      <div className="auth-wrap">
        {/* Logo */}
        <div className="auth-logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span className="auth-logo-t">SENTINEL</span>
        </div>

        <div className="auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <button className={`auth-tab${activeTab === 'signin' ? ' active' : ''}`} onClick={() => setActiveTab('signin')}>Sign In</button>
            <button className={`auth-tab${activeTab === 'signup' ? ' active' : ''}`} onClick={() => setActiveTab('signup')}>Sign Up</button>
          </div>

          {/* ── Sign In Form ── */}
          <div className={`auth-form${activeTab === 'signin' ? ' active' : ''}`}>
            <p className="auth-title">Welcome back</p>
            <p className="auth-sub">Sign in to access the SENTINEL PDPA Security Platform</p>

            <div className="auth-badge">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span>256-bit encrypted &bull; ISO 27001 compliant &bull; PDPA certified</span>
            </div>

            <div className="auth-field">
              <label>Email Address</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input className="auth-input" type="email" placeholder="admin@sentinel.sg" value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input className="auth-input" type="password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSignIn()} />
              </div>
            </div>

            <div className="auth-extras">
              <label className="auth-check"><input type="checkbox" defaultChecked /> Remember me</label>
              <button className="auth-link">Forgot password?</button>
            </div>

            <button className="auth-btn" onClick={handleSignIn}>
              Access System
            </button>

            <div className="auth-divider"><span>or continue with</span></div>

            <div className="auth-sso-grid">
              <button className="btn-o" style={{ justifyContent: 'center', padding: '9px', fontSize: '10px' }} onClick={handleSignIn}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="3"/>
                  <path d="M12 8v8M8 12h8"/>
                </svg>
                SSO Login
              </button>
              <button className="btn-o" style={{ justifyContent: 'center', padding: '9px', fontSize: '10px' }} onClick={handleSignIn}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M12 8v4l3 3"/>
                </svg>
                Passkey
              </button>
            </div>

            <p className="auth-terms">Protected by SENTINEL Security &bull; <strong>Singapore PDPA</strong> compliant</p>
          </div>

          {/* ── Sign Up Form ── */}
          <div className={`auth-form${activeTab === 'signup' ? ' active' : ''}`}>
            <p className="auth-title">Create account</p>
            <p className="auth-sub">Join SENTINEL to manage your organisation PDPA compliance</p>

            <div className="auth-field">
              <label>Full Name</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                <input className="auth-input" type="text" placeholder="John Smith" value={name} onChange={e => setName(e.target.value)} />
              </div>
            </div>

            <div className="auth-field">
              <label>Work Email</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input className="auth-input" type="email" placeholder="john@company.sg" value={workEmail} onChange={e => setWorkEmail(e.target.value)} />
              </div>
            </div>

            <div className="auth-field">
              <label>Organisation</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                  <polyline points="9 22 9 12 15 12 15 22"/>
                </svg>
                <input className="auth-input" type="text" placeholder="Acme Pte Ltd" value={org} onChange={e => setOrg(e.target.value)} />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>
              <div className="auth-field-wrap">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input className="auth-input" type="password" placeholder="Min. 8 characters" value={signupPwd} onChange={e => checkStrength(e.target.value)} />
              </div>
              <div className="auth-strength">
                <div className="auth-strength-bar" style={{ width: `${strength}%`, background: strengthColor }} />
              </div>
              <div style={{ fontSize: '9px', color: strengthColor, marginTop: 4 }}>{strengthTxt}</div>
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="auth-check">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                <span>I agree to the <button className="auth-link" style={{ display: 'inline' }}>Terms of Service</button> and <button className="auth-link" style={{ display: 'inline' }}>Privacy Policy</button></span>
              </label>
            </div>

            <button className="auth-btn" onClick={handleSignUp} style={{ opacity: agreed ? 1 : 0.6 }}>
              Create Account
            </button>

            <p className="auth-terms">Your data is encrypted and <strong>PDPA compliant</strong> from day one</p>
          </div>
        </div>
      </div>
    </div>
  )
}