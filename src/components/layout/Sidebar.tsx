import { supabase } from '../../services/supabase'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  Shield, LayoutDashboard, BarChart3, AlertTriangle,
  FileText, Map, Database, LogOut, Activity, ChevronRight
} from 'lucide-react'

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/analysis', icon: BarChart3, label: 'Crime Analysis' },
  { path: '/alerts', icon: AlertTriangle, label: 'Risk Alerts' },
  { path: '/map', icon: Map, label: 'Crime Map' },
  { path: '/reports', icon: FileText, label: 'Reports' },
]

const adminItems = [
  { path: '/admin', icon: Database, label: 'Dataset Manager' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, logout, isAdmin } = useAuth()

  async function handleLogout() {
  try {
    await supabase.auth.signOut({ scope: 'local' })
  } catch (e) {}
  localStorage.clear()
  sessionStorage.clear()
  window.location.replace('/login')
}

  return (
    <div style={{
      width: '260px', minHeight: '100vh',
      background: 'rgba(15,22,41,0.95)',
      backdropFilter: 'blur(20px)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      display: 'flex', flexDirection: 'column',
      padding: '24px 16px',
      position: 'fixed', left: 0, top: 0, bottom: 0,
      zIndex: 100,
    }}>

      {/* Logo */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px',
        padding: '8px 12px', marginBottom: '32px',
      }}>
        <div style={{
          width: '40px', height: '40px', borderRadius: '10px',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Shield size={22} color="white" />
        </div>
        <div>
          <p style={{ color: 'white', fontWeight: '700', fontSize: '16px', margin: 0 }}>CrimeWatch</p>
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: 0 }}>Detection System</p>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        <p style={{
          color: 'rgba(255,255,255,0.25)', fontSize: '11px',
          fontWeight: '600', letterSpacing: '1px',
          padding: '0 12px', marginBottom: '8px',
        }}>MAIN MENU</p>

        {navItems.map((item) => {
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                width: '100%', display: 'flex', alignItems: 'center',
                gap: '12px', padding: '11px 12px', borderRadius: '10px',
                border: 'none', cursor: 'pointer', marginBottom: '4px',
                background: active
                  ? 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(139,92,246,0.1))'
                  : 'transparent',
                borderLeft: active ? '2px solid #3b82f6' : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'
              }}
              onMouseLeave={e => {
                if (!active) (e.currentTarget as HTMLElement).style.background = 'transparent'
              }}
            >
              <item.icon size={18} color={active ? '#3b82f6' : 'rgba(255,255,255,0.4)'} />
              <span style={{
                color: active ? 'white' : 'rgba(255,255,255,0.5)',
                fontSize: '14px', fontWeight: active ? '600' : '400', flex: 1,
                textAlign: 'left',
              }}>{item.label}</span>
              {active && <ChevronRight size={14} color="#3b82f6" />}
            </button>
          )
        })}

        {/* Admin section */}
        {isAdmin && (
          <>
            <p style={{
              color: 'rgba(255,255,255,0.25)', fontSize: '11px',
              fontWeight: '600', letterSpacing: '1px',
              padding: '0 12px', margin: '20px 0 8px',
            }}>ADMIN</p>
            {adminItems.map((item) => {
              const active = location.pathname === item.path
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center',
                    gap: '12px', padding: '11px 12px', borderRadius: '10px',
                    border: 'none', cursor: 'pointer', marginBottom: '4px',
                    background: active
                      ? 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.1))'
                      : 'transparent',
                    borderLeft: active ? '2px solid #8b5cf6' : '2px solid transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <item.icon size={18} color={active ? '#8b5cf6' : 'rgba(255,255,255,0.4)'} />
                  <span style={{
                    color: active ? 'white' : 'rgba(255,255,255,0.5)',
                    fontSize: '14px', fontWeight: active ? '600' : '400',
                    textAlign: 'left',
                  }}>{item.label}</span>
                </button>
              )
            })}
          </>
        )}
      </nav>

      {/* User profile */}
      <div style={{
        padding: '16px 12px',
        background: 'rgba(255,255,255,0.03)',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '14px', color: 'white', fontWeight: '600',
          }}>
            {profile?.full_name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              color: 'white', fontSize: '13px', fontWeight: '600',
              margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>{profile?.full_name || 'User'}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Activity size={10} color={isAdmin ? '#8b5cf6' : '#10b981'} />
              <p style={{
                color: isAdmin ? '#8b5cf6' : '#10b981',
                fontSize: '11px', margin: 0, textTransform: 'capitalize',
              }}>{profile?.role || 'analyst'}</p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px',
            padding: '8px', borderRadius: '8px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.2)',
            color: '#ef4444', fontSize: '13px', cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.2)'}
          onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(239,68,68,0.1)'}
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>
    </div>
  )
}