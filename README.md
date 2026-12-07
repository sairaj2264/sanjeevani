# sanjeevani
Fitness Tracker with Graphical Analytics

## Supabase

Supabase project configuration and shared database files belong in `supabase/`. The frontend uses the JavaScript SDK from its own package. The FastAPI backend uses the Python SDK listed in `backend/requirements.txt`.

Install frontend dependencies from `frontend/` with `npm install`. For the FastAPI backend, from `backend/` run `uv venv` and `uv pip install -r requirements.txt`, then start the API with `uv run uvicorn app.main:app --reload`. The backend Supabase client is in `backend/app/db/supabase.py`; set `SUPABASE_URL` and `SUPABASE_SECRET_KEY` in the backend environment. Keep the secret key on the backend only.

The backend separates database access (`app/db`), persisted row models (`app/models`), HTTP contracts (`app/contracts`), business logic (`app/services`), and routes (`app/api`). The initial Supabase tables are defined in `supabase/migrations/20261207000000_create_users_and_metrics.sql`.
