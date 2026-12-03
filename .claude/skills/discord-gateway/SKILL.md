# Discord Gateway Skill

> Guidance for Discord Gateway v10 WebSocket + OAuth PKCE + Rich Presence.

---

## Gateway v10 WebSocket Protocol

### Connection Flow

```
1. Connect: wss://gateway.discord.gg/?v=10&encoding=json
2. Receive OP 10 (Hello) → heartbeat_interval
3. Start heartbeat (OP 1) every interval
4. Send OP 2 (Identify) with Bearer token + properties
5. Receive OP 0 (Dispatch) → READY (seq, session_id)
6. Send presence updates via OP 3
7. Handle OP 7 (Reconnect), OP 9 (Invalid Session), Close 4004
```

### OP Codes

| Code | Name            | Direction       | Purpose              |
| ---- | --------------- | --------------- | -------------------- |
| 0    | Dispatch        | Server → Client | Events (READY, etc.) |
| 1    | Heartbeat       | Client → Server | Keep alive (d: seq)  |
| 2    | Identify        | Client → Server | Authenticate         |
| 3    | Presence Update | Client → Server | Set activity         |
| 7    | Reconnect       | Server → Client | Graceful reconnect   |
| 9    | Invalid Session | Server → Client | Re-identify required |
| 10   | Hello           | Server → Client | Heartbeat interval   |
| 11   | Heartbeat ACK   | Server → Client | Heartbeat confirmed  |

### Close Codes

| Code | Meaning         | Action                     |
| ---- | --------------- | -------------------------- |
| 4004 | Token expired   | Refresh token → reconnect  |
| 4009 | Invalid session | Clear token → full re-auth |
| 4011 | Rate limited    | Backoff → reconnect        |

---

## Implementation (`src/domains/discord/gateway.ts`)

### DiscordGateway Class

```typescript
class DiscordGateway {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private heartbeatInterval: ReturnType<typeof setInterval> | null = null;
    private isReady = false;
    private presenceQueue: Promise<void> = Promise.resolve();
    private lastSentPresenceJson: string | null = null; // Deduplication

    async connect() {
        /* ... */
    }
    setActivity(state: ActivityPayload): Promise<void> {
        /* ... */
    }
    disconnect() {
        /* ... */
    }
    isConnected(): boolean {
        /* ... */
    }
}
```

### Presence Queue (Sequential, Deduplicated)

```typescript
public setActivity(state: ActivityPayload): Promise<void> {
  this.cachedActivity = state;
  const next = this.presenceQueue.then(() => this.processSetActivity(state));
  this.presenceQueue = next.catch(() => {});
  return next;
}
```

### Duplicate Detection

```typescript
const serializedPayload = JSON.stringify(payload);
if (this.lastSentPresenceJson === serializedPayload) {
  return; // Skip identical payload
}
this.lastSentPresenceJson = serializedPayload;
```

---

## Activity Payload (v3.0.0)

### Structure

```typescript
interface ActivityPayload {
    type: "WATCHING" | "PAUSED" | "STOPPED";
    title: string;
    episode: string;
    episodeName?: string;
    coverUrl: string;
    currentMs: number;
    durationMs: number;
    isPaused: boolean;
}
```

### Discord-Rich-Presence Mapping

```typescript
const payload = {
    op: 3,
    d: {
        since: null,
        activities: isStopped
            ? []
            : [
                  {
                      name: "Anime",
                      type: 3, // Streaming
                      application_id: APPLICATION_ID,
                      details: title, // Anime title
                      state: `${episode}${episodeName ? `: ${episodeName}` : ""}`.slice(
                          0,
                          128,
                      ),
                      timestamps: { start, end }, // Only if playing + progress bar enabled
                      assets: {
                          large_image: coverUrl
                              ? `mp:${external_asset_path}`
                              : "default_cover",
                          large_text: title,
                          small_image: isPaused ? "pause" : "play",
                          small_text: isPaused ? "paused" : "playing",
                      },
                  },
              ],
        status: "online",
        afk: false,
    },
};
```

