import { useEffect, useState } from "react";
import { periodStart } from "@/domains/leaderboard/watchTotals";

const today = () => periodStart("daily", Date.now());

export function useUtcDay() {
    const [day, setDay] = useState(today);
    useEffect(() => {
        let timer: number;
        function schedule() {
            window.clearTimeout(timer);
            if (document.hidden) return;
            const start = today();
            setDay(start);
            timer = window.setTimeout(schedule, start + 86400000 - Date.now());
        }
        schedule();
        document.addEventListener("visibilitychange", schedule);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", schedule);
        };
    }, []);
    return day;
}
