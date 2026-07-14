# Threat model (tutorial app)

One-page security notes for this Next.js + FastAPI quotes app. Use it in interviews to show you thought about abuse cases, not only happy paths.

## Assets

| Asset | Why it matters |
| --- | --- |
| User accounts (email + password hash) | Account takeover → post/edit as someone else |
| Access + refresh JWTs | Bearer tokens grant API access |
| Quote content + ownership (`user_id`) | Integrity and attribution |
| Database (SQLite/Postgres) | Source of truth for users and quotes |

## Trust boundaries

1. **Browser → Next.js** — public UI; never the authority for AuthZ.
2. **Browser → FastAPI** — JSON + `Authorization: Bearer <access>`; CORS limited to configured origins.
3. **FastAPI → DB** — SQLAlchemy; migrations via Alembic.

The frontend may *hide* Edit/Remove using `can_edit`. The backend *must* reject unauthorized mutations (403).

## Threats and mitigations

| Threat | Example | Mitigation in this repo |
| --- | --- | --- |
| IDOR / confused deputy | Bob `PATCH`es Alice’s quote by id | `require_quote_write_access`: owner or `role=admin` |
| Privilege escalation | Self-assign admin in JSON body | Role only from `ADMIN_EMAILS` on register/login; not client-writable |
| Stale overwrite | Two tabs save the same quote | Optimistic `version` on PATCH → `409 VERSION_CONFLICT` |
| Token theft (XSS) | Script reads `localStorage` JWTs | Short-lived access token; refresh rotation; CSP/hardening would be next |
| Brute force / abuse | Spam register or scrape | Per-IP rate limit middleware |
| Soft-delete bypass | GET deleted id | Active-quote filter (`deleted_at IS NULL`) on read/mutate |
| Refresh as access | Send refresh JWT as Bearer | Token `type` must be `access` for protected routes |

## Token storage tradeoff

**Current choice:** access + refresh in `localStorage` (simple SPA tutorial).

| Approach | Pros | Cons |
| --- | --- | --- |
| `localStorage` (here) | Easy FE wiring, works cross-origin to `:8000` | Vulnerable to XSS exfiltration |
| httpOnly secure cookies | Not readable by JS | Needs CSRF strategy, cookie domain/SameSite care, often same-site proxy |

Production mid/senior move: prefer httpOnly cookies **or** a BFF that holds session server-side, plus strict CSP.

## What we intentionally skipped (next hardening)

- Refresh-token reuse detection / server-side revoke list
- Password reset / email verification
- Audit log of admin moderations
- Content Security Policy headers on the Next app
- Per-user rate limits (not only per IP)

## How to demo AuthZ locally

1. Set `ADMIN_EMAILS=you@example.com` in `backend/.env`.
2. Register/login that email → `role: admin`.
3. Confirm `can_edit: true` on someone else’s quote and that PATCH/DELETE succeed.
4. As a normal user, confirm 403 on another user’s quote.

See also `/learn` phases 30–32.
