# Preflight IAM — `saas-platform-financial-account-provisioning` — staging — 2026-12-08

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual por codebase.
- **Base del cambio:** `main@156b0c8d03404010d55bf6e80ac3daeba6d9a020`.
- **Alcance:** identidad runtime y rol mínimo para una callable, con piloto posterior únicamente en `micafe-pos-staging` (`192423427245`). No se realizaron cambios remotos en este preflight.
- **Validación local del candidato:** build PASS; 12/12 pruebas focalizadas PASS. `npm audit fix` sin `--force` quitó las dos vulnerabilidades críticas y dejó siete moderadas transitivas; no se fuerzan upgrades mayores.

## Codebase seleccionado

- `firebase.json` declara el codebase `saas-platform-financial-account-provisioning`, fuente `functions-platform-financial-account-provisioning`.
- El codebase exporta únicamente `provisionarCuentaOperativaTenantSaas`, callable HTTPS Gen 2 en `us-central1`.
- Se selecciona como corte acotado después de los pilotos de plataforma ya verificados. La callable requiere Firestore para crear una cuenta operativa y sus recibos de idempotencia/auditoría. La autorización `LIFECYCLE_GOBERNAR` y las validaciones server-side siguen siendo obligatorias: la identidad IAM no limita por tenant ni reemplaza esos controles.
- La rama incorpora un mapeo fail-closed: emuladores/discovery no reciben identidad cloud; solo se permite la identidad dedicada para `micafe-pos-staging`. Producción y proyectos no revisados fallan cerrados.

## Preflight read-only de staging

Las consultas se ejecutaron con `--project=micafe-pos-staging` el 2026-12-08. No se consultó producción, no se leyeron valores de secretos y no se cambiaron IAM, Functions, datos, Rules o Storage.

| Comprobación | Resultado observado |
| --- | --- |
| Function del codebase | `provisionarCuentaOperativaTenantSaas`, `ACTIVE`, Gen 2, Node.js 22, `us-central1` |
| Revisión actual | `provisionarcuentaoperativatenantsaas-00002-zap`, tráfico a la última revisión |
| Runtime actual | Cuenta Compute predeterminada `192423427245-compute@developer.gserviceaccount.com` |
| Build identity actual | Cuenta Compute predeterminada; no se migra en este corte |
| Actualización / metadatos de fuente | `2026-10-23T23:10:03Z`; label de artefacto `f033aca2eb80e42f80a85dc0f7a0974f9c3f4c4d`, que no se interpreta como SHA de Git |
| Secrets en configuración | Ninguno |
| Scheduler / otros endpoints | No declarados por el codebase |
| Cuenta runtime candidata al preflight original | `saas-platform-financial-account-runtime@micafe-pos-staging.iam.gserviceaccount.com`; no existía al consultar. El ID excede el límite de creación y fue corregido en la reconciliación del 2026-12-09. |
| Rol custom candidato | `saasPlatformFinancialAccountRuntime`; no existe al consultar |
| `roles/editor` de Compute | Presente; se conserva para rollback |
| Firestore Data Access | `DATA_READ` y `DATA_WRITE` activos para `datastore.googleapis.com`; sin miembros exentos en la política leída |
| Errores recientes del servicio | 0 entradas `severity>=ERROR` para `provisionarcuentaoperativatenantsaas` en los últimos 7 días |

Los errores observados no se pudieron atribuir a una identidad separada porque la función aún comparte la cuenta Compute. La política de auditoría acredita configuración, no ingestión completa ni captura de cada evento.

## Operaciones y permisos justificados por el código

El análisis sigue `provisionarCuentaOperativaTenantSaas` hasta `account-provisioning.ts`, `authorization.ts` y `audit.ts`.

| Camino | Operación | Permiso |
| --- | --- | --- |
| Inicializar Firestore Admin SDK | Leer metadatos de la base | `datastore.databases.get` |
| Autorizar operador y revisar empresa, cuenta, idempotencia y comandos | Lecturas por documento | `datastore.entities.get` |
| Comprobar si ya existe la cuenta para la clave operativa | Query Firestore por `empresaId` y `claveOperativa` | `datastore.entities.list` |
| Crear cuenta y recibos de comando/idempotencia/obligación de auditoría | Crear documentos | `datastore.entities.create` |
| Emitir evidencia y cerrar obligación de auditoría | Crear evidencia y actualizar obligación | `datastore.entities.create`, `datastore.entities.update` |
| Registrar rechazo de autorización | Crear y emitir evidencia auditable | `datastore.entities.get/create/update` |

