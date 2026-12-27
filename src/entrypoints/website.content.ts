export default defineContentScript({
    include: ["firefox"],
    matches: [
        "https://anikehai.app/*",
        "https://www.anikehai.app/*",
        ...(import.meta.env.DEV ? ["http://localhost/*"] : []),
    ],
    main(ctx) {
        if (location.hostname === "localhost" && location.port !== "3000")
            return;

        // Firefox has no webpage-to-extension messaging. Signal presence only.
        function announce() {
            if (ctx.isValid)
                document.dispatchEvent(new Event("anikehai:installed"));
        }
        ctx.addEventListener(document, "anikehai:check", announce);
        announce();
    },
});
