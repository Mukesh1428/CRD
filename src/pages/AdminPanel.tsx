import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { getDatasets, uploadDataset, deleteDataset } from '../services/datasets'
import { getCrimes, addCrime, deleteCrime } from '../services/crimes'
import { useAuth } from '../context/AuthContext'
import { Upload, Trash2, Database, FileSpreadsheet, CheckCircle, XCircle, Clock, Plus, AlertTriangle } from 'lucide-react'
import { formatDateTime } from '../utils/formatters'

const CATEGORIES = ['violent', 'property', 'drug', 'traffic', 'cybercrime', 'fraud', 'other']
const TIME_OF_DAY = ['morning', 'afternoon', 'evening', 'night']

export default function AdminPanel() {
  const { profile } = useAuth()
  const [datasets, setDatasets] = useState<any[]>([])
  const [crimes, setCrimes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState('datasets')
  const [showAddCrime, setShowAddCrime] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [newCrime, setNewCrime] = useState({
    crime_type: '', category: 'violent', area: '',
    location_name: '', latitude: '', longitude: '',
    crime_date: '', time_of_day: 'morning',
    severity_score: '5', status: 'open', description: '',
  })

  async function loadData() {
    setLoading(true)
    try {
      const [d, c] = await Promise.all([getDatasets(), getCrimes()])
      setDatasets(d)
      setCrimes(c)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { loadData() }, [])

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !profile?.id) return
    if (!file.name.endsWith('.csv')) { alert('Please upload a CSV file'); return }

    setUploading(true)
    try {
      await uploadDataset(file, profile.id)
      await loadData()
    } catch (err: any) {
      alert('Upload failed: ' + err.message)
    }
    setUploading(false)
    e.target.value = ''
  }

  async function handleDeleteDataset(id: string, bucketPath: string) {
    try {
      await deleteDataset(id, bucketPath)
      setDatasets(prev => prev.filter(d => d.id !== id))
      setDeleteConfirm(null)
    } catch (err: any) {
      alert('Delete failed: ' + err.message)
    }
  }

  async function handleAddCrime() {
    if (!newCrime.crime_type || !newCrime.area || !newCrime.crime_date) {
      alert('Please fill required fields: Crime Type, Area, Date')
      return
    }
    try {
      await addCrime({
        ...newCrime,
        latitude: newCrime.latitude ? parseFloat(newCrime.latitude) : undefined,
        longitude: newCrime.longitude ? parseFloat(newCrime.longitude) : undefined,
        severity_score: parseInt(newCrime.severity_score),
        created_by: profile?.id,
        is_duplicate: false,
      } as any)
      await loadData()
      setShowAddCrime(false)
      setNewCrime({ crime_type: '', category: 'violent', area: '', location_name: '', latitude: '', longitude: '', crime_date: '', time_of_day: 'morning', severity_score: '5', status: 'open', description: '' })
    } catch (err: any) {
      alert('Failed to add crime: ' + err.message)
    }
  }

  async function handleDeleteCrime(id: string) {
    try {
      await deleteCrime(id)
      setCrimes(prev => prev.filter(c => c.id !== id))
      setDeleteConfirm(null)
    } catch (err: any) {
      alert('Delete failed: ' + err.message)
    }
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: 'white',
    fontSize: '13px', outline: 'none',
    boxSizing: 'border-box' as const,
  }

  const statusIcon = (status: string) => {
    if (status === 'valid') return <CheckCircle size={15} color="#10b981" />
    if (status === 'invalid') return <XCircle size={15} color="#ef4444" />
    return <Clock size={15} color="#f59e0b" />
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1 }}>
        <Navbar title="Admin Panel" onRefresh={loadData} />
        <div style={{ padding: '24px' }}>

          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
            {[
              { label: 'Total Datasets', value: datasets.length, icon: Database, color: '#3b82f6', bg: 'rgba(59,130,246,0.15)' },
              { label: 'Total Records', value: crimes.length, icon: FileSpreadsheet, color: '#10b981', bg: 'rgba(16,185,129,0.15)' },
              { label: 'Valid Uploads', value: datasets.filter(d => d.upload_status === 'valid').length, icon: CheckCircle, color: '#8b5cf6', bg: 'rgba(139,92,246,0.15)' },
            ].map(card => (
              <div key={card.label} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <card.icon size={24} color={card.color} />
                </div>
                <div>
                  <p style={{ color: 'white', fontSize: '24px', fontWeight: '700', margin: 0 }}>{card.value}</p>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>{card.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            {[{ id: 'datasets', label: '📁 Datasets' }, { id: 'records', label: '📋 Crime Records' }].map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                style={{ padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '500',
                  background: activeTab === tab.id ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' : 'rgba(255,255,255,0.05)',
                  color: activeTab === tab.id ? 'white' : 'rgba(255,255,255,0.4)',
                }}>{tab.label}</button>
            ))}
          </div>

          {activeTab === 'datasets' && (
            <>
              {/* Upload zone */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '2px dashed rgba(59,130,246,0.3)', borderRadius: '16px', padding: '40px', textAlign: 'center', marginBottom: '20px', cursor: 'pointer' }}
                onClick={() => document.getElementById('file-upload')?.click()}>
                <input id="file-upload" type="file" accept=".csv" onChange={handleFileUpload} style={{ display: 'none' }} />
                {uploading ? (
                  <div>
                    <div style={{ width: '40px', height: '40px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
                    <p style={{ color: '#3b82f6', fontSize: '14px', margin: 0 }}>Uploading dataset...</p>
                  </div>
                ) : (
                  <div>
                    <Upload size={40} color="rgba(59,130,246,0.6)" style={{ marginBottom: '12px' }} />
                    <p style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: '0 0 8px' }}>Upload Crime Dataset</p>
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>Click to upload CSV files · Max 50MB</p>
                  </div>
                )}
              </div>

              {/* Datasets list */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Uploaded Datasets</h3>
                </div>
                {loading ? (
                  <div style={{ padding: '40px', textAlign: 'center' }}>
                    <div style={{ width: '32px', height: '32px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                  </div>
                ) : datasets.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center' }}>
                    <Database size={32} color="rgba(255,255,255,0.2)" style={{ marginBottom: '8px' }} />
                    <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', margin: 0 }}>No datasets uploaded yet</p>
                  </div>
                ) : (
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        {['File Name', 'Status', 'Records', 'Uploaded'].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: '600' }}>{h}</th>
                        ))}
                        <th style={{ padding: '12px 16px' }} />
                      </tr>
                    </thead>
                    <tbody>
                      {datasets.map(ds => (
                        <tr key={ds.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '12px 16px', color: 'white', fontSize: '13px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <FileSpreadsheet size={16} color="#3b82f6" />
                              {ds.file_name}
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              {statusIcon(ds.upload_status)}
                              <span style={{ fontSize: '12px', textTransform: 'capitalize', color: ds.upload_status === 'valid' ? '#10b981' : ds.upload_status === 'invalid' ? '#ef4444' : '#f59e0b' }}>
                                {ds.upload_status}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{ds.total_records || '—'}</td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{formatDateTime(ds.uploaded_at)}</td>
                          <td style={{ padding: '12px 16px' }}>
                            {deleteConfirm === ds.id ? (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button onClick={() => handleDeleteDataset(ds.id, ds.bucket_path)} style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', background: '#ef4444', color: 'white', fontSize: '11px', cursor: 'pointer' }}>Confirm</button>
                                <button onClick={() => setDeleteConfirm(null)} style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.4)', fontSize: '11px', cursor: 'pointer' }}>Cancel</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteConfirm(ds.id)} style={{ padding: '6px', borderRadius: '8px', border: 'none', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <Trash2 size={14} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {activeTab === 'records' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                <button onClick={() => setShowAddCrime(!showAddCrime)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '10px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', fontSize: '13px', fontWeight: '600' }}>
                  <Plus size={15} /> Add Crime Record
                </button>
              </div>

              {/* Add crime form */}
              {showAddCrime && (
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
                  <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: '0 0 16px' }}>Add New Crime Record</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Crime Type *</label>
                      <input value={newCrime.crime_type} onChange={e => setNewCrime(p => ({ ...p, crime_type: e.target.value }))} placeholder="e.g. Robbery" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Category</label>
                      <select value={newCrime.category} onChange={e => setNewCrime(p => ({ ...p, category: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Area *</label>
                      <input value={newCrime.area} onChange={e => setNewCrime(p => ({ ...p, area: e.target.value }))} placeholder="e.g. Downtown" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Location Name</label>
                      <input value={newCrime.location_name} onChange={e => setNewCrime(p => ({ ...p, location_name: e.target.value }))} placeholder="e.g. Main St" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Latitude</label>
                      <input value={newCrime.latitude} onChange={e => setNewCrime(p => ({ ...p, latitude: e.target.value }))} placeholder="e.g. 40.7128" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Longitude</label>
                      <input value={newCrime.longitude} onChange={e => setNewCrime(p => ({ ...p, longitude: e.target.value }))} placeholder="e.g. -74.0060" style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Crime Date *</label>
                      <input type="datetime-local" value={newCrime.crime_date} onChange={e => setNewCrime(p => ({ ...p, crime_date: e.target.value }))} style={inputStyle} />
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Time of Day</label>
                      <select value={newCrime.time_of_day} onChange={e => setNewCrime(p => ({ ...p, time_of_day: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                        {TIME_OF_DAY.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                      </select>
                    </div>
                    <div>
                      <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', display: 'block', marginBottom: '4px' }}>Severity (1-10)</label>
                      <input type="number" min="1" max="10" value={newCrime.severity_score} onChange={e => setNewCrime(p => ({ ...p, severity_score: e.target.value }))} style={inputStyle} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button onClick={() => setShowAddCrime(false)} style={{ padding: '8px 18px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.4)', fontSize: '13px', cursor: 'pointer' }}>Cancel</button>
                    <button onClick={handleAddCrime} style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', fontSize: '13px', fontWeight: '600', cursor: 'pointer' }}>Add Record</button>
                  </div>
                </div>
              )}

              {/* Records table */}
              <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '16px', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between' }}>
                  <h3 style={{ color: 'white', fontSize: '15px', fontWeight: '600', margin: 0 }}>Crime Records</h3>
                  <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>{crimes.length} total</span>
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                        {['Type', 'Category', 'Area', 'Date', 'Severity', 'Status', ''].map(h => (
                          <th key={h} style={{ padding: '12px 16px', textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: '600' }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {crimes.slice(0, 50).map((crime: any) => (
                        <tr key={crime.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                          <td style={{ padding: '12px 16px', color: 'white', fontSize: '13px' }}>{crime.crime_type}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', background: 'rgba(59,130,246,0.15)', color: '#3b82f6', textTransform: 'capitalize' }}>{crime.category}</span>
                          </td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>{crime.area}</td>
                          <td style={{ padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>{new Date(crime.crime_date).toLocaleDateString()}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: '12px', padding: '2px 8px', borderRadius: '100px', background: crime.severity_score >= 8 ? 'rgba(239,68,68,0.2)' : 'rgba(245,158,11,0.2)', color: crime.severity_score >= 8 ? '#ef4444' : '#f59e0b' }}>
                              {crime.severity_score}/10
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '100px', textTransform: 'capitalize', background: crime.status === 'open' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)', color: crime.status === 'open' ? '#ef4444' : '#10b981' }}>
                              {crime.status?.replace('_', ' ')}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {deleteConfirm === crime.id ? (
                              <div style={{ display: 'flex', gap: '4px' }}>
                                <button onClick={() => handleDeleteCrime(crime.id)} style={{ padding: '3px 8px', borderRadius: '6px', border: 'none', background: '#ef4444', color: 'white', fontSize: '11px', cursor: 'pointer' }}>Yes</button>
                                <button onClick={() => setDeleteConfirm(null)} style={{ padding: '3px 8px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.4)', fontSize: '11px', cursor: 'pointer' }}>No</button>
                              </div>
                            ) : (
                              <button onClick={() => setDeleteConfirm(crime.id)} style={{ padding: '6px', borderRadius: '8px', border: 'none', background: 'rgba(239,68,68,0.1)', color: '#ef4444', cursor: 'pointer', display: 'flex' }}>
                                <Trash2 size={13} />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {crimes.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center' }}>
                      <AlertTriangle size={32} color="rgba(255,255,255,0.2)" style={{ marginBottom: '8px' }} />
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px', margin: 0 }}>No crime records found</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #0f1629; }`}</style>
    </div>
  )
}