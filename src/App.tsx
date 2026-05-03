import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import ProtectedRoute from './components/layout/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import CrimeAnalysis from './pages/CrimeAnalysis'
import RiskAlerts from './pages/RiskAlerts'
import Reports from './pages/Reports'
import AdminPanel from './pages/AdminPanel'
import CrimeMap from './pages/CrimeMap'
import Landing from './pages/Landing'

export default function App() {
  const { user } = useAuth()

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={
        user ? <Navigate to="/dashboard" replace /> : <Login />
      } />
      <Route path="/dashboard" element={
        <ProtectedRoute><Dashboard /></ProtectedRoute>
      } />
      <Route path="/analysis" element={
        <ProtectedRoute><CrimeAnalysis /></ProtectedRoute>
      } />
      <Route path="/alerts" element={
        <ProtectedRoute><RiskAlerts /></ProtectedRoute>
      } />
      <Route path="/reports" element={
        <ProtectedRoute><Reports /></ProtectedRoute>
      } />
      <Route path="/map" element={
        <ProtectedRoute><CrimeMap /></ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}