# Contributing to AniKehai

Before starting any contribution, ask the developer in the [community Discord server](https://discord.gg/3MBMWCJs8d) how to get involved. Briefly describe your idea, whether it’s a bug fix, a new site, a feature, or a README edit.

For bug reports and site requests, use the corresponding GitHub issue template. For security concerns, follow the [security policy](./SECURITY.md) privately. Keep sensitive details out of Discord and public issues.

## Workflow

1. Fork the repository, clone your fork, and open the cloned directory. Run `bun install`, configure the [manual public key](#releases-maintainers), then run `bun run dev:chrome`. Firefox development uses `bun run dev:firefox` and needs no Chromium key.
2. Branch from `main`: `feat/short-name` or `fix/short-name`.
3. Make one small, focused change.
4. Run `bun run validate` (lint + typecheck). Changed the build, manifest or UI flow? Also run `bun run build:chrome`.
5. Commit with [Conventional Commits](https://www.conventionalcommits.org/).
6. Open a PR into `main` and fill in the template. CI must be green.

## Rules

**Commits:** `type(optional-scope): short description`. Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`. A hook rejects bad messages.

```
feat(scraper): add crunchyroll site strategy
fix: stop timer drifting after pausing
```

**Code**

- Biome formats and lints. Run `bun run lint:fix` instead of formatting by hand.
- TypeScript only. Avoid `any`; if you must, add a `// biome-ignore ...: reason`.
- Use `logger` from `src/lib/logger.ts`, not `console.log`.
- Site strategies return `null` for missing elements and never throw.
- Keep dependencies minimal. Discuss before adding one.

**Never**

- Commit secrets, tokens or `.env` files (Gitleaks scans every PR).
- Log or expose `discord_token`, or add `host_permissions` for sites we do not support.
- Edit the `<!-- ACTIVITY:START -->` block in the README (a bot rewrites it daily).
- Mix unrelated changes in one PR.

## Hooks and CI

Lefthook (`bunx lefthook install`) runs on your machine; CI runs the same checks again.

| When          | What                                                       |
| ------------- | ---------------------------------------------------------- |
| `git commit`  | Biome fix on staged files, typecheck, commit message check |
| PR            | `ci.yml`: lint, typecheck, build (Chrome, Firefox, Edge)   |
| PR and weekly | `security.yml`: `bun audit` and Gitleaks                   |

Please do not use `--no-verify`. CI will fail anyway.

## Site health (maintainers)

**Actions → Site health** checks every unique `domains` and `iframe_src` host from the site strategies on Sundays at 09:17 IST. Run it manually on the default branch for a preview. Select **Update the tracker and send Discord alerts** to publish a manual run. Locally, `node scripts/site-health/index.ts` (Node 26) writes a report under `.output/site-health/` without publishing.

- Open the run summary for all hosts and affected sites. The Markdown and JSON artifact is retained for 90 days.
- Enable repository Issues. Published runs maintain one **Supported sites health tracker** issue using the workflow token. Keep the hidden history in the issue body intact. Each published check counts toward the streak.
- To receive alerts, save a private Discord channel webhook URL as the Actions repository secret `SITE_HEALTH_DISCORD_WEBHOOK`. Without it, the issue and reports still work. Active findings trigger weekly reminders. Healthy runs are silent unless a finding cleared.
- Verify findings in a browser before editing a scraper. The monitor checks HTTPS headers at the root and retries connection errors and server failures twice. A redirect to another host, TLS expiry within 14 days or a response taking at least five seconds merits review. Access restrictions and iframe roots returning 404 are inconclusive. No player is loaded.

## Releases (maintainers)

Use the [store listings](store-listings.md) for Chrome, Firefox and Edge descriptions, search terms and links. Check the generated manifest and the privacy settings for each browser before submitting.

Bump `version` in `package.json` only (the build test checks the manifest matches). Push a tag `vX.Y.Z` that equals it, and `release.yml` builds the Chrome, Firefox and Edge zips and publishes the release.

| Target  | Manual ZIP            | Store ZIP                    |
| ------- | --------------------- | ---------------------------- |
| Chrome  | `bun run zip:chrome`  | `bun run zip:chrome --store` |
| Edge    | `bun run zip:edge`    | `bun run zip:edge --store`   |
| Firefox | `bun run zip:firefox` | `bun run zip:firefox`        |

For **Load unpacked**, run `bun run build:chrome` or `bun run build:edge` and select `.output/chrome-mv3` or `.output/edge-mv3`. These builds use the configured public key when available. Store packaging uses separate `-store` directories.

Manual Chrome and Edge ZIPs and local development use `dlfcbpdejecoecmbdikgcdkfhdgfblhm`. Set `ANIKEHAI_CHROMIUM_PUBLIC_KEY` to the original single-line Base64 public key in the ignored `.env` file or `.env.development.local`. You can copy the `key` field from a verified manual build with that ID. Never use a private key.

Keep both Chromium redirects registered in Discord for existing installations.

- Manual and development builds use `https://dlfcbpdejecoecmbdikgcdkfhdgfblhm.chromiumapp.org/`.
- Chrome Web Store installs use `https://oojiadnngkfbcmmgkfllpnfjmhfgnpab.chromiumapp.org/`.

For tab-based Discord sign-in, register `https://anikehai.app/auth` in **Discord Developer Portal → OAuth2 → Redirects**. Development and production builds use this exact URI for authorization and token exchange, even when the browser lands on `https://www.anikehai.app/auth`.

Set the [Actions repository variable](https://github.com/AniKehai/extension/settings/variables/actions) `ANIKEHAI_CHROMIUM_PUBLIC_KEY` to the manual public key. Run **Actions → CI → Run workflow** before tagging. Both workflows check the packaged Chrome and Edge manifests against that variable and reject a Firefox ZIP containing a Chromium key.

Store builds omit `key` and write a separate file such as `.output/anikehai-<version>-chrome-store.zip`. Upload that file to the store. Keep the regular `-chrome.zip` and `-edge.zip` files for manual installs. Firefox uses its Gecko ID for both.

Be kind in reviews. See the [Code of Conduct](./CODE_OF_CONDUCT.md).
