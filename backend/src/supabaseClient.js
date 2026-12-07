import { createClient } from '@supabase/supabase-js'
import { createSupabaseClient } from '../../supabase/client.js'

export function createBackendSupabaseClient(projectUrl, secretKey) {
  return createSupabaseClient(createClient, projectUrl, secretKey)
}
