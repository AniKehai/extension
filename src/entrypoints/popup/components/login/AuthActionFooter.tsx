import { Link } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "@/shared/ui/components/Button";

interface AuthActionFooterProps {
    onConnect: () => void;
    isConnecting: boolean;
    retryStatus: boolean;
}

export function AuthActionFooter({
    onConnect,
    isConnecting,
    retryStatus,
}: AuthActionFooterProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.3 }}
            className="flex w-full items-center justify-center"
        >
            <Button
                variant="discord"
                size="lg"
                onClick={onConnect}
                disabled={isConnecting}
                isLoading={isConnecting}
                loadingText="Connecting…"
                leadingIcon={
                    <Link size={15} strokeWidth={2} className="text-white" />
                }
                className="w-full shrink-0 px-4 py-3 text-[13px] text-white"
            >
                {retryStatus ? "Retry account check" : "Link with Discord"}
            </Button>
        </motion.div>
    );
}
