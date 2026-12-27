import { storage } from "wxt/utils/storage";

export const installId = storage.defineItem<string>("local:install_id", {
    fallback: "",
});
