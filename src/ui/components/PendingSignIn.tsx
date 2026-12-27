import { Button } from "./Button";

export function PendingSignIn({ onCancel }: { onCancel: () => void }) {
    return (
        <div className="flex flex-col items-center gap-2">
            <p role="status" className="text-xs text-on-surface-variant">
                Finish signing in on the Discord tab.
            </p>
            <Button variant="secondary" onClick={onCancel}>
                Cancel sign-in
            </Button>
        </div>
    );
}
