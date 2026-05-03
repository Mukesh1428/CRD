export function calculateSafetyScore(crimeCount: number, avgSeverity: number): number {
  const score = Math.max(0, 100 - crimeCount * 1.5 - avgSeverity * 3)
  return Math.round(score * 10) / 10
}

export function getRiskLabel(score: number): 'safe' | 'moderate' | 'high_risk' {
  if (score >= 70) return 'safe'
  if (score >= 40) return 'moderate'
  return 'high_risk'
}

export function getRiskText(label: string) {
  switch (label) {
    case 'safe': return 'Safe'
    case 'moderate': return 'Moderate Risk'
    case 'high_risk': return 'High Risk'
    default: return 'Unknown'
  }
}