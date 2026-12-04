import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import test from "node:test";
import { deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import {
  CUOTAS_ENTRADA_COLLECTION, ENTRADAS_PUBLICAS_COLLECTION, FACULTAD_ENTRADAS_PUBLICAS,
  lookupPublicPrivacyIntake, submitPublicPrivacyIntake, tramitarEntradaPublicaPrivacidad,
  type IntakeSecurity,
} from "../../functions/src/legal/public-privacy-intake";
import { fechaBogota, sumarHabiles } from "../../functions/src/legal/privacy-calendar";

const host = process.env.FIRESTORE_EMULATOR_HOST;
const syntheticOrigin = "198.51.100.44";

test("public privacy intake: E1-E6, E8-E15, idempotency and transaction rollback", { skip: !host }, async () => {
  assert.match(host ?? "", /^127\.0\.0\.1:\d+$/);
  const suffix = randomUUID();
  const app = initializeApp({ projectId: "demo-legal-acceptance" }, "public-intake-" + suffix);
  const db = getFirestore(app);
  const releaseControl = db.collection("controles_release_privacidad").doc("plazo_reclamos");
  const setMode = async (modo: string) => {
    const commandId = "fixture_control", actorUid = "fixture_actor", evidenciaRef = "fixture";
    const fingerprint = createHash("sha256").update(JSON.stringify([actorUid, commandId, 0, modo, evidenciaRef])).digest("hex");
    await db.runTransaction(async tx => {
      tx.set(releaseControl, { schemaVersion: 1, modo, revision: 1, ultimoComandoId: commandId, actualizadoPorUid: actorUid });
      tx.set(releaseControl.collection("transiciones").doc(commandId), { schemaVersion: 1, commandId, fingerprint, actorUid,
        facultad: "LEGAL_RELEASE_GOBERNAR", origen: modo === "PAUSADO" ? "COMPLETO" : "PAUSADO", destino: modo, revisionAnterior: 0, revision: 1, evidenciaRef, creadoEn: Timestamp.now() });
    });
  };
  const uid = "operador-" + suffix;
  const empresaId = "empresa-" + suffix;
  const clienteId = "cliente-" + suffix;
  const operator = db.collection("saas_operadores").doc(uid);
  const empresa = db.collection("empresas").doc(empresaId);
  const ficha = db.collection("clientes").doc(clienteId);
  const empresaAjenaId = empresaId + "-ajena";
  const clienteAjenoId = clienteId + "-ajeno";
  const empresaAjena = db.collection("empresas").doc(empresaAjenaId);
  const fichaAjena = db.collection("clientes").doc(clienteAjenoId);
  const faculties = [FACULTAD_ENTRADAS_PUBLICAS, "PRIVACIDAD_CONSULTAS_TRAMITAR", "PRIVACIDAD_RECLAMOS_TRAMITAR"];
  const actor = { uid, token: { saas: { operador: true, versionAutorizacion: 1 } } };
  const hmacSecret = randomBytes(48).toString("hex");
  const today = fechaBogota(Date.now());
  const completeToday = today;
  let now = Date.parse(today + "T12:00:00-05:00");
  const security = (): IntakeSecurity => ({ hmacSecret, trustedOrigin: syntheticOrigin, now: () => now });
  const fecha = () => fechaBogota(now);
  const solicitud = (tipo: "CONSULTA" | "RECLAMO" = "CONSULTA", override: Record<string, unknown> = {}) => ({
    submissionKey: randomBytes(16).toString("hex"), accessSecret: randomBytes(32).toString("hex"),
    solicitante: { nombre: "Persona sintética", medioRespuesta: "EMAIL", contacto: "sintetico@example.invalid" },
    tipo, motivo: "ACCESO", descripcion: "Solicitud sintética para prueba de privacidad.", honeypot: "", ...override,
  });
  const submit = (input: unknown, cfg = security()) => submitPublicPrivacyIntake(db, cfg, input);
  const list = () => tramitarEntradaPublicaPrivacidad(db, actor, { accion: "LISTAR_PENDIENTES" }, hmacSecret);
  const promote = (folio: string, data: Record<string, unknown>) => tramitarEntradaPublicaPrivacidad(db, actor,
    { accion: "PROMOVER", folio, commandId: randomUUID(), ...data }, hmacSecret);
  try {
    await setMode("INICIAL");
    await Promise.all([
      operator.set({ uid, estado: "ACTIVO", versionAutorizacion: 1, facultades: [FACULTAD_ENTRADAS_PUBLICAS] }),
      empresa.set({ estado: "activa" }),
      ficha.set({ empresaId, creadoEn: Timestamp.fromMillis(now - 60_000), reclamosPrivacidadAbiertos: 0 }),
      empresaAjena.set({ estado: "activa" }),
      fichaAjena.set({ empresaId: empresaAjenaId, creadoEn: Timestamp.fromMillis(now - 60_000), reclamosPrivacidadAbiertos: 0 }),
    ]);
    await operator.update({ facultades: ["PLATAFORMA_CONSULTAR"] });
    await assert.rejects(list(), /PLATFORM_ACCESS_DENIED/);
    await operator.update({ facultades: [FACULTAD_ENTRADAS_PUBLICAS] });

    // E1: anonymous receipt uses only server-generated time and a random folio.
    const firstInput = solicitud();
    const first = await submit(firstInput);
    assert.equal(first.accepted, true);
    assert.ok(first.receipt?.folio.startsWith("DPS-"));
    assert.equal(first.receipt?.receivedDate, fecha());
    const firstDocs = await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", first.receipt!.folio).get();
    assert.equal(firstDocs.size, 1);
    const firstDoc = firstDocs.docs[0]!;
    assert.ok(firstDoc.get("receivedAt") instanceof Timestamp);
    assert.equal(first.receipt?.receivedAt, firstDoc.get("receivedAt").toDate().toISOString());
    assert.equal(firstDoc.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");
    assert.equal(firstDoc.get("empresaId"), undefined);
    assert.equal(firstDoc.get("clienteId"), undefined);

    // E2: same submission key/secret/body is idempotent; neither secret is stored.
    const repeated = await submit(firstInput);
    assert.equal(repeated.receipt?.folio, first.receipt?.folio);
    const refreshedDoc = (await firstDoc.ref.get()).data()!;
    assert.notEqual(refreshedDoc.accessSecretHmac, firstInput.accessSecret);
    assert.match(String(refreshedDoc.accessSecretHmac ?? refreshedDoc.accessSecretHmac), /^$|^[a-f0-9]{64}$/i);
    assert.equal(refreshedDoc.accessSecret, undefined);
    assert.equal(refreshedDoc.submissionKey, undefined);
    assert.equal(refreshedDoc.payloadHmac?.length, 64);
    assert.equal(refreshedDoc.accessSecretHmac?.length, 64);

    // E3: a conflicting body or secret cannot replace the original idempotency record.
    await assert.rejects(submit({ ...firstInput, descripcion: "Otro cuerpo sintético." }), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);
    await assert.rejects(submit({ ...firstInput, accessSecret: randomBytes(32).toString("hex") }), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);
    assert.equal((await firstDoc.ref.get()).get("descripcion"), "Solicitud sintética para prueba de privacidad.");

    // E4/E9: strict schema, no client tenant/customer IDs, invalid enums and oversized values are rejected.
    await assert.rejects(submit({ ...solicitud(), empresaId }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    await assert.rejects(submit({ ...solicitud(), clienteId }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    await assert.rejects(submit({ ...solicitud(), tipo: "OTHER" }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    await assert.rejects(submit({ ...solicitud(), descripcion: "x".repeat(3001) }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    await assert.rejects(submit(solicitud(), { ...security(), trustedOrigin: null }), /PRIVACIDAD_ENTRADA_ORIGEN_NO_DISPONIBLE/);

    // E5: honeypot writes no domain record; per-origin quota blocks and resets after its window.
    const beforeHoney = (await db.collection(ENTRADAS_PUBLICAS_COLLECTION).get()).size;
    const honey = await submit({ ...solicitud(), honeypot: "spammer" });
    assert.equal(honey.receipt, null);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).get()).size, beforeHoney);
    const fifth = await submit(solicitud());
    assert.ok(fifth.receipt);
    const quotaEdge = await submit(solicitud());
    assert.ok(quotaEdge.receipt);
    await assert.rejects(submit(solicitud()), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);
    now += 16 * 60_000;
    const afterWindow = await submit(solicitud());
    assert.ok(afterWindow.receipt);
    assert.ok((await db.collection(CUOTAS_ENTRADA_COLLECTION).get()).size > 0);

    // E5: the independent global submit ceiling blocks even when every origin is under its own limit.
    const globalSecret = randomBytes(48).toString("hex");
    for (let attempt = 1; attempt <= 100; attempt += 1) {
      await submit(solicitud(), { hmacSecret: globalSecret, trustedOrigin: `198.51.100.${attempt}`, now: () => now });
    }
    await assert.rejects(submit(solicitud(), {
      hmacSecret: globalSecret, trustedOrigin: "203.0.113.1", now: () => now,
    }), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);

    // E6: lookup requires both values and returns only generalized status fields.
    const validLookup = await lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio, accessSecret: first.receipt!.accessSecret });
    assert.equal(validLookup.encontrado, true);
    if (validLookup.encontrado) {
      assert.deepEqual(Object.keys(validLookup).sort(), ["encontrado", "estado", "folio", "receivedAt", "receivedDate", "siguientePaso"].sort());
      assert.equal("descripcion" in validLookup, false);
      assert.equal("solicitante" in validLookup, false);
      assert.equal("empresaId" in validLookup, false);
    }
    const wrongSecret = await lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio, accessSecret: randomBytes(32).toString("hex") });
    const wrongFolio = await lookupPublicPrivacyIntake(db, security(), { folio: "DPS-" + "F".repeat(48), accessSecret: first.receipt!.accessSecret });
    assert.deepEqual(wrongSecret, { encontrado: false });
    assert.deepEqual(wrongFolio, { encontrado: false });
    await assert.rejects(lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    await assert.rejects(lookupPublicPrivacyIntake(db, security(), { folio: "DPS-" + "F".repeat(48) }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    for (let attempt = 0; attempt < 17; attempt += 1) {
      await lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio, accessSecret: randomBytes(32).toString("hex") });
    }
    await assert.rejects(lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio, accessSecret: randomBytes(32).toString("hex") }), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);
    now += 16 * 60_000;
    assert.equal((await lookupPublicPrivacyIntake(db, security(), { folio: first.receipt!.folio, accessSecret: first.receipt!.accessSecret })).encontrado, true);

    // E8: the new queue faculty permits the queue only; destination privilege is separately required.
    const unauthorized = await submit(solicitud("CONSULTA"));
    const missingTarget = promote(unauthorized.receipt!.folio, {
      destino: "CONSULTA", empresaId, consecutivo: "consulta-sin-facultad", identidadRef: "id-ref",
      instruccionRef: "instr-ref", verificacionConfirmada: true,
    });
    await assert.rejects(missingTarget, /PLATFORM_ACCESS_DENIED/);
    assert.equal((await list()).items.length > 0, true);
    await operator.update({ facultades: [] });
    await assert.rejects(list(), /PLATFORM_ACCESS_DENIED/);
    await operator.update({ versionAutorizacion: 2 });
    await assert.rejects(list(), /PLATFORM_ACCESS_DENIED/);
    await operator.update({ versionAutorizacion: 1, facultades: [FACULTAD_ENTRADAS_PUBLICAS] });
    await operator.update({ facultades: faculties });

    // E10: inquiry and queue transition share a transaction and preserve the server receipt date.
    const inquiry = await submit(solicitud("CONSULTA"));
    const inquiryResult = await promote(inquiry.receipt!.folio, {
      destino: "CONSULTA", empresaId, consecutivo: "consulta-" + suffix, identidadRef: "id-ref", instruccionRef: "instr-ref", verificacionConfirmada: true,
    }) as { folio: string; estado: string; caseId: string };
    assert.equal(inquiryResult.estado, "PROMOVIDA");
    const inquiryCase = (await db.collection("privacidad_consultas").doc(inquiryResult.caseId).get()).data()!;
    const inquiryEntry = (await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", inquiry.receipt!.folio).get()).docs[0]!;
    assert.equal(inquiryCase.origenEntradaPublica, inquiry.receipt!.folio);
    assert.equal(inquiryCase.recibidoEn instanceof Timestamp, true);
    assert.equal(inquiryEntry.get("caseId"), inquiryResult.caseId);
    assert.equal(inquiryEntry.get("estado"), "PROMOVIDA");
    assert.equal(inquiryCase.vencimientoRespuesta, sumarHabiles(inquiry.receipt!.receivedDate, 10));

    // E11/E12: claim promotion atomically writes the case, client annotation, counter and queue; concurrent replay is idempotent.
    const noClaimPrivilege = await submit(solicitud("RECLAMO"));
    await operator.update({ facultades: [FACULTAD_ENTRADAS_PUBLICAS, "PRIVACIDAD_CONSULTAS_TRAMITAR"] });
    await assert.rejects(promote(noClaimPrivilege.receipt!.folio, {
      destino: "RECLAMO", empresaId, consecutivo: "claim-without-claim-faculty-" + suffix,
      clienteId, completo: completeToday, motivo: "Reclamo sintético", identidadRef: "id-ref",
      instruccionRef: "instr-ref", trasladoRef: "traslado-ref", verificacionConfirmada: true,
    }), /PLATFORM_ACCESS_DENIED/);
    await operator.update({ facultades: faculties });
    const claim = await submit(solicitud("RECLAMO"));
    const unverifiedClaim = await submit(solicitud("RECLAMO"));
    await assert.rejects(promote(unverifiedClaim.receipt!.folio, {
      destino: "RECLAMO", empresaId, consecutivo: "unverified-" + suffix, clienteId,
      completo: completeToday, motivo: "Reclamo sintético", identidadRef: "id-ref",
      instruccionRef: "instr-ref", trasladoRef: "traslado-ref", verificacionConfirmada: false,
    }), /PRIVACIDAD_ENTRADA_INVALIDA/);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", unverifiedClaim.receipt!.folio).get()).docs[0]!.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");
    const claimData = {
      destino: "RECLAMO", empresaId, consecutivo: "reclamo-" + suffix, clienteId, completo: completeToday,
      motivo: "Corrección de datos", identidadRef: "id-ref", instruccionRef: "instr-ref", trasladoRef: "traslado-ref",
      verificacionConfirmada: true,
    };
    const claimInput = { accion: "PROMOVER", folio: claim.receipt!.folio, commandId: "concurrente-" + suffix, ...claimData };
    await setMode("PAUSADO");
    await assert.rejects(tramitarEntradaPublicaPrivacidad(db, actor, claimInput, hmacSecret), /RECLAMOS_TEMPORALMENTE_PAUSADOS/);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", claim.receipt!.folio).get()).docs[0]!.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");
    await setMode("INICIAL");
    process.env.DUSEMA_RECLAMOS_MODO_AUTORIZADO = "COMPLETO";
    try {
      await assert.rejects(tramitarEntradaPublicaPrivacidad(db, actor, claimInput, hmacSecret), /CONTROL_DESPLIEGUE_NO_COINCIDE/);
    } finally {
      delete process.env.DUSEMA_RECLAMOS_MODO_AUTORIZADO;
    }
    const [claimFirst, claimRetry] = await Promise.all([
      tramitarEntradaPublicaPrivacidad(db, actor, claimInput, hmacSecret),
      tramitarEntradaPublicaPrivacidad(db, actor, claimInput, hmacSecret),
    ]) as [{ caseId: string; estado: string }, { caseId: string; estado: string; idempotente?: boolean }];
    assert.equal(claimFirst.caseId, claimRetry.caseId);
    assert.equal(claimFirst.estado, "PROMOVIDA");
    const claimCaseRef = db.collection("privacidad_reclamos").doc(claimFirst.caseId);
    const claimCase = (await claimCaseRef.get()).data()!;
    const annotationRef = ficha.collection("anotaciones_privacidad").doc(claimFirst.caseId);
    assert.equal(claimCase.origenEntradaPublica, claim.receipt!.folio);
    assert.equal(claimCase.plazoRespuestaVersion, "RECIBO_INICIAL_V2");
    assert.equal((await annotationRef.get()).exists, true);
    assert.equal((await ficha.get()).get("reclamosPrivacidadAbiertos"), 1);
    assert.equal(claimCase.vencimientoRespuesta, sumarHabiles(completeToday, 15));
    assert.equal((await tramitarEntradaPublicaPrivacidad(db, actor, claimInput, hmacSecret) as { caseId: string }).caseId, claimFirst.caseId);
    await assert.rejects(tramitarEntradaPublicaPrivacidad(db, actor, {
      ...claimInput, commandId: "conflictivo-" + suffix, motivo: "Motivo diferente",
    }, hmacSecret), /PRIVACIDAD_ENTRADA_NO_DISPONIBLE/);
    assert.equal((await db.collection("privacidad_reclamos").where("origenEntradaPublica", "==", claim.receipt!.folio).get()).size, 1);

    // E13: invalid/out-of-tenant client reference is not promoted and cannot create a partial case.
    now += 16 * 60_000;
    const invalidClaim = await submit(solicitud("RECLAMO"));
    const invalidClaimId = createHash("sha256").update(JSON.stringify([empresaId, "bad-client-" + suffix])).digest("hex");
    await assert.rejects(promote(invalidClaim.receipt!.folio, {
      ...claimData, consecutivo: "bad-client-" + suffix, clienteId: "no-existe-" + suffix,
    }), /RECLAMO_NO_AUTORIZADO/);
    assert.equal((await db.collection("privacidad_reclamos").doc(invalidClaimId).get()).exists, false);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", invalidClaim.receipt!.folio).get()).docs[0]!.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");

    // E9/E13: a real client belonging to another tenant is rejected without a case or state change.
    const crossTenantEntry = await submit(solicitud("RECLAMO"));
    const crossTenantConsecutivo = "cross-tenant-" + suffix;
    const crossTenantCaseId = createHash("sha256").update(JSON.stringify([empresaId, crossTenantConsecutivo])).digest("hex");
    await assert.rejects(promote(crossTenantEntry.receipt!.folio, {
      ...claimData, consecutivo: crossTenantConsecutivo, clienteId: clienteAjenoId,
    }), /RECLAMO_NO_AUTORIZADO/);
    assert.equal((await db.collection("privacidad_reclamos").doc(crossTenantCaseId).get()).exists, false);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", crossTenantEntry.receipt!.folio).get()).docs[0]!.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");

    // E14: forced error after the shared case writer stages writes rolls back every write.
    now += 16 * 60_000;
    const rollbackEntry = await submit(solicitud("RECLAMO"));
    const rollbackConsecutivo = "rollback-" + suffix;
    const rollbackCaseId = createHash("sha256").update(JSON.stringify([empresaId, rollbackConsecutivo])).digest("hex");
    const failingDb = new Proxy(db, {
      get(target, property) {
        if (property === "runTransaction") return (callback: (tx: FirebaseFirestore.Transaction) => unknown) => target.runTransaction((tx) => {
          const wrapped = new Proxy(tx, {
            get(transaction, member) {
              if (member === "update") return (ref: FirebaseFirestore.DocumentReference, data: FirebaseFirestore.UpdateData<FirebaseFirestore.DocumentData>) => {
                if (ref.path.startsWith(ENTRADAS_PUBLICAS_COLLECTION + "/")) throw new Error("synthetic commit interruption");
                return transaction.update(ref, data);
              };
              const value = Reflect.get(transaction, member, transaction);
              return typeof value === "function" ? value.bind(transaction) : value;
            },
          });
          return callback(wrapped as FirebaseFirestore.Transaction);
        });
        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
    const rollbackInput = {
      accion: "PROMOVER", folio: rollbackEntry.receipt!.folio, commandId: "rollback-" + suffix,
      destino: "RECLAMO", empresaId, consecutivo: rollbackConsecutivo, clienteId, completo: completeToday,
      motivo: "Corrección sintética", identidadRef: "id-ref", instruccionRef: "instr-ref", trasladoRef: "traslado-ref",
      verificacionConfirmada: true,
    };
    await assert.rejects(tramitarEntradaPublicaPrivacidad(failingDb, actor, rollbackInput, hmacSecret), /synthetic commit interruption/);
    assert.equal((await db.collection("privacidad_reclamos").doc(rollbackCaseId).get()).exists, false);
    assert.equal((await ficha.collection("anotaciones_privacidad").doc(rollbackCaseId).get()).exists, false);
    assert.equal((await ficha.get()).get("reclamosPrivacidadAbiertos"), 1);
    assert.equal((await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", rollbackEntry.receipt!.folio).get()).docs[0]!.get("estado"), "RECIBIDA_PENDIENTE_VERIFICACION");
    await setMode("COMPLETO");
    let recovered: { caseId: string; estado: string; idempotente?: boolean };
    try {
      recovered = await tramitarEntradaPublicaPrivacidad(db, actor, rollbackInput, hmacSecret) as typeof recovered;
    } finally {
      await setMode("INICIAL");
    }
    assert.equal(recovered.estado, "PROMOVIDA");
    assert.equal(recovered.caseId, rollbackCaseId);
    assert.equal(recovered.idempotente, false);
    assert.equal((await db.collection("privacidad_reclamos").doc(rollbackCaseId).get()).get("plazoRespuestaVersion"), "RECIBO_COMPLETO_V1");
    assert.equal((await db.collection("privacidad_reclamos").where("origenEntradaPublica", "==", rollbackEntry.receipt!.folio).get()).size, 1);
    assert.equal((await ficha.collection("anotaciones_privacidad").doc(rollbackCaseId).get()).exists, true);
    assert.equal((await ficha.get()).get("reclamosPrivacidadAbiertos"), 2);
    const recoveredEntry = (await db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", rollbackEntry.receipt!.folio).get()).docs[0]!;
    assert.equal(recoveredEntry.get("estado"), "PROMOVIDA");
    assert.equal(recoveredEntry.get("caseId"), rollbackCaseId);

    // E15: no upload, identity-document, email or Storage fields are persisted.
    const persisted = (await firstDoc.ref.get()).data()!;
    assert.equal("attachments" in persisted, false);
    assert.equal("storagePath" in persisted, false);
    assert.equal("identityDocument" in persisted, false);
    assert.equal("emailSentAt" in persisted, false);
    assert.equal(persisted.solicitante.contacto, "sintetico@example.invalid");
    assert.equal((await db.collection(CUOTAS_ENTRADA_COLLECTION).get()).docs.some(doc => JSON.stringify(doc.data()).includes(syntheticOrigin)), false);
  } finally {
    await db.recursiveDelete(releaseControl);
    await deleteApp(app);
  }
});
