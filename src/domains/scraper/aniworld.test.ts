import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import aniworld from "./sites/aniworld";

const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

afterEach(() => {
    if (originalWindow)
        Object.defineProperty(globalThis, "window", originalWindow);
    else Reflect.deleteProperty(globalThis, "window");
});

test("returns a complete metadata object on non-episode pages", () => {
    Object.defineProperty(globalThis, "window", {
        configurable: true,
        value: { location: { pathname: "/anime/example", search: "" } },
    });

    assert.deepEqual(aniworld.getAnimeMetadata(), {
        title: null,
        episode: null,
        episodeName: null,
        coverUrl: null,
    });
});
