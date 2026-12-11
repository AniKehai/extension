import type { ApiErrorResponse } from "./types";

// Base URL from build-time env var with fallback
const DEFAULT_API_BASE = "https://api.anikehai.workers.dev";
const API_BASE =
    (import.meta.env.WXT_API_BASE_URL as string | undefined) ??
    DEFAULT_API_BASE;

export class ApiError extends Error {
    readonly status: number;
    readonly code: string;

    constructor(status: number, code: string, message: string) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
    }

    static fromResponse(status: number, data: unknown): ApiError {
        const err = data as Partial<ApiErrorResponse> | null;
        return new ApiError(
            status,
            err?.error?.code ?? "API_ERROR",
            err?.error?.message ?? "Unknown error",
        );
    }

    static networkError(message: string): ApiError {
        return new ApiError(0, "NETWORK_ERROR", message);
    }

    isAuthError(): boolean {
        return this.status === 401 || this.status === 403;
    }

    isRateLimited(): boolean {
        return this.status === 429;
    }

    isServerError(): boolean {
        return this.status >= 500;
    }

    isNetworkError(): boolean {
        return this.status === 0;
    }
}

interface RequestOptions extends RequestInit {
    timeoutMs?: number;
}

export class ApiTransport {
    private readonly pendingReads = new Map<string, Promise<unknown>>();
    private baseUrl: string;
    private jwt: string | null = null;

    constructor(baseUrl: string = API_BASE) {
        this.baseUrl = baseUrl;
    }

    setToken(token: string | null): void {
        if (this.jwt !== token) this.pendingReads.clear();
        this.jwt = token;
    }

    private buildHeaders(init?: RequestInit): Headers {
        const headers = new Headers(init?.headers);
        headers.set("Content-Type", "application/json");
        if (this.jwt) {
            headers.set("Authorization", `Bearer ${this.jwt}`);
        }
        return headers;
    }

    protected request<T>(path: string, init?: RequestOptions): Promise<T> {
        if (init) return this.send<T>(path, init);
        const pending = this.pendingReads.get(path);
        if (pending) return pending as Promise<T>;
        const read = this.send<T>(path).finally(() => {
            if (this.pendingReads.get(path) === read)
                this.pendingReads.delete(path);
        });
        this.pendingReads.set(path, read);
        return read;
    }

    private async send<T>(path: string, init?: RequestOptions): Promise<T> {
        const { timeoutMs = 10_000, ...fetchInit } = init ?? {};
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        try {
            const res = await fetch(`${this.baseUrl}${path}`, {
                ...fetchInit,
                headers: this.buildHeaders(fetchInit),
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!res.ok) {
                let errorData: unknown;
                try {
                    errorData = await res.json();
                } catch {
                    errorData = null;
                }
                throw ApiError.fromResponse(res.status, errorData);
            }

            // Handle 204 No Content
            if (res.status === 204) {
                return undefined as T;
            }

            return (await res.json()) as T;
        } catch (e) {
            clearTimeout(timeoutId);
            if (e instanceof ApiError) {
                throw e;
            }
            if (e instanceof DOMException && e.name === "AbortError") {
                throw ApiError.networkError("Request timeout");
            }
            throw ApiError.networkError(
                e instanceof Error ? e.message : "Failed to fetch",
            );
        }
    }
}
