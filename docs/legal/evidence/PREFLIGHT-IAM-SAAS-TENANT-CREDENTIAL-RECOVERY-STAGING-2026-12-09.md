# Preflight IAM de `saas-tenant-credential-recovery` en staging — 2026-12-09

## Alcance y fuente

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, migración incremental por codebase conforme a ADR-SAAS-105, alternativa C.
- **ADR funcional:** ADR-SAAS-058, autoridad de administrador del tenant y secreto canónico de recuperación.
- **Base inspeccionada:** `main@264ce5d07b0f717eaf884e8f50196bcb36ab1fd9`.
- **Entorno:** `micafe-pos-staging` (`192423427245`), región `us-central1`.
- **Codebase:** `saas-tenant-credential-recovery`; único endpoint `restablecerCredencialOperativa`.
- **Método:** consultas metadata-only con `gcloud`, inspección del código y pruebas locales del codebase. No se leyó el contenido del secreto ni documentos de tenants.
- **Fuera de alcance:** producción; identidad de build; otros codebases y Scheduler; Rules, Storage; retirar `roles/editor`; usar datos reales o cambiar el estado de un negocio real.

## Estado remoto antes del corte

| Recurso | Evidencia de staging |
|---|---|
| Function | `restablecerCredencialOperativa` está `ACTIVE`, Node.js 22, región `us-central1`, runtime y build con Compute predeterminada; revisión `restablecercredencialoperativa-00004-xay`, actualizada `2026-10-23T23:14:15Z`. |
| Cuenta runtime candidata | `saas-tenant-recovery-runtime@micafe-pos-staging.iam.gserviceaccount.com` no existe. El ID es de 28 caracteres; Google limita el ID a 6–30 caracteres y minúsculas, dígitos o guiones ([documentación oficial](https://docs.cloud.google.com/iam/docs/service-accounts-create)). |
| Rol custom candidato | `saasTenantCredentialRecoveryRuntime` no existe. |
| Secreto | `OPERATIONAL_PIN_PEPPER` existe. Su política actual no contiene la identidad runtime candidata; el valor no se leyó. |
| Auditoría Firestore | `datastore.googleapis.com` conserva `DATA_READ` y `DATA_WRITE`, sin exenciones observadas. |
| Auditoría Secret Manager | `secretmanager.googleapis.com` conserva `DATA_READ`; no se leyeron versiones del secreto. |
| Compute predeterminada | Se conserva intacta para rollback. No se cambió IAM remoto ni se desplegó Functions. |

El preflight describe el estado previo; no acredita todavía ejecución con la identidad dedicada.

## Matriz derivada del camino de código

`restablecerCredencialOperativa` valida la sesión del administrador, resuelve tenant y membresía en servidor, consulta empresa/usuarios y credenciales, crea y actualiza registros de restablecimiento y auditoría en transacciones Firestore, y revoca los refresh tokens del UID autorizado. También lee `OPERATIONAL_PIN_PEPPER` para derivar la credencial. No emite custom tokens.

| Operación | Permiso propuesto | Ámbito |
|---|---|---|
| Metadata Firestore requerida por Admin SDK | `datastore.databases.get` | Proyecto staging, rol custom del runtime |
| Leer documentos de negocio, membresía, usuario y restablecimiento | `datastore.entities.get` | Proyecto staging, rol custom del runtime |
| Consultar credenciales y obligaciones de auditoría | `datastore.entities.list` | Proyecto staging, rol custom del runtime |
| Crear el restablecimiento, credencial y obligaciones append-only | `datastore.entities.create` | Proyecto staging, rol custom del runtime |
| Actualizar el estado de credenciales y restablecimientos existentes | `datastore.entities.update` | Proyecto staging, rol custom del runtime |
| Resolver usuario y revocar tokens | `firebaseauth.users.get`, `firebaseauth.users.update` | Proyecto staging, rol custom del runtime |
| Leer el pepper | `roles/secretmanager.secretAccessor` | Solo el secreto `OPERATIONAL_PIN_PEPPER` |

El rol custom no incorpora Secret Manager, `datastore.entities.delete`, `iam.serviceAccounts.signBlob`, permisos de IAM, Storage, Scheduler ni roles amplios. Las comprobaciones server-side y aislamiento por tenant siguen siendo necesarias; IAM Firestore es de proyecto y no separa documentos por negocio.

## Cambios locales preparados

- El resolver fija la cuenta dedicada únicamente para `micafe-pos-staging`; Emulator y discovery local quedan sin identidad de nube, y proyectos reales no aprobados (incluida producción) fallan cerrado.
- La opción runtime se agrega únicamente a `restablecerCredencialOperativa`; no cambia su handler, CORS, autoridad, secreto ni datos persistidos.
- El rol custom declara exactamente los siete permisos de la matriz. El permiso del secreto requiere binding separado al recurso secreto.
- `npm audit fix` sin `--force` actualizó el lockfile dentro de los rangos declarados. La auditoría de dependencias de producción pasó de 2 críticas y 8 moderadas a 0 críticas, 0 altas y 7 moderadas transitivas; no se forzaron saltos mayores. Las moderadas remanentes requieren análisis de alcanzabilidad independiente antes de presentarlas como corregidas.
- Validación local limpia del paquete: build TypeScript PASS; discovery 3/3; module-load 1/1; runtime IAM/rol 5/5; aislamiento/handler 4/4. `git diff --check` PASS.

## Secuencia requerida antes del despliegue

1. Integrar el PR revisado y repetir este preflight contra el SHA de `main`.
2. Confirmar nuevamente que el proyecto activo es `micafe-pos-staging`, que la cuenta/rol candidatos siguen ausentes, que las auditorías siguen habilitadas y que `roles/editor` permanece en Compute.
3. Verificar compatibilidad IAM y crear únicamente la identidad `saas-tenant-recovery-runtime`, el rol `saasTenantCredentialRecoveryRuntime` con la matriz anterior, su binding de proyecto a esa sola identidad y `roles/secretmanager.secretAccessor` al secreto citado.
4. Desplegar solo `functions:saas-tenant-credential-recovery` en staging. No migrar la identidad de build.
5. Verificar configuración del runtime, revisión lista y tráfico 100 %; hacer smoke sintético negativo y positivo con actor y tenant de prueba autorizados; no usar sesión ni datos de Diana.
6. Revisar auditorías Firestore y Secret Manager, errores de autorización y errores de Cloud Run. Si falla, volver el runtime a Compute mientras se conserva su binding para rollback; no ampliar permisos automáticamente.

## Estado y límites

Este documento y el código preparan un piloto en staging. En esta captura no se creó la cuenta ni el rol, no se cambiaron bindings, no se desplegó y no se invocó la Function remota. Producción, Rules, Storage e identidad de build permanecen sin cambios. `roles/editor` no puede retirarse mientras otras Functions, identidades de build o Scheduler dependan de Compute.
