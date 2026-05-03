import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginUser, signUpUser } from '../services/auth'
import { Shield, Eye, EyeOff, AlertCircle, Mail, Lock, User, Activity } from 'lucide-react'

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }
    if (mode === 'signup' && !fullName) {
      setError('Please enter your full name')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      if (mode === 'login') {
        await loginUser(email, password)
        navigate('/dashboard')
      } else {
        await signUpUser(email, password, fullName)
        setSuccess('Account created! You can now sign in.')
        setMode('login')
        setEmail('')
        setPassword('')
        setFullName('')
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0e1a 0%, #0f1629 50%, #0a0e1a 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '16px',
      fontFamily: "'Inter', -apple-system, sans-serif",
      position: 'relative',
      overflow: 'hidden',
    }}>

      {/* Animated background orbs */}
      <div style={{
        position: 'absolute', top: '10%', left: '10%',
        width: '400px', height: '400px',
        background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
        animation: 'pulse 4s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', bottom: '10%', right: '10%',
        width: '350px', height: '350px',
        background: 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
        animation: 'pulse 4s ease-in-out infinite 2s',
      }} />
      <div style={{
        position: 'absolute', top: '50%', right: '20%',
        width: '200px', height: '200px',
        background: 'radial-gradient(circle, rgba(6,182,212,0.08) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />

      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .input-field {
          width: 100%;
          padding: 14px 16px 14px 48px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: white;
          font-size: 15px;
          outline: none;
          transition: all 0.3s ease;
          box-sizing: border-box;
        }
        .input-field:focus {
          border-color: rgba(59,130,246,0.6);
          background: rgba(59,130,246,0.08);
          box-shadow: 0 0 0 3px rgba(59,130,246,0.1);
        }
        .input-field::placeholder { color: rgba(255,255,255,0.25); }
        .submit-btn {
          width: 100%;
          padding: 15px;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          color: white;
          cursor: pointer;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59,130,246,0.4);
        }
        .submit-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .tab-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .stat-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
        }
      `}</style>

      <div style={{
        width: '100%', maxWidth: '440px',
        animation: 'fadeIn 0.6s ease-out',
        position: 'relative', zIndex: 1,
      }}>

        {/* Logo section */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center',
            justifyContent: 'center',
            width: '80px', height: '80px', borderRadius: '24px',
            background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.2))',
            border: '1px solid rgba(59,130,246,0.3)',
            marginBottom: '16px',
            animation: 'float 3s ease-in-out infinite',
          }}>
            <Shield size={40} color="#3b82f6" />
          </div>
          <h1 style={{
            fontSize: '32px', fontWeight: '800', color: 'white',
            margin: '0 0 6px',
            background: 'linear-gradient(135deg, #ffffff, #94a3b8)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>CrimeWatch</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: 0 }}>
            Crime Rate Detection & Analysis System
          </p>

          {/* Stats bar */}
          <div style={{
            display: 'flex', justifyContent: 'center', gap: '32px',
            marginTop: '20px', padding: '12px 24px',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '12px', border: '1px solid rgba(255,255,255,0.06)',
          }}>
            {[
              { label: 'Areas Monitored', value: '24+' },
              { label: 'Crime Records', value: '10K+' },
              { label: 'Alerts', value: 'Live' },
            ].map((s) => (
              <div key={s.label} className="stat-item">
                <span style={{ color: '#3b82f6', fontWeight: '700', fontSize: '16px' }}>{s.value}</span>
                <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px' }}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.04)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '24px',
          padding: '32px',
          boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
        }}>

          {/* Tabs */}
          <div style={{
            display: 'flex', gap: '8px',
            background: 'rgba(0,0,0,0.3)',
            borderRadius: '10px', padding: '4px',
            marginBottom: '28px',
          }}>
            {(['login', 'signup'] as const).map((tab) => (
              <button
                key={tab}
                className="tab-btn"
                onClick={() => { setMode(tab); setError(''); setSuccess('') }}
                style={{
                  background: mode === tab
                    ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)'
                    : 'transparent',
                  color: mode === tab ? 'white' : 'rgba(255,255,255,0.4)',
                }}
              >
                {tab === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Error message */}
          {error && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '12px', padding: '14px',
              marginBottom: '20px',
            }}>
              <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0 }} />
              <p style={{ color: '#ef4444', fontSize: '14px', margin: 0 }}>{error}</p>
            </div>
          )}

          {/* Success message */}
          {success && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '10px',
              background: 'rgba(16,185,129,0.1)',
              border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: '12px', padding: '14px',
              marginBottom: '20px',
            }}>
              <Activity size={18} color="#10b981" style={{ flexShrink: 0 }} />
              <p style={{ color: '#10b981', fontSize: '14px', margin: 0 }}>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

              {/* Full name (signup only) */}
              {mode === 'signup' && (
                <div style={{ position: 'relative' }}>
                  <User size={18} color="rgba(255,255,255,0.3)" style={{
                    position: 'absolute', left: '14px', top: '50%',
                    transform: 'translateY(-50%)', pointerEvents: 'none',
                  }} />
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Full Name"
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                  />
                </div>
              )}

              {/* Email */}
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="rgba(255,255,255,0.3)" style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', pointerEvents: 'none',
                }} />
                <input
                  type="email"
                  className="input-field"
                  placeholder="Email Address"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>

              {/* Password */}
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="rgba(255,255,255,0.3)" style={{
                  position: 'absolute', left: '14px', top: '50%',
                  transform: 'translateY(-50%)', pointerEvents: 'none',
                }} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ paddingRight: '48px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute', right: '14px', top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none', border: 'none',
                    cursor: 'pointer', padding: 0,
                    color: 'rgba(255,255,255,0.3)',
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                className="submit-btn"
                disabled={loading}
                style={{ marginTop: '8px' }}
              >
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
                    <div style={{
                      width: '18px', height: '18px',
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: 'white', borderRadius: '50%',
                      animation: 'spin 0.8s linear infinite',
                    }} />
                    {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                  </span>
                ) : (
                  mode === 'login' ? 'Sign In to Dashboard' : 'Create Account'
                )}
              </button>
            </div>
          </form>

          {/* Footer */}
          <div style={{
            marginTop: '24px', paddingTop: '20px',
            borderTop: '1px solid rgba(255,255,255,0.06)',
            textAlign: 'center',
          }}>
            <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px', margin: 0 }}>
              🔒 Secured by Supabase Auth · CrimeWatch v1.0
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}