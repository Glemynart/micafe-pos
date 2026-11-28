export type EstadoDocumentoLegal = "BORRADOR" | "PUBLICADO";
export type TipoDocumentoLegal = "CONTRACTUAL" | "INFORMATIVO";

export interface DocumentoLegalVersionado {
  id: "terminos" | "politica-tratamiento" | "aviso-autorizacion" | "anexo-tratamiento";
  titulo: string;
  version: "0.2" | "0.3" | "0.4" | "0.5" | "0.6" | "0.7" | "0.8" | "0.9" | "0.10";
  sha256: string;
  rutaPublica: string;
  tipo: TipoDocumentoLegal;
  estado: EstadoDocumentoLegal;
}

export interface BundleLegal {
  id: string;
  estado: "PREPARACION" | "EXIGIBLE";
  documentos: readonly DocumentoLegalVersionado[];
  documentosContractualesRequeridos: readonly ("terminos" | "anexo-tratamiento")[];
}

/**
 * Huellas exactas de los borradores en public/legal/v0.10. El estado del bundle
 * evita presentarlos como documentos vigentes o exigibles.
 */
export const BUNDLE_LEGAL_ACTUAL: BundleLegal = {
  id: "dusema-pos-2026-11-v0.10",
  estado: "PREPARACION",
  documentosContractualesRequeridos: ["terminos", "anexo-tratamiento"],
  documentos: [
    { id: "terminos", titulo: "Términos del servicio", version: "0.10", sha256: "d8534063e073b37ac0a4c30d38d1ad47fc7d4c2aad21cf0b33b6753ccd6a9ec5", rutaPublica: "/legal/v0.10/terminos-servicio.md", tipo: "CONTRACTUAL", estado: "BORRADOR" },
    { id: "politica-tratamiento", titulo: "Política de tratamiento de datos personales", version: "0.10", sha256: "af40d88e5eac28f3de2c3daa5fa4877ca6211ebac2385f5ac3ce69895df6c1e8", rutaPublica: "/legal/v0.10/politica-tratamiento.md", tipo: "INFORMATIVO", estado: "BORRADOR" },
    { id: "aviso-autorizacion", titulo: "Aviso de privacidad de Dusema POS", version: "0.10", sha256: "cba900e3411ddbf93abbced925284bffb38e7ac48d8a53187e4857a6ae57a5e5", rutaPublica: "/legal/v0.10/aviso-autorizacion.md", tipo: "INFORMATIVO", estado: "BORRADOR" },
    { id: "anexo-tratamiento", titulo: "Anexo de tratamiento por cuenta del negocio", version: "0.10", sha256: "bce1963d3009e8ae35df2f665aec92ec81b4578ba0c5a622d2aafcb0bd423502", rutaPublica: "/legal/v0.10/anexo-tratamiento.md", tipo: "CONTRACTUAL", estado: "BORRADOR" },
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
