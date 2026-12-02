import { mkdirSync, copyFileSync, existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import {
  crearEndpointsEmulador,
  detenerEmuladoresDemo,
  exigirProjectIdEmulador,
  obtenerEstadoPuertos,
  esperarEmuladoresSaludables,
  prepararParametrosDusemaEmulador,
} from "./emulator-preflight.mjs";

const projectId = process.env.E2E_P0_01_PROJECT_ID ?? "demo-p0-01-e2e";
exigirProjectIdEmulador(projectId, "demo-p0-01-");
const runId = process.env.E2E_P0_01_RUN_ID ?? `p0-01-${Date.now()}`;
const evidenceDir = resolve(process.env.E2E_P0_01_EVIDENCE_DIR ?? `artifacts/e2e/p0-01/${runId}`);
const endpoints = crearEndpointsEmulador({
  ...process.env,
  FIREBASE_FUNCTIONS_EMULATOR_HOST: process.env.FIREBASE_FUNCTIONS_EMULATOR_HOST ?? "127.0.0.1:5001",
  FIRESTORE_EMULATOR_HOST: process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8085",
  FIREBASE_AUTH_EMULATOR_HOST: process.env.FIREBASE_AUTH_EMULATOR_HOST ?? "127.0.0.1:9099",
});
function leerPepperLocal() {
  const secretFile = resolve("functions", ".secret.local");
  if (!existsSync(secretFile)) return undefined;
  const line = readFileSync(secretFile, "utf8")
    .split(/\r?\n/)
    .find((value) => value.startsWith("OPERATIONAL_PIN_PEPPER="));
  return line?.slice("OPERATIONAL_PIN_PEPPER=".length) || undefined;
}

// Firebase Emulator Suite resuelve defineSecret desde functions/.secret.local.
// Reutilizarlo evita que la fixture genere hashes incompatibles, sin copiar el
// secreto al repositorio ni a los artefactos de evidencia.
const pepper = process.env.E2E_P0_01_OPERATIONAL_PIN_PEPPER ?? leerPepperLocal() ?? "p0-01-e2e-local-pepper";

mkdirSync(evidenceDir, { recursive: true });

// El arnés nunca debe heredar una credencial administrativa de producción.
const env = { ...process.env };
delete env.GOOGLE_APPLICATION_CREDENTIALS;
Object.assign(env, {
  GCLOUD_PROJECT: projectId,
  E2E_P0_01_PROJECT_ID: projectId,
  E2E_P0_01_RUN_ID: runId,
  E2E_P0_01_EVIDENCE_DIR: evidenceDir,
  E2E_P0_01_OPERATIONAL_PIN_PEPPER: pepper,
  OPERATIONAL_PIN_PEPPER: pepper,
  // P0-01 carga varias codebases, incluida Legal. El descubrimiento de cada
  // codebase necesita más del timeout predeterminado de 10 s en CI/emulador.
  FUNCTIONS_DISCOVERY_TIMEOUT: process.env.FUNCTIONS_DISCOVERY_TIMEOUT ?? "60",
  NEXT_PUBLIC_USE_EMULATORS: "1",
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
  // El navegador necesita una configuraciÃ³n Web no vacÃ­a para inicializar
  // Firebase Auth. Estos valores son deliberadamente sintÃ©ticos y solo viven
  // en el proceso del E2E; nunca apuntan a un tenant ni a producciÃ³n.
  NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "AIzaSyDUMMY0000000000000000000000000000",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? `${projectId}.firebaseapp.com`,
  NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? `${projectId}.firebasestorage.app`,
  NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "000000000000",
  NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? `1:000000000000:web:${projectId}`,
  FIREBASE_FUNCTIONS_EMULATOR_HOST: endpoints.functions.endpoint,
  FIRESTORE_EMULATOR_HOST: endpoints.firestore.endpoint,
  FIREBASE_AUTH_EMULATOR_HOST: endpoints.auth.endpoint,
  NEXT_PUBLIC_FIREBASE_FUNCTIONS_EMULATOR_PORT: String(endpoints.functions.port),
  NEXT_PUBLIC_FIRESTORE_EMULATOR_PORT: String(endpoints.firestore.port),
  NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_PORT: String(endpoints.auth.port),
});

const compilacion = spawnSync(process.execPath, [
  resolve("functions", "node_modules", "typescript", "bin", "tsc"),
  "-p",
  "functions/tsconfig.json",
], { cwd: process.cwd(), env, encoding: "utf8" });
writeFileSync(resolve(evidenceDir, "functions-build.log"), `${compilacion.stdout ?? ""}${compilacion.stderr ?? ""}`);
if (compilacion.stdout) process.stdout.write(compilacion.stdout);
if (compilacion.stderr) process.stderr.write(compilacion.stderr);
if (compilacion.status !== 0) throw new Error("La compilación de Functions falló; P0-01 E2E no usa artefactos desactualizados.");

const compilacionConfiguracionTenant = spawnSync(process.execPath, [
  resolve("functions-tenant-configuration", "node_modules", "typescript", "bin", "tsc"),
  "-p",
  "functions-tenant-configuration/tsconfig.json",
], { cwd: process.cwd(), env, encoding: "utf8" });
writeFileSync(resolve(evidenceDir, "tenant-configuration-build.log"), `${compilacionConfiguracionTenant.stdout ?? ""}${compilacionConfiguracionTenant.stderr ?? ""}`);
if (compilacionConfiguracionTenant.stdout) process.stdout.write(compilacionConfiguracionTenant.stdout);
if (compilacionConfiguracionTenant.stderr) process.stderr.write(compilacionConfiguracionTenant.stderr);
if (compilacionConfiguracionTenant.status !== 0) throw new Error("La compilación de Tenant configuration falló; P0-01 E2E no usa artefactos desactualizados.");

const compilacionAutenticacionOperativa = spawnSync(process.execPath, [
  resolve("functions-operational-auth", "node_modules", "typescript", "bin", "tsc"),
  "-p",
  "functions-operational-auth/tsconfig.json",
], { cwd: process.cwd(), env, encoding: "utf8" });
writeFileSync(resolve(evidenceDir, "operational-auth-build.log"), `${compilacionAutenticacionOperativa.stdout ?? ""}${compilacionAutenticacionOperativa.stderr ?? ""}`);
if (compilacionAutenticacionOperativa.stdout) process.stdout.write(compilacionAutenticacionOperativa.stdout);
if (compilacionAutenticacionOperativa.stderr) process.stderr.write(compilacionAutenticacionOperativa.stderr);
if (compilacionAutenticacionOperativa.status !== 0) throw new Error("La compilación de Operational auth falló; P0-01 E2E no usa artefactos desactualizados.");

const compilacionLegal = spawnSync(process.execPath, [
  resolve("functions-legal", "node_modules", "typescript", "bin", "tsc"),
  "-p",
  "functions-legal/tsconfig.json",
], { cwd: process.cwd(), env, encoding: "utf8" });
writeFileSync(resolve(evidenceDir, "legal-build.log"), `${compilacionLegal.stdout ?? ""}${compilacionLegal.stderr ?? ""}`);
if (compilacionLegal.stdout) process.stdout.write(compilacionLegal.stdout);
if (compilacionLegal.stderr) process.stderr.write(compilacionLegal.stderr);
if (compilacionLegal.status !== 0) throw new Error("La compilación de Legal falló; P0-01 E2E no usa artefactos desactualizados.");

const estados = await obtenerEstadoPuertos(endpoints);
const puertosEnUso = estados.filter((estado) => estado.enUso);
const usarExistentes = puertosEnUso.length === estados.length;
if (puertosEnUso.length > 0 && !usarExistentes) {
  throw new Error(`P0-01 E2E requiere Auth, Firestore y Functions en conjunto; entorno parcial: ${JSON.stringify(estados)}.`);
}
if (usarExistentes) {
  await esperarEmuladoresSaludables({ projectId, endpoints });
}

const firebaseCli = resolve("node_modules", "firebase-tools", "lib", "bin", "firebase.js");
// Firebase CLI resuelve `source`, `rules` e `indexes` con respecto a su
// archivo de configuración. El archivo debe vivir en la raíz del checkout,
// no dentro de evidencia, para conservar las rutas canónicas del proyecto.
const emulatorConfigPath = resolve(`.firebase.p0-01-${runId}.json`);
writeFileSync(emulatorConfigPath, `${JSON.stringify({
  functions: [
    { source: "functions", codebase: "saas-auth" },
    { source: "functions-tenant-configuration", codebase: "saas-tenant-configuration" },
    { source: "functions-operational-auth", codebase: "saas-operational-auth" },
    { source: "functions-legal", codebase: "saas-legal" },
  ],
  firestore: { rules: "firestore.rules", indexes: "firestore.indexes.json" },
  emulators: {
    functions: { port: endpoints.functions.port },
    firestore: { port: endpoints.firestore.port },
    auth: { port: endpoints.auth.port },
    singleProjectMode: true,
  },
}, null, 2)}\n`);
let result;
let limpiarParametrosDusema;
try {
  if (!usarExistentes) limpiarParametrosDusema = prepararParametrosDusemaEmulador();
  result = usarExistentes
    ? spawnSync(process.execPath, ["scripts/e2e/p0-01-inner.mjs"], { cwd: process.cwd(), env, stdio: "inherit" })
    : spawnSync(process.execPath, [
        firebaseCli,
        "emulators:exec",
        "--only",
        "auth,firestore,functions",
        "--project",
        projectId,
        "--config",
        emulatorConfigPath,
        "node scripts/e2e/p0-01-inner.mjs",
      ], { cwd: process.cwd(), env, stdio: "inherit" });
} finally {
  limpiarParametrosDusema?.();
  if (existsSync(emulatorConfigPath)) unlinkSync(emulatorConfigPath);
}

if (existsSync("firebase-debug.log")) copyFileSync("firebase-debug.log", resolve(evidenceDir, "firebase-emulator.log"));
if (result.error) writeFileSync(resolve(evidenceDir, "launcher-error.txt"), result.error.stack ?? String(result.error));
if (!usarExistentes) detenerEmuladoresDemo(projectId);
writeFileSync(resolve(evidenceDir, "emulator-preflight.json"), `${JSON.stringify({
  projectId,
  endpoints,
  reusedExistingEmulators: usarExistentes,
  ports: estados,
}, null, 2)}\n`);
process.exitCode = result.status ?? (result.error ? 1 : 0);
