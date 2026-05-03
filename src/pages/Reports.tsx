import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Navbar from '../components/layout/Navbar'
import { getReports, createReport, updateReportStatus } from '../services/reports'
import { getTotalStats, getCrimeByArea, getMonthlyTrend, getCrimeByCategory } from '../services/crimes'
import { getRiskPredictions } from '../services/alerts'
import { useAuth } from '../context/AuthContext'
import { FileText, Download, Plus, Clock, CheckCircle, XCircle, BarChart3 } from 'lucide-react'
import { formatDateTime } from '../utils/formatters'
import jsPDF from 'jspdf'

export default function Reports() {
  const { profile } = useAuth()
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [form, setForm] = useState({ title: '', type: 'summary', area: '', category: '', dateFrom: '', dateTo: '' })
  const [showForm, setShowForm] = useState(false)

  async function loadReports() {
    setLoading(true)
    try {
      const data = await getReports()
      setReports(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  useEffect(() => { loadReports() }, [])

  async function generatePDF() {
    if (!form.title) { alert('Please enter a report title'); return }
    setGenerating(true)

    try {
      // Create report record
      const report = await createReport({
        generated_by: profile?.id,
        report_title: form.title,
        report_type: form.type as any,
        area_filter: form.area || undefined,
        category_filter: form.category || undefined,
        date_from: form.dateFrom || undefined,
        date_to: form.dateTo || undefined,
        status: 'generating',
        filters_used: form,
      })

      // Fetch data
      const [stats, areas, trend, categories, risks] = await Promise.all([
        getTotalStats(),
        getCrimeByArea(),
        getMonthlyTrend(),
        getCrimeByCategory(),
        getRiskPredictions(),
      ])

      // Generate PDF
      const pdf = new jsPDF()
      const pageWidth = pdf.internal.pageSize.getWidth()

      // Header
      pdf.setFillColor(10, 14, 26)
      pdf.rect(0, 0, pageWidth, 40, 'F')
      pdf.setTextColor(255, 255, 255)
      pdf.setFontSize(20)
      pdf.setFont('helvetica', 'bold')
      pdf.text('CrimeWatch', 14, 18)
      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.text('Crime Rate Detection System', 14, 26)
      pdf.text(`Generated: ${new Date().toLocaleString()}`, 14, 34)

      // Title
      pdf.setTextColor(0, 0, 0)
      pdf.setFontSize(18)
      pdf.setFont('helvetica', 'bold')
      pdf.text(form.title, 14, 55)

      pdf.setFontSize(10)
      pdf.setFont('helvetica', 'normal')
      pdf.setTextColor(100, 100, 100)
      pdf.text(`Report Type: ${form.type.charAt(0).toUpperCase() + form.type.slice(1)}`, 14, 63)
      if (form.area) pdf.text(`Area Filter: ${form.area}`, 14, 70)
      if (form.category) pdf.text(`Category Filter: ${form.category}`, 14, 77)

      // Summary Stats
      let y = 90
      pdf.setFontSize(14)
      pdf.setFont('helvetica', 'bold')
      pdf.setTextColor(0, 0, 0)
      pdf.text('Summary Statistics', 14, y)
      y += 10

      pdf.setDrawColor(59, 130, 246)
      pdf.setLineWidth(0.5)
      pdf.line(14, y, pageWidth - 14, y)
      y += 10

      const statItems = [
        ['Total Crimes', stats.total.toString()],
        ['Open Cases', stats.open.toString()],
        ['High Severity', stats.highSeverity.toString()],
        ['Areas Monitored', stats.areas.toString()],
      ]

      pdf.setFontSize(11)
      statItems.forEach(([label, value]) => {
        pdf.setFont('helvetica', 'normal')
        pdf.setTextColor(80, 80, 80)
        pdf.text(label + ':', 14, y)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text(value, 80, y)
        y += 8
      })

      // Crimes by Area
      y += 10
      pdf.setFontSize(14)
      pdf.setFont('helvetica', 'bold')
      pdf.setTextColor(0, 0, 0)
      pdf.text('Crimes by Area', 14, y)
      y += 10
      pdf.setDrawColor(59, 130, 246)
      pdf.line(14, y, pageWidth - 14, y)
      y += 10

      pdf.setFontSize(10)
      areas.slice(0, 8).forEach((a: any, i: number) => {
        pdf.setFont('helvetica', 'normal')
        pdf.setTextColor(80, 80, 80)
        pdf.text(`${i + 1}. ${a.area}`, 14, y)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text(`${a.crime_count} crimes`, 100, y)
        y += 8
      })

      // Risk Predictions
      if (risks.length > 0) {
        y += 10
        if (y > 240) { pdf.addPage(); y = 20 }
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.setTextColor(0, 0, 0)
        pdf.text('Area Risk Assessment', 14, y)
        y += 10
        pdf.setDrawColor(59, 130, 246)
        pdf.line(14, y, pageWidth - 14, y)
        y += 10

        pdf.setFontSize(10)
        risks.slice(0, 8).forEach((r: any) => {
          if (y > 270) { pdf.addPage(); y = 20 }
          pdf.setFont('helvetica', 'normal')
          pdf.setTextColor(80, 80, 80)
          pdf.text(r.area, 14, y)
          pdf.text(`Score: ${r.safety_score}`, 80, y)
          const riskColor = r.risk_label === 'high_risk' ? [239, 68, 68] : r.risk_label === 'moderate' ? [245, 158, 11] : [16, 185, 129]
          pdf.setTextColor(riskColor[0], riskColor[1], riskColor[2])
          pdf.setFont('helvetica', 'bold')
          pdf.text(r.risk_label?.replace('_', ' ').toUpperCase() || '', 130, y)
          pdf.setTextColor(0, 0, 0)
          y += 8
        })
      }

      // Footer
      const pageCount = (pdf.internal as any).getNumberOfPages()
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i)
        pdf.setFontSize(8)
        pdf.setTextColor(150, 150, 150)
        pdf.text(`Page ${i} of ${pageCount} | CrimeWatch Crime Detection System | Confidential`, 14, pdf.internal.pageSize.getHeight() - 10)
      }

      // Save
      const fileName = `${form.title.replace(/\s+/g, '_')}_${Date.now()}.pdf`
      pdf.save(fileName)

      // Update report status
      await updateReportStatus(report.id, 'ready')
      await loadReports()
      setShowForm(false)
      setForm({ title: '', type: 'summary', area: '', category: '', dateFrom: '', dateTo: '' })

    } catch (e) {
      console.error(e)
    }
    setGenerating(false)
  }

  const inputStyle = {
    width: '100%', padding: '10px 14px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: 'white',
    fontSize: '14px', outline: 'none',
    boxSizing: 'border-box' as const,
  }

  const statusIcon = (status: string) => {
    if (status === 'ready') return <CheckCircle size={16} color="#10b981" />
    if (status === 'failed') return <XCircle size={16} color="#ef4444" />
    return <Clock size={16} color="#f59e0b" />
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0e1a', fontFamily: "'Inter', sans-serif" }}>
      <Sidebar />
      <div style={{ marginLeft: '260px', flex: 1 }}>
        <Navbar title="Reports" onRefresh={loadReports} />
        <div style={{ padding: '24px' }}>

          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div>
              <h2 style={{ color: 'white', fontSize: '20px', fontWeight: '700', margin: '0 0 4px' }}>Report History</h2>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0 }}>Generate and download PDF crime analysis reports</p>
            </div>
            <button onClick={() => setShowForm(!showForm)}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', fontSize: '14px', fontWeight: '600' }}>
              <Plus size={16} /> Generate Report
            </button>
          </div>

          {/* Generate form */}
          {showForm && (
            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '16px', padding: '24px', marginBottom: '24px' }}>
              <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: '0 0 20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} color="#3b82f6" /> New Report
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>Report Title *</label>
                  <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Q1 2026 Crime Summary" style={inputStyle} />
                </div>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>Report Type</label>
                  <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {['summary', 'area_analysis', 'trend', 'risk_assessment', 'custom'].map(t => (
                      <option key={t} value={t}>{t.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>Date From</label>
                  <input type="date" value={form.dateFrom} onChange={e => setForm(p => ({ ...p, dateFrom: e.target.value }))} style={inputStyle} />
                </div>
                <div>
                  <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px', display: 'block', marginBottom: '6px' }}>Date To</label>
                  <input type="date" value={form.dateTo} onChange={e => setForm(p => ({ ...p, dateTo: e.target.value }))} style={inputStyle} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowForm(false)} style={{ padding: '10px 20px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'transparent', color: 'rgba(255,255,255,0.5)', fontSize: '14px', cursor: 'pointer' }}>Cancel</button>
                <button onClick={generatePDF} disabled={generating}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 24px', borderRadius: '10px', border: 'none', cursor: generating ? 'not-allowed' : 'pointer', background: generating ? 'rgba(59,130,246,0.4)' : 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: 'white', fontSize: '14px', fontWeight: '600' }}>
                  {generating ? (
                    <><div style={{ width: '16px', height: '16px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} /> Generating...</>
                  ) : (
                    <><Download size={16} /> Generate PDF</>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Reports list */}
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
              <div style={{ width: '40px', height: '40px', border: '3px solid rgba(59,130,246,0.3)', borderTopColor: '#3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {reports.map(report => (
                <div key={report.id} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(59,130,246,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <FileText size={22} color="#3b82f6" />
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: 'white', fontSize: '14px', fontWeight: '600', margin: '0 0 4px' }}>{report.report_title}</p>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px', textTransform: 'capitalize' }}>{report.report_type?.replace('_', ' ')}</span>
                      {report.area_filter && <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12px' }}>📍 {report.area_filter}</span>}
                      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px' }}>{formatDateTime(report.generated_at)}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {statusIcon(report.status)}
                    <span style={{ color: report.status === 'ready' ? '#10b981' : report.status === 'failed' ? '#ef4444' : '#f59e0b', fontSize: '13px', textTransform: 'capitalize' }}>{report.status}</span>
                  </div>
                </div>
              ))}
              {reports.length === 0 && (
                <div style={{ textAlign: 'center', padding: '60px', color: 'rgba(255,255,255,0.3)' }}>
                  <FileText size={40} style={{ marginBottom: '12px', opacity: 0.3 }} />
                  <p style={{ fontSize: '14px', margin: 0 }}>No reports yet. Generate your first report!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } select option { background: #0f1629; }`}</style>
    </div>
  )
}