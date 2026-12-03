import type { AnimeMetadata } from "@/shared/types";

/**
 * Maximum number of buttons allowed in Discord Rich Presence
 */
export const MAX_ACTIVITY_BUTTONS = 2;

/**
 * Button labels for activity buttons
 */
export enum ActivityButtonLabel {
    Watch = "Watch on Site",
    Episode = "View Episode",
}

/**
 * Builds activity button payload for Discord Rich Presence
 * Only includes buttons when showActivityButtons is true
 * Maximum 2 buttons allowed
 * metadata.button_urls must match button URLs exactly
 */
export function buildActivityButtons(
    showActivityButtons: boolean,
    metadata: AnimeMetadata,
): { label: string; url: string }[] {
    if (!showActivityButtons) {
        return [];
    }

    const buttons: { label: string; url: string }[] = [];

    // Add "Watch on Site" button if we have a title (can infer site from context)
    if (metadata.title) {
        buttons.push({
            label: ActivityButtonLabel.Watch,
            url: getSiteUrl(metadata),
        });
    }

    // Add "View Episode" button if we have episode info
    if (metadata.episode && metadata.episode !== "0") {
        buttons.push({
            label: ActivityButtonLabel.Episode,
            url: getEpisodeUrl(metadata),
        });
    }

    // Limit to max 2 buttons
    return buttons.slice(0, MAX_ACTIVITY_BUTTONS);
}

/**
 * Extracts button URLs from metadata for Discord's metadata.button_urls field
 * Must match button URLs exactly
 */
export function getButtonUrls(metadata: AnimeMetadata): string[] {
    return buildActivityButtons(true, metadata).map((btn) => btn.url);
}

/**
 * Gets the site URL for the "Watch on Site" button
 * In practice, this would be the current page URL or site homepage
 * For now, returns a placeholder that should be replaced with actual site URL
 */
function getSiteUrl(_metadata: AnimeMetadata): string {
    // This should ideally be the current page URL where the user is watching
    // For now, return a generic AniKehai landing page
    // The actual URL will be set by the background script based on the active tab
    return "https://anikehai.vercel.app";
}

/**
 * Gets the episode URL for the "View Episode" button
 */
function getEpisodeUrl(_metadata: AnimeMetadata): string {
    // This should be the specific episode page URL
    // For now, return the same as site URL
    return "https://anikehai.vercel.app";
}
