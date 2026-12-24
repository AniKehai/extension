import { LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { LogoutResponse } from "@/shared/types";
import { formatPendingTime } from "@/shared/ui/lib/syncStatus";
import type { SectionProps } from "./SettingsGroup";

type Warning = Extract<LogoutResponse, { status: "confirmation_required" }>;

export function LogoutButton({ status }: SectionProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [warning, setWarning] = useState<Warning | null>(null);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (warning) dialog.current?.showModal();
        else dialog.current?.close();
    }, [warning]);

    async function logout(confirmationId?: string) {
        setBusy(true);
        try {
            setWarning(await status.logout(confirmationId));
        } finally {
            setBusy(false);
        }
    }

    return (
        <>
            <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => logout()}
                disabled={busy || status.savingParticipation}
                className="flex shrink-0 items-center gap-1.5 rounded-lg border border-outline-variant px-2.5 py-2 text-xs font-semibold text-on-surface-variant transition-colors hover:border-error/40 hover:bg-error/10 hover:text-error disabled:opacity-60"
            >
                <LogOut size={14} aria-hidden />
                {busy ? "Logging out…" : "Log out"}
            </motion.button>
            <dialog
                ref={dialog}
                aria-labelledby="logout-title"
                aria-describedby="logout-description"
                onCancel={(event) => {
                    if (busy) event.preventDefault();
                    else setWarning(null);
                }}
                className="m-auto w-88 rounded-xl border border-outline-variant bg-surface-container p-5 text-on-surface shadow-xl backdrop:bg-black/60"
            >
                <h2
                    id="logout-title"
                    className="font-display text-base font-bold"
                >
                    Unsynced watch time
                </h2>
                <p
                    id="logout-description"
                    className="mt-2 text-sm leading-5 text-on-surface-variant"
                    role="status"
                >
                    {warning && (
                        <>
                            Logging out will discard{" "}
                            <strong className="text-on-surface">
                                {formatPendingTime(warning.pendingSeconds)}
                            </strong>{" "}
                            of watch time. Stay signed in to keep it on this
                            device until it syncs.
                        </>
                    )}
                </p>
                <div className="mt-4 flex gap-2 text-xs font-semibold">
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() => setWarning(null)}
                        className="flex-1 rounded-lg bg-primary py-2.5 text-on-primary hover:bg-primary/90"
                    >
                        Stay signed in
                    </button>
                    <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                            warning && logout(warning.confirmationId)
                        }
                        className="flex-1 rounded-lg border border-error/40 py-2.5 text-error hover:bg-error/10"
                    >
                        Discard and log out
                    </button>
                </div>
            </dialog>
        </>
    );
}
