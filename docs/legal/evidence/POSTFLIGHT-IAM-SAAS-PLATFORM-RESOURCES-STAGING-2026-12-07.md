# Postflight IAM — `saas-platform-resources` — staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`
- **Proyecto:** `micafe-pos-staging` (`192423427245`)
- **Fuente integrada:** `main@69af6787282db688fc36907d8c5244d7c8cf7d1b`
- **Alcance:** codebase `saas-platform-resources` únicamente en staging.

## Integración y CI

- PR #742 se integró por squash en `69af6787282db688fc36907d8c5244d7c8cf7d1b`.
- CI post-merge [run 47924816539](https://github.com/Glemynart/micafe-pos/actions/runs/47924816539) terminó `success` para ese SHA.
- `npm run build` de `functions-platform-resources` pasó antes del despliegue.

## Identidad IAM de staging

- Cuenta creada: `saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Rol creado: `projects/micafe-pos-staging/roles/saasPlatformResourcesRuntime` (`BETA`), con exactamente `datastore.databases.get`, `datastore.entities.get`, `datastore.entities.list`, `datastore.entities.create` y `datastore.entities.update`.
- El único miembro del binding del rol es la cuenta runtime dedicada.
- La cuenta no tiene claves administradas por usuario; el listado devolvió solo la clave `SYSTEM_MANAGED`.
- Compute conserva `roles/editor` para rollback; no se cambió su binding.
- Auditoría Firestore: `DATA_READ` y `DATA_WRITE` activos para `datastore.googleapis.com`, sin miembros exentos en el preflight.

## Despliegue y verificación observada

Comando ejecutado desde `main@69af678`:

```text
firebase deploy --only functions:saas-platform-resources --project micafe-pos-staging --non-interactive
```

El CLI terminó `Deploy complete` y actualizó solo las dos funciones de este codebase. En la verificación posterior:

| Función | Estado | Runtime | Revisión Ready (100 % tráfico) | Cuenta runtime |
| --- | --- | --- | --- | --- |
| `listarRecursosPlataformaSaas` | `ACTIVE` | Node.js 22 | `listarrecursosplataformasaas-00004-rod` | `saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com` |
| `consultarAuditoriaPlataformaSaas` | `ACTIVE` | Node.js 22 | `consultarauditoriaplataformasaas-00003-men` | `saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com` |

Las dos llamadas sin token respondieron HTTP `401`. En una ventana de cuatro horas, Cloud Logging devolvió dos solicitudes HTTP 401, cero entradas `severity>=ERROR` para estas revisiones y cero eventos Firestore Data Access atribuibles a la identidad runtime. Como no hubo llamada autenticada, estos datos no prueban lectura ni escritura con el rol nuevo.

Firebase CLI aseguró las APIs requeridas para Functions v2 y generó las identidades de servicio de Pub/Sub y Eventarc en staging. No se cambió contenido de Firestore, Rules, Storage ni tráfico de otros codebases.

## Smoke autenticado sintético (2026-12-07)

- Prueba ejecutada con Playwright Chromium independiente contra `micafe-pos-staging`; resultado **1/1 PASS**.
- El usuario sintético inició sesión desde `/backoffice/login`, obtuvo el contexto autorizado y abrió el Dashboard. No se usó Edge ni se leyó una sesión humana.
- `listarRecursosPlataformaSaas` leyó `planes` y respondió HTTP 200 desde `listarrecursosplataformasaas-00004-rod`.
- El mismo operador, con `PLATAFORMA_CONSULTAR` pero sin `OPERADORES_GOBERNAR`, recibió HTTP 403 `PERMISSION_DENIED` al consultar `operadores`.
- `consultarAuditoriaPlataformaSaas` respondió HTTP 200 y devolvió el hecho sintético `FACULTAD_AUSENTE`, resultado `DENEGADO`, facultad `OPERADORES_GOBERNAR`. La lectura directa de Firestore confirmó el mismo hecho.
- Se borraron la cuenta Auth y el documento `saas_operadores` del usuario sintético; la prueba verificó su ausencia. El evento de auditoría inmutable permanece como evidencia sintética.
- Cloud Logging para la cuenta runtime mostró 20 entradas Data Access Firestore en la ventana revisada: 13 `BatchGetDocuments`, 3 `RunQuery` y 4 `Commit`; las 25 comprobaciones de permiso asociadas (19 lectura, 6 escritura) fueron concedidas y no hubo denegaciones IAM. Las solicitudes a las revisiones activas registraron lectura 200, rechazo de facultad 403, consulta de auditoría 200 y la llamada anónima 401 previa. No hubo entradas `severity>=ERROR` en las dos funciones.
- El kernel del navegador integrado siguió fallando con `os error 3`, pero el Chromium independiente completó el flujo. Un intento previo con REST directo dio `auth/api-key-not-valid`; el inicio real desde la app de staging sí autenticó correctamente. No se modificó la API key ni sus restricciones. `apikeys.googleapis.com` sigue deshabilitada y no se necesitó habilitarla para certificar este smoke.

**Resultado:** el piloto IAM de `saas-platform-resources` queda **VERIFICADO EN STAGING** para inicio de sesión, lectura autorizada, denegación por facultad, registro de auditoría y uso de la identidad runtime dedicada. Esto no certifica la migración global ni autoriza cambios en producción; `roles/editor` de Compute se conserva para rollback.
## Límites

- No se hicieron cambios de IAM ni despliegues en `micafe-pos` (producción).
- No se alteraron Firestore Rules, Storage Rules, archivos, datos de clientes ni aceptaciones legales.
- No se retiró `roles/editor`; la identidad Compute previa se conserva para rollback.
- Las otras migraciones IAM y el inventario de cuentas de build, Scheduler, service agents y claves sin consumidor identificado siguen pendientes.
