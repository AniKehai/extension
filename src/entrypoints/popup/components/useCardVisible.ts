import { useIsPresent } from "motion/react";
import { useSyncExternalStore } from "react";

function subscribe(change: () => void) {
    document.addEventListener("visibilitychange", change);
    return () => document.removeEventListener("visibilitychange", change);
}

export function useCardVisible(active: boolean) {
    const visible = useSyncExternalStore(subscribe, () => !document.hidden);
    const present = useIsPresent();
    return active && present && visible;
}
