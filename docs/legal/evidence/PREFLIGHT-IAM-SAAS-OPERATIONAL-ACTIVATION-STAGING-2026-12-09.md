# Preflight IAM — `saas-operational-activation` — staging

## Alcance y causa

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, cierre del smoke de activación sintética.
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual de runtimes por codebase.
- **Fuente:** `main@a4ae6cebd134c98a4dcd33d20e21733175eb0f78` (PR #764 integrado).
- **Entorno inspeccionado:** `micafe-pos-staging` (`192423427245`), `us-central1`.
- **Alcance:** únicamente la callable `activarIncorporacionDirecta` de `saas-operational-activation`.
- **Fuera de alcance:** producción; otros codebases; Rules, Storage, Scheduler, build identity, tenants o credenciales reales; retirar `roles/editor` de Compute.

El 2026-12-09 a las `23:20:59Z` la callable recibió la activación sintética. Cloud Run registró `ERROR` a las `23:21:02Z`: Firebase Admin no pudo obtener `iam.serviceAccounts.signBlob` al emitir el custom token. El código confirma que primero termina la transacción Firestore que guarda el hash definitivo del PIN, la membresía y el estado `ACTIVE`, y emite la obligación de auditoría; la generación del custom token ocurre después. Cloud Audit Logs registró dos operaciones `Firestore.Commit` bajo Compute a las `23:21:01.059Z` y `23:21:01.240Z`, antes del error. Se consultaron únicamente metadatos de auditoría; no se leyeron documentos ni valores de credenciales. La ruta `REINTENTO` valida el PIN definitivo ya guardado y vuelve a emitir la sesión de forma idempotente.

## Estado remoto antes de IAM

| Recurso | Observación metadata-only |
|---|---|
| Function | `activarIncorporacionDirecta` `ACTIVE`, Node.js 22, actualizada `2026-10-23T23:10:52Z`, URI `https://activarincorporaciondirecta-qn7mt3dyyq-uc.a.run.app`. |
| Identidad actual | `192423427245-compute@developer.gserviceaccount.com`. |
| Cuenta candidata | `saas-op-activation-runtime@micafe-pos-staging.iam.gserviceaccount.com` (26 caracteres antes de `@`, dentro del límite de Google Cloud) no existe. |
| Rol de datos | `saasOperationalActivationRuntime` no existe. |
| Rol de firma | `saasOperationalActivationTokenSigner` no existe. |
| Secret `OPERATIONAL_PIN_PEPPER` | Política leída sin revelar valor; cuatro miembros tienen Secret Accessor y Compute está incluido. Se añadirá solamente la nueva identidad a este recurso. |
| Auditoría Firestore | `datastore.googleapis.com`: `DATA_READ` y `DATA_WRITE`, sin miembros exentos. |
| Rollback | Compute conserva `roles/editor`; no se modificó esa política. |
| Producción | Sin cambios. |

## Matriz derivada del camino ejecutado

El endpoint ejecuta lecturas de documentos y transacciones que leen/crean/actualizan documentos en `incorporaciones`, `credenciales_operativas`, `empresas`, `membresias`, `auditoria_logs`, `saas_auditoria_obligaciones` y `saas_auditoria`. Después obtiene/actualiza custom claims, revoca refresh tokens y firma el custom token. El pepper existente se accede mediante el binding secreto de la callable.

| Operación | Permiso propuesto | Ámbito |
|---|---|---|
| Metadata Firestore y transacción | `datastore.databases.get` | Proyecto staging |
| Leer documentos referenciados | `datastore.entities.get` | Proyecto staging |
| Crear documentos de membresía/auditoría | `datastore.entities.create` | Proyecto staging |
| Actualizar credencial y obligación de auditoría | `datastore.entities.update` | Proyecto staging |
| Resolver usuario para claims | `firebaseauth.users.get` | Proyecto staging |
| Actualizar claims y revocar sesiones | `firebaseauth.users.update` | Proyecto staging |
| Firmar custom token | `iam.serviceAccounts.signBlob` | Solo el recurso de la cuenta runtime dedicada |
| Leer pepper | `roles/secretmanager.secretAccessor` | Solo `OPERATIONAL_PIN_PEPPER` |

No se identificaron consultas/listados Firestore, borrados, Storage, correo ni Scheduler en la ruta de activación. No se propone `roles/iam.serviceAccountTokenCreator`: el permiso de firma se mantiene en un rol custom con solo `signBlob`, vinculado en el recurso de la propia cuenta runtime. Las operaciones de Admin SDK no quedan aisladas por tenant mediante IAM; las comprobaciones de autoridad y tenant del código siguen siendo necesarias.

## Criterios antes del corte

1. Integrar el PR revisable que implementa el runtime fail-closed y versiona esta matriz.
2. Repetir este preflight contra el SHA integrado. Confirmar que proyecto, Function, cuenta, roles, secreto, Data Access y rollback no cambiaron.
3. Validar que cada permiso puede pertenecer a un rol custom en el proyecto.
4. Crear la cuenta sin claves administradas; crear los dos roles custom; vincular datos al principal solo en staging, Secret Accessor solo en `OPERATIONAL_PIN_PEPPER` y `signBlob` solo en el recurso runtime.
5. Desplegar únicamente `functions:saas-operational-activation` y confirmar identidad, revisión y 100 % de tráfico.
6. Reintentar con el admin sintético autorizado usando el PIN definitivo que ya estableció, sin pedirlo por chat. Confirmar sesión emitida e idempotencia; registrar evidencias sin valores de credencial.
7. Verificar auditoría Firestore atribuible al runtime dedicado y ausencia de errores de autorización/Cloud Run; mantener Compute `roles/editor` para rollback.
8. Si falla el smoke, volver únicamente este runtime a Compute mientras el binding de rollback siga vigente. No ampliar permisos automáticamente.

## Validaciones locales del candidato

- `npm --prefix functions-operational-activation run build`: correcto.
- `npm --prefix functions-operational-activation run test:discovery`: 12/12 correctas, incluidas identidad de staging, comportamiento Emulator, rechazo fail-closed de producción y matriz IAM.
- `npm --prefix functions-operational-activation run test:module-load`: 1/1 correcta; la carga del módulo no hace I/O de Admin ni lee Secret Manager.
- `npm --prefix functions-operational-activation audit --omit=dev`: cero vulnerabilidades críticas o altas; siete moderadas transitivas.

Estas validaciones locales no reemplazan la CI del PR, la repetición del preflight ni el smoke remoto bajo la identidad dedicada.

## Estado

Este preflight no creó identidades, roles o bindings, ni desplegó Functions. No modificó Rules, Storage, producción o tenants reales. El corte de staging permanece pendiente de integrar/revisar el PR y repetir las verificaciones previas al IAM.
