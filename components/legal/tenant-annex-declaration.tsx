"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuthContext } from "@/contexts/auth-context";
import { useSaaS } from "@/contexts/saas-context";
import {
  CATEGORIAS_DATOS_ANEXO_TENANT,
  FINALIDADES_ANEXO_TENANT,
  INSTRUCCIONES_SALIDA_ANEXO_TENANT,
  TITULARES_ANEXO_TENANT,
} from "@/lib/legal/tenant-annex-options";
import { consultarDeclaracionAnexoTenant, declararAnexoTenant, type DeclaracionAnexoTenant, type EstadoDeclaracionAnexoTenant } from "@/lib/legal/tenant-annex-service";

const LABELS: Record<string, string> = {
  CLIENTES: "Clientes",
  PROVEEDORES: "Proveedores",
  ADMINISTRADORES: "Administradores del negocio",
  VENDEDORES: "Vendedores",
  IDENTIFICACION_Y_CONTACTO: "Identificación y contacto",
  TRANSACCIONES_COMERCIALES: "Transacciones comerciales, pedidos y ventas",
  CREDITO_Y_COBROS: "Crédito y cobros",
  CATALOGO_E_INVENTARIO: "Catálogo e inventario",
  REGISTROS_DE_ACCESO: "Registros de acceso y seguridad",
  OPERAR_EL_POS: "Operar el POS contratado",
  GESTIONAR_CLIENTES_Y_PEDIDOS: "Gestionar clientes y pedidos",
  ADMINISTRAR_INVENTARIO_Y_COMPRAS: "Administrar inventario y compras",
  GESTIONAR_CUENTAS_POR_COBRAR: "Gestionar cuentas por cobrar y abonos",
  PROTEGER_Y_DAR_SOPORTE_AL_SERVICIO: "Proteger el servicio y prestar soporte",
  DEVOLVER_Y_SUPRIMIR_SEGUN_RETENCIONES: "Devolver la información y solicitar supresión cuando terminen las retenciones legales",
  DEVOLVER_Y_SOLICITAR_SUPRESION: "Devolver la información y solicitar su supresión al terminar el servicio",
};

function selected<T extends string>(values: T[], value: T, checked: boolean): T[] {
  return checked ? [...new Set([...values, value])] : values.filter(item => item !== value);
}

function fechaLocal(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16) : "";
}

export function TenantAnnexDeclaration() {
  const { usuario } = useAuthContext();
  const { empresaId } = useSaaS();
  if (usuario?.rol !== "admin" || !empresaId) return null;
  return <FormularioAnexo key={`${empresaId}:${usuario.uid}`} empresaId={empresaId} />;
}

