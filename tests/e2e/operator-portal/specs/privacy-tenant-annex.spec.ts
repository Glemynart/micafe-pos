import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldPath, getFirestore } from "firebase-admin/firestore";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

const projectId = process.env.OPERATOR_PORTAL_PROJECT_ID ?? "demo-operator-portal";
const expectedProjectId = "micafe-pos-staging";
const stagingOrigin = "https://micafe-pos--micafe-pos-staging.us-central1.hosted.app";
const functionsBaseUrl = process.env.OPERATOR_PORTAL_FUNCTIONS_BASE_URL
  ?? `https://us-central1-${expectedProjectId}.cloudfunctions.net`;
const candidateCodeCommit = process.env.OPERATOR_PORTAL_CANDIDATE_COMMIT?.trim() ?? "";
const stagingFrontendBuildId = process.env.OPERATOR_PORTAL_STAGING_FRONTEND_BUILD_ID?.trim() ?? "";
const stagingRulesetName = process.env.OPERATOR_PORTAL_STAGING_RULESET_NAME?.trim() ?? "";
const stagingAnnexFunctionHash = process.env.OPERATOR_PORTAL_STAGING_ANNEX_FUNCTION_HASH?.trim() ?? "";
const stagingClaimsFunctionHash = process.env.OPERATOR_PORTAL_STAGING_CLAIMS_FUNCTION_HASH?.trim() ?? "";
const firestoreRestBase = `https://firestore.googleapis.com/v1/projects/${expectedProjectId}/databases/(default)/documents`;
const annexFaculty = "LEGAL_TENANT_ANNEX_VERIFY";

const adminApp = getApps().find((app) => app.name === "privacy-tenant-annex-staging")
  ?? initializeApp({ projectId: expectedProjectId }, "privacy-tenant-annex-staging");
const auth = getAuth(adminApp);
const db = getFirestore(adminApp);

type CallableEnvelope<T> = { result?: T; response?: T; error?: { status?: string } };

function monitorStagingErrors(page: Page): () => void {
  const hosts = new Set([new URL(stagingOrigin).hostname, new URL(functionsBaseUrl).hostname]);
  const errors: string[] = [];
  page.on("pageerror", () => errors.push("browser-page-error"));
  page.on("response", (response) => {
    if (hosts.has(new URL(response.url()).hostname) && response.status() >= 500) errors.push("staging-http-5xx");
  });
  page.on("requestfailed", (request) => {
    const url = new URL(request.url());
    const failure = request.failure()?.errorText ?? "unknown";
    if (hosts.has(url.hostname) && !/ERR_ABORTED|aborted/i.test(failure)) {
      errors.push(`staging-request-failed:${url.pathname}:${failure}`);
    }
  });
  return () => expect(errors).toEqual([]);
}

