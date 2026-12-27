import { useEffect, useState } from "react";
import { readSessionStatus, sessionKeys } from "@/shared/api/sessionStatus";

export function useDiagnosticSession(uploadRetryAt: number | null) {
    const [session, setSession] = useState<Awaited<
        ReturnType<typeof readSessionStatus>
    > | null>();
    useEffect(() => {
        let revision = 0;
        async function refresh() {
            const current = ++revision;
            const next = await readSessionStatus().catch(() => null);
            if (current === revision) setSession(next);
        }
        function changed(changes: Record<string, unknown>, area: string) {
            if (area === "local" && sessionKeys.some((key) => key in changes))
                void refresh();
        }
        browser.storage.onChanged.addListener(changed);
        void refresh();
        return () => {
            revision++;
            browser.storage.onChanged.removeListener(changed);
        };
    }, []);

    const retryAt =
        uploadRetryAt === null
            ? 0
            : Math.max(uploadRetryAt, session?.retryAt ?? 0);
    const [elapsed, setElapsed] = useState(0);
    useEffect(() => {
        const delay = retryAt - Date.now();
        if (delay <= 0) return;
        const timer = setTimeout(() => setElapsed(retryAt), delay);
        return () => clearTimeout(timer);
    }, [retryAt]);

    const waiting = retryAt > Math.max(elapsed, Date.now());
    return {
        api: session?.label ?? (session === null ? "Unavailable" : "Checking"),
        canRetry: !!session?.signedIn && !waiting,
        waitUntil: waiting ? new Date(retryAt).toLocaleTimeString() : null,
    };
}
