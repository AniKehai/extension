import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { MotionPreferences } from "@/ui/components/MotionPreferences";
import App from "./App.tsx";
import "@/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount changelog root element.");
}

logger.setEntrypoint("changelog");

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="changelog">
            <MotionPreferences>
                <App />
            </MotionPreferences>
        </ExtensionErrorBoundary>
    </StrictMode>,
);
