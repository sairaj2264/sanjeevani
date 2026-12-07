# sanjeevani
Fitness Tracker with Graphical Analytics

## Supabase

The shared Supabase client factory lives in `supabase/client.js`. The frontend and backend each import the Supabase SDK from their own package.

Install each app's dependencies from its own folder with `npm install`. The frontend can import `createFrontendSupabaseClient` from `frontend/src/supabaseClient.js` and pass the project URL and publishable key. The backend can import `createBackendSupabaseClient` from `backend/src/supabaseClient.js` and pass the project URL and secret key. Keep the secret key on the backend only.
