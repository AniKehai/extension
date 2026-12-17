import { storage } from "wxt/utils/storage";

export const backendJwt = storage.defineItem<string | null>(
    "local:backend_jwt",
    {
        fallback: null,
    },
);
