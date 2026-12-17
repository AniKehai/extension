import { useCallback, useEffect, useRef, useState } from "react";

interface Preference<T> {
    getValue(): Promise<T>;
    setValue(value: T): Promise<void>;
    watch(callback: (value: T) => void): () => void;
}

export function usePreference<T>(
    item: Preference<T>,
    fallback: T,
    reportError: (message: string) => void,
    write?: (value: T) => Promise<unknown>,
) {
    const [value, setValue] = useState(fallback);
    const revision = useRef(0);
    useEffect(() => {
        const initial = revision.current;
        const stop = item.watch((next) => {
            revision.current++;
            setValue(next);
        });
        void item
            .getValue()
            .then((next) => {
                if (revision.current === initial) setValue(next);
            })
            .catch(() => reportError("Could not load the preference."));
        return () => {
            revision.current++;
            stop();
        };
    }, [item, reportError]);
    const update = useCallback(
        async (next: T) => {
            const current = ++revision.current;
            setValue(next);
            try {
                if (write) await write(next);
                else await item.setValue(next);
            } catch (error) {
                const stored = await item.getValue().catch(() => value);
                if (current === revision.current) setValue(stored);
                reportError(
                    error instanceof Error
                        ? error.message
                        : "Setting update failed.",
                );
            }
        },
        [item, write, value, reportError],
    );
    return [value, update] as const;
}
