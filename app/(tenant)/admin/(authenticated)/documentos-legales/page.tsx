import { AdminLegalDocuments } from "@/components/legal/admin-legal-documents";
import { TenantAnnexDeclaration } from "@/components/legal/tenant-annex-declaration";

export default function DocumentosLegalesPage() {
  return <div className="space-y-8"><TenantAnnexDeclaration /><AdminLegalDocuments /></div>;
}
