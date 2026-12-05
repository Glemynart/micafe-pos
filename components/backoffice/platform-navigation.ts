import {
  Activity, Building2, ClipboardList, FileText, Headphones, LayoutDashboard, PackageOpen, Settings, ShieldCheck, Tag, Users,
} from "lucide-react";
import type { FacultadPlataforma } from "@/lib/platform/client";
import { controlPlazosOperableEnEntorno } from "@/lib/platform/claim-deadline-release-environment";

type ItemNavegacion = {
  href: string;
  label: string;
  icon: typeof Activity;
  facultad?: FacultadPlataforma;
  stagingOnly?: boolean;
};

export const navegacionPlataforma: ItemNavegacion[] = [
  { href: "/backoffice", label: "Dashboard", icon: LayoutDashboard, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/empresas", label: "Empresas", icon: Building2, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/planes", label: "Planes", icon: PackageOpen, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/ofertas", label: "Ofertas comerciales", icon: Tag, facultad: "COMERCIAL_GOBERNAR" },
  { href: "/backoffice/suscripciones", label: "Suscripciones", icon: Activity, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/operadores", label: "Operadores", icon: Users, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/auditoria", label: "Auditoría", icon: ClipboardList, facultad: "PLATAFORMA_CONSULTAR" },
  { href: "/backoffice/soporte", label: "Soporte", icon: Headphones },
  { href: "/backoffice/privacidad", label: "Reclamos de privacidad", icon: ShieldCheck, facultad: "PRIVACIDAD_RECLAMOS_TRAMITAR" },
  { href: "/backoffice/consultas-privacidad", label: "Consultas de privacidad", icon: ShieldCheck, facultad: "PRIVACIDAD_CONSULTAS_TRAMITAR" },
  { href: "/backoffice/entradas-privacidad", label: "Recepción pública de privacidad", icon: FileText, facultad: "PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR" },
  { href: "/backoffice/contactos-exportacion", label: "Contacto de exportación", icon: ShieldCheck, facultad: "EXPORTACION_CONTACTO_GOBERNAR" },
  { href: "/backoffice/exigibilidad-legal", label: "Release legal por negocio", icon: ShieldCheck, facultad: "LEGAL_RELEASE_GOBERNAR" },
  { href: "/backoffice/plazos-reclamos", label: "Modo de reclamos", icon: ShieldCheck, facultad: "LEGAL_RELEASE_GOBERNAR", stagingOnly: true },
  { href: "/backoffice/anexos-tenant", label: "Verificación de anexos", icon: ShieldCheck, facultad: "LEGAL_TENANT_ANNEX_VERIFY" },
  { href: "/backoffice/configuracion", label: "Configuración", icon: Settings },
];

export function obtenerNavegacionVisible(
  tiene: (facultad: FacultadPlataforma) => boolean,
  projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  useEmulators = process.env.NEXT_PUBLIC_USE_EMULATORS === "1",
): ItemNavegacion[] {
  const controlPlazosOperable = controlPlazosOperableEnEntorno(projectId, useEmulators);
  return navegacionPlataforma.filter((item) =>
    (!item.facultad || tiene(item.facultad))
    && (!item.stagingOnly || controlPlazosOperable),
  );
}
