import { version } from "../../package.json";

// Firefox's numeric manifest version omits prerelease labels.
export function getExtensionVersion(): string {
    return version;
}
