export function withTimeout<T>(
    request: Promise<T>,
    ms: number,
    message: string,
) {
    let timer: ReturnType<typeof setTimeout>;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(message)), ms);
    });
    return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
}
