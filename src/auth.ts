import { ShiprocketAuthError } from "./errors.js";

export interface LoginResponse {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  company_id: number;
  token: string;
  [key: string]: unknown;
}

export interface TokenManagerConfig {
  email?: string;
  password?: string;
  token?: string;
  authBaseUrl: string;
  timeoutMs: number;
  /** How long a freshly-issued token is cached before a re-login is attempted. Shiprocket tokens are valid ~10 days. */
  tokenTtlMs: number;
  userAgent: string;
}

/**
 * Caches the Shiprocket bearer token and transparently re-authenticates with
 * email/password when it expires or is rejected (401). If a static `token`
 * is supplied instead, it is used as-is and never refreshed automatically.
 */
export class TokenManager {
  private token?: string;
  private expiresAt = 0;
  private pendingLogin?: Promise<string>;

  constructor(private readonly config: TokenManagerConfig) {
    if (config.token) {
      this.token = config.token;
      this.expiresAt = Number.POSITIVE_INFINITY;
    }
  }

  async getToken(forceRefresh = false): Promise<string> {
    if (this.config.token) return this.config.token;

    if (!forceRefresh && this.token && Date.now() < this.expiresAt) {
      return this.token;
    }

    if (!this.pendingLogin) {
      this.pendingLogin = this.login().finally(() => {
        this.pendingLogin = undefined;
      });
    }
    return this.pendingLogin;
  }

  /** Clears the cached token, forcing the next request to re-authenticate. */
  clear(): void {
    if (this.config.token) return;
    this.token = undefined;
    this.expiresAt = 0;
  }

  private async login(): Promise<string> {
    const { email, password } = this.config;
    if (!email || !password) {
      throw new ShiprocketAuthError(
        "Shiprocket credentials are missing. Pass { email, password } or a pre-generated { token } to the Shiprocket client.",
        { status: 401 },
      );
    }

    const url = `${this.config.authBaseUrl}/auth/login`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "User-Agent": this.config.userAgent,
        },
        body: JSON.stringify({ email, password }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    const data = (await res.json().catch(() => undefined)) as LoginResponse | undefined;

    if (!res.ok || !data?.token) {
      throw new ShiprocketAuthError(
        (data as { message?: string } | undefined)?.message ?? "Shiprocket authentication failed",
        { status: res.status, data, url, method: "POST" },
      );
    }

    this.token = data.token;
    this.expiresAt = Date.now() + this.config.tokenTtlMs;
    return this.token;
  }
}
