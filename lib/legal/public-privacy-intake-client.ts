export type PublicPrivacyAction = "CONSULTA" | "RECLAMO";
export type PublicPrivacyReason = "ACCESO" | "CORRECCION" | "ACTUALIZACION" | "SUPRESION" | "TRATAMIENTO" | "OTRO";

export type PublicPrivacyReceipt = {
  folio: string;
  receivedAt: string | null;
  receivedDate: string;
  estado: string;
  siguientePaso: string;
  accessSecret: string;
};

export type PublicPrivacyStatus = Omit<PublicPrivacyReceipt, "accessSecret"> & { encontrado: true };

type ApiEnvelope<T> = { action: "SUBMIT" | "LOOKUP"; data: T };

function endpoint(): string {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  const region = process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION || "us-central1";
  if (!projectId || !/^[a-z0-9-]{3,80}$/.test(projectId) || !/^[a-z0-9-]+$/.test(region)) {
    throw new Error("PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
  }
  if (process.env.NEXT_PUBLIC_USE_EMULATORS === "1") {
    const port = Number(process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_EMULATOR_PORT || "5001");
    if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
    return "http://127.0.0.1:" + port + "/" + projectId + "/" + region + "/gestionarEntradaPublicaPrivacidad";
  }
  return "https://" + region + "-" + projectId + ".cloudfunctions.net/gestionarEntradaPublicaPrivacidad";
}

async function request<T>(body: ApiEnvelope<unknown>): Promise<T> {
  let response: Response;
  try {
    response = await fetch(endpoint(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    throw new Error("PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
  }
  if (!response.ok) throw new Error("PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
  return response.json() as Promise<T>;
}

export function nuevoSecretoAcceso(): string {
  const bytes = new Uint8Array(32);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export function nuevaClaveEnvio(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

export function enviarEntradaPublicaPrivacidad(input: {
  submissionKey: string;
  accessSecret: string;
  solicitante: { nombre: string; medioRespuesta: "EMAIL" | "TELEFONO"; contacto: string };
  titularNombre?: string;
  negocioRelacionado?: string;
  tipo: PublicPrivacyAction;
  motivo: PublicPrivacyReason;
  descripcion: string;
  honeypot: string;
}) {
  return request<{ accepted: true; receipt: PublicPrivacyReceipt | null }>({ action: "SUBMIT", data: input });
}

export function consultarEstadoEntradaPublicaPrivacidad(input: { folio: string; accessSecret: string }) {
  return request<{ encontrado: false } | PublicPrivacyStatus>({ action: "LOOKUP", data: input });
}
