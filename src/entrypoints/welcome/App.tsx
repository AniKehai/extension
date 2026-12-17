import { PageShell } from "@/shared/ui/components/PageShell";
import { AccountSetup } from "./AccountSetup";
import { JoinDiscord, SupportedSites } from "./Community";
import { Leaderboard } from "./Leaderboard";

export default function App() {
    return (
        <PageShell active="welcome">
            <AccountSetup />
            <Leaderboard />
            <JoinDiscord />
            <SupportedSites />
        </PageShell>
    );
}
