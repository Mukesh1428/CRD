import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { getMapData, getAreas } from '../services/crimes'
import { getRiskPredictions } from '../services/alerts'
import { MapPin, Layers, Filter } from 'lucide-react'
import { getCategoryColor, getRiskColor } from '../utils/formatters'

// Fix leaflet marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

function createCustomIcon(color: string) {
  return L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 8px ${color}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

const CATEGORIES = ['all', 'violent', 'property', 'drug', 'traffic', 'cybercrime', 'fraud', 'other']

export default function CrimeMap() {
  const [crimes, setCrimes] = useState<any[]>([])
  const [risks, setRisks] = useState<any[]>([])
  const [areas, setAreas] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ area: '', category: '' })
  const [mapMode, setMapMode] = useState<'markers' | 'heatzone'>('markers')
  const [selectedCrime, setSelectedCrime] = useState<any>(null)

  async function loadData() {
    setLoading(true)
    try {
      const [c, r, a] = await Promise.all([
        getMapData(filters.area || undefined, filters.category || undefined),
        getRiskPredictions(),
        getAreas(),
      ])
      setCrimes(c || [])
      setRisks(r || [])
      setAreas(a)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { loadData() }, [filters])

  const inputStyle = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '8px 12px',
    color: 'white', fontSize: '13px', outline: 'none',
    cursor: 'pointer',
  }

  // Group crimes by area for heatzone
  const areaGroups = crimes.reduce((acc: any, crime: any) => {
    if (!acc[crime.area]) acc[crime.area] = { crimes: [], lat: crime.latitude, lng: crime.longitude }
    acc[crime.area].crimes.push(crime)
    return acc
  }, {})

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar title="Crime Map" onRefresh={loadData} />

        {/* Controls */}
        <div style={{ padding: '16px 24px', background: 'rgba(15,22,41,0.8)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Filter size={15} color="#3b82f6" />
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px' }}>Filter:</span>
          </div>

          <select value={filters.area} onChange={e => setFilters(p => ({ ...p, area: e.target.value }))} style={inputStyle}>
            <option value="">All Areas</option>
            {areas.map(a => <option key={a} value={a}>{a}</option>)}
          </select>

          <select value={filters.category} onChange={e => setFilters(p => ({ ...p, category: e.target.value }))} style={inputStyle}>
            {CATEGORIES.map(c => <option key={c} value={c === 'all' ? '' : c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
          </select>

          <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
            {[{ id: 'markers', label: '📍 Markers' }, { id: 'heatzone', label: '🔥 Heat Zones' }].map(m => (
              <button key={m.id} onClick={() => setMapMode(m.id as any)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px',
                  background: mapMode === m.id ? '#3b82f6' : 'rgba(255,255,255,0.05)',
                  color: mapMode === m.id ? 'white' : 'rgba(255,255,255,0.4)',
                }}>{m.label}</button>
            ))}
          </div>

          <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
            {crimes.length} crimes plotted
          </span>
        </div>

        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 300px', position: 'relative' }}>

          {/* Map */}
          <div style={{ position: 'relative' }}>
            {loading && (
              <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,14,26,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ width: '40px', height: '40px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
              </div>
            )}

            <MapContainer
              center={[40.7128, -74.0060]}
              zoom={12}
              style={{ height: '100%', minHeight: '600px', width: '100%' }}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              />

              {mapMode === 'markers' && crimes.map((crime: any) => (
                crime.latitude && crime.longitude && (
                  <Marker
                    key={crime.id}
                    position={[crime.latitude, crime.longitude]}
                    icon={createCustomIcon(getCategoryColor(crime.category))}
                    eventHandlers={{ click: () => setSelectedCrime(crime) }}
                  >
                    <Popup>
                      <div style={{ fontFamily: 'Inter, sans-serif', minWidth: '180px' }}>
                        <p style={{ fontWeight: '700', marginBottom: '4px', color: '#1a2340' }}>{crime.crime_type}</p>
                        <p style={{ color: '#666', fontSize: '12px', margin: '2px 0' }}>📍 {crime.area}</p>
                        <p style={{ color: '#666', fontSize: '12px', margin: '2px 0' }}>📂 {crime.category}</p>
                        <p style={{ color: '#666', fontSize: '12px', margin: '2px 0' }}>⚠️ Severity: {crime.severity_score}/10</p>
                        <p style={{ color: '#666', fontSize: '12px', margin: '2px 0' }}>📅 {new Date(crime.crime_date).toLocaleDateString()}</p>
                      </div>
                    </Popup>
                  </Marker>
                )
              ))}

              {mapMode === 'heatzone' && Object.entries(areaGroups).map(([area, data]: any) => {
                const riskInfo = risks.find((r: any) => r.area === area)
                const riskColor = riskInfo ? getRiskColor(riskInfo.risk_label) : '#6b7280'
                const radius = Math.min(1000 + data.crimes.length * 50, 3000)
                return (
                  <Circle
                    key={area}
                    center={[data.lat, data.lng]}
                    radius={radius}
                    pathOptions={{ color: riskColor, fillColor: riskColor, fillOpacity: 0.25, weight: 2 }}
                  >
                    <Popup>
                      <div style={{ fontFamily: 'Inter, sans-serif' }}>
                        <p style={{ fontWeight: '700', marginBottom: '4px' }}>{area}</p>
                        <p style={{ fontSize: '12px', color: '#666', margin: '2px 0' }}>🔴 {data.crimes.length} crimes</p>
                        {riskInfo && (
                          <>
                            <p style={{ fontSize: '12px', color: '#666', margin: '2px 0' }}>🛡️ Safety: {riskInfo.safety_score}/100</p>
                            <p style={{ fontSize: '12px', fontWeight: '600', color: riskColor, margin: '4px 0 0', textTransform: 'capitalize' }}>{riskInfo.risk_label?.replace('_', ' ')}</p>
                          </>
                        )}
                      </div>
                    </Popup>
                  </Circle>
                )
              })}
            </MapContainer>
          </div>

          {/* Side panel */}
          <div style={{ background: 'rgba(15,22,41,0.95)', borderLeft: '1px solid rgba(255,255,255,0.06)', padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>

            {/* Legend */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '14px' }}>
              <p style={{ color: 'white', fontSize: '13px', fontWeight: '600', margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Layers size={14} /> Legend
              </p>
              {CATEGORIES.filter(c => c !== 'all').map(cat => (
                <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: getCategoryColor(cat), flexShrink: 0 }} />
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', textTransform: 'capitalize' }}>{cat}</span>
                </div>
              ))}
            </div>

            {/* Risk levels */}
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '14px' }}>
              <p style={{ color: 'white', fontSize: '13px', fontWeight: '600', margin: '0 0 12px' }}>Area Risk Levels</p>
              {risks.slice(0, 8).map((r: any) => (
                <div key={r.area} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', padding: '8px 10px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                  <div>
                    <p style={{ color: 'white', fontSize: '12px', fontWeight: '500', margin: 0 }}>{r.area}</p>
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', margin: 0 }}>Score: {r.safety_score}</p>
                  </div>
                  <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: `${getRiskColor(r.risk_label)}20`, color: getRiskColor(r.risk_label), fontWeight: '600', textTransform: 'capitalize', flexShrink: 0 }}>
                    {r.risk_label?.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>

            {/* Selected crime detail */}
            {selectedCrime && (
              <div style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '12px', padding: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <p style={{ color: 'white', fontSize: '13px', fontWeight: '600', margin: 0 }}>Selected Crime</p>
                  <button onClick={() => setSelectedCrime(null)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: '16px' }}>×</button>
                </div>
                <p style={{ color: 'white', fontSize: '14px', fontWeight: '600', margin: '0 0 8px' }}>{selectedCrime.crime_type}</p>
                {[
                  { label: 'Area', value: selectedCrime.area },
                  { label: 'Category', value: selectedCrime.category },
                  { label: 'Severity', value: `${selectedCrime.severity_score}/10` },
                  { label: 'Date', value: new Date(selectedCrime.crime_date).toLocaleDateString() },
                  { label: 'Status', value: selectedCrime.status?.replace('_', ' ') },
                ].map(item => (
                  <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{item.label}</span>
                    <span style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px', textTransform: 'capitalize' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #0f1629; }`}</style>
    </div>
  )
}