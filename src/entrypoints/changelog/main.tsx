import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import { MotionPreferences } from "@/shared/ui/components/MotionPreferences";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/shared/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount changelog root element.");
}

// Set logger entrypoint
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
