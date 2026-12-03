# AniKehai v3.0.0 — Backend API Specification

> Complete Supabase PostgreSQL schema + Vercel serverless endpoints for the **separate backend repository** (serves extension + `anikehai.vercel.app` landing page).

---

## 1. Repository Overview

| Aspect        | Value                                                            |
| ------------- | ---------------------------------------------------------------- |
| **Repo Name** | `anikehai/backend` (suggested)                                   |
| **Stack**     | Supabase (PostgreSQL) + Vercel (Serverless Functions)            |
| **Tier**      | Free — Zero credit card required                                 |
| **Domains**   | `api.anikehai.vercel.app` (API), `anikehai.vercel.app` (Landing) |
| **Shared By** | Browser Extension + Landing Page + Discord Bot (future)          |

---

## 2. Supabase PostgreSQL Schema

### 2.1 Migration: `001_v3_init.sql`

```sql
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- LEADERBOARD USERS
-- ============================================================
CREATE TABLE leaderboard_users (
    discord_id          TEXT PRIMARY KEY,           -- Discord snowflake
    username            TEXT NOT NULL,              -- Discord username (no discriminator)
    display_name        TEXT NOT NULL,              -- Global name or username
    avatar_hash         TEXT,                       -- Discord avatar hash
    opt_in              BOOLEAN NOT NULL DEFAULT FALSE,  -- Leaderboard opt-in
    is_server_member    BOOLEAN NOT NULL DEFAULT FALSE,  -- Verified AniKehai server member
    last_verified_at    TIMESTAMPTZ,                -- Last membership verification
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_leaderboard_users_opt_in ON leaderboard_users (opt_in) WHERE opt_in = TRUE;
CREATE INDEX idx_leaderboard_users_server_member ON leaderboard_users (is_server_member) WHERE is_server_member = TRUE;

-- ============================================================
-- WEEKLY WATCH STATS (Composite PK: discord_id + week_start_utc)
-- ============================================================
CREATE TABLE weekly_watch_stats (
    discord_id          TEXT NOT NULL REFERENCES leaderboard_users(discord_id) ON DELETE CASCADE,
    week_start_utc      DATE NOT NULL,              -- ISO week start (Monday 00:00 UTC)
    total_seconds       BIGINT NOT NULL DEFAULT 0,  -- Accumulated watch time
    episodes_watched    INT NOT NULL DEFAULT 0,     -- Episode count (heuristic)
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (discord_id, week_start_utc)
);

CREATE INDEX idx_weekly_watch_stats_week ON weekly_watch_stats (week_start_utc DESC);

-- Atomic upsert RPC for heartbeat (server-side rate limiting)
CREATE OR REPLACE FUNCTION record_watch_heartbeat(
    p_discord_id       TEXT,
    p_seconds          INT,                         -- Seconds since last heartbeat (1-300)
    p_week_start_utc   DATE
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_max_increment INT := 300;                     -- Cap per heartbeat (5 min)
    v_actual_increment INT;
BEGIN
    -- Clamp increment to prevent inflation
    v_actual_increment := LEAST(GREATEST(p_seconds, 0), v_max_increment);

    INSERT INTO weekly_watch_stats (discord_id, week_start_utc, total_seconds, episodes_watched, updated_at)
    VALUES (p_discord_id, p_week_start_utc, v_actual_increment, 0, NOW())
    ON CONFLICT (discord_id, week_start_utc) DO UPDATE SET
        total_seconds = weekly_watch_stats.total_seconds + v_actual_increment,
        updated_at = NOW();

    -- Episode count heuristic: increment when crossing 20-min boundaries
    -- (Handled client-side via episode change detection, but server can validate)
END;
$$;

-- ============================================================
-- TELEMETRY EVENTS (Anonymous, batched)
-- ============================================================
CREATE TABLE telemetry_events (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type          TEXT NOT NULL CHECK (event_type IN ('install', 'update', 'session_ping', 'site_usage')),
    site_key            TEXT,                       -- Nullable: anikoto, hianime, etc.
    country_code        TEXT,                       -- Derived from x-vercel-ip-country (ISO 3166-1 alpha-2)
    utc_hour            SMALLINT NOT NULL CHECK (utc_hour BETWEEN 0 AND 23),
    browser             TEXT NOT NULL,              -- chrome, firefox, edge
    ext_version         TEXT NOT NULL,              -- e.g., "3.0.0"
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_telemetry_events_type_time ON telemetry_events (event_type, created_at DESC);
CREATE INDEX idx_telemetry_events_site ON telemetry_events (site_key) WHERE site_key IS NOT NULL;

-- ============================================================
-- ERROR AGGREGATES (Deduplicated)
-- ============================================================
CREATE TABLE error_aggregates (
    fingerprint         TEXT PRIMARY KEY,           -- Hash: entrypoint:siteKey:action:message:stackSample
    entrypoint          TEXT NOT NULL,              -- background, content, popup
    site_key            TEXT,                       -- Nullable
    action              TEXT NOT NULL,              -- e.g., "dom_scrape", "set_activity"
    message             TEXT NOT NULL,              -- Error message
    stack_sample        TEXT,                       -- First 500 chars of stack
    ext_version         TEXT NOT NULL,
    occurrence_count    BIGINT NOT NULL DEFAULT 1,
    first_seen_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_error_aggregates_entrypoint ON error_aggregates (entrypoint);
CREATE INDEX idx_error_aggregates_version ON error_aggregates (ext_version);

-- Atomic upsert RPC for error ingestion
CREATE OR REPLACE FUNCTION upsert_error_aggregate(
    p_fingerprint       TEXT,
    p_entrypoint        TEXT,
    p_site_key          TEXT,
    p_action            TEXT,
    p_message           TEXT,
    p_stack_sample      TEXT,
    p_ext_version       TEXT
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    INSERT INTO error_aggregates (fingerprint, entrypoint, site_key, action, message, stack_sample, ext_version, occurrence_count, first_seen_at, last_seen_at)
    VALUES (p_fingerprint, p_entrypoint, p_site_key, p_action, p_message, p_stack_sample, p_ext_version, 1, NOW(), NOW())
    ON CONFLICT (fingerprint) DO UPDATE SET
        occurrence_count = error_aggregates.occurrence_count + 1,
        last_seen_at = NOW(),
        ext_version = p_ext_version;  -- Track latest version
END;
$$;

-- ============================================================
-- CHANGELOGS (Server-driven release notes)
-- ============================================================
CREATE TABLE changelogs (
    version             TEXT PRIMARY KEY,           -- Semver: "3.0.0"
    title               TEXT NOT NULL,              -- "AniKehai v3.0.0"
    released_at         TIMESTAMPTZ NOT NULL,
    summary             TEXT NOT NULL,              -- Short description
    changes             JSONB NOT NULL,             -- Structured: { "Added": [], "Fixed": [], "Changed": [] }
    published           BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_changelogs_published ON changelogs (published, released_at DESC) WHERE published = TRUE;

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE leaderboard_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_watch_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE telemetry_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_aggregates ENABLE ROW LEVEL SECURITY;
ALTER TABLE changelogs ENABLE ROW LEVEL SECURITY;

-- Service role (Vercel API) has full access
-- Public read policies for landing page / Discord bot

-- Published changelogs: public read
CREATE POLICY "Public read published changelogs" ON changelogs
    FOR SELECT USING (published = TRUE);

-- Weekly stats: public read for leaderboard display
CREATE POLICY "Public read weekly stats" ON weekly_watch_stats
    FOR SELECT USING (TRUE);

-- Leaderboard users: public read for opt-in members only
CREATE POLICY "Public read opted-in users" ON leaderboard_users
    FOR SELECT USING (opt_in = TRUE AND is_server_member = TRUE);

-- Telemetry & errors: NO public read (service role only via Vercel)
-- Service role policies handled by Supabase auth (service_role key)
```

