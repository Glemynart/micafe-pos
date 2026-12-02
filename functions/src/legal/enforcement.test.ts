import assert from "node:assert/strict";
import test from "node:test";
import { exigirAceptacionLegalVigente } from "./enforcement";

type Snapshot = { exists: boolean; data: () => Record<string, unknown> | undefined };

function controlDb(control?: Record<string, unknown>) {
  const snapshot = (): Snapshot => ({ exists: !!control, data: () => control });
  return {
    collection(name: string) {
      return {
        doc(id: string) {
          return { name, id, get: async () => snapshot() };
        },
      };
    },
    snapshot,
  };
}

test("la exigibilidad legal no cambia a tenants sin control", async () => {
  const db = controlDb();
  await assert.doesNotReject(exigirAceptacionLegalVigente(db, "tenant-sin-control"));
});

test("preparación y pausa no bloquean el tenant", async () => {
  for (const estado of ["PREPARACION", "PAUSADA"] as const) {
    const db = controlDb({ schemaVersion: 1, empresaId: "tenant-a", estado, revision: 1 });
    await assert.doesNotReject(exigirAceptacionLegalVigente(db, "tenant-a"), estado);
  }
});

test("un tenant EXIGIBLE sin bundle publicado falla cerrado", async () => {
  const db = controlDb({ schemaVersion: 1, empresaId: "tenant-a", estado: "EXIGIBLE", revision: 1 });
  await assert.rejects(exigirAceptacionLegalVigente(db, "tenant-a"), /LEGAL_ACCEPTANCE_REQUIRED/);
});

test("la verificación puede leer el release dentro de la transacción operativa", async () => {
  const db = controlDb();
  let referenciasLeidas = 0;
  const tx = {
    async get(ref: { name: string; id: string }) {
      assert.equal(ref.name, "saas_legal_release_controls");
      assert.equal(ref.id, "tenant-a");
      referenciasLeidas += 1;
      return db.snapshot();
    },
  };

  await assert.doesNotReject(exigirAceptacionLegalVigente(db, "tenant-a", { tx }));
  assert.equal(referenciasLeidas, 1);
});
