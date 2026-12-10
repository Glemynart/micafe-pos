export type EstadoDocumentoLegal = "BORRADOR" | "PUBLICADO";
export type TipoDocumentoLegal = "CONTRACTUAL" | "INFORMATIVO";

export interface DocumentoLegalVersionado {
  id: "terminos" | "politica-tratamiento" | "aviso-autorizacion" | "anexo-tratamiento";
  titulo: string;
  version: "0.2" | "0.3" | "0.4" | "0.5" | "0.6" | "0.7" | "0.8" | "0.9" | "0.10" | "0.11" | "0.12" | "0.13" | "0.14" | "0.15" | "0.16" | "0.17" | "0.18" | "0.19";
  sha256: string;
  rutaPublica: string;
  tipo: TipoDocumentoLegal;
  estado: EstadoDocumentoLegal;
}

export interface BundleLegal {
  id: string;
  estado: "PREPARACION" | "EXIGIBLE";
  /** Omitted bundles retain the historical verified-tenant-fiche requirement. */
  anexoModo?: "FICHA_VERIFICADA" | "ESTANDAR";
  documentos: readonly DocumentoLegalVersionado[];
  documentosContractualesRequeridos: readonly ("terminos" | "anexo-tratamiento")[];
}

/**
 * Huellas de publicación de public/legal/v0.18. La exigibilidad
 * se gobierna por tenant mediante el control de release.
 */
export const BUNDLE_LEGAL_ACTUAL: BundleLegal = {
  id: "dusema-pos-2026-12-v0.18",
  estado: "EXIGIBLE",
  anexoModo: "FICHA_VERIFICADA",
  documentosContractualesRequeridos: ["terminos", "anexo-tratamiento"],
  documentos: [
    { id: "terminos", titulo: "Términos del servicio", version: "0.18", sha256: "e30ddea9e541af3cb21c15a959a0885bf8bcf1e604bb055dc1e62a2ae96074e0", rutaPublica: "/legal/v0.18/terminos-servicio.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
    { id: "politica-tratamiento", titulo: "Política de tratamiento de datos personales", version: "0.18", sha256: "db8efb182873923c4769d0e65c44ad5027e7096b1739e419976414278a6e7572", rutaPublica: "/legal/v0.18/politica-tratamiento.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "aviso-autorizacion", titulo: "Aviso de privacidad de Dusema POS", version: "0.18", sha256: "9d9c57a830f5fca0bad7a101ed11f4803131f06ac78fb5c9b36713a9c48c4558", rutaPublica: "/legal/v0.18/aviso-autorizacion.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "anexo-tratamiento", titulo: "Anexo de tratamiento por cuenta del negocio", version: "0.18", sha256: "7364792855bc5593ba7ce960408ffb3a078d1523753c7272e67ffc5e36261487", rutaPublica: "/legal/v0.18/anexo-tratamiento.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
  ],
};

export type LegalPublicPageKey = "terminos" | "privacidad" | "aviso" | "anexo";

const PUBLIC_PAGE_DOCUMENT_IDS: Readonly<Record<LegalPublicPageKey, DocumentoLegalVersionado["id"]>> = {
  terminos: "terminos",
  privacidad: "politica-tratamiento",
  aviso: "aviso-autorizacion",
  anexo: "anexo-tratamiento",
};

export function obtenerDocumentoLegalPublico(key: LegalPublicPageKey): DocumentoLegalVersionado {
  const id = PUBLIC_PAGE_DOCUMENT_IDS[key];
  const document = BUNDLE_LEGAL_ACTUAL.documentos.find((item) => item.id === id);
  if (!document) throw new Error(`No existe el documento legal público configurado para ${key}.`);
  return document;
}
