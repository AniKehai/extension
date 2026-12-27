import type { LeaderboardEntry } from "@/lib/api";

function getInitials(entry: LeaderboardEntry): string {
    const source = (entry.globalName || entry.username).trim();
    const parts = source.split(/\s+/).filter(Boolean);
    const first = parts[0];
    const second = parts[1];
    const letters =
        first && second ? `${first[0]}${second[0]}` : source.slice(0, 2);
    return letters.toUpperCase();
}

interface LeaderboardRowProps {
    entry: LeaderboardEntry;
    first: boolean;
}

export function LeaderboardRow({ entry, first }: LeaderboardRowProps) {
    const top3 = entry.rank <= 3;
    const minutes = Math.floor(entry.watchSeconds / 60);
    const avatar = entry.avatarHash
        ? `https://cdn.discordapp.com/avatars/${entry.discordId}/${entry.avatarHash}.png?size=64`
        : null;

    return (
        <li
            className={`flex items-center justify-between gap-3 px-4 py-3 ${
                first ? "" : "border-t border-outline-variant"
            }`}
        >
            <div className="flex min-w-0 items-center gap-3">
                <span
                    className={`w-7 shrink-0 font-sans font-semibold ${
                        top3
                            ? "text-[13px] leading-4.5 text-primary"
                            : "text-[11px] leading-3.5 tracking-[0.4px] text-on-surface-variant"
                    }`}
                >
                    #{entry.rank}
                </span>

                <div
                    className={`flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full ${
                        entry.rank === 1
                            ? "border border-primary/60 p-px"
                            : "border border-outline-variant bg-surface-high"
                    }`}
                >
                    {avatar ? (
                        <img
                            src={avatar}
                            alt=""
                            className="size-full rounded-full object-cover"
                        />
                    ) : (
                        <span className="font-sans text-[11px] font-medium leading-3.5 text-on-surface-variant">
                            {getInitials(entry)}
                        </span>
                    )}
                </div>

                <div className="flex min-w-0 flex-col">
                    <span className="truncate font-sans text-[13px] font-semibold leading-4.5 text-on-surface">
                        {entry.globalName || entry.username}
                    </span>
                    <span className="truncate font-sans text-[12px] leading-4 text-on-surface-variant">
                        @{entry.username}
                    </span>
                </div>
            </div>

            <div className="flex shrink-0 items-baseline gap-1">
                <span
                    className={`font-display text-[18px] font-bold leading-6 tracking-[-0.2px] ${
                        top3 ? "text-primary" : "text-on-surface"
                    }`}
                >
                    {minutes.toLocaleString("en-US")}
                </span>
                <span className="font-sans text-[12px] leading-4 text-on-surface-variant">
                    min
                </span>
            </div>
        </li>
    );
}
