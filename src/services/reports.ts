import { supabase } from './supabase'
import type { GeneratedReport } from '../types'

export async function getReports() {
  const { data, error } = await supabase
    .from('generated_reports')
    .select('*')
    .order('generated_at', { ascending: false })
  if (error) throw error
  return data as GeneratedReport[]
}

export async function createReport(report: Partial<GeneratedReport>) {
  const { data, error } = await supabase
    .from('generated_reports')
    .insert(report)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateReportStatus(id: string, status: string, fileUrl?: string) {
  const { error } = await supabase
    .from('generated_reports')
    .update({ status, file_url: fileUrl })
    .eq('id', id)
  if (error) throw error
}