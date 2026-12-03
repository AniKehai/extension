import { storage } from "wxt/utils/storage";

export const authError = storage.defineItem("local:auth_error", {
    fallback: null as string | null,
});