### Activity Buttons (v3.0.0)

```typescript
// Only when showActivityButtons === true
// Max 2 buttons, metadata.button_urls must match exactly
activities: [
    {
        // ... above
        buttons: [
            { label: "Get AniKehai", url: "https://anikehai.vercel.app/" },
            { label: "Join Discord", url: "https://discord.gg/w9Q7YUrzpn" },
        ],
        metadata: {
            button_urls: [
                "https://anikehai.vercel.app/",
                "https://discord.gg/w9Q7YUrzpn",
            ],
        },
    },
];
```

### Privacy Mode (`Go Incognito`)

```typescript
if (privacyEnabled) {
    gateway.setActivity({
        type: currentAnimeState.isPaused ? "PAUSED" : "WATCHING",
        title: "Anime",
        episode: "Private Session",
        coverUrl: "",
        currentMs: 0,
        durationMs: 0,
        isPaused: currentAnimeState.isPaused,
    });
}
```

---

## OAuth2 PKCE (`src/domains/discord/auth.ts`)

### Scopes

- `openid`
- `sdk.social_layer_presence`

### Flow (Desktop)

```typescript
// 1. Generate code_verifier (32 bytes) + code_challenge (SHA256)
// 2. Store verifier in storage.local
// 3. browser.identity.launchWebAuthFlow({ url: authUrl, interactive: true })
// 4. Receive redirect with code
// 5. Exchange code for tokens (POST /oauth2/token with code_verifier)
// 6. Store access_token, refresh_token, expires_at
```

### Flow (Mobile)

```typescript
// 1. Same PKCE generation
// 2. browser.tabs.create({ url: authUrl with MOBILE_REDIRECT_URI })
// 3. User completes on anikehai.vercel.app/auth
// 4. Tab listener catches redirect → processLocalhostRedirect()
// 5. Exchange code → store tokens
```

### Token Refresh

```typescript
// Auto-refresh 5 min before expiry
// In-flight deduplication (single refresh at a time)
```

---

## External Assets (`src/domains/discord/assets.ts`)

### Registration

```typescript
async function registerExternalAsset(url: string): Promise<string | null> {
    const res = await fetch(
        `https://discord.com/api/v10/applications/${APPLICATION_ID}/external-assets`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ urls: [url] }),
        },
    );
    return data?.[0]?.external_asset_path ? `mp:${path}` : null;
}
```

### Caching

```typescript
const assetCache = new Map<string, string>(); // coverUrl → mp:path
// In-memory only (MV3 worker restarts clear it)
// Fallback: getAppAssetId("default_cover")
```

### App Assets (Static)

```typescript
// Fetched once from /oauth2/applications/{id}/assets
// "default_cover", "play", "pause" → cached in appAssetIds Map
```

---

## Common Tasks

### Add New Activity Button

1. Check `showActivityButtons` setting
2. Add to `buttons` array in payload
3. Add URL to `metadata.button_urls`
4. Ensure ≤ 2 buttons, labels ≤ 32 chars

### Modify Presence Payload

1. Edit `processSetActivity()` in `gateway.ts`
2. Respect `showEpisodeTitle`, `showProgressBar`, `showSiteName` settings
3. Test in Discord: User Settings → Registered Applications → AniKehai → Rich Presence

### Debug Gateway

```typescript
// Enable globalThis.enable_logs = true in console
// Logs: [Gateway] Connected, [Gateway] Sending presence payload, etc.
```

---

## Error Handling

| Error                  | Handling                                   |
| ---------------------- | ------------------------------------------ |
| WebSocket close 4004   | Refresh token → reconnect                  |
| WebSocket close 4009   | Clear token → prompt re-auth               |
| OP 9 (Invalid Session) | Clear token → full reconnect               |
| OP 7 (Reconnect)       | Disconnect → connect()                     |
| setActivity fails      | Log, queue continues, retry on next update |

---

_Reference: Discord Gateway docs at https://discord.com/developers/docs/topics/gateway_
