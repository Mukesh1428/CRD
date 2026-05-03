import { useState, useEffect } from 'react'
import { Bell, RefreshCw, Search } from 'lucide-react'
import { getUnreadAlerts } from '../../services/alerts'
import { useNavigate } from 'react-router-dom'
import { formatTimeAgo } from '../../utils/formatters'
import { getSeverityColor } from '../../utils/formatters'

interface NavbarProps {
  title: string
  onRefresh?: () => void
}

export default function Navbar({ title, onRefresh }: NavbarProps) {
  const [alerts, setAlerts] = useState<any[]>([])
  const [showAlerts, setShowAlerts] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    loadAlerts()
  }, [])

  async function loadAlerts() {
    try {
      const data = await getUnreadAlerts()
      setAlerts(data)
    } catch (e) {}
  }

  async function handleRefresh() {
    setRefreshing(true)
    onRefresh?.()
    await loadAlerts()
    setTimeout(() => setRefreshing(false), 1000)
  }

  return (
    <div style={{
      height: '64px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', padding: '0 24px',
      background: 'rgba(15,22,41,0.8)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      position: 'sticky', top: 0, zIndex: 50,
    }}>
      <h1 style={{ color: 'white', fontSize: '18px', fontWeight: '600', margin: 0 }}>
        {title}
      </h1>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

        {/* Refresh */}
        <button onClick={handleRefresh} style={{
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '10px', padding: '8px',
          cursor: 'pointer', color: 'rgba(255,255,255,0.6)',
          display: 'flex', alignItems: 'center',
          transition: 'all 0.2s',
        }}>
          <RefreshCw size={16} style={{
            animation: refreshing ? 'spin 1s linear infinite' : 'none'
          }} />
        </button>

        {/* Alerts bell */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowAlerts(!showAlerts)}
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px', padding: '8px',
              cursor: 'pointer', color: 'rgba(255,255,255,0.6)',
              display: 'flex', alignItems: 'center', position: 'relative',
            }}>
            <Bell size={16} />
            {alerts.length > 0 && (
              <span style={{
                position: 'absolute', top: '-4px', right: '-4px',
                background: '#ef4444', borderRadius: '50%',
                width: '16px', height: '16px',
                fontSize: '10px', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: '700',
              }}>{alerts.length > 9 ? '9+' : alerts.length}</span>
            )}
          </button>

          {/* Dropdown */}
          {showAlerts && (
            <div style={{
              position: 'absolute', right: 0, top: '48px',
              width: '320px', maxHeight: '400px', overflowY: 'auto',
              background: '#0f1629',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '16px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
              zIndex: 200,
            }}>
              <div style={{
                padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.06)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <span style={{ color: 'white', fontWeight: '600', fontSize: '14px' }}>
                  Live Alerts
                </span>
                <button
                  onClick={() => { navigate('/alerts'); setShowAlerts(false) }}
                  style={{
                    background: 'rgba(59,130,246,0.2)', border: 'none',
                    color: '#3b82f6', fontSize: '12px', padding: '4px 10px',
                    borderRadius: '6px', cursor: 'pointer',
                  }}>View All</button>
              </div>
              {alerts.length === 0 ? (
                <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '24px', fontSize: '14px' }}>
                  No unread alerts
                </p>
              ) : (
                alerts.slice(0, 5).map(alert => (
                  <div key={alert.id} style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <div style={{
                        width: '8px', height: '8px', borderRadius: '50%',
                        background: getSeverityColor(alert.severity),
                        flexShrink: 0,
                      }} />
                      <span style={{ color: 'white', fontSize: '13px', fontWeight: '500' }}>
                        {alert.area}
                      </span>
                      <span style={{
                        marginLeft: 'auto', fontSize: '11px',
                        color: 'rgba(255,255,255,0.3)',
                      }}>{formatTimeAgo(alert.triggered_at)}</span>
                    </div>
                    <p style={{
                      color: 'rgba(255,255,255,0.5)', fontSize: '12px',
                      margin: 0, paddingLeft: '16px',
                    }}>{alert.message}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}