---

## 3. Vercel Serverless Endpoints

### 3.1 Environment Variables (Vercel Project Settings)

| Variable                    | Description                                                                           | Required |
| --------------------------- | ------------------------------------------------------------------------------------- | -------- |
| `SUPABASE_URL`              | Supabase project URL                                                                  | Yes      |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (bypasses RLS)                                                       | Yes      |
| `DISCORD_CLIENT_ID`         | Discord Application ID                                                                | Yes      |
| `DISCORD_CLIENT_SECRET`     | Discord Application Secret                                                            | Yes      |
| `DISCORD_GUILD_ID`          | AniKehai Discord Server ID                                                            | Yes      |
| `DISCORD_BOT_TOKEN`         | Bot token for guild membership check                                                  | Yes      |
| `JWT_SECRET`                | HS256 secret for session JWTs (32+ chars)                                             | Yes      |
| `ALLOWED_ORIGINS`           | Comma-separated: `chrome-extension://*,moz-extension://*,https://anikehai.vercel.app` | Yes      |

### 3.2 CORS Configuration (`vercel.json`)

```json
{
    "headers": [
        {
            "source": "/api/(.*)",
            "headers": [
                { "key": "Access-Control-Allow-Origin", "value": "*" },
                {
                    "key": "Access-Control-Allow-Methods",
                    "value": "GET,POST,OPTIONS"
                },
                {
                    "key": "Access-Control-Allow-Headers",
                    "value": "Content-Type, Authorization"
                },
                { "key": "Access-Control-Max-Age", "value": "86400" }
            ]
        }
    ],
    "functions": {
        "api/**/*.ts": {
            "maxDuration": 30
        }
    }
}
```

