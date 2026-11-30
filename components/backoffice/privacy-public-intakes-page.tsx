"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePlatform } from "@/contexts/platform-context";
import { tramitarEntradaColaPrivacidad, type EntradaColaPrivacidad } from "@/lib/platform/client";
import { PageIntro } from "./ui";

const value = (form: FormData, key: string) => String(form.get(key) ?? "").trim();
const newCommandId = () => crypto.randomUUID();

export function PrivacyPublicIntakesPage() {
  const { tiene } = usePlatform();
  const [items, setItems] = useState<EntradaColaPrivacidad[]>([]);
  const [selected, setSelected] = useState<EntradaColaPrivacidad | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [folioSearch, setFolioSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async (next?: string | null) => {
    setBusy(true); setError("");
    try {
      const result = await tramitarEntradaColaPrivacidad({ accion: "LISTAR_PENDIENTES", limite: 30, ...(next ? { cursor: next } : {}) });
      if (!("items" in result)) throw new Error("invalid response");
      setItems(result.items); setCursor(next ?? null); setNextCursor(result.siguienteCursor);
    } catch {
      setError("No fue posible cargar la cola. Verifica la facultad y vuelve a intentarlo.");
    } finally { setBusy(false); }
  }, []);

  useEffect(() => {
    if (tiene("PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR")) void load(null);
  }, [load, tiene]);

  if (!tiene("PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR")) return <p>Tu usuario no tiene permiso para acceder a la recepción pública de privacidad.</p>;

  async function consult(folio: string) {
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await tramitarEntradaColaPrivacidad({ accion: "CONSULTAR", folio });
      if ("items" in result) throw new Error("invalid response");
      setSelected(result as EntradaColaPrivacidad);
    } catch { setError("No fue posible abrir el expediente interno."); }
    finally { setBusy(false); }
  }

  async function refreshSelectionAndList(folio: string, next: string | null) {
    const [detail, list] = await Promise.all([
      tramitarEntradaColaPrivacidad({ accion: "CONSULTAR", folio }),
      tramitarEntradaColaPrivacidad({ accion: "LISTAR_PENDIENTES", limite: 30, ...(next ? { cursor: next } : {}) }),
    ]);
    if ("items" in detail || !("items" in list)) throw new Error("invalid response");
    setSelected(detail as EntradaColaPrivacidad);
    setItems(list.items); setCursor(next); setNextCursor(list.siguienteCursor);
  }

  async function simpleAction(accion: "ASIGNAR" | "SOLICITAR_SUBSANACION", event?: FormEvent<HTMLFormElement>) {
    if (!selected) return;
    const form = event ? new FormData(event.currentTarget) : null;
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await tramitarEntradaColaPrivacidad({
        accion, folio: selected.folio, commandId: newCommandId(),
        ...(accion === "SOLICITAR_SUBSANACION" ? { referencia: value(form!, "referencia") } : {}),
      });
      if (accion === "SOLICITAR_SUBSANACION") (event!.currentTarget as HTMLFormElement).reset();
      await refreshSelectionAndList(selected.folio, cursor);
      setMessage(accion === "ASIGNAR" ? "Entrada asignada a tu operador." : "Actuación registrada. El sistema no envía mensajes al titular.");
      void result;
    } catch { setError("No fue posible registrar la actuación. Comprueba los datos y permisos."); }
    finally { setBusy(false); }
  }

  async function promote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected) return;
    const form = new FormData(event.currentTarget);
    const destino = value(form, "destino") as "CONSULTA" | "RECLAMO";
    setBusy(true); setError(""); setMessage("");
    try {
      await tramitarEntradaColaPrivacidad({
        accion: "PROMOVER", folio: selected.folio, commandId: newCommandId(), destino,
        empresaId: value(form, "empresaId"), consecutivo: value(form, "consecutivo"),
        identidadRef: value(form, "identidadRef"), instruccionRef: value(form, "instruccionRef"),
        verificacionConfirmada: form.get("verificacion") === "on",
        ...(destino === "RECLAMO" ? {
          clienteId: value(form, "clienteId"), trasladoRef: value(form, "trasladoRef"),
          completo: value(form, "completo"), motivo: value(form, "motivoReclamo"),
          ...(value(form, "subsanacionRecibida") ? { subsanacionRecibida: value(form, "subsanacionRecibida"), subsanacionRef: value(form, "subsanacionRef") } : {}),
        } : {}),
      });
      await refreshSelectionAndList(selected.folio, null);
      setMessage("Entrada promovida atómicamente al expediente autorizado.");
    } catch { setError("No fue posible promover la entrada. Verifica las referencias, las facultades y el estado del expediente."); }
    finally { setBusy(false); }
  }

  return <div className="space-y-6">
    <PageIntro eyebrow="Privacidad" title="Recepción pública de privacidad" description="Revisa las entradas, conserva sus referencias y promueve cada solicitud solo después de verificar identidad e instrucción." />
    {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{message}</p>}
    <Card><CardContent className="space-y-4 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="font-semibold">Entradas pendientes</h2><p className="text-sm text-slate-600">El listado muestra datos personales solo a operadores con esta facultad.</p></div>
        <Button variant="outline" disabled={busy} onClick={() => void load(cursor)}>Actualizar</Button>
      </div>
      <form onSubmit={event => { event.preventDefault(); void consult(folioSearch.trim()); }} className="flex flex-wrap items-end gap-3">
        <Label className="grid min-w-56 flex-1 gap-2">Abrir por folio<Input value={folioSearch} onChange={event => setFolioSearch(event.target.value)} maxLength={52} required /></Label>
        <Button variant="outline" disabled={busy}>Abrir</Button>
      </form>
      <div className="space-y-2">
        {items.length === 0 && <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">No hay entradas pendientes en esta página.</p>}
        {items.map(item => <button key={item.folio} onClick={() => void consult(item.folio)} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-left hover:bg-slate-50">
          <span><span className="block font-mono text-sm font-semibold">{item.folio}</span><span className="text-sm text-slate-600">{item.tipo} · {item.motivo} · {item.receivedDate}</span></span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{item.estado}</span>
        </button>)}
      </div>
      <div className="flex justify-between border-t pt-3">
        <Button variant="outline" disabled={!cursor || busy} onClick={() => void load(null)}>Primera página</Button>
        <Button variant="outline" disabled={!nextCursor || busy} onClick={() => void load(nextCursor)}>Siguiente</Button>
      </div>
    </CardContent></Card>

    {selected && <Card><CardContent className="space-y-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="font-mono text-sm text-slate-600">{selected.folio}</p><h2 className="text-xl font-semibold">{selected.tipo} · {selected.motivo}</h2></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold">{selected.estado}</span></div>
      <dl className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div><dt className="text-slate-500">Solicitante</dt><dd>{selected.solicitante.nombre}</dd></div>
        <div><dt className="text-slate-500">Contacto</dt><dd>{selected.solicitante.medioRespuesta}: {selected.solicitante.contacto}</dd></div>
        {selected.titularNombre && <div><dt className="text-slate-500">Titular</dt><dd>{selected.titularNombre}</dd></div>}
        {selected.negocioRelacionado && <div><dt className="text-slate-500">Negocio indicado</dt><dd>{selected.negocioRelacionado}</dd></div>}
        <div><dt className="text-slate-500">Recibida</dt><dd>{selected.receivedDate} · {selected.receivedAt}</dd></div>
        <div className="sm:col-span-2"><dt className="text-slate-500">Descripción</dt><dd className="whitespace-pre-wrap">{selected.descripcion}</dd></div>
      </dl>
      {selected.estado !== "PROMOVIDA" && <div className="flex flex-wrap gap-3">
        <Button variant="outline" disabled={busy} onClick={() => void simpleAction("ASIGNAR")}>Asignarme</Button>
        {selected.assignedToUid && <span className="self-center text-sm text-slate-600">Asignada a {selected.assignedToUid}</span>}
      </div>}
      {selected.estado !== "PROMOVIDA" && <form onSubmit={event => { event.preventDefault(); void simpleAction("SOLICITAR_SUBSANACION", event); }} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <Label className="grid gap-2">Referencia del requerimiento de información<Input name="referencia" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
        <div><Button variant="outline" disabled={busy}>Registrar solicitud de subsanación</Button><p className="mt-1 text-xs text-slate-500">Solo registra la actuación; no envía correo ni mensaje.</p></div>
      </form>}
      {selected.estado !== "PROMOVIDA" && <form onSubmit={promote} className="space-y-4 rounded-xl border border-slate-200 p-4">
        <h3 className="font-semibold">Verificar y promover al expediente existente</h3>
        <p className="text-sm text-slate-600">La promoción comparte una transacción con el expediente de consulta/reclamo, su anotación aplicable y esta entrada. El tenant y el cliente se confirman aquí; nunca vienen del formulario público.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Label className="grid gap-2">Tipo de expediente<select name="destino" defaultValue={selected.tipo} disabled className="min-h-10 rounded-md border px-3"><option value="CONSULTA">Consulta</option><option value="RECLAMO">Reclamo</option></select></Label>
          <Label className="grid gap-2">ID de empresa confirmado<Input name="empresaId" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
          <Label className="grid gap-2">Consecutivo de recepción<Input name="consecutivo" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
          <Label className="grid gap-2">Referencia de identidad verificada<Input name="identidadRef" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
          <Label className="grid gap-2">Referencia de instrucción verificada<Input name="instruccionRef" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
          {selected.tipo === "RECLAMO" && <>
            <Label className="grid gap-2">ID de ficha del cliente confirmado<Input name="clienteId" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
            <Label className="grid gap-2">Referencia del traslado al negocio<Input name="trasladoRef" maxLength={120} pattern="[A-Za-z0-9_-]+" required /></Label>
            <Label className="grid gap-2">Fecha en que el reclamo quedó completo<Input name="completo" type="date" required /></Label>
            <Label className="grid gap-2">Motivo breve del reclamo<Input name="motivoReclamo" maxLength={500} required /></Label>
            <Label className="grid gap-2">Fecha de subsanación, si aplica<Input name="subsanacionRecibida" type="date" /></Label>
            <Label className="grid gap-2">Referencia de subsanación, si aplica<Input name="subsanacionRef" maxLength={120} pattern="[A-Za-z0-9_-]+" /></Label>
          </>}
        </div>
        <Label className="flex items-start gap-2 text-sm"><input type="checkbox" name="verificacion" required />Confirmo que verifiqué identidad, representación/instrucción y la autoridad del negocio antes de promover.</Label>
        <Button disabled={busy}>Promover solicitud</Button>
      </form>}
      {selected.caseId && <p className="rounded-lg bg-emerald-50 p-3 text-sm">Caso interno: <span className="font-mono">{selected.caseId}</span></p>}
    </CardContent></Card>}
  </div>;
}
