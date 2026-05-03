import { format, formatDistanceToNow } from 'date-fns'

export function formatDate(date: string) {
  return format(new Date(date), 'MMM dd, yyyy')
}

export function formatDateTime(date: string) {
  return format(new Date(date), 'MMM dd, yyyy HH:mm')
}

export function formatTimeAgo(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatNumber(num: number) {
  return new Intl.NumberFormat().format(num)
}

export function getSeverityColor(severity: string) {
  switch (severity) {
    case 'critical': return '#ef4444'
    case 'high': return '#f97316'
    case 'medium': return '#f59e0b'
    case 'low': return '#10b981'
    default: return '#6b7280'
  }
}

export function getRiskColor(label: string) {
  switch (label) {
    case 'high_risk': return '#ef4444'
    case 'moderate': return '#f59e0b'
    case 'safe': return '#10b981'
    default: return '#6b7280'
  }
}

export function getRiskBg(label: string) {
  switch (label) {
    case 'high_risk': return 'rgba(239,68,68,0.15)'
    case 'moderate': return 'rgba(245,158,11,0.15)'
    case 'safe': return 'rgba(16,185,129,0.15)'
    default: return 'rgba(107,114,128,0.15)'
  }
}

export function getCategoryColor(category: string) {
  const colors: Record<string, string> = {
    violent: '#ef4444',
    property: '#f97316',
    drug: '#8b5cf6',
    traffic: '#3b82f6',
    cybercrime: '#06b6d4',
    fraud: '#f59e0b',
    other: '#6b7280',
  }
  return colors[category] || '#6b7280'
}