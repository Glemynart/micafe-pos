"use client";

import { useCallback, useEffect, useState } from "react";
import { usePlatform } from "@/contexts/platform-context";
import {
  listarDeclaracionesAnexoTenant,
  revocarVerificacionAnexoTenant,
  verificarAnexoTenant,
  type FichaAnexoPendiente,
} from "@/lib/legal/tenant-annex-service";

type Provider = { id: string; producto: string; finalidad: string; paisIso2: string; instrumentoRef: string };
type RowState = {
  referenciaIdentidad: string;
  fuenteIdentidad: "RUT" | "REGISTRO_PUBLICO" | "CERTIFICADO_CAMARA";
  nombreComercialVerificado: string;
  tipoPersonaVerificada: "NATURAL" | "JURIDICA";
  referenciaRepresentacion: string;
  fuenteRepresentacion: "RUT" | "CERTIFICADO_CAMARA" | "DESIGNACION_AUTORIZADA";
  fechaRepresentacionVerificada: string;
  versionRegistroSubencargados: string;
  subencargados: Provider[];
  conservacionVersion: string;
  conservacionSha: string;
  respaldoRef: string;
  seguridadVersion: string;
  seguridadSha: string;
  controlesRef: string;
  confirmations: Record<string, boolean>;
  motivoCodigo: "FUENTE_INVALIDA" | "INSTRUCCION_REEMPLAZADA" | "VERIFICACION_CORREGIDA";
  confirmRevocation: boolean;
};

const EMPTY_PROVIDER: Provider = { id: "", producto: "", finalidad: "", paisIso2: "", instrumentoRef: "" };
const DEFAULT_ROW: RowState = {
  referenciaIdentidad: "", fuenteIdentidad: "RUT", nombreComercialVerificado: "", tipoPersonaVerificada: "NATURAL",
  referenciaRepresentacion: "", fuenteRepresentacion: "RUT", fechaRepresentacionVerificada: "",
  versionRegistroSubencargados: "", subencargados: [{ ...EMPTY_PROVIDER }], conservacionVersion: "", conservacionSha: "", respaldoRef: "",
  seguridadVersion: "", seguridadSha: "", controlesRef: "",
  confirmations: { identidad: false, representacion: false, instrucciones: false, subencargados: false, conservacion: false, seguridad: false },
  motivoCodigo: "FUENTE_INVALIDA", confirmRevocation: false,
};

const CONFIRMATIONS = [
  ["identidad", "Verifiqué identidad contra la fuente indicada."],
  ["representacion", "Verifiqué la representación y fecha de designación."],
  ["instrucciones", "Constaté que las instrucciones corresponden a la declaración del negocio."],
  ["subencargados", "Verifiqué el registro de subencargados y países para el servicio aplicable."],
  ["conservacion", "Verifiqué conservación, respaldos y sus referencias."],
  ["seguridad", "Verifiqué los controles de seguridad y su referencia."],
] as const;

function statusLabel(value: string) {
  return value === "PENDIENTE_VERIFICACION" ? "Pendiente de verificación" : value === "VERIFICADO" ? "Verificada" : value;
}

