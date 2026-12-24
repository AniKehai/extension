# Contributing to AniKehai

Before starting any contribution, ask the developer in the [community Discord server](https://discord.gg/3MBMWCJs8d) how to get involved. Briefly describe your idea, whether it’s a bug fix, a new site, a feature, or a README edit.

For bug reports and site requests, use the corresponding GitHub issue template. For security concerns, follow the [security policy](./SECURITY.md) privately. Keep sensitive details out of Discord and public issues.

## Workflow

1. Fork the repository, clone your fork, and open the cloned directory. Run `bun install` followed by `bun run dev:chrome` to start development.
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
- Use `logger` from `src/shared/logger.ts`, not `console.log`.
- Site strategies return `null` for missing elements and never throw.
- Keep dependencies minimal. Discuss before adding one.

**Never**

- Commit secrets, tokens or `.env` files (Gitleaks scans every PR).
- Log or expose `discord_token`, or add `host_permissions` for sites we do not support.
- Edit the `<!-- DOWNLOADS:START -->` block in the README (a bot rewrites it daily).
- Mix unrelated changes in one PR.

## Hooks and CI

Lefthook (`bunx lefthook install`) runs on your machine; CI runs the same checks again.

| When          | What                                                       |
| ------------- | ---------------------------------------------------------- |
| `git commit`  | Biome fix on staged files, typecheck, commit message check |
| PR            | `ci.yml`: lint, typecheck, build (Chrome, Firefox, Edge)   |
| PR and weekly | `security.yml`: `bun audit` and Gitleaks                   |

Please do not use `--no-verify`. CI will fail anyway.

## Releases (maintainers)

Bump `version` in `package.json` only (the build test checks the manifest matches). Push a tag `vX.Y.Z` that equals it, and `release.yml` builds the Chrome, Firefox and Edge zips and publishes the release.

For Chrome Web Store uploads, run `bun run zip:chrome` and select `.output/anikehai-<version>-chrome.zip`. All release ZIPs omit the manifest `key`.

For a stable local extension ID, open **Package → View public key** in the Chrome Web Store dashboard. Copy the single-line Base64 value without the PEM headers into `.env.development.local` as `ANIKEHAI_CHROMIUM_PUBLIC_KEY=...`. Restart `bun run dev:chrome` or `bun run dev:edge`. Discord sign-in uses the redirect URL `https://<extension-id>.chromiumapp.org/`, so check that the ID matches the registered callback.

Be kind in reviews. See the [Code of Conduct](./CODE_OF_CONDUCT.md).
