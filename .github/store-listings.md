# AniKehai store listings

Use the existing listings and IDs when preparing the next release. The extension name and default summary come from [wxt.config.ts](../wxt.config.ts). Chrome and Edge read them from the uploaded package. Keep the existing Firefox slug `anikehai` when updating the name.

| Field      | Value                                      |
| ---------- | ------------------------------------------ |
| Name       | AniKehai – Discord Rich Presence for Anime |
| Short name | AniKehai                                   |
| Homepage   | https://anikehai.app/                      |
| Help       | https://anikehai.app/troubleshooting       |
| Privacy    | https://anikehai.app/privacy               |
| Source     | https://github.com/AniKehai/extension      |

Use the Now screenshot first, followed by the Discord activity card, privacy controls and supported sites. Check the [site directory](https://anikehai.app/sites) against the release before submitting. Keep the store privacy declarations in sync with the actual browser defaults.

## Chrome Web Store

[Existing Chrome listing](https://chromewebstore.google.com/detail/oojiadnngkfbcmmgkfllpnfjmhfgnpab) · [Package instructions](CONTRIBUTING.md#releases-maintainers)

### Description

```text
Your friends can see which anime you're watching, the current episode and how far you've watched. AniKehai updates Discord Rich Presence (RPC) from your Chrome tab, without a separate desktop companion app.

Try it on Miruro, HiAnime, AnimePahe or another supported anime site. When you pause, your episode stays visible and the timer disappears. Resume playback to bring the timer back.

Get started
1. Open AniKehai from the extensions menu and select Link with Discord.
2. Approve the connection, then play an episode on a supported site.
3. Check the Now tab in AniKehai and your Discord profile.

Choose what to share
• Hide episode names to avoid spoilers or switch off the progress bar.
• Go Incognito shows a generic Private Session. Hide Activity clears the card.
• Turn individual sites on or off in Sites.

Privacy and watch time
AniKehai reads episode details and playback on supported sites. Its API uses your Discord access token to sign you in and saves your profile. Discord receives the activity you share. AniList may supply missing cover art.

Public leaderboard participation is off for new accounts. Enabling it syncs eligible watch time and can show your Discord profile and totals publicly if you belong to the community server. Daily usage statistics are on by default in Chrome. Reports include a random installation ID, browser, operating system and extension version. Turn them off before sign-in or in Account.

AniKehai is open source and independent of Discord and the supported sites. It does not provide video streams.

Site guides and supported domains
https://anikehai.app/sites
```

## Firefox Add-ons

[Existing Firefox listing](https://addons.mozilla.org/en-US/firefox/addon/anikehai/) · Keep the relevant social media and streaming tags.

### Summary

```text
Share the anime you're watching on Discord from Firefox on desktop or Android. Show episode details, cover art and live progress, or hide episode names to avoid spoilers.
```

### Description

```text
Watching on your phone? AniKehai can update your Discord activity from Firefox for Android as well as desktop Firefox. You don't need a separate desktop companion app.

Discord Rich Presence (RPC) follows your episode as you watch. Friends can see the series, episode, available cover art and playback progress. Pause the video and the timer disappears while the episode stays visible.

Set up Firefox
1. Open AniKehai from the extensions menu and select Link with Discord.
2. Approve the connection and play an episode on a supported site such as HiAnime, Miruro or AnimePahe.
3. Open Now to check what Firefox detected. If Discord is empty, check your activity privacy settings.

Choose what friends see
Turn off episode names to avoid spoilers, hide the progress bar or disable individual sites. Go Incognito shows a generic Private Session. Hide Activity removes the card without signing you out.

Permissions and data
AniKehai reads episode details and playback on supported sites. Its API uses your Discord access token to sign you in and saves your profile. Discord receives the activity you share. AniList may supply missing artwork.

Daily usage statistics are off by default in Firefox. If you opt in, reports include a random installation ID, browser, operating system and extension version. The public leaderboard is also off for new accounts. Enabling it syncs eligible watch time and can make your Discord profile and totals public if you belong to the community server.

AniKehai is open source and independent of Discord and the supported sites. It does not provide video streams.

Android setup
https://anikehai.app/install/android

Supported sites and episode detection
https://anikehai.app/sites
```

## Microsoft Edge Add-ons

[Existing Edge listing](https://microsoftedge.microsoft.com/addons/detail/anikehai/dakljfkcpimaaolpikgogaenlikiemha) · [Package instructions](CONTRIBUTING.md#releases-maintainers)

### Search terms

Enter each line as one search term in Partner Center.

```text
anime Discord RPC
Discord Rich Presence
anime activity
episode progress
Miruro
HiAnime
AnimePahe
```

### Description

```text
Show what you're watching on Discord from Microsoft Edge. AniKehai turns an anime episode into a live Discord Rich Presence (RPC) card with the series title, episode details, available artwork and playback progress.

Start an episode on AnimePahe, Miruro, HiAnime or another supported site. The card updates as you change episodes. When you pause, friends still see the episode and the progress bar disappears.

Get started in Edge
1. Open AniKehai from Extensions and select Link with Discord.
2. Approve the connection and start playback on a supported site.
3. Compare the Now tab with your Discord profile. No separate desktop companion app is required.

Control your status
• Hide episode names to avoid spoilers or turn off the timer.
• Disable sharing for individual sites.
• Use Go Incognito for a generic Private Session or Hide Activity to clear your status.

Privacy and watch time
AniKehai reads episode details and playback on supported sites. Its API uses your Discord access token to sign you in and saves your profile. Discord receives the activity you share. AniList may supply missing artwork.

Public leaderboard participation is off for new accounts. Enabling it syncs eligible watch time and can make your Discord profile and totals public if you belong to the community server. Daily usage statistics are on by default in Edge. Reports include a random installation ID, browser, operating system and extension version. Turn them off before sign-in or in Account.

AniKehai is open source and independent of Discord and the supported sites. It does not provide video streams.

Find a supported domain or fix episode detection
https://anikehai.app/sites
```
