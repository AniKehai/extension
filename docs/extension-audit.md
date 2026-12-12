# AniKehai extension review

12 December 2026 · 3.0.0-alpha.7 · Local source and production builds

The highest-impact findings involved obsolete playback data reaching Discord and duplicate artwork requests. The fixes below are in the extension working tree. No backend changes or new permissions are required.

## Findings and fixes

| Priority | Failure observed in code                                                                                                                                  | Change                                                                                                                                                                                           |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| High     | A slow public cover lookup could finish after a stop, logout, or privacy change. A queued clear could erase a newer session.                              | Clear local playback immediately. Check the publication revision after asynchronous work and discard obsolete results. The gateway checks the socket and latest activity after resolving assets. |
| High     | Stopping while disconnected left the previous activity available for replay on reconnect.                                                                 | Send STOPPED to the gateway even offline so it drops the cached activity.                                                                                                                        |
| High     | Two connection attempts could open two sockets. Disconnect during startup could leave a connection opening afterward.                                     | Share one pending connection and invalidate unfinished startup on disconnect.                                                                                                                    |
| High     | An old metadata poll could recreate a stopped session after reading settings. Leaving a supported origin could leave activity visible indefinitely.       | Cancel pending polls on stop, tab removal and URL changes. Clear tracked activity when the tab changes origin.                                                                                   |
| High     | New episodes inherited position, duration, pause state or episode name. Late cover and title updates were ignored.                                        | Reset progress on session changes. Apply metadata corrections without restarting watch-time tracking.                                                                                            |
| Medium   | AnimePahe and VoirAnime could request artwork independently of the background worker, including during private playback. VoirAnime retries could overlap. | Remove scraper requests and their two message handlers. Resolve artwork after the privacy check. Prefer AnimePahe's AniList ID and use title search if it fails.                                 |
| Medium   | Repeated misses caused more searches. Different non-Latin titles could share an empty cache key.                                                          | Share concurrent lookups, retain Unicode and punctuation, separate IDs from titles, and delay retries for 60 seconds. Existing cache entries are left untouched and new keys start cold.         |
| Medium   | An external artwork error could interrupt Discord activity. Missing app assets could trigger repeated list requests.                                      | Limit Discord artwork requests to five seconds each, use default artwork when available and delay failed retries for 60 seconds.                                                                 |
| Medium   | Setting commands and storage watchers both published changes. Missing covers could also cause unchanged ticks to count as changes.                        | Publish preference changes through watchers and compare absent cover values consistently.                                                                                                        |

## Verification

- Bun ran 11 tests with 21 assertions and no failures in tests/playback.test.ts. Browser storage, Discord and AniList were simulated. The tests exercise actual playback handlers and cover resolution, plus the gateway connection path with a fake socket.
- A concurrent title miss followed by an immediate retry made one mocked search. Two episodes with the same ID made one ID request and zero title searches. Private playback made zero artwork lookups.
- The simulated failed Discord registration and repeat lookup made two HTTP calls total, one failed registration and one default asset list request.
- Lint and TypeScript passed with bun run validate. Chrome MV3, Firefox MV2 and Edge MV3 production builds passed. Git whitespace checks passed.
- Request counts describe controlled tests. Production traffic savings have not been measured.

## Remaining release checks

No live site or authenticated Discord session was exercised. No entire feature was confirmed obsolete. The removed handlers served only the old scraper artwork paths.

1. Load each build and verify login, pause, seek, episode transitions and reconnect. Stop offline, reconnect and check that the old episode stays absent.
2. On AnimePahe and VoirAnime, start private playback and check for zero AniList requests. Turn privacy off, then switch it back on while a cover request is delayed.
3. Exercise all 14 site strategies with current page markup. Include a shared embed host, a player replacement in the same tab, and navigation to an unrelated origin. Progress messages currently identify the tab but do not carry an episode identifier, so delayed frames within that tab merit a live check.
4. With leaderboard participation enabled, compare credited time before and after backgrounding, pausing, changing episodes and recovering from network loss. Server accounting and browser worker suspension remain unverified.