> Note: Extension origins (`chrome-extension://`, `moz-extension://`) are opaque. Use `*` for `Access-Control-Allow-Origin` with credential-less requests. For stricter control, validate `Origin` header in code against `ALLOWED_ORIGINS`.

### 3.3 Endpoint Specifications

#### 3.3.1 `POST /api/auth/session`

**Purpose:** Verify Discord user + AniKehai server membership → return JWT

**Request:**

```json
{
    "access_token": "discord_oauth2_access_token"
}
```

**Response (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIs...",  // JWT (24h expiry)
  "user": {
    "discord_id": "123456789012345678",
    "username": "user",
    "display_name": "User",
    "avatar_hash": "abc123"
  },
  "isServerMember": true
}
```

**Response (401):** `{ "error": "Invalid or expired Discord token" }`
**Response (403):** `{ "error": "Not a member of AniKehai Discord server" }`

**Implementation:**

1. `GET https://discord.com/api/users/@me` with `Authorization: Bearer <access_token>`
2. `GET https://discord.com/api/guilds/{GUILD_ID}/members/{user_id}` with `Authorization: Bot <BOT_TOKEN>`
3. If member → upsert `leaderboard_users` (discord_id, username, display_name, avatar_hash, is_server_member=true, last_verified_at=NOW())
4. Generate JWT: `{ sub: discord_id, iat: now, exp: now+24h }` signed with `JWT_SECRET`
5. Return JWT + user + `isServerMember`

#### 3.3.2 `POST /api/leaderboard/heartbeat`

**Purpose:** Increment watch-time for opted-in server members

**Auth:** `Authorization: Bearer <JWT>`

**Request:**

```json
{
  "seconds": 60,                    // Seconds since last heartbeat (1-300)
  "week_start_utc": "2026-12-01"    // ISO week start (Monday)
}
```

**Response (200):** `{ "success": true, "total_seconds": 3600 }`
**Response (400):** `{ "error": "Invalid payload" }`
**Response (401):** `{ "error": "Invalid or expired token" }`
**Response (403):** `{ "error": "Leaderboard not enabled or not a server member" }`

**Implementation:**

1. Verify JWT → extract `discord_id`
2. Check `leaderboard_users`: `opt_in = true AND is_server_member = true`
3. Call `record_watch_heartbeat(discord_id, seconds, week_start_utc)`
4. Return updated `total_seconds`

**Rate Limiting:** Server-side via `record_watch_heartbeat` RPC (max 300s per call)

#### 3.3.3 `GET /api/leaderboard/weekly`

**Purpose:** Public weekly leaderboard for landing page + Discord bot

**Query Params:**

- `week_start_utc` (optional, default: current ISO week)

**Response (200):**

```json
{
  "week_start_utc": "2026-12-01",
  "entries": [
    { "rank": 1, "discord_id": "...", "display_name": "User", "avatar_hash": "abc", "total_seconds": 7200, "episodes_watched": 12 },
    ...
  ]
}
```

**Implementation:**

1. Join `weekly_watch_stats` + `leaderboard_users` (filtered: `opt_in=true AND is_server_member=true`)
2. Order by `total_seconds DESC`
3. Limit 50
4. Add `rank` in application code

**Caching:** `Cache-Control: s-maxage=60, stale-while-revalidate=120`

#### 3.3.4 `POST /api/telemetry/ingest`

**Purpose:** Batched anonymous events + error aggregates

**Request:**

```json
{
    "events": [
        {
            "type": "session_ping",
            "site_key": "hianime",
            "utc_hour": 14,
            "browser": "chrome",
            "ext_version": "3.0.0"
        },
        {
            "type": "site_usage",
            "site_key": "aniwave",
            "utc_hour": 14,
            "browser": "firefox",
            "ext_version": "3.0.0"
        }
    ],
    "errors": [
        {
            "fingerprint": "content:hianime:dom_scrape:TypeError:Cannot read...",
            "entrypoint": "content",
            "site_key": "hianime",
            "action": "dom_scrape",
            "message": "Cannot read properties of null",
            "stack_sample": "TypeError: Cannot read...",
            "ext_version": "3.0.0"
        }
    ]
}
```

**Response (200):** `{ "success": true, "events_ingested": 2, "errors_ingested": 1 }`

**Implementation:**

1. Derive `country_code` from `x-vercel-ip-country` header (discard IP)
2. Batch insert `telemetry_events` (ignore `site_key` if null)
3. For each error: call `upsert_error_aggregate(...)`
4. Return counts

**No Auth Required** — Anonymous, rate-limited by Vercel (100 req/10s per IP)

