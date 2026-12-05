"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, RefreshCw, ShieldCheck } from "lucide-react";
import { usePlatform } from "@/contexts/platform-context";
import { controlPlazosOperableEnEntorno } from "@/lib/platform/claim-deadline-release-environment";
import {
  consultarPlazoReclamos,
  transicionarPlazoReclamos,
  type EstadoPlazoReclamos,
  type ModoPlazoReclamos,
} from "@/lib/platform/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageIntro } from "./ui";

const OPERABLE = controlPlazosOperableEnEntorno(
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  process.env.NEXT_PUBLIC_USE_EMULATORS === "1",
);
const REFERENCIA_VALIDA = /^[A-Za-z0-9_-]{1,120}$/;

function mensajeError(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (message.includes("PLATFORM_ACCESS_DENIED")) return "Tu operador no tiene la facultad vigente para esta acción.";
  if (message.includes("PLATFORM_CONTEXT_STALE")) return "La autorización del operador cambió. Actualiza la sesión.";
  if (message.includes("CONTROL_RELEASE_SOLO_STAGING")) return "El control de plazos solo puede consultarse y cambiarse en staging o Emulator.";
  if (message.includes("CONTROL_REVISION_CONFLICTO")) return "El control cambió en otra sesión. Actualiza el estado antes de continuar.";
  if (message.includes("CONTROL_TRANSICION_INVALIDA")) return "La secuencia no permite ese cambio. Revisa el modo vigente.";
  if (message.includes("CONTROL_PLAZO_INVALIDO")) return "El control o su actuación no coinciden. Se bloqueó el cambio para proteger el historial.";
  return "No fue posible completar la operación. Revisa el modo, la evidencia y actualiza el estado.";
}

function descripcionModo(modo: ModoPlazoReclamos) {
  if (modo === "COMPLETO") return "Los reclamos nuevos usan RECIBO_COMPLETO_V1. Los expedientes existentes conservan su versión.";
  if (modo === "INICIAL") return "Los reclamos nuevos usan RECIBO_INICIAL_V2, con seguimiento desde la recepción inicial. Los expedientes existentes conservan su versión.";
  return "Las nuevas recepciones quedan temporalmente rechazadas; las consultas siguen disponibles.";
}

