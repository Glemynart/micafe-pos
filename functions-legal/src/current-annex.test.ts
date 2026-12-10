import assert from "node:assert/strict";
import test from "node:test";
import { leerSnapshotAnexoTenantActual } from "../../functions/src/legal/current-annex";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "../../functions/src/legal/catalog";

const STANDARD_BUNDLE: BundleLegal = {
  ...BUNDLE_LEGAL_ACTUAL,
  id: "dusema-pos-2026-12-v0.19",
  anexoModo: "ESTANDAR",
  documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((document) => document.id === "anexo-tratamiento"
    ? { ...document, version: "0.19", sha256: "d".repeat(64), estado: "PUBLICADO" }
    : document),
};

test("el release estándar no consulta ficha, contactos ni proyecto de Google", async () => {
  let databaseReads = 0;
  const result = await leerSnapshotAnexoTenantActual({
    db: { collection: () => { databaseReads += 1; throw new Error("no debe leer fuentes particulares"); } },
    empresaId: "tenant-synthetic-a",
    capacidadesContrato: ["sell"],
    bundle: STANDARD_BUNDLE,
  });

  assert.equal(databaseReads, 0);
  assert.equal(result.disponible, true);
  if (!result.disponible) return;
  assert.equal(result.modo, "ESTANDAR");
  assert.equal(result.snapshot.schemaVersion, 2);
  assert.equal(result.snapshot.documento.version, "0.19");
  assert.equal(result.snapshot.empresaId, "tenant-synthetic-a");
});

test("un Anexo estándar sin versión publicada o huella válida mantiene el flujo cerrado", async () => {
  let databaseReads = 0;
  const invalid: BundleLegal = {
    ...STANDARD_BUNDLE,
    documentos: STANDARD_BUNDLE.documentos.map((document) => document.id === "anexo-tratamiento"
      ? { ...document, sha256: "no-es-hash" }
      : document),
  };
  const result = await leerSnapshotAnexoTenantActual({
    db: { collection: () => { databaseReads += 1; throw new Error("no debe leer fuentes particulares"); } },
    empresaId: "tenant-synthetic-a",
    capacidadesContrato: ["sell"],
    bundle: invalid,
  });
  assert.equal(databaseReads, 0);
  assert.equal(result.disponible, false);
});
