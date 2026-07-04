import { test, describe, afterEach } from "node:test";
import assert from "node:assert/strict";
import { Shiprocket } from "../src/client.js";

describe("Shiprocket client", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test("exposes all expected resources", () => {
    const client = new Shiprocket({ token: "static-token" });

    for (const resource of [
      "orders",
      "returns",
      "couriers",
      "shipments",
      "labels",
      "wrapper",
      "ndr",
      "tracking",
      "pickupLocations",
      "international",
      "account",
      "products",
      "listings",
      "channels",
      "inventory",
      "countries",
      "billing",
      "imports",
    ] as const) {
      assert.ok(client[resource], `expected client.${resource} to be defined`);
    }
  });

  test("login() forces a fresh token via the auth endpoint", async () => {
    let calls = 0;
    globalThis.fetch = (async () => {
      calls += 1;
      return new Response(JSON.stringify({ token: "new-token" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = new Shiprocket({ email: "a@b.com", password: "secret" });
    const token = await client.login();

    assert.equal(token, "new-token");
    assert.equal(calls, 1);
  });

  test("orders.list issues an authenticated GET request", async () => {
    let capturedUrl = "";
    let capturedAuth: string | undefined;
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      capturedUrl = url;
      capturedAuth = (init?.headers as Record<string, string>)?.Authorization;
      return new Response(JSON.stringify({ data: [] }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;

    const client = new Shiprocket({ token: "static-token" });
    await client.orders.list({ page: 2 });

    assert.equal(capturedUrl, "https://apiv2.shiprocket.in/v1/external/orders?page=2");
    assert.equal(capturedAuth, "Bearer static-token");
  });
});
