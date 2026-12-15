import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import { getContentScriptMatches } from "./config";
import animeSaturn from "./sites/animesaturn";
import kotoplay from "./sites/kotoplay";
import miruro from "./sites/miruro";
import miruroV2 from "./sites/miruro-v2";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
);

function setPage(
    pathname: string,
    elements: Record<string, object> = {},
): void {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname, search: "" } },
    });
    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            querySelector: (selector: string) => elements[selector] ?? null,
            querySelectorAll: () => [],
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

describe("KotoPlay", () => {
    test("reads the episode and ignores stale SPA metadata", () => {
        const elements = {
            "#series-page-link": { pathname: "/anime/example" },
            "#series-title": { textContent: " Example " },
            "#series-poster": { src: "https://cdn.anipixcdn.co/example.jpg" },
        };
        setPage("/watch/example/12", elements);
        assert.deepEqual(kotoplay.getAnimeMetadata(), {
            title: "Example",
            episode: "Episode 12",
            coverUrl: "https://cdn.anipixcdn.co/example.jpg",
        });
        setPage("/watch/another/1", elements);
        assert.equal(kotoplay.getAnimeMetadata().title, null);
        setPage("/anime/example", elements);
        assert.equal(kotoplay.getAnimeMetadata().episode, null);
    });
});

describe("AnimeSaturn", () => {
    test("reads episode pages but not series pages", () => {
        const elements = {
            "a.player-card__title": { textContent: "Example (ITA)" },
            'img[src*="/locandine/"]': {
                src: "https://www.animesaturn.net/locandine/example.jpg",
            },
        };
        setPage("/anime/example/ep-7-5", elements);
        assert.deepEqual(animeSaturn.getAnimeMetadata(), {
            title: "Example",
            episode: "Episode 7.5",
            coverUrl: "https://www.animesaturn.net/locandine/example.jpg",
        });
        setPage("/anime/example", elements);
        assert.equal(animeSaturn.getAnimeMetadata().episode, null);
    });
});

describe("Miruro", () => {
    test("reads the current Miruro.cx watch layout", () => {
        setPage("/watch/example", {
            ".watch-anime-title": { textContent: "Example" },
            ".watch-title-meta span": { textContent: "Episode 4" },
            ".watch-now-row h1": { textContent: "Example" },
            ".watch-show-cover img": {
                src: "https://s4.anilist.co/file/cover.jpg",
            },
        });
        assert.deepEqual(miruroV2.getAnimeMetadata(), {
            title: "Example",
            episode: "Episode 4",
            episodeName: null,
            coverUrl: "https://s4.anilist.co/file/cover.jpg",
        });
    });

    test("supports the alternate watch layout", () => {
        setPage("/watch/example", {
            ".watch-anime-title": { textContent: "Example" },
            ".watch-now-row p span:first-child": { textContent: "Episode 2" },
            ".watch-now-row h1": { textContent: "Episode title" },
            ".watch-description img[data-cover-target]": {
                src: "https://s4.anilist.co/file/cover.jpg",
            },
        });
        assert.deepEqual(miruro.getAnimeMetadata(), {
            title: "Example",
            episode: "Episode 2",
            episodeName: "Episode title",
            coverUrl: "https://s4.anilist.co/file/cover.jpg",
        });
        setPage("/anime/example");
        assert.equal(miruro.getAnimeMetadata().episode, null);
    });
});

test("registers supported pages and player frames for injection", () => {
    const matches = getContentScriptMatches();
    for (const host of [
        "kotoplay.to",
        "www.kotoplay.to",
        "animesaturn.net",
        "www.animesaturn.net",
        "play.saturncdn.net",
        "miruro.to",
        "www.miruro.to",
    ]) {
        assert.ok(matches.includes(`*://${host}/*`));
    }
});
