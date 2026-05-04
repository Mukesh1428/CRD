import { supabase } from './supabase'
import type { CrimeRecord, CrimeByArea, MonthlyTrend, CrimeByCategory } from '../types'

export async function getCrimes(filters?: {
  area?: string
  category?: string
  dateFrom?: string
  dateTo?: string
}) {
  let query = supabase
    .from('crime_records')
    .select('*')
    .eq('is_duplicate', false)
    .order('crime_date', { ascending: false })

  if (filters?.area) query = query.eq('area', filters.area)
  if (filters?.category) query = query.eq('category', filters.category)
  if (filters?.dateFrom) query = query.gte('crime_date', filters.dateFrom)
  if (filters?.dateTo) query = query.lte('crime_date', filters.dateTo)

  const { data, error } = await query
  if (error) throw error
  return data as CrimeRecord[]
}

export async function getCrimeByArea(): Promise<CrimeByArea[]> {
  const { data, error } = await supabase.rpc('get_crime_by_area')
  if (error) throw error
  return data
}

export async function getMonthlyTrend(months = 12): Promise<MonthlyTrend[]> {
  const { data, error } = await supabase.rpc('get_monthly_trend', { months_back: months })
  if (error) throw error
  return data
}

export async function getCrimeByCategory(): Promise<CrimeByCategory[]> {
  const { data, error } = await supabase.rpc('get_crime_by_category')
  if (error) throw error
  return data
}

export async function getMapData(area?: string, category?: string) {
  const { data, error } = await supabase.rpc('get_crime_map_data', {
    p_area: area || null,
    p_category: category || null,
  })
  if (error) throw error
  return data
}

export async function getAreas(): Promise<string[]> {
  const { data, error } = await supabase
    .from('crime_records')
    .select('area')
    .eq('is_duplicate', false)
  if (error) throw error
  const areas = [...new Set(data.map((d: any) => d.area))]
  return areas.sort()
}

export async function addCrime(crime: Partial<CrimeRecord>) {
  const { data, error } = await supabase
    .from('crime_records')
    .insert(crime)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCrime(id: string, updates: Partial<CrimeRecord>) {
  const { data, error } = await supabase
    .from('crime_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteCrime(id: string) {
  const { error } = await supabase
    .from('crime_records')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function getTotalStats() {
  try {
    const { data, error } = await supabase
      .from('crime_records')
      .select('id, severity_score, status, area')
      .eq('is_duplicate', false)
      .limit(1000)

    if (error) throw error

    const total = data.length
    const open = data.filter((d: any) => d.status === 'open').length
    const highSeverity = data.filter((d: any) => d.severity_score >= 8).length
    const areas = new Set(data.map((d: any) => d.area)).size

    return { total, open, highSeverity, areas }
  } catch (e) {
    return { total: 0, open: 0, highSeverity: 0, areas: 0 }
  }
}