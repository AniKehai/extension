import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";
import { getContentScriptMatches } from "./src/domains/scraper/config";
import { browserVersion } from "./src/shared/browserVersion";
import { getExtensionVersion } from "./src/shared/version";

export default defineConfig((async (): Promise<import("wxt").UserConfig> => {
    const matches = await getContentScriptMatches();

    return {
        srcDir: "src",
        manifest: ({ browser, command }) => ({
            name: "AniKehai",
            ...(browser !== "firefox"
                ? {
                      key: "MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAu+VrTvAa1lImCgCA/7mHz/Uvrp5WojKj907yEZbFVzHI8opZitOZe2UsO0kJJg2vpz6SiGJqcswWheooujJiVWI8h2QVCwHnXXHRnrKfxTv9sLmTH8w3wyRwgibUPE+Yyc2GChRUjWJqH30FxrSxH47tbvnghJEZaqcmyAerPMwOSzOyGs6Qj5AZzHtMsCH6UHCf0wM+e1kLuqvXgm93Qsg7jOGlaK3zq84vqt2E1dzxwnv1DFyGVnA3YZYD3b8ShuGIeKHF+f3VmNGYoBaXEg5XWcFfIMcw64Igu2m0LMGBm7ix6bRLfZsQk1mPaZYA+XVb+Td3+4KOana94P1vtQIDAQAB",
                      externally_connectable: {
                          matches: [
                              "https://anikehai.app/*",
                              ...(command === "serve"
                                  ? ["http://localhost:3000/*"]
                                  : []),
                          ],
                      },
                  }
                : {}),
            permissions: [
                "storage",
                "tabs",
                "scripting",
                "alarms",
                ...(browser !== "firefox" ? ["identity"] : []),
            ],
            host_permissions: [
                ...matches,
                "https://discord.com/*",
                "wss://gateway.discord.gg/*",
                "https://graphql.anilist.co/*",
                `${new URL(process.env.WXT_API_BASE_URL || "https://api.anikehai.app").origin}/*`,
            ],
            browser_specific_settings: {
                gecko: {
                    id: "anime-rpc@minkxx.dev",
                    strict_min_version: "142.0",
                    data_collection_permissions: {
                        required: ["none"],
                        optional: ["technicalAndInteraction"],
                    },
                },
            },
        }),
        hooks: {
            "build:manifestGenerated": (wxt, manifest) => {
                const version = getExtensionVersion();
                manifest.version = browserVersion(version);
                if (wxt.config.browser !== "firefox")
                    manifest.version_name = version;
                if (wxt.config.command !== "build") return;
                const playback = manifest.content_scripts?.find((script) =>
                    script.js?.includes("content-scripts/content.js"),
                );
                const actual = new Set(playback?.matches);
                if (
                    actual.size !== matches.length ||
                    matches.some((match) => !actual.has(match))
                ) {
                    throw new Error(
                        "Scraper host permissions and playback content-script matches differ.",
                    );
                }
            },
        },
        vite: () => ({
            plugins: [tailwindcss()],
            build: {
                sourcemap: false,
            },
        }),
        modules: ["@wxt-dev/module-react"],
        zip: {
            includeSources: [
                "public/**",
                "patches/**",
                "src/**",
                "package.json",
                "bun.lock*",
                "wxt.config.ts",
                "tsconfig.json",
                "README.md",
                "LICENSE",
            ],
            excludeSources: [
                "**/*.test.ts",
                "**/*.test.tsx",
                "**/*.spec.ts",
                "**/*.spec.tsx",
                "**/__tests__/**",
            ],
        },
    };
}) as unknown as import("wxt").UserConfig);
