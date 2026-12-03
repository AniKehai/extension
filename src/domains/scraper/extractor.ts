import { getContentScriptMatches } from "./index";

/**
 * Gets content script match patterns from all auto-discovered strategies.
 * Re-exports the function from index.ts for backward compatibility.
 */
export function extractMatches(): string[] {
    return getContentScriptMatches();
}
