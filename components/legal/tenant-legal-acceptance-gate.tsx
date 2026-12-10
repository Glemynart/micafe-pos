'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LockKeyhole, LogOut, RefreshCw, ShieldAlert } from 'lucide-react'
import { useAuthContext } from '@/contexts/auth-context'
import { useSaaS } from '@/contexts/saas-context'
import { Button } from '@/components/ui/button'
import { AdminLegalDocuments } from '@/components/legal/admin-legal-documents'
import { consultarExigibilidadLegalTenant, type EstadoExigibilidadLegalTenant } from '@/lib/legal/legal-acceptance-service'

const RUTAS_EXCEPTUADAS = ['/admin/documentos-legales', '/admin/soporte-saas', '/admin/login', '/privacidad/solicitudes']

export function TenantLegalAcceptanceGate({ children }: { children: ReactNode }) {
  const { usuario, logout } = useAuthContext()
  const { empresaId } = useSaaS()
  const pathname = usePathname()
  const rutaExceptuada = RUTAS_EXCEPTUADAS.some((path) => pathname === path || pathname?.startsWith(`${path}/`))
  const [estado, setEstado] = useState<EstadoExigibilidadLegalTenant | null>(null)
  const [errorConsulta, setErrorConsulta] = useState(false)
  const [intento, setIntento] = useState(0)

  const consultar = useCallback(async (signal: { cancelled: boolean }) => {
    if (!usuario || !empresaId) { setEstado(null); setErrorConsulta(false); return }
    try {
      const result = await consultarExigibilidadLegalTenant()
      if (!signal.cancelled && result.empresaId === empresaId) {
        setEstado(result)
        setErrorConsulta(false)
      }
    } catch {
      if (!signal.cancelled) setErrorConsulta(true)
    }
  }, [empresaId, usuario])

  useEffect(() => {
    if (rutaExceptuada) return
    const signal = { cancelled: false }
    void consultar(signal)
    return () => { signal.cancelled = true }
  }, [consultar, intento, rutaExceptuada])

  if (!usuario || !empresaId || rutaExceptuada) return <>{children}</>

  // Backend y Rules son la autoridad. Un error al consultar estado no agrega
  // una denegación global: evita una pantalla de bloqueo si la callable aún no existe.
  if (errorConsulta || !estado || estado.empresaId !== empresaId || estado.estado === 'NO_APLICA' || estado.estado === 'PREPARACION' || estado.estado === 'PAUSADA') {
    return <>{children}</>
  }

  if (estado.estado === 'EXIGIBLE' && estado.aceptacionValida && !estado.aceptacionRequerida) return <>{children}</>

  const titulo = estado.estado === 'BLOQUEADA' ? 'No se pudo validar la versión legal' : 'El administrador debe aceptar los documentos'
  const mensaje = estado.estado === 'BLOQUEADA'
    ? 'La versión contractual o los datos verificados cambiaron. El acceso de negocio quedará pausado hasta que el equipo responsable revise el release.'
    : 'El responsable del negocio debe revisar los documentos vigentes y aceptarlos desde su propia sesión de administrador.'
  const aceptacionInline = estado.estado === 'EXIGIBLE' && usuario.rol === 'admin' && estado.anexoModo === 'ESTANDAR'

  return (
    <main className={aceptacionInline
      ? "mx-auto min-h-[75dvh] w-full max-w-5xl p-4 sm:p-6"
      : "grid min-h-[75dvh] place-items-center p-5"} data-testid="tenant-legal-acceptance-required">
      <section className={aceptacionInline
        ? "mx-auto w-full rounded-2xl border bg-card p-4 shadow-sm sm:p-7"
        : "w-full max-w-lg rounded-2xl border bg-card p-7 text-center shadow-sm"}>
        {!aceptacionInline && (estado.estado === 'BLOQUEADA'
          ? <ShieldAlert className="mx-auto mb-4 size-10 text-amber-600" />
          : <LockKeyhole className="mx-auto mb-4 size-10 text-primary" />)}
        {!aceptacionInline && <><h1 className="text-xl font-bold">{titulo}</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">{mensaje}</p></>}
        {aceptacionInline ? (
          <div className="mt-6 text-left">
            <AdminLegalDocuments vista="aceptacion" onAccepted={() => setIntento(value => value + 1)} />
          </div>
        ) : estado.estado === 'EXIGIBLE' && usuario.rol === 'admin' && (
          <Button asChild className="mt-6 min-h-11 w-full">
            <Link href="/admin/documentos-legales">Revisar documentos del negocio</Link>
          </Button>
        )}
        {estado.estado === 'EXIGIBLE' && usuario.rol !== 'admin' && (
          <p className="mt-5 rounded-lg bg-muted p-3 text-sm">Pide al administrador del negocio que complete la revisión. No se registra una aceptación por terceros.</p>
        )}
        <div className="mt-4 flex justify-center gap-3">
          <Button type="button" variant="outline" onClick={() => setIntento(value => value + 1)}><RefreshCw className="mr-2 size-4" />Actualizar estado</Button>
          <Button type="button" variant="ghost" onClick={() => void logout()}><LogOut className="mr-2 size-4" />Cerrar sesión</Button>
        </div>
      </section>
    </main>
  )
}
