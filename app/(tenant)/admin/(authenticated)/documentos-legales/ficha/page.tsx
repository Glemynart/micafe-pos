import Link from "next/link";
import { TenantAnnexDeclaration } from "@/components/legal/tenant-annex-declaration";

export default function TenantAnnexDeclarationPage() {
  return <div className="mx-auto max-w-5xl space-y-5">
    <header className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Datos particulares</p>
      <h1 className="text-2xl font-bold">Ficha de tratamiento del negocio</h1>
      <p className="max-w-3xl text-sm leading-6 text-muted-foreground">
        La ficha permite documentar instrucciones o tratamientos particulares. No es necesaria para aceptar un Anexo estándar; una función fuera de ese alcance requiere su revisión y acuerdo antes de habilitarse. Los bundles históricos pueden conservar sus requisitos mientras sigan vigentes.
      </p>
      <Link href="/admin/documentos-legales" className="inline-flex min-h-10 items-center rounded-lg border px-4 text-sm font-semibold">Volver a documentos legales</Link>
    </header>
    <TenantAnnexDeclaration />
  </div>;
}
