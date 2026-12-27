import { Activity, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useMotionPreferences } from "@/shared/ui/components/MotionPreferences";
import { getExtensionVersion } from "@/shared/version";
import { withTimeout } from "@/shared/withTimeout";
import type { SectionProps } from "./SettingsGroup";
import { useDiagnosticSession } from "./useDiagnosticSession";

export function Diagnostics({ status }: SectionProps) {
    const reduceMotion = useMotionPreferences().reduced;
    const [expanded, setExpanded] = useState(false);
    return (
        <section className="rounded-lg border border-outline-variant bg-surface-container">
            <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold text-on-surface hover:bg-surface-high"
            >
                <Activity
                    size={15}
                    aria-hidden
                    className="text-on-surface-variant"
                />
                Diagnostics
                <ChevronDown
                    size={16}
                    aria-hidden
                    className={`ml-auto text-on-surface-variant motion-safe:transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
                />
            </button>
            <div inert={!expanded}>
                <AnimatePresence initial={false}>
                    {expanded && (
                        <motion.div
                            className="overflow-hidden"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                                duration: reduceMotion ? 0 : 0.2,
                                ease: "easeInOut",
                            }}
                        >
                            <DiagnosticDetails status={status} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </section>
    );
}

function DiagnosticDetails({ status }: SectionProps) {
    const [feedback, setFeedback] = useState("");
    const [busy, setBusy] = useState(false);
    const anime = status.currentAnime;
    const { online, sync } = status;
    const session = useDiagnosticSession(sync.retryAt);
    const privateMode =
        status.privacyEnabled || anime?.episode === "Private Session";
    const [sent, setSent] = useState(false);
    useEffect(() => {
        let active = true;
        if (!status.isGatewayReady || !anime) return;
        void browser.runtime
            .sendMessage({ type: "GET_PRESENCE_STATUS" })
            .then((result) => {
                if (active) setSent(!!result?.sent);
            })
            .catch(() => {
                if (active) setSent(false);
            });
        return () => {
            active = false;
        };
    }, [anime, status.isGatewayReady]);
    const checks = {
        Network: online ? "Online" : "Offline",
        "Discord gateway": status.isGatewayReady ? "Connected" : "Disconnected",
        "AniKehai API": session.api,
        Site: privateMode
            ? "Private"
            : (anime?.siteName ?? anime?.siteKey ?? "Not detected"),
        Playback: privateMode
            ? "Private"
            : !anime
              ? "Idle"
              : !anime.durationMs && !anime.currentMs
                ? "Waiting for player"
                : anime.isPaused
                  ? "Paused"
                  : "Playing",
        Presence: !status.activityEnabled
            ? "Disabled"
            : !anime
              ? "Idle"
              : !status.isGatewayReady
                ? "Waiting for Discord"
                : !sent
                  ? "Waiting to send"
                  : privateMode
                    ? "Sent privately"
                    : "Sent to Discord",
        "Watch time": sync.state,
        "Pending locally": sync.pending,
        "Last sync": sync.last
            ? new Date(sync.last).toLocaleString()
            : "None recorded",
    };
    async function run(
        action:
            | "RECONNECT_DISCORD"
            | "REINJECT_CONTENT_SCRIPTS"
            | "RETRY_WATCH_TIME"
            | "copy",
    ) {
        setBusy(true);
        setFeedback("");
        try {
            if (action === "copy") {
                // Only fixed status labels and counters leave the popup.
                const report = {
                    ...checks,
                    Site: anime ? "Detected" : "Idle",
                    Version: getExtensionVersion(),
                };
                await navigator.clipboard.writeText(
                    Object.entries(report)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join("\n"),
                );
                setFeedback("Copied without titles, sites, URLs or IDs.");
            } else {
                const result = await withTimeout(
                    browser.runtime.sendMessage({ type: action }),
                    45_000,
                    "Diagnostics timed out.",
                );
                if (!result?.success) throw new Error();
                if (action === "RETRY_WATCH_TIME") {
                    setFeedback(result.feedback);
                    return;
                }
                setFeedback(
                    action === "RECONNECT_DISCORD"
                        ? "Reconnect requested."
                        : result.refreshed
                          ? `Refreshed ${result.refreshed} tab(s).`
                          : "No supported tabs refreshed.",
                );
            }
        } catch {
            setFeedback(
                action === "copy"
                    ? "Could not copy. Check clipboard access."
                    : "Action failed. Reopen the popup and try again.",
            );
        } finally {
            setBusy(false);
        }
    }
    const button =
        "rounded-md border border-outline-variant bg-surface-high px-2 py-2 text-xs font-semibold hover:border-primary disabled:opacity-50";
    return (
        <div className="border-t border-outline-variant p-3 text-xs">
            <dl className="space-y-2">
                {Object.entries(checks).map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-2">
                        <dt className="text-on-surface-variant">{key}</dt>
                        <dd className="text-right font-medium tabular-nums">
                            {value}
                        </dd>
                    </div>
                ))}
            </dl>
            <p className="my-3 text-on-surface-variant">
                {status.optOutPending
                    ? "Watch time is saved locally. Resolve your leaderboard choice to continue."
                    : !status.leaderboardOptIn
                      ? "Enable leaderboard participation to sync watch time."
                      : !online
                        ? "Pending time stays on this device until you reconnect."
                        : session.waitUntil
                          ? `Pending time is safe. You can retry at ${session.waitUntil}.`
                          : sync.warning
                            ? "Upload failed. Pending time is saved for automatic retry."
                            : "Watch time uploads about every 15 minutes."}
            </p>
            {sync.retryAt !== null && (
                <button
                    type="button"
                    className={`${button} mb-2 w-full text-primary`}
                    disabled={busy || !online || !session.canRetry}
                    onClick={() => run("RETRY_WATCH_TIME")}
                >
                    Retry watch time upload
                </button>
            )}
            <div className="flex flex-wrap gap-2">
                <button
                    type="button"
                    className={button}
                    disabled={busy || !online}
                    onClick={() => run("RECONNECT_DISCORD")}
                >
                    Reconnect
                </button>
                <button
                    type="button"
                    className={button}
                    disabled={busy}
                    onClick={() => run("REINJECT_CONTENT_SCRIPTS")}
                >
                    Rescan tabs
                </button>
                <button
                    type="button"
                    className={button}
                    disabled={busy}
                    onClick={() => run("copy")}
                >
                    Copy report
                </button>
            </div>
            <p role="status" className="mt-2 text-on-surface-variant">
                {feedback}
            </p>
        </div>
    );
}
