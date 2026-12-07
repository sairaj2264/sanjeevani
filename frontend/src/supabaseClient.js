import { createClient } from '@supabase/supabase-js'
import { createSupabaseClient } from '../../supabase/client.js'

export function createFrontendSupabaseClient(projectUrl, publishableKey) {
  return createSupabaseClient(createClient, projectUrl, publishableKey)
}