async function firebaseWebApiKey(request: APIRequestContext): Promise<string> {
  const htmlResponse = await request.get(stagingOrigin);
  expect(htmlResponse.status()).toBe(200);
  const html = await htmlResponse.text();
  const scriptSources = [...html.matchAll(/<script[^>]+src=["']([^"']+\.js[^"']*)["']/g)]
    .map((match) => new URL(match[1], stagingOrigin))
    .filter((url) => url.origin === stagingOrigin)
    .map((url) => url.toString());
  const scripts = await Promise.all(scriptSources.map(async (url) => {
    const response = await request.get(url);
    return response.ok() ? response.text() : "";
  }));
  const apiKeys = new Set([html, ...scripts].flatMap((source) =>
    [...source.matchAll(/AIza[0-9A-Za-z_-]{30,}/g)].map((match) => match[0])));
  expect(apiKeys.size, "staging debe exponer exactamente una API key web pública de Firebase").toBe(1);
  return [...apiKeys][0];
}

async function signInSyntheticUser(
  request: APIRequestContext,
  apiKey: string,
  email: string,
  password: string,
): Promise<string> {
  const response = await request.post(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`,
    {
      headers: { Origin: stagingOrigin, Referer: `${stagingOrigin}/` },
      data: { email, password, returnSecureToken: true },
    },
  );
  expect(response.status(), "autenticación Firebase de usuario sintético").toBe(200);
  const body = await response.json() as { idToken?: unknown };
  expect(typeof body.idToken).toBe("string");
  return body.idToken as string;
}

async function callable<T>(
  request: APIRequestContext,
  functionName: string,
  idToken: string,
  data: unknown,
): Promise<T> {
  const response = await request.post(`${functionsBaseUrl}/${functionName}`, {
    headers: { Authorization: `Bearer ${idToken}` },
    data: { data },
  });
  expect(response.status(), `callable ${functionName} debe completar correctamente`).toBe(200);
  const envelope = await response.json() as CallableEnvelope<T>;
  const result = envelope.result ?? envelope.response;
  expect(result, `callable ${functionName} debe devolver un resultado`).toBeDefined();
  return result as T;
}

async function iniciarSesionBackoffice(page: Page, email: string, password: string): Promise<void> {
  await page.goto("/backoffice/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  const contextResponse = page.waitForResponse((response) =>
    response.url().includes("consultarContextoPlataforma") && response.status() === 200);
  await page.getByRole("button", { name: "Ingresar al Backoffice" }).click();
  await contextResponse;
}

async function deleteMatching(query: FirebaseFirestore.Query): Promise<void> {
  const matches = await query.get();
  if (matches.empty) return;
  const batch = db.batch();
  for (const document of matches.docs) batch.delete(document.ref);
  await batch.commit();
}

test("ADR-SAAS-116: smoke autenticado de anexo tenant, aislado y reversible en staging", async ({ page, request, browser }, testInfo) => {
  test.skip(projectId !== expectedProjectId, "Este smoke solo puede escribir datos sintéticos en micafe-pos-staging.");
  expect(functionsBaseUrl).toBe(`https://us-central1-${expectedProjectId}.cloudfunctions.net`);
  expect(candidateCodeCommit, "Indica el SHA exacto del commit de App Hosting que se está probando").toMatch(/^[a-f0-9]{40}$/i);
  expect(stagingFrontendBuildId, "Indica el ID del build de App Hosting de staging").toMatch(/^build-\d{4}-\d{2}-\d{2}-\d{3}$/);
  expect(stagingRulesetName, "Indica el Ruleset activo de micafe-pos-staging").toMatch(/^projects\/micafe-pos-staging\/rulesets\/[a-f0-9-]{36}$/i);
  expect(stagingAnnexFunctionHash, "Indica el hash activo de las Functions de anexo tenant").toMatch(/^[a-f0-9]{40}$/i);
  expect(stagingClaimsFunctionHash, "Indica el hash activo de las Functions de reclamos").toMatch(/^[a-f0-9]{40}$/i);

  const assertNoStagingErrors = monitorStagingErrors(page);
  const apiKey = await firebaseWebApiKey(request);
  const suffix = randomUUID().replaceAll("-", "");
  const empresaA = `tenant_annex_smoke_${suffix}`;
  const empresaB = `tenant_annex_neighbor_${suffix}`;
  const uidA = `tenant-annex-admin-${suffix}`;
  const uidB = `tenant-annex-neighbor-${suffix}`;
  const verifierUid = `tenant-annex-verifier-${suffix}`;
  const deniedUid = `tenant-annex-no-faculty-${suffix}`;
  const emailA = `tenant-annex-admin-${suffix}@e2e.local`;
  const emailB = `tenant-annex-neighbor-${suffix}@e2e.local`;
  const verifierEmail = `tenant-annex-verifier-${suffix}@e2e.local`;
  const deniedEmail = `tenant-annex-denied-${suffix}@e2e.local`;
  const password = `Staging-${suffix.slice(0, 10)}-E2E!`;
  const companyName = `Comercio Sintético ${suffix.slice(0, 8)}`;
  const contactId = `contact-${suffix}`;
  const designatedAtDate = new Date(Date.now() - 5 * 60_000);
  designatedAtDate.setSeconds(0, 0);
  const designatedAt = designatedAtDate.toISOString();
  const declarationRequestId = randomUUID();
  const commandIds: string[] = [declarationRequestId];
  const companyRefs = [db.collection("empresas").doc(empresaA), db.collection("empresas").doc(empresaB)];
  const sensitiveRefs = [
    db.collection("saas_legal_tenant_annex_declarations").doc(empresaA),
    db.collection("saas_legal_tenant_annex_declarations").doc(empresaB),
    db.collection("saas_legal_tenant_annexes").doc(empresaA),
    db.collection("saas_legal_tenant_annexes").doc(empresaB),
    db.collection("saas_export_contact_authorities").doc(empresaA),
    db.collection("saas_export_contact_designations").doc(empresaA),
    db.collection("suscripciones").doc(empresaA),
    db.collection("saas_operadores").doc(verifierUid),
    db.collection("saas_operadores").doc(deniedUid),
  ];
  const createdAuthUids: string[] = [];
  const createdRefs: FirebaseFirestore.DocumentReference[] = [];
  const evidence: Record<string, unknown> = {
    environment: "STAGING_SYNTHETIC_ONLY",
    projectId: expectedProjectId,
    frontendOrigin: stagingOrigin,
    functionsBaseUrl,
    candidateCodeCommit,
    runtime: {
      appHostingBuildId: stagingFrontendBuildId,
      firestoreRulesetName: stagingRulesetName,
      annexFunctionsHash: stagingAnnexFunctionHash,
      claimsFunctionsHash: stagingClaimsFunctionHash,
    },
    scenarios: [] as Array<{ name: string; result: "PASS" | "FAIL" }>,
    productionTouched: false,
    realAcceptanceCreated: false,
    realDataUsed: false,
    emailsSent: false,
    storageChanged: false,
    syntheticDataCleanupVerified: false,
  };
  const scenarios = evidence.scenarios as Array<{ name: string; result: "PASS" | "FAIL" }>;
  const markPass = (name: string) => scenarios.push({ name, result: "PASS" });

  try {
    const preexisting = await Promise.all([...companyRefs, ...sensitiveRefs].map((ref) => ref.get()));
    expect(preexisting.every((document) => !document.exists), "los IDs de fixtures sintéticos no deben colisionar").toBe(true);

    const passwordA = `${password}A`;
    const passwordB = `${password}B`;
    const verifierPassword = `${password}V`;
    const deniedPassword = `${password}N`;
    for (const user of [
      { uid: uidA, email: emailA, password: passwordA, displayName: "Admin tenant sintético" },
      { uid: uidB, email: emailB, password: passwordB, displayName: "Admin tenant vecino sintético" },
      { uid: verifierUid, email: verifierEmail, password: verifierPassword, displayName: "Verificador legal sintético" },
      { uid: deniedUid, email: deniedEmail, password: deniedPassword, displayName: "Operador sin facultad sintético" },
    ]) {
      await auth.createUser(user);
      createdAuthUids.push(user.uid);
    }
    await Promise.all([
      auth.setCustomUserClaims(uidA, { empresaId: empresaA, rol: "admin" }),
      auth.setCustomUserClaims(uidB, { empresaId: empresaB, rol: "admin" }),
      auth.setCustomUserClaims(verifierUid, { saas: { operador: true, versionAutorizacion: 1, facultades: [annexFaculty] } }),
      auth.setCustomUserClaims(deniedUid, { saas: { operador: true, versionAutorizacion: 1, facultades: ["PLATAFORMA_CONSULTAR"] } }),
    ]);

    const companyData = (empresaId: string, name: string) => ({
      empresaId, nombreComercial: name, estado: "activa", vertical: "BODEGA",
    });
    const subscription = db.collection("suscripciones").doc(empresaA);
    const membershipA = db.collection("membresias").doc(`${empresaA}_${uidA}`);
    const membershipB = db.collection("membresias").doc(`${empresaB}_${uidB}`);
    const subscriptionData = {
      empresaId: empresaA, planId: "mvp_comercial", planVersion: 1, estado: "active",
      periodoInicio: "2026-01-01", periodoFin: "2099-12-31", revision: 1, schemaVersion: 1,
      snapshotContrato: {
        schemaVersion: 1, planId: "mvp_comercial", planVersion: 1, codigoPlan: "MVP_COMERCIAL",
        periodicidad: "ANUAL", precio: { importe: 1000, moneda: "COP" },
        capacidades: ["sell", "inventory"], limites: {}, sedeConceptual: { cantidad: 1 }, fiscalidad: null,
        vigencia: { inicio: "2026-01-01", fin: "2099-12-31" },
      },
    };
    const designationDate = designatedAt;
    const authority = db.collection("saas_export_contact_authorities").doc(empresaA);
    const designation = db.collection("saas_export_contact_designations").doc(empresaA);
    const verifierRecord = db.collection("saas_operadores").doc(verifierUid);
    const deniedRecord = db.collection("saas_operadores").doc(deniedUid);
    for (const [ref, data] of [
      [companyRefs[0], companyData(empresaA, companyName)],
      [companyRefs[1], companyData(empresaB, `Tenant vecino sintético ${suffix.slice(0, 8)}`)],
      [membershipA, { empresaId: empresaA, uid: uidA, rol: "admin", estado: "activa", activo: true, permisos: [] }],
      [membershipB, { empresaId: empresaB, uid: uidB, rol: "admin", estado: "activa", activo: true, permisos: [] }],
      [subscription, subscriptionData],
      [authority, {
        schemaVersion: 1, projectId: expectedProjectId, empresaId: empresaA, revision: 1, estado: "ACTIVO",
        contacto: {
          id: contactId, version: 1, designacionVersion: 1, canal: "EMAIL_VERIFICADO",
          designacionRef: "REF-DESIGNACION-E2E", pruebaCanalRef: "REF-CANAL-E2E",
          designadoEn: designationDate, verificadoEn: new Date().toISOString(),
          iniciadoPorUid: verifierUid, verificadoPorUid: uidA, metodoVerificacion: "SESION_ADMIN_TENANT",
        },
      }],
      [designation, {
        schemaVersion: 1, projectId: expectedProjectId, empresaId: empresaA, revision: 1, estado: "ACTIVO",
        canalVerificadoEn: new Date().toISOString(),
        contacto: {
          id: contactId, canal: "EMAIL_VERIFICADO", destino: `synthetic-${suffix}@example.invalid`,
          referenciaDesignacion: "REF-DESIGNACION-E2E", designadoEn: designationDate,
          verificadoPorUid: uidA,
        },
      }],
      [verifierRecord, { uid: verifierUid, estado: "ACTIVO", versionAutorizacion: 1, facultades: [annexFaculty] }],
      [deniedRecord, { uid: deniedUid, estado: "ACTIVO", versionAutorizacion: 1, facultades: ["PLATAFORMA_CONSULTAR"] }],
    ] as Array<[FirebaseFirestore.DocumentReference, Record<string, unknown>]>) {
      await ref.create(data);
      createdRefs.push(ref);
    }

    const [tokenA, tokenB, verifierToken, deniedToken] = await Promise.all([
      signInSyntheticUser(request, apiKey, emailA, passwordA),
      signInSyntheticUser(request, apiKey, emailB, passwordB),
      signInSyntheticUser(request, apiKey, verifierEmail, verifierPassword),
      signInSyntheticUser(request, apiKey, deniedEmail, deniedPassword),
    ]);
    const initialState = await callable<{ estado: string; empresaId: string }>(
      request, "consultarDeclaracionAnexoTenant", tokenA, {},
    );
    expect(initialState).toMatchObject({ estado: "NO_DECLARADA", empresaId: empresaA });
    markPass("autenticación sintética y consulta de estado del tenant");

    const privateRead = await request.get(
      `${firestoreRestBase}/saas_legal_tenant_annex_declarations/${empresaA}?key=${encodeURIComponent(apiKey)}`,
      { headers: { Authorization: `Bearer ${tokenA}`, Origin: stagingOrigin, Referer: `${stagingOrigin}/` } },
    );
    expect(privateRead.status(), "Rules debe negar la lectura directa de la ficha privada").toBe(403);
    markPass("Firestore Rules bloquea lectura directa del expediente privado");

    const declaration = {
      requestId: declarationRequestId,
      expectedRevision: 0,
      nombreComercial: companyName,
      tipoPersona: "JURIDICA",
      referenciaDesignacion: "REF-DESIGNACION-E2E",
      designadoEn: designatedAt,
      referenciaInstrucciones: "REF-INSTRUCCIONES-E2E",
      titulares: ["CLIENTES", "PROVEEDORES"],
      categoriasDatos: ["IDENTIFICACION_Y_CONTACTO", "CREDITO_Y_COBROS"],
      finalidades: ["OPERAR_EL_POS", "GESTIONAR_CUENTAS_POR_COBRAR"],
      instruccionSalida: "DEVOLVER_Y_SOLICITAR_SUPRESION",
      confirmoInstrucciones: true,
    };
    const declared = await callable<{ estado: string; revision: number; idempotente: boolean }>(
      request, "declararAnexoTenantSaas", tokenA, declaration,
    );
    expect(declared).toMatchObject({ estado: "PENDIENTE_VERIFICACION", revision: 1, idempotente: false });
    const replay = await callable<{ idempotente: boolean }>(request, "declararAnexoTenantSaas", tokenA, declaration);
    expect(replay.idempotente).toBe(true);
    const declarationVersions = await db.collection("saas_legal_tenant_annex_declarations").doc(empresaA).collection("versions").get();
    expect(declarationVersions.size).toBe(1);
    markPass("declaración pendiente, vinculación a instrucciones e idempotencia");

    const neighborState = await callable<{ estado: string; empresaId: string }>(
      request, "consultarDeclaracionAnexoTenant", tokenB, {},
    );
    expect(neighborState).toMatchObject({ estado: "NO_DECLARADA", empresaId: empresaB });
    expect(JSON.stringify(neighborState)).not.toContain(empresaA);
    const neighborPrivateRead = await request.get(
      `${firestoreRestBase}/saas_legal_tenant_annex_declarations/${empresaA}?key=${encodeURIComponent(apiKey)}`,
      { headers: { Authorization: `Bearer ${tokenB}`, Origin: stagingOrigin, Referer: `${stagingOrigin}/` } },
    );
    expect(neighborPrivateRead.status()).toBe(403);
    markPass("aislamiento tenant: el vecino no consulta ni lee la declaración ajena");

    const deniedList = await request.post(`${functionsBaseUrl}/listarDeclaracionesAnexoTenantSaas`, {
      headers: { Authorization: `Bearer ${deniedToken}` }, data: { data: {} },
    });
    expect(deniedList.status(), "la función debe denegar al operador sin facultad específica").toBe(403);
    markPass("la callable deniega al operador sin facultad específica");

    const listed = await callable<Array<{ empresaId: string; estado: string }>>(
      request, "listarDeclaracionesAnexoTenantSaas", verifierToken, {},
    );
    expect(listed.some((item) => item.empresaId === empresaA && item.estado === "PENDIENTE_VERIFICACION")).toBe(true);
    markPass("listado privado visible únicamente al verificador facultado");

    await iniciarSesionBackoffice(page, verifierEmail, verifierPassword);
    await page.goto("/backoffice/anexos-tenant");
    await expect(page.getByRole("heading", { name: "Verificación de anexos por tenant" })).toBeVisible();
    const card = page.locator("article").filter({ hasText: companyName });
    await expect(card).toBeVisible();
    await expect(card).toContainText("REF-INSTRUCCIONES-E2E");
    markPass("UI de Backoffice inicia sesión y muestra la declaración sintética");
    page.on("request", (networkRequest) => {
      const url = networkRequest.url();
      if (!url.includes("verificarAnexoTenantSaas") && !url.includes("revocarVerificacionAnexoTenantSaas")) return;
      try {
        const requestId = (JSON.parse(networkRequest.postData() ?? "{}") as { data?: { requestId?: unknown } }).data?.requestId;
        if (typeof requestId === "string") commandIds.push(requestId);
      } catch {
        // La evidencia no conserva payloads; solo retiene IDs efímeros para limpiar comandos sintéticos.
      }
    });

    const localDateTime = await page.evaluate((iso) => {
      const date = new Date(iso);
      const pad = (value: number) => String(value).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }, designatedAt);
    await card.getByLabel("Referencia de identidad").fill("REF-IDENTIDAD-E2E");
    await card.getByLabel("Nombre comercial confirmado en la fuente").fill(companyName);
    await card.getByLabel("Tipo de persona confirmado").selectOption("JURIDICA");
    await card.getByLabel("Referencia de representación").fill("REF-DESIGNACION-E2E");
    await card.getByLabel("Fuente de representación").selectOption("DESIGNACION_AUTORIZADA");
    await card.getByLabel("Fecha de designación confirmada").fill(localDateTime);
    await card.getByLabel("Versión del registro de subencargados").fill("1");
    await card.getByLabel("Versión de conservación y respaldos").fill("1");
    await card.getByLabel("SHA-256 de conservación").fill("a".repeat(64));
    await card.getByLabel("Referencia de respaldo/retención").fill("REF-RESPALDO-E2E");
    await card.getByLabel("Versión de controles de seguridad").fill("1");
    await card.getByLabel("SHA-256 de controles").fill("b".repeat(64));
    await card.getByLabel("Referencia de controles").fill("REF-CONTROLES-E2E");
    await card.getByLabel("id", { exact: true }).fill("google-firebase");
    await card.getByLabel("producto", { exact: true }).fill("Firebase");
    await card.getByLabel("finalidad", { exact: true }).fill("Almacenamiento y ejecución sintéticos");
    await card.getByLabel("País ISO-2").fill("US");
    await card.getByLabel("Ref. instrumento").fill("REF-INSTRUMENTO-E2E");
    for (const confirmation of [
      "Verifiqué identidad contra la fuente indicada.",
      "Verifiqué la representación y fecha de designación.",
      "Constaté que las instrucciones corresponden a la declaración del negocio.",
      "Verifiqué el registro de subencargados y países para el servicio aplicable.",
      "Verifiqué conservación, respaldos y sus referencias.",
      "Verifiqué los controles de seguridad y su referencia.",
    ]) await card.getByLabel(confirmation).check();
    await card.getByRole("button", { name: "Verificar y crear versión" }).click();
    await expect(page.locator('p[role="status"]')).toContainText("Ficha verificada");
    const verified = await db.collection("saas_legal_tenant_annexes").doc(empresaA).get();
    expect(verified.data()).toMatchObject({ estado: "VERIFICADO", empresaId: empresaA, revision: 2 });
    const annexVersions = await db.collection("saas_legal_tenant_annexes").doc(empresaA).collection("versions").get();
    expect(annexVersions.size).toBe(2);
    expect(annexVersions.docs.find((document) => document.id === "v000002")?.get("sha256")).toMatch(/^[a-f0-9]{64}$/);
    expect((await db.collection("saas_legal_tenant_annex_declarations").doc(empresaA).get()).get("estado")).toBe("VERIFICADO");
    markPass("verificación independiente crea snapshot versionado con identidad cotejada");
    await page.screenshot({ path: testInfo.outputPath("tenant-annex-verified-synthetic.png"), fullPage: true });

    const deniedContext = await browser.newContext({ baseURL: stagingOrigin });
    const deniedPage = await deniedContext.newPage();
    try {
      await iniciarSesionBackoffice(deniedPage, deniedEmail, deniedPassword);
      await deniedPage.goto("/backoffice/anexos-tenant");
      await expect(deniedPage.getByText("Tu operador no tiene la facultad específica para verificar anexos de tratamiento.")).toBeVisible();
      markPass("Backoffice oculta la función a un operador sin la facultad dedicada");
    } finally {
      await deniedContext.close();
    }

    await card.getByLabel("Motivo").selectOption("INSTRUCCION_REEMPLAZADA");
    await card.getByLabel("Confirmo que esta ficha ya no debe considerarse verificada. La revocación conservará el historial.").check();
    await card.getByRole("button", { name: "Revocar verificación" }).click();
    await expect(page.locator('p[role="status"]')).toContainText("Verificación revocada");
    expect((await db.collection("saas_legal_tenant_annexes").doc(empresaA).get()).get("estado")).toBe("REVOCADO");
    expect((await db.collection("saas_legal_tenant_annex_declarations").doc(empresaA).get()).get("estado")).toBe("REVOCADO");
    expect((await db.collection("saas_legal_tenant_annexes").doc(empresaA).collection("versions").get()).size).toBe(3);
    markPass("revocación conserva las tres versiones y actualiza el estado activo");

    expect((await db.collection("empresas").doc(empresaA).collection("aceptacionesLegales").get()).empty).toBe(true);
    expect((await db.collection("saas_legal_release_controls").doc(empresaA).get()).exists).toBe(false);
    markPass("el smoke no crea aceptación contractual ni activa el release");
    assertNoStagingErrors();
  } finally {
    const tenantAnnexRef = db.collection("saas_legal_tenant_annexes").doc(empresaA);
    const declarationRef = db.collection("saas_legal_tenant_annex_declarations").doc(empresaA);
    const tenantNeighborAnnexRef = db.collection("saas_legal_tenant_annexes").doc(empresaB);
    const declarationNeighborRef = db.collection("saas_legal_tenant_annex_declarations").doc(empresaB);
    await Promise.all([
      db.recursiveDelete(tenantAnnexRef),
      db.recursiveDelete(declarationRef),
      db.recursiveDelete(tenantNeighborAnnexRef),
      db.recursiveDelete(declarationNeighborRef),
      db.recursiveDelete(db.collection("empresas").doc(empresaA)),
      db.recursiveDelete(db.collection("empresas").doc(empresaB)),
      db.recursiveDelete(db.collection("suscripciones").doc(empresaA)),
      db.collection("membresias").doc(`${empresaA}_${uidA}`).delete().catch(() => undefined),
      db.collection("membresias").doc(`${empresaB}_${uidB}`).delete().catch(() => undefined),
      db.collection("saas_export_contact_authorities").doc(empresaA).delete().catch(() => undefined),
      db.collection("saas_export_contact_designations").doc(empresaA).delete().catch(() => undefined),
      db.collection("saas_legal_release_controls").doc(empresaA).delete().catch(() => undefined),
      deleteMatching(db.collection("saas_legal_tenant_annex_commands").where("empresaId", "==", empresaA)),
      ...commandIds.map((requestId) => db.collection("saas_legal_tenant_annex_commands").doc(`${empresaA}_${requestId}`).delete().catch(() => undefined)),
      ...createdRefs.map((ref) => ref.delete().catch(() => undefined)),
    ]);

    await Promise.all([
      deleteMatching(db.collection("saas_auditoria_obligaciones").where("evidencia.empresaObjetivoId", "==", empresaA)),
      deleteMatching(db.collection("saas_auditoria").where("empresaObjetivoId", "==", empresaA)),
      deleteMatching(db.collection("saas_auditoria_obligaciones").where(new FieldPath("evidencia", "actor", "uid"), "in", [uidA, uidB, verifierUid, deniedUid])),
      deleteMatching(db.collection("saas_auditoria").where(new FieldPath("actor", "uid"), "in", [uidA, uidB, verifierUid, deniedUid])),
    ]);
    await Promise.all(createdAuthUids.map((uid) => auth.deleteUser(uid).catch(() => undefined)));

    const remaining = await Promise.all([
      ...companyRefs.map((ref) => ref.get()),
      ...sensitiveRefs.map((ref) => ref.get()),
      db.collection("membresias").doc(`${empresaA}_${uidA}`).get(),
      db.collection("membresias").doc(`${empresaB}_${uidB}`).get(),
      db.collection("saas_auditoria_obligaciones").where("evidencia.empresaObjetivoId", "==", empresaA).get(),
      db.collection("saas_auditoria").where("empresaObjetivoId", "==", empresaA).get(),
      db.collection("saas_auditoria_obligaciones").where(new FieldPath("evidencia", "actor", "uid"), "in", [uidA, uidB, verifierUid, deniedUid]).get(),
      db.collection("saas_auditoria").where(new FieldPath("actor", "uid"), "in", [uidA, uidB, verifierUid, deniedUid]).get(),
      db.collection("saas_legal_tenant_annex_commands").where("empresaId", "==", empresaA).get(),
    ]);
    const authRemaining = await Promise.all(createdAuthUids.map(async (uid) => {
      try { await auth.getUser(uid); return true; }
      catch (error) {
        if ((error as { code?: string }).code === "auth/user-not-found") return false;
        throw error;
      }
    }));
    const cleanupVerified = remaining.every((snapshot) =>
      "exists" in snapshot ? !snapshot.exists : "empty" in snapshot && snapshot.empty,
    ) && authRemaining.every((exists) => !exists);
    evidence.syntheticDataCleanupVerified = cleanupVerified;
    expect(cleanupVerified, "deben retirarse solo los registros sintéticos creados por esta prueba").toBe(true);
    const evidencePath = testInfo.outputPath("tenant-annex-smoke.json");
    await mkdir(dirname(evidencePath), { recursive: true });
    await writeFile(evidencePath, JSON.stringify(evidence, null, 2), "utf8");
    await testInfo.attach("tenant-annex-smoke.json", {
      body: Buffer.from(JSON.stringify(evidence, null, 2)),
      contentType: "application/json",
    });
  }
});
