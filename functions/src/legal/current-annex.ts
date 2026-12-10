import { EXPORT_CONTACT_DESIGNATION_COLLECTION, validarDesignacionContactoActiva } from "./contact-designation";
import {
  EXPORT_CONTACT_AUTHORITY_COLLECTION,
  TENANT_ANNEX_COLLECTION,
  crearSnapshotAnexoEstandar,
  crearSnapshotAnexoTenant,
  validarAutoridadContacto,
  type TenantAnnexResult,
} from "./tenant-annex";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "./catalog";

/** Rebuilds the current tenant annex from its server-maintained sources. */
export async function leerSnapshotAnexoTenantActual(input: {
  db: any;
  tx?: any;
  empresaId: string;
  capacidadesContrato: string[];
  projectId?: string;
  bundle?: BundleLegal;
}): Promise<TenantAnnexResult> {
  const bundle = input.bundle ?? BUNDLE_LEGAL_ACTUAL;
  if (bundle.anexoModo === "ESTANDAR") {
    const document = bundle.documentos.find((item) => item.id === "anexo-tratamiento" && item.estado === "PUBLICADO");
    if (!document || !/^[a-f0-9]{64}$/.test(document.sha256) || !/^[A-Za-z0-9._:-]{1,20}$/.test(document.version)) {
      return { disponible: false, faltantes: ["versión publicada y verificable del Anexo estándar"] };
    }
    return crearSnapshotAnexoEstandar({
      empresaId: input.empresaId,
      bundleId: bundle.id,
      documento: { id: "anexo-tratamiento", version: document.version, sha256: document.sha256 },
    });
  }

  const projectId = input.projectId ?? process.env.GCLOUD_PROJECT ?? process.env.GCLOUD_PROJECT_ID;
  if (!projectId || !/^[A-Za-z0-9_-]{1,120}$/.test(projectId)) {
    return { disponible: false, faltantes: ["proyecto de ejecución verificable"] };
  }
  const annexRef = input.db.collection(TENANT_ANNEX_COLLECTION).doc(input.empresaId);
  const authorityRef = input.db.collection(EXPORT_CONTACT_AUTHORITY_COLLECTION).doc(input.empresaId);
  const designationRef = input.db.collection(EXPORT_CONTACT_DESIGNATION_COLLECTION).doc(input.empresaId);
  const get = (ref: any) => input.tx ? input.tx.get(ref) : ref.get();
  const [annexSnap, authoritySnap, designationSnap] = await Promise.all([
    get(annexRef), get(authorityRef), get(designationRef),
  ]);
  const authority = authoritySnap.exists ? authoritySnap.data() : null;
  const designation = designationSnap.exists ? designationSnap.data() : null;
  const verifiedAuthority = authority && designation
    && validarAutoridadContacto(authority, projectId, input.empresaId)
    && validarDesignacionContactoActiva(designation, {
      projectId,
      empresaId: input.empresaId,
      contactId: authority.contacto.id,
      channel: authority.contacto.canal,
      designationRef: authority.contacto.designacionRef,
      designationAt: authority.contacto.designadoEn,
      designationVersion: authority.contacto.designacionVersion,
    }) ? authority : null;
  return crearSnapshotAnexoTenant({
    empresaId: input.empresaId,
    projectId,
    annexRecord: annexSnap.exists ? annexSnap.data() : null,
    authority: verifiedAuthority,
    capacidadesContrato: input.capacidadesContrato,
  });
}
