import assert from "node:assert/strict";
import { afterEach, describe, test } from "node:test";
import anipm from "./sites/anipm";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
);

function setPage({
    pathname,
    search = "",
    title = null,
    episodeLabel = null,
}: {
    pathname: string;
    search?: string;
    title?: string | null;
    episodeLabel?: string | null;
}): void {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname, search } },
    });

    const titleElement = title === null ? null : { textContent: title };
    const episodeElement =
        episodeLabel === null ? null : { textContent: episodeLabel };

    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            querySelector: (selector: string) => {
                if (selector === ".ytw-ab__name-link") return titleElement;
                if (selector === ".ytw-title__n") return episodeElement;
                return null;
            },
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

describe("AniPm episode URL parsing", () => {
    test("reads a query-based episode URL using the active episode heading", () => {
        setPage({
            pathname: "/anime/black-clover-season-2-8839-oojmvt",
            search: "?ep=e1.296FAXwmd9288iSovr-NpdNrxGQWTp0n6U12r53NimiFgA",
            title: "Black Clover Season 2",
            episodeLabel: "1.",
        });
        const metadata = anipm.getAnimeMetadata();
        assert.equal(metadata.title, "Black Clover Season 2");
        assert.equal(metadata.episode, "Episode 1");
    });

    test("keeps the direct episode path form", () => {
        setPage({
            pathname: "/anime/one-piece-1642-utzjeu/episode-2",
            title: "One Piece",
        });
        assert.equal(anipm.getAnimeMetadata().episode, "Episode 2");
    });

    test("uses a numeric ep query when the active heading is unavailable", () => {
        setPage({
            pathname: "/anime/one-piece-1642",
            search: "?ep=2",
            title: "One Piece",
        });
        assert.equal(anipm.getAnimeMetadata().episode, "Episode 2");
    });

    test("does not treat a bare anime page as a watch page", () => {
        setPage({
            pathname: "/anime/black-clover-season-2-8839-oojmvt",
            title: "Black Clover Season 2",
            episodeLabel: "1.",
        });
        assert.equal(anipm.getAnimeMetadata().episode, null);
    });
});
