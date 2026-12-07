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

## Smoke autenticado incompleto

- El control del navegador integrado falló al inicializar el kernel (`failed to write kernel assets`, `os error 3`), incluso después de reiniciarlo y de liberar espacio en el disco.
- Se intentó un smoke sintético programático. Firebase Auth devolvió `auth/api-key-not-valid` usando la configuración pública del cliente de staging (`projectId=micafe-pos-staging`). No se pudo distinguir entre clave inactiva y restricciones de API/referrer.
- Los usuarios Auth y documentos `saas_operadores` sintéticos de los intentos se eliminaron; las ejecuciones reportaron cero fallos de limpieza. No se invocó la ruta de denegación, por lo que no quedó evento sintético de auditoría.
- `apikeys.googleapis.com` no estaba habilitada. No se habilitó ni se modificó la clave para evitar ampliar el alcance del corte.

**Resultado:** el código y el despliegue staging están listos, pero el piloto IAM queda **desplegado, no certificado** hasta completar una lectura autenticada de `planes`, una denegación por `OPERADORES_GOBERNAR`, verificar su registro de auditoría y revisar logs de esa ventana.

## Límites

- No se hicieron cambios de IAM ni despliegues en `micafe-pos` (producción).
- No se alteraron Firestore Rules, Storage Rules, archivos, datos de clientes ni aceptaciones legales.
- No se retiró `roles/editor`; la identidad Compute previa se conserva para rollback.
- Las otras migraciones IAM y el inventario de cuentas de build, Scheduler, service agents y claves sin consumidor identificado siguen pendientes.
