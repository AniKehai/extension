import { StrictMode } from "react";
import ReactDOM from "react-dom/client";
import App from "./App.tsx";
import "@/shared/ui/global.css";
import { reportError } from "@/shared/errors";
import { logger } from "@/shared/logger";
import { ExtensionErrorBoundary } from "./ExtensionErrorBoundary";

const rootElement = document.getElementById("root");

if (!rootElement) {
    throw new Error("Failed to mount popup root element.");
}

// Set logger entrypoint for breadcrumb tagging
logger.setEntrypoint("popup");

window.addEventListener("error", (event) => {
    reportError(event.error ?? new Error(event.message ?? "Unknown error"), {
        entrypoint: "popup",
        action: "uncaught_error",
    });
});

window.addEventListener("unhandledrejection", (event) => {
    reportError(
        event.reason instanceof Error
            ? event.reason
            : new Error(String(event.reason)),
        {
            entrypoint: "popup",
            action: "unhandled_rejection",
        },
    );
});

ReactDOM.createRoot(rootElement).render(
    <StrictMode>
        <ExtensionErrorBoundary entrypoint="popup">
            <App />
        </ExtensionErrorBoundary>
    </StrictMode>,
);
