import { AuthProvider } from '@/contexts/auth-context'
import { SaaSProvider } from '@/contexts/saas-context'
import { ConfiguracionEmpresaProvider } from '@/contexts/configuracion-empresa-context'
import { EspaciosProvider } from '@/contexts/espacios-context'
import { UIProvider } from '@/contexts/ui-context'
import { ModulosProvider } from '@/contexts/modulos-context'
import { TenantAccessGuard } from '@/components/tenant/tenant-access-guard'
import { BrandingRuntime } from '@/components/configuracion/branding-runtime'
import { TenantLegalAcceptanceGate } from '@/components/legal/tenant-legal-acceptance-gate'

export default function TenantLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <AuthProvider>
      {/* SaaSProvider: runtime SaaS (MT-U2) — inmediatamente bajo AuthProvider */}
      <SaaSProvider>
        <ConfiguracionEmpresaProvider>
          <BrandingRuntime />
          <TenantAccessGuard>
          {/* EspaciosProvider: gestiona el espacio activo del POS (dentro de AuthProvider) */}
          <EspaciosProvider>
            <UIProvider>
              <ModulosProvider>
                <TenantLegalAcceptanceGate>{children}</TenantLegalAcceptanceGate>
              </ModulosProvider>
            </UIProvider>
          </EspaciosProvider>
          </TenantAccessGuard>
        </ConfiguracionEmpresaProvider>
      </SaaSProvider>
    </AuthProvider>
  )
}
