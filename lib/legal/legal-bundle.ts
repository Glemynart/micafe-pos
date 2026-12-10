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
 * Huellas de publicación de public/legal/v0.19. La exigibilidad
 * se gobierna por tenant mediante el control de release.
 */
export const BUNDLE_LEGAL_ACTUAL: BundleLegal = {
  id: "dusema-pos-2026-12-v0.19",
  estado: "EXIGIBLE",
  anexoModo: "ESTANDAR",
  documentosContractualesRequeridos: ["terminos", "anexo-tratamiento"],
  documentos: [
    { id: "terminos", titulo: "Términos del servicio", version: "0.19", sha256: "ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b", rutaPublica: "/legal/v0.19/terminos-servicio.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
    { id: "politica-tratamiento", titulo: "Política de tratamiento de datos personales", version: "0.19", sha256: "8182f6a6adfd30977f57e62137c5740a8b13a97eb7f5f56b9372db5c53f0b3f6", rutaPublica: "/legal/v0.19/politica-tratamiento.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "aviso-autorizacion", titulo: "Aviso de privacidad de Dusema POS", version: "0.19", sha256: "23b3693279af1d2e8c26c6bbc97d3a9e81da335888538d0945b715344e9919a4", rutaPublica: "/legal/v0.19/aviso-autorizacion.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "anexo-tratamiento", titulo: "Anexo de tratamiento por cuenta del negocio", version: "0.19", sha256: "a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031", rutaPublica: "/legal/v0.19/anexo-tratamiento.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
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
