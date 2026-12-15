import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import anidap from "./sites/anidap";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
);

function setPage({
    search = "",
    label = null,
    html = "",
    ogImage = null,
}: {
    search?: string;
    label?: string | null;
    html?: string;
    ogImage?: string | null;
} = {}): void {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname: "/watch", search } },
    });

    const labelElement =
        label === null
            ? null
            : {
                  textContent: "You are Watching",
                  nextElementSibling: { textContent: label },
              };

    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            querySelectorAll: (selector: string) =>
                selector === "p" && labelElement ? [labelElement] : [],
            querySelector: (selector: string) => {
                if (selector === "h1") return { textContent: "Example" };
                if (selector === 'meta[property="og:image"]' && ogImage)
                    return { content: ogImage };
                return null;
            },
            documentElement: { innerHTML: html },
        },
    });
}

afterEach(() => {
    if (originalWindow)
        Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
    if (originalDocument)
        Object.defineProperty(globalThis, "document", originalDocument);
    else Reflect.deleteProperty(globalThis, "document");
});

describe("Anidap episode parsing", () => {
    test("ignores a blank ep query parameter", () => {
        setPage({ search: "?ep=%20%20" });
        assert.equal(anidap.getAnimeMetadata().episode, null);
    });

    test("trims a space-padded ep query parameter", () => {
        setPage({ search: "?ep=%201%20%20" });
        assert.equal(anidap.getAnimeMetadata().episode, "Episode 1");
    });

    test("reads episode number and title from a multiline label", () => {
        setPage({ label: "Episode 5:\nThe Long Title" });
        const metadata = anidap.getAnimeMetadata();
        assert.equal(metadata.episode, "Episode 5");
        assert.equal(metadata.episodeName, "The Long Title");
    });

    test("normalizes a multiline episode title", () => {
        setPage({ label: "Episode 5:\nThe Long\nTitle" });
        const metadata = anidap.getAnimeMetadata();
        assert.equal(metadata.episode, "Episode 5");
        assert.equal(metadata.episodeName, "The Long Title");
    });

    test("uses TheTVDB icon artwork as the cover when available", () => {
        const iconUrl =
            "https://artworks.thetvdb.com/banners/v4/series/463051/icons/680e1e4070eb5.png";
        setPage({
            html: String.raw`\"clearLogoUrl\",\"${iconUrl}\"`,
            ogImage: "https://img.anili.st/media/191656",
        });
        assert.equal(anidap.getAnimeMetadata().coverUrl, iconUrl);
    });

    test("finds a matching TheTVDB icon when the site only exposes a clearlogo", () => {
        const logoUrl =
            "https://artworks.thetvdb.com/banners/v4/series/81797/clearlogo/611b6189d88b6.png";
        const iconUrl =
            "https://artworks.thetvdb.com/banners/series/81797/icons/5eee2a0450c0e.jpg";
        setPage({
            html: String.raw`\"clearLogoUrl\",\"${logoUrl}\" \"${iconUrl}\"`,
        });
        assert.equal(anidap.getAnimeMetadata().coverUrl, iconUrl);
    });

    test("falls back to the existing cover when TheTVDB has no icon", () => {
        const logoUrl =
            "https://artworks.thetvdb.com/banners/v4/series/81797/clearlogo/611b6189d88b6.png";
        setPage({
            html: String.raw`\"clearLogoUrl\",\"${logoUrl}\"`,
            ogImage: "https://img.anili.st/media/21",
        });
        assert.equal(
            anidap.getAnimeMetadata().coverUrl,
            "https://img.anili.st/media/21",
        );
    });
});
