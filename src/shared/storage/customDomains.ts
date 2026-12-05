import { storage } from "wxt/utils/storage";

export const customDomains = storage.defineItem("local:custom_domains", {
    fallback: {} as Record<string, string>,
});

export const pendingCustomDomain = storage.defineItem<{
    domain: string;
    siteKey: string;
} | null>("session:pending_custom_domain", {
    fallback: null,
});
