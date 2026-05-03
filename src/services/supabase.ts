import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://udbvpgiqbmbicutgykky.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_arCky7VamkuEBeb1G_inKw_A586mgyP'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)