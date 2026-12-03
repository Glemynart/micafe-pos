import { httpsCallable } from "firebase/functions";
import { getFirebaseFunctions } from "@/lib/firebase";
import type { CATEGORIAS_DATOS_ANEXO_TENANT, FINALIDADES_ANEXO_TENANT, INSTRUCCIONES_SALIDA_ANEXO_TENANT, TITULARES_ANEXO_TENANT } from "@/lib/legal/tenant-annex-options";

export type DeclaracionAnexoTenant = {
  perfil: { nombreComercial: string; tipoPersona: "NATURAL" | "JURIDICA" };
  representante: { referenciaDesignacion: string; designadoEn: string };
  instrucciones: {
    referencia: string;
    titulares: Array<(typeof TITULARES_ANEXO_TENANT)[number]>;
    categoriasDatos: Array<(typeof CATEGORIAS_DATOS_ANEXO_TENANT)[number]>;
    finalidades: Array<(typeof FINALIDADES_ANEXO_TENANT)[number]>;
    instruccionSalida: (typeof INSTRUCCIONES_SALIDA_ANEXO_TENANT)[number];
  };
};

export type EstadoDeclaracionAnexoTenant = {
  disponible: boolean;
  empresaId: string;
  revision: number;
  estado: "NO_DECLARADA" | "PENDIENTE_VERIFICACION" | "VERIFICADO" | "REVOCADO";
  declaracion?: DeclaracionAnexoTenant | null;
  declaradaEn?: string | null;
  verificadaEn?: string | null;
  revisionAnexo?: number | null;
};

export type FichaAnexoPendiente = {
  empresaId: string;
  revision: number;
  revisionAnexo: number | null;
  estado: "PENDIENTE_VERIFICACION" | "VERIFICADO";
  declaradaPorUid: string;
  declaracion: DeclaracionAnexoTenant;
  nombreComercial: string;
  tipoPersona: string;
  declaradaEn: string | null;
};

export type VerificacionAnexoTenant = {
  requestId: string;
  empresaId: string;
  expectedRevision: number;
  referenciaIdentidad: string;
  fuenteIdentidad: "RUT" | "REGISTRO_PUBLICO" | "CERTIFICADO_CAMARA";
  nombreComercialVerificado: string;
  tipoPersonaVerificada: "NATURAL" | "JURIDICA";
  referenciaRepresentacion: string;
  fuenteRepresentacion: "RUT" | "CERTIFICADO_CAMARA" | "DESIGNACION_AUTORIZADA";
  fechaRepresentacionVerificada: string;
  subencargados: Array<{ id: string; producto: string; finalidad: string; paisIso2: string; instrumentoRef: string }>;
  versionRegistroSubencargados: number;
  conservacion: { version: number; sha256: string; respaldoRef: string };
  seguridad: { version: number; sha256: string; controlesRef: string };
  confirmaciones: { identidad: true; representacion: true; instrucciones: true; subencargados: true; conservacion: true; seguridad: true };
};

export async function consultarDeclaracionAnexoTenant(): Promise<EstadoDeclaracionAnexoTenant> {
  const callable = httpsCallable<Record<string, never>, EstadoDeclaracionAnexoTenant>(getFirebaseFunctions(), "consultarDeclaracionAnexoTenant");
  return (await callable({})).data;
}

export async function declararAnexoTenant(input: {
  requestId: string;
  expectedRevision: number;
  nombreComercial: string;
  tipoPersona: "NATURAL" | "JURIDICA";
  referenciaDesignacion: string;
  designadoEn: string;
  referenciaInstrucciones: string;
  titulares: string[];
  categoriasDatos: string[];
  finalidades: string[];
  instruccionSalida: string;
  confirmoInstrucciones: true;
}): Promise<{ empresaId: string; revision: number; revisionAnexo: number; estado: "PENDIENTE_VERIFICACION"; idempotente: boolean }> {
  const callable = httpsCallable<typeof input, { empresaId: string; revision: number; revisionAnexo: number; estado: "PENDIENTE_VERIFICACION"; idempotente: boolean }>(getFirebaseFunctions(), "declararAnexoTenantSaas");
  return (await callable(input)).data;
}

export async function listarDeclaracionesAnexoTenant(): Promise<FichaAnexoPendiente[]> {
  const callable = httpsCallable<Record<string, never>, FichaAnexoPendiente[]>(getFirebaseFunctions(), "listarDeclaracionesAnexoTenantSaas");
  return (await callable({})).data;
}

export async function verificarAnexoTenant(input: VerificacionAnexoTenant): Promise<{ empresaId: string; revisionDeclaracion: number; revisionAnexo: number; sha256Anexo: string; estado: "VERIFICADO"; idempotente: boolean }> {
  const callable = httpsCallable<VerificacionAnexoTenant, { empresaId: string; revisionDeclaracion: number; revisionAnexo: number; sha256Anexo: string; estado: "VERIFICADO"; idempotente: boolean }>(getFirebaseFunctions(), "verificarAnexoTenantSaas");
  return (await callable(input)).data;
}

export async function revocarVerificacionAnexoTenant(input: {
  requestId: string;
  empresaId: string;
  expectedRevision: number;
  motivoCodigo: "FUENTE_INVALIDA" | "INSTRUCCION_REEMPLAZADA" | "VERIFICACION_CORREGIDA";
}): Promise<{ empresaId: string; revisionAnexo: number; estado: "REVOCADO"; idempotente: boolean }> {
  const callable = httpsCallable<typeof input, { empresaId: string; revisionAnexo: number; estado: "REVOCADO"; idempotente: boolean }>(getFirebaseFunctions(), "revocarVerificacionAnexoTenantSaas");
  return (await callable(input)).data;
}
