import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import animeSaturn from "./sites/animesaturn";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
const originalDocument = Object.getOwnPropertyDescriptor(
    globalThis,
    "document",
);

function setPage(pathname: string): void {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname, search: "" } },
    });
    Object.defineProperty(globalThis, "document", {
        configurable: true,
        value: {
            querySelector: () => null,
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

test("returns null when the AnimeSaturn title is missing", () => {
    setPage("/anime/example/ep-1");
    assert.equal(animeSaturn.getAnimeMetadata().title, null);
});
