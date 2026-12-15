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
}: {
    search?: string;
    label?: string | null;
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
            querySelector: (selector: string) =>
                selector === "h1" ? { textContent: "Example" } : null,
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
});
