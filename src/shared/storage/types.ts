export interface LeaseCandidate {
    tabId: number;
    siteKey: string;
    isPlaying: boolean;
    isAudible: boolean;
    isFocusedWindow: boolean;
    isPip: boolean;
    lastHeartbeatAt: number;
    metadata: {
        title: string | null;
        episode: string | null;
        episodeName?: string | null;
        coverUrl: string | null;
    };
    progress: {
        currentMs: number | null;
        durationMs: number | null;
        isPaused: boolean | null;
    };
}
