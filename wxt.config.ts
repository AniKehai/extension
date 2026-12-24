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
            description:
                "Show the anime you're watching on Discord with episode details, cover art and playback progress. Choose what to share.",
            ...(browser !== "firefox"
                ? {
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
                if (wxt.config.command === "serve") {
                    const key =
                        process.env.ANIKEHAI_CHROMIUM_PUBLIC_KEY?.trim();
                    if (key && wxt.config.browser !== "firefox")
                        manifest.key = key;
                    return;
                }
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
