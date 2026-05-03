import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { getAlerts, markAlertRead, markAllRead, resolveAlert, getRiskPredictions } from '../services/alerts'
import { AlertTriangle, Shield, CheckCircle, Bell, BellOff, Clock, MapPin, Zap } from 'lucide-react'
import { getSeverityColor, getRiskColor, getRiskBg, formatTimeAgo } from '../utils/formatters'

export default function RiskAlerts() {
  const [alerts, setAlerts] = useState<any[]>([])
  const [risks, setRisks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [activeTab, setActiveTab] = useState('alerts')

  async function loadData() {
    setLoading(true)
    try {
      const [a, r] = await Promise.all([getAlerts(), getRiskPredictions()])
      setAlerts(a)
      setRisks(r)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleMarkRead(id: string) {
    await markAlertRead(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a))
  }

  async function handleResolve(id: string) {
    await resolveAlert(id)
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_resolved: true } : a))
  }

  async function handleMarkAllRead() {
    await markAllRead()
    setAlerts(prev => prev.map(a => ({ ...a, is_read: true })))
  }

  const filtered = alerts.filter(a => {
    if (filter === 'unread') return !a.is_read
    if (filter === 'resolved') return a.is_resolved
    if (filter === 'critical') return a.severity === 'critical'
    if (filter === 'high') return a.severity === 'high'
    return true
  })

  const unreadCount = alerts.filter(a => !a.is_read).length
  const criticalCount = alerts.filter(a => a.severity === 'critical').length
  const highRiskAreas = risks.filter(r => r.risk_label === 'high_risk').length

  const alertTypeIcon = (type: string) => {
    switch (type) {
      case 'high_severity': return '🚨'
      case 'threshold_exceeded': return '⚠️'
      case 'hotspot_detected': return '🔥'
      case 'new_pattern': return '📊'
      default: return '🔔'
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1 }}>
        <Navbar title="Risk Alerts & Predictions" onRefresh={loadData} />
        <div style={{ padding: '24px' }}>

          {/* Summary cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Alerts', value: alerts.length, icon: Bell, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
              { label: 'Unread', value: unreadCount, icon: BellOff, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)' },
              { label: 'Critical', value: criticalCount, icon: AlertTriangle, color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
              { label: 'High Risk Areas', value: highRiskAreas, icon: MapPin, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
            ].map(card => (
              <div key={card.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <card.icon size={22} color={card.color} />
                  </div>
                </div>
                <p style={{ color: 'white', fontSize: '28px', fontWeight: '700', margin: '0 0 4px' }}>{card.value}</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>{card.label}</p>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {[{ id: 'alerts', label: 'Alert Feed' }, { id: 'risk', label: 'Risk Predictions' }].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
                  background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                  color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.4)',
                }}>{tab.label}</button>
            ))}
          </div>

          {activeTab === 'alerts' && (
            <>
              {/* Filter bar */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
                {['all', 'unread', 'critical', 'high', 'resolved'].map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: '500', textTransform: 'capitalize',
                      background: filter === f ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                      color: filter === f ? 'white' : 'rgba(255,255,255,0.4)',
                    }}>{f}</button>
                ))}
                <button onClick={handleMarkAllRead} style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '12px', cursor: 'pointer' }}>
                  <CheckCircle size={14} /> Mark all read
                </button>
              </div>

              {loading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
                  <div style={{ width: '40px', height: '40px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {filtered.map(alert => (
                    <div key={alert.id} style={{ background: alert.is_read ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.04)', border: `1px solid ${alert.is_read ? 'rgba(255,255,255,0.06)' : getSeverityColor(alert.severity) + '30'}`, borderRadius: '14px', padding: '16px 20px', transition: 'all 0.2s' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                        <div style={{ fontSize: '24px', lineHeight: 1 }}>{alertTypeIcon(alert.alert_type)}</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px', flexWrap: 'wrap' }}>
                            <span style={{ color: 'white', fontSize: '14px', fontWeight: '600' }}>{alert.area}</span>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: `${getSeverityColor(alert.severity)}20`, color: getSeverityColor(alert.severity), textTransform: 'capitalize', fontWeight: '600' }}>{alert.severity}</span>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' }}>{alert.alert_type?.replace(/_/g, ' ')}</span>
                            {!alert.is_read && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6', display: 'inline-block', boxShadow: '0 0 8px #3b82f6' }} />}
                          </div>
                          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: '0 0 8px' }}>{alert.message}</p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Clock size={12} /> {formatTimeAgo(alert.triggered_at)}
                            </span>
                            {alert.is_resolved && <span style={{ color: '#10b981', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}><CheckCircle size={12} /> Resolved</span>}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                          {!alert.is_read && (
                            <button onClick={() => handleMarkRead(alert.id)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.3)', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', fontSize: '12px', cursor: 'pointer' }}>
                              Mark Read
                            </button>
                          )}
                          {!alert.is_resolved && (
                            <button onClick={() => handleResolve(alert.id)} style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid rgba(16,185,129,0.3)', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '12px', cursor: 'pointer' }}>
                              Resolve
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && (
                    <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.3)' }}>
                      <Bell size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                      <p style={{ fontSize: '14px', margin: 0 }}>No alerts found</p>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'risk' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
              {risks.map((r: any) => (
                <div key={r.area} style={{ background: 'rgba(255,255,255,0.03)', border: `1px solid ${getRiskColor(r.risk_label)}30`, borderRadius: '16px', padding: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                    <div>
                      <p style={{ color: 'white', fontSize: '16px', fontWeight: '700', margin: '0 0 4px' }}>{r.area}</p>
                      <span style={{ fontSize: '12px', padding: '3px 10px', borderRadius: '100px', background: getRiskBg(r.risk_label), color: getRiskColor(r.risk_label), fontWeight: '600', textTransform: 'capitalize' }}>
                        {r.risk_label?.replace('_', ' ')}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p style={{ fontSize: '28px', fontWeight: '800', margin: 0, color: getRiskColor(r.risk_label) }}>{r.safety_score}</p>
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: 0 }}>Safety Score</p>
                    </div>
                  </div>

                  {/* Score bar */}
                  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '100px', height: '6px', marginBottom: '16px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: '100px', background: getRiskColor(r.risk_label), width: `${r.safety_score}%`, transition: 'width 0.5s ease' }} />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '10px' }}>
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: '0 0 4px' }}>Crimes (30 days)</p>
                      <p style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>{r.crime_count_30d}</p>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '10px', padding: '10px' }}>
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: '0 0 4px' }}>Peak Hour</p>
                      <p style={{ color: 'white', fontSize: '18px', fontWeight: '700', margin: 0 }}>{r.peak_crime_hour || 'N/A'}</p>
                    </div>
                  </div>

                  {r.threshold_exceeded && (
                    <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', padding: '8px 12px' }}>
                      <Zap size={14} color="#ef4444" />
                      <span style={{ color: '#ef4444', fontSize: '12px', fontWeight: '500' }}>Threshold Exceeded</span>
                    </div>
                  )}
                </div>
              ))}
              {risks.length === 0 && (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.3)' }}>
                  <Shield size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <p style={{ fontSize: '14px', margin: 0 }}>No risk predictions yet. Add crime data first.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}