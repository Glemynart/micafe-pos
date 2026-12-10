"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { usePlatform } from "@/contexts/platform-context";
import {
  consultarExigibilidadLegalTenantSaas,
  transicionarExigibilidadLegalTenantSaas,
  type EstadoExigibilidadLegalTenantSaas,
} from "@/lib/platform/client";
import { Button } from "@/components/ui/button";
import { PageIntro } from "./ui";

const TENANT_DIANA = "distribuidora-las-jimenez";
type Destino = "PREPARACION" | "PAUSADA" | "EXIGIBLE";

function textoError(error: unknown): string {
  const raw = error instanceof Error ? error.message : "";
  if (raw.includes("LEGAL_BUNDLE_NOT_PUBLISHED")) return "No se puede activar: el bundle contractual todavía no está publicado.";
  if (raw.includes("LEGAL_COMMERCIAL_TERM_NOT_CURRENT")) return "No se puede activar: el contrato o Trial no está vigente.";
  if (raw.includes("LEGAL_TENANT_ANNEX_NOT_READY")) return "No se puede activar: el Anexo estándar no está publicado o la ficha particular requerida no está verificada.";
  if (raw.includes("PLATFORM_ACCESS_DENIED")) return "Tu operador no tiene la facultad vigente para esta acción.";
  if (raw.includes("PLATFORM_CONTEXT_STALE")) return "La autorización del operador cambió. Actualiza la sesión.";
  if (raw.includes("LEGAL_RELEASE_REVISION_CONFLICT")) return "El control cambió en otra sesión. Actualiza el estado antes de continuar.";
  return "No fue posible completar la operación. Revisa la vigencia del release y actualiza.";
}

export function LegalReleaseControlPage() {
  const { tiene } = usePlatform();
  const [status, setStatus] = useState<EstadoExigibilidadLegalTenantSaas | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await consultarExigibilidadLegalTenantSaas();
      if (result.empresaId !== TENANT_DIANA) throw new Error("LEGAL_RELEASE_TENANT_OUT_OF_SCOPE");
      setStatus(result);
    } catch (cause) {
      setError(textoError(cause));
      setStatus(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  if (!tiene("LEGAL_RELEASE_GOBERNAR")) return <p>Tu operador no tiene facultad para gobernar exigibilidad legal.</p>;

  async function transition(destino: Destino) {
    if (!status) return;
    if (destino === "EXIGIBLE" && !window.confirm("El servidor solo activará el release si documentos, anexo y contrato están listos. ¿Solicitar la transición?")) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await transicionarExigibilidadLegalTenantSaas({
        ...envelopeForTransition(destino),
        empresaId: TENANT_DIANA,
        destino,
        expectedRevision: status.revision ?? 0,
      });
      setMessage("Transición registrada y auditada.");
      await refresh();
    } catch (cause) {
      setError(textoError(cause));
    } finally {
      setBusy(false);
    }
  }

  const canPrepare = status?.estado === "NO_APLICA" || status?.estado === "PAUSADA";
  const canPause = status?.estado === "EXIGIBLE" || status?.estado === "BLOQUEADA";
  const canActivate = status?.estado === "PREPARACION" || status?.estado === "PAUSADA";

  return <div className="space-y-6">
    <PageIntro eyebrow="Privacidad y contrato" title="Exigibilidad legal por negocio" description="Control auditado, limitado actualmente al tenant de Distribuidora Las Jiménez. El administrador acepta desde su propia sesión; Backoffice nunca acepta por el negocio." />
    <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tenant autorizado</p>
          <h2 className="mt-1 font-semibold">Distribuidora Las Jiménez</h2>
          <code className="text-xs text-muted-foreground">{TENANT_DIANA}</code>
        </div>
        <Button type="button" variant="outline" disabled={loading || busy} onClick={() => void refresh()}><RefreshCw className="mr-2 size-4" />Actualizar estado</Button>
      </div>
      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}
      {loading ? <p className="text-sm text-muted-foreground">Consultando control del servidor…</p> : status && <>
        <div className="flex items-start gap-3 rounded-xl border p-4">
          {status.estado === "EXIGIBLE" && status.aceptacionValida
            ? <CheckCircle2 className="mt-0.5 size-5 text-emerald-600" />
            : <AlertTriangle className="mt-0.5 size-5 text-amber-600" />}
          <div className="min-w-0">
            <p className="font-semibold">Estado: {status.estado}</p>
            <p className="mt-1 text-sm text-muted-foreground">Revisión {status.revision ?? "sin inicializar"} · Bundle {status.bundleId ?? "sin asignar"}</p>
            <p className="mt-2 text-sm">{status.estado === "NO_APLICA"
              ? "Este negocio aún no tiene un control de exigibilidad."
              : status.estado === "BLOQUEADA"
                ? "El release está incompleto o no coincide con el bundle, contrato o ficha actuales. Las operaciones protegidas quedan denegadas."
                : status.estado === "EXIGIBLE" && status.aceptacionValida
                  ? "El recibo canónico coincide con el release vigente."
                  : status.estado === "EXIGIBLE"
                    ? "La aceptación del administrador del negocio está pendiente."
                    : "El control no exige aceptación en este momento."}</p>
          </div>
        </div>
        <p className="rounded-lg bg-muted/50 p-3 text-xs leading-5 text-muted-foreground"><ShieldCheck className="mr-1 inline size-3.5" />La transición a EXIGIBLE se vuelve a validar en servidor: requiere bundle publicado, tenant activo, contrato vigente y Anexo estándar o ficha particular verificada, según el modo aplicable. Este control no extiende el Trial ni cambia precio o plan.</p>
        <div className="flex flex-wrap gap-2">
          {canPrepare && <Button type="button" variant="outline" disabled={busy} onClick={() => void transition("PREPARACION")}>{status.estado === "NO_APLICA" ? "Inicializar en preparación" : "Volver a preparación"}</Button>}
          {canActivate && <Button type="button" disabled={busy} onClick={() => void transition("EXIGIBLE")}>Hacer exigible</Button>}
          {canPause && <Button type="button" variant="outline" disabled={busy} onClick={() => void transition("PAUSADA")}>Pausar exigibilidad</Button>}
        </div>
      </>}
    </section>
  </div>;
}

function envelopeForTransition(destino: Destino) {
  const id = crypto.randomUUID();
  return {
    commandId: id,
    idempotencyKey: crypto.randomUUID(),
    correlationId: crypto.randomUUID(),
    causationId: null,
    motivoCodigo: `BACKOFFICE_LEGAL_RELEASE_${destino}`,
  };
}
