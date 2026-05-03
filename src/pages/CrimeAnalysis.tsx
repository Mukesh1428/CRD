import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { getCrimes, getCrimeByArea, getMonthlyTrend, getCrimeByCategory, getAreas } from '../services/crimes'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts'
import { Filter, TrendingUp, BarChart3, PieChart as PieIcon, Clock } from 'lucide-react'
import { getCategoryColor } from '../utils/formatters'

const COLORS = ['#ef4444', '#f97316', '#8b5cf6', '#3b82f6', '#06b6d4', '#f59e0b', '#6b7280']
const CATEGORIES = ['all', 'violent', 'property', 'drug', 'traffic', 'cybercrime', 'fraud', 'other']
const TIME_PERIODS = [
  { label: '1 Month', value: 1 },
  { label: '3 Months', value: 3 },
  { label: '6 Months', value: 6 },
  { label: '1 Year', value: 12 },
]

export default function CrimeAnalysis() {
  const [crimes, setCrimes] = useState<any[]>([])
  const [areaData, setAreaData] = useState<any[]>([])
  const [trendData, setTrendData] = useState<any[]>([])
  const [categoryData, setCategoryData] = useState<any[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ area: '', category: '', dateFrom: '', dateTo: '' })
  const [months, setMonths] = useState(12)
  const [activeTab, setActiveTab] = useState('overview')

  async function loadData() {
    setLoading(true)
    try {
      const f = {
        area: filters.area || undefined,
        category: filters.category || undefined,
        dateFrom: filters.dateFrom || undefined,
        dateTo: filters.dateTo || undefined,
      }
      const [c, a, t, cat, ar] = await Promise.all([
        getCrimes(f),
        getCrimeByArea(),
        getMonthlyTrend(months),
        getCrimeByCategory(),
        getAreas(),
      ])
      setCrimes(c)
      setAreaData(a)
      setTrendData(t)
      setCategoryData(cat)
      setAreas(ar)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { loadData() }, [filters, months])

  // Time of day breakdown
  const timeBreakdown = ['morning', 'afternoon', 'evening', 'night'].map(t => ({
    name: t.charAt(0).toUpperCase() + t.slice(1),
    count: crimes.filter(c => c.time_of_day === t).length,
  }))

  // Severity distribution
  const severityDist = Array.from({ length: 10 }, (_, i) => ({
    score: `${i + 1}`,
    count: crimes.filter(c => c.severity_score === i + 1).length,
  }))

  // Status breakdown
  const statusData = [
    { name: 'Open', count: crimes.filter(c => c.status === 'open').length, color: '#ef4444' },
    { name: 'Under Investigation', count: crimes.filter(c => c.status === 'under_investigation').length, color: '#f59e0b' },
    { name: 'Closed', count: crimes.filter(c => c.status === 'closed').length, color: '#10b981' },
  ]

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'trends', label: 'Trends', icon: TrendingUp },
    { id: 'breakdown', label: 'Breakdown', icon: PieIcon },
    { id: 'records', label: 'Records', icon: Clock },
  ]

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '8px 12px',
    color: 'white', fontSize: '13px', outline: 'none',
    cursor: 'pointer',
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1 }}>
        <Navbar title="Crime Analysis" onRefresh={loadData} />
        <div style={{ padding: '24px' }}>

          {/* Filters */}
          <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '16px 20px', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Filter size={16} color="#3b82f6" />
                <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: '500' }}>Filters:</span>
              </div>

              <select value={filters.area} onChange={e => setFilters(p => ({ ...p, area: e.target.value }))} style={inputStyle}>
                <option value="">All Areas</option>
                {areas.map(a => <option key={a} value={a}>{a}</option>)}
              </select>

              <select value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value }))} style={inputStyle}>
                {CATEGORIES.map(c => <option key={c} value={c === 'all' ? '' : c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>

              <input type="date" value={filters.dateFrom} onChange={e => setFilters(p => ({ ...p, dateFrom: e.target.value }))} style={inputStyle} />
              <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>to</span>
              <input type="date" value={filters.dateTo} onChange={e => setFilters(p => ({ ...p, dateTo: e.target.value }))} style={inputStyle} />

              <button onClick={() => setFilters({ area: '', category: '', dateFrom: '', dateTo: '' })}
                style={{ ...inputStyle, background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', cursor: 'pointer' }}>
                Clear
              </button>

              <span style={{ marginLeft: 'auto', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                {crimes.length} records found
              </span>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500', transition: 'all 0.2s',
                  background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                  color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.4)',
                }}>
                <tab.icon size={15} />
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Crimes by Area</h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={areaData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="area" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                        <Bar dataKey="crime_count" radius={[4, 4, 0, 0]} name="Crimes">
                          {areaData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Category Distribution</h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={categoryData} dataKey="crime_count" nameKey="category" cx="50%" cy="50%" outerRadius={100} innerRadius={50} label={({ category, percent }) => `${category} ${(percent * 100).toFixed(0)}%`}>
                          {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Time of Day Breakdown</h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={timeBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                        <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Crimes" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Case Status</h3>
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <Pie data={statusData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={100} innerRadius={50} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                          {statusData.map((s, i) => <Cell key={i} fill={s.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeTab === 'trends' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    {TIME_PERIODS.map(p => (
                      <button key={p.value} onClick={() => setMonths(p.value)}
                        style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px',
                          background: months === p.value ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                          color: months === p.value ? 'white' : 'rgba(255,255,255,0.4)',
                        }}>{p.label}</button>
                    ))}
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Crime Trend Over Time</h3>
                    <ResponsiveContainer width="100%" height={320}>
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="colorCrime" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                        <Area type="monotone" dataKey="crime_count" stroke="#3b82f6" strokeWidth={2} fill="url(#colorCrime)" name="Crimes" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 20px' }}>Severity Distribution</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={severityDist}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="score" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} label={{ value: 'Severity Score', position: 'insideBottom', offset: -5, fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0f1629', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white' }} />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Count">
                          {severityDist.map((_, i) => <Cell key={i} fill={i < 3 ? '#10b981' : i < 6 ? '#f59e0b' : '#ef4444'} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {activeTab === 'breakdown' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  {categoryData.map((cat, i) => (
                    <div key={cat.category} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                      <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: `${COLORS[i % COLORS.length]}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ fontSize: '22px' }}>
                          {cat.category === 'violent' ? '⚔️' : cat.category === 'property' ? '🏠' : cat.category === 'drug' ? '💊' : cat.category === 'traffic' ? '🚗' : cat.category === 'cybercrime' ? '💻' : cat.category === 'fraud' ? '💰' : '📋'}
                        </span>
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 4px', textTransform: 'capitalize' }}>{cat.category}</p>
                        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: '0 0 8px' }}>{cat.crime_count} incidents</p>
                        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '100px', height: '6px', overflow: 'hidden' }}>
                          <div style={{ height: '100%', borderRadius: '100px', background: COLORS[i % COLORS.length], width: `${(cat.crime_count / Math.max(...categoryData.map((c: any) => c.crime_count))) * 100}%`, transition: 'width 0.5s ease' }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'records' && (
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Crime Records</h3>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>{crimes.length} total</span>
                  </div>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                          {['Type', 'Category', 'Area', 'Date', 'Severity', 'Status'].map(h => (
                            <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: '600', letterSpacing: '0.5px' }}>{h.toUpperCase()}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {crimes.slice(0, 50).map((crime: any) => (
                          <tr key={crime.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.02)'}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                            <td style={{ padding: '12px 16px', color: 'white', fontSize: '13px' }}>{crime.crime_type}</td>
                            <td style={{ padding: '12px 16px' }}>
                              <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '100px', background: `${getCategoryColor(crime.category)}20`, color: getCategoryColor(crime.category), textTransform: 'capitalize' }}>
                                {crime.category}
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{crime.area}</td>
                            <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{new Date(crime.crime_date).toLocaleDateString()}</td>
                            <td style={{ padding: '12px 16px' }}>
                              <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '100px', background: crime.severity_score >= 8 ? 'rgba(239,68,68,0.2)' : crime.severity_score >= 5 ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)', color: crime.severity_score >= 8 ? '#ef4444' : crime.severity_score >= 5 ? '#f59e0b' : '#10b981' }}>
                                {crime.severity_score}/10
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <span style={{ fontSize: '12px', padding: '3px 8px', borderRadius: '100px', textTransform: 'capitalize', background: crime.status === 'open' ? 'rgba(239,68,68,0.2)' : crime.status === 'closed' ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)', color: crime.status === 'open' ? '#ef4444' : crime.status === 'closed' ? '#10b981' : '#f59e0b' }}>
                                {crime.status?.replace('_', ' ')}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {crimes.length === 0 && <p style={{ color: 'rgba(255,255,255,0.3)', textAlign: 'center', padding: '40px', fontSize: '14px' }}>No records found</p>}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #0f1629; }`}</style>
    </div>
  )
}