import { test, describe, afterEach } from "node:test";
import assert from "node:assert/strict";
import { TokenManager } from "../src/auth.js";
import { ShiprocketAuthError } from "../src/errors.js";

describe("TokenManager", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function baseConfig() {
    return {
      authBaseUrl: "https://example.test/v1",
      timeoutMs: 5000,
      tokenTtlMs: 1000 * 60 * 60,
      userAgent: "test-agent",
    };
  }

  test("returns static token as-is without ever calling fetch", async () => {
    globalThis.fetch = (async () => {
      throw new Error("fetch should not be called when a static token is provided");
    }) as typeof fetch;

    const manager = new TokenManager({ ...baseConfig(), token: "static-token" });
    const token = await manager.getToken();

    assert.equal(token, "static-token");
  });

  test("logs in with email/password and caches the token", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return new Response(JSON.stringify({ id: 1, first_name: "A", last_name: "B", email: "a@b.com", company_id: 1, token: "fresh-token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const manager = new TokenManager({ ...baseConfig(), email: "a@b.com", password: "secret" });

    const token1 = await manager.getToken();
    const token2 = await manager.getToken();

    assert.equal(token1, "fresh-token");
    assert.equal(token2, "fresh-token");
    assert.equal(calls, 1, "should only log in once while token is cached");
  });

  test("dedupes concurrent logins into a single request (single-flight)", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 10));
      return new Response(JSON.stringify({ token: "fresh-token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const manager = new TokenManager({ ...baseConfig(), email: "a@b.com", password: "secret" });

    const [token1, token2] = await Promise.all([manager.getToken(), manager.getToken()]);

    assert.equal(token1, "fresh-token");
    assert.equal(token2, "fresh-token");
    assert.equal(calls, 1);
  });

  test("throws ShiprocketAuthError when credentials are missing", async () => {
    const manager = new TokenManager(baseConfig());

    await assert.rejects(
      () => manager.getToken(),
      (err: unknown) => {
        assert.ok(err instanceof ShiprocketAuthError);
        return true;
      },
    );
  });

  test("forceRefresh bypasses the cache and re-authenticates", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return new Response(JSON.stringify({ token: `token-${calls}` }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const manager = new TokenManager({ ...baseConfig(), email: "a@b.com", password: "secret" });

    const token1 = await manager.getToken();
    const token2 = await manager.getToken(true);

    assert.equal(token1, "token-1");
    assert.equal(token2, "token-2");
    assert.equal(calls, 2);
  });
});