function FormularioAnexo({ empresaId }: { empresaId: string }) {
  const [estado, setEstado] = useState<EstadoDeclaracionAnexoTenant | null>(null);
  const [nombreComercial, setNombreComercial] = useState("");
  const [tipoPersona, setTipoPersona] = useState<DeclaracionAnexoTenant["perfil"]["tipoPersona"] | "">("");
  const [referenciaDesignacion, setReferenciaDesignacion] = useState("");
  const [designadoEn, setDesignadoEn] = useState("");
  const [referenciaInstrucciones, setReferenciaInstrucciones] = useState("");
  const [titulares, setTitulares] = useState<string[]>([]);
  const [categoriasDatos, setCategoriasDatos] = useState<string[]>([]);
  const [finalidades, setFinalidades] = useState<string[]>([]);
  const [instruccionSalida, setInstruccionSalida] = useState("");
  const [confirmoInstrucciones, setConfirmoInstrucciones] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    setConfirmoInstrucciones(false);
    try {
      const current = await consultarDeclaracionAnexoTenant();
      if (current.empresaId !== empresaId) throw new Error("La sesión cambió.");
      setEstado(current);
      const declaration: DeclaracionAnexoTenant | null | undefined = current.declaracion;
      if (declaration) {
        setNombreComercial(declaration.perfil.nombreComercial);
        setTipoPersona(declaration.perfil.tipoPersona);
        setReferenciaDesignacion(declaration.representante.referenciaDesignacion);
        setDesignadoEn(fechaLocal(declaration.representante.designadoEn));
        setReferenciaInstrucciones(declaration.instrucciones.referencia);
        setTitulares(declaration.instrucciones.titulares);
        setCategoriasDatos(declaration.instrucciones.categoriasDatos);
        setFinalidades(declaration.instrucciones.finalidades);
        setInstruccionSalida(declaration.instrucciones.instruccionSalida);
      }
    } catch {
      setEstado(null);
      setError("No se pudo consultar la ficha. Intenta actualizar la página.");
    } finally {
      setLoading(false);
    }
  }, [empresaId]);

  useEffect(() => { void cargar(); }, [cargar]);

  const guardar = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!estado || !confirmoInstrucciones || !designadoEn || !tipoPersona || !instruccionSalida) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const result = await declararAnexoTenant({
        requestId: crypto.randomUUID(),
        expectedRevision: estado.revision,
        nombreComercial,
        tipoPersona,
        referenciaDesignacion,
        designadoEn: new Date(designadoEn).toISOString(),
        referenciaInstrucciones,
        titulares,
        categoriasDatos,
        finalidades,
        instruccionSalida,
        confirmoInstrucciones: true,
      });
      setNotice("Declaración recibida. Quedó pendiente de verificación independiente; todavía no se puede usar para aceptar el anexo.");
      await cargar();
    } catch {
      setError("No se pudo guardar la declaración. Revisa las referencias y selecciones; si otra persona la actualizó, vuelve a cargar la página.");
    } finally {
      setSaving(false);
    }
  };

  const checkedGroup = (title: string, values: readonly string[], current: string[], setValue: (next: string[]) => void) => (
    <fieldset className="space-y-2 rounded-xl border p-4">
      <legend className="px-1 text-sm font-semibold">{title}</legend>
      {values.map(value => <label key={value} className="flex min-h-10 items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 size-4 accent-slate-900" checked={current.includes(value)} onChange={event => setValue(selected(current, value, event.target.checked))} />
        <span>{LABELS[value] ?? value}</span>
      </label>)}
    </fieldset>
  );

  return (
    <section className="mx-auto max-w-4xl space-y-5 rounded-2xl border bg-card p-5 sm:p-7" aria-labelledby="tenant-annex-title">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Ficha de tratamiento</p>
        <h2 id="tenant-annex-title" className="mt-1 text-xl font-bold">Datos e instrucciones de este negocio</h2>
        <p className="mt-2 text-sm text-muted-foreground">El administrador declara la información. Dusema la revisa por separado antes de que pueda formar parte del anexo.</p>
      </header>

      {estado && <p role="status" className="rounded-lg border bg-muted/30 p-3 text-sm">
        Estado: <strong>{estado.estado === "NO_DECLARADA" ? "Sin diligenciar" : estado.estado === "PENDIENTE_VERIFICACION" ? "Pendiente de verificación" : estado.estado === "VERIFICADO" ? "Verificada" : "Revocada"}</strong>
        {estado.declaradaEn ? ` · última declaración ${new Date(estado.declaradaEn).toLocaleString("es-CO")}` : ""}
      </p>}
      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      {notice && <p role="status" className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
      {loading ? <p className="py-6 text-sm text-muted-foreground">Consultando estado…</p> : <form onSubmit={guardar} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium">Nombre comercial
            <input required maxLength={160} value={nombreComercial} onChange={e => setNombreComercial(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal" />
          </label>
          <label className="space-y-1 text-sm font-medium">Tipo de persona
            <select required value={tipoPersona} onChange={e => setTipoPersona(e.target.value as DeclaracionAnexoTenant["perfil"]["tipoPersona"] | "")} className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal">
              <option value="" disabled>Selecciona el tipo de persona</option>
              <option value="NATURAL">Persona natural</option><option value="JURIDICA">Persona jurídica</option>
            </select>
          </label>
          <label className="space-y-1 text-sm font-medium">Referencia de la designación del representante
            <input required minLength={8} maxLength={120} value={referenciaDesignacion} onChange={e => setReferenciaDesignacion(e.target.value)} placeholder="REF-DESIGNACION-..." className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal" />
          </label>
          <label className="space-y-1 text-sm font-medium">Fecha de designación
            <input required type="datetime-local" value={designadoEn} onChange={e => setDesignadoEn(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal" />
          </label>
          <label className="space-y-1 text-sm font-medium sm:col-span-2">Referencia de la instrucción del negocio
            <input required minLength={8} maxLength={120} value={referenciaInstrucciones} onChange={e => setReferenciaInstrucciones(e.target.value)} placeholder="REF-INSTRUCCION-..." className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal" />
          </label>
        </div>

        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">Escribe únicamente referencias opacas de soportes guardados fuera del POS. No cargues ni escribas RUT, cédulas, correos, teléfonos, enlaces, contraseñas o PIN.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {checkedGroup("Titulares cuyos datos trata el negocio", TITULARES_ANEXO_TENANT, titulares, setTitulares)}
          {checkedGroup("Categorías de datos", CATEGORIAS_DATOS_ANEXO_TENANT, categoriasDatos, setCategoriasDatos)}
        </div>
        {checkedGroup("Finalidades e instrucciones", FINALIDADES_ANEXO_TENANT, finalidades, setFinalidades)}
        <label className="block space-y-1 text-sm font-medium">Instrucción al terminar el servicio
          <select required value={instruccionSalida} onChange={e => setInstruccionSalida(e.target.value)} className="min-h-11 w-full rounded-lg border bg-background px-3 font-normal">
            <option value="" disabled>Selecciona la instrucción del negocio</option>
            {INSTRUCCIONES_SALIDA_ANEXO_TENANT.map(value => <option key={value} value={value}>{LABELS[value]}</option>)}
          </select>
        </label>
        <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={confirmoInstrucciones} onChange={e => setConfirmoInstrucciones(e.target.checked)} className="mt-1 size-4" /><span>Confirmo que estas son las instrucciones del negocio para tratar los datos en Dusema POS.</span></label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={!estado || saving || !confirmoInstrucciones || loading} className="min-h-11 rounded-lg bg-slate-900 px-5 font-semibold text-white disabled:opacity-50">{saving ? "Guardando…" : "Guardar declaración"}</button>
          <button type="button" onClick={() => void cargar()} disabled={saving} className="min-h-11 rounded-lg border px-5 font-semibold">Actualizar estado</button>
        </div>
      </form>}
    </section>
  );
}
