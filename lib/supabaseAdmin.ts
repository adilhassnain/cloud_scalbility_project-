import { createClient } from '@supabase/supabase-js'

export const getSupabaseForToken = (token?: string) => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // not service role!
    {
      global: {
        headers: {
          Authorization: token ? `Bearer ${token}` : ''
        }
      }
    }
  )
}
