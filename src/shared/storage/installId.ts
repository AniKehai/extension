import { storage } from "wxt/utils/storage";

export const installId = storage.defineItem<string>("local:install_id", {
    // @ts-expect-error fallback can be a factory function but types don't reflect this
    fallback: () => crypto.randomUUID(),
});
