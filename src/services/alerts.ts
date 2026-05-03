import { supabase } from './supabase'
import type { Alert } from '../types'

export async function getAlerts() {
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .order('triggered_at', { ascending: false })
  if (error) throw error
  return data as Alert[]
}

export async function getUnreadAlerts() {
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .eq('is_read', false)
    .order('triggered_at', { ascending: false })
  if (error) throw error
  return data as Alert[]
}

export async function markAlertRead(id: string) {
  const { error } = await supabase
    .from('alerts')
    .update({ is_read: true })
    .eq('id', id)
  if (error) throw error
}

export async function markAllRead() {
  const { error } = await supabase
    .from('alerts')
    .update({ is_read: true })
    .eq('is_read', false)
  if (error) throw error
}

export async function resolveAlert(id: string) {
  const { error } = await supabase
    .from('alerts')
    .update({ is_resolved: true, resolved_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function getRiskPredictions() {
  const { data, error } = await supabase
    .from('risk_predictions')
    .select('*')
    .order('safety_score', { ascending: true })
  if (error) throw error
  return data
}