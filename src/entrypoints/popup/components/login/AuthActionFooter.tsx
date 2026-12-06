import { motion } from "motion/react";
import { Button } from "@/shared/ui/components/Button";
import { DiscordIcon } from "@/shared/ui/components/DiscordIcon";

interface AuthActionFooterProps {
    onConnect: () => void;
    isConnecting: boolean;
}

export function AuthActionFooter({
    onConnect,
    isConnecting,
}: AuthActionFooterProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut", delay: 0.2 }}
            className="flex flex-col items-center gap-4 w-full"
        >
            <Button
                variant="discord"
                size="lg"
                onClick={onConnect}
                disabled={isConnecting}
                isLoading={isConnecting}
                loadingText="Connecting…"
                leadingIcon={<DiscordIcon size={20} />}
                className="w-full max-w-[300px]"
            >
                Connect with Discord
            </Button>
            <p className="text-caption text-on-surface-variant/70 text-center max-w-[320px]">
                By connecting, you authorize AniKehai to update your Discord
                rich presence. No personal data is stored.{" "}
                <a
                    href="https://anikehai.vercel.app/privacy"
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline"
                >
                    Privacy Policy
                </a>
            </p>
        </motion.div>
    );
}
