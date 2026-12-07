import { createClient } from '@supabase/supabase-js'
import { createSupabaseClient } from '../../supabase/client.js'

export function createFrontendSupabaseClient(projectUrl, publishableKey) {
  return createSupabaseClient(createClient, projectUrl, publishableKey)
}

const projectUrl = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = Boolean(projectUrl && publishableKey)
export const supabase = isSupabaseConfigured
  ? createFrontendSupabaseClient(projectUrl, publishableKey)
  : null
