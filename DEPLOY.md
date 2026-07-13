# Deploy the FastAPI backend (prod)

Local learning can stay on SQLite. **Production should use Postgres** — set `DATABASE_URL` and run migrations.

## What to set (every host)

| Variable | Example |
|----------|---------|
| `AUTH_SECRET` | Long random string (not the tutorial default) |
| `DATABASE_URL` | `postgresql://...` from the host (auto-normalized to `postgresql+psycopg://`) |
| `CORS_ORIGINS` | Your real frontend origin(s), comma-separated |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `15`–`30` |
| `REFRESH_TOKEN_EXPIRE_DAYS` | `7` |
| `RATE_LIMIT_PER_MINUTE` | Tune for traffic |

Frontend (Vercel or similar):

| Variable | Example |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | `https://your-api.example.com` (no trailing slash) |

Rebuild the Next.js app after changing `NEXT_PUBLIC_*` (it is inlined at build time).

## Option A — Render

1. Create a **PostgreSQL** database on Render; copy the internal/external URL.
2. Create a **Web Service** from this repo:
   - Root directory: `backend`
   - Runtime: Docker (uses `backend/Dockerfile`) **or** native:
     - Build: `pip install -r requirements.txt`
     - Start: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set env vars above. Map Render’s `PORT` if using the native start command.
4. Deploy frontend on Vercel with `NEXT_PUBLIC_API_URL` pointing at the Render URL.
5. Add the Vercel domain to `CORS_ORIGINS`.

## Option B — Railway

1. New project → **Add PostgreSQL** → copy `DATABASE_URL`.
2. **Add service** from GitHub, root `backend`, Dockerfile deploy.
3. Set `AUTH_SECRET`, `CORS_ORIGINS`, etc. Railway injects `DATABASE_URL` (our app rewrites `postgres://` → `postgresql+psycopg://`).
4. Start command if not using Dockerfile CMD:  
   `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Point the Next.js `NEXT_PUBLIC_API_URL` at the Railway public URL.

## Option C — Fly.io

```bash
cd backend
fly launch --no-deploy
# attach Postgres: fly postgres create && fly postgres attach <app>
fly secrets set AUTH_SECRET=... CORS_ORIGINS=https://your-frontend.vercel.app
fly deploy
```

Ensure the process runs migrations then uvicorn (see Dockerfile `CMD`).

## Checklist after deploy

1. Open `https://your-api/api/health` — expect `"database": "postgres"`.
2. Open `/docs` and try register/login.
3. From the frontend, sign in and create a quote (CORS must allow the FE origin).
4. Confirm `alembic` ran (tables `users`, `quotes`, `alembic_version` exist).

## Local prod-like smoke test

```bash
docker compose --profile postgres up --build
# with DATABASE_URL pointing at @db as in DOCKER.md
```

Then hit health and confirm `"database": "postgres"`.