export function ClaimDeadlineReleasePage() {
  const { tiene } = usePlatform();
  const [status, setStatus] = useState<EstadoPlazoReclamos | null>(null);
  const [evidenciaRef, setEvidenciaRef] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setStatus(await consultarPlazoReclamos());
    } catch (cause) {
      setStatus(null);
      setError(mensajeError(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (OPERABLE && tiene("LEGAL_RELEASE_GOBERNAR")) void refresh();
    else setLoading(false);
  }, [refresh, tiene]);

  if (!tiene("LEGAL_RELEASE_GOBERNAR")) return <p>Tu operador no tiene permiso para gobernar el modo de recepción de reclamos.</p>;

  async function cambiar(destino: ModoPlazoReclamos) {
    if (!status || !evidenciaRef.trim() || !REFERENCIA_VALIDA.test(evidenciaRef.trim()) || !confirmado) return;
    const paso = status.modo === "PAUSADO"
      ? `Cambiar el modo de PAUSADO a ${destino}`
      : `Confirmar PAUSADO desde ${status.modo}`;
    if (!window.confirm(`${paso}. Verifica que las dos Functions estén en las revisiones esperadas, con 100 % del tráfico y que transcurrió el timeout máximo para drenar las anteriores. ¿Continuar?`)) return;

    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await transicionarPlazoReclamos({
        commandId: crypto.randomUUID(),
        expectedRevision: status.revision,
        destino,
        evidenciaRef: evidenciaRef.trim(),
      });
      setMessage(`Transición registrada y auditada: ${result.modo}, revisión ${result.revision}.`);
      setConfirmado(false);
      setEvidenciaRef("");
      await refresh();
    } catch (cause) {
      setError(mensajeError(cause));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!status || status.modo === "PAUSADO") return;
    void cambiar("PAUSADO");
  }

  const referenciaValida = REFERENCIA_VALIDA.test(evidenciaRef.trim());

  return <div className="space-y-6">
    <PageIntro
      eyebrow="Control operativo"
      title="Modo de recepción de reclamos"
      description="Control global y auditado de la regla aplicada a reclamos nuevos. No modifica expedientes existentes ni activa la aceptación de documentos legales."
      action={OPERABLE ? <Button type="button" variant="outline" disabled={loading || busy} onClick={() => void refresh()}><RefreshCw className="mr-2 size-4" />Actualizar estado</Button> : undefined}
    />

    {!OPERABLE && <div role="note" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <strong>Control restringido a staging y pruebas locales.</strong> Esta pantalla no consulta ni modifica el control en este entorno.
    </div>}
    {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
    {message && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">{message}</p>}

    {OPERABLE && <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
      {loading ? <p className="text-sm text-muted-foreground">Consultando el control autenticado del servidor…</p> : status && <>
        <div className="flex items-start gap-3 rounded-xl border p-4">
          {status.modo === "PAUSADO" ? <AlertTriangle className="mt-0.5 size-5 text-amber-600" /> : <CheckCircle2 className="mt-0.5 size-5 text-emerald-600" />}
          <div>
            <p className="font-semibold">Modo actual: {status.modo}{status.revision === 0 ? " (predeterminado)" : ""}</p>
            <p className="mt-1 text-sm text-muted-foreground">Revisión {status.revision} · {status.controlConfigurado ? "control explícito" : "sin control persistido"}</p>
            <p className="mt-2 text-sm">{descripcionModo(status.modo)}</p>
          </div>
        </div>

        <div className="rounded-xl bg-muted/50 p-4 text-sm leading-6">
          <p className="font-semibold"><ShieldCheck className="mr-2 inline size-4" />Secuencia obligatoria</p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-muted-foreground">
            <li>Desplegar ambas Functions de recepción con el modo <code>PAUSADO</code>.</li>
            <li>Verificar 100 % de tráfico en revisiones nuevas y esperar el timeout máximo de las revisiones anteriores.</li>
            <li>Usar esta pantalla para dejar el control en <code>PAUSADO</code>.</li>
            <li>Desplegar ambas Functions con el modo de destino y mantener el control pausado.</li>
            <li>Verificar tráfico y drenaje; después cambiar el control al modo destino.</li>
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">El servidor impide saltarse la pausa y exige la revisión esperada. La referencia de evidencia queda auditada, pero su contenido no se verifica automáticamente.</p>
        </div>

        <form onSubmit={submit} className="space-y-4 rounded-xl border p-4">
          <Label className="grid gap-1">Referencia de evidencia del corte<Input value={evidenciaRef} onChange={event => setEvidenciaRef(event.target.value)} maxLength={120} autoComplete="off" placeholder="STAGING_REVISION_DRENAJE_20261205" /></Label>
          {evidenciaRef && !referenciaValida && <p className="text-xs text-red-700">Usa de 1 a 120 letras, números, guiones o guiones bajos.</p>}
          <label className="flex items-start gap-2 text-sm leading-5">
            <input type="checkbox" checked={confirmado} onChange={event => setConfirmado(event.target.checked)} className="mt-1" />
            Confirmo que verifiqué para ambas Functions la configuración de modo, el 100 % del tráfico y el timeout máximo de drenaje indicado para esta transición.
          </label>
          {status.modo === "PAUSADO" ? <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy || loading || !OPERABLE || !referenciaValida || !confirmado} onClick={() => void cambiar("INICIAL")}>Activar modo INICIAL</Button>
            <Button type="button" variant="outline" disabled={busy || loading || !OPERABLE || !referenciaValida || !confirmado} onClick={() => void cambiar("COMPLETO")}>Restaurar modo COMPLETO</Button>
          </div> : <Button type="submit" disabled={busy || loading || !OPERABLE || !referenciaValida || !confirmado}>
            {busy ? "Registrando…" : `Cambiar ${status.modo} a PAUSADO`}
          </Button>}
          <p className="text-xs text-muted-foreground">La facultad <code>LEGAL_RELEASE_GOBERNAR</code> se comprueba otra vez en el servidor. Esta pantalla no escribe directamente en Firestore.</p>
        </form>
      </>}
    </section>}
  </div>;
}
