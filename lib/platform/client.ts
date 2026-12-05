'use client'

import { httpsCallable } from "firebase/functions";
import { getFirebaseFunctions } from "@/lib/firebase";
import type { EntradaBootstrapEmpresarial, ResultadoBootstrapEmpresarial } from "@/lib/bootstrap/contrato";
import type { ProyeccionEvidenciaAuditoria } from "@/lib/platform/audit-evidence-types";

export const FACULTADES_PLATAFORMA = [
  "OPERADORES_GOBERNAR",
  "COMERCIAL_GOBERNAR",
  "BOOTSTRAP_EMPRESARIAL_SOLICITAR",
  "LIFECYCLE_GOBERNAR",
  "CONSERVACION_GOBERNAR",
  "PLATAFORMA_CONSULTAR",
  "ACCESO_RESTABLECER",
  "RELEASE_COMPRAS_GOBERNAR",
  "EXPORTACION_CONTACTO_GOBERNAR",
  "PRIVACIDAD_RECLAMOS_TRAMITAR",
  "PRIVACIDAD_CONSULTAS_TRAMITAR",
  "PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR",
  "LEGAL_RELEASE_GOBERNAR",
  "LEGAL_TENANT_ANNEX_VERIFY",
  "DUSEMA_TENANT_CONSULTAR",
] as const;

export type FacultadPlataforma = (typeof FACULTADES_PLATAFORMA)[number];
export type RecursoPlataforma =
  | "empresas"
  | "planes"
  | "suscripciones"
  | "operadores"
  | "soporte"
  | "provisionamientos";

export interface ContextoPlataforma {
  uid: string;
  estado: "ACTIVO";
  facultades: FacultadPlataforma[];
  versionAutorizacion: number;
}

export type EstadoConsultaTenantDusema =
  | "NO_VINCULADO"
  | "ACTIVO"
  | "INACTIVO"
  | "NO_ENCONTRADO"
  | "ERROR_TEMPORAL";

