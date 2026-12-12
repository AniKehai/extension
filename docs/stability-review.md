# AniKehai extension stability review

12 December 2026 · Second pass · Base commit 2f0c917

This review covers playback reliability, watch-time accounting, popup state and redundant work. It did not include vulnerability discovery or penetration testing. It makes no security assurance.

## Findings and fixes

### Watch time and tab changes

- A user could switch away and back between polls and earn credit across the hidden interval. Hiding the tracked tab now clears the timing baseline while preserving earned time and the existing ten-second minimum for a hide-triggered sync.
- A brief private session between polls had the same issue. Turning privacy on now resets the baseline, even if no player tick arrives during that session.
- Moving between unrelated tabs could repeatedly restart the clear timer and trigger extra flushes. The first switch starts the timer. Further switches away leave its deadline alone.
- Changing tabs in a second window could clear the original window's activity. Playback now records its window and ignores activation events from other windows.
- Ineligible ticks repeatedly rewrote storage when there was no baseline to clear. Those ticks now return early. Pending retries still use the existing alarm.

**Accounting tradeoff.** The extension cannot split an interval exactly without another player sample. It skips the interval that spans a hide or privacy transition. This can undercount some active playback around the transition. Previously earned time stays queued.

### Player data

- BAnime treated episode 12.5 as 12 and could use a volume slider as a playback clock. It now keeps the fractional part and prefers a video with a known duration. Slider fallback still depends on page markup.
- Missing JW Player countdown text made the elapsed value look like the total duration. Missing duration now stays unknown. A real zero countdown still preserves the final duration.
- Invalid clock text could produce misleading times. The parser checks components and supports Unicode minus signs. The background worker ignores negative, non-integer and out-of-range progress samples or missing pause state.

### Popup and requests

- Concurrent stats refreshes could issue redundant calls. Overlapping requests share work within one extension context for the same account session and preference revision. A later refresh still fetches fresh data.
- Partial period data could throw or show an invalid watch total. Missing and non-finite counts now contribute zero.
- Initial reads could overwrite newer anime, gateway and stats updates. The popup now tracks which updates arrived during startup, ignores superseded status responses and handles failed anime and watch-time reads.
- A broken cover hid subsequent covers while the popup stayed open. Changing the image URL now resets the card. A backward clock adjustment also no longer subtracts elapsed playback.
- Failed or pending login responses triggered premature follow-up requests. Those paths now return before fetching profile data.

## Verification

Bun ran 11 new tests with 24 assertions in tests/stability.test.ts. All passed. The tests use simulated storage, browser events, player markup, clocks and API responses.

- Three concurrent stats refreshes made one mocked API call. A subsequent refresh made the second call.
- A tab switch preserved three earned seconds, excluded the intervening five seconds and credited two more seconds after the next baseline.
- A privacy toggle between polls excluded the intervening interval. Two inactive ticks with no baseline caused zero accumulator writes.
- Other tests covered cross-window activation, incomplete totals, malformed times, missing and zero countdowns, and BAnime episode and video selection.

Lint, TypeScript, Git whitespace checks and production builds for Chrome MV3, Firefox MV2 and Edge MV3 passed. The earlier review's tests/playback.test.ts was absent from this checkout, so these results cover the new suite only.

## Remaining live checks

1. Switch tabs rapidly, move the playing tab between windows and return before the clear timer expires. Check the displayed status and the server's credited time.
2. Keep the popup open through a failed cover and an episode change. Verify the next image, login cancellation and slow startup updates.
3. Check live BAnime and JW Player pages, including delayed iframe messages after an episode change. Progress still lacks an episode identifier, so a late same-tab frame remains a risk.
4. Confirm recovery after offline playback and browser worker suspension with a real account. No live Discord, leaderboard or streaming-site sessions were used in this pass.
