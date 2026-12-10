# sanjeevani
Fitness Tracker with Graphical Analytics

## Supabase

Supabase project configuration and shared database files belong in `supabase/`. The frontend uses the JavaScript SDK from its own package. The FastAPI backend uses the Python SDK listed in `backend/requirements.txt`.

Install frontend dependencies from `frontend/` with `npm install`. The Vite app uses Tailwind CSS through its official Vite plugin, with mobile-first utility classes in the React pages. Copy `frontend/.env.example` to `frontend/.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`; `VITE_API_BASE_URL` defaults to the local FastAPI server. Start the frontend with `npm run dev` from `frontend/`. The authenticated workspace includes an overview, a JSON import page that parses and saves measurements, and a date-filtered history page. For the FastAPI backend, from `backend/` run `uv venv` and `uv pip install -r requirements.txt`, then start the API with `uv run uvicorn app.main:app --reload`. The JSON parser is `POST /metrics/parse`; it extracts profile fields and metric values while dropping unit, status, and trend metadata. The backend Supabase client is in `backend/app/db/supabase.py`; set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the backend environment. Keep the secret key on the backend only.

The backend separates database access (`app/db`), persisted row models (`app/models`), HTTP contracts (`app/contracts`), business logic (`app/services`), and routes (`app/api`). Supabase tables and follow-up schema changes are defined in `supabase/migrations/`.

### Body-composition JSON parser

`POST /metrics/parse` accepts the source JSON and returns flattened `user` and `metrics` fields. It extracts each nested `value` and ignores metadata such as `unit`, `status`, and `trend`. This endpoint only parses and returns data; it does not write to Supabase.
