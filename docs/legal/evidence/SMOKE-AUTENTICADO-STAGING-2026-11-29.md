# Smoke autenticado de privacidad — staging — 2026-11-29

## Resultado

**PASS técnico sintético: 4/4 pruebas Playwright** contra el entorno de staging
del proyecto `micafe-pos-staging`. El frontend estaba servido desde el SHA
`bb3b468edf3bab723b106780024b2ba801f56f37`; las cinco Functions legales y las
Firestore Rules activas se cotejaron antes y después del recorrido.

El runner dedicado fija el proyecto, la URL de Functions y la URL App Hosting de
staging. La autenticación usa dos identidades temporales creadas por Firebase
Admin con ADC y claims mínimos distintos. Los datos de empresa, fechas y
referencias son sintéticos. Se verificó la limpieza de expedientes, empresas,
operadores e identidades temporales en un bloque `finally`.

| Escenario | Resultado |
| --- | --- |
| Inicio de sesión y carga del Backoffice con facultad de reclamos | PASS |
| Apertura, consulta y vista de detalle de reclamo sintético | PASS |
| Registro de requerimiento y recepción de subsanación | PASS |
| Cálculo y presentación del plazo desde la recepción completa, `RECIBO_COMPLETO_V1` (ADR-SAAS-110) | PASS; fecha visible y persistida coincide con el calendario colombiano configurado |
| Registro de actuación, respuesta y cierre del reclamo | PASS; estado `RESUELTO` visible |
| Registro y consulta de una consulta sintética; plazo y fecha visibles | PASS |
| Respuesta de consulta y estado `RESPONDIDA` | PASS |
| Separación de facultades: operador de consultas sin acceso a reclamos, y viceversa | PASS en UI y callable (`403 PERMISSION_DENIED`) |
| Aislamiento de negocio/ficha en el reclamo | PASS |
| Errores de integración observables | Ningún error de página, HTTP 5xx ni fallo de solicitud no cancelada a App Hosting/Functions de staging |
| Limpieza de fixtures | PASS; no quedaron casos, empresas ni usuarios sintéticos |

Las denegaciones de autorización se registran en la auditoría de plataforma por
diseño. Sus actores y referencias son sintéticos; esos hechos de seguridad se
conservan como auditoría y no se borran junto con los fixtures. La salida del
runner y este informe no incluyen credenciales, tokens ni datos de titulares.

## Despliegue cotejado

- **App Hosting:** backend `micafe-pos`, `us-central1`; rollout
  `build-2026-11-29-003`, `SUCCEEDED`; build `READY`; commit fuente exacto
  `bb3b468edf3bab723b106780024b2ba801f56f37`; revisión Cloud Run
  `micafe-pos-build-2026-11-29-003` recibió 100 % del tráfico de staging.
- **Functions:** las cinco (`aceptarDocumentosLegalesTenant`,
  `administrarContactoExportacionSaas`, `consultarEstadoLegalTenant`,
  `tramitarConsultaPrivacidadSaas`, `tramitarReclamoPrivacidadSaas`) aparecen
  `ACTIVE`, `nodejs22`, codebase `saas-legal`, con la identidad
  `saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com` y hash común
  `0f458abded45e43e4ec884c2a1cd5f16de66921f`. Consultas y reclamos autenticados
  completaron el recorrido contra esas Functions.
- **Firestore Rules:** release activo
  `projects/micafe-pos-staging/releases/cloud.firestore`, actualizado el
  `2026-11-29`; ruleset
  `projects/micafe-pos-staging/rulesets/77f6e653-c59d-4064-9db2-7378ebd9cb13`.
  Su fuente coincide byte a byte (normalizada a LF) con `firestore.rules` del
  candidato; SHA-256 UTF-8/LF:
  `c7d644bf9ae1629f5cbd1d606f7c42b38775929f55bd8f891008441cce2b5a17`.
  Las reglas mantienen privadas las colecciones de expedientes, operadores y
  auditoría; la UI opera mediante callables con autorización comprobada.
- **Documentos públicos:** `/terminos` respondió HTTP 200 con v0.14 y el sello
  `Borrador · no exigible`.

El runner usado fue `npm run e2e:privacy:staging`; configuración:
`playwright.privacy-staging.config.ts`. Los resultados y capturas originales
están bajo `artifacts/e2e/operator-portal-staging/privacy-claims/` (artefactos
locales ignorados por Git). Las capturas sanitizadas y revisadas quedaron en
[`screenshots/2026-11-29-pr706-staging`](screenshots/2026-11-29-pr706-staging/).

### Capturas

- [Reclamo abierto](screenshots/2026-11-29-pr706-staging/reclamo-abierto-sintetico.png)
- [Subsanación y plazo ADR-SAAS-110](screenshots/2026-11-29-pr706-staging/reclamo-subsanado-plazo-adr110.png)
- [Reclamo resuelto](screenshots/2026-11-29-pr706-staging/reclamo-resuelto-sintetico.png)
- [Consulta abierta](screenshots/2026-11-29-pr706-staging/consulta-abierta-sintetica.png)
- [Consulta respondida](screenshots/2026-11-29-pr706-staging/consulta-respondida-sintetica.png)
- [Reclamos restringidos al operador de consultas](screenshots/2026-11-29-pr706-staging/reclamos-restringidos-operador-consultas.png)
- [Consultas restringidas al operador de reclamos](screenshots/2026-11-29-pr706-staging/consultas-restringidas-operador-reclamos.png)

## Validación adicional y límites

- `npx tsc --noEmit`: PASS.
- `npm run test:legal-bundle`: PASS, 9/9.
- `git diff --check`: PASS.
- `npm run e2e:operator-portal`: PASS, 20/20 contra Auth, Firestore y Functions Emulator con `demo-operator-portal` y JDK 21.
- `npm run e2e:privacy:staging`: PASS, 4/4 en la última ejecución.
- `npx eslint` focalizado en las dos specs de privacidad y configuración staging: PASS.
- El primer CI del commit `41452d3` detectó dos eventos `requestfailed` del navegador; el monitor no había conservado su causa. El arnés ahora ignora solo eventos explícitamente cancelados (`ERR_ABORTED`/`aborted`) y sigue fallando ante otros errores de red, excepciones de página o HTTP 5xx. La reproducción completa local posterior pasó 20/20; el CI del nuevo HEAD debe confirmar el arreglo.
- Producción no se consultó para operaciones ni se modificó. No se aceptaron
  documentos, no se habilitó exigibilidad contractual, no se publicaron textos
  definitivos y no se ejecutó exportación o supresión real.
- Este smoke acredita rutas sintéticas autenticadas en staging. No certifica el
  proceso legal en operación real, la entrega externa de comunicaciones ni la
  exportación/supresión con datos reales.
- CI verde de `bb3b468` antecede a los cambios de arnés y evidencia. El CI del
  último HEAD debe terminar en verde antes de cerrar la revisión técnica del PR.
