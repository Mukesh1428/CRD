export type UserRole = 'admin' | 'analyst'

export interface Profile {
  id: string
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  last_login: string
  created_at: string
}

export interface CrimeRecord {
  id: string
  dataset_id: string
  created_by: string
  crime_type: string
  category: 'violent' | 'property' | 'drug' | 'traffic' | 'cybercrime' | 'fraud' | 'other'
  area: string
  location_name: string
  latitude: number
  longitude: number
  crime_date: string
  time_of_day: 'morning' | 'afternoon' | 'evening' | 'night'
  status: 'open' | 'closed' | 'under_investigation'
  severity_score: number
  description: string
  is_duplicate: boolean
  created_at: string
}

export interface UploadedDataset {
  id: string
  uploaded_by: string
  file_name: string
  file_url: string
  bucket_path: string
  total_records: number
  valid_records: number
  duplicate_count: number
  missing_values: number
  upload_status: 'pending' | 'processing' | 'valid' | 'invalid' | 'partial'
  validation_errors: string[]
  uploaded_at: string
  processed_at: string
}

export interface Alert {
  id: string
  crime_id: string
  prediction_id: string
  alert_type: 'threshold_exceeded' | 'high_severity' | 'hotspot_detected' | 'new_pattern'
  severity: 'low' | 'medium' | 'high' | 'critical'
  area: string
  message: string
  is_read: boolean
  is_resolved: boolean
  triggered_at: string
  resolved_at: string
}

export interface RiskPrediction {
  id: string
  crime_id: string
  area: string
  safety_score: number
  risk_label: 'safe' | 'moderate' | 'high_risk'
  crime_count_30d: number
  peak_crime_hour: string
  peak_crime_day: string
  threshold_value: number
  threshold_exceeded: boolean
  calculated_at: string
}

export interface GeneratedReport {
  id: string
  generated_by: string
  report_title: string
  report_type: 'summary' | 'area_analysis' | 'trend' | 'risk_assessment' | 'custom'
  area_filter: string
  category_filter: string
  date_from: string
  date_to: string
  file_url: string
  status: 'generating' | 'ready' | 'failed'
  filters_used: Record<string, unknown>
  generated_at: string
}

export interface CrimeByArea {
  area: string
  crime_count: number
}

export interface MonthlyTrend {
  month: string
  crime_count: number
}

export interface CrimeByCategory {
  category: string
  crime_count: number
}