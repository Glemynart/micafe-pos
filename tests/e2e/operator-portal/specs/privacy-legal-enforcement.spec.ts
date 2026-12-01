import { randomUUID } from "node:crypto";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { expect, test } from "@playwright/test";

const projectId = process.env.OPERATOR_PORTAL_PROJECT_ID ?? "demo-operator-portal";
const stagingHost = "https://micafe-pos--micafe-pos-staging.us-central1.hosted.app";
const adminApp = getApps().find((app) => app.name === "privacy-legal-enforcement-staging")
  ?? initializeApp({ projectId }, "privacy-legal-enforcement-staging");
const db = getFirestore(adminApp);

test("un control EXIGIBLE incompleto oculta eventos públicos sin bloquear un tenant vecino", async ({ request }, testInfo) => {
  test.skip(projectId !== "micafe-pos-staging", "Este smoke solo puede escribir fixtures en staging.");

  const suffix = randomUUID().replaceAll("-", "");
  const empresaId = `tenant_legal_smoke_${suffix}`;
  const vecinoId = `tenant_legal_neighbor_${suffix}`;
  const slug = `legal-smoke-${suffix}`;
  const vecinoSlug = `legal-neighbor-${suffix}`;
  const eventoId = `legal_smoke_${suffix}`;
  const eventoVecinoId = `legal_neighbor_${suffix}`;
  const tituloSecreto = `Evento privado sintético ${suffix}`;
  const tituloVecino = `Evento vecino sintético ${suffix}`;
  const evidence: Record<string, unknown> = {
    environment: projectId,
    synthetic: true,
    created: { tenant: false, neighbor: false, control: false, event: false, neighborEvent: false },
    targetRouteStatus: null,
    neighborRouteStatus: null,
    cleanupVerified: false,
  };

  try {
    await db.collection("empresas").doc(empresaId).create({
      empresaId,
      slug,
      nombreComercial: "Tenant sintético de smoke legal",
      estado: "activa",
      vertical: "BODEGA",
    });
    (evidence.created as Record<string, boolean>).tenant = true;

    await db.collection("empresas").doc(vecinoId).create({
      empresaId: vecinoId,
      slug: vecinoSlug,
      nombreComercial: "Tenant vecino sintético de smoke legal",
      estado: "activa",
      vertical: "BODEGA",
    });
    (evidence.created as Record<string, boolean>).neighbor = true;

    await db.collection("eventos").doc(eventoId).create({
      empresaId,
      titulo: tituloSecreto,
      descripcion: "Contenido sintético que no debe salir sin aceptación vigente.",
      fecha: "2099-01-01",
      hora: "10:00",
      categoria: "Prueba",
      activo: true,
    });
    (evidence.created as Record<string, boolean>).event = true;

    await db.collection("eventos").doc(eventoVecinoId).create({
      empresaId: vecinoId,
      titulo: tituloVecino,
      descripcion: "Evento vecino sintético para comprobar aislamiento.",
      fecha: "2099-01-02",
      hora: "11:00",
      categoria: "Prueba",
      activo: true,
    });
    (evidence.created as Record<string, boolean>).neighborEvent = true;

    // Draft bundle plus an incomplete active control must fail closed; this does
    // not publish documents or record an acceptance for any tenant.
    await db.collection("saas_legal_release_controls").doc(empresaId).create({
      schemaVersion: 1,
      empresaId,
      estado: "EXIGIBLE",
      revision: 1,
    });
    (evidence.created as Record<string, boolean>).control = true;

    const response = await request.get(`${stagingHost}/api/public/eventos?slug=${encodeURIComponent(slug)}`);
    evidence.targetRouteStatus = response.status();
    expect(response.status()).toBe(404);
    const body = await response.json() as { error?: string };
    expect(body.error).toBe("Empresa no encontrada");
    expect(JSON.stringify(body)).not.toContain(empresaId);
    expect(JSON.stringify(body)).not.toContain(tituloSecreto);

    const neighborResponse = await request.get(`${stagingHost}/api/public/eventos?slug=${encodeURIComponent(vecinoSlug)}`);
    evidence.neighborRouteStatus = neighborResponse.status();
    expect(neighborResponse.status()).toBe(200);
    const neighborBody = await neighborResponse.json() as { eventos?: Array<{ titulo?: string }> };
    expect(neighborBody.eventos?.map((event) => event.titulo)).toEqual([tituloVecino]);
    expect(JSON.stringify(neighborBody)).not.toContain(empresaId);
    expect(JSON.stringify(neighborBody)).not.toContain(tituloSecreto);
  } finally {
    const created = evidence.created as Record<string, boolean>;
    const cleanup: Promise<unknown>[] = [];
    if (created.control) cleanup.push(db.collection("saas_legal_release_controls").doc(empresaId).delete());
    if (created.event) cleanup.push(db.collection("eventos").doc(eventoId).delete());
    if (created.neighborEvent) cleanup.push(db.collection("eventos").doc(eventoVecinoId).delete());
    if (created.tenant) cleanup.push(db.collection("empresas").doc(empresaId).delete());
    if (created.neighbor) cleanup.push(db.collection("empresas").doc(vecinoId).delete());
    await Promise.all(cleanup);
    const remaining = await Promise.all([
      db.collection("saas_legal_release_controls").doc(empresaId).get(),
      db.collection("eventos").doc(eventoId).get(),
      db.collection("empresas").doc(empresaId).get(),
      db.collection("eventos").doc(eventoVecinoId).get(),
      db.collection("empresas").doc(vecinoId).get(),
    ]);
    evidence.cleanupVerified = remaining.every((snapshot) => !snapshot.exists);
    expect(evidence.cleanupVerified).toBe(true);
    await testInfo.attach("legal-enforcement-staging.json", {
      body: Buffer.from(JSON.stringify(evidence, null, 2)),
      contentType: "application/json",
    });
  }
});
