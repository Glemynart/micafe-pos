import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import {
  createFirestoreContactAuthorityRepository,
  createVerifiedExportContactPorts,
} from "../../functions/src/legal/contact-authority";
import { EXPORT_CONTACT_AUTHORITY_COLLECTION } from "../../functions/src/legal/tenant-annex";
import { EXPORT_CONTACT_DESIGNATION_COLLECTION } from "../../functions/src/legal/contact-designation";
import { createTenantContactVerificationManager } from "./contact-tenant-verification";

const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;

test("Emulator: solo el admin activo del mismo tenant consume el código y habilita la autoridad", { skip: !emulatorHost }, async () => {
  if (!emulatorHost?.startsWith("127.0.0.1:") && !emulatorHost?.startsWith("localhost:")) throw new Error("La prueba exige Firestore Emulator en loopback.");
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error("La prueba no debe usar credenciales reales.");

  const suffix = randomUUID();
  const projectId = "demo-legal-contact";
  const empresaId = `tenant-${suffix}`;
  const otherEmpresaId = `tenant-other-${suffix}`;
  const adminUid = `admin-${suffix}`;
  const neighborUid = `admin-neighbor-${suffix}`;
  const cashierUid = `cashier-${suffix}`;
  const inactiveUid = `inactive-${suffix}`;
  const challengeId = `challenge-${suffix}`;
  const lockedChallengeId = `locked-${suffix}`;
  const now = "2026-12-02T15:00:00.000Z";
  const token = "A".repeat(43);
  const wrongToken = "B".repeat(43);
  const app = initializeApp({ projectId }, `tenant-contact-verification-${suffix}`);
  const db = getFirestore(app);
  const repository = createFirestoreContactAuthorityRepository({ db, serverTimestamp: () => new Date() });
  const authorityRoot = db.collection(EXPORT_CONTACT_AUTHORITY_COLLECTION).doc(empresaId);
  const designationRoot = db.collection(EXPORT_CONTACT_DESIGNATION_COLLECTION).doc(empresaId);
  const companyRef = db.collection("empresas").doc(empresaId);
  const otherCompanyRef = db.collection("empresas").doc(otherEmpresaId);
  const memberRefs = [adminUid, cashierUid, inactiveUid].map(uid => db.collection("membresias").doc(`${empresaId}_${uid}`));
  const verifier = createTenantContactVerificationManager({
    db, projectId, allowSyntheticWrites: true, now: () => Date.parse(now),
  });

  const issueChallenge = (id: string) => ({
    projectId, empresaId, challengeId: id, contactId: `contact-${suffix}`,
    channel: "EMAIL_VERIFICADO", designationRef: `designation:${suffix}`,
    channelProofRef: `channel:${id}`, designationAt: "2026-12-02T14:55:00.000Z",
    designationVersion: 1, initiatedByUid: `operator-${suffix}`,
    tokenSha256: createHash("sha256").update(token, "utf8").digest("hex"), expectedVersion: 1,
    createdAt: "2026-12-02T14:59:00.000Z", expiresAt: "2026-12-02T15:09:00.000Z",
    state: "DELIVERED", attempts: 0, deliveryRef: `delivery:${id}`,
  });

  try {
    await Promise.all([
      companyRef.set({ estado: "activa", nombre: "Tenant sintético" }),
      otherCompanyRef.set({ estado: "activa", nombre: "Tenant vecino sintético" }),
      db.collection("membresias").doc(`${empresaId}_${adminUid}`).set({ empresaId, uid: adminUid, rol: "admin", estado: "activa", activo: true }),
      db.collection("membresias").doc(`${empresaId}_${cashierUid}`).set({ empresaId, uid: cashierUid, rol: "vendedor", estado: "activa", activo: true }),
      db.collection("membresias").doc(`${empresaId}_${inactiveUid}`).set({ empresaId, uid: inactiveUid, rol: "admin", estado: "inactiva", activo: false }),
      db.collection("membresias").doc(`${otherEmpresaId}_${neighborUid}`).set({ empresaId: otherEmpresaId, uid: neighborUid, rol: "admin", estado: "activa", activo: true }),
      designationRoot.set({
        schemaVersion: 1, projectId, empresaId, revision: 1, estado: "PENDIENTE_CANAL",
        contacto: {
          id: `contact-${suffix}`, canal: "EMAIL_VERIFICADO", destino: `admin-${suffix}@example.invalid`,
          referenciaDesignacion: `designation:${suffix}`, designadoEn: "2026-12-02T14:55:00.000Z",
          verificadoPorUid: `operator-${suffix}`,
        },
      }),
      authorityRoot.collection("challenges").doc(challengeId).set(issueChallenge(challengeId)),
      authorityRoot.collection("challenges").doc(lockedChallengeId).set(issueChallenge(lockedChallengeId)),
    ]);

    await assert.rejects(
      verifier.handle({ uid: cashierUid, empresaId, rol: "vendedor" }, { challengeId, codigo: token }),
      (error: any) => error.code === "permission-denied",
    );
    await assert.rejects(
      verifier.handle({ uid: inactiveUid, empresaId, rol: "admin" }, { challengeId, codigo: token }),
      (error: any) => error.code === "permission-denied",
    );
    await assert.rejects(
      verifier.handle({ uid: neighborUid, empresaId: otherEmpresaId, rol: "admin" }, { challengeId, codigo: token }),
      (error: any) => error.code === "failed-precondition",
    );
    await assert.rejects(
      verifier.handle({ uid: adminUid, empresaId, rol: "admin" }, { challengeId, codigo: token, empresaId }),
      (error: any) => error.code === "invalid-argument",
    );
    assert.equal((await authorityRoot.collection("challenges").doc(challengeId).get()).get("attempts"), 0);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      await assert.rejects(
        verifier.handle({ uid: adminUid, empresaId, rol: "admin" }, { challengeId: lockedChallengeId, codigo: wrongToken }),
        (error: any) => error.code === "failed-precondition",
      );
    }
    const locked = await authorityRoot.collection("challenges").doc(lockedChallengeId).get();
    assert.equal(locked.get("attempts"), 5);
    assert.equal(locked.get("state"), "FAILED");
    assert.equal(locked.get("tokenSha256"), null);

    const result = await verifier.handle({ uid: adminUid, empresaId, rol: "admin" }, { challengeId, codigo: token });
    assert.deepEqual(result, { verified: true, contactId: `contact-${suffix}`, version: 1 });
    const authority = (await authorityRoot.get()).data();
    assert.equal(authority?.contacto.iniciadoPorUid, `operator-${suffix}`);
    assert.equal(authority?.contacto.verificadoPorUid, adminUid);
    assert.equal(authority?.contacto.metodoVerificacion, "SESION_ADMIN_TENANT");
    assert.equal("destino" in authority!.contacto, false);
    assert.equal((await authorityRoot.collection("challenges").doc(challengeId).get()).get("tokenSha256"), null);
    const events = await authorityRoot.collection("events").get();
    const eventText = JSON.stringify(events.docs.map(doc => doc.data()));
    assert.match(eventText, new RegExp(adminUid));
    assert.match(eventText, new RegExp(`operator-${suffix}`));
    assert.doesNotMatch(eventText, new RegExp(token));
    assert.doesNotMatch(eventText, /@example\.invalid/);

    const ports = createVerifiedExportContactPorts({
      repository,
      resolveDestination: async contact => contact.id === `contact-${suffix}` ? `admin-${suffix}@example.invalid` : null,
    });
    const resolved = await ports.resolveVerifiedContact({ project: projectId, tenant: empresaId });
    assert.equal(resolved?.verified, true);
    assert.equal(resolved?.destination, `admin-${suffix}@example.invalid`);
    await assert.rejects(
      verifier.handle({ uid: adminUid, empresaId, rol: "admin" }, { challengeId, codigo: token }),
      (error: any) => error.code === "failed-precondition",
    );

    const productionVerifier = createTenantContactVerificationManager({ db, projectId: "micafe-pos", allowSyntheticWrites: false });
    await assert.rejects(
      productionVerifier.handle({ uid: adminUid, empresaId, rol: "admin" }, { challengeId: "missing", codigo: token }),
      (error: any) => error.code === "failed-precondition",
    );
  } finally {
    const [challenges, versions, events, designationEvents] = await Promise.all([
      authorityRoot.collection("challenges").get(), authorityRoot.collection("versions").get(),
      authorityRoot.collection("events").get(), designationRoot.collection("events").get(),
    ]);
    const batch = db.batch();
    for (const doc of [...challenges.docs, ...versions.docs, ...events.docs, ...designationEvents.docs]) batch.delete(doc.ref);
    batch.delete(authorityRoot); batch.delete(designationRoot); batch.delete(companyRef); batch.delete(otherCompanyRef);
    for (const ref of memberRefs) batch.delete(ref);
    batch.delete(db.collection("membresias").doc(`${otherEmpresaId}_${neighborUid}`));
    await batch.commit();
    await deleteApp(app);
  }
});
