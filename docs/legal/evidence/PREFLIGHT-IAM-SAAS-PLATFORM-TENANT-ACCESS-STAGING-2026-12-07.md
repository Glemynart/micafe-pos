# Preflight IAM — `saas-platform-tenant-access` — staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Fuente local:** `main@ea9a66a6d89af98e07308c057592e127a20808fd`.
- **Proyecto consultado:** `micafe-pos-staging` (`192423427245`). Todas las consultas de nube de esta evidencia especificaron este proyecto.
- **Alcance:** lectura de metadatos de las dos Functions, identidad runtime/build, política IAM, política de auditoría Firestore, metadatos y política IAM del Secret Manager y conteo de errores. No se invocaron las Functions ni se leyeron documentos de negocio o valores de secretos.

## Estado remoto

| Function | Estado | Runtime | Cuenta runtime | Cuenta build | Última actualización remota |
|---|---|---|---|---|---|
| `obtenerDetalleEmpresaPlataformaSaas` | `ACTIVE` | Node.js 22 | `192423427245-compute@developer.gserviceaccount.com` | Compute predeterminada | `2026-10-23T23:14:52Z` |
| `reemitirCredencialInicialTemporalSaas` | `ACTIVE` | Node.js 22 | `192423427245-compute@developer.gserviceaccount.com` | Compute predeterminada | `2026-10-23T23:15:02Z` |

