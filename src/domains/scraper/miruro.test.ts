import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import miruro from "./sites/miruro";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
);

function setPage({
    search = "",
    heading = null,
    v2Episode = null,
    v2EpisodeName = null,
}: {
    search?: string;
    heading?: { title: string; episode: string } | null;
    v2Episode?: string | null;
    v2EpisodeName?: string | null;
} = {}): void {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname: "/watch/example/1", search } },
    });

    const selectors = new Map<string, object>();
    if (heading) {
        selectors.set(".watch-anime-title", { textContent: "Example Show" });
    }
    if (v2Episode) {
        selectors.set(".watch-title-meta span", { textContent: v2Episode });
    }
    if (v2EpisodeName) {
        selectors.set(".episode-card[data-ep-active] .episode-title", {
            textContent: v2EpisodeName,
        });
    }

    const headings = heading
        ? [
              {
                  textContent: heading.title,
                  nextElementSibling: { textContent: heading.episode },
              },
          ]
        : [];

    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            querySelectorAll: (selector: string) =>
                selector === "h1" ? headings : [],
            querySelector: (selector: string) =>
                selectors.get(selector) ?? null,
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

describe("Miruro episode metadata", () => {
    test("keeps the episode number and title from the same source without a heading", () => {
        setPage({
            search: "?ep=11",
            v2Episode: "Episode 10",
            v2EpisodeName: "The Episode Title",
        });
        const metadata = miruro.getAnimeMetadata();
        assert.equal(metadata.episode, "Episode 10");
        assert.equal(metadata.episodeName, "The Episode Title");
    });

    test("does not take a title from v2 metadata when the URL supplies the episode number", () => {
        setPage({
            search: "?ep=11",
            v2EpisodeName: "The Episode Title",
        });
        const metadata = miruro.getAnimeMetadata();
        assert.equal(metadata.episode, "Episode 11");
        assert.equal(metadata.episodeName, null);
    });
});
