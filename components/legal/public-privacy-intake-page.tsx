"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  consultarEstadoEntradaPublicaPrivacidad, enviarEntradaPublicaPrivacidad,
  nuevaClaveEnvio, nuevoSecretoAcceso, type PublicPrivacyReceipt, type PublicPrivacyStatus,
} from "@/lib/legal/public-privacy-intake-client";

const motivos = [
  ["ACCESO", "Conocer mis datos"],
  ["CORRECCION", "Corregir datos"],
  ["ACTUALIZACION", "Actualizar datos"],
  ["SUPRESION", "Solicitar supresión"],
  ["TRATAMIENTO", "Consultar el tratamiento"],
  ["OTRO", "Otro asunto de privacidad"],
] as const;

function nombreEstado(status: PublicPrivacyStatus) {
  if (status.estado === "EN_TRAMITE") return "En trámite";
  if (status.estado === "REQUIERE_INFORMACION") return "Requiere información";
  return "Recibida";
}

export function PublicPrivacyIntakePage() {
  const retry = useRef<{ submissionKey: string; accessSecret: string; fingerprint: string } | null>(null);
  const [receipt, setReceipt] = useState<PublicPrivacyReceipt | null>(null);
  const [status, setStatus] = useState<PublicPrivacyStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const submission = {
      solicitante: {
        nombre: String(form.get("nombre") ?? "").trim(),
        medioRespuesta: String(form.get("medioRespuesta")) as "EMAIL" | "TELEFONO",
        contacto: String(form.get("contacto") ?? "").trim(),
      },
      ...(String(form.get("titularNombre") ?? "").trim() ? { titularNombre: String(form.get("titularNombre")).trim() } : {}),
      ...(String(form.get("negocioRelacionado") ?? "").trim() ? { negocioRelacionado: String(form.get("negocioRelacionado")).trim() } : {}),
      tipo: String(form.get("tipo")) as "CONSULTA" | "RECLAMO",
      motivo: String(form.get("motivo")) as "ACCESO" | "CORRECCION" | "ACTUALIZACION" | "SUPRESION" | "TRATAMIENTO" | "OTRO",
      descripcion: String(form.get("descripcion") ?? "").trim(),
      honeypot: String(form.get("sitioWeb") ?? ""),
    };
    const fingerprint = JSON.stringify(submission);
    if (!retry.current || retry.current.fingerprint !== fingerprint) {
      retry.current = { submissionKey: nuevaClaveEnvio(), accessSecret: nuevoSecretoAcceso(), fingerprint };
    }
    const { submissionKey, accessSecret } = retry.current;
    setBusy(true); setError(""); setMessage("");
    try {
      const result = await enviarEntradaPublicaPrivacidad({
        submissionKey, accessSecret, ...submission,
      });
      retry.current = null;
      if (!result.receipt) {
        setMessage("Si la solicitud cumple los requisitos, recibirás una constancia en esta pantalla. Revisa los datos e inténtalo nuevamente si no aparece.");
        return;
      }
      setReceipt(result.receipt);
      element.reset();
    } catch {
      setError("No fue posible completar esta solicitud. Conserva esta página abierta e inténtalo nuevamente.");
    } finally { setBusy(false); }
  }

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true); setError(""); setMessage(""); setStatus(null);
    try {
      const result = await consultarEstadoEntradaPublicaPrivacidad({
        folio: String(form.get("folio") ?? "").trim(),
        accessSecret: String(form.get("secreto") ?? "").trim(),
      });
      if (!result.encontrado) setMessage("No fue posible consultar la solicitud con esos datos. Verifica el folio y el secreto.");
      else setStatus(result);
    } catch {
      setError("No fue posible completar la consulta. Inténtalo nuevamente más tarde.");
    } finally { setBusy(false); }
  }

  return <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">Dusema POS · privacidad</p>
        <h1 className="text-3xl font-bold">Consultas y reclamos de privacidad</h1>
        <p className="leading-7 text-slate-700">Usa este formulario para radicar una solicitud relacionada con datos personales tratados por Dusema POS o por uno de sus negocios clientes.</p>
        <p className="text-sm text-slate-600">Lee nuestra <Link className="font-semibold text-blue-700 underline" href="/privacidad">política de tratamiento de datos</Link>. No adjuntes documentos de identidad ni escribas contraseñas, PIN o datos financieros.</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-semibold">Radicar solicitud</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">El sistema genera un folio y un secreto de consulta. Guárdalos: el secreto solo se muestra al radicar y no puede recuperarse.</p>
        <form onSubmit={submit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">Nombre de quien presenta
              <input name="nombre" autoComplete="name" maxLength={120} required className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Medio de contacto
              <select name="medioRespuesta" className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal"><option value="EMAIL">Correo electrónico</option><option value="TELEFONO">Teléfono</option></select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">Correo o teléfono
              <input name="contacto" autoComplete="email" maxLength={254} required className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">¿Presentas la solicitud por otra persona? Nombre del titular <span className="font-normal text-slate-500">(opcional)</span>
              <input name="titularNombre" maxLength={120} className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Negocio relacionado <span className="font-normal text-slate-500">(opcional, nombre libre)</span>
              <input name="negocioRelacionado" maxLength={160} className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Tipo de solicitud
              <select name="tipo" className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal"><option value="CONSULTA">Consulta</option><option value="RECLAMO">Reclamo</option></select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">Motivo
              <select name="motivo" className="min-h-11 rounded-lg border border-slate-300 px-3 font-normal">{motivos.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
            </label>
          </div>
          <label className="grid gap-1.5 text-sm font-medium">Describe tu solicitud
            <textarea name="descripcion" maxLength={3000} minLength={10} required rows={5} className="rounded-lg border border-slate-300 p-3 font-normal" />
          </label>
          <label aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">Sitio web
            <input name="sitioWeb" tabIndex={-1} autoComplete="off" />
          </label>
          <button disabled={busy} className="min-h-11 rounded-lg bg-slate-900 px-5 font-semibold text-white disabled:opacity-60">{busy ? "Enviando…" : "Radicar solicitud"}</button>
        </form>
      </section>

      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {message && <p role="status" className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-900">{message}</p>}

      {receipt && <section className="rounded-2xl border border-emerald-300 bg-white p-5 shadow-sm sm:p-7" aria-label="Constancia de recepción">
        <div className="receipt-print">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">Constancia de recepción · Dusema POS</p>
          <h2 className="mt-2 text-xl font-semibold">Solicitud recibida</h2>
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-slate-500">Folio</dt><dd className="break-all font-mono font-semibold">{receipt.folio}</dd></div>
            <div><dt className="text-slate-500">Fecha de recepción (Colombia)</dt><dd>{receipt.receivedDate}</dd></div>
            <div><dt className="text-slate-500">Estado</dt><dd>{receipt.estado}</dd></div>
          </dl>
        </div>
        <div className="no-print mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Secreto de consulta — guárdalo ahora</p>
          <p className="mt-1 break-all font-mono">{receipt.accessSecret}</p>
          <p className="mt-2">No lo compartas. No se incluye en la constancia impresa.</p>
        </div>
        <div className="no-print mt-4 flex flex-wrap gap-3">
          <button onClick={() => window.print()} className="min-h-10 rounded-lg border border-slate-300 px-4 font-semibold">Imprimir constancia</button>
          <button onClick={() => { setReceipt(null); setStatus(null); }} className="min-h-10 rounded-lg bg-slate-900 px-4 font-semibold text-white">Cerrar constancia</button>
        </div>
      </section>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="text-xl font-semibold">Consultar estado</h2>
        <form onSubmit={lookup} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">Folio<input name="folio" maxLength={52} required className="min-h-11 rounded-lg border border-slate-300 px-3 font-mono font-normal" /></label>
          <label className="grid gap-1.5 text-sm font-medium">Secreto de consulta<input name="secreto" maxLength={64} required className="min-h-11 rounded-lg border border-slate-300 px-3 font-mono font-normal" /></label>
          <button disabled={busy} className="min-h-11 rounded-lg border border-slate-300 px-5 font-semibold sm:col-span-2">{busy ? "Consultando…" : "Consultar estado"}</button>
        </form>
        {status && <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm" aria-live="polite">
          <p className="font-semibold">{nombreEstado(status)}</p>
          <p>Recepción: {status.receivedDate}</p>
          <p className="mt-1">{status.siguientePaso}</p>
        </div>}
      </section>
      <style>{`@media print { body * { visibility: hidden !important; } .receipt-print, .receipt-print * { visibility: visible !important; } .receipt-print { position: absolute; inset: 0 auto auto 0; width: 100%; padding: 24px; } }`}</style>
    </div>
  </main>;
}
