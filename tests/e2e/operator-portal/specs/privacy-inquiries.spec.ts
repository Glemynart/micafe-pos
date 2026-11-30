import { createHash } from "node:crypto";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { test, expect, type APIRequestContext, type Page } from "@playwright/test";
import { PRIVACY_CALENDAR_VERSION, sumarHabiles } from "../../../../functions/src/legal/privacy-calendar";

const projectId = process.env.OPERATOR_PORTAL_PROJECT_ID ?? "demo-operator-portal";
const functionsBaseUrl = process.env.OPERATOR_PORTAL_FUNCTIONS_BASE_URL
  ?? `http://127.0.0.1:5001/${projectId}/us-central1`;
const adminApp = getApps().find((app) => app.name === "privacy-inquiries-e2e")
  ?? initializeApp({ projectId }, "privacy-inquiries-e2e");
const auth = getAuth(adminApp);
const db = getFirestore(adminApp);

function fechaBogota(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function idCaso(empresaId: string, consecutivo: string): string {
  return createHash("sha256").update(JSON.stringify([empresaId, consecutivo])).digest("hex");
}

async function iniciarSesion(page: Page, email: string, password: string): Promise<string> {
  const contextRequest = page.waitForRequest((candidate) => candidate.url().includes("consultarContextoPlataforma"));
  await page.goto("/backoffice/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill(password);
  await Promise.all([
    page.waitForResponse((response) => response.url().includes("consultarContextoPlataforma") && response.status() === 200),
    page.getByRole("button", { name: "Ingresar al Backoffice" }).click(),
  ]);
  const authorization = (await contextRequest).headers()["authorization"] ?? "";
  expect(authorization).toMatch(/^Bearer\s+\S+$/);
  return authorization;
}

async function rechazarCallable(
  request: APIRequestContext,
  authorization: string,
  endpoint: string,
  data: Record<string, string | boolean>,
) {
  const response = await request.post(`${functionsBaseUrl}/${endpoint}`, {
    headers: { authorization, "content-type": "application/json" },
    data: { data },
  });
  expect(response.status()).toBe(403);
  const body = await response.json() as { error?: { status?: string } };
  expect(body.error?.status).toBe("PERMISSION_DENIED");
}

function monitorearIntegracion(page: Page): () => void {
  const hosts = new Set(["micafe-pos--micafe-pos-staging.us-central1.hosted.app", new URL(functionsBaseUrl).hostname]);
  const errors: string[] = [];
  page.on("pageerror", () => errors.push("browser-page-error"));
  page.on("response", response => {
    if (hosts.has(new URL(response.url()).hostname) && response.status() >= 500) errors.push("staging-http-5xx");
  });
  page.on("requestfailed", request => {
    const url = new URL(request.url());
    const failure = request.failure()?.errorText ?? "unknown";
    if (hosts.has(url.hostname) && !/ERR_ABORTED|aborted/i.test(failure)) {
      errors.push(`staging-request-failed:${url.pathname}:${failure}`);
    }
  });
  return () => expect(errors).toEqual([]);
}

async function existeUsuarioAuth(uid: string): Promise<boolean> {
  try {
    await auth.getUser(uid);
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "auth/user-not-found") return false;
    throw error;
  }
}

test("Backoffice separa consultas y reclamos, calcula plazo, responde y restringe facultades", async ({ browser, request }, testInfo) => {
  const suffix = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const empresaId = `tenant_inquiry_${suffix}`;
  const consecutivo = `e2e-inquiry-${suffix}`;
  const casoId = idCaso(empresaId, consecutivo);
  const fecha = fechaBogota();
  const vencimiento = sumarHabiles(fecha, 10, PRIVACY_CALENDAR_VERSION);
  const queryUid = `operator_inquiry_${suffix}`;
  const queryEmail = `operator-inquiry-${suffix}@e2e.local`;
  const queryPassword = `E2e-${suffix}-Inquiry`;
  const claimsUid = `operator_claims_${suffix}`;
  const claimsEmail = `operator-claims-${suffix}@e2e.local`;
  const claimsPassword = `E2e-${suffix}-Claims`;
  const operatorFacultyVersion = 1;
  const inquiryPermission = "PRIVACIDAD_CONSULTAS_TRAMITAR";
  const claimsPermission = "PRIVACIDAD_RECLAMOS_TRAMITAR";
  const requestReference = `answer-${suffix}`;
  let createdQueryUser = false;
  let createdClaimsUser = false;
  const queryContext = await browser.newContext();
  const claimsContext = await browser.newContext();
  const queryPage = await queryContext.newPage();
  const claimsPage = await claimsContext.newPage();
  const assertNoQueryIntegrationErrors = monitorearIntegracion(queryPage);
  const assertNoClaimsIntegrationErrors = monitorearIntegracion(claimsPage);

  try {
    await db.collection("empresas").doc(empresaId).set({ empresaId, nombreComercial: "Fixture consulta sintética", estado: "ACTIVA" });
    await auth.createUser({ uid: queryUid, email: queryEmail, password: queryPassword, displayName: "Operador E2E de consultas" });
    createdQueryUser = true;
    await auth.setCustomUserClaims(queryUid, { saas: { operador: true, versionAutorizacion: operatorFacultyVersion, facultades: [inquiryPermission] } });
    await db.collection("saas_operadores").doc(queryUid).set({ uid: queryUid, estado: "ACTIVO", facultades: [inquiryPermission], versionAutorizacion: operatorFacultyVersion });

    const queryAuthorization = await iniciarSesion(queryPage, queryEmail, queryPassword);
    await queryPage.goto("/backoffice/consultas-privacidad");
    await expect(queryPage.getByRole("heading", { name: "Consultas de datos personales" })).toBeVisible();
    await expect(queryPage.getByRole("heading", { name: "Registrar consulta verificada" })).toBeVisible();
    const registerForm = queryPage.locator("form").filter({ has: queryPage.getByRole("heading", { name: "Registrar consulta verificada" }) });
    await registerForm.getByLabel("ID de empresa").fill(empresaId);
    await registerForm.getByLabel("Consecutivo de recepción").fill(consecutivo);
    await registerForm.getByLabel("Referencia de identidad verificada").fill(`identity-${suffix}`);
    await registerForm.getByLabel("Referencia de instrucción del negocio").fill(`instruction-${suffix}`);
    await registerForm.getByLabel("Fecha de recepción en Colombia").fill(fecha);
    await registerForm.getByLabel("Confirmo que verifiqué la identidad y facultad.").check();
    await registerForm.getByRole("button", { name: "Registrar consulta" }).click();

    await expect(queryPage.getByRole("heading", { name: `Consulta ${casoId}` })).toBeVisible();
    await expect(queryPage.getByText(`Estado: ABIERTA · Vencimiento: ${vencimiento}`)).toBeVisible();
    const openRecord = await db.collection("privacidad_consultas").doc(casoId).get();
    expect(openRecord.exists).toBe(true);
    expect(openRecord.get("empresaId")).toBe(empresaId);
    expect(openRecord.get("operadorUid")).toBe(queryUid);
    expect(openRecord.get("vencimientoRespuesta")).toBe(vencimiento);
    await queryPage.screenshot({ path: testInfo.outputPath("privacy-inquiry-open-synthetic.png"), fullPage: true });

    await queryPage.getByLabel("Actuación").selectOption("RESPONDER");
    await queryPage.getByLabel("Referencia de la comunicación").fill(requestReference);
    await queryPage.getByLabel("Resultado o motivo, sin datos sensibles").fill("Respuesta sintética comunicada para validar el flujo.");
    await queryPage.getByRole("button", { name: "Guardar actuación" }).click();
    await expect(queryPage.getByText(`Estado: RESPONDIDA · Vencimiento: ${vencimiento}`)).toBeVisible();
    await expect(queryPage.getByText(`Respuesta registrada. Referencia: ${requestReference}`)).toBeVisible();
    const answered = await db.collection("privacidad_consultas").doc(casoId).get();
    expect(answered.get("estado")).toBe("RESPONDIDA");
    expect(answered.get("respuestaRef")).toBe(requestReference);
    await queryPage.screenshot({ path: testInfo.outputPath("privacy-inquiry-answered-synthetic.png"), fullPage: true });

    await queryPage.goto("/backoffice/privacidad");
    await expect(queryPage.getByText("Tu usuario no tiene permiso para tramitar reclamos de privacidad.")).toBeVisible();
    await expect(queryPage.getByRole("button", { name: "Registrar y anotar en la ficha" })).toHaveCount(0);
    await queryPage.screenshot({ path: testInfo.outputPath("privacy-claims-denied-for-inquiry-operator.png"), fullPage: true });
    await rechazarCallable(request, queryAuthorization, "tramitarReclamoPrivacidadSaas", {
      accion: "RECIBIR", empresaId, consecutivo: `denied-claim-${suffix}`, recibido: fecha,
    });
    expect((await db.collection("privacidad_reclamos").where("empresaId", "==", empresaId).get()).size).toBe(0);

    await auth.createUser({ uid: claimsUid, email: claimsEmail, password: claimsPassword, displayName: "Operador E2E de reclamos" });
    createdClaimsUser = true;
    await auth.setCustomUserClaims(claimsUid, { saas: { operador: true, versionAutorizacion: operatorFacultyVersion, facultades: [claimsPermission] } });
    await db.collection("saas_operadores").doc(claimsUid).set({ uid: claimsUid, estado: "ACTIVO", facultades: [claimsPermission], versionAutorizacion: operatorFacultyVersion });

    const claimsAuthorization = await iniciarSesion(claimsPage, claimsEmail, claimsPassword);
    await claimsPage.goto("/backoffice/consultas-privacidad");
    await expect(claimsPage.getByText("No tienes permiso para tramitar consultas de privacidad.")).toBeVisible();
    await expect(claimsPage.getByRole("button", { name: "Registrar consulta" })).toHaveCount(0);
    await claimsPage.screenshot({ path: testInfo.outputPath("privacy-inquiries-denied-for-claims-operator.png"), fullPage: true });
    await rechazarCallable(request, claimsAuthorization, "tramitarConsultaPrivacidadSaas", {
      accion: "RECIBIR", empresaId, consecutivo: `denied-inquiry-${suffix}`, recibido: fecha,
    });
    expect((await db.collection("privacidad_consultas").where("consecutivo", "==", `denied-inquiry-${suffix}`).get()).size).toBe(0);
    assertNoQueryIntegrationErrors();
    assertNoClaimsIntegrationErrors();
  } finally {
    await Promise.all([
      db.collection("privacidad_consultas").doc(casoId).delete(),
      db.collection("empresas").doc(empresaId).delete(),
      db.collection("saas_operadores").doc(queryUid).delete(),
      db.collection("saas_operadores").doc(claimsUid).delete(),
      ...(createdQueryUser ? [auth.deleteUser(queryUid)] : []),
      ...(createdClaimsUser ? [auth.deleteUser(claimsUid)] : []),
    ]);
    const remaining = await Promise.all([
      db.collection("privacidad_consultas").doc(casoId).get(),
      db.collection("empresas").doc(empresaId).get(),
      db.collection("saas_operadores").doc(queryUid).get(),
      db.collection("saas_operadores").doc(claimsUid).get(),
    ]);
    expect(remaining.every((snapshot) => !snapshot.exists)).toBe(true);
    if (createdQueryUser) expect(await existeUsuarioAuth(queryUid)).toBe(false);
    if (createdClaimsUser) expect(await existeUsuarioAuth(claimsUid)).toBe(false);
    await Promise.all([queryContext.close(), claimsContext.close()]);
  }
});