El rol candidateado contiene únicamente `datastore.databases.get` y `datastore.entities.get/list/create/update`. No concede `delete`, Auth, Secret Manager, Storage, Scheduler, Cloud Run, IAM ni permisos de despliegue. Es un rol de datos a nivel de proyecto; no limita colecciones. El control de negocio/tenant permanece en la callable.

## Criterios del piloto posterior a integrar

1. Repetir este preflight con el SHA integrado y confirmar Function, proyecto, identidad actual y `DATA_READ`/`DATA_WRITE` sin exenciones.
2. Crear solo la cuenta runtime y el rol documentados, vincular el rol únicamente a la cuenta y no crear claves administradas por usuario.
3. Desplegar exclusivamente `functions:saas-platform-financial-account-provisioning` a staging. Verificar la revisión `READY`, 100 % de tráfico e identidad dedicada; mantener Compute `roles/editor` y build identity para rollback.
4. Ejecutar un smoke autenticado solo con fixture sintético y una clave de cuenta nueva. Confirmar creación de cuenta y recibos, replay idempotente y evidencia de auditoría. Probar rechazo sin autenticación/sin facultad sin usar clientes reales.
5. Reconciliar la cuenta/recibos de prueba que sean reversibles. Conservar cualquier evento append-only como evidencia sintética; no eliminar historial de auditoría.
6. Correlacionar Cloud Run y Firestore Data Access por revisión e identidad. Una denegación IAM, revisión inesperada, facultad no disponible o dato no sintético detiene el piloto; no ampliar permisos automáticamente.

## Riesgo, límites y rollback

- La callable crea una cuenta con saldo cero y escribe recibos y auditoría; el smoke positivo genera escritura sintética y deja evidencia append-only.
- Rollback: redeplegar el mismo codebase con la identidad Compute anterior mientras se conserve `roles/editor`. No eliminar la cuenta runtime ni su binding sin revisar consumidores.
- El árbol runtime conserva siete hallazgos moderados transitivos en `glob`/`minimatch`/`uuid` y dependencias de `gaxios`/`google-gax`; la auditoría no reporta críticos o altos tras la actualización no forzada. El cambio de dependencias queda limitado al lockfile de este codebase.
- El preflight y este cambio no autorizan producción, migración del build identity, cambio de otros codebases/jobs, retiro de `roles/editor`, Rules, Storage, aceptación legal, consulta o mutación de tenants reales.
- La migración global sigue incompleta. El inventario productivo más reciente conserva 113/133 Functions con runtime Compute y el Policy Simulator no permite concluir que retirar `roles/editor` sea seguro.

## Reconciliación post-merge — 2026-12-09

- Después de integrar #756 en `main@cdeae436c4b6c17ca4d94b7d23b0c3cfee8b681f`, la revalidación confirmó que la Function seguía activa en staging bajo Compute, que la cuenta runtime y el rol custom aún no existían, que Compute conservaba `roles/editor`, que Firestore Data Access seguía con `DATA_READ`/`DATA_WRITE` sin exenciones y que no había errores `severity>=ERROR` del servicio en los últimos siete días.
- El intento de crear `saas-platform-financial-account-runtime` fue rechazado por IAM con `INVALID_ARGUMENT` porque el ID tiene 39 caracteres (el límite es 30). La operación no creó la cuenta. Una lectura posterior confirmó que no existe ni la cuenta candidata ni el rol, y que no hay binding al runtime nuevo.
- Se corrigió el nombre en código y pruebas a `saas-platform-finacct-runtime` (29 caracteres). Este cambio debe integrarse y validarse antes de crear IAM o desplegar. Hasta entonces no se modifican Function, Rules, datos ni otros recursos de staging; producción permanece intacta.
