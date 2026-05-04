import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { getTotalStats, getCrimeByArea, getMonthlyTrend, getCrimeByCategory } from '../services/crimes'
import { getAlerts } from '../services/alerts'
import { getRiskPredictions } from '../services/alerts'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { AlertTriangle, Shield, Activity, MapPin, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react'
import { getRiskColor, getRiskBg, getSeverityColor, formatTimeAgo, getCategoryColor } from '../utils/formatters'

const COLORS = ['#ef4444', '#f97316', '#8b5cf6', '#3b82f6', '#06b6d4', '#f59e0b', '#6b7280']

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, open: 0, highSeverity: 0, areas: 0 })
  const [areaData, setAreaData] = useState<any[]>([])
  const [trendData, setTrendData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [alerts, setAlerts] = useState<any[]>([])
  const [riskData, setRiskData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  async function loadAll() {
  setLoading(true)
  try {
    const [s, al] = await Promise.all([
      getTotalStats(),
      getAlerts(),
    ])
    setStats(s)
    setAlerts(al.slice(0, 5))

    // Load charts after
    const [a, t, c, r] = await Promise.all([
      getCrimeByArea(),
      getMonthlyTrend(),
      getCrimeByCategory(),
      getRiskPredictions(),
    ])
    setAreaData(a)
    setTrendData(t)
    setCategoryData(c)
    setRiskData(r)
  } catch (e) { console.error(e) }
  setLoading(false)
}

  useEffect(() => { loadAll() }, [])

  const kpiCards = [
    { label: 'Total Crimes', value: stats.total, icon: Activity, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)', change: '+12%' },
    { label: 'Open Cases', value: stats.open, icon: XCircle, color: '#ef4444', bg: 'rgba(239,68,68,0.15)', change: '+5%' },
    { label: 'High Severity', value: stats.highSeverity, icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.15)', change: '-3%' },
    { label: 'Areas Monitored', value: stats.areas, icon: MapPin, color: '#10b981', bg: 'rgba(16,185,129,0.15)', change: 'Stable' },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar title="Dashboard Overview" onRefresh={loadAll} />

        <div style={{ padding: '24px', flex: 1 }}>

          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '400px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: '48px', height: '48px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }} />
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px' }}>Loading dashboard...</p>
              </div>
            </div>
          ) : (
            <>
              {/* KPI Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                {kpiCards.map(card => (
                  <div key={card.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <card.icon size={22} color={card.color} />
                      </div>
                      <span style={{ fontSize: '12px', color: card.change.startsWith('+') ? '#ef4444' : card.change.startsWith('-') ? '#10b981' : '#6b7280', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '100px' }}>{card.change}</span>
                    </div>
                    <p style={{ color: 'white', fontSize: '28px', fontWeight: '700', margin: '0 0 4px' }}>{card.value.toLocaleString()}</p>
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>{card.label}</p>
                  </div>
                ))}
              </div>

              {/* Charts Row 1 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>

                {/* Monthly Trend */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <TrendingUp size={18} color="#3b82f6" />
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Monthly Crime Trend</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={trendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                      <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                      <Line type="monotone" dataKey="crime_count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} name="Crimes" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Crime by Category Pie */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <Activity size={18} color="#8b5cf6" />
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Crime by Category</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={categoryData} dataKey="crime_count" nameKey="category" cx="50%" cy="50%" outerRadius={80} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                        {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Charts Row 2 */}
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px', marginBottom: '24px' }}>

                {/* Crime by Area Bar */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
                    <MapPin size={18} color="#10b981" />
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Crimes by Area</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={areaData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="area" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                      <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                      <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                      <Bar dataKey="crime_count" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Crimes" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Risk levels */}
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                    <Shield size={18} color="#f59e0b" />
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Area Risk Levels</h3>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                    {riskData.map((r: any) => (
                      <div key={r.area} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: getRiskBg(r.risk_label), borderRadius: '10px', border: `1px solid ${getRiskColor(r.risk_label)}30` }}>
                        <div>
                          <p style={{ color: 'white', fontSize: '13px', fontWeight: '600', margin: '0 0 2px' }}>{r.area}</p>
                          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', margin: 0 }}>Score: {r.safety_score}</p>
                        </div>
                        <span style={{ fontSize: '11px', fontWeight: '600', color: getRiskColor(r.risk_label), background: `${getRiskColor(r.risk_label)}20`, padding: '3px 8px', borderRadius: '100px', textTransform: 'capitalize' }}>
                          {r.risk_label?.replace('_', ' ')}
                        </span>
                      </div>
                    ))}
                    {riskData.length === 0 && <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', textAlign: 'center', padding: '20px' }}>No risk data yet</p>}
                  </div>
                </div>
              </div>

              {/* Recent Alerts */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                  <AlertTriangle size={18} color="#ef4444" />
                  <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Recent Alerts</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {alerts.map((alert: any) => (
                    <div key={alert.id} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: getSeverityColor(alert.severity), flexShrink: 0, boxShadow: `0 0 8px ${getSeverityColor(alert.severity)}` }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ color: 'white', fontSize: '13px', fontWeight: '500', margin: '0 0 2px' }}>{alert.message}</p>
                        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: 0 }}>{alert.area} · {formatTimeAgo(alert.triggered_at)}</p>
                      </div>
                      <span style={{ fontSize: '11px', color: getSeverityColor(alert.severity), background: `${getSeverityColor(alert.severity)}20`, padding: '3px 10px', borderRadius: '100px', textTransform: 'capitalize', flexShrink: 0 }}>
                        {alert.severity}
                      </span>
                    </div>
                  ))}
                  {alerts.length === 0 && <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '20px', fontSize: '14px' }}>No alerts yet</p>}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}