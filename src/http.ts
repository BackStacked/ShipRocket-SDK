import { ShiprocketApiError } from "./errors.js";

export type QueryValue = string | number | boolean | undefined | null;
export type Query = Record<string, QueryValue | QueryValue[]>;

export interface RequestOptions {
  query?: object;
  body?: unknown;
  form?: FormData;
  headers?: Record<string, string>;
  /** Set to false for endpoints that don't require a bearer token (none currently do, but kept for completeness). */
  authenticated?: boolean;
}

export interface HttpClientConfig {
  baseUrl: string;
  timeoutMs: number;
  userAgent: string;
  getAuthHeader: (forceRefresh: boolean) => Promise<string | undefined>;
}

function buildQueryString(query?: object): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query as Record<string, QueryValue | QueryValue[]>)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const v of value) {
        if (v === undefined || v === null) continue;
        params.append(key, String(v));
      }
    } else {
      params.append(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

async function parseBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    const text = await res.text();
    if (!text) return undefined;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  const text = await res.text();
  return text || undefined;
}

export class HttpClient {
  constructor(private readonly config: HttpClientConfig) {}

  async request<T>(
    method: string,
    path: string,
    options: RequestOptions = {},
  ): Promise<T> {
    const authenticated = options.authenticated ?? true;
    const url = `${this.config.baseUrl}${path}${buildQueryString(options.query)}`;

    const doFetch = async (forceRefresh: boolean): Promise<Response> => {
      const headers: Record<string, string> = {
        Accept: "application/json",
        "User-Agent": this.config.userAgent,
        ...options.headers,
      };

      let body: string | FormData | undefined;
      if (options.form) {
        body = options.form;
      } else if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(options.body);
      }

      if (authenticated) {
        const authHeader = await this.config.getAuthHeader(forceRefresh);
        if (authHeader) headers.Authorization = authHeader;
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);
      try {
        return await fetch(url, { method, headers, body, signal: controller.signal });
      } finally {
        clearTimeout(timeout);
      }
    };

    let res = await doFetch(false);

    if (res.status === 401 && authenticated) {
      res = await doFetch(true);
    }

    const data = await parseBody(res);

    if (!res.ok) {
      const message =
        (typeof data === "object" && data !== null && "message" in data
          ? String((data as { message?: unknown }).message)
          : undefined) ?? `Shiprocket API request failed with status ${res.status}`;

      throw new ShiprocketApiError(message, {
        status: res.status,
        code: (data as { status_code?: number | string } | undefined)?.status_code,
        errors: (data as { errors?: unknown } | undefined)?.errors,
        data,
        url,
        method,
      });
    }

    return data as T;
  }

  get<T>(path: string, options?: Omit<RequestOptions, "body" | "form">): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  post<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("POST", path, { ...options, body });
  }

  patch<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  put<T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">): Promise<T> {
    return this.request<T>("PUT", path, { ...options, body });
  }

  postForm<T>(path: string, form: FormData, options?: Omit<RequestOptions, "form" | "body">): Promise<T> {
    return this.request<T>("POST", path, { ...options, form });
  }
}