El lockfile de este codebase cambió en `bec60da` (#668), el 2026-10-24, después de las actualizaciones remotas observadas. El código de negocio no cambió después de su extracción en `d5ecbd5`; el siguiente despliegue debe salir de un SHA integrado actual y verificarse por revisión/identidad, sin reutilizar la antigüedad remota como prueba de versión.

## IAM y auditoría observados

- El binding de proyecto `roles/editor` incluye la cuenta Compute predeterminada. Se conserva para rollback; no se alteró.
- No existe una cuenta runtime dedicada `saas-platform-tenant-access` ni un rol custom del codebase en staging. En la lectura de roles custom solo apareció el rol previamente creado `saasPlatformResourcesRuntime`.
- `OPERATIONAL_PIN_PEPPER` existe y tiene una versión habilitada. Su política IAM concede `roles/secretmanager.secretAccessor` a Compute. No se leyó el contenido de la versión.
- La política de auditoría de `datastore.googleapis.com` incluye `DATA_READ` y `DATA_WRITE`, sin miembros exentos.
- Las consultas de Cloud Logging encontraron cero entradas `severity>=ERROR` en siete días para los servicios Cloud Run de estas dos Functions. La auditoría de Firestore registra la identidad compartida Compute, por lo que el historial previo no permite atribuir operaciones a un codebase individual.

## Matriz derivada del código local

`obtenerDetalleEmpresaPlataformaSaas` realiza lecturas de empresa, suscripción, configuración, incorporaciones, membresías, credenciales, plan y provisionamiento. `reemitirCredencialInicialTemporalSaas` revalida operador/empresa/membresía/incorporaciones, consulta el principal mediante `getAuth().getUser(uid)`, lee `OPERATIONAL_PIN_PEPPER` y crea o actualiza documentos de usuario, credencial, incorporación y auditoría en Firestore. El camino revisado no contiene eliminación de entidades Firestore.

Permisos mínimos candidatos para verificar con Emulator y Cloud Logging durante el piloto:

| Ámbito | Permisos candidatos | Alcance |
|---|---|---|
| Firestore | `datastore.databases.get`, `datastore.entities.get`, `datastore.entities.list`, `datastore.entities.create`, `datastore.entities.update` | Rol custom limitado a la identidad runtime; IAM de Firestore sigue siendo de proyecto y no reemplaza autorización por tenant/facultad. |
| Firebase Auth | `firebaseauth.users.get` | Rol custom; el flujo revisado solo resuelve el usuario existente. |
| Secret Manager | `secretmanager.versions.access` mediante `roles/secretmanager.secretAccessor` | Binding al recurso `OPERATIONAL_PIN_PEPPER`, no al proyecto. |

No se incorpora `datastore.entities.delete`, Auth de creación/actualización, ni permiso de Secret Manager al rol custom de proyecto. El smoke positivo de la reemisión requiere un tenant sintético aislado; sus PINs temporales no deben quedar en logs o evidencia y los hechos de auditoría append-only deben identificarse como sintéticos.

## Disposición y límites

- **Resultado del preflight:** elegible para preparar el piloto staging bajo ADR-SAAS-105, condicionado a validar los permisos en Emulator, desplegar desde el SHA integrado, confirmar nuevamente auditoría IAM/Firestore, otorgar Secret Accessor solo en el secreto citado y ejecutar smoke sintético autenticado.
- Este preflight no crea identidad/rol, no modifica permisos, no despliega, no invoca las Functions y no accede a datos de tenants. Producción, Rules, Storage y Scheduler no se consultaron ni modificaron.
- Compute conserva `roles/editor` y el acceso al secreto para rollback. El cambio de runtime debe limitarse a `functions:saas-platform-tenant-access`; el resto de identidades y workloads queda fuera.
- El inventario global, los seis jobs Scheduler, las cuentas de build, service agents, las claves Firebase Admin SDK sin consumidor identificado y el Policy Simulator siguen siendo gates abiertos para cualquier retiro global de `roles/editor`.

## Preparación local de implementación — rama no integrada

- La base actualizada es `main@ae537776c8511443190a4bb78f2df55008623a04`, luego del merge documental de #749. Sus checks de PR terminaron `SUCCESS`; el post-merge `47958521547` seguía en ejecución durante esta captura.
- `functions-platform-tenant-access/src/runtime-identity.ts` asigna ambas Functions a `saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com` solo para `micafe-pos-staging`; Emulator/discovery no fija identidad y otros proyectos reales fallan cerrado. El ID de cuenta tiene 28 caracteres; Google exige 6–30 caracteres, minúsculas, números y guiones ([documentación oficial](https://docs.cloud.google.com/iam/docs/service-accounts-create)).
- El rol custom `iam/saas-platform-tenant-access-runtime-role.yaml` contiene exactamente `datastore.databases.get`, `datastore.entities.get/list/create/update` y `firebaseauth.users.get`. El permiso de Secret Manager se mantiene fuera del rol y requiere un binding `roles/secretmanager.secretAccessor` limitado al secreto `OPERATIONAL_PIN_PEPPER`.
- `functions-platform-tenant-access/src/index.ts` aplica la identidad a las dos Functions, conservando el Secret solo en la reemisión. El workflow CI ejecuta el test de mapping fail-closed y la lista exacta del rol.
- Validación local posterior al cambio: build TypeScript PASS; discovery 2/2 PASS; module-load 1/1 PASS; runtime IAM/rol 4/4 PASS; `git diff --check` PASS.
- `npm audit --omit=dev` encontró inicialmente 2 vulnerabilidades críticas y 8 moderadas en dependencias transitivas. `npm audit fix` sin `--force` actualizó el lockfile y dejó 0 críticas y 7 moderadas. No se hicieron cambios de rangos en `package.json` ni actualizaciones forzadas; las 7 moderadas son un pendiente independiente que no se debe presentar como resuelto.
- Ninguna identidad/rol fue creada ni se modificó IAM o Functions en la nube. El siguiente paso, tras integrar el PR de código, es repetir el preflight en staging, crear la cuenta y rol custom, conceder Secret Accessor solo en el secreto citado, desplegar exclusivamente `functions:saas-platform-tenant-access` y probar con datos sintéticos. Compute queda intacta para rollback.

## Fuentes internas revisadas

- `ADR-SAAS-105-identidades-runtime-functions-minimo-privilegio.md`.
- `docs/legal/evidence/IAM-RUNTIME-PRODUCCION-READONLY-2026-12-07.md`.
- `docs/legal/evidence/POSTFLIGHT-IAM-SAAS-PLATFORM-RESOURCES-STAGING-2026-12-07.md`.
- `functions-platform-tenant-access/src/index.ts` y el patrón de mapping probado en `functions-platform-resources/src/runtime-identity.ts` y `functions-platform-resources/src/runtime-identity.test.ts`.
- `functions/src/platform/tenant-access-detail.ts`, `functions/src/platform/tenant-access-reemision.ts`, `functions/src/credential-core/emitir-credencial-inicial.ts` y `functions/src/credential-core/provisionar-credencial-inicial-tenant.ts`.
