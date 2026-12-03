import { storage } from "wxt/utils/storage";
import type { LeaseCandidate } from "./types";

export const sessionLease = storage.defineItem("session:session_lease", {
    fallback: null as LeaseCandidate | null,
});
