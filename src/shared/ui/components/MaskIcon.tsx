interface MaskIconProps {
    /** URL of the SVG asset (imported from `@/assets/icons`). */
    src: string;
    /** Outer box, in px, that the icon occupies in the layout. */
    box: number;
    /** Intrinsic (viewBox) size, in px, of the SVG asset. Defaults to `box`. */
    glyph?: number;
    /** Painted size, in px, used to centre the glyph in the box. Defaults to `glyph`. */
    ink?: number;
    /** Colour comes from `currentColor`, so pass a `text-*` token class. */
    className?: string;
}

/**
 * Renders an SVG asset as a CSS mask so its colour can follow design tokens
 * (and state, e.g. active/inactive tabs) instead of the colour baked into the
 * exported file.
 */
export function MaskIcon({
    src,
    box,
    glyph = box,
    ink = glyph,
    className = "",
}: MaskIconProps) {
    const image = `url(${JSON.stringify(src)})`;
    const size = `${glyph}px ${glyph}px`;
    const offset = `${(box - ink) / 2}px`;
    const position = `${offset} ${offset}`;

    // Dynamic per-icon geometry/asset values: the one place inline style is needed.
    return (
        <span
            aria-hidden="true"
            className={`inline-block shrink-0 bg-current ${className}`}
            style={{
                width: box,
                height: box,
                WebkitMaskImage: image,
                maskImage: image,
                WebkitMaskRepeat: "no-repeat",
                maskRepeat: "no-repeat",
                WebkitMaskPosition: position,
                maskPosition: position,
                WebkitMaskSize: size,
                maskSize: size,
            }}
        />
    );
}
