import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportError } from "@/shared/errors";
import { logger } from "@/shared/logger";

interface Props {
    children: ReactNode;
    entrypoint: "popup" | "welcome";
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

    override componentDidCatch(error: Error, info: ErrorInfo): void {
        logger.error(
            `[${this.props.entrypoint}] ExtensionErrorBoundary caught error:`,
            error,
        );

        reportError(error, {
            entrypoint: this.props.entrypoint,
            action: "react.render",
            extra: {
                componentStack: info.componentStack ?? "",
            },
        });
    }

    handleReload = (): void => {
        // In a popup/welcome context, we can't easily reload the React tree
        // The user can close and reopen the popup
        this.setState({ hasError: false, error: null });
    };

    override render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div className="flex min-h-115 flex-col items-center justify-center gap-4 p-5 bg-void text-ink">
                    <div className="flex flex-col items-center gap-2 text-center">
                        <div className="text-[13px] font-medium">
                            Something went wrong
                        </div>
                        <div className="text-[11px] text-muted max-w-55">
                            The {this.props.entrypoint} encountered an
                            unexpected error. Please try reopening it.
                        </div>
                        {this.state.error && (
                            <details className="mt-2 text-[10px] text-muted/70 text-left max-w-55">
                                <summary className="cursor-pointer select-none">
                                    Error details
                                </summary>
                                <pre className="mt-1 overflow-auto rounded bg-panel p-2 whitespace-pre-wrap">
                                    {this.state.error.name}:{" "}
                                    {this.state.error.message}
                                </pre>
                            </details>
                        )}
                    </div>
                    <button
                        type="button"
                        onClick={this.handleReload}
                        className="rounded-xl border border-white/10 bg-panel-2/60 px-3.5 py-2 text-[12.5px] font-medium text-ink transition-colors hover:border-dusk/40"
                    >
                        Reload View
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}