export interface TenantDusemaMetadata {
  id: string;
  nombre: string;
  razonSocial: string | null;
  nit: string | null;
  activo: boolean;
  plan: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface ResultadoConsultaTenantDusema {
  estado: EstadoConsultaTenantDusema;
  tenant: TenantDusemaMetadata | null;
}

export function entradaConsultaTenantDusema(empresaPosId: string) {
  return { empresaPosId };
}

const functions = () => getFirebaseFunctions("us-central1");

async function invocar<T>(nombre: string, data: unknown = {}): Promise<T> {
  const result = await httpsCallable(functions(), nombre)(data);
  return result.data as T;
}

export const consultarContexto = () =>
  invocar<ContextoPlataforma>("consultarContextoPlataforma");

export type EntradaColaPrivacidad = {
  folio: string;
  tipo: "CONSULTA" | "RECLAMO";
  motivo: string;
  solicitante: { nombre: string; medioRespuesta: "EMAIL" | "TELEFONO"; contacto: string };
  titularNombre: string | null;
  negocioRelacionado: string | null;
  descripcion: string;
  estado: "RECIBIDA_PENDIENTE_VERIFICACION" | "SUBSANACION_SOLICITADA" | "PROMOVIDA";
  receivedAt: string | null;
  receivedDate: string;
  assignedToUid: string | null;
  caseId: string | null;
};

export function tramitarEntradaColaPrivacidad(data: Record<string, unknown>) {
  return invocar<{ items: EntradaColaPrivacidad[]; siguienteCursor: string | null } | EntradaColaPrivacidad | { folio: string; estado: string; caseId?: string | null; idempotente: boolean }>(
    "tramitarEntradaPublicaPrivacidadSaas", data,
  );
}

export interface ReclamoPrivacidad {
  casoId: string;
  clienteId: string;
  estado: "VERIFICADO" | "ABIERTO" | "RESUELTO";
  recibidoEnMillis: number;
  completoEnMillis: number;
  subsanacionRecibida: boolean;
  leyenda: string | null;
  motivo: string | null;
  motivosActivos: string[];
  vencimientoAnotacion: string;
  vencimientoRespuesta: string;
  vencimientoRespuestaOrientativo?: string;
  plazoRespuestaVersion?: "RECIBO_INICIAL_V2" | "RECIBO_COMPLETO_V1" | "RECIBO_INICIAL_LEGACY";
  respuestaDocumentada: boolean;
  respuestaRef?: string | null;
}

export interface ReclamoRecibido {
  casoId: string;
  empresaId: string;
  consecutivo: string;
  fechaRecepcion: string;
  estado: "RECIBIDO" | "DESISTIDO";
  vencimientoRequerimiento: string;
  vencimientoRespuestaOrientativo?: string;
  fechaRequerimiento: string | null;
  requerimientoRef: string | null;
  vencimientoSubsanacion: string | null;
  subsanacionRecibida: boolean;
  desistimientoVerificacionRef: string | null;
}

export const tramitarReclamo = (data: Record<string, string | boolean>) =>
  invocar<{ casoId: string; estado: ReclamoPrivacidad["estado"] | "RECIBIDO" | "DESISTIDO"; idempotente?: boolean }>("tramitarReclamoPrivacidadSaas", data);

export const consultarReclamo = (casoId: string) =>
  invocar<ReclamoPrivacidad | ReclamoRecibido>("tramitarReclamoPrivacidadSaas", { accion: "CONSULTAR", casoId });

export interface ConsultaPrivacidad {
  casoId: string;
  estado: "RECIBIDA" | "ABIERTA" | "RESPONDIDA";
  vencimientoRespuesta: string;
  respuestaDocumentada: boolean;
  respuestaRef: string | null;
}
export const tramitarConsultaPrivacidad = (data: Record<string, string | boolean>) =>
  invocar<{ casoId: string; estado: ConsultaPrivacidad["estado"] | "REASIGNADA" }>("tramitarConsultaPrivacidadSaas", data);
export const consultarConsultaPrivacidad = (casoId: string) =>
  invocar<ConsultaPrivacidad>("tramitarConsultaPrivacidadSaas", { accion: "CONSULTAR", casoId });

export type EstadoContactoExportacion = "SIN_DESIGNACION" | "PENDIENTE_CANAL" | "ACTIVO" | "REVOCADO";
export type ResumenContactoExportacion = {
  revision: number;
  estado: Exclude<EstadoContactoExportacion, "SIN_DESIGNACION">;
  contactId: string;
  channel: "EMAIL_VERIFICADO" | "WHATSAPP_VERIFICADO";
  maskedDestination: string;
  designationRef: string;
  designatedAt: string;
};
export const administrarContactoExportacion = (data: Record<string, string | boolean>) =>
  invocar<{
    estado: EstadoContactoExportacion | "PENDIENTE_CANAL";
    designacion?: ResumenContactoExportacion | null;
    revision?: number;
    challengeId?: string;
    expiresAt?: string;
    verified?: boolean;
    revoked?: boolean;
  }>("administrarContactoExportacionSaas", data);

export type EstadoExigibilidadLegalTenantSaas = {
  empresaId: string;
  estado: "NO_APLICA" | "PREPARACION" | "PAUSADA" | "EXIGIBLE" | "BLOQUEADA";
  revision: number | null;
  bundleId: string | null;
  aceptacionRequerida: boolean;
  aceptacionValida: boolean;
};

export const consultarExigibilidadLegalTenantSaas = () =>
  invocar<EstadoExigibilidadLegalTenantSaas>("consultarExigibilidadLegalTenantSaas");

export const transicionarExigibilidadLegalTenantSaas = (data: Record<string, unknown>) =>
  invocar<Record<string, unknown>>("transicionarExigibilidadLegalTenantSaas", data);

export type ModoPlazoReclamos = "COMPLETO" | "PAUSADO" | "INICIAL";
export type EstadoPlazoReclamos = {
  modo: ModoPlazoReclamos;
  revision: number;
  controlConfigurado: boolean;
};
export const consultarPlazoReclamos = () =>
  invocar<EstadoPlazoReclamos>("consultarPlazoReclamosSaas");
export const transicionarPlazoReclamos = (data: {
  commandId: string;
  expectedRevision: number;
  destino: ModoPlazoReclamos;
  evidenciaRef: string;
}) => invocar<{ modo: ModoPlazoReclamos; revision: number; idempotente: boolean }>(
  "transicionarPlazoReclamosSaas",
  data,
);

export const listarRecursos = (
  recurso: RecursoPlataforma,
  opciones: { limite?: number; estado?: string; empresaId?: string; cursor?: string } = {},
) => invocar<{ items: Record<string, any>[]; cursor: string | null }>(
  "listarRecursosPlataformaSaas",
  { recurso, ...opciones },
);

export type EstadoCredencialInicial = "SIN_PROVISIONAR" | "PENDIENTE_ACTIVACION" | "EXPIRADA" | "ACTIVA";
export type EstadoAccesoAdministradorInicial = "DISPONIBLE" | "ACTIVO" | "BLOQUEADO" | "CREDENCIAL_TEMPORAL_PENDIENTE" | "CREDENCIAL_EXPIRADA";
// Contrato reutilizado tal cual desde `lib/bootstrap/contrato.ts` — el mismo
// que valida `functions/src/bootstrap/service.ts` — para que un cambio de
// payload en el Bootstrap canónico lo detecte el compilador aquí, no un E2E.
export type { ResultadoBootstrapEmpresarial };
export type TipoAlertaOperador =
  | "BOOTSTRAP_RECUPERABLE"
  | "ADMINISTRADOR_PENDIENTE_ACTIVAR"
  | "CREDENCIAL_TEMPORAL_EXPIRADA"
  | "EMPRESA_SIN_SUSCRIPCION"
  | "TRIAL_PROXIMO_VENCER"
  | "ONBOARDING_DETENIDO"
  | "READINESS_OPERATIVO_INCOMPLETO"
  | "EMPRESA_SUSPENDIDA"
  | "INCONSISTENCIA_CANONICA";

export interface ResumenOperadorSaas {
  empresasTotal: number;
  alertas: Array<{
    tipo: TipoAlertaOperador;
    empresaId: string;
    empresaNombre: string;
    severidad: "CRITICA" | "ADVERTENCIA";
  }>;
  fuentesDegradadas: Array<{ empresaId: string; fuente: "DETALLE_EMPRESA" | "ONBOARDING" }>;
}

export const obtenerResumenOperador = () =>
  invocar<ResumenOperadorSaas>("obtenerResumenOperadorSaas");

export const obtenerDetalleEmpresa = (empresaId: string) =>
  invocar<{
    empresa: Record<string, any>;
    suscripcion: Record<string, any> | null;
    versionPlan: { planId: string; planVersion: number; codigo: string | null; estado: string | null } | null;
    diagnosticoConfiguracion: {
      disponible: boolean;
      readiness: {
        operativa: { lista: boolean; causas: readonly string[] };
        fiscal: { lista: boolean; causas: readonly string[] };
      } | null;
      modulosHabilitados: string[];
    };
    provisionamiento: Record<string, any> | null;
    adminInicial: { rol: string | null; estado: string | null; activo: boolean | null } | null;
    credencialInicial: {
      estado: EstadoCredencialInicial;
      incorporacionId: string | null;
      puedeReemitir: boolean;
      restablecimientoPendiente: boolean;
      puedeReemitirRestablecimiento: boolean;
    };
    estadoAccesoInicial: EstadoAccesoAdministradorInicial;
  }>(
    "obtenerDetalleEmpresaPlataformaSaas",
    { empresaId },
  );

export const consultarTenantDusema = (empresaPosId: string) =>
  invocar<ResultadoConsultaTenantDusema>(
    "consultarTenantDusemaSaas",
    entradaConsultaTenantDusema(empresaPosId),
  );

// Campos de negocio del contrato canónico (`EntradaBootstrapEmpresarial`) más
// el envelope de plataforma que ya produce `envelope()` — sin redeclarar
// ninguno de los dos. El envelope de dominio exige `causationId: string`,
// pero `envelope()` emite `causationId: null` para un comando raíz (lo
// normaliza `solicitarBootstrapEmpresarial` en el backend, ver
// functions/src/platform/operations.ts), así que se compone en vez de
// intersectar con el contrato de dominio completo.
export type SolicitudBootstrap = ReturnType<typeof envelope>
  & Omit<EntradaBootstrapEmpresarial, "commandId" | "idempotencyKey" | "correlationId" | "causationId">;

export const solicitarBootstrap = (entrada: SolicitudBootstrap) =>
  invocar<ResultadoBootstrapEmpresarial>(
    "solicitarBootstrapEmpresarialSaas",
    entrada,
  );

/** ADR-SAAS-013 §4 — primera emisión o reemisión (§4.4) de la credencial operativa inicial del admin de un tenant ya existente. */
export const provisionarCredencialInicial = (empresaId: string) =>
  invocar<{ estado: "EMITIDA" | "REEMITIDA" | "YA_EXISTENTE"; codigo: string; pinTemporal: string | null }>(
    "provisionarCredencialInicialTenantSaas",
    { ...envelope("BACKOFFICE_PROVISIONAR_CREDENCIAL_INICIAL"), empresaId },
  );

/** ADR-SAAS-013 §4.4.1 — rotación explícita de una temporal vigente sin reexponer su PIN. */
export const reemitirCredencialInicialTemporal = (empresaId: string, incorporacionId: string) =>
  invocar<{ estado: "REEMITIDA" | "YA_EXISTENTE"; codigo: string; pinTemporal: string | null }>(
    "reemitirCredencialInicialTemporalSaas",
    {
      ...envelope("REEMISION_ADMINISTRATIVA_PIN_NO_ENTREGADO"),
      empresaId,
      incorporacionId,
    },
  );

export const desbloquearAdministradorInicial = (empresaId: string) =>
  invocar<{ empresaId: string; estado: "DESBLOQUEADA"; idempotente: boolean }>(
    "desbloquearAdministradorInicialTenantSaas",
    { ...envelope("BACKOFFICE_DESBLOQUEAR_ADMINISTRADOR_INICIAL"), empresaId },
  );

/** ADR-SAAS-017 — recuperación de administrador por operador SaaS con evidencia fuera de banda. */
export const restablecerCredencialAdministrador = (
  empresaId: string,
  evidenciaVerificacion: { metodo: "CONFIRMACION_PROPIETARIO" | "TICKET_SOPORTE" | "VERIFICACION_PRESENCIAL"; referencia: string },
) => invocar<{ restablecimientoId: string; empresaId: string; uid: string; estado: "PENDIENTE_ACTIVACION"; codigo: string; pinTemporal: string; idempotente: boolean }>(
  "restablecerCredencialAdministradorTenantSaas",
  { ...envelope("SAAS_RESTABLECER_CREDENCIAL_ADMINISTRADOR"), empresaId, evidenciaVerificacion },
);

export const reemitirRestablecimientoCredencialAdministrador = (
  empresaId: string,
  evidenciaVerificacion: { metodo: "CONFIRMACION_PROPIETARIO" | "TICKET_SOPORTE" | "VERIFICACION_PRESENCIAL"; referencia: string },
) => invocar<{ restablecimientoId: string; empresaId: string; uid: string; estado: "PENDIENTE_ACTIVACION"; codigo: string; pinTemporal: string; idempotente: boolean }>(
  "reemitirRestablecimientoCredencialAdministradorTenantSaas",
  { ...envelope("SAAS_REEMITIR_RESTABLECIMIENTO_CREDENCIAL_ADMINISTRADOR"), empresaId, evidenciaVerificacion },
 );

export type ResultadoProvisionarCuentaOperativa = {
  estado: "CREADA";
  cuentaId: string;
  empresaId: string;
  claveOperativa: string;
  obligacionId: string;
  idempotente: boolean;
};

/** ADR-SAAS-055: comando canónico de plataforma para una cuenta tenant-aware no reservada. */
export const provisionarCuentaOperativa = (
  empresaId: string,
  entrada: { claveOperativa: string; nombre: string },
) => invocar<ResultadoProvisionarCuentaOperativa>(
  "provisionarCuentaOperativaTenantSaas",
  {
    ...envelope("BACKOFFICE_PROVISIONAR_CUENTA_OPERATIVA"),
    empresaId,
    claveOperativa: entrada.claveOperativa,
    nombre: entrada.nombre,
    tipo: "banco",
  },
);

export const comandoOperador = (
  accion: "incorporar" | "facultades" | "suspender" | "reactivar" | "revocar",
  entrada: Record<string, unknown>,
) => {
  const nombres = {
    incorporar: "incorporarOperadorSaas",
    facultades: "cambiarFacultadesOperadorSaas",
    suspender: "suspenderOperadorSaas",
    reactivar: "reactivarOperadorSaas",
    revocar: "revocarOperadorSaas",
  };
  return invocar<Record<string, unknown>>(nombres[accion], entrada);
};

export const comandoComercial = (tipo: string, entrada: Record<string, unknown>) =>
  invocar<Record<string, unknown>>("ejecutarComandoComercialSaas", { tipo, entrada });

export type OfertaComercialTenantAdmin = {
  schemaVersion: 1 | 2;
  ofertaId: string;
  empresaIdObjetivo: string;
  planIdBase: string;
  planVersionBase: number;
  periodicidad: "ANUAL";
  precioAcordado: { importe: number; moneda: string };
  estado: "BORRADOR" | "APROBADA" | "CONSUMIDA" | "REVOCADA" | "EXPIRADA";
  iniciaEn: string;
  expiraEn: string | null;
  motivoCodigo: string;
  referenciaAprobacion: string;
  trialDias?: number;
  referenciaAceptacionCliente?: string;
  trialInicio?: string;
  trialFin?: string;
  revision: number;
};

export type ResultadoConsultaOfertaComercialTenant = {
  autorizacion: {
    schemaVersion: 2;
    ofertaId: string;
    empresaIdObjetivo: string;
    nombreEmpresaObjetivo: string;
    planIdBase: string;
    planVersionBase: number;
    periodicidad: "ANUAL";
    precioAcordado: { importe: number; moneda: string };
    motivoCodigo: string;
    referenciaAprobacion: string;
    trialDias: 15;
    referenciaAceptacionCliente: string;
  };
  oferta: OfertaComercialTenantAdmin | null;
  controlRevision: number;
  ofertaActivaId: string | null;
};

export const consultarOfertaComercialTenant = (codigoAprobacion: string) =>
  invocar<ResultadoConsultaOfertaComercialTenant>("consultarOfertaComercialTenantSaas", { codigoAprobacion });

export const solicitarSoporte = (entrada: Record<string, unknown>) =>
  invocar<Record<string, unknown>>("solicitarSoporteSaas", entrada);

export const transicionarSoporte = (destino: string, entrada: Record<string, unknown>) =>
  invocar<Record<string, unknown>>("transicionarSoporteSaas", { destino, entrada });

export const listarSoporteTenant = () =>
  invocar<{ items: Record<string, any>[] }>("listarSoporteTenantSaas");

export const consultarAuditoria = (filtro: Record<string, unknown>, cursor?: string) =>
  invocar<{ items: ProyeccionEvidenciaAuditoria[]; cursor: string | null }>(
    "consultarAuditoriaPlataformaSaas",
    { filtro, limite: 50, ...(cursor ? { cursor } : {}) },
  );

export function envelope(motivoCodigo: string) {
  const id = crypto.randomUUID();
  return {
    commandId: id,
    idempotencyKey: crypto.randomUUID(),
    correlationId: crypto.randomUUID(),
    causationId: null,
    motivoCodigo,
  };
}

export function mensajeError(error: unknown): string {
  const raw = error instanceof Error ? error.message : "No fue posible completar la operación.";
  if (raw.includes("PLATFORM_CONTEXT_STALE")) return "La autorización cambió. Actualiza tu sesión e intenta de nuevo.";
  if (raw.includes("PLATFORM_ACCESS_DENIED")) return "No tienes autorización para esta operación.";
  if (raw.includes("EVIDENCIA_FUERA_DE_BANDA_INVALIDA")) return "La referencia debe tener entre 4 y 160 caracteres.";
  if (raw.includes("CONFLICTO_REVISION")) return "El registro cambió. Recarga antes de reintentar.";
  return raw.replace(/^FirebaseError:\s*/i, "");
}
