import assert from "node:assert/strict";
import test from "node:test";
import { createPublicPrivacyHttpHandler, resolvePublicPrivacySecurity, type HttpRequest, type HttpResponse } from "./public-privacy-http";

function mockResponse() {
  const headers = new Map<string, string>();
  let statusCode = 0;
  let body: unknown;
  const response: HttpResponse = {
    setHeader(name, value) { headers.set(name.toLowerCase(), value); return response; },
    status(code) { statusCode = code; return response; },
    json(value) { body = value; return response; },
  };
  return { response, headers, get status() { return statusCode; }, get body() { return body; } };
}

function request(overrides: Partial<HttpRequest> = {}): HttpRequest {
  return { method: "POST", headers: { "content-type": "application/json" }, body: { action: "SUBMIT", data: {} }, ...overrides };
}

test("public privacy HTTP boundary rejects method, oversized body, content type, and missing trusted origin without leaking details", async () => {
  const handler = createPublicPrivacyHttpHandler({
    db: {} as never,
    enabled: () => true,
    security: () => ({ hmacSecret: "synthetic-secret-with-at-least-32-bytes", trustedOrigin: null }),
  });
  const wrongMethod = mockResponse();
  await handler(request({ method: "GET" }), wrongMethod.response);
  assert.equal(wrongMethod.status, 405);
  assert.equal(wrongMethod.headers.get("allow"), "POST, OPTIONS");

  const oversized = mockResponse();
  await handler(request({ rawBody: Buffer.alloc(12 * 1024 + 1) }), oversized.response);
  assert.equal(oversized.status, 413);

  const wrongContentType = mockResponse();
  await handler(request({ headers: { "content-type": "text/plain" } }), wrongContentType.response);
  assert.equal(wrongContentType.status, 415);

  const jsonp = mockResponse();
  await handler(request({ headers: { "content-type": "application/jsonp" } }), jsonp.response);
  assert.equal(jsonp.status, 415);

  const noOrigin = mockResponse();
  await handler(request(), noOrigin.response);
  assert.equal(noOrigin.status, 503);
  assert.deepEqual(noOrigin.body, { error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
  assert.equal(noOrigin.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(noOrigin.headers.get("referrer-policy"), "no-referrer");
});

test("public privacy HTTP intake is fail-closed unless explicitly enabled", async () => {
  let securityCalls = 0;
  const handler = createPublicPrivacyHttpHandler({
    db: {} as never,
    enabled: () => false,
    security: () => { securityCalls += 1; throw new Error("must not inspect request while disabled"); },
  });
  const disabled = mockResponse();

  await handler(request(), disabled.response);

  assert.equal(disabled.status, 503);
  assert.deepEqual(disabled.body, { error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
  assert.equal(disabled.headers.get("cache-control"), "no-store, max-age=0");
  assert.equal(securityCalls, 0);
});

test("trusted proxy hops select the client immediately before the trusted suffix, ignoring spoofed X-Forwarded-For prefixes", () => {
  const keys = ["GCLOUD_PROJECT", "GCP_PROJECT", "FIRESTORE_EMULATOR_HOST", "PUBLIC_PRIVACY_TRUSTED_PROXY_HOPS"] as const;
  const prior = new Map(keys.map(key => [key, process.env[key]]));
  try {
    process.env.GCLOUD_PROJECT = "micafe-pos-staging";
    delete process.env.GCP_PROJECT;
    delete process.env.FIRESTORE_EMULATOR_HOST;
    process.env.PUBLIC_PRIVACY_TRUSTED_PROXY_HOPS = "2";
    const chainRequest = (forwarded: string): HttpRequest => ({ headers: { "x-forwarded-for": forwarded } });
    const security = resolvePublicPrivacySecurity(chainRequest("203.0.113.77, 198.51.100.44, 10.0.0.1, 10.0.0.2"), "synthetic-hmac-secret-at-least-32-bytes");
    assert.equal(security.trustedOrigin, "198.51.100.44");
    const ordinaryChain = resolvePublicPrivacySecurity(chainRequest("198.51.100.44, 10.0.0.1, 10.0.0.2"), "synthetic-hmac-secret-at-least-32-bytes");
    assert.equal(ordinaryChain.trustedOrigin, "198.51.100.44");
    const shortChain = resolvePublicPrivacySecurity(chainRequest("198.51.100.44, 10.0.0.1"), "synthetic-hmac-secret-at-least-32-bytes");
    assert.equal(shortChain.trustedOrigin, null);
    const invalidAddress = resolvePublicPrivacySecurity(chainRequest("spoofed, not-an-ip"), "synthetic-hmac-secret-at-least-32-bytes");
    assert.equal(invalidAddress.trustedOrigin, null);
  } finally {
    for (const key of keys) {
      const value = prior.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
