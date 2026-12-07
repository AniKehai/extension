export function getExtensionVersion(): string {
    try {
        const manifest = browser.runtime.getManifest() as {
            version: string;
            version_name?: string;
        };
        return manifest.version_name ?? manifest.version;
    } catch {
        return "";
    }
}
