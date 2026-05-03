import { useNavigate } from 'react-router-dom'
import { Shield, BarChart3, Map, AlertTriangle, FileText, ArrowRight, Activity } from 'lucide-react'

export default function Landing() {
  const navigate = useNavigate()

  const features = [
    { icon: BarChart3, title: 'Crime Analytics', desc: 'Deep insights with interactive charts and trend analysis', color: '#3b82f6' },
    { icon: Map, title: 'Live Crime Map', desc: 'Real-time hotspot mapping with Leaflet & OpenStreetMap', color: '#10b981' },
    { icon: AlertTriangle, title: 'Risk Alerts', desc: 'Automatic threshold alerts and safety score calculations', color: '#f59e0b' },
    { icon: FileText, title: 'PDF Reports', desc: 'Generate and export professional crime analysis reports', color: '#8b5cf6' },
  ]

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0a0e1a 0%, #0f1629 100%)',
      fontFamily: "'Inter', -apple-system, sans-serif",
      overflow: 'hidden',
    }}>
      <style>{`
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        .feature-card:hover { transform: translateY(-4px); border-color: rgba(59,130,246,0.3) !important; }
        .feature-card { transition: all 0.3s ease; }
        .cta-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(59,130,246,0.4) !important; }
        .cta-btn { transition: all 0.3s ease; }
      `}</style>

      {/* Background orbs */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '15%', left: '5%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', borderRadius: '50%', animation: 'pulse 4s ease-in-out infinite' }} />
        <div style={{ position: 'absolute', bottom: '15%', right: '5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', borderRadius: '50%', animation: 'pulse 4s ease-in-out infinite 2s' }} />
      </div>

      {/* Navbar */}
      <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 48px', position: 'relative', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Shield size={20} color="white" />
          </div>
          <span style={{ color: 'white', fontWeight: '700', fontSize: '18px' }}>CrimeWatch</span>
        </div>
        <button
          onClick={() => navigate('/login')}
          className="cta-btn"
          style={{ padding: '10px 24px', borderRadius: '10px', background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', color: '#3b82f6', fontSize: '14px', fontWeight: '600', cursor: 'pointer' }}
        >Sign In</button>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '80px 24px 60px', position: 'relative', zIndex: 10, animation: 'fadeUp 0.8s ease-out' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '100px', padding: '6px 16px', marginBottom: '24px' }}>
          <Activity size={14} color="#3b82f6" />
          <span style={{ color: '#3b82f6', fontSize: '13px', fontWeight: '500' }}>Live Crime Detection System</span>
        </div>

        <h1 style={{ fontSize: '64px', fontWeight: '800', color: 'white', margin: '0 0 20px', lineHeight: 1.1 }}>
          Crime Rate
          <br />
          <span style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Detection System
          </span>
        </h1>

        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '20px', maxWidth: '560px', margin: '0 auto 40px', lineHeight: 1.6 }}>
          Analyze crime patterns, predict risk zones, and generate actionable intelligence reports with real-time data.
        </p>

        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/login')}
            className="cta-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '16px 32px', borderRadius: '12px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', border: 'none', color: 'white', fontSize: '16px', fontWeight: '600', cursor: 'pointer' }}
          >
            Get Started <ArrowRight size={18} />
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '48px', marginTop: '64px', flexWrap: 'wrap' }}>
          {[
            { value: '10K+', label: 'Crime Records' },
            { value: '24/7', label: 'Live Monitoring' },
            { value: '99%', label: 'Accuracy Rate' },
            { value: '50+', label: 'Areas Covered' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '32px', fontWeight: '800', color: 'white', margin: '0 0 4px', background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: 0 }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', maxWidth: '1000px', margin: '0 auto', padding: '0 24px 80px', position: 'relative', zIndex: 10 }}>
        {features.map(f => (
          <div
            key={f.title}
            className="feature-card"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '20px', padding: '28px' }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${f.color}20`, border: `1px solid ${f.color}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <f.icon size={24} color={f.color} />
            </div>
            <h3 style={{ color: 'white', fontSize: '16px', fontWeight: '600', margin: '0 0 8px' }}>{f.title}</h3>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}