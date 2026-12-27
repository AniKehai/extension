import { Button } from "./Button";

interface PendingSignInProps {
    onCancel: () => void;
}

export function PendingSignIn({ onCancel }: PendingSignInProps) {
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
