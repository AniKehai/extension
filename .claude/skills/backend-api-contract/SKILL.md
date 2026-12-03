# Backend API Contract Skill

> Guidance for the external Supabase + Vercel backend API (separate repository).

---

## Repository Separation

| This Repo (Extension)               | Backend Repo (Separate)                  |
| ----------------------------------- | ---------------------------------------- |
| Browser extension only              | Supabase PostgreSQL + Vercel Functions   |
| No backend code                     | Serves extension + `anikehai.vercel.app` |
| Communicates via `WXT_API_BASE_URL` | Owns database, auth, API                 |

---

## Extension → Backend Integration

### Base URL

```typescript
// src/shared/api/client.ts
const API_BASE = import.meta.env.WXT_API_BASE_URL; // e.g., "https://api.anikehai.vercel.app"
```

### Offline Resilience (Mandatory)

```typescript
async function safeApiCall<T>(fn: () => Promise<T>): Promise<T | null> {
    if (!API_BASE) return null; // Unset → skip silently
    try {
        return await fn();
    } catch (e) {
        logger.warn("[api] Call failed, continuing offline:", e);
        return null; // Core Discord RP must work 100%
    }
}
```

### Auth Flow

1. Extension completes Discord OAuth PKCE
2. Extension calls `POST /api/auth/session` with Discord `access_token`
3. Backend returns JWT + `isServerMember`
4. Extension stores JWT in `storage.local` (`backend_jwt`)
5. Subsequent calls: `Authorization: Bearer <JWT>`

---

## API Endpoints (Summary)

| Endpoint                          | Auth | Purpose                                       |
| --------------------------------- | ---- | --------------------------------------------- |
| `POST /api/auth/session`          | None | Verify Discord user + server membership → JWT |
| `POST /api/leaderboard/heartbeat` | JWT  | Increment watch-time (rate-limited)           |
| `GET /api/leaderboard/weekly`     | None | Public leaderboard for landing page/bot       |
| `POST /api/telemetry/ingest`      | None | Anonymous events + error aggregates           |
| `GET /api/changelog`              | None | Published release notes (cached)              |

---

## CORS Configuration

```json
// vercel.json
{
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET,POST,OPTIONS" },
        { "key": "Access-Control-Allow-Headers", "value": "Content-Type, Authorization" }
      ]
    }
  ]
}
```
> Extension origins (`chrome-extension://`, `moz-extension://`) are opaque. Use `*` for credential-less requests.

---

## Supabase Schema (Key Tables)

### `leaderboard_users`

```sql
discord_id (PK), username, display_name, avatar_hash, opt_in, is_server_member, last_verified_at, created_at
```

### `weekly_watch_stats`

```sql
(discord_id, week_start_utc) PK, total_seconds, episodes_watched, updated_at
-- RPC: record_watch_heartbeat(discord_id, seconds, week_start_utc) — clamps to 300s max
```

### `telemetry_events`

```sql
id (UUID), event_type, site_key, country_code, utc_hour, browser, ext_version, created_at
-- country_code from x-vercel-ip-country (never store raw IP)
```

### `error_aggregates`

```sql
fingerprint (PK), entrypoint, site_key, action, message, stack_sample, ext_version, occurrence_count, first_seen_at, last_seen_at
-- RPC: upsert_error_aggregate(...) — increments count on conflict
```

### `changelogs`

```sql
version (PK), title, released_at, summary, changes (JSONB), published
```

### RLS Policies

- Public read: published changelogs, weekly stats, opted-in server members
- Service role (Vercel): full write access
- No public read: telemetry, errors

---

## Extension Client Implementation

### `src/shared/api/client.ts`

```typescript
// Typed HTTP client with:
// - Base URL from WXT_API_BASE_URL
// - Offline resilience (null return on failure)
// - Auth header injection (JWT from storage)
// - Request/response types matching backend
```

### `src/domains/leaderboard/client.ts`

```typescript
// POST /api/auth/session (Discord token → JWT)
// POST /api/leaderboard/heartbeat (JWT + seconds + week)
// GET /api/leaderboard/weekly (public)
```

### `src/domains/leaderboard/heartbeat.ts`

```typescript
// browser.alarms every 60s
// Fires only when: leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && leaseHeld
```

### `src/domains/telemetry/client.ts`

```typescript
// POST /api/telemetry/ingest (batched events + errors)
// Derives country_code from x-vercel-ip-country (handled by Vercel)
```

---

## Environment Variables (Vercel)

| Variable                    | Description                                 |
| --------------------------- | ------------------------------------------- |
| `SUPABASE_URL`              | Supabase project URL                        |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (bypasses RLS)             |
| `DISCORD_CLIENT_ID`         | Discord Application ID                      |
| `DISCORD_CLIENT_SECRET`     | Discord Application Secret                  |
| `DISCORD_GUILD_ID`          | AniKehai Discord Server ID                  |
| `DISCORD_BOT_TOKEN`         | Bot token for guild membership check        |
| `JWT_SECRET`                | HS256 secret for session JWTs (32+ chars)   |
| `ALLOWED_ORIGINS`           | Comma-separated origins for CORS validation |

---

## Free Tier Limits & Mitigations

| Resource         | Limit         | v3.0.0 Estimate                        | Mitigation                   |
| ---------------- | ------------- | -------------------------------------- | ---------------------------- |
| Supabase API req | 50k/mo        | Leaderboard: 21.6M (500 users × 1/min) | **Batch to 5 min** = 4.3M/mo |
| Vercel Function  | 100 GB-hrs    | ~5M invocations                        | OK                           |
| Supabase DB      | 500 MB        | ~50 MB                                 | OK                           |
| Bandwidth        | 5 GB + 100 GB | ~1 GB                                  | OK                           |

---

## Deployment Checklist (Backend Repo)

- [ ] Create Supabase project → run `001_v3_init.sql`
- [ ] Create Vercel project → connect GitHub
- [ ] Add all env vars in Vercel
- [ ] Deploy → verify `/api/changelog` returns `[]`
- [ ] Insert test changelog
- [ ] Test CORS with extension origin
- [ ] Set `WXT_API_BASE_URL` in extension `.env`
- [ ] Test full flow: OAuth → `/auth/session` → JWT → `/leaderboard/heartbeat`

---

## Testing Endpoints Locally

```bash
# Auth session
curl -X POST https://api.anikehai.vercel.app/api/auth/session \
  -H "Content-Type: application/json" \
  -d '{"access_token": "discord_oauth_token"}'

# Leaderboard heartbeat (with JWT)
curl -X POST https://api.anikehai.vercel.app/api/leaderboard/heartbeat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT>" \
  -d '{"seconds": 60, "week_start_utc": "2026-12-01"}'

# Weekly leaderboard
curl https://api.anikehai.vercel.app/api/leaderboard/weekly

# Telemetry
curl -X POST https://api.anikehai.vercel.app/api/telemetry/ingest \
  -H "Content-Type: application/json" \
  -d '{"events": [...], "errors": [...]}'

# Changelog
curl https://api.anikehai.vercel.app/api/changelog
```

---

_Reference: Full specification in `BACKEND_API_SPEC.md` including complete SQL migration and endpoint details._
