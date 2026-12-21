// Legacy alphas shipped with no fourth component (equivalent to zero).
// Reserve 10,000 builds per channel so stable also upgrades from every RC.
const offsets = { alpha: 0, beta: 10000, rc: 20000, stable: 30000 };

export function browserVersion(version: string): string {
    const match =
        /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|rc)\.([1-9]\d{0,3}))?$/.exec(
            version,
        );
    if (!match || match.slice(1, 4).some((part) => Number(part) > 65535)) {
        throw new Error(`Unsupported browser release version: ${version}`);
    }
    const [, major, minor, patch, channel = "stable", sequence = "0"] = match;
    const build = offsets[channel as keyof typeof offsets] + Number(sequence);
    return `${major}.${minor}.${patch}.${build}`;
}
