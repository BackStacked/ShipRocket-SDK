import { test, describe, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { HttpClient } from "../src/http.js";
import { ShiprocketApiError } from "../src/errors.js";

describe("HttpClient", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function makeClient(getAuthHeader: (forceRefresh: boolean) => Promise<string | undefined> = async () => "Bearer token") {
    return new HttpClient({
      baseUrl: "https://example.test/v1",
      timeoutMs: 5000,
      userAgent: "test-agent",
      getAuthHeader,
    });
  }

  test("builds query strings, skipping null/undefined and expanding arrays", async () => {
    let capturedUrl = "";
    globalThis.fetch = (async (url: string) => {
      capturedUrl = url;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = makeClient();
    await client.get("/orders", { query: { page: 1, sort: undefined, tag: null, ids: [1, 2] } });

    assert.equal(capturedUrl, "https://example.test/v1/orders?page=1&ids=1&ids=2");
  });

  test("sends JSON body with Content-Type header for POST", async () => {
    let capturedBody: string | undefined;
    let capturedHeaders: Record<string, string> | undefined;
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      capturedBody = init?.body as string;
      capturedHeaders = init?.headers as Record<string, string>;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = makeClient();
    await client.post("/orders", { foo: "bar" });

    assert.equal(capturedBody, JSON.stringify({ foo: "bar" }));
    assert.equal(capturedHeaders?.["Content-Type"], "application/json");
  });

  test("retries once with forced token refresh on 401", async () => {
    let call = 0;
    const forcedFlags: boolean[] = [];
    globalThis.fetch = (async () => {
      call += 1;
      if (call === 1) {
        return new Response(JSON.stringify({ message: "unauthorized" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = makeClient(async (forceRefresh) => {
      forcedFlags.push(forceRefresh);
      return "Bearer token";
    });

    const result = await client.get<{ ok: boolean }>("/orders");

    assert.equal(call, 2);
    assert.deepEqual(forcedFlags, [false, true]);
    assert.equal(result.ok, true);
  });

  test("throws ShiprocketApiError on non-2xx response with parsed message", async () => {
    globalThis.fetch = (async () => {
      return new Response(JSON.stringify({ message: "Something went wrong", status_code: 422 }), {
        status: 422,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = makeClient();

    await assert.rejects(
      () => client.get("/orders"),
      (err: unknown) => {
        assert.ok(err instanceof ShiprocketApiError);
        assert.equal(err.message, "Something went wrong");
        assert.equal(err.status, 422);
        assert.equal(err.code, 422);
        return true;
      },
    );
  });

  test("sends FormData body via postForm without JSON Content-Type", async () => {
    let capturedHeaders: Record<string, string> | undefined;
    let capturedBody: unknown;
    globalThis.fetch = (async (_url: string, init?: RequestInit) => {
      capturedHeaders = init?.headers as Record<string, string>;
      capturedBody = init?.body;
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = makeClient();
    const form = new FormData();
    form.append("file", "content");
    await client.postForm("/orders/import", form);

    assert.equal(capturedHeaders?.["Content-Type"], undefined);
    assert.ok(capturedBody instanceof FormData);
  });
});
