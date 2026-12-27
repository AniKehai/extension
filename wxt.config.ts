import { createHash, createPublicKey } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "wxt";
import { getContentScriptMatches } from "./src/domains/scraper/config";
import { browserVersion } from "./src/shared/browserVersion";
import { getExtensionVersion } from "./src/shared/version";

const zipTarget = process.env.ANIKEHAI_ZIP_TARGET;
const manualExtensionId = "dlfcbpdejecoecmbdikgcdkfhdgfblhm";

function chromiumId(publicKey: Buffer) {
    // Chromium maps the first 128 bits of the public key hash to the letters a–p.
    return createHash("sha256")
        .update(publicKey)
        .digest("hex")
        .slice(0, 32)
        .replace(/[0-9a-f]/g, (digit) =>
            "abcdefghijklmnop".charAt(Number.parseInt(digit, 16)),
        );
}

function manualKey(required: boolean) {
    let key = process.env.ANIKEHAI_CHROMIUM_PUBLIC_KEY?.trim();
    const file = ".env.development.local";
    if (!key && existsSync(file)) {
        const env = parseEnv(readFileSync(file, "utf8"));
        key = env.ANIKEHAI_CHROMIUM_PUBLIC_KEY?.trim();
    }
    if (!key) {
        if (!required) return undefined;
        throw new Error(
            "Manual ZIPs and development servers require ANIKEHAI_CHROMIUM_PUBLIC_KEY in .env, .env.development.local or the environment. For store uploads, pass --store.",
        );
    }
    let publicKey: Buffer;
    try {
        publicKey = createPublicKey({
            key: Buffer.from(key, "base64"),
            format: "der",
            type: "spki",
        }).export({ format: "der", type: "spki" });
    } catch {
        throw new Error(
            "ANIKEHAI_CHROMIUM_PUBLIC_KEY must be a Base64 public key without PEM headers.",
        );
    }

    const id = chromiumId(publicKey);
    if (id !== manualExtensionId) {
        throw new Error(
            `ANIKEHAI_CHROMIUM_PUBLIC_KEY produces ${id}. Manual and development builds require ${manualExtensionId}.`,
        );
    }
    return publicKey.toString("base64");
}

export default defineConfig((async (): Promise<import("wxt").UserConfig> => {
    const matches = await getContentScriptMatches();

    return {
        srcDir: "src",
        ...(zipTarget === "store" && {
            outDirTemplate: "{{browser}}-mv{{manifestVersion}}-store",
        }),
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
                if (wxt.config.browser !== "firefox") {
                    manifest.version_name = version;
                    const key =
                        zipTarget === "store"
                            ? undefined
                            : manualKey(
                                  zipTarget === "manual" ||
                                      wxt.config.command === "serve",
                              );
                    if (key) manifest.key = key;
                    else delete manifest.key;
                }
                if (wxt.config.command === "serve") return;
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
            ...(zipTarget === "store" && {
                artifactTemplate:
                    "{{name}}-{{packageVersion}}-{{browser}}-store.zip",
            }),
            includeSources: [
                "public/**",
                "patches/**",
                "src/**",
                "package.json",
                "bun.lock*",
                "wxt.config.ts",
                "scripts/zip.ts",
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
