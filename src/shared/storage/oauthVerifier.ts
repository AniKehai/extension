import { storage } from "wxt/utils/storage";

export const oauthVerifier = storage.defineItem("local:oauth_verifier", {
    fallback: null as string | null,
});
