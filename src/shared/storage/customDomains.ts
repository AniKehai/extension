import { storage } from "wxt/utils/storage";

export const customDomains = storage.defineItem("local:custom_domains", {
    fallback: {} as Record<string, string>,
});
