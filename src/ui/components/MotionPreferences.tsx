import { MotionGlobalConfig } from "motion/react";
import {
    createContext,
    type ReactNode,
    useContext,
    useInsertionEffect,
    useState,
    useSyncExternalStore,
} from "react";
import { reduceMotion } from "@/lib/storage";
import { usePreference } from "@/ui/hooks/usePreference";
import "./motionPreferences.css";

const systemMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeToMotion(change: () => void) {
    systemMotion.addEventListener("change", change);
    return () => systemMotion.removeEventListener("change", change);
}

const MotionPreferencesContext = createContext({
    enabled: false,
    reduced: false,
    system: false,
    update: (_value: boolean) => {},
    error: "",
});

export function useMotionPreferences() {
    return useContext(MotionPreferencesContext);
}

interface MotionPreferencesProps {
    children: ReactNode;
}

export function MotionPreferences({ children }: MotionPreferencesProps) {
    const [error, setError] = useState("");
    const [enabled, setEnabled] = usePreference<boolean | undefined>(
        reduceMotion,
        undefined,
        setError,
    );
    const system = useSyncExternalStore(
        subscribeToMotion,
        () => systemMotion.matches,
    );
    // Start the app immediately, but avoid motion until storage resolves.
    const reduced = system || (enabled ?? !error);

    // Apply before Motion starts animations, including on already mounted controls.
    useInsertionEffect(() => {
        MotionGlobalConfig.skipAnimations = reduced;
        document.documentElement.toggleAttribute("data-reduce-motion", reduced);
        return () => {
            MotionGlobalConfig.skipAnimations = false;
            document.documentElement.removeAttribute("data-reduce-motion");
        };
    }, [reduced]);

    function update(value: boolean) {
        setError("");
        void setEnabled(value);
    }

    return (
        <MotionPreferencesContext.Provider
            value={{ enabled: !!enabled, reduced, system, update, error }}
        >
            {children}
        </MotionPreferencesContext.Provider>
    );
}
