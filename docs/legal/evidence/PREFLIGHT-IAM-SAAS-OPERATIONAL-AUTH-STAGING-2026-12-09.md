# Preflight IAM de `saas-operational-auth` en staging — 2026-12-09

## Alcance y fuente

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, migración incremental por codebase conforme a ADR-SAAS-105, alternativa C.
- **Fuente de código:** `main@c0f7ec3a14d3e91b5f2366b09844f1d786e738e5` (PR #761 integrado).
- **Entorno inspeccionado:** `micafe-pos-staging` (`192423427245`), región `us-central1`.
- **Alcance:** `autenticarOperativo`, único endpoint del codebase `saas-operational-auth`.
- **Fuera de alcance:** producción; otros codebases o Functions; Rules, Storage, Scheduler; valores de secretos; datos de Diana; quitar `roles/editor` a Compute.

## Estado remoto antes del corte

Lecturas metadata-only con `gcloud` y la cuenta autenticada al proyecto staging:

| Recurso | Evidencia actual |
|---|---|
| Function | `autenticarOperativo` está `ACTIVE`, runtime `nodejs22`, identidad `192423427245-compute@developer.gserviceaccount.com`; última actualización `2026-10-23T23:10:12Z`. |
| Cuenta candidata | `saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com` no existe. |
| Rol Firestore/Auth | `saasOperationalAuthRuntime` no existe. |
| Rol de firma | `saasOperationalAuthTokenSigner` no existe. |
| Secreto `OPERATIONAL_PIN_PEPPER` | IAM actual permite a Compute y `saas-platform-tenant-runtime`; no se leyó el valor. |
| Auditoría Firestore | `datastore.googleapis.com` tiene `DATA_READ` y `DATA_WRITE`, sin exenciones. |
| Compute compartida | Se conserva para rollback; este preflight no modifica políticas IAM. |

Estos resultados acreditan el estado previo y la disponibilidad de un punto de rollback, no una migración ni el funcionamiento del login bajo la cuenta candidata.

## Matriz derivada del camino ejecutado

El codebase exporta solamente `autenticarOperativo`. El handler consulta la credencial por código, verifica su PIN, lee el negocio y su membresía, actualiza fallos/bloqueos en rutas de autenticación inválida y limpia el contador en una autenticación correcta. Luego consulta/actualiza claims de Firebase Auth y emite un custom token. Las rutas de activación también leen `incorporaciones` o el estado de restablecimiento.

| Operación | Permiso propuesto | Ámbito de binding |
|---|---|---|
| Transacción Firestore y metadata de DB | `datastore.databases.get` | Proyecto staging |
| Leer empresa, credencial, membresía, incorporación/restablecimiento | `datastore.entities.get` | Proyecto staging |
| Buscar credenciales e incorporación por campos | `datastore.entities.list` | Proyecto staging |
| Registrar intentos fallidos y limpiar contadores | `datastore.entities.update` | Proyecto staging |
| Resolver usuario y claims actuales | `firebaseauth.users.get` | Proyecto staging |
| Emitir claims de tenant o activación | `firebaseauth.users.update` | Proyecto staging |
| Leer pepper PIN existente | `secretmanager.versions.access` por `roles/secretmanager.secretAccessor` | Solo recurso `OPERATIONAL_PIN_PEPPER` |
| Firmar custom token Firebase Admin | `iam.serviceAccounts.signBlob` con rol custom dedicado | Solo recurso de la cuenta runtime candidata |

El binding de firma se separa del rol Firestore/Auth. `signBlob` puede firmar blobs arbitrarios y JWTs; por eso no se propone `roles/iam.serviceAccountTokenCreator`, ni se concede `signJwt`, generación de access/ID tokens o delegación implícita. La validación de compatibilidad de cada permiso con roles custom y el preflight de política IAM se repetirán antes de crear recursos.

No se observó `create`, `delete`, Storage, correo, Scheduler, Cloud Run, escritura general de Auth ni acceso a otros secretos en el camino directo del endpoint. Las validaciones de tenant siguen siendo autoridad de la callable: IAM Firestore no aísla colecciones ni tenants.

El resolver solo omite la cuenta runtime durante discovery sin proyecto o cuando el runtime declara explícitamente `FUNCTIONS_EMULATOR=true`; un ID con prefijo `demo-` no se trata por sí solo como prueba de emulación. Así se conserva el fail-closed si un proyecto real no revisado usa ese prefijo.

## Criterios de corte en staging

1. Revisar e integrar este PR antes de crear la cuenta o bindings, según ADR-SAAS-105.
2. Repetir el preflight contra el SHA integrado: cuenta y roles no existentes, secreto correcto por metadatos, Data Access habilitado y `roles/editor` conservado en Compute.
3. Verificar en IAM que los permisos declarados están soportados y que los bindings son exactamente: rol de datos al principal runtime en proyecto staging; Secret Accessor solo en `OPERATIONAL_PIN_PEPPER`; rol `signBlob` solo en el recurso de la cuenta runtime candidata.
4. Crear cuenta sin claves administradas, roles/bindings mínimos y desplegar únicamente `functions:saas-operational-auth` al proyecto staging.
5. Con identidad operativa **sintética autorizada**, completar el smoke positivo de PIN y emisión del custom token. Hacer una solicitud negativa sintética y comprobar actualización del contador. No usar cuentas de Diana ni operadores reales.
6. Confirmar que Cloud Run usa la identidad candidata, 100 % del tráfico está en la revisión esperada, Firestore Data Access atribuye solo eventos esperados y no hay errores de autorización.
7. Si falla el smoke, volver el runtime a Compute mientras su binding `roles/editor` siga disponible; conservar el artefacto/evidencia de fallo y no ensanchar el rol automáticamente.

## Dependencias del codebase

La instalación limpia inicial encontró dos vulnerabilidades críticas transitivas de producción (`cross-spawn` y `websocket-driver`). Se alinearon los overrides de este paquete independiente con los ya fijados por el proyecto raíz (`cross-spawn@7.1.1` y `websocket-driver@0.8.3`), y se actualizaron `firebase-admin` y `firebase-functions` dentro de sus rangos actuales. Después de `npm ci`, `npm audit --omit=dev` reporta **0 críticas y 0 altas**, con cuatro moderadas transitivas restantes en la cadena Firestore/Google GAX (`google-gax`, `rimraf`, `glob`, `minimatch`). El preflight no encontró una actualización compatible adicional en sus rangos; no se aplican overrides mayores ni se fuerza una migración del cliente Firestore. La explotabilidad del camino runtime debe revisarse antes de promover este codebase.

## Estado

Este documento prepara el PR. **No se creó la cuenta, no se cambiaron IAM, no se leyó el secreto y no se desplegó Functions.** El smoke autenticado remoto queda pendiente de aprobar el cambio e identificar un operador sintético autorizado; las pruebas Emulator/local se ejecutan en esta rama.
