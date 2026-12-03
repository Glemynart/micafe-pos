# Revalidación técnica de PR #709 en staging — 2026-12-03

**Resultado técnico del corte de staging:** PASS — suite de privacidad 5/5 y smoke del anexo 11/11.
**Dictamen de merge:** **NO APROBADO PARA MERGE** mientras el corte productivo siga desalineado.
**Alcance:** staging, cuentas y datos sintéticos. Producción quedó en solo lectura.

## Identidad del despliegue de staging

- Proyecto: `micafe-pos-staging`.
- App Hosting: backend `micafe-pos`, rollout `build-2026-12-03-002`, estado `SUCCEEDED`; build `READY`.
- Fuente de App Hosting: `9e6bd872f412c44941df2f69fb2ab1e11b5f3400`, igual al HEAD de PR #709 al ejecutar el smoke.
- Firestore Rules: release `cloud.firestore`, ruleset `34316292-d012-4889-9216-08b47ec0d475`; SHA-256 normalizado `b34520f83b2355d0de076ce1180f062feb18f8fce93c91406402ada2b7d751c7`, igual al blob versionado `firestore.rules` del HEAD. La comparación normaliza CRLF/LF.
- Las cinco Functions de captura/verificación del anexo están `ACTIVE`, runtime `nodejs22`, en `us-central1`, con la cuenta `saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com`:

| Function | Última actualización UTC | Estado |
| --- | --- | --- |
| `consultarDeclaracionAnexoTenant` | 2026-12-03 07:39:15 | ACTIVE |
| `declararAnexoTenantSaas` | 2026-12-03 07:39:21 | ACTIVE |
| `listarDeclaracionesAnexoTenantSaas` | 2026-12-03 07:39:22 | ACTIVE |
| `revocarVerificacionAnexoTenantSaas` | 2026-12-03 07:39:22 | ACTIVE |
| `verificarAnexoTenantSaas` | 2026-12-03 07:39:24 | ACTIVE |

## Smoke autenticado ejecutado

Comando: `npm run e2e:privacy:staging`
Resultado: **5/5 PASS**, en Chromium contra el frontend y Functions de `micafe-pos-staging`.

1. Backoffice tramita un reclamo sintético de principio a fin y preserva el aislamiento entre tenants.
2. Backoffice calcula la respuesta desde la recepción verificable de la subsanación.
3. Un operador sin facultad no ve el trámite ni puede invocar la callable.
4. Backoffice separa consultas y reclamos, calcula plazo, responde y restringe facultades.
5. Un control `EXIGIBLE` incompleto oculta eventos públicos sin bloquear un tenant vecino.

La suite limpia sus cuentas y fixtures sintéticos; el resultado local `.last-run.json` reporta `passed` y cero pruebas fallidas. El reporte HTML y las capturas del navegador están en `artifacts/e2e/operator-portal-staging/privacy-claims/` en el entorno de ejecución. Estas cinco pruebas no recorren de nuevo la declaración/verificación del anexo.

## Evidencia histórica del anexo y límite de cobertura

La prueba integral **12/12 PASS** en [SMOKE-ANEXO-STAGING-2026-12-03](SMOKE-ANEXO-STAGING-2026-12-03.md) es histórica y corresponde a `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`. Después de esta revalidación se repitió el recorrido integral contra el corte actual `9e6bd872f412c44941df2f69fb2ab1e11b5f3400`; el resultado y sus límites se registran en la sección “Smoke integral actual de ADR-SAAS-116” al final de este documento.

## Verificación de solo lectura de producción

- Proyecto: `micafe-pos`.
- App Hosting: rollout `rollout-2026-12-03-001`, `SUCCEEDED`; build `build-2026-12-03-001`, `READY`, desde `main@2b6c24acffb45813d3c5960efe90744a00d7d4cb`.
- Firestore Rules: ruleset `23b49a84-6282-4df1-9c97-60513697c5d7`, SHA-256 normalizado `9e0e320647998323e997d172a80200bf8f7f14871700dbbc6ce6d4391d6bc948`; no coincide con `main` (`defef015…`) ni con PR #709 (`b34520f8…`).
- El inventario de Functions de producción no contiene las cinco Functions de anexo ni `verificarContactoExportacionTenant`.
- `/terminos` responde HTTP 200 y presenta v0.17 como `Borrador · no exigible`. Staging también presenta el borrador.
- Esta revisión no desplegó Functions o Rules en producción, no cambió configuración productiva y no creó aceptaciones reales.

## Dictamen

El CI completado en verde y documentado arriba corresponde a `1da6637` (run `47103252230`), no al HEAD posterior. Al cierre de esta versión, el check del HEAD `f4b6dab` está pendiente (run `47109256788`); la CI actual debe consultarse en el PR. El frontend/Functions/Rules de staging se cotejaron. El smoke genérico de privacidad pasó 5/5 y el smoke integral del anexo pasó 11/11 escenarios. La cobertura de staging para ADR-SAAS-116 quedó satisfecha; no hace falta repetirla salvo que cambie el código de ejecución, Rules o Functions. El merge sigue bloqueado: promovería automáticamente App Hosting a producción antes de alinear Functions/Rules; los documentos siguen en borrador y #709 no tiene review registrada. El dictamen **NO APROBADO PARA MERGE** no rechaza ADR-SAAS-116 ni el cambio funcional; mantiene el bloqueo de release productivo y la revisión pendiente.

## Smoke integral actual de ADR-SAAS-116 — 2026-12-03

- App Hosting/Functions/Rules bajo prueba: proyecto `micafe-pos-staging`, App Hosting `build-2026-12-03-002` (`READY`, fuente exacta `9e6bd872f412c44941df2f69fb2ab1e11b5f3400`), las cinco Functions `saas-legal` activas y ruleset `34316292-d012-4889-9216-08b47ec0d475` cotejado arriba.
- Comando: `npx playwright test -c playwright.privacy-staging.config.ts --grep 'ADR-SAAS-116'`. Resultado: **1/1 prueba PASS; 11/11 escenarios PASS**.
- Cobertura: autenticación de cuatro identidades sintéticas; consulta tenant; Rules niega lectura privada; declaración e idempotencia; tenant vecino aislado; callable y UI denegadas sin facultad; lista privada solo para verificador; sesión Backoffice y verificación independiente; snapshot/versiones; revocación con historial preservado; ausencia de aceptación contractual y de activación del release.
- Limpieza comprobada: `syntheticDataCleanupVerified=true`; se borraron documentos y subcolecciones identificados por los IDs únicos de la prueba, sus comandos/auditorías y las cuatro identidades Auth. No quedaron fixtures. No se usaron datos reales, no se enviaron correos, no se escribió Storage y producción permaneció intacta.
- Evidencias reproducibles: [JSON de escenarios](SMOKE-ANEXO-STAGING-2026-12-03-CURRENT.json) y [captura sintética de la verificación](SMOKE-ANEXO-STAGING-2026-12-03-CURRENT.png). La captura corresponde al fixture sintético y no a Diana.
- Hallazgo corregido en el harness: la verificación exige versiones de conservación y controles de seguridad; el smoke ahora las completa. El `finally` elimina y verifica también comandos del tenant y guarda el JSON de resultado como artefacto.
- Esta prueba valida exclusivamente la implementación sintética del anexo en staging. No declara aptos ni publica los documentos legales, no crea aceptación real y no desbloquea el merge mientras siga el desajuste productivo descrito.
