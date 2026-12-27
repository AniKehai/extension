export function startHeartbeat(
    socket: WebSocket,
    interval: number,
    sequence: () => number | null,
    onFailure: () => void,
) {
    let next: ReturnType<typeof setTimeout> | null = setTimeout(
        tick,
        Math.random() * interval,
    );
    let deadline: ReturnType<typeof setTimeout> | null = null;

    function acknowledge() {
        if (deadline !== null) clearTimeout(deadline);
        deadline = null;
    }

    function send() {
        if (next === null) return;
        if (socket.readyState !== WebSocket.OPEN) {
            onFailure();
            return;
        }

        // An extra request from Discord must not postpone an outstanding ACK.
        deadline ??= setTimeout(onFailure, interval);
        try {
            socket.send(JSON.stringify({ op: 1, d: sequence() }));
        } catch {
            onFailure();
        }
    }

    function tick() {
        send();
        if (next !== null) next = setTimeout(tick, interval);
    }

    return {
        send,
        acknowledge,
        stop() {
            if (next !== null) clearTimeout(next);
            next = null;
            acknowledge();
        },
    };
}
