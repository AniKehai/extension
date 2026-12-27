import { Globe } from "lucide-react";
import { useState } from "react";

interface SiteIconProps {
    domain?: string;
    size?: number;
}

export function SiteIcon({ domain, size = 28 }: SiteIconProps) {
    const host = domain?.replace(/^www\./i, "");
    return <SiteLogo key={host} host={host} size={size} />;
}

interface SiteLogoProps {
    host?: string;
    size: number;
}

function SiteLogo({ host, size }: SiteLogoProps) {
    const [loaded, setLoaded] = useState(false);

    return (
        <span
            aria-hidden="true"
            className="relative flex shrink-0 items-center justify-center text-on-surface-variant"
            style={{ width: size, height: size }}
        >
            <Globe
                size={size}
                className={`motion-safe:transition-opacity ${loaded ? "opacity-0" : "opacity-100"}`}
            />
            {host && (
                <img
                    src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
                    alt=""
                    width={size}
                    height={size}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className={`absolute inset-0 object-contain motion-safe:transition-opacity ${loaded ? "opacity-100" : "opacity-0"}`}
                    onLoad={({ currentTarget }) => {
                        // The favicon service can return a 16px placeholder on success.
                        const { naturalWidth, naturalHeight } = currentTarget;
                        setLoaded(naturalWidth > 16 && naturalHeight > 16);
                    }}
                    onError={() => setLoaded(false)}
                />
            )}
        </span>
    );
}
