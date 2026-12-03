import { storage } from "wxt/utils/storage";

export const disabledSites = storage.defineItem("local:disabled_sites", {
    fallback: [] as string[],
});
