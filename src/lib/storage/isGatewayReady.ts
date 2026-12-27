import { storage } from "wxt/utils/storage";

export const isGatewayReady = storage.defineItem<boolean>(
    "session:is_gateway_ready",
    {
        fallback: false,
    },
);
