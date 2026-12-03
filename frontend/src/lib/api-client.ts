import type { ApiResponse, AuthSessionData, ListQueryParams } from "@/types/hr";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") || "http://127.0.0.1:8080/api/v1";

const ACCESS_TOKEN_KEY = "sdm_access_token";
const REFRESH_TOKEN_KEY = "sdm_refresh_token";
const USER_STORAGE_KEY = "sdm_auth_user";

export class ApiClientError extends Error {
  status: number;
  errors: Record<string, string[]> | null;

  constructor(message: string, status: number, errors: Record<string, string[]> | null = null) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

export const tokenStorage = {
  getAccessToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },
  getRefreshToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  setSession(session: AuthSessionData): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(ACCESS_TOKEN_KEY, session.access_token);
    localStorage.setItem(REFRESH_TOKEN_KEY, session.refresh_token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(session.user));
  },
  clear(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  },
};

export function buildQueryString(params?: ListQueryParams): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      sp.set(key, String(value));
    }
  });
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
}

let refreshPromise: Promise<string | null> | null = null;

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });
        if (!res.ok) {
          tokenStorage.clear();
          return null;
        }
        const json = (await res.json()) as ApiResponse<AuthSessionData>;
        if (json.success && json.data) {
          tokenStorage.setSession(json.data);
          return json.data.access_token;
        }
        tokenStorage.clear();
        return null;
      } catch {
        tokenStorage.clear();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean; retryOn401?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { skipAuth = false, retryOn401 = true, headers, ...fetchOptions } = options;

  const reqHeaders = new Headers(headers);
  reqHeaders.set("Accept", "application/json");
  if (fetchOptions.body && !reqHeaders.has("Content-Type")) {
    reqHeaders.set("Content-Type", "application/json");
  }

  if (!skipAuth) {
    const token = tokenStorage.getAccessToken();
    if (token) {
      reqHeaders.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers: reqHeaders,
  });

  if (res.status === 401 && !skipAuth && retryOn401) {
    const newToken = await tryRefreshAccessToken();
    if (newToken) {
      reqHeaders.set("Authorization", `Bearer ${newToken}`);
      const retryRes = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...fetchOptions,
        headers: reqHeaders,
      });
      const retryJson = (await retryRes.json()) as ApiResponse<T>;
      if (!retryRes.ok || !retryJson.success) {
        throw new ApiClientError(
          retryJson.message || "Permintaan gagal",
          retryRes.status,
          retryJson.errors,
        );
      }
      return retryJson;
    }
  }

  const json = (await res.json()) as ApiResponse<T>;
  if (!res.ok || !json.success) {
    throw new ApiClientError(json.message || "Permintaan gagal", res.status, json.errors);
  }
  return json;
}
