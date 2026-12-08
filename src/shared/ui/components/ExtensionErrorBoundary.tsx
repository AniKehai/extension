import { Component, type ErrorInfo, type ReactNode } from "react";
import { recordError } from "@/domains/telemetry/batcher";
import { buildErrorAggregate } from "@/domains/telemetry/events";
import { logger } from "@/shared/logger";

type EntrypointName = "popup" | "welcome" | "changelog";

interface Props {
    children: ReactNode;
    entrypoint: EntrypointName;
}

interface State {
    hasError: boolean;
    error: Error | null;
}

export class ExtensionErrorBoundary extends Component<Props, State> {
    override state: State = {
        hasError: false,
        error: null,
    };

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    override componentDidCatch(error: Error, _info: ErrorInfo): void {
        logger.error(
            `[${this.props.entrypoint}] ExtensionErrorBoundary caught error:`,
            error,
        );

        // Record error for telemetry
        const errorAggregate = buildErrorAggregate(
            this.props.entrypoint,
            undefined,
            "render",
            error,
        );
        recordError(errorAggregate);
    }

    handleReload = (): void => {
        // In a popup/welcome/changelog context, we can't easily reload the React tree
        // The user can close and reopen the popup/page
        this.setState({ hasError: false, error: null });
    };

    override render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div className="flex h-full min-h-60 flex-col items-center justify-center gap-4 p-5 bg-surface text-on-surface">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <div className="text-[13px] font-medium">
                            Something went wrong
                        </div>
                        <div className="text-[11px] text-on-surface-variant max-w-55">
                            The {this.props.entrypoint} encountered an
                            unexpected error. Please try reopening it.
                        </div>
                        {this.state.error && (
                            <details className="mt-2 text-[10px] text-on-surface-variant/70 text-left max-w-55">
                                <summary className="cursor-pointer select-none">
                                    Error details
                                </summary>
                                <pre className="mt-1 overflow-auto rounded bg-surface-low p-2 whitespace-pre-wrap">
                                    {this.state.error.name}:{" "}
                                    {this.state.error.message}
                                </pre>
                            </details>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={this.handleReload}
                        className="rounded-xl border border-outline-variant bg-surface-container px-3.5 py-2 text-[12.5px] font-medium text-on-surface transition-colors hover:border-primary/40"
                    >
                        Reload View
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
