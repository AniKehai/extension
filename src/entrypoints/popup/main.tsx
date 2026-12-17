import { MotionConfig } from "motion/react";
import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "@/shared/ui/components/ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount popup root element.");
}

// Set logger entrypoint
logger.setEntrypoint("popup");

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="popup">
            <MotionConfig reducedMotion="user">
                <App />
            </MotionConfig>
        </ExtensionErrorBoundary>
    </StrictMode>,
);
