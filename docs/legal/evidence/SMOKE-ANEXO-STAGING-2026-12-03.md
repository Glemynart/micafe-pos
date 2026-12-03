# Smoke autenticado de anexo tenant en staging — 2026-12-03

**Entorno:** `micafe-pos-staging` (solo datos sintéticos)  
**Fecha local:** 2026-12-02, America/Bogota  
**Candidato:** PR #709, commit `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`  
**Resultado:** 12/12 PASS; 0 errores de consola; limpieza sintética verificada.

## Identidad del corte

- App Hosting: backend `micafe-pos`, región `us-central1`; origen `https://micafe-pos--micafe-pos-staging.us-central1.hosted.app`.
- Rollout `build-2026-12-03-001`: `SUCCEEDED`, build `READY`; la fuente reportada por App Hosting coincide exactamente con el commit candidato.
- Firestore Rules: release `cloud.firestore`, ruleset `34316292-d012-4889-9216-08b47ec0d475`; SHA-256 normalizado del ruleset `b34520f83b2355d0de076ce1180f062feb18f8fce93c91406402ada2b7d751c7`, igual a `firestore.rules` del candidato.
- Las cinco Functions del codebase legal están `ACTIVE`, runtime `nodejs22`, región `us-central1`, identidad `saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com`:
  - `consultarDeclaracionAnexoTenant`
  - `declararAnexoTenantSaas`
  - `listarDeclaracionesAnexoTenantSaas`
  - `verificarAnexoTenantSaas`
  - `revocarVerificacionAnexoTenantSaas`
- El check `Tipos y pruebas` de #709 terminó `SUCCESS`; el rollout App Hosting de staging terminó `SUCCESS`.

## Escenarios ejecutados

| # | Escenario sintético | Resultado |
|---:|---|:---:|
| 1 | Inicio de sesión Firebase con identidades sintéticas separadas | PASS |
| 2 | Consulta autenticada del estado del tenant | PASS |
| 3 | Rules niega lectura directa del expediente privado | PASS |
| 4 | Declaración, invalidación de aceptación sintética e idempotencia | PASS |
| 5 | Aislamiento entre tenants | PASS |
| 6 | Listado privado de Backoffice con facultad específica | PASS |
| 7 | Verificación independiente y snapshot con huella SHA-256 | PASS |
| 8 | UI de Backoffice: autenticación, apertura de ficha y lectura de snapshot verificado | PASS |
| 9 | UI rechaza operador sin la facultad específica | PASS |
| 10 | Revocación conserva historial y actualiza el control sintético | PASS |
| 11 | Cero excepciones JavaScript en rutas autenticadas | PASS |
| 12 | Limpieza de usuarios, tenants, fichas y auditoría sintéticos | PASS |

## Artefactos y límites

- Resultado estructurado: [`smoke-report.json`](SMOKE-ANEXO-STAGING-2026-12-03.json).
- Captura sintética de Backoffice: [`backoffice-verified.png`](SMOKE-ANEXO-STAGING-2026-12-03.png).
- El smoke usó datos y cuentas sintéticos; al terminar, la comprobación confirmó su eliminación.
- No se tocó producción; no se creó una aceptación real, no se publicaron documentos, no se hizo exportación real, no se enviaron correos y no se cambió Storage.
- El resultado acredita integración técnica de este recorrido en staging. No verifica los datos, representación o instrucciones de Diana; no constituye aprobación jurídica de los documentos ni habilita su aceptación contractual.

## Estado de la rama después del smoke

- El corte desplegado y probado fue el commit de código `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`.
- El commit `d3a18784743f49e3e251cecf8d6bb7163a261e9c` solo añade esta evidencia y actualiza la revisión legal; no modifica código, Rules o Functions ni fue objeto de ese despliegue.
- Al registrar esta nota, el check `Tipos y pruebas` del nuevo HEAD estaba pendiente (run `47014345687`). Por tanto, el PASS previo de CI corresponde al commit probado antes del cambio documental.