export function TenantAnnexReviewPage() {
  const { contexto, tiene } = usePlatform();
  const [items, setItems] = useState<FichaAnexoPendiente[]>([]);
  const [formByCompany, setFormByCompany] = useState<Record<string, RowState>>({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await listarDeclaracionesAnexoTenant());
    } catch {
      setError("No se pudieron cargar las fichas. Verifica la facultad del operador y actualiza.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { if (contexto?.estado === "ACTIVO" && tiene("LEGAL_TENANT_ANNEX_VERIFY")) void cargar(); }, [cargar, contexto?.estado, tiene]);

  const row = (companyId: string) => formByCompany[companyId] ?? DEFAULT_ROW;
  const update = (companyId: string, patch: Partial<RowState>) => setFormByCompany(current => ({
    ...current, [companyId]: { ...(current[companyId] ?? DEFAULT_ROW), ...patch },
  }));

  const verificar = async (item: FichaAnexoPendiente) => {
    const form = row(item.empresaId);
    setBusy(item.empresaId); setError(null); setNotice(null);
    try {
      const result = await verificarAnexoTenant({
        requestId: crypto.randomUUID(), empresaId: item.empresaId, expectedRevision: item.revision,
        referenciaIdentidad: form.referenciaIdentidad, fuenteIdentidad: form.fuenteIdentidad,
        nombreComercialVerificado: form.nombreComercialVerificado, tipoPersonaVerificada: form.tipoPersonaVerificada,
        referenciaRepresentacion: form.referenciaRepresentacion, fuenteRepresentacion: form.fuenteRepresentacion,
        fechaRepresentacionVerificada: new Date(form.fechaRepresentacionVerificada).toISOString(),
        subencargados: form.subencargados,
        versionRegistroSubencargados: Number(form.versionRegistroSubencargados),
        conservacion: { version: Number(form.conservacionVersion), sha256: form.conservacionSha, respaldoRef: form.respaldoRef },
        seguridad: { version: Number(form.seguridadVersion), sha256: form.seguridadSha, controlesRef: form.controlesRef },
        confirmaciones: {
          identidad: true, representacion: true, instrucciones: true,
          subencargados: true, conservacion: true, seguridad: true,
        },
      });
      setNotice(`Ficha verificada · revisión ${result.revisionAnexo} · huella ${result.sha256Anexo}`);
      await cargar();
    } catch {
      setError("No se pudo verificar la ficha. Revisa las referencias, la facultad, el contrato vigente y que el control legal esté disponible.");
    } finally { setBusy(null); }
  };

  const revocar = async (item: FichaAnexoPendiente) => {
    const form = row(item.empresaId);
    if (!form.confirmRevocation || !item.revisionAnexo) return;
    setBusy(item.empresaId); setError(null); setNotice(null);
    try {
      const result = await revocarVerificacionAnexoTenant({
        requestId: crypto.randomUUID(), empresaId: item.empresaId,
        expectedRevision: item.revisionAnexo, motivoCodigo: form.motivoCodigo,
      });
      setNotice(`Verificación revocada · revisión ${result.revisionAnexo}. La declaración anterior permanece en el historial.`);
      await cargar();
    } catch {
      setError("No se pudo revocar la ficha. Comprueba su versión actual y el control de exigibilidad antes de reintentar.");
    } finally { setBusy(null); }
  };

  if (!tiene("LEGAL_TENANT_ANNEX_VERIFY")) return <p className="rounded-xl border p-5 text-sm">Tu operador no tiene la facultad específica para verificar anexos de tratamiento.</p>;

  const inputClass = "min-h-10 w-full rounded-lg border bg-background px-3 text-sm";
  const field = (label: string, value: string, onChange: (value: string) => void, placeholder = "", type = "text") => <label className="space-y-1 text-xs font-medium">{label}<input type={type} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} className={inputClass} /></label>;

  return <section className="mx-auto max-w-5xl space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Privacidad</p><h1 className="mt-1 text-2xl font-bold">Verificación de anexos por tenant</h1><p className="mt-2 text-sm text-muted-foreground">Revisa las fuentes fuera del POS y registra solo referencias opacas. No adjuntes ni copies RUT, cédulas o soportes aquí.</p></header>
    {error && <p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900">{error}</p>}
    {notice && <p role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 break-all">{notice}</p>}
    <button type="button" onClick={() => void cargar()} disabled={loading || busy !== null} className="min-h-10 rounded-lg border px-4 text-sm font-semibold">{loading ? "Actualizando…" : "Actualizar fichas"}</button>
    {loading ? <p className="py-8 text-sm text-muted-foreground">Consultando…</p> : items.length === 0 ? <p className="rounded-xl border p-5 text-sm text-muted-foreground">No hay fichas pendientes ni verificadas.</p> : <div className="space-y-5">
      {items.map(item => <article key={item.empresaId} className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
        <header className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-lg font-semibold">{item.nombreComercial || item.empresaId}</h2><p className="mt-1 text-sm text-muted-foreground">{item.tipoPersona} · estado {statusLabel(item.estado)} · declaración v{item.revision}</p><p className="text-xs text-muted-foreground">Recibida: {item.declaradaEn ? new Date(item.declaradaEn).toLocaleString("es-CO") : "sin fecha"}</p></div><span className="rounded-full border px-3 py-1 text-xs">{item.empresaId}</span></header>
        <div className="rounded-xl bg-muted/30 p-4 text-sm"><h3 className="font-semibold">Declaración del negocio</h3><p className="mt-2"><strong>Representación:</strong> {item.declaracion.representante.referenciaDesignacion} · {item.declaracion.representante.designadoEn}</p><p className="mt-2"><strong>Instrucción:</strong> {item.declaracion.instrucciones.referencia}</p><p className="mt-2"><strong>Titulares:</strong> {item.declaracion.instrucciones.titulares.join(", ")}</p><p className="mt-2"><strong>Categorías:</strong> {item.declaracion.instrucciones.categoriasDatos.join(", ")}</p><p className="mt-2"><strong>Finalidades:</strong> {item.declaracion.instrucciones.finalidades.join(", ")}</p><p className="mt-2"><strong>Salida:</strong> {item.declaracion.instrucciones.instruccionSalida}</p></div>
        {item.estado === "PENDIENTE_VERIFICACION" ? <div className="space-y-4">
          <h3 className="font-semibold">Evidencia de verificación</h3>
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Usa referencias opacas de documentos revisados fuera del sistema. Se rechazan identificadores largos y no se guardan imágenes ni datos de identidad.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {field("Referencia de identidad", row(item.empresaId).referenciaIdentidad, value => update(item.empresaId, { referenciaIdentidad: value }), "REF-IDENTIDAD-...")}
            <label className="space-y-1 text-xs font-medium">Fuente de identidad<select value={row(item.empresaId).fuenteIdentidad} onChange={e => update(item.empresaId, { fuenteIdentidad: e.target.value as RowState["fuenteIdentidad"] })} className={inputClass}><option value="RUT">RUT revisado fuera del POS</option><option value="REGISTRO_PUBLICO">Registro público</option><option value="CERTIFICADO_CAMARA">Certificado de cámara</option></select></label>
            {field("Nombre comercial confirmado en la fuente", row(item.empresaId).nombreComercialVerificado, value => update(item.empresaId, { nombreComercialVerificado: value }), item.nombreComercial)}
            <label className="space-y-1 text-xs font-medium">Tipo de persona confirmado<select value={row(item.empresaId).tipoPersonaVerificada} onChange={e => update(item.empresaId, { tipoPersonaVerificada: e.target.value as RowState["tipoPersonaVerificada"] })} className={inputClass}><option value="NATURAL">Persona natural</option><option value="JURIDICA">Persona jurídica</option></select></label>
            {field("Referencia de representación", row(item.empresaId).referenciaRepresentacion, value => update(item.empresaId, { referenciaRepresentacion: value }), "REF-REPRESENTACION-...")}
            <label className="space-y-1 text-xs font-medium">Fuente de representación<select value={row(item.empresaId).fuenteRepresentacion} onChange={e => update(item.empresaId, { fuenteRepresentacion: e.target.value as RowState["fuenteRepresentacion"] })} className={inputClass}><option value="RUT">RUT revisado fuera del POS</option><option value="CERTIFICADO_CAMARA">Certificado de cámara</option><option value="DESIGNACION_AUTORIZADA">Designación autorizada</option></select></label>
            {field("Fecha de designación confirmada", row(item.empresaId).fechaRepresentacionVerificada, value => update(item.empresaId, { fechaRepresentacionVerificada: value }), "", "datetime-local")}
            {field("Versión del registro de subencargados", row(item.empresaId).versionRegistroSubencargados, value => update(item.empresaId, { versionRegistroSubencargados: value }), "1", "number")}
            {field("Versión de conservación y respaldos", row(item.empresaId).conservacionVersion, value => update(item.empresaId, { conservacionVersion: value }), "1", "number")}
            {field("SHA-256 de conservación", row(item.empresaId).conservacionSha, value => update(item.empresaId, { conservacionSha: value }), "64 caracteres hexadecimales")}
            {field("Referencia de respaldo/retención", row(item.empresaId).respaldoRef, value => update(item.empresaId, { respaldoRef: value }), "REF-RETENCION-...")}
            {field("Versión de controles de seguridad", row(item.empresaId).seguridadVersion, value => update(item.empresaId, { seguridadVersion: value }), "1", "number")}
            {field("SHA-256 de controles", row(item.empresaId).seguridadSha, value => update(item.empresaId, { seguridadSha: value }), "64 caracteres hexadecimales")}
            {field("Referencia de controles", row(item.empresaId).controlesRef, value => update(item.empresaId, { controlesRef: value }), "REF-CONTROLES-...")}
          </div>
          <div className="space-y-3 rounded-xl border p-4"><div className="flex items-center justify-between gap-3"><h4 className="font-medium">Subencargados y países</h4><button type="button" onClick={() => update(item.empresaId, { subencargados: [...row(item.empresaId).subencargados, { ...EMPTY_PROVIDER }] })} className="rounded-lg border px-3 py-2 text-xs font-semibold">Agregar fila</button></div>
            {row(item.empresaId).subencargados.map((provider, index) => <div key={index} className="grid gap-2 border-t pt-3 sm:grid-cols-2 lg:grid-cols-5">
              {(["id", "producto", "finalidad", "paisIso2", "instrumentoRef"] as const).map(key => <label key={key} className="space-y-1 text-[11px] font-medium">{key === "paisIso2" ? "País ISO-2" : key === "instrumentoRef" ? "Ref. instrumento" : key}<input value={provider[key]} onChange={e => { const values = [...row(item.empresaId).subencargados]; values[index] = { ...values[index], [key]: e.target.value }; update(item.empresaId, { subencargados: values }); }} className={inputClass} /></label>)}
              {row(item.empresaId).subencargados.length > 1 && <button type="button" onClick={() => update(item.empresaId, { subencargados: row(item.empresaId).subencargados.filter((_, i) => i !== index) })} className="justify-self-start text-xs text-red-700">Quitar fila</button>}
            </div>)}
          </div>
          <fieldset className="space-y-2 rounded-xl border p-4"><legend className="px-1 text-sm font-semibold">Confirmaciones del verificador</legend>{CONFIRMATIONS.map(([key, label]) => <label key={key} className="flex min-h-9 items-start gap-3 text-sm"><input type="checkbox" checked={row(item.empresaId).confirmations[key]} onChange={e => update(item.empresaId, { confirmations: { ...row(item.empresaId).confirmations, [key]: e.target.checked } })} className="mt-1 size-4" /><span>{label}</span></label>)}</fieldset>
          <button type="button" disabled={busy === item.empresaId || !Object.values(row(item.empresaId).confirmations).every(Boolean)} onClick={() => void verificar(item)} className="min-h-11 rounded-lg bg-slate-900 px-5 font-semibold text-white disabled:opacity-50">{busy === item.empresaId ? "Verificando…" : "Verificar y crear versión"}</button>
        </div> : <div className="space-y-3 rounded-xl border p-4">
          <h3 className="font-semibold">Revocar esta verificación</h3>
          <label className="block space-y-1 text-sm">Motivo<select value={row(item.empresaId).motivoCodigo} onChange={e => update(item.empresaId, { motivoCodigo: e.target.value as RowState["motivoCodigo"] })} className={inputClass}><option value="FUENTE_INVALIDA">La fuente verificada resultó inválida</option><option value="INSTRUCCION_REEMPLAZADA">El negocio reemplazó sus instrucciones</option><option value="VERIFICACION_CORREGIDA">Se debe corregir la verificación</option></select></label>
          <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={row(item.empresaId).confirmRevocation} onChange={e => update(item.empresaId, { confirmRevocation: e.target.checked })} className="mt-1 size-4" /><span>Confirmo que esta ficha ya no debe considerarse verificada. La revocación conservará el historial.</span></label>
          <button type="button" disabled={busy === item.empresaId || !row(item.empresaId).confirmRevocation || !item.revisionAnexo} onClick={() => void revocar(item)} className="min-h-10 rounded-lg border border-red-300 px-4 font-semibold text-red-800 disabled:opacity-50">{busy === item.empresaId ? "Revocando…" : "Revocar verificación"}</button>
        </div>}
      </article>)}
    </div>}
  </section>;
}
