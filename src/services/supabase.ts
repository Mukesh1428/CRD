import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://udbvpgiqbmbicutgykky.supabase.co'
const supabaseAnonKey = 'sb_publishable_arCky7VamkuEBeb1G_inKw_A586mgyP'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: 'crimewatch-auth',
    storage: {
      getItem: (key: string) => {
        try {
          return localStorage.getItem(key)
        } catch {
          return null
        }
      },
      setItem: (key: string, value: string) => {
        try {
          localStorage.setItem(key, value)
        } catch {}
      },
      removeItem: (key: string) => {
        try {
          localStorage.removeItem(key)
        } catch {}
      },
    },
  },
})