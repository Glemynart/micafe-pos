# Revalidación técnica de PR #709 en staging — 2026-12-03

**Resultado técnico del corte de staging:** PASS para el flujo de privacidad ejecutado.  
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

La prueba integral de declaración, verificación, snapshot, revocación y limpieza **12/12 PASS** registrada en [SMOKE-ANEXO-STAGING-2026-12-03](SMOKE-ANEXO-STAGING-2026-12-03.md) corresponde al commit anterior `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`. No se atribuye ese resultado al HEAD actual. En este corte actual se cotejaron el frontend, las Functions y Rules y se pasó el smoke de privacidad 5/5; falta repetir el recorrido integral del anexo sobre el HEAD actual para cerrar ese control de aceptación técnica.

## Verificación de solo lectura de producción

- Proyecto: `micafe-pos`.
- App Hosting: rollout `rollout-2026-12-03-001`, `SUCCEEDED`; build `build-2026-12-03-001`, `READY`, desde `main@2b6c24acffb45813d3c5960efe90744a00d7d4cb`.
- Firestore Rules: ruleset `23b49a84-6282-4df1-9c97-60513697c5d7`, SHA-256 normalizado `9e0e320647998323e997d172a80200bf8f7f14871700dbbc6ce6d4391d6bc948`; no coincide con `main` (`defef015…`) ni con PR #709 (`b34520f8…`).
- El inventario de Functions de producción no contiene las cinco Functions de anexo ni `verificarContactoExportacionTenant`.
- `/terminos` responde HTTP 200 y presenta v0.17 como `Borrador · no exigible`. Staging también presenta el borrador.
- Esta revisión no desplegó Functions o Rules en producción, no cambió configuración productiva y no creó aceptaciones reales.

## Dictamen

CI del HEAD de #709 está verde y el frontend/Functions/Rules de staging fueron cotejados. El recorrido genérico de privacidad pasó 5/5, pero el recorrido integral 12/12 del anexo es evidencia histórica de otro SHA. El merge puede disparar la promoción automática de App Hosting a producción, donde el backend y las Rules no están alineados; además, los documentos siguen en borrador. Por ambos motivos el dictamen actual es **NO APROBADO PARA MERGE**. Esto no rechaza el diseño de ADR-SAAS-116: mantiene pendiente la prueba integral actual y un release productivo separado y autorizado.