#### 3.3.5 `GET /api/changelog`

**Purpose:** Published release notes for `changelog.html` + landing page

**Query Params:**

- `limit` (optional, default: 10)

**Response (200):**

```json
{
    "changelogs": [
        {
            "version": "3.0.0",
            "title": "AniKehai v3.0.0",
            "released_at": "2026-12-01T00:00:00Z",
            "summary": "Major rewrite with multi-tab lease, customization, onboarding",
            "changes": {
                "Added": [
                    "Session lease manager",
                    "Presence customization",
                    "2-step onboarding"
                ],
                "Fixed": ["PiP support", "Cover fallback", "SPA navigation"],
                "Changed": ["Reactive popup", "Domain-driven architecture"]
            }
        }
    ]
}
```

**Implementation:**

1. `SELECT * FROM changelogs WHERE published = TRUE ORDER BY released_at DESC LIMIT $1`
2. Return array

**Caching:** `Cache-Control: s-maxage=300, stale-while-revalidate=600`

---

## 4. Extension → Backend Integration

### 4.1 Base URL

```typescript
// src/shared/api/client.ts
const API_BASE = import.meta.env.WXT_API_BASE_URL; // e.g., "https://api.anikehai.vercel.app"
```

### 4.2 Offline Resilience (Mandatory)

```typescript
// All API calls wrapped:
async function safeApiCall<T>(fn: () => Promise<T>): Promise<T | null> {
    if (!API_BASE) return null; // Unset → skip silently
    try {
        return await fn();
    } catch (e) {
        logger.warn("[api] Call failed, continuing offline:", e);
        return null; // Never throw — core Discord RP must work
    }
}
```

### 4.3 Auth Flow (Extension)

1. User completes Discord OAuth PKCE in extension
2. Extension calls `POST /api/auth/session` with Discord `access_token`
3. Backend returns JWT + `isServerMember`
4. Extension stores JWT in `storage.local` (`backend_jwt`)
5. Subsequent calls include `Authorization: Bearer <JWT>`

### 4.4 Leaderboard Heartbeat (Background)

- `browser.alarms` every 60s
- Only fires when: `leaderboardOptIn && isServerMember && activityEnabled && !privacyEnabled && leaseHeld`
- Sends `seconds: 60` (or actual delta)

---

## 5. Landing Page (`anikehai.vercel.app`) Data Needs

| Page        | Endpoint                      | Data                                   |
| ----------- | ----------------------------- | -------------------------------------- |
| Home        | `GET /api/changelog`          | Latest 3 versions for "Recent Updates" |
| Leaderboard | `GET /api/leaderboard/weekly` | Top 50 for current week                |
| Changelog   | `GET /api/changelog?limit=50` | Full history                           |

All landing page calls are **unauthenticated, public, cached**.

---

## 6. Discord Bot (Future) Data Needs

| Feature                | Endpoint                      | Auth          |
| ---------------------- | ----------------------------- | ------------- |
| `/leaderboard` command | `GET /api/leaderboard/weekly` | None (public) |
| Weekly announcement    | `GET /api/leaderboard/weekly` | None (public) |

---

## 7. Deployment Checklist (Backend Repo)

- [ ] Create Supabase project → run `001_v3_init.sql` in SQL Editor
- [ ] Create Vercel project → connect GitHub repo
- [ ] Add all Environment Variables in Vercel
- [ ] Deploy → verify `https://api.anikehai.vercel.app/api/changelog` returns `[]`
- [ ] Insert test changelog: `INSERT INTO changelogs ...`
- [ ] Verify CORS with extension origin (test in browser console)
- [ ] Set `WXT_API_BASE_URL=https://api.anikehai.vercel.app` in extension `.env`
- [ ] Test full flow: Extension OAuth → `/auth/session` → JWT → `/leaderboard/heartbeat`

---

## 8. Free Tier Limits (Supabase + Vercel)

| Resource          | Supabase Free | Vercel Free             |
| ----------------- | ------------- | ----------------------- |
| Database          | 500 MB        | —                       |
| API Requests      | 50k/mo        | 100 GB-hrs/mo           |
| Function Duration | —             | 10s (hobby) / 60s (pro) |
| Bandwidth         | 5 GB          | 100 GB                  |
| Edge Functions    | —             | Unlimited               |

**Estimated v3.0.0 Usage:**

- Leaderboard: ~500 users × 1 heartbeat/min = 21.6M req/mo → **Exceeds Supabase free**
- **Mitigation:** Batch heartbeats client-side (flush every 5 min = 300s) → 4.3M req/mo
- Telemetry: ~10k events/day = 300k/mo → OK
- Errors: ~1k/day = 30k/mo → OK

---

*End of BACKEND_API_SPEC.md — This is the contract for the separate backend repository.*
