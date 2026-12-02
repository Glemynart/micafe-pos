import { isIP } from "node:net";
import { HttpsError } from "firebase-functions/v2/https";
import type { Firestore } from "firebase-admin/firestore";
import { lookupPublicPrivacyIntake, submitPublicPrivacyIntake, type IntakeSecurity } from "../../functions/src/legal/public-privacy-intake";

const MAX_BODY_BYTES = 12 * 1024;

export type HttpRequest = {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  rawBody?: Buffer;
  body?: unknown;
  get?: (name: string) => string | undefined;
};
export type HttpResponse = {
  setHeader: (name: string, value: string) => unknown;
  status: (code: number) => HttpResponse;
  json: (body: unknown) => unknown;
};

export type PublicPrivacyHttpConfig = {
  db: Firestore | (() => Firestore);
  enabled: () => boolean;
  security: (request: HttpRequest) => IntakeSecurity;
};

function resolveDb(db: PublicPrivacyHttpConfig["db"]): Firestore {
  return typeof db === "function" ? db() : db;
}

function header(request: HttpRequest, name: string): string | undefined {
  const direct = request.get?.(name);
  if (direct !== undefined) return direct;
  const value = request.headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value;
}

function bodyBytes(request: HttpRequest): number {
  if (Buffer.isBuffer(request.rawBody)) return request.rawBody.length;
  try { return Buffer.byteLength(JSON.stringify(request.body ?? null), "utf8"); }
  catch { return MAX_BODY_BYTES + 1; }
}

function errorStatus(error: unknown): number {
  if (!(error instanceof HttpsError)) return 503;
  if (error.code === "invalid-argument") return 400;
  if (error.code === "resource-exhausted") return 429;
  if (error.code === "already-exists") return 409;
  if (error.code === "failed-precondition") return 503;
  return 503;
}

function resolveTrustedOrigin(request: HttpRequest, projectId: string | undefined): string | null {
  if (projectId?.startsWith("demo-") && process.env.FIRESTORE_EMULATOR_HOST) return "127.0.0.1";
  const proxyHops = Number(process.env.PUBLIC_PRIVACY_TRUSTED_PROXY_HOPS);
  if (!Number.isSafeInteger(proxyHops) || proxyHops < 1 || proxyHops > 8) return null;
  const chain = (header(request, "x-forwarded-for") ?? "").split(",").map(value => value.trim()).filter(Boolean);
  // The configured trusted proxy entries occupy the rightmost suffix of
  // X-Forwarded-For. The client address is immediately to their left. Any
  // caller-supplied prefix remains to the left of the real client and is not
  // selected. Cloud Functions documents the order as client, then proxies.
  const index = chain.length - proxyHops - 1;
  if (index < 0) return null;
  const candidate = chain[index];
  return candidate && isIP(candidate) ? candidate : null;
}

/** Public, body-only API. It never logs request data and fails closed without trusted ingress configuration. */
export function createPublicPrivacyHttpHandler(config: PublicPrivacyHttpConfig) {
  return async (request: HttpRequest, response: HttpResponse): Promise<void> => {
    response.setHeader("Cache-Control", "no-store, max-age=0");
    response.setHeader("Pragma", "no-cache");
    response.setHeader("Referrer-Policy", "no-referrer");
    response.setHeader("X-Content-Type-Options", "nosniff");
    if (!config.enabled()) {
      response.status(503).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
      return;
    }
    if (request.method !== "POST") {
      response.setHeader("Allow", "POST, OPTIONS");
      response.status(405).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
      return;
    }
    if (bodyBytes(request) > MAX_BODY_BYTES) {
      response.status(413).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
      return;
    }
    if (!/^application\/json(?:\s*;|$)/i.test(header(request, "content-type") ?? "")) {
      response.status(415).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
      return;
    }
    try {
      const envelope = request.body && typeof request.body === "object" && !Array.isArray(request.body)
        ? request.body as Record<string, unknown> : null;
      if (!envelope || Object.keys(envelope).some(key => !["action", "data"].includes(key))) {
        response.status(400).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
        return;
      }
      const security = config.security(request);
      if (envelope.action === "SUBMIT") {
        const result = await submitPublicPrivacyIntake(resolveDb(config.db), security, envelope.data);
        response.status(result.receipt ? 201 : 202).json(result);
        return;
      }
      if (envelope.action === "LOOKUP") {
        const result = await lookupPublicPrivacyIntake(resolveDb(config.db), security, envelope.data);
        response.status(200).json(result);
        return;
      }
      response.status(400).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
    } catch (error) {
      const status = errorStatus(error);
      if (status === 429) response.setHeader("Retry-After", "900");
      response.status(status).json({ error: "PRIVACIDAD_ENTRADA_NO_DISPONIBLE" });
    }
  };
}

export function resolvePublicPrivacySecurity(request: HttpRequest, hmacSecret: string): IntakeSecurity {
  const projectId = process.env.GCLOUD_PROJECT ?? process.env.GCP_PROJECT;
  return { hmacSecret, trustedOrigin: resolveTrustedOrigin(request, projectId) };
}
