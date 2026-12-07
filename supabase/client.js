/**
 * Shared validation/factory so each app can use its local Supabase dependency.
 * Pass a publishable key in browser code and a secret key only on the server.
 */
export function createSupabaseClient(createClient, url, key) {
  if (!url || !key) {
    throw new Error('Pass the Supabase project URL and API key to createSupabaseClient().')
  }

  return createClient(url, key)
}
