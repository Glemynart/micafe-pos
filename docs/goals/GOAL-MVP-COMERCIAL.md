# Goal — G-SAAS-02: Primer cliente real operando un Trial anual

> G-SAAS-02 es el Goal activo. G-SAAS-01 permanece documentado debajo como
> baseline histórico completado. Este Goal no se cierra por compilación, CI,
> provisioning o inicio del Trial: exige completar el Trial real y documentar
> su conversión o suspensión contractual.

## Identidad estable

- **Goal:** `G-SAAS-02`
- **Resultado:** un primer cliente real opera MiCafe POS durante el Trial ANUAL server-side establecido por su contrato; la regla general es 30 días y ADR-SAAS-087 autoriza únicamente 15 días para Distribuidora Las Jiménez. Incluye provisioning reproducible, onboarding, operación crítica, soporte, recuperación cuando aplique y cierre contractual evidenciado.
- **Estado:** ACTIVO
- **Inicio formal:** 2026-08-12
- **Rama base:** `main @ de0d37d8497e394f90b186875e33f28e1aec2693` (PR #621 integrado; CI post-merge `39012228598` terminó `success` para este SHA.)
- **Fuente de autorización:** `AUTORIZACIÓN DE EJECUCIÓN — G-SAAS-02`
- **Decisiones comerciales preservadas:** precio público anual `1.800.000 COP`; oferta específica aprobada para Bodega `1.600.000 COP` por el año, pago manual, Trial estándar de 30 días y excepción individual de 15 días solo para Distribuidora Las Jiménez según ADR-SAAS-087; todos los módulos disponibles y un Espacio operativo interno. La oferta del tenant no cambia el precio público del Plan.

## Ampliación aprobada — consulta Dusema de solo lectura

- El 2026-12-08 el responsable aprobó incorporar a `M2 → E2.2` el release operativo de `consultarTenantDusemaSaas`, porque la tarjeta “Tenant Dusema” del Backoffice no tenía backend en staging.
- Alcance de la aprobación: identidad runtime dedicada, permisos mínimos, secretos ya existentes por referencia, corrección de vulnerabilidades críticas, PR revisable y despliegue únicamente en `micafe-pos-staging` con validación sintética.
- No autoriza leer valores de Secret Manager, consultar el tenant real de Diana, cambiar Rules/Storage, desplegar otros codebases ni modificar producción. El Goal sigue ACTIVO y este trabajo no completa el Trial del cliente.

## Ampliación aprobada — piloto IAM de provisioning financiero en staging

- El 2026-12-08 el responsable autorizó incluir `saas-platform-financial-account-provisioning` en `G-SAAS-02 → M2 → E2.2` únicamente para migración de runtime y validación sintética en `micafe-pos-staging`, según ADR-SAAS-105 alternativa C.
- PR #756 y #757 integraron el runtime fail-closed y el nombre válido de la cuenta dedicada; PR #758 registró el postflight parcial y quedó integrado en `main@060d1bdce014dea9ed90f660df2a2090f2f5f42d`.
- La autorización no cubre producción, otro codebase, cambios a Rules/Storage, retiro de `roles/editor`, ni cambios comerciales sobre tenants. El piloto requiere demostrar escritura con tenant sintético y conservar evidencia separada del replay idempotente; no se considera certificado por el solo éxito de creación.

## Control de App Hosting productivo — 2026-12-08

- App Hosting tiene los lanzamientos automáticos **habilitados** para `main`. Una pestaña nueva de Firebase Console confirmó este estado; la lectura previa que los mostraba inhabilitados era obsoleta.
- Los merges de #753 (`facdf4d7a6c00323d4c9fb78bd60b098140f5651`) y #754 (`5805b405bcf7bb8211640c9dae99ef1eb9e565a1`) originaron `build-2026-12-08-005` y `build-2026-12-08-006`. Ambos terminaron `SUCCESS`; el build 006 está listo y sirve el 100 % del tráfico. Estos rollouts solo actualizaron App Hosting, no Functions, Rules ni Storage.
- Para conservar rollouts automáticos de la aplicación y evitar builds por cambios aislados de documentación o codebases backend, se guardó el filtro “Compilar solo si los cambios están en”: `app/**`, `components/**`, `contexts/**`, `hooks/**`, `lib/**`, `public/**`, `package.json`, `package-lock.json`, `pnpm-workspace.yaml`, `next.config.mjs`, `postcss.config.mjs`, `tsconfig.json`, `next-env.d.ts`, `firebase.json`, `apphosting.yaml`, `components.json`, `middleware.ts`, `proxy.ts` e `instrumentation.ts`. La consola mostró el filtro persistido y el control Guardar deshabilitado; esta configuración no produjo otro build.
- No se inició un despliegue manual ni se cambiaron Functions, Rules o Storage. El único ajuste productivo adicional fue el filtro de disparadores de App Hosting descrito arriba.

## Alcance

### ADR-SAAS-121 aceptado — aceptación simple del bundle por tenant — 2026-12-10

- El responsable aprobó la alternativa A: el admin autenticado revisa enlaces a los cuatro documentos, acepta expresamente los Términos y el Anexo estándar y declara su facultad; Política y Aviso se distinguen como informativos. La ficha particular deja de ser requisito para aceptar el contrato base, y los tratamientos no estándar conservan su adenda/bloqueo específico.
- ADR-SAAS-121 supersede solo las cláusulas de ADR-SAAS-108/115/116 que obligaban a completar y verificar una ficha tenant antes de la aceptación base. Se mantienen control por tenant, hashes exactos, recibo inmutable, validación server-side, aislamiento, acceso a privacidad/soporte y prohibición de aceptar por Diana.
- El bundle v0.18 publicado se conserva como evidencia histórica. La rama `codex/e2-2-legal-release-v019` prepara la versión factual v0.19, con aceptación estándar, huellas y compatibilidad con recibos históricos; las suites focalizadas local/Emulator pasan. El responsable autorizó posteriormente el PR y, si supera los gates, el despliegue a producción de App Hosting, Rules y solo `saas-legal`, más la exigibilidad auditada solo para Diana. Ella debe aceptar en su propia sesión; no se simula su aceptación. No cambian plan, precio, pago ni vigencia; Wompi sigue excluido.

### Checkpoint post-merge PR #768/#769 — publicación v0.19 — 2026-12-10

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #768 publicó el bundle factual v0.19 y se integró por squash en `main@e289f369d33f741f4b536ad278435e958ce61446`; su CI requerido terminó `SUCCESS` en [run 48636022992](https://github.com/Glemynart/micafe-pos/actions/runs/48636022992). El PR #769 corrigió solo el texto informativo del control Backoffice para reconocer el Anexo estándar aprobado por ADR-SAAS-121; quedó integrado en `main@e621faeb06565403d082adc2451bbbed233e828f` y su CI requerido terminó `SUCCESS` en [run 48671668749](https://github.com/Glemynart/micafe-pos/actions/runs/48671668749). La CI post-merge de #769 [48676189022](https://github.com/Glemynart/micafe-pos/actions/runs/48676189022) aún estaba en ejecución al registrar este checkpoint.
- App Hosting de producción terminó automáticamente los rollouts `rollout-2026-12-10-003` para `e289f36` y `rollout-2026-12-10-004` para `e621fae`; ambos terminaron `SUCCEEDED`, y el build 004 quedó `READY` con el SHA integrado exacto. El segundo cambio solo ajusta texto UI; no requiere volver a desplegar Functions o Rules.
- Las cuatro rutas de `https://pos.dusema.com/legal/v0.19/` respondieron HTTP 200; los hashes SHA-256 calculados sobre las respuestas recibidas coincidieron con las huellas del candidato: Términos `ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b`; Política `8182f6a6adfd30977f57e62137c5740a8b13a97eb7f5f56b9372db5c53f0b3f6`; Aviso `23b3693279af1d2e8c26c6bbc97d3a9e81da335888538d0945b715344e9919a4`; Anexo `a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031`.
- Desde el SHA exacto `e289f36`, se desplegó solo `functions:saas-legal`: 18/18 Functions aparecen `ACTIVE`, Node.js 22 y con la cuenta runtime dedicada `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com`. El Ruleset productivo `38c6fc5e-2697-487c-845e-3f1785614594` coincide con el SHA local candidato `c41f5f4e165d9a0e1e839cf18683ff137c24c30f34f404d36a36506bd7d8ec62`. La auditoría Firestore conserva `DATA_READ` y `DATA_WRITE` de `datastore.googleapis.com`, sin exenciones.
- No se cambió el plan, precio, pago ni vigencia de Diana. El documento `saas_legal_release_controls/distribuidora-las-jimenez` aún no existe (lectura 404): **no se ha activado la exigibilidad ni se ha creado aceptación**. El siguiente paso autorizado es inicializar `PREPARACION` y solicitar `EXIGIBLE` mediante la callable auditada desde Backoffice, limitada a Diana; después ella debe aceptar desde su sesión. El navegador integrado no estaba disponible al verificar este checkpoint, por lo que la transición queda pendiente de ese acceso.
- Exportación/supresión/restauración con datos reales e IAM global de mínimo privilegio siguen sin certificación; no se presentan como capacidades completadas. Wompi continúa excluido.

### Checkpoint post-merge PR #767 — click-wrap legal por tenant — 2026-12-10

- PR #767 quedó integrado por squash en `main@219b4610f3b16a7feb28957c61346de5dfc3cab0`; su CI del HEAD `624dcab9bcf22694495cf91762dccbcb36560473` terminó `SUCCESS` en el run [48605691642](https://github.com/Glemynart/micafe-pos/actions/runs/48605691642). La CI post-merge [48625891546](https://github.com/Glemynart/micafe-pos/actions/runs/48625891546) terminó `SUCCESS`.
- App Hosting de producción terminó automáticamente el rollout `rollout-2026-12-10-002`: `build-2026-12-10-002`, `READY`, SHA exacto `219b4610f3b16a7feb28957c61346de5dfc3cab0`, con 100 % del tráfico y sin reconciliación pendiente. Este rollout solo actualizó App Hosting; no desplegó Functions ni Rules.
- El responsable autorizó después preparar y, superados los gates, publicar el bundle v0.19 y desplegar los componentes necesarios para exigirlo únicamente a Distribuidora Las Jiménez. Wompi queda excluido. La autorización no permite aceptar por Diana: la administradora del tenant debe revisar y aceptar personalmente desde su propia sesión. No cambia su plan, precio ni período pagado.
- La aceptación permanece apagada hasta comprobar en el corte exacto el bundle y los hashes públicos, Functions legales, Rules, contrato vigente, control tenant-específico y smoke sintético. Exportación, supresión/restauración reales e IAM de mínimo privilegio siguen sin certificación completa y deben describirse como límites, no como capacidades certificadas.
- **PR actual esperado para E2.2:** release factual/legal v0.19 con cuatro copias versionadas, huellas, revisión interna, compatibilidad de Rules y pruebas. Después del merge: preflight del SHA integrado, despliegue coordinado y verificación sintética; únicamente entonces, activación auditada para Diana. La aceptación permanece a cargo de ella.

### Checkpoint post-merge PR #763 — postflight e inventario IAM — 2026-12-09

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #763 quedó integrado por squash en `main@af9bdcccc2de28233802e3197e40430abb90a820`. El CI requerido del HEAD `487d49f4b429664230b320cf36fb92e6aa44e7b1` terminó `SUCCESS` en el run [48387002352](https://github.com/Glemynart/micafe-pos/actions/runs/48387002352), 130 pasos.
- El PR reconcilió el postflight del piloto `saas-operational-auth` en staging y el inventario de Functions/workloads. La observación cuenta 133 Functions de producción y 147 de staging; 113/118 aún usan Compute en runtime, todas usan Compute como identidad de build y seis Scheduler por proyecto usan Compute para OIDC. El inventario Cloud Run se limita a `us-central1`; GCE/GKE y Policy Simulator conservan limitaciones documentadas.
- `roles/editor` se mantiene para rollback y consumidores existentes. No se declaró completa la migración IAM, no se retiró el rol y el merge documental no cambió IAM ni desplegó recursos.
- **Siguiente PR esperado al cerrar ese checkpoint:** migración runtime fail-closed de `saas-tenant-credential-recovery` solo para staging, con rol mínimo Firestore/Auth y acceso separado al secreto `OPERATIONAL_PIN_PEPPER`, bajo ADR-SAAS-105 alternativa C y ADR-SAAS-058. Ese PR (#764) quedó integrado y su postflight se registra abajo.

### Checkpoint post-merge PR #764 — piloto IAM de recuperación de credencial tenant en staging — 2026-12-09

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #764 quedó integrado por squash en `main@a4ae6cebd134c98a4dcd33d20e21733175eb0f78`. CI del PR (`48394588152`) y CI post-merge ([run `48401167840`](https://github.com/Glemynart/micafe-pos/actions/runs/48401167840)) terminaron `SUCCESS` para el SHA integrado.
- El preflight repetido en `micafe-pos-staging` (`192423427245`) encontró la cuenta runtime y rol custom ausentes, confirmó auditoría Firestore/Secret Manager y `roles/editor` intactos. Luego se creó `saas-tenant-recovery-runtime`, con rol `saasTenantCredentialRecoveryRuntime` de siete permisos Firestore/Auth y `roles/secretmanager.secretAccessor` solo sobre `OPERATIONAL_PIN_PEPPER`. No se generaron claves administradas.
- Se desplegó únicamente `functions:saas-tenant-credential-recovery`. La callable está `ACTIVE`, Node.js 22, revisión `restablecercredencialoperativa-00005-mib`, 100 % del tráfico y runtime dedicado. La identidad de build continúa siendo Compute; `roles/editor` permanece disponible para rollback.
- Una enumeración metadata-only posterior confirma 147 Functions en staging: 117 todavía tienen Compute en runtime y las 147 conservan Compute como identidad de build. El corte #764 redujo en una la cuenta runtime Compute de staging; no modificó producción.
- El smoke remoto anónimo respondió HTTP 401 `UNAUTHENTICATED`; Secret Manager Data Access registró dos accesos al pepper por la identidad dedicada, sin leer ni imprimir su valor. No aparecieron lecturas Firestore de esa identidad ni errores `severity>=ERROR` de Cloud Run en la ventana de dos horas revisada. Este resultado negativo no demuestra el camino autenticado.
- **Smoke funcional positivo de ADR-SAAS-058 pendiente:** la ficha sintética abierta en Backoffice está suspendida y su administrador inicial tiene una credencial temporal pendiente de activación. No se reactivó ni se reemitió la credencial en este corte, y no se ejecutó un restablecimiento contra un miembro no administrador sintético. La prueba debe verificar revocación, recuperación temporal, activación y auditoría; después el tenant debe quedar suspendido.
- No se tocó producción, Rules, Storage ni datos reales. El inventario IAM global sigue incompleto: Functions de ambos proyectos aún declaran Compute como identidad de build, varios runtimes y seis Schedulers por proyecto usan Compute, y no se puede retirar `roles/editor` todavía. Detalle: [postflight IAM de recuperación de credencial tenant en staging](../legal/evidence/POSTFLIGHT-IAM-SAAS-TENANT-CREDENTIAL-RECOVERY-STAGING-2026-12-09.md) e [inventario IAM](../legal/evidence/INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md).

### Checkpoint post-merge PR #762 — IAM de `saas-operational-auth` en staging — 2026-12-09

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #762 quedó integrado por squash en `main@264ce5d07b0f717eaf884e8f50196bcb36ab1fd9`; CI del PR (`48291729705`) y CI post-merge ([`48297953985`](https://github.com/Glemynart/micafe-pos/actions/runs/48297953985)) terminaron `SUCCESS`.
- Se desplegó solo `functions:saas-operational-auth` a `micafe-pos-staging`. `autenticarOperativo` está `ACTIVE` en Node.js 22 bajo `saas-operational-auth-runtime`; tras activar auditoría de acceso al secreto y redeplegar la misma Function, `autenticaroperativo-00005-muj` recibe el 100 % del tráfico (actualización `2026-12-09T18:49:58Z`).
- El rol runtime contiene seis permisos Firestore/Auth aprobados; el rol de firma se limita a `iam.serviceAccounts.signBlob` en la cuenta runtime. `OPERATIONAL_PIN_PEPPER` está limitado al recurso secreto, aunque su política contiene tres identidades autorizadas (runtime operativo, runtime de tenant access y Compute). No se leyó el secreto.
- El smoke sintético rechazó una credencial inválida y aceptó la temporal hasta el paso de activación directa; se canceló la activación y el tenant `E2_2-OPAUTH-SMOKE-20261209-01` quedó suspendido, con trial sin cambios y credencial pendiente.
- Firestore Data Access registró los nueve eventos del smoke original y dos consultas del smoke negativo posterior; no hubo denegaciones ni errores `ERROR` de Cloud Run en las dos horas revisadas. Secret Manager Data Access `DATA_READ` se habilitó solo en staging y se observaron dos lecturas del secreto bajo la identidad dedicada; el valor nunca se leyó ni imprimió.
- El inventario del 2026-12-09 actualiza la cifra histórica: producción tiene 133 Functions, 113 con Compute en runtime; staging tiene 147, 118 con Compute en runtime. Las 133/147 también declaran Compute como identidad de build y hay seis Scheduler OIDC con esa cuenta en cada proyecto. Compute conserva `roles/editor`; no es seguro retirarlo hasta migrar y verificar runtimes, builds y jobs. Policy Simulator no cubre todos los recursos observados. No se modificó producción, Rules, Storage ni aceptación contractual.
- Evidencia: [postflight de `saas-operational-auth` en staging](../legal/evidence/POSTFLIGHT-IAM-SAAS-OPERATIONAL-AUTH-STAGING-2026-12-09.md) e [inventario IAM actual de Functions y workloads](../legal/evidence/INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md).

### Checkpoint PR #756/#757/#758 y piloto IAM parcial en staging — `saas-platform-financial-account-provisioning` — 2026-12-08

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #756 integró el fail-closed runtime y el rol mínimo en `main@cdeae436c4b6c17ca4d94b7d23b0c3cfee8b681f`; PR #757 corrigió el ID de cuenta y quedó integrado por squash en `main@6737b579e0c65ae00f1ce6cf4080f6e166dc1c2d`. El CI del #757 (`48198207978`) y el CI post-merge (`48203119757`) terminaron `SUCCESS`.
- El preflight repetido en `micafe-pos-staging` (`192423427245`) confirmó la callable `provisionarCuentaOperativaTenantSaas` activa bajo Compute, la cuenta y rol candidatos ausentes, Data Access `DATA_READ`/`DATA_WRITE` sin exenciones y Compute `roles/editor` disponible para rollback. Antes del deploy no se observaron errores `severity>=ERROR` de la callable en siete días.
- Después del preflight se creó `saas-platform-finacct-runtime`, sin claves administradas, el rol custom `saasPlatformFinancialAccountRuntime` con cinco permisos Firestore (`databases.get`, `entities.get/list/create/update`) y un único binding del rol a esa identidad. Compute conserva `roles/editor`.
- Desde el árbol exacto de `main@6737b57` se desplegó solo `functions:saas-platform-financial-account-provisioning` a staging. La callable quedó `ACTIVE`, Node.js 22, revisión `provisionarcuentaoperativatenantsaas-00003-gij`, 100 % del tráfico y runtime dedicado. La build identity permanece en Compute.
- Smoke negativo anónimo: la callable respondió HTTP `401 UNAUTHENTICATED`. En Backoffice se verificó el operador autorizado y el fixture sintético `E2_2-BODEGA-STAGING-FIXTURE`, inicialmente `suspendida` con suscripción `suspended`. Un intento autenticado con valores sintéticos alcanzó Firestore bajo la nueva identidad; Data Access registró lecturas y un `Rollback`, sin `Commit`. No se confirmó ni se creó una cuenta operativa.
- El 2026-12-08 se intentó reactivar el fixture por su acción canónica de lifecycle. El servicio rechazó la transición con `READINESS_COMERCIAL_INCOMPLETA [400]`; la ficha siguió en `suspendida`, revisión 3, y la suscripción siguió `suspended`, revisión 2. No se reintentó ni se alteró directamente el estado comercial.
- El código exige readiness comercial vigente o una relación contractual elegible antes de activar una empresa; el mensaje de error no expuso la relación o vigencia concreta que falta. No se atribuye el rechazo a una fecha o contrato específicos sin leer ese expediente.
- El 2026-12-08 (America/Bogota; `2026-12-09` UTC) se creó por Bootstrap canónico el tenant sintético `E2_2-IAM-FINPROV-SMOKE-20261209`, plan `MVP_COMERCIAL` v2 y trial estándar de 30 días. La primera provisión autenticada confirmó éxito y Cloud Audit Logs registró dos commits bajo `saas-platform-finacct-runtime`: cuenta/recibos y auditoría. Un segundo envío con la misma clave de negocio creó un envelope distinto y recibió `CUENTA_YA_EXISTE [409]`; no se considera replay idempotente. La ficha de staging terminó en `suspendida`, revisión 2, con suscripción `trialing`, revisión 1, y credencial temporal pendiente de activación.
- **Estado del piloto para el alcance aprobado: escritura en staging y replay idempotente separado verificados.** La escritura y auditoría se observaron bajo la identidad dedicada en `micafe-pos-staging`; PR #760 quedó integrado por squash en `main@c4b54e90b72b93bf1290afab96e9af6b015c46a9` e incorporó una prueba de Firestore Emulator que repite el mismo envelope contra el artefacto compilado, verifica una cuenta/recibos/auditoría únicos y limpia los documentos sintéticos. El formulario de Backoffice todavía genera UUID nuevos en cada envío, así que no se afirma un replay remoto autenticado contra staging. El fixture sintético retenido continúa suspendido y no se omitió su gate comercial.
- No se modificó producción, Rules, buckets o datos reales. Evidencia: [preflight y postflight IAM de provisioning financiero en staging](../legal/evidence/POSTFLIGHT-IAM-SAAS-PLATFORM-FINANCIAL-ACCOUNT-PROVISIONING-STAGING-2026-12-08.md).

### Checkpoint post-merge PR #750 — IAM de `saas-platform-tenant-access` en staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #750 integró la identidad runtime fail-closed y el rol mínimo en `main@f29b0291dcd09a2a86bc2a8269f04d6881f93cfe`. CI post-merge [run 47964465261](https://github.com/Glemynart/micafe-pos/actions/runs/47964465261) terminó `success` para ese SHA.
- En `micafe-pos-staging` se creó `saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com`, con el rol custom `saasPlatformTenantAccessRuntime` de seis permisos Firestore/Auth y `roles/secretmanager.secretAccessor` solo sobre `OPERATIONAL_PIN_PEPPER`. No tiene claves administradas por usuario.
- Se desplegó únicamente `functions:saas-platform-tenant-access` desde el SHA integrado. `obtenerDetalleEmpresaPlataformaSaas` y `reemitirCredencialInicialTemporalSaas` están `ACTIVE` en Node.js 22 bajo la nueva identidad. Compute conserva `roles/editor` para rollback.
- **Estado: lectura autenticada verificada en staging.** El detalle del fixture retenido se abrió en Backoffice el 2026-12-08 con el operador autorizado; Cloud Run respondió HTTP 200 y Cloud Logging atribuyó 24 lecturas Firestore sin error a la identidad dedicada. No se llamó la reemisión de credencial ni se consultó el tenant real. El panel adicional “Tenant Dusema” muestra error porque su callable `consultarTenantDusemaSaas` no está desplegada en staging; esa superficie queda fuera de este piloto y requiere otro preflight.
- Evidencia y pendientes: [postflight staging de `saas-platform-tenant-access`](../legal/evidence/POSTFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07.md). La migración global, el inventario completo y la evaluación para retirar `roles/editor` siguen pendientes conforme a ADR-SAAS-105.

### Checkpoint IAM — preflight read-only de `saas-platform-tenant-access` en staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`; fuente `main@ea9a66a6d89af98e07308c057592e127a20808fd` (PR #743 integrado; el CI post-merge todavía figuraba `in_progress` al cerrar este preflight).
- La lectura metadata-only de `micafe-pos-staging` (`192423427245`) encontró activas `obtenerDetalleEmpresaPlataformaSaas` y `reemitirCredencialInicialTemporalSaas`, ambas con runtime y build en Compute. Su última actualización remota es del 2026-10-23; el commit #668 actualizó sus lockfiles el 2026-10-24, por lo que el próximo piloto debe desplegar el código integrado actual y confirmar su revisión exacta.
- Firestore tiene `DATA_READ` y `DATA_WRITE` activos para `datastore.googleapis.com`, sin exenciones. Compute conserva `roles/editor`; el secreto `OPERATIONAL_PIN_PEPPER` tiene una versión habilitada y concede `roles/secretmanager.secretAccessor` únicamente a Compute. Aún no existen la identidad ni el rol custom de `saas-platform-tenant-access`.
- La matriz derivada del código requiere Firestore `databases.get` y `entities.get/list/create/update`, Auth `firebaseauth.users.get` y acceso `secretmanager.versions.access` limitado a `OPERATIONAL_PIN_PEPPER`; no se identificó borrado Firestore en el camino de reemisión. Las consultas actuales usan Compute compartido, así que los eventos Data Access no se pueden atribuir a este codebase. No hubo errores `severity>=ERROR` de estas Functions en siete días.
- No se modificaron IAM, Functions, datos, Rules, Storage ni producción. El preflight y sus límites están en [la evidencia de staging](../legal/evidence/PREFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07.md). Siguiente paso: implementar el mapping fail-closed de runtime y la matriz aprobada; antes del piloto repetir auditoría/IAM, usar exclusivamente un tenant sintético y mantener Compute para rollback. No retirar `roles/editor` hasta completar el inventario global y Policy Simulator.

### Checkpoint post-merge PR #738/#739 — IAM de `saas-tenant-configuration` en staging

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #738 integró la identidad runtime explícita y la matriz de permisos en `main@a763ac58c771c4863bb8513817d2836c4b68ea8b`; su CI post-merge `47777563711` terminó `SUCCESS`. PR #739 corrigió el ID de cuenta de servicio y quedó integrado en `main@2b69315cc3f41188fc04c4bf86173bb8dcd55981`; sus checks requeridos (`47778977317`) y el CI post-merge (`47783799222`) terminaron `SUCCESS`.
- Se desplegó solamente `obtenerConfiguracionEmpresa` de `saas-tenant-configuration` en `micafe-pos-staging`, con runtime `saas-tenant-config-runtime@micafe-pos-staging.iam.gserviceaccount.com`. El rol custom contiene exactamente `datastore.entities.get` y `firebaseauth.users.get`; su único binding apunta a esa cuenta. La cuenta Compute conserva `roles/editor` para rollback.
- El smoke sintético autenticado pasó lectura de configuración, rechazo anónimo, autoridad del tenant desde claims aunque el payload enviara otro `empresaId`, y limpieza del usuario temporal y los tres documentos sintéticos. Data Access de Firestore sigue activo para lectura/escritura sin exenciones; se observaron 10 lecturas `BatchGetDocuments` sin errores y no hubo errores de Cloud Run en la ventana consultada.
- No se cambiaron producción, Rules, Storage, aceptación contractual ni datos de Diana. El piloto de este codebase en staging queda verificado; no completa la migración IAM. Inventario de todos los consumidores Compute, Policy Simulator, otros codebases, corte productivo y retiro de `roles/editor` siguen pendientes. Evidencia: [postflight del piloto tenant configuration](../legal/evidence/POSTFLIGHT-IAM-SAAS-TENANT-CONFIGURATION-STAGING-2026-12-07.md) y [matriz/preflight](../legal/evidence/MATRIZ-IAM-SAAS-TENANT-CONFIGURATION-STAGING-2026-12-07.md).

### Checkpoint post-merge PR #736 — índices Firestore en staging y producción — 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #736 se integró por squash en `main @ 0e7af05b732d82f2a2f218fef51aae2a6c834634`. El CI del PR (`47758014999`) y el post-merge (`47761760233`) terminaron `SUCCESS`.
- Se desplegó `firestore:indexes` únicamente en staging y producción. No se publicaron Rules, Functions ni Storage. Ambos proyectos quedaron con 56/56 índices compuestos `READY`, sin índices remotos exclusivos no versionados. El override `relaciones.estado` con `COLLECTION_GROUP / ASCENDING` quedó `READY` en ambos.
- El TTL de `privacidad_entrada_cuotas.expiresAt` quedó `ACTIVE` en producción. Solo afecta contadores antiabuso vencidos; no reclamos ni consultas. Los tres schedulers revisados respondieron HTTP 200 en ejecuciones naturales posteriores al despliegue; `reconciliarVencimientosComercialesSaas` tuvo un HTTP 500 durante la construcción, y su ciclo natural siguiente respondió HTTP 200 a las 06:59:09Z.
- La política de auditoría Data Access de Firestore se verificó antes del despliegue: `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones.
- Evidencia y límites: [postflight de índices Firestore](evidence/G-SAAS-02-FIRESTORE-INDEX-RECONCILIATION-2026-12-06.md). No se completó la migración de `roles/editor`; la declaración y aceptación personal de Diana siguen pendientes, al igual que la certificación real de exportación, supresión y restauración.

### Checkpoint post-merge PR #735 — runtime de perfil comercial en producción — 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #735 quedó integrado por squash en `main @ 3c5ce70333fdd249c70b7596cb89cb8d7db7821d`. El CI requerido del PR (`47747646698`) y el post-merge (`47751359941`) terminaron `SUCCESS` para el SHA integrado.
- Se desplegó únicamente `saas-tenant-profile` en `micafe-pos`. `registrarPerfilComercialBodegaV1` está `ACTIVE`, Node.js 22, revisión `registrarperfilcomercialbodegav1-00002-sep`, `Ready` y con 100 % del tráfico en `saas-tenant-profile-runtime@micafe-pos.iam.gserviceaccount.com`. Sin claves administradas. El rol custom `saasTenantProfileRuntime` concede solo `datastore.databases.get` y `datastore.entities.get/list/create/update`, vinculado a esa identidad.
- El endpoint sin autenticación respondió `401 UNAUTHENTICATED`. No se ejecutó escritura ni smoke autenticado con tenant real y no se usó la sesión de Diana. El despliegue y el rechazo anónimo están verificados; la escritura productiva positiva no está certificada. La auditoría Firestore conserva `DATA_READ` y `DATA_WRITE` sin exenciones.
- Se retiró de las cuentas Compute predeterminadas de staging y producción el binding autorreferente `roles/iam.serviceAccountTokenCreator`; se conservó `roles/editor` para rollback. En producción siguen 113/133 Functions con Compute y seis Scheduler con esa identidad. Esto reduce la vía de autoimpersonación, pero no completa la migración ni permite retirar Editor.
- La comparación read-only de índices productivos encontró cinco índices del manifiesto ausentes y dos índices productivos exclusivos. El PR de reconciliación agrega estos dos al manifiesto para preservarlos y hacer aditivo el despliegue. Aún no se desplegaron índices nuevos en producción. Evidencia: [preflight y reconciliación de índices Firestore](evidence/G-SAAS-02-FIRESTORE-INDEX-RECONCILIATION-2026-12-06.md).

### Checkpoint post-merge PR #734 — IAM de `saas-tenant-profile` en staging — 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #734 se integró por squash en `main @ a13a5c20e60e61ee306a8a0d98b0ad6a6b7430fc`.
  El CI requerido del PR y el post-merge run `47742455985` terminaron
  `SUCCESS` para el SHA integrado.
- El codebase `saas-tenant-profile` despliega solo
  `registrarPerfilComercialBodegaV1`. En staging usa
  `saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com`
  y el rol custom `saasTenantProfileRuntime`, limitado a cinco permisos
  Firestore (`datastore.databases.get`, `datastore.entities.get/list/create/update`).
  No se crearon claves administradas por usuario; el rol quedó vinculado solo
  a esa cuenta. Cloud Run está `Ready` con 100 % del tráfico en
  `registrarperfilcomercialbodegav1-00005-xam`.
- El smoke autenticado sintético confirmó escritura, replay idempotente,
  restauración de los datos comerciales originales, perfil aún incompleto y
  limpieza de la identidad Auth y membresía temporales. El endpoint sin
  autenticación respondió `401 UNAUTHENTICATED`. La auditoría de acceso de
  Firestore atribuyó 60 eventos a la identidad runtime en la ventana revisada
  (48 `BatchGetDocuments`, 6 `RunQuery`, 6 `Commit`), sin denegaciones. No hubo
  errores de Cloud Run en la ventana consultada. Permanecen únicamente las
  evidencias técnicas append-only generadas por la prueba sintética.
- La política IAM de staging conserva `DATA_READ` y `DATA_WRITE` sin
  exenciones para `datastore.googleapis.com`; Google documenta que este nombre
  configura también los logs de Firestore Native
  ([Firestore audit logging](https://docs.cloud.google.com/firestore/native/docs/audit-logging)).
  No se modificaron producción, Rules, Storage ni Scheduler.
- La relectura read-only de producción encontró la callable activa con Compute,
  sin cuenta/rol dedicados. El siguiente paso productivo se completó con PR #735
  y queda registrado en el checkpoint posterior. Se conservó Compute
  `roles/editor` para rollback; no se migraron otros codebases ni Scheduler en
  ese corte.
- El bundle legal v0.18 continúa publicado. La declaración del negocio y la
  aceptación personal de Diana siguen pendientes; exportación, supresión y
  restauración reales siguen sin certificación.

### Checkpoint post-merge PR #730 — runtime IAM de plataforma en producción — 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #730 se integró por squash en
  `main@cbda2b03679a53b7d3c6abe423816b40d2958af4`. Su CI requerido
  (`47705430151`, HEAD `70266b3de83801405a6580e2eab1729e2a86ae69`) terminó
  `SUCCESS`; la repetición del CI post-merge de #729 (`47701456740`)
  también terminó `SUCCESS`, por lo que se cerró el fallo E2E intermitente
  registrado en el checkpoint anterior.
- Después del merge, se repitió el preflight de producción en
  `micafe-pos` (`882525811433`), se creó la identidad
  `saas-platform-context-runtime` y se le concedió solo el rol custom
  `saasPlatformContextRuntime` con cuatro permisos Firestore demostrados. Se
  desplegó exclusivamente el codebase `saas-platform-context`; no se
  modificaron Rules, Storage ni otros codebases. La callable está `ACTIVE` con
  runtime dedicado; Cloud Run sirve al 100 % la revisión
  `consultarcontextoplataforma-00018-xos`. El rol Compute `roles/editor` se
  conservó para rollback y los demás consumidores no se cambiaron.
- Smoke autenticado productivo completado el 2026-12-06: una sesión existente
  de operador de plataforma abrió `/backoffice`, fue reconocida como operador
  autorizado y cargó el resumen operativo. No se abrieron fichas individuales
  de negocios ni se ejecutaron mutaciones. La consola no registró errores ni
  advertencias. La auditoría Data Access de Firestore atribuyó dos lecturas
  `BatchGetDocuments` posteriores al deploy a la identidad runtime dedicada;
  la configuración conserva `DATA_READ` y `DATA_WRITE` sin exenciones.
- Evidencia con comandos, identidades, permisos, revisiones, timestamps y
  límites: [postflight IAM de producción](../legal/evidence/POSTFLIGHT-IAM-SAAS-PLATFORM-CONTEXT-PRODUCCION-2026-12-06.md).
- El release solo migra una callable. Permanecen 114 Functions con la cuenta
  Compute predeterminada y seis jobs Scheduler usando su identidad OIDC; el
  acceso `actAs` de Compute por `roles/editor` continúa abierto. Siguiente paso
  aprobado: preparar la matriz de permisos y el piloto de staging para el
  siguiente codebase IAM. No retirar `roles/editor` hasta completar inventario
  de consumidores y Policy Simulator.
- El bundle legal v0.18 ya está publicado globalmente; la declaración de
  Diana, verificación independiente del anexo y aceptación desde su propia
  sesión siguen pendientes. Exportación, supresión y restauración con datos
  reales no están certificadas.

### Checkpoint post-merge PR #732 — IAM de `saas-operator-summary` en staging — 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #732 se integró por squash en
  `main@bfeec5e64b35e51b1b4a5b49c3600128dff45174`. El check requerido antes
  del merge (`47727752249`) terminó `SUCCESS` para el HEAD
  `1063db1e4bba6c737a4b93d3abe6ed0fef99ba6f`, y el CI post-merge
  (`47730537055`) también terminó `SUCCESS` para el SHA integrado.
- Se migró solo `obtenerResumenOperadorSaas` en staging a
  `saas-operator-summary-runtime@micafe-pos-staging.iam.gserviceaccount.com`,
  con el rol custom de Firestore acotado documentado en la matriz del piloto.
  La revisión quedó `READY` con 100 % de tráfico. El smoke positivo autenticado
  de Backoffice cargó el resumen sintético; el negativo con una identidad
  temporal obtuvo `403 PERMISSION_DENIED` y esa identidad fue eliminada. Solo
  quedan dos registros técnicos append-only de la denegación en staging.
- La auditoría Firestore registró 61 eventos autorizados del runtime: 43
  `BatchGetDocuments`, 16 `RunQuery` y 2 `Commit`. Una relectura de políticas
  confirmó `DATA_READ` y `DATA_WRITE` sin `exemptedMembers` en staging y
  producción. No se modificó producción, Rules ni Storage.
- El inventario productivo sigue mostrando `obtenerResumenOperadorSaas` con la
  identidad Compute predeterminada. Permanecen 114 Functions con Compute y
  `roles/editor`, además de seis jobs Scheduler con OIDC de esa cuenta; el
  acceso `actAs` y el retiro seguro de `roles/editor` siguen pendientes del
  inventario completo y Policy Simulator. ADR-SAAS-105 no autoriza producción
  para este codebase.
- El siguiente paso aprobado del track IAM es seleccionar el siguiente
  codebase por su matriz de operaciones, probarlo en staging y continuar la
  migración gradual. No se cambia el alcance a producción ni se retira
  `roles/editor` en este checkpoint.
- El bundle legal v0.18 permanece publicado; Diana todavía debe declarar y
  aceptar desde su sesión después de verificación independiente. Exportación,
  supresión y restauración con datos reales siguen sin certificación.

### Checkpoint post-merge PR #729 — runtime IAM de plataforma, 2026-12-06

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- PR #729 se integró por squash en
  `main@d7cb89895f84a5b6c10398ad9fb9f6d26ac9bd49`. El check requerido de CI del
  PR (`47698426216`) terminó `SUCCESS`; la CI post-merge (`47701456740`)
  terminó con fallo en dos E2E de Bodega después de que compilación, lint y el
  resto de validaciones pasaran. Un caso perdió la sesión admin antes de
  redirigir desde `/pos`, y otro no encontró el cliente de fixture. Diez casos
  E2E pasaron. Se encoló la repetición del job fallido para distinguir
  intermitencia de regresión; este fallo no está en la superficie IAM.
- App Hosting de producción completó `rollout-2026-12-06-005` /
  `build-2026-12-06-005`, `READY` y `SUCCEEDED`, con fuente exacta del SHA
  integrado y 100 % del tráfico. La página raíz redirige a `/pos`; `/admin/login`
  y los términos v0.18 respondieron 200. #729 no cambió Functions, Rules ni
  Storage en producción.
- El piloto `saas-platform-context` en staging quedó desplegado y verificado.
  La prueba negativa sintética produjo el `PERMISSION_DENIED` previsto; la
  auditoría Firestore atribuyó `get/create/update` concedidos al runtime
  dedicado y se eliminó la identidad Auth de prueba. Solo quedan registros de
  auditoría técnicos append-only de staging. No se consultaron datos de Diana.
- El preflight productivo confirmó 133 Functions: 18 con identidad dedicada de
  `saas-legal`, 115 aún con la cuenta Compute predeterminada y seis jobs
  Scheduler con OIDC de esa cuenta. La callable `consultarContextoPlataforma`
  sigue en Compute; su cuenta/rol runtime dedicado de producción no existen.
  Auditoría Firestore `DATA_READ`/`DATA_WRITE` está activa sin exenciones.
  Los logs `actAs` observados corresponden a adjuntos de identidades durante
  despliegues por el operador y agentes administrados; no prueban abuso ni
  descartan usos fuera de la ventana auditada.
- La autorización operativa del responsable cubre ahora solo la migración de
  producción de `saas-platform-context`: identidad, rol custom mínimo y deploy
  de esa callable, después de integrar el PR y repetir preflight. No cubre
  retirar `roles/editor`, cambiar otros codebases/jobs, Rules/Storage ni
  exportar o suprimir datos reales. Detalle en
  [preflight IAM de producción](../legal/evidence/PREFLIGHT-IAM-SAAS-PLATFORM-CONTEXT-PRODUCCION-2026-12-06.md).
- **Siguiente paso operativo autorizado:** después de fusionar el PR de código
  y pasar el preflight final, crear rol/identidad runtime y desplegar solo
  `saas-platform-context` en producción, manteniendo Compute para rollback.
  Luego continuar con matriz/staging del siguiente codebase IAM; no retirar
  `roles/editor` hasta inventariar todos los consumidores y completar Policy
  Simulator.
- El bundle legal v0.18 está publicado globalmente, pero Diana aún debe
  declarar su negocio e instrucciones desde su propia sesión; luego requiere
  verificación independiente y aceptación por Diana. Exportación, supresión y
  restauración con datos reales siguen sin certificación.

### Operación anual de Diana y corrección del Backoffice — 2026-12-02

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- Tras confirmación expresa del responsable, Backoffice concilió el pago manual
  anual de Distribuidora Las Jiménez por `1.600.000 COP`, con fecha efectiva
  `2026-11-07` y período `2026-11-07` a `2027-11-07`. El sistema activó la
  relación comercial y creó el recibo interno sin soporte externo adjunto; el
  plan y su precio no cambiaron. El detalle productivo mostró `active`, Trial
  no aplicable y el período anual. Al `2026-12-02` restaban aproximadamente
  once meses de esa vigencia anual.
- El reporte HTTP 500 del detalle de suscripción se debió al índice compuesto
  faltante de `suscripciones (empresaId ASC, creadaEn DESC)`. Se creó de forma
  aditiva con Firestore Admin API y quedó `READY`; PR #711 añadió su definición
  al manifiesto y quedó integrado en `main @
  4f8d7961d84224a9790076d1c7daf401dfd55037`. El CI requerido del PR terminó
  `SUCCESS`.
- El HTTP 400 al cambiar facultades se corrigió desplegando únicamente
  `cambiarFacultadesOperadorSaas` con la enumeración actual. Después, la ficha
  mostró el evento de conciliación como reconocido al actualizar
  `consultarAuditoriaPlataformaSaas`. Ninguna facultad guardada de operador se
  cambió. Los despliegues fueron focalizados; no se desplegó el manifiesto
  completo ni el override diferido `relaciones.estado`, y no se tocaron Rules.
- La lectura autenticada posterior confirmó el estado anual y el historial sin
  diagnóstico de evidencia inválida. Esto valida la proyección de Backoffice;
  no sustituye una comprobación de acceso con la cuenta del tenant.

### Seguimiento versionado de reclamos — 2026-12-04

- **Checkpoint post-merge PR #727 — release legal v0.18, 2026-12-06:** #727
  quedó integrado por squash en
  `main@3e516299191b3b6e27ec5bab843d9fa41e96b00c`. Su CI (`47637485738`) y
  la CI post-merge (`47640623557`) terminaron `SUCCESS`. App Hosting completó
  `rollout-2026-12-06-003` / `build-2026-12-06-003`, `READY`, con fuente exacta
  del SHA integrado y revisión al 100 % del tráfico. `/terminos` y
  `/privacidad` responden 200 y muestran v0.18 sin rótulo de borrador; las
  cuatro rutas Markdown publicadas coinciden en SHA-256 con los archivos del
  candidato. Se desplegaron únicamente Firestore Rules y `saas-legal` desde el
  mismo árbol: Ruleset activo `97cc2bcd-382d-4612-8a03-fb925ef0bb89`, SHA
  normalizado `7eeafe657480b8fdda3eb1af10cb2a736cb2e565ca654835c43b8dd2c7843f11`;
  18/18 Functions legales `ACTIVE`, Node.js 22, timeout 60 s, runtime dedicado,
  modo `COMPLETO` y última revisión con 100 % de tráfico. La auditoría Data
  Access de Firestore permanece habilitada y comprobada con el canario
  sintético documentado. No se cambió Storage, control legal de tenants,
  recibos ni aceptaciones. Evidencia:
  [postflight del release legal v0.18](../legal/evidence/PRODUCCION-LEGAL-V018-POSTDEPLOY-2026-12-06.md).
- El bundle global v0.18 está publicado; la exigibilidad contractual sigue
  condicionada por tenant. Para Diana faltan su declaración de identidad e
  instrucciones, la verificación independiente del anexo y que ella acepte
  desde su propia sesión. No se registró aceptación por ella ni se creó el
  control productivo del tenant.
- El inventario productivo posterior al corte tiene 133 Functions: 18 legales
  dedicadas y 115 restantes todavía con la cuenta Compute predeterminada y
  `roles/editor`; seis jobs Scheduler usan su identidad OIDC. `iam.googleapis.com`
  Data Access está habilitado para actividad futura; esto no bloquea
  `iam.serviceAccounts.actAs` ni permite descartar uso histórico. La auditoría
  Data Access de Firestore está habilitada/comprobada; la migración por codebase
  necesita su matriz de permisos, pilotos y rollback. El release #727 no quitó
  `roles/editor` ni cambió otros codebases.
- La matriz y el piloto del siguiente codebase IAM se completaron después de
  ese checkpoint; el estado operativo vigente está en el checkpoint post-merge
  #729 que precede a esta nota. Exportación, supresión y restauración reales
  siguen sin certificación.

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- ADR-SAAS-119 fue aceptado el 2026-12-03 y sustituye ADR-SAAS-110 solo para
  reclamos nuevos: seguimiento de quince días hábiles desde el día siguiente a
  la recepción inicial; los vencimientos y versiones de expedientes históricos
  se preservan. ADR-SAAS-120 fue aceptado para implementación y pruebas
  sintéticas: el modo de Firestore debe coincidir con la configuración de la
  revisión; una discrepancia bloquea nuevas recepciones. Este control no evita
  escrituras directas de identidades con permisos amplios.
- PR #718 implementó el cambio versionado y la transición coordinada; quedó
  integrado por squash el 2026-12-04 en
  `main@1ab86be3e33f065ce29f0e884e49f528becb72cb`. El check requerido del PR
  terminó `SUCCESS` (run `47439720640`) y el CI post-merge `47445805019` también
  terminó `SUCCESS`. El smoke sintético completo en
  `micafe-pos-staging` terminó `PASS` y limpió los fixtures (ID
  `claim-policy-transition-bbeadda0-0ae2-4eef-8a5d-d8d62f464683`). No se
  desplegaron Functions ni Rules a producción ni se activó la aceptación
  contractual. El merge sí disparó el rollout automático de App Hosting:
  `build-2026-12-04-001`, `READY`, sirviendo 100 % del tráfico desde la revisión
  `micafe-pos-build-2026-12-04-001`; el recurso de build confirma como fuente
  exacta `main@1ab86be3e33f065ce29f0e884e49f528becb72cb`.
- **Checkpoint post-merge PR #717 — 2026-12-05:** #717 quedó integrado por
  squash en `main@2e54120a98f9808596efb4f825276908dc32bb7c`. CI del PR
  `47448083407` y la CI post-merge `47451066161` terminaron `SUCCESS`. App
  Hosting de producción sirve `build-2026-12-04-002`, `READY`, al 100 % desde
  ese commit. Las rutas públicas
  legales continúan mostrando el borrador v0.17, sin exigibilidad ni aceptación.
  En staging se activaron Ruleset
  `b9d07c01-f332-4747-8ad5-9a30f5838d6f` y App Hosting
  `build-2026-12-05-001`, ambos para el mismo candidato; el smoke autenticado
  sintético de ADR-SAAS-116 pasó 11/11 y confirmó limpieza de fixtures. Evidencia
  reproducible y límites en
  [smoke autenticado de staging posterior a #717](../legal/evidence/SMOKE-ANEXO-STAGING-2026-12-05.md).
  No se tocaron Rules ni Functions de producción, no se creó aceptación real y
  no se usaron datos reales.
- Los documentos candidatos v0.18 continúan como borradores fuera del bundle
  exigible. El riesgo IAM de las identidades productivas y los gates para una
  activación legal en producción siguen pendientes; E2.2 permanece en curso.
- **Checkpoint PR #720 — 2026-12-04 (hora Colombia):** #720 quedó fusionado
  por squash en `main@87a897e4e71cd8597f2fd871a7cc8cc4e9d27fbf`; su CI
  requerido `47471578691` terminó `SUCCESS`. El smoke de staging se corrigió
  para probar el modo que está realmente desplegado, sin mutar el control: el
  corte actual `COMPLETO` pasó recepción, promoción sintética y limpieza (3/3).
  Las pruebas Emulator cubrieron la transición completa y el rechazo por
  discrepancia de modo. Evidencia en
  [smoke del modo vigente de reclamos](../legal/evidence/SMOKE-RECLAMO-MODO-ACTUAL-STAGING-2026-12-04.md).
  El intento anterior de transición en staging falló cerrado al llegar a
  `INICIAL` porque el control había cambiado sin desplegar Functions con modo
  coincidente; no demuestra que la transición de staging esté lista. Siguen
  pendientes el corte secuencial de ADR-SAAS-120 a `INICIAL`, la revisión final
  de los documentos y los gates de activación en producción. No se tocaron
  producción, Storage ni datos reales. La CI post-merge `47473662618` seguía en
  ejecución al registrar este checkpoint.
- **Checkpoint post-merge PR #722 — 2026-12-05:** PR #722 quedó integrado por
  squash en `main@bcab0b2ae6c7fa89dc4e5873ec2a6b3aabe24b26`; el check requerido
  `Tipos y pruebas` (`47482008463`) terminó `SUCCESS` para
  `aeccd1ac2622a3c1423b3d4ae008f6eb5e2d8846`. El alcance fue solo documental:
  propuesta interna de uso aceptable y revalidación de los gates de publicación
  legal. El dictamen autoriza integrar esos documentos internos, pero mantiene
  los textos v0.18 y la propuesta de uso aceptable como no vigentes, no publicados
  y no exigibles. No hubo cambios ni escrituras en producción o staging. La
  transición de reclamos a `INICIAL`, la migración IAM de producción y la
  certificación real de exportación/supresión siguen pendientes.
- **Checkpoint post-merge PR #724 — 2026-12-05:** #724 se integró por squash en
  `main@782d2e017ac55ec77a7934e2558519650db14ad0`. Su CI de PR
  (`47530356295`) terminó `SUCCESS`, 129/129 pasos. En staging, el control quedó
  en `INICIAL` revisión 2 y el smoke autenticado sintético
  `claim-smoke-17ad9675-4ad6-4b4b-99f3-195d1ec0d9da` pasó con limpieza; el
  procedimiento y sus límites están en
  [ADR-SAAS-120](../../ADR-SAAS-120-integridad-control-plazos.md). El preflight
  autorizó solo publicar el frontend protegido: App Hosting de producción
  completó `rollout-2026-12-05-006` / `build-2026-12-05-006`, `READY`, 100 % de
  tráfico y fuente exacta el SHA de merge. La interfaz y las callables de
  control siguen inoperables fuera de staging/Emulator; no se desplegaron
  Functions ni se modificaron Rules, Storage o datos Firestore. Antes de un
  despliegue operativo en producción siguen pendientes el inventario y la
  reducción del acceso de impersonación IAM observado, y habilitar/verificar
  auditoría Data Access de Firestore. La CI post-merge
  [47577444435](https://github.com/Glemynart/micafe-pos/actions/runs/47577444435)
  terminó `SUCCESS`.

### Preparación legal y salida de datos — 2026-11-23

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Autorización:** tras el informe de comprobaciones, el responsable ordenó
  resolver las deficiencias de proveedores, exportación y supresión.
- **Decisión:** ADR-SAAS-100 alternativa A aceptada para implementación y pruebas
  controladas; no autoriza extracción, entrega o borrado de datos reales.
- **Corte de privacidad integrado:** PR #704 quedó fusionado por squash en
  `main@aa1c4fece1386edc6ba31b439a2be98ed9216d0b`. Retiró Vercel Analytics,
  actualizó Next.js a 16.4.6 y deshabilitó los despliegues Git automáticos de
  Vercel para todas las ramas, preservando GitHub CI y Firebase App Hosting.
  Esta configuración no elimina despliegues Vercel históricos ni verifica su
  expiración o acceso.
- **Siguiente corte:** completar la certificación de salida/supresión y los
  pendientes operativos y jurídicos antes de marcar vigentes los textos legales.
- **Reclamos de privacidad, 2026-11-24:** ADR-SAAS-102, alternativa A, aceptado
  para implementar y verificar primero en el directorio de clientes. Su
  activación con datos reales queda pendiente de la validación del flujo.
- **Reclamos incompletos, 2026-11-25:** ADR-SAAS-104, alternativa A, aceptado
  para implementación y validación sintética/staging. Nuevos casos usarán un
  calendario versionado que cuenta sábados no festivos como hábiles; los casos
  históricos conservan vencimientos/versiones y compatibilidad V1. Esto no es
  certificación jurídica, publicación de documentos, autorización de escrituras
  reales ni despliegue. Siguiente paso: implementar solicitud de subsanación,
  recepción documentada y desistimiento manual verificable en el mismo
  expediente, con pruebas de migración/versiones y actualizar el runbook.
- **Identidades runtime, 2026-11-26:** la consulta read-only encontró 117
  Functions productivas v2 usando la cuenta Compute predeterminada con
  `roles/editor`. ADR-SAAS-105 fue aceptado para migración gradual por codebase,
  comenzando con piloto en staging. El responsable autorizó el 2026-11-26 crear
  una identidad para las cuatro callables `saas-legal` de staging, asignarle un
  rol personalizado limitado a Firestore/Auth y desplegar únicamente ese
  codebase; la autorización no incluye producción ni retirar `roles/editor`.
  El PR de implementación deja la cuenta, el rol, el alcance de permisos y la
  selección por proyecto revisables antes de ejecutar cambios. El preflight
  read-only de staging encontró las funciones objetivo y un job de Cloud
  Scheduler usando la cuenta Compute predeterminada; no se modificarán otros
  workloads ni esa cuenta compartida.
  La consulta productiva encontró seis jobs de Cloud Scheduler usando esa
  identidad OIDC; en Cloud Run se observaron únicamente esas Functions y App
  Hosting. La matriz estática de `saas-legal` ya está documentada. El inventario
  global sigue incompleto porque Compute Engine y Cloud Asset Inventory no
  pudieron verificarse con sus APIs deshabilitadas; no se habilitaron. Ese
  límite bloquea producción y la retirada de Editor, no el piloto acotado en
  staging. Evidencia y límites en
  [preflight productivo](../legal/evidence/PREFLIGHT-PRODUCCION-READONLY-2026-11-26.md).
- **Estado al 2026-11-23:** el build local con Next.js 16.4.6 pasó. La salida de
  datos tiene una base segura
  con 19 pruebas y la cobertura de metadatos clasifica 48 de 48 raíces. Los
  esquemas históricos aún pueden detener la exportación si aparece un campo o
  subcolección desconocidos; la certificación de producción sigue falsa. La
  supresión se implementó y probó solo con fixtures sintéticos en Emulator.
  Ninguna capacidad de exportación/supresión se declara certificada para producción.
  ADR-SAAS-101 habilita únicamente implementación y pruebas locales. El responsable
  aceptó ADR-SAAS-099 para implementar aceptación legal versionada; el corte técnico
  está en preparación. Los textos legales continúan como borradores, no son exigibles
  ni se han aceptado en producción.

- **ADR-SAAS-106 / autorización de exportación, 2026-11-27:** el Lead Engineer
  aceptó por delegación expresa del responsable un enlace de aprobación de un
  solo uso enviado al contacto representante previamente verificado del tenant.
  La aceptación permite implementar y probar con datos sintéticos/Emulator/staging;
  no autoriza exportaciones reales, despliegues ni cambios IAM. El proveedor de
  entrega y la verificación del contacto aún no están resueltos. Hasta comprobarlos,
  la exportación real permanece bloqueada. Detalle en
  [ADR-SAAS-106](../../ADR-SAAS-106-autorizacion-exportacion-tenant.md).

- **ADR-SAAS-107 / contacto representante, 2026-11-27:** aceptado por decisión
  técnica delegada, alternativa A, para implementar y probar con fixture
  sintético y stub en Emulator/staging la autoridad versionada y verificaciones
  de designación/canal. No habilita contactos reales, envío externo ni
  exportación de datos reales.
- **ADR-SAAS-108 / anexo por tenant, 2026-11-27:** aceptado por decisión técnica
  delegada, alternativa A, para implementar y probar el snapshot versionado y
  fail-closed del anexo por negocio con fixtures sintéticos. No habilita
  publicación, aceptación real ni inferencia de hechos legales/comerciales.
- **ADR-SAAS-109 / facultad para administrar el contacto de exportación,
  2026-11-28:** aceptado por decisión técnica delegada, alternativa A. Se
  permite implementar una facultad dedicada no incluida por defecto, callables
  y UI con fixtures sintéticos/stub. No habilita contactos reales, proveedor,
  exportación, supresión, IAM ni despliegues; el smoke en staging requiere su
  preflight operativo.
- **ADR-SAAS-112 / fuente privada de la designación, 2026-11-28:** aceptado
  bajo la delegación técnica de esta misión. Habilita una fuente server-only
  mínima del contacto designado, referencia de instrucción verificada por
  operador con facultad dedicada y borrado del destino activo al reemplazar o
  revocar. Solo fixtures sintéticos/Emulator; no habilita contactos reales,
  proveedor, exportación, supresión, IAM o despliegues. La prueba de canal sigue
  siendo separada y la exportación real falla cerrada sin proveedor probado.
- **ADR-SAAS-110 / plazo de respuesta a reclamos, 2026-11-28:** el responsable
  aprobó contar los quince días hábiles desde el día siguiente a la recepción
  verificable del reclamo completo. El requerimiento de subsanación conserva su
  origen en la recepción inicial; los vencimientos históricos no se recalculan.
  La implementación se incorporó a #706 y se validó con datos sintéticos,
  Emulator y staging. El bundle v0.8 sigue como borrador; su staging no
  constituye validación jurídica profesional ni activa el flujo en producción.

- **Checkpoint PR #706 y #707 — 2026-12-01:** #706 quedó integrado por squash
  en `main@257d4813f69e4beefb6e52a2c6d3be1179d606d4`; su CI post-merge
  `46437827198` terminó `SUCCESS`. ADR-SAAS-114 se implementó en la rama
  independiente `codex/e2-2-public-privacy-intake`; sus pruebas locales E1–E16,
  Rules, UI, Playwright y builds pasaron. PR #707 se integró por squash en
  `main@aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`; CI del PR `46459513657` y
  CI post-merge `46505457425` terminaron `SUCCESS`.
  Una comprobación GET de solo lectura del 2026-12-01 encontró
  `https://pos.dusema.com/privacidad/solicitudes` con HTTP 200. La página pública
  está visible en producción; no se confirmó el SHA servido ni se envió un
  formulario. Un inventario Firebase CLI read-only del proyecto `micafe-pos`
  devolvió 117 Functions y no incluyó `gestionarEntradaPublicaPrivacidad`;
  entre las Functions legales listadas aparecen aceptación y consulta de
  estado, pero no el endpoint público. Por ello, el rollout automático de App
  Hosting publicó la interfaz sin que el endpoint de recepción pública esté
  desplegado. No se probaron POST ni se crearon casos o trataron datos reales.
  Antes de admitir solicitudes reales siguen pendientes la verificación del
  proxy de origen confiable, el secreto HMAC y la decisión de retención y
  supervisión de la cola.

- **Checkpoint post-merge PR #707 y preflight contractual de Diana —
  2026-11-30:** #707 quedó integrado por squash en
  `main@aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`; su check requerido y la CI
  post-merge `46505457425` terminaron `SUCCESS`. La lectura limitada de
  `distribuidora-las-jimenez` encontró membresía admin activa, cero recibos
  legales, ficha de anexo y autoridad de contacto ausentes. En ese momento el
  Trial de 15 días había terminado el 2026-11-09; ADR-SAAS-115 no lo extendió.
  Detalle: [preflight contractual de Diana](../legal/evidence/PREFLIGHT-ACTIVACION-DIANA-2026-11-30.md)
  y [ADR-SAAS-115](../../ADR-SAAS-115-activacion-legal-por-tenant.md).
- **ADR-SAAS-117 y conciliación anual — 2026-12-02:** el responsable confirmó
  el pago manual reportado de `1.600.000 COP` con fecha efectiva `2026-11-07`.
  Backoffice lo reconcilió, dejó a Distribuidora Las Jiménez activa para el
  período `[2026-11-07, 2027-11-07)` y emitió un recibo interno sin soporte
  externo adjunto. El plan, precio y bundle legal no cambiaron. La aceptación
  futura no se retrotrae a la fecha de pago. Detalle:
  [ADR-SAAS-117](../../ADR-SAAS-117-conciliacion-pago-anual-diana.md).
- **Checkpoint post-merge PR #713 — 2026-12-02:** #713 quedó fusionado por
  squash en `main@5e8d2db90b5744ecd4724d8be167b4e19c183c3d`; el check requerido
  `Tipos y pruebas` terminó `SUCCESS` en el run `46936441094`. App Hosting de
  producción completó `rollout-2026-12-02-004` / `build-2026-12-02-005` desde
  ese SHA. `/terminos` sirve v0.17 como `Borrador · no exigible`.
- **ADR-SAAS-116 / anexo por tenant — 2026-12-01; alcance de staging aprobado
  2026-12-02:** alternativa A aceptada para implementación local y Emulator con
  datos sintéticos. Tras el preflight, el responsable autorizó además desplegar
  #709 solo en staging sintético. El smoke autenticado pasó 1/1 prueba con
  11/11 escenarios; cotejó frontend, cinco Functions y Rules y verificó la
  limpieza. El admin del tenant
  declara identidad e instrucciones; un verificador independiente registra
  referencias opacas y promueve la fuente verificada. La excepción no autoriza
  producción, datos reales, publicación legal ni aceptación contractual.
- **PR #708 / ADR-SAAS-115 — 2026-12-02:** #708 quedó fusionado por squash en
  `main@18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`. El CI del PR `46950055464`
  y la CI post-merge `46986787918` terminaron `SUCCESS`. En staging, App Hosting sirve el SHA exacto del
  PR en `build-2026-12-02-001`; las Rules y codebases legales fueron desplegados
  y el smoke autenticado sintético pasó 5/5 con limpieza comprobada. La
  promoción automática de App Hosting en producción terminó `SUCCEEDED` / `READY`
  como `rollout-2026-12-02-005` / `build-2026-12-02-006`, desde el SHA exacto
  `18f9888`. El GET público de `/terminos` confirma v0.17 como `Borrador · no
  exigible`. El rollout solo actualizó App Hosting: no desplegó Rules ni
  Functions, no creó control de exigibilidad y no registró aceptación.
- **Estado legal al cierre de #708 (2026-12-02):** los cuatro documentos
  siguen `BORRADOR`, el bundle
  sigue `PREPARACION` y no hay recibo de aceptación de Diana. La ficha/anexo
  tenant y la autoridad de contacto verificada siguen pendientes; exportación,
  supresión y restauración reales no están certificadas; el plan IAM de
  producción requiere su propio preflight. La promoción técnica de #708 no
  aprobó ni hizo exigible el contenido legal; App Hosting sirve la versión
  marcada como borrador. Evidencia de rollout: [producción posterior a #713](../legal/evidence/ROLLOUT-PRODUCCION-LEGAL-PR713-2026-12-02.md).
- **ADR-SAAS-118 aceptado para implementación sintética — 2026-12-02:** por
  delegación expresa del responsable, se aprobó un flujo provider-neutral en el
  que un operador inicia el desafío y un admin activo del mismo tenant lo
  consume desde su sesión; la auditoría vincula ambos actores. La aprobación no
  elige Resend ni otro proveedor, no autoriza envíos externos, verificación de
  Diana, exportación real, publicación/aceptación de documentos ni despliegues.
  El canal real requiere decisión y gates contractuales, de privacidad y
  operativos aparte. Detalle: [ADR-SAAS-118](../../ADR-SAAS-118-canal-real-verificacion-contacto.md).
- **Rollout automático tras PR #714 — 2026-12-03:** aunque ADR-SAAS-118 limitaba
  la implementación a Emulator y excluía despliegues, App Hosting tiene
  rollouts automáticos desde `main`. El merge activó el rollout
  `rollout-2026-12-03-001`, `SUCCEEDED`, con 100% del tráfico en
  `build-2026-12-03-001`, fuente `main@2b6c24acffb45813d3c5960efe90744a00d7d4cb`.
  Esto actualizó la revisión de App Hosting de producción; el rollout no es
  evidencia de despliegue de Functions o Rules. El inventario Firebase CLI
  read-only del 2026-12-03 encontró las cinco Functions de #709 en staging,
  pero no `verificarContactoExportacionTenant` de #714; producción no mostró
  ninguna de esas seis Functions. El stack de staging y producción sigue
  desalineado y no demuestra un release funcional. No publicó los documentos ni
  creó una aceptación. Se registra como desviación del límite de ADR-SAAS-118;
  no se cambió tráfico ni se hizo rollback. Evidencia read-only:
  [rollout posterior a #714](../legal/evidence/ROLLOUT-PRODUCCION-LEGAL-PR714-2026-12-03.md).
- **Checkpoint post-merge PR #709 — corte técnico legal autorizado —
  2026-12-03:** #709 quedó integrado por squash en
  `main@4e7250e21c8aa6460bc45d2309bd1d20f7cbab54`. El check del PR
  `47119627195` terminó `SUCCESS`; la CI post-merge `47126833219` estaba
  `in_progress` al registrar este checkpoint. Con autorización operativa
  específica y preflight, se desplegaron las Rules de #709: ruleset
  `370653b1-26f6-48c7-a0fa-baed674c54ef`, hash fuente activo
  `b34520f83b2355d0de076ce1180f062feb18f8fce93c91406402ada2b7d751c7`.
  También se desplegó únicamente el codebase `saas-legal`: 16/16 Functions
  `ACTIVE`, Node.js 22, `us-central1`, con la identidad dedicada
  `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com`. La cuenta Compute y
  su binding `roles/editor` permanecen intactos; los demás codebases no se
  desplegaron. El smoke de producción fue anónimo y de solo lectura: las
  callables protegidas rechazaron con 401 y el ingreso público respondió 503
  (deshabilitado). No se crearon documentos, controles, tenants ni recibos, y
  no hubo escrituras de datos de negocio. App Hosting completó el rollout
  `rollout-2026-12-03-002` / `build-2026-12-03-002`, fuente exacta del merge y
  100% del tráfico. `/terminos`, `/anexo-tratamiento` y `/privacidad` responden
  200 y siguen mostrando `Borrador · no exigible`. Este corte técnico no publica
  los documentos ni activa su aceptación. Evidencia de integración y release:
  [PR #709](https://github.com/Glemynart/micafe-pos/pull/709).
  Permanecen pendientes la declaración verificada de Diana, la asignación de
  `LEGAL_TENANT_ANNEX_VERIFY` a un operador designado, la revisión final del
  contenido legal y la certificación de exportación/supresión/restauración
  reales. El endpoint público de recepción de reclamos sigue deshabilitado
  (`503`). El runtime dedicado cubre `saas-legal`; la migración de mínimo
  privilegio de los demás codebases no forma parte de este corte.
- Provisionamiento reproducible de un tenant de referencia.
- Onboarding DEMO como ruta inicial recomendada cuando el cliente no requiera fiscalidad real.
- Materialización de capacidades del Plan en la configuración efectiva del tenant.
- Un único Espacio conceptual; Espacio no equivale a Sede técnica.
- Ventas, inventario, compras, clientes, caja, turnos, finanzas, egresos y cuentas de cobro cuando formen parte del flujo del cliente.
- Impresión Web/PWA de 58/80 mm únicamente si el cliente requiere hardware físico.
- Rules, Storage, Functions, aislamiento tenant y auditoría.
- Backoffice, soporte, diagnóstico, rollback, recuperación e incidentes.
- Release identificable, smoke productivo y evidencia del tenant de referencia.
- Trial real completo durante el plazo contractual aprobado (30 días por regla general; 15 días para Distribuidora Las Jiménez por ADR-SAAS-087) y decisión final de conversión o suspensión según contrato.

## Fuera de alcance

- MT-U10 completo, límites cuantitativos, overages y cobro por uso.
- MT-U11, multiempresa por identidad y selector de múltiples tenants.
- Sede técnica o múltiples sedes.
- Wompi SaaS, reservas públicas, referidos, offline, notificaciones completas y auto-delete.
- Fiscalidad real, salvo que el primer cliente la exija explícitamente y se aísle el alcance necesario.
- Cualquier capacidad no necesaria para el Trial del cliente de referencia.

## Planificación aprobada — rediseño responsive (2026-10-26)

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Aprobación de alcance:** el responsable solicita un rediseño integral de administración, POS Bodega de vendedores y Backoffice, con experiencias adaptadas a PC y celular. Este corte sustituye la disposición comprimida que dificulta la configuración inicial de Diana; conserva contratos, comandos, permisos y condiciones comerciales.
- **Siguiente PR esperado:** nueva estructura visual, navegación responsive, formularios enfocados, listados y estados vacíos coherentes. Validar pantallas y acciones en PC y celular, utilizando datos sintéticos para la revisión local.
- **Gate de revisión del diseño:** el responsable revisó el diseño en staging y autorizó integrar PR #675 el 2026-10-26, sujeto a auditoría y CI completamente verde. La marca visible solicitada es Dusema POS. Esta integración no autoriza publicar el rediseño en producción.
- **Estado:** preparación en curso; no certifica Gate I, catálogo, inventario ni entrega funcional.

## Planificación aprobada — reportes operativos Bodega (2026-10-26)

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Solicitud aprobada:** el responsable solicita ventas mensuales, utilidad, ventas por vendedor, medios de pago, productos más/menos vendidos y un auxiliar Excel para organizar información con el contador. El corte mínimo reutiliza ventas y costos históricos existentes conforme a ADR-SAAS-041/042; no introduce contabilidad fiscal ni una autoridad de costos nueva.
- **Implementación de la vista:** PR #676 integró los reportes Bodega para admin con consulta de solo lectura, utilidad bruta identificada, rankings homogéneos y exportación operativa CSV más plantilla XLSX vacía. La ganancia neta y la declaración de renta no se infieren de las ventas.
- **Integración:** rama independiente desde `main`; el responsable indicó no esperar los checks de #675 y continuar trabajo independiente. PR #675 ya se fusionó en `main@c083810c536ec42895eaf16d1b6603727b80a91a`; este corte de reportes se actualiza contra ese SHA y tampoco autoriza despliegues.
- **Estado al 2026-10-27:** la vista está integrada en #676; el acceso estaba deshabilitado porque Plan v2, snapshot y configuración de Diana omitían `reports`. ADR-SAAS-095 fue aceptado para habilitarlo mediante concesión contractual solo a Diana; implementación y activación siguen pendientes.

## Planificación aprobada — crédito, catálogos Bodega/Nevera y ofertas (2026-10-26; actualización 2026-10-27)

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, con validación posterior en `M3 / E3.1`.
- **Alcance funcional autorizado:** conservar la solicitud/aprobación previa de Bodega; permitir que la venta se materialice al entregar el pedido y se elija pago inmediato en efectivo/transferencia o venta pendiente de pago; registrar abonos parciales, fechas de compromiso y saldos de clientes actualizados; representar Nevera como catálogo e inventario independiente con cuenta operativa de control; registrar ventas al detalle al precio de consumidor final; y permitir ofertas con inicio, vencimiento opcional por fecha/hora o cierre manual.
- **Decisiones comerciales confirmadas:** Bodega y Nevera son catálogos separados, cada uno con precio propio por presentación. El stock de Nevera se registra directamente en su catálogo y no se transfiere ni descuenta de Bodega (ADR-SAAS-096). Según ADR-SAAS-097, las entradas positivas crean una capa FIFO y cargo interno al costo; la venta retail reconoce ingreso una sola vez y un abono interno al costo vendido. Los eventos de control permanecen separados de ingresos y cuentas por cobrar externas.
- **Aceptación de arquitectura — 2026-10-26 y 2026-10-27:** el responsable aceptó ADR-SAAS-091, ADR-SAAS-092 y ADR-SAAS-093 al revisar PR #678, aprobó ADR-SAAS-094 y autorizó ADR-SAAS-096 y ADR-SAAS-097. Las 107 filas de tienda son Bodega y las 55 filas de consumidor son Nevera, con identidades independientes y sin asociaciones automáticas. El responsable confirma que el catálogo y la carga de existencias ya se completaron; la conciliación del ledger/costo de apertura y la certificación de ventas Nevera siguen pendientes. Si el ledger no reconstruye el stock/costo exacto, las ventas quedan bloqueadas; no se inventan valores. Los ADR no autorizan escrituras remotas ni despliegues.
- **PR integrado:** #696 retiró la interfaz del importador inicial y el categorizador; quedó integrado en `main@5e5dbb9f6eadc08d943fd03f9fb1d56c0ad171ae`. El PR #698 implementa capas FIFO, cuenta de control y venta retail aislada por catálogo; el preflight inicial es solo de lectura. Cada corte conserva tenant-awareness, autoridad server-side, idempotencia, auditoría y compatibilidad con ventas Bodega. Las pruebas afectadas de E2.2/Gates F–H se reabren antes de Gate I.
- **Límites:** la aceptación de ADR-SAAS-097 permite implementar y probar en PR/Emulator, pero no ejecutar apertura, registrar ventas, modificar Rules ni desplegar remotamente. No implica aprobación fiscal o contable de reportes como declaración DIAN.
- **Estado:** expansión de alcance y arquitectura aprobadas; implementación, certificación de E2.2, Gate I y declaración de Bodega lista para vender continúan pendientes.

## Checkpoint post-merge PR #699 — proveedores Bodega (2026-10-30)

- PR #699 quedó integrado por squash en `main @ 8b3e7e3215a9b0ceb59158557f56a944c8cc5dec`. Habilita desde Compras Bodega el directorio tenant-aware de proveedores existente; altas, cambios e inactivaciones siguen usando callables con autorización de admin, mientras Firestore mantiene las escrituras directas denegadas.
- Los checks del PR `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `SUCCESS`. El CI post-merge `41094177667` se encontraba `in_progress` al registrar este checkpoint. El merge no crea proveedores ni registra compras.

## Aceptación de ADR-SAAS-098 — recibo interno de venta Bodega (2026-10-30)

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, con certificación posterior en `M3 / E3.1`.
- **Decisión:** el responsable aceptó asignar un consecutivo interno, único por tenant, al confirmar la entrega y materializar la venta canónica Bodega. El documento se titulará **“Recibo interno de venta”**, conservará un snapshot comercial inmutable y podrá imprimirse o reimprimirse sin escrituras. Para ventas a crédito mostrará el saldo inicial; los abonos posteriores no alteran el recibo histórico.
- **Límite:** el recibo llevará la leyenda “No es factura electrónica ni documento fiscal”. No sustituye facturación DIAN, no numera solicitudes previas y no cambia los contratos de aprobación, entrega, inventario, crédito o abonos de ADR-SAAS-062/064/091. La aceptación habilita implementación y pruebas en PR; despliegue y emisión productiva requieren gates separados.
- **Estado:** arquitectura aceptada; implementación integrada por PR #701 en `main@4ed5a45e5be1d81348fbcb23a65665963eae8c3b`. Detalle: [ADR-SAAS-098](../../ADR-SAAS-098-bodega-comprobante-interno-venta.md). La certificación de Gate I y el despliegue productivo siguen pendientes.

## Checkpoint post-merge PR #701 — recibo interno de venta Bodega (2026-10-30)

- PR #701 quedó fusionado por squash en `main@4ed5a45e5be1d81348fbcb23a65665963eae8c3b`. Implementa el consecutivo tenant-aware al materializar la venta entregada, el snapshot comercial inmutable y la impresión/reimpresión del recibo interno conforme a ADR-SAAS-098.
- Los checks del PR `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `SUCCESS`. El CI post-merge `41109598679` estaba `in_progress` al registrar este checkpoint.
- El recibo es un documento interno, no fiscal. El merge no desplegó a producción ni emitió recibos productivos. Gate I, la certificación de E2.2 y la validación del release continúan pendientes.

## Aceptación de ADR-SAAS-094 — 2026-10-27

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`; Gate I y la validación operativa continúan pendientes.
- **Decisión:** dos catálogos tenant-aware con IDs independientes: Bodega para las 107 filas de `PRECIOS A TIENDA` y Nevera para las 55 filas de `PRECIOS CONS FINAL`. Nombres coincidentes no crean identidad ni asociación. Las categorías, productos, presentaciones, precios y ofertas pertenecen a su catálogo.
- **Transferencia interna:** ADR-SAAS-096 supersede para la carga Nevera el requisito de asociación/factor y el débito de inventario Bodega. Las existencias se gestionan directamente en Nevera y no modifican Bodega. El modelo de costos exactos/FIFO sigue vigente para ventas y valoración cuando se implemente.
- **Alcance habilitado:** implementar y probar contratos en PRs versionados. No incluye carga remota de filas/existencias, publicación de Rules, despliegue ni activación de ventas Nevera.

## Aceptación de ADR-SAAS-095 — 2026-10-27

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`; Gate I y validación productiva siguen pendientes.
- **Decisión:** conceder únicamente `reports` al contrato vigente de `distribuidora-las-jimenez`, mediante autoridad comercial de plataforma, registro append-only e idempotente ligado a la revisión y huella del contrato. Las capacidades efectivas se derivan del snapshot y concesiones vigentes; el Plan v2 y su snapshot no se editan.
- **Condiciones comerciales:** no cambia el precio anual de `1.600.000 COP`, el Trial aprobado de 15 días ni el plazo anual existente. Ningún otro tenant recibe la concesión. La renovación futura requiere una decisión separada.
- **Siguiente PR:** implementar el comando y resolver la capacidad efectiva, con pruebas de autorización, aislamiento, idempotencia, expiración/revocación, configuración y Rules. No implica registrar la concesión, activar módulos, desplegar o escribir datos en Firebase.
- **Estado:** arquitectura aprobada; implementación pendiente.

## Aceptación de ADR-SAAS-097 — 2026-10-27

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`; E2.2, Gate I y la validación productiva siguen pendientes.
- **Decisión:** el stock Nevera ingresado directamente genera una capa FIFO y un cargo interno al costo en la misma transacción. La venta retail pagada en efectivo o transferencia consume capas FIFO, reconoce el ingreso una vez y genera un abono de control por el costo vendido. Un ajuste de salida autorizado es un evento distinto de pago.
- **Apertura:** antes de vender, se reconstruye en solo lectura el stock/costo desde el ledger. Solo si coincide exactamente se prepara una apertura idempotente sin cambiar cantidades/precios. Si falta historial o hay diferencias, las ventas Nevera permanecen bloqueadas hasta reconciliar datos; no se deriva costo del último valor ni del precio retail.
- **Alcance habilitado:** implementación y pruebas en PR/Emulator. La apertura remota, el despliegue de Functions/Rules/App Hosting y la activación de ventas requieren preflight y autorización operativa separados.
- **PR de implementación:** #698 implementa venta Nevera, FIFO, control interno y reconciliación de apertura sobre el ADR ya sincronizado; requiere sus checks y auditoría antes de integrar. Gate I se mantiene pendiente.

## Milestones y Epics activos/propuestos

### M1 — Baseline y remediaciones previas — COMPLETADO

| Epic | Resultado | Estado |
|---|---|---|
| E1.1 Onboarding DEMO | Bootstrap materializa los módulos derivados del Plan sin crear una autoridad paralela. | COMPLETADO |
| E1.2 Integridad financiera de egresos | El cliente no puede borrar egresos por una ruta legacy incompatible; las correcciones quedan bajo soporte/backend canónico. | COMPLETADO |
| E1.3 Diagnóstico operativo | Un tenant DEMO operativo no se presenta como onboarding detenido por fiscalidad pendiente. | COMPLETADO |
| E1.4 Documentación de seguridad y operación | La documentación del sistema real y el runbook del Trial están versionados y distinguen evidencia pendiente. | COMPLETADO |

### M2 — Provisioning y onboarding — EN EJECUCIÓN

| Epic | Resultado | Estado |
|---|---|---|
| E2.1 Tenant de referencia | Tenant, contrato, Trial, membresía, administrador, credencial, Espacio y configuración reproducibles. | EN EJECUCIÓN |
| E2.2 Configuración inicial | Bodega MVP-1 es el tenant/cliente de referencia. La configuración reutilizable de capacidades del Plan, módulos, permisos, espacio y flujo DEMO se prepara antes del alta. La decisión de negocio del 2026-10-17 permitió iniciar Bootstrap y Trial sin catálogo mientras se esperaba la lista de Diana; la lista ya se recibió y ADR-SAAS-094 define dos catálogos independientes: 107 filas de `PRECIOS A TIENDA` para Bodega y 55 de `PRECIOS CONS FINAL` para Nevera. Sus productos, categorías, presentaciones, precios y ofertas tienen IDs y alcance propios, sin asociaciones automáticas. La carga inicial de catálogo y existencias fue confirmada como completada por el responsable; la conciliación del costo FIFO desde el ledger y la certificación de ventas Nevera siguen pendientes de E2.2. El plan de importación creó productos con stock cero; la carga física fue posterior. Incluye solicitud de venta y aprobación previa según ADR-SAAS-062, agenda según ADR-SAAS-064, aviso durable según ADR-SAAS-065, sincronización viva por señales tenant-aware y relectura callable según ADR-SAAS-069, precios y ofertas aislados por catálogo conforme a ADR-SAAS-094; esto sustituye únicamente los dos precios por canal de ADR-SAAS-092, conserva sus reglas de vigencia/snapshots de ofertas por catálogo y no aplica entre catálogos la tarifa común a todos los compradores de ADR-SAAS-070, efectivo sin turno según ADR-SAAS-068 Opción 2, compra Bodega canónica aislada según ADR-SAAS-071, Rules de compras según ADR-SAAS-072, perfil comercial inicial Bodega sin readiness fiscal según ADR-SAAS-073, namespace público único para los once IDs de Functions según ADR-SAAS-074/076, rechazo Bodega en la callable legacy de compras según ADR-SAAS-075, pausa técnica de compras server-authoritative según ADR-SAAS-081 y semántica/versionado de su evidencia append-only según ADR-SAAS-084 (aceptado el 2026-10-15). La aceptación de ADR-SAAS-084 no autoriza su implementación ni la emisión de una anotación histórica. Sus implementaciones y certificaciones aplicables deben preceder Gate I. | EN EJECUCIÓN |

### M3 — Certificación funcional del tenant — PENDIENTE

| Epic | Resultado | Estado |
|---|---|---|
| E3.1 Operación POS | Ventas, inventario, compras, clientes, caja, turnos, finanzas, egresos y cuentas de cobro validados con el tenant. | PENDIENTE |
| E3.2 Seguridad y canal | Aislamiento tenant, Rules, Storage, Functions, auditoría y hardware de impresión cuando aplique. | PENDIENTE |

### M4 — Release y operación productiva — PENDIENTE

| Epic | Resultado | Estado |
|---|---|---|
| E4.1 Release certificado | SHA, CI, rollout y dominio de Firebase App Hosting, Functions, Rules/Storage y smoke productivo registrados. | PENDIENTE |
| E4.2 Soporte y recuperación | Procedimientos de acceso, lifecycle, diagnóstico, incidentes, rollback y recuperación validados. | PENDIENTE |

### M5 — Trial real según contrato — PENDIENTE

| Epic | Resultado | Estado |
|---|---|---|
| E5.1 Operación real | El cliente opera durante el plazo del contrato aprobado (30 días estándar; 15 días para Distribuidora Las Jiménez por ADR-SAAS-087), sin reinicio artificial del Trial. | PENDIENTE |
| E5.2 Incidentes y estabilidad | Incidentes, correcciones, despliegues y evidencia se registran sin ocultar fallos. | PENDIENTE |

### M6 — Cierre contractual — PENDIENTE

| Epic | Resultado | Estado |
|---|---|---|
| E6.1 Conversión o suspensión | Se aplica el contrato ANUAL y queda registrada la salida correcta. | PENDIENTE |
| E6.2 Evidencia final | Provisioning, onboarding, Trial, operación, soporte, recuperación y cierre quedan auditados. | PENDIENTE |

## Dependencias y gates

- **Entrada:** `main` actualizado, SHA identificado, G-SAAS-01 integrado, PR de remediación M1 fusionado, plan ANUAL publicado y decisión DEMO/FISCAL del cliente.
- **M2:** ningún tenant nuevo se inicia sin las capacidades no vacías derivadas del Plan y su configuración. Esto no exige que existan ya documentos de productos: solo se permite catálogo vacío durante el Trial inicial no fiscal bajo la decisión E2.2 registrada; no equivale a readiness para vender o comprar. El bootstrap es idempotente y reproducible.
- **M3:** cada operación crítica tiene pruebas automatizadas y, cuando corresponda, validación productiva con el tenant de referencia.
- **M4:** no se inicia el Trial con divergencia entre aplicación, Functions, Rules, Storage o SHA certificado.
- **M5:** el Trial permanece abierto hasta completar el plazo contractual aprobado; no se extiende ni reinicia artificialmente.
- **M6:** el Goal solo puede cerrarse con evidencia de conversión o suspensión según contrato.

## Definition of Done

- No existen P0 conocidos ni P1 sin resolución o plan aceptado antes de iniciar el Trial.
- El tenant de referencia es reproducible, aislado y operable por su administrador.
- DEMO, o FISCAL si fue requerido, funciona con datos reales aprobados del cliente.
- Las operaciones necesarias del cliente pasan en producción.
- Backoffice, soporte, diagnóstico, incidentes, rollback y recuperación están probados o documentados como no aplicables con evidencia.
- SHA, CI, despliegues y smoke productivo están registrados.
- El cliente completa el plazo real de Trial registrado en el contrato aprobado.
- Se registran incidentes, correcciones y cambios sin reiniciar artificialmente el Trial.
- Conversión o suspensión queda aplicada y auditada.
- La auditoría final del Goal confirma que toda la evidencia es consistente.

## Riesgos y decisiones pendientes

- Fiscalidad permanece condicionada a la necesidad real del cliente; no se inventan NIT, resolución, prefijos ni credenciales.
- Impresión física depende de modelo, driver y ancho del equipo del cliente; el transporte técnico Web/PWA ya está definido.
- Correcciones financieras posteriores a un egreso requieren una autoridad backend canónica o un procedimiento de soporte; el cliente no borra el ledger.
- La auditoría global de G-SAAS-02 identificó mutaciones cliente históricas de stock y merma. `ADR-SAAS-030` fue aceptado con alcance acotado a inventario/mermas de G-SAAS-02 y quedó integrado en PR #322; la verificación post-merge y despliegue productivo siguen siendo gates del release. No se modifica producción por la aceptación.
- La auditoría posterior identificó mutaciones cliente históricas en reservas internas y agenda. `ADR-SAAS-033` fue aceptado para migrar cancelación y completado a Functions con saga DEMO idempotente; quedó integrado en PR #323 y su CI post-merge terminó en verde contra `origin/main @ 65f9fa0`. No se ejecutaron escrituras productivas.
- Rules y Storage quedaron sincronizadas con `origin/main @ a644d1d` mediante un deploy controlado y verificación read-only posterior. El release productivo completo y la recuperación productiva aún no están certificados.

## Estado vivo

- **Aceptación de ADR-SAAS-087 — 2026-10-23:** el responsable aprobó una excepción de Trial de 15 días para la oferta anual manual de `1.600.000 COP` dirigida exclusivamente a `distribuidora-las-jimenez`; el responsable confirmó la aceptación expresa de Diana. La política general de 30 días permanece vigente. La implementación requiere oferta y snapshot v2, autoridad server-side, autorización de plataforma y auditoría; la aceptación no registra la oferta, crea el tenant, ejecuta Bootstrap/Trial ni autoriza despliegues. La decisión está vinculada al Epic activo E2.2. Detalle: [ADR-SAAS-087](../../ADR-SAAS-087-excepcion-trial-15-dias-diana.md).
- **Checkpoint post-merge PR #639/#640 — 2026-10-23:** `origin/main @ bf8336211371814db7010beaf107b0e77d551b77`; ambos PR están fusionados y sus checks del PR terminaron `SUCCESS`. La corrida post-merge de CI `40052412480` seguía `in_progress` al consultar. La lectura read-only actual de App Hosting confirma backend `micafe-pos` en `micafe-pos-staging/us-central1`, rollout `build-2026-10-23-001` en `SUCCEEDED`, 100 % del tráfico en esa revisión y origen `6ea1a8c65d58ed8c64fa09b028ddc74860632e62`; `rolloutPolicy.disabled=true`. Staging está detrás del `main` vigente. No se ejecutó rollout ni hubo escrituras remotas. E2.2 y Gate I continúan incompletos.

- **Decisión de prioridad E2.2 — 2026-10-17:** el catálogo definitivo queda aplazado hasta que Diana entregue su lista. La inspección local del Bootstrap confirma que la operación materializa Empresa, configuración derivada del Plan, espacio, membresía, oferta/Trial y estructuras reservadas sin leer ni crear productos o presentaciones; las pruebas focalizadas de Bootstrap DEMO y Bodega pasan con el catálogo ausente. Esta decisión permite continuar el onboarding no fiscal sin catálogo, pero no cierra E2.2, no declara Bodega lista para operar y no autoriza escrituras productivas. La importación/carga y la prueba de venta permanecen pendientes hasta aprobar el maestro y satisfacer Gate I.

- **Checkpoint post-merge PR #626 — 2026-10-17:** PR #626 quedó integrado por squash desde el HEAD `adae93d053dd1a00a96003602b60c4460f771480` en `origin/main @ 126affa04417639e9ec566b025d937739262d465`. `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `PASS` para el HEAD del PR; CI post-merge `39050958020` terminó `success` para el SHA de `main`. La compra Bodega ahora permite editar costo por unidad base y muestra precio vigente por presentación, utilidad bruta y margen estimados sin cambiar el payload ni el catálogo; evidencia y límites en [TDD de margen de compra Bodega](../testing/G-SAAS-02-E2-2-bodega-purchase-margin.tdd.md). Las pruebas locales de Rules Emulator pasaron 46/46, sin certificar Rules remotas. No se desplegaron recursos ni se escribieron datos productivos; Gate I y E2.2 siguen incompletos.

- **Checkpoint post-merge PR #628/#629 — 2026-10-18:** PR #628 quedó integrado en `main @ 512b19703a9b6936edd484bf71b7b8f7e3fa7875`; sus checks requeridos y CI post-merge `39111383872` terminaron `success`. PR #629 quedó integrado en `origin/main @ 1918c0916f6497a34c01cbe17fded15992cfac2f`; `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `SUCCESS`, y CI post-merge `39149845722` terminó `success` para ese SHA. #628 amplió pruebas Emulator y actualizó evidencia sin cambiar lógica runtime. #629 implementa validación estricta del contrato v1 del control de compras, límites seguros de revisión y semántica de auditoría v2; no desplegó Functions, Rules ni App Hosting ni escribió datos productivos. La lectura remota del 2026-10-18 todavía observa Rules y Functions previas al merge; `main` no se infiere como servido. El único tenant objetivo de E2.2 es `distribuidora-las-jimenez`; `Cafe Atrato` y `Prueba` quedan fuera de acciones tenant-scoped. Gate I y E2.2 siguen incompletos; evidencia: [preflight mínimo de release y onboarding](evidence/G-SAAS-02-E2-2-DIANA-MINIMUM-RELEASE-PREFLIGHT-2026-10-17.md).

- **Aceptación de ADR-SAAS-085 — 2026-10-18:** el responsable aceptó íntegramente la Opción 2 y la secuencia de tenant nuevo. El control obligatorio y los guards de este corte se delimitan a Bodega, preservando el comportamiento efectivo no-Bodega hasta un corte posterior aprobado. Para un tenant Bodega nuevo y vacío, la secuencia aceptada es Functions compatibles → Rules global compatibles → oferta/Bootstrap (el Bootstrap inicia el Trial) → control canónico `expectedRevision: 0` a `ACTIVA`. Las demás invariantes de ADR-SAAS-081 permanecen vigentes; si el tenant ya existe o tiene operaciones, aplica el corte normal. La aceptación habilita implementación local en PR técnico, pero no autoriza despliegues ni escrituras productivas. E2.2 y Gate I siguen abiertos; evidencia y límites: [ADR-SAAS-085](../../ADR-SAAS-085-alcance-control-compras-bodega-e2-2.md) y [preflight](evidence/G-SAAS-02-E2-2-DIANA-MINIMUM-RELEASE-PREFLIGHT-2026-10-17.md).

- **Checkpoint post-merge PR #623/#624 — 2026-10-17:** PR #623 quedó integrado desde el HEAD aprobado `e682accb5255e6df88138d1be2280f884dbcbcec` en `origin/main @ cf2acdb756d605d7b5e2629e41b6fb3cdb56f878`; sus checks y CI post-merge `39024654278` terminaron en `success` para sus SHA respectivos. PR #624 sincronizó este checkpoint y se integró como `main @ b537663edb4d2f7c33ff6c308fcd7da6556957d6`; CI post-merge `39027894000` terminó en `success` para ese SHA. El cambio de #623 ajusta únicamente la unidad inicial de filas vacías del formulario de compras: Bodega muestra `unidades` y cafetería conserva `g`; evidencia: [TDD de unidad predeterminada](../testing/G-SAAS-02-E2-2-bodega-purchase-unit-default.tdd.md). #624 solo actualiza documentación; ninguno cambió Functions, Rules, autoridad ni datos, ni ejecutó rollout de App Hosting. Gate I y E2.2 permanecen incompletos; el rollout productivo previo no se considera actualizado por estos merges.

- **Checkpoint post-merge PR #621 — 2026-10-17:** `origin/main @ de0d37d8497e394f90b186875e33f28e1aec2693`; CI post-merge `39012228598` terminó `success` para el mismo SHA. PR #621 corrigió únicamente la navegación de ofertas: operadores con `COMERCIAL_GOBERNAR` pueden descubrir “Ofertas comerciales” en producción y staging; no cambió autoridad server-side, Functions, Rules ni datos. La evidencia TDD está en [el registro del cambio](../testing/G-SAAS-02-E2-2-offer-navigation.tdd.md). Este merge no ejecutó un rollout productivo ni persistió oferta, tenant o Trial de Diana. La última evidencia remota registrada de App Hosting continúa siendo el build `build-2026-10-15-001` en SHA `5c5c4fdd9164abdca0fe05c9fddb51cea8559a29`; no se infiere que producción sirva el nuevo `main`. Gate I y E2.2 permanecen incompletos.

- **Revalidación post-merge PR #618 — 2026-10-16 23:58 America/Bogota:** `origin/main @ 56e805dcd02fdd536fe65a22e56a34c6bf54b4ae`; CI post-merge `38995735681` terminó `success` para ese SHA (fin `2026-10-17T02:57:13Z`). PR #615/#617 habilitaron en el candidato la pantalla y el guard de oferta para producción, y #618 registró la vigencia comercial declarada; esos cambios todavía no están servidos. App Hosting productivo sigue con `build-2026-10-15-001`, rollout `SUCCEEDED`, 100 % al SHA `5c5c4fdd9164abdca0fe05c9fddb51cea8559a29`. En Functions, `ejecutarComandoComercialSaas` y `solicitarBootstrapEmpresarialSaas` siguen `ACTIVE` en `saas-auth` con hashes de agosto; `consultarOfertaComercialTenantSaas` devuelve `404`. La consola de producción marca como activa una revisión de Rules del 14-ago-2026; la última lectura de contenido verificable conservó el ruleset `d5e205db-0ab4-4db1-b5ec-1534bee39d35` y el hash remoto difiere del candidato, sin una comparación semántica nueva. La sesión de Edge identificada para producción corresponde a un operador canónico activo v3 con `COMERCIAL_GOBERNAR`, `BOOTSTRAP_EMPRESARIAL_SOLICITAR` y `RELEASE_COMPRAS_GOBERNAR`; no se alteraron facultades. Las lecturas canónicas del ID acordado de Distribuidora Las Jiménez y de su oferta devolvieron `404`; no se creó tenant, oferta, membresía, administrador ni Trial. Gate I y E2.2 siguen incompletos: no se publicó `56e805d…`, no se reconciliaron Functions/Rules, no se hizo smoke autenticado comercial y no se aprobó el archivo digital del catálogo. Evidencia detallada y límites: [revalidación productiva posterior a PR #618](evidence/G-SAAS-02-E2-2-APPHOSTING-PRODUCTION-ROLLOUT-2026-10-15.md).

- **Checkpoint post-merge PR #611 — 2026-10-16:** PR #611 se integró en `main @ bd6b45134332c7192c647d82a464fcac8b50f6e5`; su CI post-merge `38960404462` terminó `success` para ese SHA. El PR solo reconcilia evidencia documental del primer rollout de App Hosting y sus límites; no cambia código funcional ni recursos remotos. Gate I y E2.2 permanecen `INCOMPLETE`; el rollout web no certifica Functions, Rules, gobernanza autenticada, Bootstrap ni Trial.

- **Checkpoint post-merge y revalidación de solo lectura — 2026-10-16:** `main @ 51d8ec2e4d1e7713a221f1ccf76e3b0da510c354`; CI post-merge `38839943997` terminó `success` para ese SHA. PR #610, #612 y #613 están integrados. El rollout de App Hosting productivo sigue sirviendo el SHA autorizado `5c5c4fdd9164abdca0fe05c9fddb51cea8559a29`, anterior al `main` actual; no se inició otro rollout. La lectura de Rules encontró hash raw remoto distinto del candidato, sin completar una comparación semántica nueva. Las Functions relevantes están activas, pero sus últimas actualizaciones observadas preceden al merge de #613 y no se reconcilió el artefacto con el código actual. El smoke HTTP público pasó y la ruta API anónima devolvió `401`; la gobernanza autenticada actual no quedó revalidada. La última sesión productiva identificó un operador activo con `RELEASE_COMPRAS_GOBERNAR`, pero no acreditó que sea el principal esperado, su correo ni `BOOTSTRAP_EMPRESARIAL_SOLICITAR`. Faltan los tenants exactos, responsables y ventana para cualquier corte de compras. El fixture de staging no certifica producción; el smoke cross-tenant permanece `NOT EXECUTED` y no bloquea el Trial inicial por decisión del administrador, pero no es un `PASS` de aislamiento multi-tenant. La fecha objetivo comunicada para Diana (`2026-10-15`) ya transcurrió y no hay fecha nueva confirmada. No se verificó de nuevo la inexistencia de un tenant canónico ni del Trial: se requiere lectura canónica de duplicados antes del Bootstrap. No hay archivo digital del catálogo aprobado; no se importan catálogo ni existencias. Evidencia y límites: [revalidación productiva y reconciliación del rollout](evidence/G-SAAS-02-E2-2-APPHOSTING-PRODUCTION-ROLLOUT-2026-10-15.md).

- **Checkpoint post-merge #603 — 2026-10-15T07:20Z:** `origin/main` permanece en `3a45986282c93edc8e37539a87c25124de9bd74c`; PR #603 está integrado y su CI post-merge `38695374422` terminó `success` para ese SHA. El PR aisló `consultarTenantDusemaSaas` sin aprovisionar Secrets Dusema ni desplegar producción. Gate I continúa `BLOCKED`/`INCOMPLETE`: la última relectura productiva disponible confirma que Vercel sirve `1c2f155` y no el SHA candidato, Functions conserva hashes anteriores o carece de `transicionarPausaComprasSaas`, y Firestore Rules mantiene 14 divergencias efectivas. No están verificados el operador/facultad `RELEASE_COMPRAS_GOBERNAR`, el estado de controles por tenant ni una identidad/alcance autorizados para smoke. No hubo despliegues, escrituras productivas, Bootstrap ni inicio del Trial. Detalle y límites: [cierre post-merge y preflight del 15-oct](evidence/G-SAAS-02-E2-2-GATE-I-POSTMERGE-PREFLIGHT-2026-10-15.md).

- **Checkpoint PR #606 y App Hosting staging — 2026-10-15T13:12Z:** PR #606 quedó integrado en `origin/main @ a460f4d33be2ef08991fd0ed898c3e7e24c724b1`; CI post-merge `38736731464` terminó `success` (112/112 pasos). El backend `micafe-pos` de `micafe-pos-staging` desplegó manualmente ese SHA: build `build-2026-10-15-001` `READY`, rollout `SUCCEEDED` y tráfico 100% hacia ese build. La página respondió HTTP 200, tres assets JS 200, la consulta pública con slug sintético inexistente respondió 404 tras consultar Firestore y la ruta de perfiles sin autenticación respondió 401. Runtime IAM: `computeRunner` y roles personalizados de Firestore `(default)` condicionado y FCM; se retiraron de esta identidad `firebase.sdkAdminServiceAgent` y `developerconnect.readTokenAccessor`, conservando el rol base. No hubo cambios de producción, Rules, Functions, tenants ni datos reales. Next.js 16.4.1 continúa en canal Preview de App Hosting y solo se aceptó para staging. La validación autenticada/cross-tenant y el FCM `dryRun` con token QA autorizado siguen pendientes. Gate I y E2.2 permanecen incompletos. Detalle: [primer rollout de App Hosting](evidence/G-SAAS-02-E2-2-APPHOSTING-FIRST-ROLLOUT-2026-10-15.md).

> **Checkpoint histórico previo al despliegue — 2026-10-13 00:04 UTC:** PR #579 quedó
> integrado en `main @ ffcba614`. La rama de PR #578 incorporó ese `main` en
> el merge `476d892`; el snapshot previo a esta nota registró HEAD
> `1829241`, Vercel `PASS` y la corrida `38325166411` en curso. La corrida
> post-merge de #579 (`38324356117`) también seguía en curso, ejecutando el
> smoke E2E P0-01. Las menciones posteriores al snapshot `23:54Z` que decían
> que #578 aún debía sincronizar #579 son históricas y quedan supersedidas por
> este checkpoint; los checks deben terminar en el HEAD final antes del merge.
> No se ejecutó deploy ni hubo escrituras remotas. Staging y producción siguen
> separados: Gate C/D usarán su carpeta y `--project micafe-pos-staging`; Gate I
> usará la carpeta de producción y `--project micafe-pos`.

- **Revalidación productiva read-only:** la lectura base se ejecutó contra `main @ 380928b` el `2026-10-12T17:38:55.281Z` y CI post-merge `38282136197` está en `success`. La relectura Vercel del mismo día encontró que el deployment productivo más reciente `READY` corresponde a `main @ 1c2f155` del 6-oct, ancestro del SHA objetivo con 365 commits posteriores; producción no sirve el `main` certificado actual. Functions: 80/80 activas en Node 22; aparece `registrarCompraOperativaV1` y no aparece `registrarCompraBodegaV1`. La comparación de exports halló cuatro colisiones de IDs Bodega con Functions activas de `saas-auth` en `us-central1`. Firestore Rules continúan en `MISMATCH`; Storage coincide; faltan smoke y restore independientes. PITR está deshabilitado aunque se observan un backup schedule y 35 backups. Resultado `INCOMPLETE`, `collectionErrors=[]`, `readOnly=true`, `productionWrites=false`. Gate I permanece bloqueado; no hubo escrituras productivas. Evidencia: [revalidación contra main 380928](evidence/G-SAAS-02-E2-2-GATE-I-PRODUCTION-READONLY-REVALIDATION-380928-2026-10-12.md).

- **Progreso:** `main@facdf4d7a6c00323d4c9fb78bd60b098140f5651` integra PR #694–#739, además de #752 y #753. El bundle legal v0.18 se publicó con #727; el estado vigente y sus gates se registran en los checkpoints recientes. Nevera/FIFO, recibo interno y pago anual de Diana permanecen integrados. El piloto de `saas-tenant-configuration` continúa verificado en staging; esto no implica migración IAM completa ni smoke de escritura con tenant real. La consulta Dusema quedó activa y verificada en staging con runtime dedicado y smoke sintético; no se consultó el tenant real ni se desplegó esa función en producción. App Hosting productivo mantiene deshabilitados los rollouts automáticos y sigue sirviendo el build anterior a #753.

- **Decisiones aceptadas — 2026-10-26 (ADR-SAAS-088/090; ADR-SAAS-089 supersedida):** se acepta diferir únicamente para `distribuidora-las-jimenez` el gate visual del perfil comercial durante la sesión, sin marcar el perfil como completo ni alterar la readiness fiscal; el selector territorial conserva DIVIPOLA internamente y permite buscar por nombres. La ayuda de categorías se ejecuta localmente con reglas deterministas y, solo por clic expreso, abre una búsqueda web para casos ambiguos. No hay inferencia Vertex/Gemini, búsqueda automática, escritura automática, API nueva ni permiso IAM. El cambio de PR #673 implementa estas decisiones; la integración y cualquier despliegue son etapas separadas. No hubo escrituras ni despliegues remotos.

  - **Gate D staging: `PASS` para el alcance certificado aquí (ADR-SAAS-076 y smoke de perfil/compra).** El deploy limitado creó las doce Functions aprobadas; las doce quedaron `ACTIVE` en Gen2/Node.js 22/us-central1 y las sondas sin autenticación devolvieron `401 UNAUTHENTICATED`. El índice aislado `ventas(empresaId ASC, dian.emitidoEn ASC, __name__ ASC)` está `READY`. El responsable observó Compras en el preview y reportó estar en el preview vigente; Vercel marcó como exitosa la preview del PR #584, cuyo HEAD era `cb2946f`. La conciliación de solo lectura posterior verificó configuración comercial `BODEGA_MVP1` (11/11 campos de texto requeridos presentes, además de `tipoPersona` válido y `tipoDocumento=NIT` fijado por el handler; revisión 2), una compra sintética de `$1.000 COP` y 1 unidad, recibo `CONFIRMADO`, un registro de idempotencia, una auditoría, un movimiento de inventario `+1`, cero transacciones financieras asociadas y stock final `1 = suma del ledger`, con `0` reservado. No se repitieron formulario, compra ni venta. La captura inicial no incluía URL/SHA; la lectura de Firestore certifica staging y persistencia, no la identidad visual de una pestaña. No usar datos reales de Distribuidora Las Jiménez en staging. Evidencia: [deploy y observación de Gate D](evidence/G-SAAS-02-E2-2-GATE-D-ADR076-STAGING-DEPLOY-2026-10-12.md), [conciliación read-only de Gate D](evidence/G-SAAS-02-E2-2-GATE-D-READONLY-RECONCILIATION-2026-10-13.md).
    - **Observación de preview 2026-10-13:** el primer acceso mostró `Primer acceso · Bodega / Datos del negocio`, según ADR-SAAS-073. Los intentos iniciales fallaron con HTTP `500` por el índice de consulta, luego creado y verificado `READY` en staging. Después se observaron respuestas HTTP `400` con errores de validación para NIT/DV y códigos DIVIPOLA. El responsable confirmó que el código DIVIPOLA ingresado era el error y reportó haber superado el formulario; PR #584 integró el detalle seguro de campos para el error `[400]` del SDK. El log de auditoría y la configuración/empresa muestran revisión 2; no se expusieron datos personales en la reconciliación. La consola registró cierre por inactividad entre intentos, sin evidencia que lo vincule causalmente con el fallo inicial. Límites y resultados: [deploy Gate D](evidence/G-SAAS-02-E2-2-GATE-D-ADR076-STAGING-DEPLOY-2026-10-12.md) y [conciliación read-only](evidence/G-SAAS-02-E2-2-GATE-D-READONLY-RECONCILIATION-2026-10-13.md).
  - **Gate F: `PASS`** para el escenario de agenda sintética: vencimiento natural a medianoche de Bogotá, reserva en `VENCIDA`, 2 unidades liberadas y stock físico sin cambio; conciliación read-only en staging. **Gate G: `PASS`** para el recorrido canónico solicitud aprobada → cobro, conciliado read-only en Firestore. **Gate H: `PASS`** para replay remoto idempotente y lecturas tras reconexión bajo ADR-SAAS-076; el operador confirmó HTTP `200` en el catálogo vendedor y la bandeja administrativa, y Firestore mostró un solo conjunto de efectos de venta con saldo/ledger consistentes. No repetir ventas ya confirmadas. La evidencia anterior a ADR-SAAS-076 no se reutiliza. Las suites locales de Emulator son regresión complementaria; no sustituyen la verificación remota: [Gate F — regresión local Emulator](evidence/G-SAAS-02-E2-2-GATE-F-EMULATOR-REGRESSION-2026-10-13.md), [Gate F — vencimiento y liberación](evidence/G-SAAS-02-E2-2-GATE-F-AGENDA-EXPIRY-RECONCILIATION-2026-10-14.md), [Gate G — conciliación de venta staging](evidence/G-SAAS-02-E2-2-GATE-G-STAGING-SALE-RECONCILIATION-2026-10-13.md), [Gate H — replay y reconexión staging](evidence/G-SAAS-02-E2-2-GATE-H-REMOTE-REPLAY-RECONNECT-2026-10-13.md).
  - **Gate I: `BLOCKED` para tenant real y release productivo.** La lectura de Rules/Vercel del `2026-10-14T09:40:38.858Z` sobre `main @ 2727b55aeb8e4068bb2666d53b76478638ce557d`, con relectura de Functions/CI a `09:51:01Z`, confirma 104/104 Functions activas en Node.js 22, incluidas las 13 callables objetivo y 11 funciones de soporte Bodega; CI post-merge `38542261848` está `completed/success`. `registrarCompraOperativaV1` continúa activa con hash remoto anterior al guard ADR-SAAS-075; el preflight para actualizar `saas-auth` se detuvo por `WOMPI_EVENTS_SECRET` no disponible, sin modificar Secrets. El responsable aceptó explícitamente ADR-SAAS-078 Opción 1 el `2026-10-14`: diferir solo el export del webhook Wompi ausente del inventario, conservando módulo y pruebas. PR #594 prepara ese cambio y la cobertura Emulator; la aprobación autoriza preparar la PR, no desplegar. La relectura read-only del `2026-10-14T15:18:29.390Z` observó 104/104 Functions activas, Rules en `MISMATCH`, Storage coincidente, ausencia de `wompiReservasWebhookV1` en la lectura previa de inventario y hash antiguo de la compra legacy; no tuvo errores de colección ni realizó escrituras. Vercel no acreditó el SHA objetivo; faltan smoke y restore independientes. PITR está deshabilitado según ADR-SAAS-031, con un backup schedule y 35 backups observados. Resultado read-only `INCOMPLETE`, sin escrituras. La matriz de 14 paths y el orden de corte sin reapertura insegura están en [evidencia de compatibilidad y preflight](evidence/G-SAAS-02-E2-2-GATE-I-RULES-COMPATIBILITY-MATRIX-2026-10-14.md). No se ha creado el tenant real, materializado oferta/Trial ni importado catálogo. Las aprobaciones comerciales para los 110 productos no son una escritura por sí mismas. **Separación de entornos obligatoria:** staging usa `--project micafe-pos-staging`; Gate I usa exclusivamente carpeta productiva aislada y `--project micafe-pos`, con ruta, SHA, árbol limpio e ID comprobados antes de cualquier comando remoto. No se autoriza por este estado desplegar Rules, IAM, Secrets, Vercel ni crear tenant/datos.
  - **Comparación Rules read-only histórica (2026-10-14 07:04Z):** la lectura inicial identificó catorce paths divergentes y bloqueó correctamente el deploy en bloque. Sus conclusiones sobre lecturas de productos/clientes/ventas/turnos de vendedor GENERAL quedaron supersedidas por PR #592. La clasificación vigente por path, consumidores y tests requeridos está en [matriz Gate I 2026-10-14](evidence/G-SAAS-02-E2-2-GATE-I-RULES-COMPATIBILITY-MATRIX-2026-10-14.md). No hubo escrituras productivas.
  - Evidencia: [recheck de Rules en Emulator](evidence/G-SAAS-02-E2-2-GATE-D-RULES-EMULATOR-RECHECK-2026-10-12.md), [reconciliación read-only de Rules de staging](evidence/G-SAAS-02-E2-2-GATE-D-RULES-READONLY-RECONCILIATION-2026-10-12.md), [inventario read-only posterior a #574](evidence/G-SAAS-02-E2-2-GATE-C-READONLY-NAMESPACE-RECHECK-2026-10-12.md), [reconocimiento read-only de producción](evidence/G-SAAS-02-E2-2-GATE-I-PRODUCTION-READONLY-RECONNAISSANCE-2026-10-12.md), [revalidación contra main 380928](evidence/G-SAAS-02-E2-2-GATE-I-PRODUCTION-READONLY-REVALIDATION-380928-2026-10-12.md), [ADR-SAAS-073 — perfil comercial](../../ADR-SAAS-073-perfil-comercial-primer-acceso-bodega.md), [ADR-SAAS-074 — IDs Bodega únicos iniciales](../../ADR-SAAS-074-namespace-produccion-callables-bodega.md), [ADR-SAAS-076 — namespace completo de once IDs](../../ADR-SAAS-076-alcance-completo-namespace-callables-bodega.md), [ADR-SAAS-075 — bloqueo legacy Bodega](../../ADR-SAAS-075-aislamiento-callable-legacy-compras-bodega.md), [aceptación ADR-SAAS-073/074/075](evidence/G-SAAS-02-E2-2-ADR-SAAS-073-075-ACCEPTANCE-2026-10-12.md), [aceptación de ampliación ADR-SAAS-076](evidence/G-SAAS-02-E2-2-ADR-SAAS-076-ACCEPTANCE-2026-10-12.md), [revalidación de Gate H](evidence/G-SAAS-02-E2-2-GATE-H-RECONNECT-REPLAY-2026-10-12.md).
- **Estado de Gate I al 2026-10-14 (snapshot histórico):** Goal rector `G-SAAS-02`, Milestone activo `M2 — Provisioning y onboarding` y Epic activo `E2.2 — Configuración inicial`; PR #596 quedó integrado en `main @ fbd45436f62eb06950bf9a671e204d9b00679f3d` y su CI post-merge `38640922904` terminó `success`. `G-MVP-01` permanece histórico/completado según su sección de estado histórico y reconciliación PR #241. Gate D staging queda conciliado y Gate F/G/H conservan `PASS` para sus escenarios certificados. La lectura read-only de `2026-10-14T22:26:37.849Z` confirmó 14 divergencias efectivas de Firestore Rules, hash remoto anterior de `registrarCompraOperativaV1`, falta de acreditación de Vercel para el SHA integrado y smoke autenticado ausente. Functions: 104/104 activas en Node.js 22; Storage coincide. El restore aislado del 14-oct sigue verificado por evidencia separada; PITR continúa deshabilitado según ADR-SAAS-031. No se había creado el tenant real ni iniciado el Trial. Las cuatro fotos del catálogo fueron recibidas, pero no había archivo maestro editable aprobado. La aceptación reportada por el administrador fija la fecha objetivo del Trial en `2026-10-15`; no se ha iniciado ni provisionado. El estado posterior de App Hosting y los límites actuales están en el checkpoint del 15-oct y la [evidencia de rollout](evidence/G-SAAS-02-E2-2-APPHOSTING-FIRST-ROLLOUT-2026-10-15.md).
- **Estado:** ACTIVO.
- **PR completados:** PR #558, #559, #560, #561, #562, #563, #564, #565, #566, #567, #568, #569, #570, #571, #572, #573, #574, #575, #576, #577, #578, #579, #580, #581, #582, #583, #584, #585, #586, #587, #589, #590, #591, #592, #593, #594, #595, #596, #603, #606, #608, #609, #610, #611, #612, #613, #615, #617, #618, #619, #621, #623, #624, #626, #628, #629, #630, #631, #632, #639, #640, #641, #644, #645, #646, #647, #649, #650, #652, #653, #654, #655, #656, #657, #658, #659, #660, #661, #662 y #663, #664, #665, #666, #667, #668, #669, #670, #671, #672, #673, #674, #675, #676, #677, #678, #679, #680, #681, #682, #683, #684, #685, #686, #687, #688, #689, #690, #691, #692, #693, #694, #695, #696, #697, #698, #699, #700, #701, #702, #703, #704, #705, #706, #707, #708, #709, #710, #711, #712, #713, #714 y #715; PR #716–#739; #752 y #753.
- **Checkpoint post-merge #609 — 2026-10-15:** `origin/main @ bdcf384c2c22248b002d2e4d32defee7f97cb686`; ADR-SAAS-083 separa la decisión técnica, la aceptación limitada del riesgo Preview y la autorización operativa. No se creó backend ni hubo mutaciones productivas. El preflight vigente está en [su evidencia](evidence/G-SAAS-02-E2-2-APPHOSTING-PRODUCTION-PREFLIGHT-2026-10-15.md).
- **Aceptación formal ADR-SAAS-084 — 2026-10-15; integración 2026-10-16:** el aprobador autorizado aceptó la decisión completa y PR #612 quedó integrado en `main @ 2af24e47c4cbdc4fb1dbfe0f20ce92033b79258`. PR #613 implementó el contrato en `main @ 51d8ec2e4d1e7713a221f1ccf76e3b0da510c354`. La aceptación e integración no sustituyen la verificación de Functions remotas ni autorizan desplegar; tampoco autorizan una anotación correctiva histórica.
- **Checkpoint App Hosting productivo — 2026-10-15, revalidado 2026-10-16:** el backend `micafe-pos` de Firebase App Hosting existe en `micafe-pos/us-central1`; su primer build `build-2026-10-15-001` está `READY`, su rollout homónimo `SUCCEEDED` y el tráfico observado es 100 % al SHA autorizado `5c5c4fdd9164abdca0fe05c9fddb51cea8559a29`. El `main` actual avanzó a `51d8ec2e…`; con rollouts automáticos desactivados, no se infiere que sirva ese SHA más reciente ni se inició otro rollout. El HTTP 200 confirma disponibilidad de rutas, no una sesión autenticada. Evidencia: [rollout y revalidación productiva](evidence/G-SAAS-02-E2-2-APPHOSTING-PRODUCTION-ROLLOUT-2026-10-15.md). Esto no cierra Gate I/E2.2.
- **Checkpoint post-merge #630–#632 — 2026-10-23:** `origin/main @ 0ccaddfd12765328e7eafe8ec1a5c595cba40032`; CI post-merge [run 39715447904](https://github.com/Glemynart/micafe-pos/actions/runs/39715447904) terminó `success` para ese SHA. PR #630 se integró en `6b9f86e9a5ac5b06554b5de081cb2d2ae2e5bbb3` e integró ADR-SAAS-085 aceptado y su alcance Bodega; PR #631 se integró en `7a28d92063101eb440dd7d4962160b4add6bc452` y preservó la semántica efectiva de control de compras no-Bodega; PR #632 se integró en `0ccaddfd12765328e7eafe8ec1a5c595cba40032` y endureció la correspondencia tenant/oferta entre consulta y Bootstrap. Esos merges cierran esos PR, no M2, E2.2 ni Gate I. El preflight read-only de staging reportó App Hosting en `39aa469…`, distinto del candidato `0ccaddf…`; no se declara staging alineado, ni que Functions/Rules ejecuten el candidato, ni que Diana esté lista. Los PR no crearon oferta, tenant o Trial ni autorizaron despliegues o escrituras.
- **Aceptación de ADR-SAAS-086 — 2026-10-23:** el usuario delegó expresamente al Lead Engineer la elección de la alternativa técnica más conveniente. Se aceptó la Opción A, incluida la auditoría de seguridad append-only como único efecto persistente permitido por denegación; ADR-SAAS-043 queda supersedida solo en el requisito de una callable y conserva sus demás controles. La aceptación resuelve la decisión arquitectónica, pero no demuestra que el código o las pruebas cumplan el contrato, no declara listo staging ni autoriza despliegue, invocación remota, operaciones comerciales o acceso de Diana.
- **Checkpoint post-merge PR #641 — 2026-10-23:** PR #641 quedó integrado por squash en `main @ ae662b15ed7ab07e23e38235d18dff35ad40eb8d`. ADR-SAAS-087 quedó aceptado en el PR: los Trials anuales conservan 30 días como regla general y la oferta v2 aprobada de Distribuidora Las Jiménez es la única excepción de 15 días; las ofertas v1 permanecen en 30 días. La oferta, tenant, Bootstrap y Trial no se han materializado. Los tres checks del PR terminaron en verde; CI post-merge [run 40059350825](https://github.com/Glemynart/micafe-pos/actions/runs/40059350825) seguía `in_progress` en la última lectura. La lectura de staging observa App Hosting `build-2026-10-23-001` en `6ea1a8c65d58ed8c64fa09b028ddc74860632e62`, por lo que no sirve el SHA integrado; `saas-commercial` (2 exports) y `saas-bootstrap` (1 export) están `ACTIVE`, pero no se pudo vincular su código remoto al SHA candidato. La lectura directa de Rules devolvió `403` por falta de quota project en las credenciales locales, por lo que su alineación efectiva sigue sin verificarse. No hubo despliegues ni escrituras. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #644/#645 — 2026-10-24:** #644 quedó integrado en `main @ 871bad1d6eeac506a2012de8f57a9f23488c9a36`; su CI post-merge [run 40073431530](https://github.com/Glemynart/micafe-pos/actions/runs/40073431530) terminó `success`. #645 integró el preflight local de solo lectura del catálogo en `main @ 3826490b12da9952cf4493276747f52493f31c5a`; sus checks requeridos y Vercel terminaron `success`, y el CI post-merge [run 40082216722](https://github.com/Glemynart/micafe-pos/actions/runs/40082216722) está `in_progress` en la última lectura. El análisis de la planilla encontró 162 filas (107 tienda, 55 consumidor final), sin nombres ni precios ausentes, fórmulas o duplicados; cuatro coincidencias normalizadas entre listas; y 107 valores `AL COSTO` sin unidad/presentación definida. Faltan categoría, unidad base, presentación/factor. El preflight no importa datos ni accede a Firebase; inventario sigue diferido. El catálogo no está listo para ventas/compras y no bloquea por sí solo el primer acceso administrativo no fiscal. No se materializaron oferta, tenant o Trial ni se desplegaron recursos.
- **Checkpoint post-merge PR #646/#647 — 2026-10-24:** #646 reconcilió el Goal después de #644/#645 en `main @ bf0129de78066472a301f8d6e71e55e97e82c8f1`; su CI post-merge [run 40083955527](https://github.com/Glemynart/micafe-pos/actions/runs/40083955527) terminó `success`. #647 se fusionó por squash en `main @ 1990d6652a81c20983e6daf37937a0dd97261360`; checks del PR [run 40086543747](https://github.com/Glemynart/micafe-pos/actions/runs/40086543747), Vercel y Vercel Preview Comments terminaron `success`. CI post-merge [run 40088283533](https://github.com/Glemynart/micafe-pos/actions/runs/40088283533) seguía `in_progress` a las 11:05 UTC. El preflight revalidó el Excel fuente SHA-256 `13385cc5a5081a4309b7e05da5f9e2412f8f13bc067cec70d8dc6972bd2fd51e`: 162 filas (107 tienda, 55 consumidor), sin nombre/precio ausente, fórmulas ni duplicados; cuatro coincidencias candidatas por nombre normalizado y 107 valores `AL COSTO` sin unidad base definida. No se reproduce el total anterior de 1.458 excepciones en este preflight; faltan columnas de categoría, unidad base, presentación y factor de conversión en ambas listas. La plantilla v1 separa las listas, no contiene nombres/precios, requiere un único precio por presentación para todos los compradores (ADR-SAAS-041/070) y mantiene `importReady=false`, `writesPerformed=false`. Ahora marca factores no enteros o no positivos. No se escribió en Firebase, ni se materializó oferta, tenant o Trial, ni se desplegaron recursos. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #649 — 2026-10-24:** PR #649 quedó integrado por squash en `main @ a0c3b62097c799a0dfdbfa3729c3b2aa1974b3c4`. `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `success`; el CI post-merge [run 40095994147](https://github.com/Glemynart/micafe-pos/actions/runs/40095994147) terminó `success`. El cambio conserva el control obligatorio de compras Bodega y restituye el comportamiento de compra legacy GENERAL establecido por ADR-SAAS-085. No hubo despliegues ni escrituras remotas. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #650 — 2026-10-24:** PR #650 quedó integrado por squash en `main @ 933b3c16622436d2d301830105d85bb235776811`. `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `success`; el CI post-merge [run 40098389949](https://github.com/Glemynart/micafe-pos/actions/runs/40098389949) terminó `success`. El catálogo administrativo Bodega ahora expone el costo canónico por unidad base y estima costo por presentación, utilidad bruta y margen con el cálculo existente; no modifica el catálogo, no aplica automáticamente el 10 % ni expone esa vista a vendedores. El usuario confirmó una sola tarifa de venta para todos: `PRECIO VENTA` de “PRECIOS A TIENDA”, conforme a ADR-SAAS-070; “PRECIOS CONS FINAL” no será una segunda tarifa operativa. La unidad/presentación de los valores `AL COSTO`, categorías, unidades base, presentaciones y factores siguen pendientes; no se importó el catálogo. No se desplegaron recursos ni hubo escrituras remotas, oferta, Bootstrap o Trial. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #652 — 2026-10-24:** PR #652 quedó integrado por squash en `main @ da3d7c9a516ce00ce7bdc9d4bc32bc58bec7d238`. Sus checks `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `success`; el CI post-merge [run 40100792891](https://github.com/Glemynart/micafe-pos/actions/runs/40100792891) estaba `in_progress` en la última lectura. El preflight local conserva las listas separadas y refleja la decisión confirmada: `PRECIO VENTA` de “PRECIOS A TIENDA” es la única fuente operativa; filas de consumidor quedan como `reference_only`, sin segunda tarifa. En la planilla hay 107 filas de tienda, 55 de consumidor, 4 coincidencias candidatas y 51 filas solo de consumidor. La herramienta marca estas últimas como decisión pendiente, preserva referencias sin fusionar ni exponer nombres/precios en el CSV, y mantiene `importReady=false`/`writesPerformed=false`. No hubo importación, escrituras Firebase, despliegues, oferta, Bootstrap o Trial. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #653 — 2026-10-24:** PR #653 quedó integrado por squash en `main @ 29160b19c9a6b907bc0a946b94b2dcbb1692c9fa`; `Tipos y pruebas`, Vercel y Vercel Preview Comments terminaron `success`. El CI post-merge [run 40112431185](https://github.com/Glemynart/micafe-pos/actions/runs/40112431185) seguía `in_progress` a las 16:39 UTC. La autoridad compartida de inventario ahora rechaza con `COSTO_INVALIDO` los costos de producto/insumo que no sean enteros seguros no negativos, tanto al crear como al actualizar, antes de escribir. Esto alinea la entrada con las validaciones de compra y costo de Bodega ya existentes; no agrega redondeo ni cambia el precio único elegido. RED: las pruebas nuevas aceptaron el decimal antes del fix; GREEN: 8/8 pruebas focalizadas, 508 pruebas Functions aprobadas, 26 omitidas y build de Functions exitoso. No se migraron documentos históricos ni se hicieron escrituras Firebase o despliegues. El catálogo sigue sin importar; M2/E2.2 y Gate I continúan incompletos.
- **Checkpoint post-merge PR #655 — 2026-10-24:** PR #655 quedó integrado por squash en `main @ b329c419ab465a243c1e50862961321ddd51d271`. Los tres checks del PR terminaron `success` para `61a20c6f8a2534de313996f22d2988acae994420`; el CI completo pasó en el rerun [run 40118123460](https://github.com/Glemynart/micafe-pos/actions/runs/40118123460). Su primera ejecución falló antes del dry-run B3-A porque Firestore Emulator salió con código 1; el rerun pasó B3-A y las verificaciones posteriores sin cambios entre ejecuciones. El CI post-merge [run 40121566110](https://github.com/Glemynart/micafe-pos/actions/runs/40121566110) está `in_progress`. El formulario de compras ahora valida antes del envío los mismos límites que exige la autoridad server-side, incluidas cantidades/costos consolidados por tipo y artículo; conserva el payload y las líneas fraccionarias cuyo agregado el servidor acepta. Las pruebas enfocadas pasan 17/17. No cambió Functions, persistencia, catálogo, Rules ni recursos remotos; no hubo operaciones ni escrituras en Firebase. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #656 — 2026-10-24:** PR #656 sincronizó el estado de #655 y quedó integrado en `main @ 20d44ffac1c0277f6af75b15fac829b871db5f8e`. El CI post-merge [run 40123956320](https://github.com/Glemynart/micafe-pos/actions/runs/40123956320) terminó `success` para ese SHA. Fue un cambio documental; no alteró el producto ni recursos remotos. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #657/#658 — 2026-10-24:** PR #657 quedó integrado en `main @ 1df8a35ff94a13e7358f45eea520dccab5fc005c`; sus tres checks requeridos terminaron `SUCCESS` y el CI post-merge [run 40127566458](https://github.com/Glemynart/micafe-pos/actions/runs/40127566458) terminó `success`. PR #658 quedó integrado en `main @ 5cf4c5e3aa4409f7e7ebfb2db3866c7f3a2cff5f`; sus tres checks requeridos terminaron `SUCCESS` y el CI post-merge [run 40129804907](https://github.com/Glemynart/micafe-pos/actions/runs/40129804907) terminó `success`. #658 añade un guard de solo lectura antes del despliegue de Functions a producción; su preflight actual bloquea porque las 16 funciones migradas siguen etiquetadas con el codebase `saas-auth`. No se ejecutó `firebase deploy` ni se modificaron recursos remotos. App Hosting productivo fue observado en Node.js 24, build `build-2026-10-15-001`, con 100 % del tráfico en su revisión lista; la consulta no vinculó esa revisión a un SHA Git, por lo que no se declara alineada con `main`. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #659/#660 — 2026-10-24:** PR #659 sincronizó #657/#658 y quedó integrado en `main @ 1663b889a79cb94569bd0e49ec1759c7cd23f47a`; el CI post-merge [run 40133481091](https://github.com/Glemynart/micafe-pos/actions/runs/40133481091) terminó `success`. PR #660 quedó integrado por squash en `main @ 64c242e562cde5ae2f2d8f1a53edcc80b9a215ed`; sus tres checks requeridos terminaron `success` y el CI post-merge [run 40136395166](https://github.com/Glemynart/micafe-pos/actions/runs/40136395166) terminó `success` para ese SHA. #660 difiere las filas de consumidor sin precio de tienda, aplica los requisitos de esquema solo a las filas operativas y no genera carga útil ni realiza escrituras Firebase. M2/E2.2 y Gate I continúan incompletos.
- **Checkpoint post-merge PR #661/#662 — 2026-10-24:** PR #661 quedó integrado en main @ 7a589b2a3e6e666dad4b05ad6205d1c8cce18a83; sus tres checks y el CI post-merge [run 40140799753](https://github.com/Glemynart/micafe-pos/actions/runs/40140799753) terminaron success. PR #662 quedó integrado en main @ 424c7b397ca3b0f8579cc77f7136fa8bb448f9ae; sus tres checks requeridos pasaron. El CI post-merge [run 40142778202](https://github.com/Glemynart/micafe-pos/actions/runs/40142778202) terminó success para ese SHA. No se hicieron escrituras Firebase ni despliegues. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #663 — 2026-10-25:** PR #663 quedó integrado por squash en main @ 9d17e0f138bac0d70ccee9ab0f88a1e2ed59edb9; sus checks Tipos y pruebas, Vercel y Vercel Preview Comments terminaron SUCCESS. El CI post-merge run 40146241700 seguía in_progress a las 00:24 UTC. El cambio genera únicamente una propuesta local de catálogo, no una carga ni escrituras Firebase. La revisión local actual coincide con el origen, pero tiene 107/107 filas de tienda pendientes, 51 filas consumidor diferidas y cuatro coincidencias por confirmar; el comando terminó en código 3 y no creó archivo. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #665 — 2026-10-25:** PR #665 quedó integrado por squash en `main @ fee7a36683f81d0eb408e5aa5a7c9a6b4a67b86e`; los checks `Tipos y pruebas`, Vercel y Vercel Preview Comments pasaron para `226457fe4c483c7b88c1470b5e25b47fa2b656b1`. El CI post-merge [run 40150919543](https://github.com/Glemynart/micafe-pos/actions/runs/40150919543) está `in_progress`. Añadió un preflight metadata-only para `ejecutarComandoComercialSaas`, `consultarOfertaComercialTenantSaas` y `solicitarBootstrapEmpresarialSaas`; la lectura de producción del `2026-10-25T01:03:03Z` encontró las dos primeras Functions existentes en `saas-auth` y `consultarOfertaComercialTenantSaas` ausente. El resultado `INVENTORY_CONSISTENT` compara solo inventario y configuración local: no prueba ni autoriza migración, release o rollback. No hubo despliegues ni escrituras Firebase. M2/E2.2 y Gate I siguen incompletos.
- **Checkpoint post-merge PR #666–#669 — 2026-10-25:** PR #666 sincronizó el preflight de #665 y quedó integrado en `main @ 2b915d95ff2604c5e3cf1cf112c4a4b548d51471`; su CI post-merge [run 40152185825](https://github.com/Glemynart/micafe-pos/actions/runs/40152185825) terminó `success`. PR #667 integró el colector read-only de App Hosting, con CI post-merge [run 40156322969](https://github.com/Glemynart/micafe-pos/actions/runs/40156322969) `success` para `main @ 58316511a80a3fdb779b98cf33ba9029c07a36ca`. PR #668 aplicó actualizaciones de dependencias en lockfiles; su CI post-merge [run 40161956720](https://github.com/Glemynart/micafe-pos/actions/runs/40161956720) terminó `success` para `main @ bec60da72a8261c6889f97c40aad713339f8a8d5`. PR #669 corrigió “Recordar usuario” del acceso admin: el código se guarda al enviar el formulario, se recupera al volver al login y se elimina al desactivar la opción; no se persiste el PIN ni se alteran Functions o recursos Firebase. Los checks del PR y CI post-merge [run 40164731593](https://github.com/Glemynart/micafe-pos/actions/runs/40164731593) terminaron `success` para `main @ 76b8a4fc284ddf46db0f82655173a3fffbd00573`. El paso llamado “Colector read-only” de ese workflow ejecutó 21 pruebas unitarias, no una consulta a producción. El runner E4.2 de `G-MVP-01/M4` resultó `READY_WITH_CONDITIONAL_CAPABILITIES`; es evidencia genérica de repositorio/CI, no certificación de G-SAAS-02 ni autorización de release. Ningún PR de esta secuencia desplegó producción ni escribió datos Firebase.
- **Checkpoint post-merge PR #742 — 2026-12-07:** PR #742 quedó integrado por squash en `main @ 69af6787282db688fc36907d8c5244d7c8cf7d1b`; el CI post-merge [run 47924816539](https://github.com/Glemynart/micafe-pos/actions/runs/47924816539) terminó `success`. El piloto IAM de `saas-platform-resources` se desplegó solo a `micafe-pos-staging`: la cuenta `saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com` recibió el rol custom `saasPlatformResourcesRuntime` con cinco permisos Firestore y es el único miembro de ese binding. Las dos funciones están `ACTIVE`, Node.js 22, con revisiones Cloud Run Ready y 100 % del tráfico en la identidad dedicada. El smoke Playwright sintético en Chromium terminó 1/1 PASS: sesión Backoffice, lectura de `planes` HTTP 200, falta de `OPERADORES_GOBERNAR` denegada HTTP 403 y `consultarAuditoriaPlataformaSaas` confirmó el hecho `FACULTAD_AUSENTE`; la cuenta y ficha del operador de prueba se limpiaron y el evento inmutable quedó como evidencia. Cloud Logging registró 20 eventos Data Access Firestore del runtime, todas las comprobaciones IAM concedidas y cero errores de función. El navegador integrado sigue con error de kernel, pero no bloqueó el smoke independiente. El REST directo dio `auth/api-key-not-valid`, mientras que el login del sitio staging pasó; la API Keys API sigue deshabilitada y no se modificaron claves. El piloto IAM de este codebase queda **verificado en staging**, sin certificar migración global ni cambios de producción. No se modificaron producción, Rules ni contenido de Storage; Compute conserva `roles/editor` para rollback. El despliegue aseguró las APIs requeridas y generó las identidades de servicio Pub/Sub y Eventarc de staging. El inventario global sigue con 113/133 Functions de producción en Compute runtime, 133/133 build identity Compute y seis Scheduler OIDC con Compute; las dos claves Firebase Admin SDK de usuario aún tienen consumidores desconocidos. Policy Simulator sigue incompleto por 24.151 permisos no compatibles (`code 12`), así que no avala retirar `roles/editor`. Próximo paso: preparar el preflight del siguiente codebase IAM en staging según ADR-SAAS-105; conservar `roles/editor` y mantener producción sin cambios. Para Diana siguen pendientes declaración del negocio, verificación independiente y aceptación personal del bundle legal v0.18; exportación, supresión y restauración reales siguen sin certificación.
- **Relectura de Gate I (2026-10-14T22:37:02.623Z):** el collector solo lectura confirmó `main @ fbd45436`, CI post-merge `PASS`, 104/104 Functions Node.js 22, hash antiguo de `registrarCompraOperativaV1`, Vercel sin estado para el SHA objetivo, PITR deshabilitado y 34 backups observados. No devolvió Rules (`rules=null`); la última lectura directa de 22:26Z conserva 14 divergencias y requiere renovación antes de cualquier corte. No hubo escrituras productivas; restore aislado continúa `PASS` por evidencia separada.
- **Milestone activo:** `M2 — Provisioning y onboarding`.
- **Epic activo:** `E2.2 — Configuración inicial`.

### Gate A — auditoría de estado y documentación — 2026-10-12

La auditoría documental registró `DOCUMENTATION = CONSISTENT` para el alcance
revisado. PR #579 quedó integrado en `main` mediante merge commit
`ffcba614da092c8762171d498310794fe049cd95`; su CI post-merge seguía en curso al
snapshot indicado en el estado vivo. No se
requiere una decisión arquitectónica nueva: ADR-SAAS-049 conserva su alcance
original como snapshot y sus complementos explícitos posteriores; ADR-SAAS-070
conserva la decisión de un solo precio por presentación, mientras la
reconciliación posterior de Gate I registra la aprobación reportada de Diana
para los 110 productos, empaques y precios impresos con stock inicial cero; y
ADR-SAAS-076 amplía únicamente el inventario/scope de IDs de ADR-SAAS-074. La
nota de auditoría y las referencias examinadas están en
[`Gate A — auditoría documental`](evidence/G-SAAS-02-E2-2-GATE-A-DOCUMENTATION-AUDIT-2026-10-12.md).
La reconciliación está integrada y Gate A queda cerrado. La CI post-merge de
`main` se conserva como evidencia operativa independiente.

### Checkpoint histórico — 2026-10-12 — PR #553 integrado / Gate G revalidado

PR #553 quedó `MERGED` en `main` mediante el merge commit
`51912943b5427907b395f25b47d00c9209e77476` a las
`2026-10-12T05:03:51Z` (`00:03:51`, hora de Bogotá). Sus checks previos al
merge (`Tipos y pruebas`, Vercel y Vercel Preview Comments) terminaron
`success`. La CI post-merge de `main`, run
[`38206339893`](https://github.com/Glemynart/micafe-pos/actions/runs/38206339893),
seguía `in_progress` al momento de registrar este checkpoint.

La evidencia integrada revalida el recorrido posterior a la compra y el
escenario de ADR-SAAS-068 Opción 2: una venta sintética en efectivo de
`$5.000 COP`, recibido `$10.000 COP`, cambio `$5.000 COP` y `turnoId=null`.
Firestore confirma exactamente una venta para el comando, un recibo y una
auditoría `CONFIRMADO`, un ingreso financiero por `$5.000 COP` sin turno y un
movimiento de venta `-2` unidades base. El movimiento dejó saldo `1`; una
reposición sintética autorizada posterior de `+2` dejó el producto en `3`
unidades físicas, `0` reservadas y `3` disponibles. La interfaz admin la
clasifica como `efectivo sin turno`. No se repitió la confirmación ni se tocó
producción.

La revalidación de Gate G posterior a Gate D queda documentada e integrada en
[`Gate G — revalidación posterior a compra`](evidence/G-SAAS-02-E2-2-GATE-G-POST-PURCHASE-REVALIDATION-2026-10-11.md).
[`Gate H — revalidación posterior a compra`](evidence/G-SAAS-02-E2-2-GATE-H-POST-PURCHASE-REVALIDATION-2026-10-11.md)
permanece `PARTIAL / NOT CLOSED`: ADR-SAAS-069 aún requiere comprobar la
reconexión automática, y el replay remoto tras pérdida de respuesta sigue sin
ejecutarse. Gate I continúa `BLOCKED`; no se inicia el tenant real ni
producción.

El siguiente PR esperado es #558, que implementa la recuperación/relectura
canónica al restablecer conectividad; su CI del PR seguía pendiente al registrar
este checkpoint. El cambio está en el mismo Epic E2.2 y no se declara integrado
hasta completar su auditoría y validaciones.

### Decisión aceptada — 2026-10-07 — ADR-SAAS-064

El responsable del proyecto autorizó continuar autónomamente con las decisiones
necesarias para E2.2 y confirmó la agenda con recordatorios como requisito previo
a la primera entrega. ADR-SAAS-064 acepta una reserva lógica aprobada por
administración: reduce disponibilidad sin rebajar stock físico ni generar venta
o ledger hasta la confirmación canónica. La implementación quedó integrada por
PR #477; su aceptación no autoriza por sí sola deploy, tráfico, staging,
fixtures, Bootstrap, Activation, tenant real ni producción. La revalidación
operativa posterior al merge queda registrada abajo.

### Decisión aceptada — 2026-10-08 (Bogotá) — ADR-SAAS-065

Por solicitud explícita del responsable del proyecto y su delegación de
decisiones técnicas para E2.2, se acepta una alerta push durable y genérica para
el admin cuando un vendedor crea una solicitud pendiente. El evento se escribe
atómicamente con la solicitud y reutiliza el outbox/FCM de `saas-bodega`.
Permanece el logout de seguridad tras siete minutos; el timeout conserva el
token FCM para recibir push, mientras que el logout manual lo elimina. El
Service Worker/OS no garantiza sonido ni persistencia visual; la solicitud
misma permanece en la lista protegida de solicitudes. La implementación
requiere PR, CI, preflight y deploy staging dirigidos; no autoriza producción,
tenant real, Rules, IAM ni Secrets.

### Decisión aceptada — 2026-10-09 — ADR-SAAS-066

El responsable del proyecto aprobó la excepción IAM estricta para habilitar el
trigger Eventarc de ADR-SAAS-065 únicamente en `micafe-pos-staging`: tres
bindings a las identidades de servicio enumeradas en
[`ADR-SAAS-066`](../../ADR-SAAS-066-iam-acotado-eventarc-bodega-staging.md).
La ADR reemplaza solo la prohibición IAM de ADR-SAAS-065 para esos bindings;
las demás decisiones siguen vigentes. No se autorizan roles/principales
adicionales, Rules, Secrets, tenant real ni producción. El deploy permanece
condicionado a `PREFLIGHT = PASS` de Gate C.

### Decisión aceptada — 2026-10-09 — ADR-SAAS-067

El responsable del proyecto aprobó explícitamente la Opción 1: solicitar en
`micafe-pos-staging` la generación idempotente de los dos service agents
exactos Pub/Sub/Eventarc y, si faltan, asignarles únicamente
`roles/pubsub.serviceAgent` y `roles/eventarc.serviceAgent`, respectivamente.
La excepción complementa ADR-SAAS-066 y conserva sus tres bindings sin
ampliarlos; el alcance acumulado es de cinco bindings y dos agentes de servicio.
La prohibición de IAM de ADR-SAAS-065 queda supersedida solo para este conjunto
exacto. No se autoriza ningún otro principal/rol, Rules, Secrets, tenant real,
otro proyecto o producción. La decisión está registrada en
[`ADR-SAAS-067`](../../ADR-SAAS-067-identidades-eventarc-pubsub-staging.md).
La aceptación no ejecuta cambios remotos ni declara Gate C `PASS`: después de
integrar la ADR y confirmar su CI post-merge, debe repetirse el preflight y
detenerse ante cualquier delta adicional antes de Gate D.

### Checkpoint vigente — 2026-10-08 (Bogotá) — Gate D / deploy ADR-064

PR #479 quedó `MERGED` en `main` mediante
`1d94944a1cc9d028e1680c66e10b27e0f91cf497` (`2026-10-08T05:15:02Z`). Sus checks
`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments` terminaron `PASS`; la CI
post-merge de `main`, run `37731432362`, concluyó `success` a las
`2026-10-08T05:33:01Z`. El run incluyó E2E de venta Bodega y agenda/reservas en
Emulator; esto no sustituye staging.

PR #480 integró el checkpoint documental de Gate C mediante
`026b130106ec17ac8f7ef50f101039078358f8f7`; sus tres checks y la CI
post-merge de `main`, run `37735749847`, terminaron `PASS` para ese SHA.

Gate C para ADR-SAAS-064 queda `PASS` con evidencia actualizada en
[`G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR064-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR064-2026-10-08.md).
El artefacto exacto identifica `saas-bodega` en `main @ 1d94944a1cc9d028e1680c66e10b27e0f91cf497`, sourceHash
`29c96c95519ab5325748e0db8900209aafdfd7c7`, 15 callables y un scheduler, sin
Secrets. El inventario staging confirma diez endpoints actuales y delta futuro
de diez updates/seis creates, sin deletes ni cambios a otros codebases.

Gate D para ADR-SAAS-064 queda `PASS` con la evidencia reproducible en
[`G-SAAS-02-E2-2-GATE-D-ADR064-STAGING-DEPLOY-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-D-ADR064-STAGING-DEPLOY-2026-10-08.md).
El deploy dirigido actualizó 10 Functions y creó 6 únicamente en
`saas-bodega`; las 16 están `ACTIVE`, Node.js 22, `us-central1`, cero Secrets y
100 % del tráfico en revisiones `Ready`. Cloud Build
`64268683-275a-4f07-91c1-d9fbacea0762` terminó `SUCCESS`; las 15 callables
rechazaron sondas sin autenticación con `401 UNAUTHENTICATED`. Los dos índices
ADR-064 están `READY` y el scheduler ejecutó una invocación automática HTTP
`200`. El audit registra seis políticas IAM de servicio Run dentro de las
superficies nuevas: cinco invokers callable y el worker limitado a su cuenta
OIDC; cero grants IAM de proyecto. La dependencia service-agent de Scheduler
creada durante el preflight previo permanece registrada y no se revirtió.

Reconciliación de Gate C para el cambio compartido de PR #477:
[`G-SAAS-02-E2-2-GATE-C-OPERATIONS-RESERVATION-PREFLIGHT-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-C-OPERATIONS-RESERVATION-PREFLIGHT-2026-10-08.md)
registra `PREFLIGHT = PASS` para actualizar únicamente
`consultarCatalogoPresentacionesVendedorV1` y
`actualizarArticuloInventarioV1` dentro de `saas-bodega-operations`. La revisión
remota anterior del catálogo aún ignoraba `stockReservado`; las pruebas y el
delta exacto de dos actualizaciones quedaron documentados. PR #483 integró el
preflight documental en `main @ a84f343a6cf9a6cf3baf667cedb0d55f8bec1b3e`; sus
checks y la CI post-merge de `main`, run `37766184623`, terminaron `PASS`.

El Gate D suplementario se ejecutó de forma dirigida después del merge. Solo se
actualizaron esas dos Functions; sus revisiones están `Ready`, 100 % del tráfico,
Node.js 22, `us-central1`, sin Secrets/parámetros propios y sin cambios de IAM.
El source remoto es `6ed63ebadff83be08bb45a35ea2fca729b0e3ca3`, con ZIP SHA-256
`96d87d774533ce88e588254b153093fd728e72c209ecbc96d92dbd5a022b3d04`; los 61
archivos del artefacto remoto coinciden byte por byte con el paquete local. La
lectura de auditoría no encontró cambios de IAM persistente, habilitación de
servicios, escrituras de Firestore/Auth ni cambios de Rules. En el POS del
vendedor, tras recargar, se verificaron `2` presentaciones disponibles frente a
6 unidades físicas y 2 reservadas; no se envió solicitud ni se creó venta.
La lectura de `Mi agenda` mostró una reserva activa de 2 unidades base para el
9 de octubre y tres entradas canceladas; el banner aún pide activar
notificaciones, por lo que el envío de recordatorios no se considera probado.
El helper local había calculado un identificador preliminar distinto, que se
reconcilió explícitamente y no se presenta como hash del artefacto desplegado.

Gate E conserva `PASS` y el fixture sintético retenido
`E2_2-BODEGA-STAGING-FIXTURE`. La matriz funcional de Gate F se evaluó
`FUNCTIONAL = PASS` al consolidar el ciclo remoto de staging (venta, pérdida de
respuesta, competencia de stock, agenda y superficies PWA/Backoffice) con las
pruebas Emulator de aislamiento tenant/roles y payloads manipulados. El detalle
está en
[`G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md`](evidence/G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md).
La actualización del Goal en `main` queda sujeta a la auditoría, CI verde y
merge de PR #524. Por autorización explícita del responsable el 2026-10-10, el
rehearsal de Gate G puede ejecutarse en paralelo sobre el código ya integrado
en `main @ d1dd726`; esto no declara Gate F oficialmente cerrado ni permite
iniciar Gate H o Gate I antes de integrar #524 y aprobar G. No se crea/configura
el tenant real ni se modifica producción.
Gate D suplementario permanece `PASS`; la actualización en tiempo real de
bandejas/stock y la venta en efectivo sin turno siguen diferidas como se acordó.
No se ha creado/configurado el tenant real ni se autoriza producción.

### Checkpoint — 2026-10-08 — PR #485 / evidencia parcial Gate F

PR #485 quedó `MERGED` en `main` mediante
`4d9d17fbc40c7ceef4789d83bfe5ad8ff4aba333`. Sus checks previos al merge
(`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`.
La CI post-merge de `main`, run `37779555191`, terminó `success` a las
`2026-10-08T13:07:33Z`. Pasaron las certificaciones E2E de Bodega para
solicitud/venta y agenda/reservas, además de E4.1 y la auditoría E4.2 en
Emulator. Esta CI no sustituye la matriz funcional de staging de Gate F.

La evidencia parcial vigente está en
[`G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md).
En staging, el worker automático procesó un aviso de la agenda sintética activa
como `SIN_DESTINATARIO` (cero tokens FCM activos) y omitió tres avisos de agendas
canceladas; el job devolvió HTTP `200`. La agenda retenida, la reserva de dos
unidades y el stock no cambiaron. Esto prueba únicamente esas ramas del
Scheduler; no acredita entrega push ni cierra el ciclo de agenda. Gate F queda
`EN CURSO`, no `PASS`; no hubo cambios de aplicación, mutaciones manuales de
Firestore, producción ni consumo/liberación de la reserva activa en este
checkpoint.

### Checkpoint — 2026-10-08 — PR #486 / identidad de validación Backoffice

PR #486 quedó `MERGED` en `main` mediante
`24e33591c9dd6dcae858c1d893d354ae54d70d3e`. Sus checks previos al merge
(`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`; la
CI post-merge de `main`, run `37784488864`, terminó `success` sobre ese SHA a
las `2026-10-08T13:47:25Z`. El cambio fue documental: el código de aplicación
permanece idéntico al SHA `bf9d456b4c0a65493c6d13982eca6891f3da17a1` usado para
las validaciones locales descritas en la evidencia de Gate F.

Una inspección de solo lectura de la app abierta en el navegador integrado,
a las `2026-10-08T14:05Z`, observó el POS autenticado como el vendedor
sintético `GateF Seller E2_2` y el Backoffice en el mismo origen mostrando que
la identidad no tiene autorización SaaS activa. El código confirma que el
Backoffice exige un operador SaaS autorizado (`saas.operador`, registro activo
y versión vigente), distinto del admin/vendedor tenant. Ambas superficies usan
la misma instancia cliente de Firebase Auth; por ello, esta sesión de vendedor
no sirve para certificar el Backoffice. PR #482 solo maneja errores del
contexto tenant y no resuelve esta autorización de plataforma. No se probó con
otra cuenta ni se alteraron sesiones.

Gate F permanece `EN CURSO`: la comprobación del Backoffice sigue pendiente de
una sesión de operador SaaS en un perfil de navegador separado; la entrega push
sigue pendiente de la interacción del usuario con el permiso del navegador.
No se cambia el estado de otros subcasos ni se infiere `PASS` para la matriz.

### Checkpoint — 2026-10-08 — PR #487 / Backoffice autorizado y CI post-merge

PR #487 quedó `MERGED` el `2026-10-08T14:35:47Z` mediante
`01aa85e5921ab02b9e606b18f032a505889c85de`. Sus tres checks previos al merge
terminaron `PASS`; la CI post-merge de `main`, run `37793768997`, terminó
`success` sobre ese SHA a las `2026-10-08T14:53:40Z`.

Una inspección de solo lectura en Brave confirmó una sesión autorizada de
operador de plataforma en el detalle del fixture `E2_2-BODEGA-STAGING-FIXTURE`:
Backoffice mostró `Contexto validado` y el detalle de Bodega Atrato Demo; el
panel informó que el operador no tiene autorización para consultar Dusema. Esto
aporta una comprobación puntual de autorización/denegación, pero no certifica el
aislamiento completo ni la matriz funcional de Backoffice. Gate F sigue `EN
CURSO` y la entrega push permanece pendiente; no se modificó el tenant ni se
concedieron permisos del navegador.

### Checkpoint — 2026-10-08 — PR #488 / push directo de Gate F

PR #488 (`docs(e2.2): record authorized Backoffice verification`) quedó
`MERGED` en `main @ d81e106298eec8388d5a60ebd0c1ca0cd5c00160`. Sus checks de CI,
Vercel y Preview Comments terminaron `PASS`; la CI post-merge de `main`, run
`37800704540`, terminó `success` sobre el merge commit
`d81e106298eec8388d5a60ebd0c1ca0cd5c00160`.

Después del merge, el permiso de notificaciones fue concedido por el usuario en
el Preview nuevo del vendedor sintético. El token FCM quedó registrado para esa
identidad y una notificación sintética directa produjo un toast con el POS
visible en primer plano. Esto cierra únicamente ese smoke foreground; no
demuestra el aviso del sistema en segundo plano/sonido, el recorrido automático
del Scheduler/outbox ni el resto de la matriz. La
configuración VAPID y el redeploy fueron exclusivos de `micafe-pos-staging` y
Vercel Preview; Production no se modificó. Evidencia completa en
[`G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md).

Gate F permanece `EN CURSO`, no `PASS`; E2.2 sigue `EN EJECUCIÓN`. Gate G debe
repetirse y Gate H emitir una matriz actualizada después de Gate F; gates I/J/K/L
siguen pendientes. No se inicia aún el tenant real ni el Trial.

### Checkpoint — 2026-10-08 — PR #490 / worker FCM integrado

PR #490 se fusionó mediante merge protegido normal en
`main @ 3cac817d436e3b55cde188e9c96f347f3547e497`; los checks previos al merge
terminaron `PASS`. La CI post-merge de `main`, run `37833645441`, terminó
`success` sobre ese merge SHA a las `2026-10-08T20:01:02Z`.

El cambio integra el worker FCM por entorno y la espera de activación del
Service Worker. Tras expirar la sesión por inactividad, el admin sintético se
autenticó de nuevo en Edge, con la autorización previa del usuario, en el
Preview vigente `cafeatrato-pugkg9gnj-glemynarts-projects.vercel.app`; esta
comprobación demuestra acceso autenticado al POS administrativo. Una lectura
posterior de Edge encontró permiso de notificaciones `granted` y el Service
Worker FCM `firebase-push-sw.js` activo con scope aislado `/firebase-push/` en
ese origen. La consulta Firestore del fixture halló referencias FCM en dos
perfiles activos, pero no hay metadatos para atribuirlas al origen actual; esto
no demuestra entrega al dispositivo ni despacho automático Scheduler/outbox.
La lectura de deployments de Vercel no encontró un deployment de producción
para el merge commit; el deployment de producción más reciente continúa
asociado a un SHA anterior de `main`.

Gate F permanece `EN CURSO`, no `PASS`; E2.2 sigue `EN EJECUCIÓN`. No se
realizaron mutaciones de negocio ni se adelantó ningún gate posterior.

### Checkpoint — 2026-10-08 — PR #491 / recuperación del historial de turnos

PR #491 quedó `MERGED` en `main` mediante
`f72a26418ea6faefb2be59295074917996086803` a las `2026-10-08T22:21:21Z`.
Los checks requeridos (`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`)
terminaron `PASS`; la CI post-merge de `main`, run `37852942461`, seguía
`in_progress` a las `2026-10-08T22:26Z`. El cambio hace recuperables los errores
del historial de turnos en Backoffice/POS y sanitiza el diagnóstico. La causa
remota observada fue el índice compuesto de `turnos` ausente; se creó únicamente
en `micafe-pos-staging`, donde alcanzó `READY`. No cambió reglas, autoridad ni
operaciones canónicas.

La evidencia de Gate F fue actualizada tras una inspección de solo lectura de
las sesiones abiertas. En el Preview de PR #491 el vendedor sintético está
autenticado, pero no tiene turno activo; Edge está en el login de administrador.
Brave conserva una sesión de operador de plataforma en un Preview anterior,
que no equivale al administrador del tenant. No se ejecutó una acción de
negocio. `vercel inspect` confirmó el Preview de PR #491 `READY`; el deployment
de producción más reciente continúa siendo del 6 de octubre y no corresponde
al merge #491.

Gate F permanece `EN CURSO`, no `PASS`: siguen pendientes la matriz integral de
aislamiento/roles, revocación/restauración con replay, retry autenticado tras
pérdida de respuesta, ciclo completo de agenda y recordatorios automáticos, y
la revalidación integral de las superficies operativas. No se reutiliza la
identidad del operador SaaS para acciones de administrador tenant. Gate G debe
repetirse y H emitir la matriz final después de cerrar F; no se inicia todavía
el tenant real ni se modifica producción.

### Checkpoint — 2026-10-08 — PR #493/#494 / índices de reportes

PR #493 quedó integrado mediante `b4ab350dffe3da3c2446bf409dc68c28bc26806d`;
su CI post-merge, run `37858453098`, terminó `success`. PR #494 quedó integrado
mediante `a1274b0fde0ef469af3dce2a93259fa0595800b1` a las
`2026-10-08T23:49:22Z`; los checks previos al merge (CI de tipos/pruebas,
Vercel y Preview Comments) terminaron `PASS`. La CI post-merge `37861536241`
terminó `success` sobre el merge SHA a las `2026-10-09T00:10:02Z`.

El fallo reproducible en el reporte era el índice ascendente ausente de
`turnos(empresaId, fechaApertura)`: Firestore lanzaba `FAILED_PRECONDITION` y
la UI convertía el error en «No hay datos para este periodo». PR #494 añadió
solo esa definición al manifiesto. En `micafe-pos-staging`, el índice exacto
`CICAgJjmiJEK` alcanzó `READY` con `empresaId ASC`, `fechaApertura ASC` y
`__name__ ASC`. No se tocaron documentos ni se desplegaron Functions, Rules o
la aplicación.

La verificación visual se completó en Edge, con el administrador sintético
autenticado por el usuario. En el rango `Semana` (5–11 de octubre), el Preview
cargó ventas por `20.000 COP`, ganancia bruta de `12.000 COP`, margen `60,0 %`,
costo `8.000 COP` y cuatro unidades del producto principal, sin el error de
índice. Queda validado el caso semanal que reproducía el bloqueo; no se infiere
que todos los rangos ni todo el módulo de reportes estén certificados. La
matriz integral de Gate F continúa pendiente; la evidencia parcial se mantiene en
[`G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md`](evidence/G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md).

Gate F permanece `EN CURSO`, no `PASS`; E2.2 sigue `EN EJECUCIÓN`. Se mantienen
pendientes aislamiento/roles, replay de membresía, retry tras pérdida de
respuesta, el ciclo completo de agenda/recordatorios y la validación funcional
integral. Gate G debe repetirse; Gate H emitirá una matriz nueva después de F.
No se adelanta el tenant real ni producción.

### Checkpoint — 2026-10-09 — PR #496 / agenda y recordatorio sintéticos

PR #496 quedó `MERGED` en `main @ 8c4c75735fb3cf37e07ae472a33440bcbddd941f`
a las `2026-10-09T02:04:45Z`, con `Tipos y pruebas`, `Vercel` y
`Vercel Preview Comments` en `PASS`. La CI post-merge de `main`, run
`37872843869`, estaba `in_progress` al corte de `02:04:48Z`. El PR fue
documental; no modificó el código de aplicación.

La evidencia de Gate F registra la agenda sintética reprogramada y aprobada
para el 8-oct, 21:00–22:00 Bogotá, y la cancelación/liberación autorizada de la
reserva antigua del 9-oct. La reserva nueva sigue activa por 2 unidades base;
inventario observado: 6 físicas, 2 reservadas, 4 disponibles. El Scheduler
automático despachó el recordatorio `fecha_programada` a las `02:03:07Z` con
HTTP `200`; el outbox quedó `ENVIADO`, intento 1, y el usuario confirmó su
recepción. Esto no prueba sonido ni todos los perfiles/background, expiración,
conversión idempotente ni la matriz completa. Gate F queda `EN CURSO`, no
`PASS`; E2.2 continúa `EN EJECUCIÓN` y no se inicia todavía el tenant real.
Evidencia: [`Gate F parcial`](evidence/G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md).

### Seguimiento — 2026-10-09 — PR #497 / conversión de agenda

PR #497 está abierto sobre `main @ 8c4c75735fb3cf37e07ae472a33440bcbddd941f`;
el check `Vercel Preview Comments` pasó y `Tipos y pruebas`/`Vercel` seguían
corriendo al corte de `02:09Z`. El cambio es documental y no altera el artefacto
de aplicación.

Desde el POS staging, la sesión sintética del vendedor convirtió mediante el
control canónico la agenda de hoy a una solicitud de venta. POS mostró
`PENDIENTE APROBACIÓN`, total resuelto en servidor de `5.000 COP` y el mensaje
de que aún no se creó venta ni se descontó inventario. La lectura Firestore de
staging confirmó la agenda `CONVERTIDA_A_SOLICITUD`, la solicitud
`PENDIENTE_APROBACION`, su reserva aún `ACTIVA` por 2 unidades base y stock
físico/reservado `6/2`. La reserva vence a `2026-10-09T05:00:00Z` (medianoche
Bogotá); no se aprobó ni confirmó la venta en este paso.

Gate F permanece `EN CURSO`: la conversión básica quedó observada, pero el
replay/concurrencia, aprobación y venta canónica, consumo/liberación/expiración
de reserva y matriz funcional completa todavía requieren evidencia. El tenant
real no se inicia.

### Seguimiento — 2026-10-09 — PR #497 / venta agendada integrada

PR #497 quedó `MERGED` en `main` a las `2026-10-09T02:56:17Z`, mediante el
merge commit `36ba330a29e970d93822a2f069203abf1a50c6e6`. Sus checks previos al
merge terminaron `PASS`: `Tipos y pruebas` (run `37875088100`, conclusión
`success`), `Vercel` y `Vercel Preview Comments`. La evidencia asociada registra
la aprobación administrativa y confirmación de la venta agendada por el
usuario: `5.000 COP` por transferencia, agenda `CUMPLIDA`, reserva consumida,
un ingreso de ledger y un movimiento de inventario de `-2` con saldo final 4.
El alcance fue documental; no modificó aplicación ni Functions.

La CI post-merge de `main`, run `37876935719`, terminó `success` a las
`2026-10-09T03:17:20Z`. Gate F permanece `EN CURSO`, no `PASS`: siguen
pendientes el replay/concurrencia
remotos, aislamiento y revocación/restauración restantes, expiración
automática, retry autenticado tras pérdida de respuesta y la matriz integral
de turno, Backoffice y PWA. Gate G/H deben repetirse después del cierre de F;
no se inicia todavía el tenant real ni producción.

### Checkpoint — 2026-10-09 — PR #499 / alerta durable de solicitud pendiente

PR #499 quedó `MERGED` en `main @ 705585c90afe3fe6fca8ce44067b19ff22186158`
a las `2026-10-09T05:12:05Z`. Los checks previos al merge (`Tipos y pruebas`,
`Vercel` y `Vercel Preview Comments`) terminaron `SUCCESS`. La CI post-merge
de `main`, run `37887438897` sobre el mismo SHA, terminó `success` a las
`2026-10-09T05:34:50Z`, incluidas las certificaciones E2.2 Bodega y E4.1/E4.2
en Emulator. No sustituye la validación remota de staging.

El cambio agrega a `saas-bodega` el trigger Firestore
`notificarSolicitudVentaBodegaPendienteV1`, que despacha el outbox durable
inmediatamente y conserva el Scheduler como recuperación. El artefacto pasó
build y 14/14 pruebas locales; esto no acredita el despliegue ni el runtime
staging.

El inventario remoto read-only confirma que el trigger aún no existe en
`micafe-pos-staging`. El preflight del nuevo candidato está registrado en
[`G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR065-2026-10-09.md`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR065-2026-10-09.md)
con el delta IAM previsto y la decisión aceptada en ADR-SAAS-066. En ese
checkpoint Gate C seguía
`BLOCKED / OUT-OF-SCOPE SERVICE IDENTITY BOOTSTRAP`: la inspección de Firebase
CLI 15.32.1 confirmó que incluso `--dry-run` llama a `generateServiceIdentity`
para Pub/Sub y Eventarc en cualquier backend Gen 2. La política remota actual
no contiene `roles/pubsub.serviceAgent` ni `roles/eventarc.serviceAgent`; esos
roles no están incluidos en los tres bindings aprobados en ADR-SAAS-066 y el
efecto IAM exacto de la generación no se puede demostrar sin ejecutar el POST.
Por ello no se ejecutaron dry-run, deploy ni cambios IAM/identidad. Gate D
permanece `NOT EXECUTED`; los anteriores PASS de despliegue no se reutilizan
para este artefacto. El detalle reproducible está en la evidencia de Gate C.

Gate F conserva la evidencia parcial más reciente del flujo agenda→solicitud→
aprobación→venta, conciliado en POS, inventario, ledger, reportes y Backoffice.
Sigue `EN CURSO`: replay/concurrencia y retry autenticado, aislamiento y
revocación/restauración remotos, expiración automática y matriz funcional
integral de PWA/Backoffice/turnos aún requieren pruebas. Gate G/H se repetirán
tras F. No se crea/configura el tenant real y no se toca producción.

### Checkpoint — 2026-10-09 — Gate C final / ADR-SAAS-065/066/067 (supersedido por PR #504)

PR #500 quedó integrado en `main` mediante
`29fdadf0441b660dc4114edf6fd12cadc2365530`; su CI post-merge,
`37892240442`, terminó `success`. PR #501 quedó integrado mediante
`affb024d8621e13c47c022db7f314eb7534e8553`; su CI post-merge,
`37895111671`, terminó `success`. PR #502 aceptó ADR-SAAS-067 y quedó
integrado en `main @ 734dd7dd3aa9f1b2ec89c63b52bc3bf77db9437a`; la CI
post-merge `37897655131` terminó `success` el `2026-10-09T07:31:38Z`.

Gate C queda `PREFLIGHT = PASS` únicamente para el artefacto actual del
codebase `saas-bodega`, en el proyecto `micafe-pos-staging`, según la evidencia
reproducible
[`preflight final ADR-065/066/067`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR067-2026-10-09.md).
El artefacto conserva el código de Functions integrado por PR #499; el build,
las 14 pruebas específicas y el audit de dependencias fueron revalidados sobre
el SHA vivo. La inspección remota confirmó 42 Functions Gen 2 en el proyecto,
16 del codebase Bodega activas en `us-central1`/Node 22 y ausencia del trigger
`notificarSolicitudVentaBodegaPendienteV1`.

La verificación de IAM confirmó solo los dos grants de agentes autorizados por
ADR-SAAS-067, además del binding preexistente de Firebase Admin. Los tres
bindings de ADR-SAAS-066 siguen ausentes y son el único delta IAM esperado que
Firebase CLI aplicaría durante Gate D; la evidencia registra también las dos
operaciones `SetIamPolicy`, el inventario de revisiones de rollback y que no se
observaron cambios de APIs, Functions, Rules, Secrets, Auth, Firestore, fixture,
tenant real o producción. Cualquier identidad, permiso, API o superficie
adicional detiene el deploy.

Gate D sigue `NOT EXECUTED`: requiere integrar esta evidencia y confirmar CI
post-merge; después podrá desplegarse solo `functions:saas-bodega` en staging y
verificarse inmediatamente contra el delta aprobado. Gate F sigue `EN CURSO`,
no `PASS`: la evidencia parcial agenda→solicitud→aprobación→venta no sustituye
la entrega push desde el trigger, retry/replay/concurrencia, retry autenticado
tras pérdida de respuesta, aislamiento y revocación/restauración, expiración y
liberación automática de reservas ni la matriz integral de PWA/Backoffice/
turnos. Gate G/H se repetirán después de F; no se crea/configura el tenant real
ni se toca producción.

### Checkpoint histórico — 2026-10-09 — PR #504 / Gate D y CI post-merge (supersedido por PR #506)

PR #504 quedó integrado en `main` mediante el merge commit
`6a0b60a599194a6ee681cca8ea86403433ef1e39` a las `2026-10-09T08:57:50Z`.
La CI post-merge de `main`, run `37908229168`, terminó `success` sobre ese SHA
a las `2026-10-09T09:18:26Z`. Incluyó los E2E de solicitud/venta canónica y
agenda/reservas/aislamiento Bodega en Emulator, además de E4.1 y la auditoría
E4.2. Estas pruebas automatizadas no sustituyen la validación remota de staging.

Gate D queda `PASS` para el despliegue del trigger/outbox ADR-SAAS-065/066/067
en el único proyecto autorizado `micafe-pos-staging`, según la evidencia
[`deploy de Gate D`](evidence/G-SAAS-02-E2-2-GATE-D-DEPLOY-ADR065-066-067-2026-10-09.md).
La evidencia confirma las 17 Functions activas del codebase `saas-bodega`,
incluido el trigger Firestore; sin cambios a producción, Rules, Secrets,
tenant real ni datos del fixture.

Gate F permanece `EN CURSO`, no `PASS`. Dos observaciones staging posteriores
al deploy confirman despachos trigger/outbox `ENVIADO` para solicitudes
pendientes; la segunda solicitud continúa pendiente, sin venta ni descuento de
inventario. Estos despachos no demuestran recepción visible del evento de
venta en el dispositivo, ni reintentos o replay. La segunda solicitud aparece
en la bandeja después de iniciar sesión, sin validar actualización en tiempo
real. Siguen requiriendo
evidencia remota: esos subcasos de push; replay/concurrencia y retry autenticado
tras pérdida de respuesta; aislamiento completo de tenant y roles,
revocación/restauración de membresía con replay; ciclo de agenda, recordatorios,
expiración/liberación automática e idempotencia de conversión. En staging ya se
creó y aceptó una agenda sintética que retiene 2 unidades base hasta el
`2026-10-11 00:00` (Bogotá); el vendedor tuvo que actualizar manualmente su
vista para ver la reserva. El vencimiento aún no ocurrió. También falta la matriz
integral de PWA, Backoffice, inventario, ledger, reportes y turnos. El resultado
puntual está en la [evidencia staging de Gate F](evidence/G-SAAS-02-E2-2-GATE-F-PUSH-TRIGGER-2026-10-09.md);
la [matriz parcial de Gate F](evidence/G-SAAS-02-E2-2-GATE-F-PARTIAL-VERIFICATION-2026-10-08.md)
conserva los demás casos. Los E2E en Emulator aportan cobertura, pero no cierran
esos escenarios remotos. El siguiente gate continúa siendo F; G debe repetirse
y H emitir una matriz nueva después de F. I permanece pendiente; no se
crea/configura el tenant real ni se toca producción.

### Checkpoint histórico — 2026-10-09 — PR #506 / CI post-merge (supersedido por PR #508)

PR #506 quedó `MERGED` en `main` mediante el merge commit
`dbc12e1ddadc339378aa9f1a0ff129533253e304` a las `2026-10-09T10:46:52Z`.
La CI post-merge de `main`, run `37919696431`, terminó `success` sobre ese SHA
a las `2026-10-09T11:07:32Z`. Pasaron los E2E Bodega de solicitud/venta
canónica y agenda/reservas/aislamiento, además de E4.1 y la auditoría E4.2 en
Emulator; esto no sustituye la matriz remota de staging.

La [evidencia de PR #506](evidence/G-SAAS-02-E2-2-GATE-F-PUSH-TRIGGER-2026-10-09.md)
registra un despacho trigger/outbox de solicitud pendiente y lecturas
read-only de la agenda activa. Al momento de esas lecturas, el recordatorio
`dia_anterior` seguía pendiente para `2026-10-09T13:00:00Z` (08:00 Bogotá), el
recordatorio `fecha_programada` para `2026-10-10T13:00:00Z` y la reserva de 2
unidades base vencía el `2026-10-11T05:00:00Z` (00:00 Bogotá). Esos eventos
automáticos aún requieren observarse en staging; no se adelantó el reloj ni se
forzó el Scheduler.

Gate F permanece `EN CURSO`, no `PASS`. Siguen pendientes los reintentos/replay
y concurrencia, el retry autenticado tras pérdida de respuesta, aislamiento y
revocación/restauración en staging, recordatorios y vencimiento/liberación real
de la reserva, conversión idempotente y la matriz integral PWA/Backoffice,
inventario, ledger, reportes y turnos. El siguiente gate continúa siendo F; no
se inicia G/H ni se crea/configura el tenant real o se toca producción.

### Checkpoint vigente — 2026-10-09 — PR #508 / evidencia Gate F

PR #508 quedó integrado en `main` mediante el merge commit
`def3b0195c33e63bed99ac389a0c8f2fbb64cfe0` a las `2026-10-09T14:00:54Z`.
Sus checks previos al merge (`Tipos y pruebas`, `Vercel` y
`Vercel Preview Comments`) terminaron `PASS`. La CI post-merge de `main`, run
`37941301958`, terminó `success` sobre el merge commit a las
`2026-10-09T14:18:01Z`.

La [evidencia Gate F de PR #508](evidence/G-SAAS-02-E2-2-GATE-F-PUSH-TRIGGER-2026-10-09.md)
añadió el ciclo staging autorizado de revocación/restauración del vendedor
sintético y la restauración de acceso; el replay remoto tras restaurar sigue
pendiente. El Scheduler despachó automáticamente el recordatorio
`dia_anterior` en staging y el outbox quedó `ENVIADO` con un intento y sin
error. La entrega automática de `fecha_programada` y la recepción del aviso ya
están documentadas en el seguimiento previo; estos casos no son el bloqueo
actual y no se esperará otro recordatorio para avanzar. Las suites E2E/Emulator
locales citadas por PR #508 permanecen complementarias, no evidencia remota.

Una nueva inspección autenticada, solo de lectura, en el preview de staging
confirmó al vendedor sintético activo y al administrador tenant autenticado.
El vendedor mostró dos solicitudes `APROBADA` por `$5.000 COP` cada una, con
la acción de confirmación todavía disponible; no se confirmó ninguna venta.
La proyección de catálogo/inventario coincidió en 4 unidades físicas, 2
reservadas y 2 disponibles; la presentación equivale a 2 unidades base y el
POS del vendedor mostró una presentación disponible. La agenda conserva una
reserva activa de 2 unidades hasta el `2026-10-11T05:00:00Z` (00:00 Bogotá).
La navegación del vendedor a `/admin/solicitudes` redirigió a login con
`error=not_admin` y señaló la sesión de caja activa. No se alteraron ventas,
solicitudes, agenda, inventario, ledger, turnos, membresías ni permisos; el
detalle de esta observación queda en la evidencia Gate F enlazada arriba.

Gate F permanece `EN CURSO`, no `PASS`. Continúan pendientes el replay de
membresía y de comandos autenticados, el retry tras pérdida de respuesta, la
matriz remota de aislamiento tenant/roles y concurrencia, la expiración y
liberación automática de la reserva (programada para el 11 de octubre), y la
conciliación integral PWA/Backoffice, inventario, ledger, reportes y turnos.
El siguiente gate continúa siendo F; G/H no se adelantan y no se crea/configura
el tenant real ni se toca producción.

### Checkpoint vigente — 2026-10-09 — PR #510 / conciliación de caja Gate F

PR #510 quedó integrado en `main` mediante el merge commit
`47dc249815825e9050990c8a701db9c70fe03365`. Sus checks previos al merge
(`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`;
la CI post-merge de `main`, run `37953082043`, terminó `success` sobre ese SHA
a las `2026-10-09T15:54:19Z`.

El cambio corrigió la conciliación del reporte de caja: ahora compara el
efectivo contado contra el efectivo esperado canónico del cierre, considera
solo turnos cerrados y presenta el dato como no disponible cuando un cierre
histórico carece de los totales canónicos, en vez de producir sobrantes o
faltantes falsos. La evidencia local incluye `test:reportes` (5/5), TypeScript,
build, ESLint dirigido y `git diff --check`; no se hicieron escrituras remotas
ni cambios de staging como parte de PR #510.

La comprobación visual autenticada del reporte en el preview de PR #510 no se
ha observado todavía: Edge muestra el login en ese dominio, por lo que la
verificación queda pendiente y no se infiere de una sesión en otro preview.
Gate F permanece `EN CURSO`, no `PASS`. Continúan pendientes el replay de
membresía y comandos autenticados, retry tras pérdida de respuesta, aislamiento
tenant/roles y concurrencia en staging, expiración/liberación automática de la
reserva, y la matriz funcional integral PWA/Backoffice de inventario, ledger,
reportes y turnos. Se conserva F como siguiente gate; no se adelantan G/H, no
se crea/configura el tenant real y no se toca producción.

### Checkpoint vigente — 2026-10-09 — PR #512 / nombres de vendedores en reportes

PR #512 quedó integrado en `main` mediante el merge commit
`5ad2670b7305cc2e5f06c02b90dfee550282048d`. Sus checks previos al merge
(`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`; la
CI post-merge de `main`, run `37976849313`, terminó `success` sobre ese mismo
SHA.

La evidencia autenticada de Edge en el Preview confirma que las filas del
reporte semanal ya muestran nombres o referencias abreviadas, nunca UIDs
completos. El tenant sintético no aporta nombres visibles para esos vendedores,
por lo que se observó el fallback esperado. La implementación preserva
snapshots históricos y resuelve perfiles actuales solo mediante la lectura
tenant-aware de ADR-SAAS-037. `test:reportes` pasó 10/10, además de TypeScript,
build, ESLint dirigido y `git diff --check`; no se hicieron mutaciones en
staging como parte del PR.

Este PR cierra solo ese hallazgo de reportes. Gate F permanece `EN CURSO`, no
`PASS`; continúan pendientes el replay de membresía/comandos, retry tras pérdida
de respuesta, aislamiento y concurrencia remotos, expiración/liberación real de
la reserva y conciliación integral PWA/Backoffice de inventario, ledger,
reportes y turnos. No se adelantan G/H, no se configura el tenant real y no se
toca producción.

### Checkpoint histórico — 2026-10-09 — PR #514 y reprogramación de agenda Gate F (supersedido por PR #516)

PR #514 quedó integrado en `main` mediante el merge commit
`4476bd98379fc25580405f8f79df756d54e9cd95` a las `2026-10-09T19:57:41Z`. Sus
checks previos al merge terminaron `PASS`; al registrar este checkpoint, la CI
post-merge de `main`, run `37983763317`, seguía `in_progress`. Este PR actualiza
el checkpoint de reportes y no cambia código de aplicación.

Con autorización explícita del responsable, se sustituyó en el fixture existente
de `micafe-pos-staging` la reserva de dos unidades para el 10 de octubre por la
agenda sintética de hoy, 9 de octubre, de 14:00 a 15:00. La UI de administración
mostró el nuevo hold activo por 2 unidades base, con vencimiento a las
`2026-10-10 00:00` de Bogotá (`2026-10-10T05:00:00Z`); la reserva anterior y la
agenda duplicada sin franja del 10 de octubre quedaron canceladas. Inventario
mostró 4 unidades físicas, 2 reservadas y 2 disponibles; después de las 15:00
la agenda aún aparecía reservada, conforme a la expiración al cierre del día
local. No se creó venta, movimiento de ledger ni cambio de caja. La inspección
adicional y la auditoría de mutaciones están en
[`G-SAAS-02-E2-2-GATE-F-AGENDA-RESCHEDULE-2026-10-09.md`](evidence/G-SAAS-02-E2-2-GATE-F-AGENDA-RESCHEDULE-2026-10-09.md).

La reserva vence al terminar el día local de la fecha programada, según
ADR-SAAS-064; la franja preferida no altera el vencimiento. A las 15:05 del
9-oct faltaban aproximadamente 8 h 55 min. La vista del vendedor además mostró
un aviso genérico de fallo de venta, aún sin diagnóstico; no se reintentó ni se
considera validada la conversión de agenda a venta. Queda pendiente observar
después de medianoche la transición automática y la liberación del hold
(máximo cinco minutos de cadencia); no se forzará el Scheduler ni se manipulará
el reloj. El job permanece `ENABLED` cada cinco minutos y sus cuatro
ejecuciones observadas hasta las `20:08Z` devolvieron HTTP `200`; es señal de
salud previa, no evidencia de expiración.
Gate F permanece `EN CURSO`, no `PASS`. Continúan pendientes replay/retry y
concurrencia autenticados, aislamiento remoto tenant/roles y la conciliación
integral de PWA/Backoffice, inventario, ledger, reportes y turnos. No se
adelantan G/H, no se crea/configura el tenant real y no se toca producción.

### Checkpoint histórico — 2026-10-09 — PR #516 / error genérico de operación Gate F (supersedido por PR #518)

PR #516 quedó integrado en `main` mediante el merge commit
`6fde73154d8aca8ae2cc9ce8e49f8fa29e69c7ff` a las `2026-10-09T20:55:17Z`.
Los checks previos al merge terminaron en verde; la CI post-merge de `main`,
run `37990184510`, terminó `success` a las `2026-10-09T21:15:41Z`.

El cambio limita su alcance al texto fallback de error de operación y una
prueba de regresión: deja de atribuir una falla genérica a una venta cuando la
UI no tiene un diagnóstico específico. No identifica ni corrige la causa del
`internal` observado durante la validación anterior. No hubo nueva reproducción
instrumentada ni una venta/reintento autenticado; el origen del error sigue sin
determinar y no se considera resuelto. La conversión de agenda a venta no se
validó en este checkpoint.

La consulta read-only al job
`firebase-schedule-reconciliarAgendaPedidosBodegaV1-us-central1` confirmó que
sigue `ENABLED`, con frecuencia `every 5 minutes`; su último intento observado
fue `2026-10-09T20:58:03Z`. Esto no demuestra que la reserva activa se haya
liberado. Su expiración está prevista para `2026-10-10T05:00:00Z` (00:00 de
Bogotá), con ventana de observación hasta cinco minutos después; no se forzará
el Scheduler ni se manipulará el reloj.

Gate F permanece `EN CURSO`, no `PASS`. Siguen pendientes la observación real
de expiración/liberación, retry/replay autenticados tras pérdida de respuesta,
concurrencia e aislamiento remotos y la conciliación integral de inventario,
ledger, reportes, turnos, PWA y Backoffice. No se adelantan Gate G/H, no se
configura el tenant real y no se toca producción.

### Checkpoint histórico — 2026-10-09 — PR #518 / conciliación read-only Gate F (supersedido por PR #519)

PR #518 quedó integrado en `main` mediante el merge commit
`4702da432908a6485c00f31d1aec7a69eb084cbd` a las `2026-10-09T23:10:38Z`.
Los tres checks previos al merge (`Tipos y pruebas`, `Vercel` y `Vercel Preview
Comments`) terminaron `PASS`.

La evidencia autenticada y de solo lectura en staging concilia PWA vendedor y
Backoffice: las mismas dos solicitudes aprobadas siguen pendientes de venta;
las vistas muestran 4 unidades físicas, 2 retenidas por agenda y 2 disponibles;
las 12 ventas pagadas suman `$60.000 COP`, con reporte mensual y subtotales por
vendedor coincidentes. El cuadre visible de turnos cerrados no presenta
diferencias. El recorrido Emulator `npm run e2e:bodega-u4-u5` pasó 9/9 y cubre
solicitud, aprobación, venta, retry y aislamiento A/B; no sustituye la prueba
autenticada remota de esas invariantes. La evidencia detallada está en
[`G-SAAS-02-E2-2-GATE-F-READONLY-RECONCILIATION-2026-10-09.md`](evidence/G-SAAS-02-E2-2-GATE-F-READONLY-RECONCILIATION-2026-10-09.md).

La pasada fue read-only: no se confirmó ni canceló una solicitud, no se alteró
inventario/agenda/caja ni se tocaron membresías, Auth, Rules, Functions, IAM,
Secrets, despliegues o producción. Gate F permanece `EN CURSO`, no `PASS`:
faltan observar el vencimiento natural y liberación del hold; validar en staging
retry/replay tras pérdida de respuesta, carrera de stock e aislamiento backend
tenant/roles, incluida revocación/restauración de membresía; y completar la
matriz remota que Emulator no reemplaza. El Scheduler continúa habilitado cada
cinco minutos; el vencimiento esperado es `2026-10-10T05:00:00Z` (medianoche de
Bogotá). No se adelanta el reloj. No se inician G/H ni el tenant real y no se
toca producción.

### Checkpoint histórico — 2026-10-09 — PR #521 / replay remoto (supersedido por #523)

PR #521 quedó integrado en `main` mediante el merge commit
`88ba0e7489d1dffebdb84d79ce0d344b0357f90a` a las `2026-10-10T02:15:55Z`
(`2026-10-09 21:15:55`, Bogotá). Sus checks previos al merge (`Tipos y
pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`. El run
post-merge `38016327706` estaba en ejecución al registrar este checkpoint.

La [evidencia remota de Gate F](evidence/G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md)
acredita que el replay autenticado del mismo comando devuelve la venta
persistida sin duplicar solicitud, venta, movimiento financiero ni inventario,
después de restaurar la membresía sintética. También reconcilia en lecturas
separadas POS vendedor y Backoffice admin, agenda/reserva, inventario, reportes
y turnos. El guard de rol vendedor→admin se observó en UI; no equivale a la
matriz backend tenant/roles A/B. La ejecución no creó una venta ni modificó
stock o la reserva activa.

Gate F permanece `EN CURSO`, no `PASS`. Aún falta el retry remoto del comando
canónico de venta con una pérdida controlada de respuesta después del commit;
el replay autenticado simple no simula esa desconexión. El aislamiento A/B
remoto de lectura de configuración ya tenía evidencia previa, pero falta
completar la matriz de tenant/roles en las operaciones Bodega. También faltan
la competencia simultánea remota de stock y observar el vencimiento natural de
la reserva. La conciliación visual más reciente y el replay idempotente ya
están documentados como escenarios puntuales; no son, por sí solos, la matriz
integral de Gate F. Se puede avanzar en esos escenarios independientes sin
esperar la expiración; no se adelanta el reloj ni se cancela el hold para
acelerar la evidencia. No se inician Gates G/H ni el tenant real y no se toca
producción.

### Checkpoint histórico — 2026-10-10 — PR #523 / expiración natural Gate F (supersedido por #524)

PR #523 quedó integrado en `main` mediante el merge commit
`d1dd726f02d48cca6b1269e5c4a30ba61045b4e6` a las `2026-10-10T05:54:24Z`.
Sus checks previos al merge (`Tipos y pruebas`, `Vercel` y `Vercel Preview
Comments`) terminaron `PASS`. La CI post-merge de `main`, run
[`38029092704`](https://github.com/Glemynart/micafe-pos/actions/runs/38029092704),
para ese SHA terminó `success` a las `2026-10-10T06:09:58Z`; la corrida
`38021649607` citada en una versión previa de la evidencia pertenece a PR #522,
no a este merge.

PR #523 registra el vencimiento natural de la agenda/reserva y la liberación
automática del hold en staging, sin adelantar el reloj ni escribir una venta.
El detalle y la corrección de trazabilidad de CI están en la
[evidencia remota de Gate F](evidence/G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md).
Con ello se cierra el subescenario de expiración natural; el push como aviso
nativo de Windows no es un requisito garantizado por ADR-SAAS-065.

Gate F permanece `EN CURSO`, no `PASS`. Siguen pendientes el retry remoto
autenticado ante pérdida de respuesta después del commit, la matriz backend de
aislamiento tenant/rol en operaciones Bodega y la competencia simultánea remota
de stock. También resta la revalidación funcional integral del flujo en PWA y
Backoffice. La expiración ya no es un bloqueo ni requiere esperar otro ciclo.
No se inicia Gate G/H ni el tenant real y no se toca producción.

### Checkpoint funcional pre-merge — 2026-10-10 — PR #524 / matriz Gate F

La evidencia remota del preview actual cierra la expiración automática, el
retry autenticado después de perder la respuesta, la carrera remota de dos
vendedores y la lectura conciliada de PWA/Backoffice. Las suites de Emulator
`e2e:bodega-u4-u5` (9/9) y `e2e:bodega-agenda` (8/8), junto con
`test:bodega-ui` (12/12), cubren aislamiento A/B, autorización por rol,
payloads manipulados, permisos, revocación/replay y concurrencia sobre el código
integrado; funciones terminó con 417 PASS, 5 SKIP esperados y 0 fallos. La
matriz combinada se registra como `FUNCTIONAL = PASS`; push nativo/sonido no es
una garantía de ADR-SAAS-065 y las mejoras de tiempo real y efectivo sin turno
se mantienen fuera de este gate por priorización expresa.

El resultado funcional y las validaciones se documentaron en PR #524; al corte
de este checkpoint, la integración todavía estaba pendiente. Gate G podía
repetirse una vez integrada la evidencia. Gate H e I/J/K/L permanecían
pendientes; no se creaba tenant real ni se modificaba producción.

### Checkpoint histórico — 2026-10-10 — PR #524 integrado / Gate F cerrado (supersedido por #527)

PR #524 quedó `MERGED` en `main` mediante `f43616e03f4244e86cfb817e1ce552116030e469`
el `2026-10-10T08:24:27Z`. Sus checks requeridos de tipos/pruebas, Vercel y
Preview Comments terminaron `SUCCESS`. La CI post-merge de `main`, run
[`38037766343`](https://github.com/Glemynart/micafe-pos/actions/runs/38037766343),
seguía `in_progress` al `2026-10-10T08:29Z`; se continúa Gate G sin esperar ese
run, pero la CI de `main` debe quedar verde antes de declarar el Goal completo.

Gate F queda oficialmente `CERRADO` con la matriz `FUNCTIONAL = PASS` integrada
en `main`; la evidencia funcional y sus límites por entorno están en
[`G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md`](evidence/G-SAAS-02-E2-2-GATE-F-REMOTE-REPLAY-ROLE-RECONCILIATION-2026-10-10.md).
Gate G está `EN CURSO`: debe terminarse el rehearsal vigente y conciliarse el
cierre del turno sintético antes de registrar `PASS`. Gate H queda pendiente y
solo se emite después de G; Gate I/J/K/L siguen pendientes. No se crea ni
configura el tenant real y no se modifica producción.

### Checkpoint vigente — 2026-10-10 — PR #528 integrado / Gate H certificado

PR #528 quedó `MERGED` en `main` mediante el merge commit
`4ac00d7c012fe6a8d5ba439b993dc9e02ae1247d` a las `2026-10-10T14:36:12Z`.
Sus checks requeridos (tipos/pruebas, Vercel y Preview Comments) terminaron
`SUCCESS`. La CI post-merge de `main`, run
[`38060265375`](https://github.com/Glemynart/micafe-pos/actions/runs/38060265375),
terminó `success` sobre ese mismo SHA.

Gate G queda `CERRADO / PASS`: el rehearsal de dos ventas sintéticas en efectivo
quedó conciliado contra solicitudes, movimientos de inventario, ledger, turno,
arqueo y auditoría en
[`G-SAAS-02-E2-2-GATE-G-REHEARSAL-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-G-REHEARSAL-2026-10-05.md).
Gate H queda `CERTIFIED` para el alcance reusable de E2.2 demostrado en el
fixture; la matriz vigente es
[`G-SAAS-02-E2-2-GATE-H-CERTIFICATION-2026-10-10.md`](evidence/G-SAAS-02-E2-2-GATE-H-CERTIFICATION-2026-10-10.md).
La certificación no declara E2.2 completo ni sustituye los requisitos de Gate I.

El preflight de Gate I fue reconciliado con los datos suministrados después del
corte del 2026-10-05 en
[`G-SAAS-02-E2-2-GATE-I-PREFLIGHT-RECONCILIATION-2026-10-10.md`](evidence/G-SAAS-02-E2-2-GATE-I-PREFLIGHT-RECONCILIATION-2026-10-10.md).
La oferta interna tenant-specific por `1.600.000 COP` al año, el `empresaId`
propuesto, la vertical `BODEGA_MVP1`, Diana como administradora inicial y la
fuente de catálogo de 110 referencias quedan registrados con sus límites. No
se demuestra aceptación de la cliente ni se han validado precios especiales,
usuarios reales o conteos físicos de inventario.

Gate I continúa `BLOCKED` para Bootstrap/Activation, datos reales y producción.
La venta en efectivo sin turno solicitada por el responsable se documenta en
[`ADR-SAAS-068`](../../ADR-SAAS-068-bodega-efectivo-sin-turno.md) en estado
`PROPUESTO`; recomienda permitir el cobro por venta con recibido/cambio
server-authoritative y sin fingir que participa en el cierre de un turno. La
propuesta no está aceptada ni implementada; requiere decisión explícita antes
del PR técnico. También se debe precisar la actualización sin refresco manual
de solicitudes e inventario, mantener la revalidación transaccional
server-authoritative y recibir aceptación comercial, usuarios, precios
especiales, inventario contado y autorización del entorno. No se
creó/configuró tenant real ni se modificó producción.

### Checkpoint de Gate I — 2026-10-10 — ADRs propuestos de caja y sincronización

PR #529 quedó `MERGED` en `main @ 907b50f08165bfc613f64b813c2f7804350e4030`;
sus checks requeridos terminaron `SUCCESS` y la CI post-merge de `main`, run
[`38063732621`](https://github.com/Glemynart/micafe-pos/actions/runs/38063732621),
terminó `success`. PR #530 quedó `MERGED` en `main @
5b577e8f5e3b42602670769fb94a56146c2512f8`; sus checks y la CI post-merge de
`main`, run
[`38067151556`](https://github.com/Glemynart/micafe-pos/actions/runs/38067151556),
terminaron `success` el 2026-10-10. ADR-SAAS-068 sigue `PROPUESTO`; su
aprobación explícita es requisito antes de cambiar el contrato de efectivo.

El análisis Pre-I confirmó que el polling actual y la cola administrativa
manual no cumplen la expectativa de cambio visible sin refresco; las Rules
siguen impidiendo lecturas directas no sanitizadas al vendedor.
[`ADR-SAAS-069`](../../ADR-SAAS-069-bodega-sincronizacion-viva.md) queda
propuesto para que señales tenant-aware no sensibles invaliden las vistas y
obliguen a reconsultar las callables existentes; el stock y las solicitudes
siguen siendo autoridad server-side. No hay implementación en esta propuesta.

Gate I permanece `BLOCKED`: faltan decisión explícita sobre ADR-SAAS-068,
aprobación/latencia de ADR-SAAS-069, aceptación de la oferta por la cliente,
usuarios reales, precio especial por producto o regla aprobada, conteo físico,
datos de contacto y autorización del entorno para almacenar datos reales. No
se ejecutó Bootstrap/Activation ni se creó tenant real.

### Checkpoint de Gate I — 2026-10-10 — PR #531 integrado

PR #531 (`docs: propose live Bodega synchronization ADR`) quedó `MERGED` en
`main @ 27fdc3b27ef29890be77036e7a43a284e5d77766`. El cambio mantiene
ADR-SAAS-069 en estado `PROPUESTO`; no añade implementación, despliegue ni una
nueva autoridad de lectura/escritura para el catálogo, las solicitudes o el
stock.

La CI post-merge de `main`, run
[`38070380727`](https://github.com/Glemynart/micafe-pos/actions/runs/38070380727),
sigue `in_progress` al `2026-10-10T17:23:21Z`, en el E2E de solicitud,
aprobación y venta canónica de Bodega. Los pasos completados hasta ese corte no
reportaban fallos; esto no equivale a CI `PASS`.

Actualización: el mismo run terminó `success` a las `2026-10-10T17:29:49Z`
sobre el mismo SHA. Completó E2E Bodega U4-U5, agenda/reservas/aislamiento,
E2E B2, dry-run/backfill/cierre B3 en Emulator y certificación integral E4.1,
además del resto de los checks del workflow. Esta CI confirma el commit
integrado, pero no sustituye la aceptación de ADR-SAAS-069 ni desbloquea Gate I.

Gate I continúa `BLOCKED` para Bootstrap/Activation y cualquier escritura de
datos reales. La integración de #531 no acepta ADR-SAAS-069 ni resuelve los
pendientes comerciales, operativos y de autorización ya enumerados arriba. No
se creó/configuró el tenant real ni se modificaron staging o producción.

En GETs Firestore de solo lectura sobre `micafe-pos-staging` a las
`2026-10-10T17:27:41Z`, estos documentos exactos respondieron `NOT_FOUND`:

| Documento consultado | Resultado |
|---|---|
| `empresas/distribuidora-las-jimenez` | `NOT_FOUND` |
| `suscripciones/distribuidora-las-jimenez` | `NOT_FOUND` |
| `configuraciones/distribuidora-las-jimenez` | `NOT_FOUND` |
| `ofertas_comerciales_tenant/distribuidora-las-jimenez` | `NOT_FOUND` |
| `cuentas_bancarias/r1a-WyJkaXN0cmlidWlkb3JhLWxhcy1qaW1lbmV6IiwiY3VlbnRhOmNhamEtcHJpbmNpcGFsIl0` | `NOT_FOUND` |
| `cuentas_bancarias/r1a-WyJkaXN0cmlidWlkb3JhLWxhcy1qaW1lbmV6IiwiY3VlbnRhOmNhamEtZnVlcnRlIl0` | `NOT_FOUND` |

No hubo escrituras. El resultado solo confirma que esos anclajes exactos no
existen; no sustituye la validación canónica de unicidad/Bootstrap ni autoriza
el alta.

### Checkpoint de Gate I — 2026-10-10 — PR #532 integrado / política de precio propuesta

PR #532 quedó `MERGED` en `main @ 5b3e3a16d52310d05277454c7e64bfe7250c08f8`.
La CI post-merge de `main`, run
[`38073525609`](https://github.com/Glemynart/micafe-pos/actions/runs/38073525609),
terminó `success` sobre ese SHA a las `2026-10-10T18:11:53Z`. El PR registró
la conclusión de la CI de #531 y el preflight de solo lectura; no modificó
código, staging ni producción.

Se incorpora `ADR-SAAS-070` en estado `PROPUESTO` para distinguir el precio
anual de la suscripción, cubierto por ADR-SAAS-061, del posible precio de
producto por cliente comprador. No se acepta un nuevo modelo, no se inventan
importes ni reglas, y no se autoriza importar el borrador de 110 referencias.

Gate I sigue `BLOCKED` para Bootstrap/Activation y datos reales. Además de la
decisión de alcance/precio de ADR-SAAS-070, continúan pendientes la aceptación
contractual del cliente, los datos legales/contacto verificado, usuarios y
permisos reales, el conteo físico/costos aprobados y la autorización del entorno
para almacenar sus datos. No se creó/configuró tenant real ni se modificaron
staging o producción.

### Checkpoint de Gate I — 2026-10-10 — PR #534 integrado / copia de credenciales

PR #534 quedó `MERGED` en `main @
355d306886db6fa862c319eff550bca93adc0f13` a las `2026-10-10T19:15:11Z`.
Los checks previos al merge (`Tipos y pruebas`, Vercel y Vercel Preview
Comments) terminaron `PASS`; `Tipos y pruebas` completó 105/105 pasos en el run
[`38077690176`](https://github.com/Glemynart/micafe-pos/actions/runs/38077690176).
La CI post-merge de `main`, run
[`38079059473`](https://github.com/Glemynart/micafe-pos/actions/runs/38079059473),
terminó `success` sobre el mismo SHA a las `2026-10-10T19:34:50Z`, también con
105/105 pasos y sin fallos.

El cambio corrige la copia de credenciales de operador: espera la respuesta de
Clipboard API, intenta un campo temporal de respaldo y solo anuncia éxito si
el navegador confirma la copia; si ambos métodos fallan, ofrece recuperación
manual. La evidencia TDD está en
[`G-SAAS-02-E2-2-GATE-I-CREDENTIAL-COPY-2026-10-10.md`](evidence/G-SAAS-02-E2-2-GATE-I-CREDENTIAL-COPY-2026-10-10.md).
No se modificaron Auth, Firestore, Rules, fixtures, staging ni producción.

Al corte de la integración de #534, Gate I seguía `BLOCKED` para
Bootstrap/Activation del tenant real: no había evidencia de aceptación
contractual final, datos legales y contacto verificados, usuarios/permisos
reales, matriz aprobada de precios especiales, conteo físico y costos aprobados,
ni autorización del entorno para almacenar los datos del cliente. En ese corte
ADR-SAAS-068, ADR-SAAS-069 y ADR-SAAS-070 permanecían `PROPUESTO`; las decisiones
posteriores se registran en el checkpoint siguiente. No se creó ni configuró el
tenant real.

### Decisiones aceptadas — 2026-10-10 — ADR-SAAS-068, ADR-SAAS-069 y ADR-SAAS-070

El responsable aprobó la Opción 2 de ADR-SAAS-068 y su límite de control de
caja: el efectivo puede confirmarse sin abrir turno, con monto recibido y
cambio derivados/validados por el servidor; una venta sin turno no participa en
el arqueo/cierre de turno y administración la revisa por venta y fecha. La
aprobación desbloquea la implementación en una PR de E2.2, no altera el flujo
actual ni autoriza despliegues o escrituras remotas. La implementación y su
certificación son requisito antes de Gate I; se conserva el orden inmediato de
Gate C/D y revalidación F/G/H que figura en el checkpoint vigente.

El responsable seleccionó la Opción 3 de ADR-SAAS-069: señales de invalidación
tenant-aware no sensibles y relectura por las callables existentes. El objetivo
observable es convergencia automática tras el commit sin pulsar “Actualizar”; no
se establece un SLA numérico ni se concede lectura directa de datos de negocio
a vendedores. La latencia real se medirá y documentará en staging.

El responsable seleccionó la Opción 1 de ADR-SAAS-070 y aclaró que `1.600.000
COP` es solo la oferta anual del software bajo ADR-SAAS-061. El POS conserva un
precio único por presentación para compradores del tenant. El borrador de 110
referencias aún requiere validación de Diana y no queda autorizado para
importación.

Gate I continúa `BLOCKED` para tenant real y datos reales. Además de integrar e
implementar la decisión aceptada de sincronización y revalidar la certificación
afectada, faltan la aceptación contractual de Diana, datos legales/contacto
verificados, catálogo aprobado, conteo físico/costos y el entorno expresamente
autorizado. Diana creará los usuarios reales y asignará sus roles después del
alta; no hace falta una lista previa de vendedores. No se creó/configuró un
tenant real ni se modificaron staging o producción.

El responsable también pidió que a Diana se le soliciten los datos
legales/comerciales en su primer inicio de sesión, sin activar facturación
electrónica. El flujo actual solo ofrece una acción administrativa opcional y
no satisface este requisito. El prompt de primer inicio queda pendiente para
Gate I/J y debe implementarse y validarse antes de aceptar el uso real; los
campos mínimos y la posibilidad de diferirlos deben definirse antes de codificar.

### Decisión aceptada — 2026-10-11 — ADR-SAAS-071 / compra Bodega aislada

El responsable aprobó la Opción 1 de ADR-SAAS-071: crear
`registrarCompraBodegaV1` en `saas-bodega-operations`, reutilizando el núcleo
transaccional y sin cambiar `saas-auth`. Esta decisión supersede solo la lista
de seis callables de ADR-SAAS-054 para añadir la séptima; conserva el resto de
sus límites. Autoriza preparar una PR de implementación, no desplegar ni
escribir datos.

El checkpoint documental quedó integrado por PR #538 en `main @
824b1aea474c9b70be632965f76702c2ea0af390` el 2026-10-11. Sus checks de PR
pasaron; la CI post-merge run `38119763023` terminó `success` sobre ese SHA.
El PR no desplegó ni escribió datos. La implementación de compra Bodega quedó
integrada por PR #539 en `main @
504342634e25a6929f12fc2ab1669f350e54b644` el 2026-10-11. Sus checks de PR
pasaron en el run `38124550538`, incluidos los E2E de compra y agenda Bodega.
La CI post-merge de `main`, run `38125879717`, terminó `success`. El preflight
read-only de Gate C contra el código de #539 concluyó `PREFLIGHT = PASS` para
un deploy futuro limitado a `saas-bodega-operations`; el delta exacto, los
artefactos, las revisiones de rollback y los límites están en
[`G-SAAS-02-E2-2-GATE-C-PREFLIGHT-PURCHASES-2026-10-11.md`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-PURCHASES-2026-10-11.md).
El checkpoint #542 actualizó únicamente este Goal, sin cambiar el artefacto de
Functions. No hubo deploy ni escrituras remotas. Gate D permanece
`NOT EXECUTED` hasta una autorización operativa específica para staging; Gate
I continúa bloqueado para toda escritura real.

### Decisión aceptada — 2026-10-11 — ADR-SAAS-072 / corte seguro de compras Bodega

El responsable aceptó la Opción 2 de ADR-SAAS-072: denegar create/delete
directos de cliente en `/compras` solo para `BODEGA_MVP1`, preservar el
comportamiento de los otros verticales y aplicar el corte por proyecto solo
después de verificar que el cliente Bodega usa la callable compatible y que
`registrarCompraOperativaV1` no es invocable desde ese tenant. Si la callable
legacy Admin SDK está expuesta a Bodega, ese proyecto no pasa el preflight y el
corte se detiene hasta una nueva decisión arquitectónica. Rules no bloquean
callables Admin SDK. La aceptación fija el diseño; la implementación requiere
una PR separada y no autoriza cambios/despliegues de Rules, Functions, IAM,
Secrets ni escrituras de datos.

El ADR y la sincronización documental quedaron integrados por PR #540 en
`main @ 382c5821157abda4bc292457386dbcefa7732fc9` el 2026-10-11. La CI del PR
pasó en el run `38120294406` (intento 2); la CI post-merge de `main`, run
`38122798628`, terminó `success`. PR #541 reconcilió el Goal en `main @
2e93a9dad1f9e243dc6a939df91e6691da40a2ca`; su CI post-merge, run
`38124338844`, también terminó `success`. Gate C read-only contra el SHA
integrado de #539 quedó `PASS` según la evidencia reconciliada arriba. Gate D
sigue sin ejecutar: requiere autorización operativa específica para el deploy
aislado de Functions en staging. Después se revalidarán F/G/H según la evidencia
y dependencias. El corte de Rules de ADR-SAAS-072 requiere PR, pruebas y
preflight específico por proyecto después de verificar compatibilidad;
permanece separado y no se ejecutó. No hubo deploy ni escrituras.

**Reconciliación posterior — PR #544 / ADR-SAAS-072:** la implementación del
corte de escrituras directas quedó integrada en `main @
f3cee833d15603f8eb5cdf764d0e5b8c23d05b92`. La suite local de Rules pasó
42/42; typecheck, ESLint y `git diff --check` también pasaron. La CI post-merge
[`38134082693`](https://github.com/Glemynart/micafe-pos/actions/runs/38134082693)
terminó `success` sobre ese SHA a las `2026-10-11T11:25:48Z`. La auditoría fue
`APROBADO PARA MERGE`. No se desplegaron Rules ni Functions y no hubo escrituras
de datos.
El inventario read-only de `micafe-pos-staging` volvió a mostrar 43 Functions,
seis de `saas-bodega-operations`, sin `registrarCompraBodegaV1` ni
`registrarCompraOperativaV1`; el paquete de Functions y `firebase.json` no
cambiaron desde el candidato de PR #539. La consulta read-only del ruleset
activo devolvió HTTP 403, por lo que el preflight de Rules no puede certificar
aún el estado desplegado; no se habilitaron APIs ni cambiaron permisos. Gate D
sigue sin ejecutar: el deploy de Functions requiere autorización operativa
específica y el corte de Rules requiere completar su preflight exacto y contar
con autorización separada.

**Reconciliación posterior — Gate C Rules / ADR-SAAS-072:** la respuesta HTTP
403 anterior se debía a que la consulta local no enviaba el proyecto de cuota;
un GET posterior con `x-goog-user-project: micafe-pos-staging` permitió leer el
release sin habilitar APIs ni cambiar IAM. El ruleset activo es
`30df41d0-bd59-4c91-80ea-65576afd436b`, actualizado el
`2026-10-02T06:06:09.78389Z`; su contenido coincide con las Rules anteriores a
PR #537. Contra `main @ eb44c0593a22e5fbc9397424ad3d8c014b9523a1`, el delta
revisado se limita a ADR-SAAS-069 (#537) y ADR-SAAS-072 (#544), 36 líneas
añadidas y 2 retiradas. La UI de compras enruta Bodega a
`registrarCompraBodegaV1`; la callable legacy no aparece en el snapshot remoto.
El preflight del candidato Rules queda `PASS`, pero Gate D Rules no se ejecutó:
la callable Bodega tampoco está desplegada, no se verificó la versión servida
del cliente staging y el deploy requiere autorización operativa específica.
La evidencia reproducible está en
[`G-SAAS-02-E2-2-GATE-C-RULES-PREFLIGHT-ADR072-2026-10-11.md`](evidence/G-SAAS-02-E2-2-GATE-C-RULES-PREFLIGHT-ADR072-2026-10-11.md).

### Reconciliación Gate I — 2026-10-11

El responsable confirma que producción será el destino para datos reales;
todavía falta preflight read-only del proyecto exacto y validar recuperación.
Diana acepta, según reporte del responsable, la oferta anual de 1.600.000 COP,
pago manual y Trial de 30 días, con inicio previsto para el 2026-10-13.
Diana también aprobó los 110 productos, empaques y precios impresos como
precios de venta, con stock inicial cero. Esas aprobaciones no significan que
oferta/Trial, tenant o catálogo estén creados o persistidos. Gate I continúa
`BLOCKED` para Bootstrap/Activation y escrituras reales hasta cumplir la
secuencia de gates, obtener los datos legales/comerciales mediante el onboarding
pendiente, completar el preflight y cargar el catálogo solo tras su autorización.
Diana creará los usuarios y asignará roles después del alta; el inventario
físico y los costos se incorporarán posteriormente con datos reales.

### Reconciliación operativa — 2026-10-11 — Gate D Functions de compras Bodega

Tras el `PREFLIGHT = PASS` de Gate C, se ejecutó en `micafe-pos-staging`,
`us-central1`, el deploy autorizado y limitado al codebase
`saas-bodega-operations`: seis Functions actualizadas y una creada
(`registrarCompraBodegaV1`), sin eliminaciones. Cloud Build
`854a2ac1-fb3b-4038-b1c1-54f85df835de` terminó `SUCCESS`; las siete Functions
están `Ready`, Node.js 22, cero Secrets y con 100 % del tráfico en sus nuevas
revisiones. La sonda no autenticada recibió `401 UNAUTHENTICATED`; no se creó
compra ni se escribieron datos. La evidencia está en
[`Gate D — deploy de compras Bodega`](evidence/G-SAAS-02-E2-2-GATE-D-PURCHASES-STAGING-DEPLOY-2026-10-11.md).

**Gate D Functions de compras: `PASS`; Gate D completo: `EN CURSO`.** La
autorización de este deploy excluyó Rules. Por tanto, no se desplegó el corte
ADR-SAAS-072; el cliente Bodega servido en staging y el comportamiento después
del corte aún deben verificarse antes de declarar Gate D cerrado. Tampoco se
cambiaron IAM de proyecto, Secrets, Auth, Firestore, fixture, tenant real ni
producción. Se observó además un binding IAM adicional preexistente, fuera de
los cinco bindings descritos en ADR-SAAS-067; permanece intacto y requiere
reconciliación antes de cualquier cambio IAM futuro.

El fixture retenido de Gate E no se modificó. Gate F continúa `EN CURSO` y
debe revalidarse después de cerrar Gate D; Gate G y H se repetirán conforme a
la secuencia vigente. Gate I permanece `BLOCKED` para Bootstrap/Activation y
datos reales. La CI post-merge de PR #547 (`38144529463`) terminó `success`,
pero sus pruebas E2E de solicitud, aprobación y venta corrieron en Emulator y
no sustituyen la validación autenticada de compras Bodega en staging.

### Hallazgo de runtime — 2026-10-11 — índices de compras en staging

La sesión admin autenticada en el preview asociado al HEAD de PR #548 cargó el
panel Bodega. La ruta `/admin/compras` quedó en su indicador de carga; los logs
del navegador registraron `failed-precondition` por índices compuestos
ausentes en `compras` y `cuentas_bancarias`. El código del commit del preview
ruta BODEGA_MVP1 por `registrarCompraBodegaV1`, pero no fue posible completar
una compra autenticada ni verificar el efecto de Rules desde esa pantalla.

Una lectura read-only de `micafe-pos-staging` encontró 7 índices `READY` de 50
declarados en `firestore.indexes.json`; 43 están ausentes y no hay índices
remotos fuera del manifiesto. Cuatro ausencias corresponden a las consultas de
compras/cuentas bancarias del flujo administrativo. No se desplegaron índices
ni Rules en ese checkpoint y no se escribieron datos. La evidencia y los cuatro
campos exactos están en [`Gate D — preflight de índices Bodega`](evidence/G-SAAS-02-E2-2-GATE-D-INDEX-PREFLIGHT-2026-10-11.md).

El preflight fue add-only y limitado a esos cuatro índices. La aprobación
condicional anterior de `firestore:rules` no incluía índices; tras el preflight
exacto, se ejecutó únicamente el delta de cuatro bajo la autorización operativa
general de E2.2. No se desplegó el manifiesto completo ni los otros 39 índices
faltantes.

### Gate D — deploy Rules Bodega en staging — 2026-10-11

Tras confirmar el código del preview y repetir el preflight de Rules, se ejecutó
el deploy condicional autorizado, limitado a `firestore:rules` en
`micafe-pos-staging`. La lectura GET posterior confirma el ruleset
`72d0ba53-83a4-443d-80c4-6db682a96553`, actualizado a las
`2026-10-11T14:56:13.380503Z`, cuyo SHA-256 normalizado es
`69560ea6998352400eca77ce5dfb851864e196053b634f77e4bacd8674769fbb`, idéntico
al candidato. `npm run test:rules` terminó `PASS` (42/42). El inventario remoto
de índices permaneció en 7 `READY`; no se desplegaron índices ni se escribieron
documentos.

**Gate D Rules: `PASS`; Gate D completo: `EN CURSO`.** La ruta autenticada de
Compras sigue bloqueada por los índices ausentes y aún no se ejecutó una compra
autenticada en staging. Gate F no se certifica por este deploy. No hubo cambios
en Functions, IAM, Secrets, Auth, fixture, tenant real ni producción.

### Revalidación de Compras y CI post-merge — 2026-10-11

PR #548 quedó integrado en `main` mediante el merge commit
`fe5abdbfb87b6c3782ef8e34432d1fc4b9226000` (`2026-10-11T14:48:18Z`). Su CI
post-merge, run
[`38148667987`](https://github.com/Glemynart/micafe-pos/actions/runs/38148667987),
terminó `success` sobre ese SHA.

En Edge se confirmó la sesión `Administrador Bodega Demo` en el preview #548.
Al abrir `/admin/compras`, cargaron el shell y la navegación autenticada, pero
el área principal quedó en blanco. No se inició ni registró una compra. En ese
checkpoint previo al deploy de índices, `micafe-pos-staging` tenía 7 índices
compuestos `READY`; la lectura no creó índices ni escribió documentos.

### Gate D — índices Bodega en staging — 2026-10-11

Tras el preflight exacto, se crearon únicamente los cuatro índices de compras y
cuentas bancarias definidos en el manifiesto. La verificación remota confirmó
los cuatro `READY`; el total pasó de 7 a 11 índices, todos `READY`, con cero
recursos remotos fuera del manifiesto. Quedan 39 definiciones del manifiesto sin
crear, fuera del delta de Gate D para la pantalla de Compras.

La evidencia con nombres de recursos y alcance está en
[`Gate D — deploy de índices de compras Bodega`](evidence/G-SAAS-02-E2-2-GATE-D-INDEX-DEPLOY-2026-10-11.md).
La recarga posterior en Edge encontró la sesión expirada y volvió al login;
por tanto, la verificación visual autenticada después de que los índices
quedaron `READY` sigue pendiente. No se registró compra ni se escribieron
documentos.

**Gate D índices: `PASS`; Gate D completo: `EN CURSO`.** La pantalla
`/admin/compras` debe revalidarse con una sesión admin activa antes de cerrar el
gate. No se cambió Rules, Functions, IAM, Secrets, Auth, fixture, tenant real ni
producción.

PR #549 integró esta evidencia en `main @
0c32db153d1b8f62b8b492f8d3ad7805f18f193b` (`2026-10-11T15:52:12Z`). Sus
checks requeridos terminaron `success`, incluido CI run
[`38151456016`](https://github.com/Glemynart/micafe-pos/actions/runs/38151456016),
y la CI post-merge de `main`, run
[`38153085966`](https://github.com/Glemynart/micafe-pos/actions/runs/38153085966),
terminó `success` sobre el merge SHA. En ese checkpoint aún faltaba evidencia
visual autenticada de que `/admin/compras` cargara después del despliegue de los
índices; no se había registrado una compra ni escrito documentos.

### Revalidación autenticada de Compras tras índices — 2026-10-11

La sesión sintética `Administrador Bodega Demo` quedó autenticada en Edge y
abrió `/admin/compras` en el preview #548 después de que los cuatro índices
quedaron `READY`. La pantalla renderizó `Compras de Productos`, gasto del
periodo `$0`, `0` compras y el estado vacío `No hay compras registradas`; no
quedó en login/carga ni presentó el error `failed-precondition` que bloqueaba la
consulta. El árbol de accesibilidad de la pestaña confirmó esos mismos
elementos. No se abrió ni confirmó una compra y esta revisión no escribió
documentos. Evidencia: [`Gate D — revalidación autenticada de Compras`](evidence/G-SAAS-02-E2-2-GATE-D-PURCHASES-UI-2026-10-11.md).

La captura muestra además una anomalía de disposición en escritorio: el título
se parte en varias líneas, los controles exceden el ancho de su tarjeta y las
etiquetas de métricas se ajustan de forma estrecha. La ruta y consulta siguen
siendo accesibles; la usabilidad del módulo debe verificarse dentro de Gate F y
corregirse si los controles resultan recortados o difíciles de operar.

**Gate D operativo: `PASS`** para Functions, Rules, índices y render autenticado
posterior al despliegue. La siguiente etapa es revalidar Gate F, en particular
la ruta canónica de compra y sus efectos antes de repetir Gate G y emitir Gate H.
La reconciliación documental queda sujeta a CI y merge protegido del PR #550;
no hubo compras, otras escrituras ni cambios de fixture, tenant real o
producción.

### Revalidación de compra Bodega en staging — 2026-10-11

PR #551 quedó integrado en `main` mediante el merge commit
`89a2ab71486860d353ebf164cc7129a48747be5e`. Sus checks previos al merge,
incluidos `Tipos y pruebas`, Vercel y Vercel Preview Comments, terminaron
`PASS`; la CI post-merge de `main`, run
[`38161620488`](https://github.com/Glemynart/micafe-pos/actions/runs/38161620488),
terminó `success` sobre el merge SHA.

En el preview de PR #551, la sesión autenticada `Administrador Bodega Demo`
registró una compra sintética autorizada de una unidad del producto fixture por
`$1.000 COP`, sin seleccionar cuenta de pago. El historial y detalle de
`/admin/compras` coincidieron con el borrador. Lecturas Firestore filtradas por
la compra confirmaron un recibo `CONFIRMADO` de
`registrarCompraBodegaV1`, una auditoría `CONFIRMADO`, un movimiento canónico de
ledger tipo `compra` por `+1` unidad, `movimientoFinancieroId: null` y ningún
documento de transacción financiera para esa compra. `/admin/inventario` mostró
3 unidades físicas, 0 reservadas y 3 disponibles.

La [evidencia de conciliación de compra Gate F](evidence/G-SAAS-02-E2-2-GATE-F-PURCHASE-RECONCILIATION-2026-10-11.md)
registra entorno, valores y límites. No se simula una pérdida remota de
respuesta ni se afirma replay post-commit; PR #551 aporta la cobertura
automatizada del `commandId` estable para el mismo borrador.

**Revalidación de Gate F para compras: `PASS`.** Se conserva el resultado de la
matriz Gate F integrada por PR #524; el paso siguiente es repetir Gate G y,
después de su conciliación, emitir Gate H actualizado. No se toca el tenant real
ni producción.

### Checkpoint previo — 2026-10-11 — PR #554/#555 / ADR-SAAS-068 y Gate C

PR #554 quedó `MERGED` en `main @ aa9edd011c506402166012145b9e4c14ce159144`
el `2026-10-11T20:37:29Z`. Los checks previos al merge (`Tipos y pruebas`,
Vercel y Vercel Preview Comments) terminaron `PASS`; la CI post-merge de `main`,
run [`38172994028`](https://github.com/Glemynart/micafe-pos/actions/runs/38172994028),
terminó `success` el `2026-10-11T21:19:26Z` tras reejecutar el E2E canónico de
Bodega, cuyo primer intento agotó el timeout de 60 s. La reejecución completó
ese E2E y las demás suites.

PR #555 reconcilió el evento de #554 en el Goal y quedó `MERGED` en
`main @ 64f6d936f32b79335959d006841359a120fbeb07` a las
`2026-10-11T21:20:59Z`. Su CI post-merge de `main`, run
[`38175997112`](https://github.com/Glemynart/micafe-pos/actions/runs/38175997112),
seguía `in_progress` al corte de esta reconciliación; no se afirma resultado
final.

La implementación de ADR-SAAS-068 Opción 2 permite confirmar efectivo sin
turno obligatorio, valida el recibido contra el total canónico y deriva el
cambio en servidor. Si existe un turno propio válido, lo conserva; si no existe
bloqueo activo, la venta y el movimiento de ledger quedan sin turno. El ledger
registra únicamente el total. Las pruebas cubren vendedor/admin, pago, cambio,
saldo, stock, idempotencia/replay, rechazo de bloqueos inconsistentes e
historiales. La auditoría del PR quedó `APROBADO PARA MERGE`.

PR #554 no desplegó Functions ni la aplicación y no escribió datos en staging o
producción. El preflight read-only de Gate C para el `saas-bodega` de
`main @ 64f6d93` concluyó `PREFLIGHT = PASS` para exactamente 17 actualizaciones,
0 creaciones y 0 eliminaciones, sin cambios IAM, Secrets o Rules. La evidencia
está en
[`Gate C — preflight ADR-SAAS-068`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-ADR068-2026-10-11.md).
Gate D no se ejecutó. Después del Gate D debe revalidarse Gate G con efectivo
sin turno y actualizar Gate H; la evidencia de #553 precede a #554 y solo cubre
transferencia. Gate I permanece `BLOCKED` para Bootstrap/Activation y datos
reales; E2.2 continúa `EN EJECUCIÓN`. No se crea tenant real ni se toca
producción.

### Checkpoint vigente — 2026-10-11 — Gate D Functions ADR-SAAS-068

PR #556 integró la evidencia de Gate C en `main @
6abf832a03947b6f32d046f0d4adbc43b51e8fd6`; sus checks y la CI post-merge
`38178181727` terminaron `success`. El preflight inmediatamente anterior al
deploy confirmó el mismo artefacto funcional que el candidato: no hay diff en
`functions-bodega` ni `firebase.json` entre `64f6d936` y `6abf832`.

El deploy dirigido de `functions:saas-bodega` en `micafe-pos-staging` finalizó
con `Deploy complete` y exit code `0`: exactamente 17 actualizaciones, cero
creaciones y cero eliminaciones. La verificación post-deploy encontró las 17
Functions `ACTIVE`, Node.js 22 y `us-central1`, con 17 servicios Cloud Run
`Ready=True` y 100 % del tráfico en la revisión lista; no hay Secrets en
ninguna. Las 15 callables rechazaron sondas sin autenticación con `401
UNAUTHENTICATED`. No se observaron errores de severidad `ERROR` en los 17
servicios desde el despliegue. El detalle reproducible está en
[`Gate D — deploy ADR-SAAS-068`](evidence/G-SAAS-02-E2-2-GATE-D-ADR068-STAGING-DEPLOY-2026-10-11.md).

La política IAM de proyecto posterior coincide con el preflight; se conservaron
los cinco bindings aprobados y el binding preexistente de
`firebase-adminsdk-fbsvc`, sin cambios. Durante esta ventana de deploy no se
modificaron Rules, Storage, Auth, fixture, tenant real ni producción, y el
deploy/verificación no ejecutó compras, ventas o ajustes manuales de inventario.
La compra sintética anterior del fixture permanece registrada y conciliada en
[`evidencia de compra Gate F`](evidence/G-SAAS-02-E2-2-GATE-F-PURCHASE-RECONCILIATION-2026-10-11.md);
no fue creada ni modificada por este deploy. El scheduler preexistente
`reconciliarAgendaPedidosBodegaV1`
continúa cada cinco minutos y tuvo una invocación automática a las
`2026-10-11T22:30:01Z`; no se lo invocó manualmente y no se inspeccionó el
resultado de reconciliación en Firestore.

**Gate D Functions para ADR-SAAS-068: `PASS`.** La certificación operativa de
esa decisión sigue pendiente: repetir Gate G con efectivo sin turno y actualizar
Gate H antes de Gate I. La evidencia anterior de #553 cubre solo transferencia.
Gate I permanece `BLOCKED`; no se crea tenant real ni se toca producción.

### Checkpoint — 2026-10-10 (Bogotá) — PR #537 integrado / sincronización viva

PR #537 (`feat: Bodega live refresh signals`) quedó `MERGED` en `main` mediante
`7a44a0be618edf4ac7bfc702e171be1e2e6ab0b4` a las
`2026-10-11T04:04:50Z` (`2026-10-10 23:04:50`, Bogotá). La auditoría fue `APROBADO PARA MERGE`; los checks del
PR (`Tipos y pruebas`, Vercel y Vercel Preview Comments) terminaron `PASS` para
el HEAD `d70e64a5875a23f40d67a2ca20e691902c25bad3`. La CI post-merge de `main`,
run [`38110437457`](https://github.com/Glemynart/micafe-pos/actions/runs/38110437457),
terminó `success` sobre `main @ 7a44a0be618edf4ac7bfc702e171be1e2e6ab0b4` a
las `2026-10-11T04:28:44Z`; Gate D queda sujeto al preflight actual de Gate C.

El PR implementa ADR-SAAS-069 Opción 3: señales técnicas tenant-aware
actualizadas dentro de transacciones canónicas, lectura restringida por Rules y
reconsulta del estado de negocio mediante callables existentes. No incluye
despliegue ni escrituras en staging o producción.

El preflight de Gate C para `main @ 7a44a0be618edf4ac7bfc702e171be1e2e6ab0b4`
ya quedó `BLOCKED`; no repetir ese candidato ni ejecutar Gate D. El registro de
ADR-SAAS-071 quedó integrado por #538 en `main @
824b1aea474c9b70be632965f76702c2ea0af390`. El siguiente cambio técnico
pendiente es la implementación autorizada de compras Bodega (#539), todavía no
integrada. Solo después de integrar #539 y completar su CI/auditoría se repetirá
Gate C read-only contra el SHA integrado; Gate D podrá ejecutarse únicamente si
el nuevo resultado es `PREFLIGHT = PASS`. Después se revalidarán los escenarios
afectados de F/G/H.
ADR-SAAS-068 Opción 2 también requiere implementación y certificación antes de
Gate I. Gate I permanece `BLOCKED`: no hay Bootstrap/Activation autorizado
hasta completar las precondiciones comerciales, legales, de catálogo y de
entorno enumeradas en el preflight vigente. No se creó/configuró el tenant real
ni se tocó producción.

### Checkpoint histórico — 2026-10-09 — PR #519 / ciclo E2E y competencia de stock en staging

PR #519 quedó integrado en `main` mediante el merge commit
`81024ce427b0112b65ac3f919f368ed5c50543b0` a las `2026-10-10T00:22:46Z`
(`2026-10-09 19:22:46`, Bogotá). Sus checks previos al merge (`Tipos y
pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`. La CI
post-merge de `main`, run `38008791207`, terminó `success` sobre ese SHA a las
`2026-10-10T00:43:04Z`.

PR #519 añade al Emulator el ciclo agenda→reserva→solicitud aprobada→venta
canónica, replay tras revocación/restauración y competencia entre dos
vendedores, además de ejecutar Playwright con `--webpack`. Las pruebas de
agenda y competencia pasaron en la CI del PR; siguen siendo evidencia de
Emulator, no de la matriz remota.

En `micafe-pos-staging`, una confirmación normal de solicitud sintética creó una
venta por transferencia de `$5.000 COP` y consumió las 2 unidades libres. La
segunda solicitud aprobada fue rechazada por falta de existencias y permaneció
`APROBADA`; la agenda conservó sus 2 unidades retenidas. El producto quedó con
2 físicas, 2 reservadas y 0 disponibles. Firestore concilió 13 ventas sintéticas
por `$65.000 COP`. La prueba fue secuencial, no una carrera simultánea. El
detalle está en
[`G-SAAS-02-E2-2-GATE-F-STAGING-STOCK-COMPETITION-2026-10-09.md`](evidence/G-SAAS-02-E2-2-GATE-F-STAGING-STOCK-COMPETITION-2026-10-09.md).

Al elegir efectivo, el vendedor todavía necesita abrir turno; no se abrió ni
alteró uno y la confirmación se hizo por transferencia. El requisito de venta
en efectivo sin turno queda diferido para después de Gate F y antes de Gate I.
Tras renovar la sesión de Edge se concilió visualmente `Ventas`, `Inventario`,
`Agenda Bodega` y `Solicitudes`: la venta pagada está listada, el stock es 2
físicas / 2 reservadas / 0 disponibles y la segunda solicitud sigue aprobada.
La agenda mantiene exactamente una reserva activa por 2 unidades, con
vencimiento natural a medianoche de Bogotá (`2026-10-10T05:00:00Z`). `Reportes`
muestra `$5.000` en ventas del día (una transferencia, margen bruto 60%); el
historial de turnos carga con 1 abierto y 8 cerrados visibles, sin mutaciones.

Gate F permanece `EN CURSO`, no `PASS`: faltan observar el vencimiento natural
del hold, el retry/replay remoto tras pérdida de respuesta, aislamiento remoto
tenant/roles y revocación/restauración de membresía, además de la conciliación
integral que Emulator no reemplaza. No se inician G/H, no se configura el tenant
real y no se toca producción.

### Checkpoint histórico — 2026-10-07 (Bogotá) — PR #477 / preflight inicial de Gate C (supersedido)

PR #477 quedó `MERGED` en `main` el `2026-10-07 22:23:06` hora de Bogotá
(`2026-10-08T03:23:06Z`), mediante el merge commit
`e27126057fa627c01d8e6a313836f40dbaf32e1e`. Los checks previos al merge
(`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron `PASS`; la
CI post-merge de `main`, run `37722462262` sobre el merge SHA, terminó
`completed / success`.

PR #477 implementó ADR-SAAS-064 en `saas-bodega`: cinco callables de agenda
adicionales y el scheduler `reconciliarAgendaPedidosBodegaV1` cada cinco
minutos, además de las reservas lógicas, outbox/recordatorios y sus interfaces.
La evidencia TDD de Emulator y los builds/tests del PR están en
[`ADR-SAAS-064-agenda-emulator.tdd.md`](../testing/ADR-SAAS-064-agenda-emulator.tdd.md);
no demuestran comportamiento en staging. PR #477 no desplegó Functions ni
modificó staging, fixture, tenant, Auth, Firestore remoto, Rules, IAM, Secrets,
tráfico o producción.

La evidencia anterior de Gate C/D cubre el artefacto de diez callables previo a
PR #477, no este boundary actualizado de quince callables y un scheduler.
Por eso, el siguiente paso es revalidar Gate C para el SHA
`e27126057fa627c01d8e6a313836f40dbaf32e1e`: inventario y delta exactos,
procedencia/digest, runtime, región, Secrets/parámetros, tráfico y rollback.
Gate D solo podrá ejecutarse si ese preflight demuestra el alcance exacto y un
rollback staging verificable. No se reutiliza el `PASS` anterior para autorizar
el nuevo artefacto.

Gate E conserva `PASS` y el fixture sintético retenido
`E2_2-BODEGA-STAGING-FIXTURE`; no se crea otro fixture. Gate F continúa
`EN CURSO`, no `PASS`: siguen pendientes aislamiento A/B de superficies
operativas, revocación/restauración de membresía con replay del actor restaurado
y retry autenticado ante pérdida de respuesta en staging. También deberán
validarse en staging los escenarios de agenda afectados por ADR-SAAS-064
(reserva/liberación/consumo de stock, recordatorios y conversión idempotente a
la solicitud aprobada) después del Gate D correspondiente. PR #472 aporta
evidencia Emulator para retry, no la validación staging. Gate G deberá repetirse
y Gate H emitirá una matriz nueva después de cerrar F.

Gate I permanece `PENDING`: no se ha creado ni configurado el tenant real. La
tarifa interna de `1.600.000 COP` no prueba aceptación del cliente; vigencia,
usuarios iniciales y normalización/confirmación del catálogo e inventario
iniciales todavía requieren evidencia del cliente antes de persistirse. Gates
J/K/L y E2.2 continúan pendientes; no hay autorización implícita de producción
ni inicio del Trial real.

### Checkpoint histórico — 2026-10-07 — PR #474 / Gate F en curso (supersedido por #477)

PR #467 quedó integrado en `main` mediante
`abbeac7a09764efd01e83153d1ae05a039a821f0`; la CI post-merge, run
`37563515007`, terminó `success`. La evidencia post-merge de Gate C/D está en
[`G-SAAS-02-E2-2-GATE-D-STAGING-DEPLOY-2026-10-07.md`](evidence/G-SAAS-02-E2-2-GATE-D-STAGING-DEPLOY-2026-10-07.md).

PR #466 fue integrado en `main` mediante
`8694491f61fd12d361d569f4a75218d8415c5f57` el `2026-10-07T01:36:05Z`
(`2026-10-06 20:36:05` en Bogotá). Sus checks `Tipos y pruebas`, `Vercel` y
`Vercel Preview Comments` terminaron `PASS`; la CI post-merge, run
`37557917105`, terminó `success` el `2026-10-07T01:57:04Z`, incluidas las
etapas E2E de Bodega en Emulator. PR #466 acepta `presentacionId` hasta el
límite canónico en solicitudes; no altera el contrato ni la autoridad de
venta.

PR #468 quedó integrado mediante `aebfbef6e0030bf53ed36f4f9744d9b2520e2d47`
(`2026-10-07T03:52:11Z`) y registró la evidencia de Gate D posterior a PR
#466; sus checks requeridos terminaron `PASS`. PR #469 quedó integrado mediante
`991d4ce6d8f4f924e651e7713a11ff6d599c9926` (`2026-10-07T04:57:43Z`); su único
cambio fue corregir el fixture de una prueba de confirmación bajo Emulator. Los
checks requeridos de PR #469 terminaron `PASS`, y la CI post-merge de `main`,
run `37573969262` sobre ese SHA, terminó `success`, incluidas R1-A, P0-01 y la
E2E de solicitud, aprobación y venta canónica de Bodega. PR #469 no cambió
lógica de producto ni staging.

PR #472 quedó integrado en `main` mediante
`fe383994a299baf9c346be15731ede3383b1d83e` el `2026-10-07T15:42:53Z`; su
commit fue `885d5bcf48957913ea8e043bc09ac6ba7bfe1daa`. Los checks previos al
merge (`Tipos y pruebas`, `Vercel` y `Vercel Preview Comments`) terminaron
`PASS`; la CI post-merge, run `37646184683`, terminó `success` sobre el merge
SHA. PR #472 añadió en Emulator el retry tras perder la respuesta de
`confirmarVentaBodegaV1`; no cambia lógica de producto ni demuestra por sí solo
la validación funcional en staging. La evidencia está en
[`G-SAAS-02-E2-2-GATE-F-ADR062-RESPONSE-LOSS-RETRY-2026-10-07.md`](evidence/G-SAAS-02-E2-2-GATE-F-ADR062-RESPONSE-LOSS-RETRY-2026-10-07.md).

PR #474 quedó integrado en `main` mediante merge commit
`a818a28f81c9bad0ad922cd2719a8787aeea1d61` el `2026-10-07T20:42:57Z`.
Actualiza la bandeja de solicitudes del vendedor al entrar, regresar a la
pestaña y periódicamente mientras está visible; además acorta referencias
internas y presenta correctamente la expiración serializada. No cambia las
reglas de solicitud/venta ni produjo mutaciones de staging. Los checks del PR
terminaron `PASS`; la CI post-merge de `main`, run `37684131027`, terminó
`success`, incluida la E2E de Bodega y la certificación integral E4.1. Al
verificarlo, `origin/main` apuntaba al merge commit.

El 2026-10-07 la persona usuaria confirmó como requisito previo a la primera
entrega una agenda de pedidos/entregas con recordatorios y autorizó la
continuación autónoma de E2.2. ADR-SAAS-064 aceptó la reserva lógica: la
administración puede retener stock disponible sin reducir existencia física;
precio, venta y ledger se confirman mediante el flujo canónico. La decisión no
autoriza por sí sola mutaciones de staging, venta, entrega o producción y no
cambia Gate F.

La lectura actual de `firebase functions:list --project micafe-pos-staging
--json` confirmó las diez callables de `saas-bodega` en estado `ACTIVE`,
`us-central1`, `nodejs22`. El 2026-10-07 la persona usuaria completó en staging
una solicitud sintética de `5.000 COP`, su aprobación administrativa, la venta
canónica correlacionada y el cierre definitivo del turno con diferencia `0` y
depósito `5.000 COP`. Firestore y Cloud Run confirmaron cada etapa; el detalle
de IDs, revisiones y tiempos está en
[`G-SAAS-02-E2-2-GATE-F-ADR062-APPROVAL-SALE-CLOSE-2026-10-07.md`](evidence/G-SAAS-02-E2-2-GATE-F-ADR062-APPROVAL-SALE-CLOSE-2026-10-07.md).
El preview observado fue `dpl_8RPtpatX2SgmspCJWb2YcfnBjeNa`, del branch
`codex/e2-2-gate-d-deploy`; la comparación Git no encontró cambios posteriores
de UI frente a `main` en ese corte.

Gate F sigue `EN CURSO`: faltan aislamiento A/B de superficies operativas,
revocación/restauración de membresía con replay del actor restaurado y la
validación en staging del retry autenticado bajo pérdida de respuesta para el
flujo afectado por ADR-SAAS-062. PR #472 cubre ese retry en Emulator, pero no
sustituye la comprobación de staging. No se declara `FUNCTIONAL = PASS`. Gate G
debe repetirse con la aprobación previa y Gate H requiere una matriz nueva
cuando F se cierre.

Gate C se revalidó para la nueva fuente de `saas-bodega`; mantuvo diez
callables, cero Secrets y un delta de `10 update / 0 create / 0 delete`,
exclusivamente en `micafe-pos-staging`. Gate D desplegó esa fuente con salida
`0`: diez Functions `ACTIVE`, `Ready`, Node.js 22 y 100 % de tráfico en sus
revisiones nuevas. El artefacto remoto se verificó archivo por archivo contra
el paquete local, enlazando SHA de `main`, Cloud Build y digests remotos. Las
diez sondas sin autenticación respondieron `401 UNAUTHENTICATED`. No hubo
cambios de Secrets, Rules, IAM policy, Firestore/Auth ni producción.

El fixture sintético retenido `E2_2-BODEGA-STAGING-FIXTURE` permanece
reutilizable y Gate E conserva `PASS`; no se creó otro fixture. Tras Gate D se
revalidaron parcialmente los escenarios afectados de Gate F; todavía no se
cierra. Luego se debe repetir el rehearsal de Gate G y emitir una nueva matriz
de Gate H, como requiere ADR-SAAS-062. El siguiente gate sigue siendo F. Gate I
sigue `PENDING`: no se creó ni configuró el tenant real ni se persistió la
oferta. La aprobación interna de 1.600.000 COP no demuestra aceptación del
cliente; la vigencia, usuarios iniciales y normalización/confirmación del
catálogo e inventario siguen pendientes. Gates J/K/L, M2/E2.2 y G-SAAS-02
continúan pendientes; este despliegue staging no autoriza producción ni inicia
el Trial real.

Los rótulos A–F de la tabla histórica de ADR-SAAS-048 son gates internos de
esa decisión de superficie/fixture; el estado operativo actual de E2.2 se
registra en la secuencia A–L.

### Checkpoint histórico — 2026-10-06 — PR #464 / Gate D (candidato previo)

PR #464 quedó `MERGED` mediante `62fab28fdabf9941cbb25b437263c52eed59efbd`;
`origin/main` apunta a ese merge commit. La CI post-merge de `main`, run
`37532798668`, terminó `success` el `2026-10-06T21:39:16Z`, incluido `Tipos y
pruebas` y sus etapas E2E R1-A, P0-01 y Bodega —solicitud, aprobación y venta
canónica—. Los checks del PR #464 (`Tipos y pruebas`, Vercel y Vercel Preview
Comments) terminaron `PASS`. PR #463 integró la reconciliación documental de
ADR-SAAS-062/063 mediante `f337758aa675f8aaa5307e64601c0a14af26c800`; PR #464
integró la evidencia de Gate C mediante `62fab28fdabf9941cbb25b437263c52eed59efbd`.

Gate A está cerrado y Gate B permanece `COMPLETED / IMPLEMENTATION
CERTIFIED`; la evidencia de ADR-SAAS-062 está en
[`G-SAAS-02-E2-2-GATE-B-ADR062-POSTMERGE-2026-10-06.md`](evidence/G-SAAS-02-E2-2-GATE-B-ADR062-POSTMERGE-2026-10-06.md).
**Gate C — preflight de staging: `PREFLIGHT = PASS` para el artefacto
identificado en [`G-SAAS-02-E2-2-GATE-C-PREFLIGHT-2026-10-06.md`](evidence/G-SAAS-02-E2-2-GATE-C-PREFLIGHT-2026-10-06.md).**
Gate D — deploy staging: `PASS`, evidencia en
[`G-SAAS-02-E2-2-GATE-D-STAGING-DEPLOY-2026-10-06.md`](evidence/G-SAAS-02-E2-2-GATE-D-STAGING-DEPLOY-2026-10-06.md).
El deploy dirigido actualizó seis callables y creó cuatro, con cero bajas.
Las diez Functions `saas-bodega` están `ACTIVE` en `us-central1`, Node.js 22,
sin Secrets y con 100 % de tráfico en sus revisiones `Ready`. El contenido
desplegado se verificó archivo por archivo contra el paquete local del SHA de
`main`; las diez sondas no autenticadas fueron rechazadas con
`401 UNAUTHENTICATED` y no ejecutaron lógica de negocio. Firebase aplicó el
binding de transporte `roles/run.invoker: allUsers` a los cuatro servicios
nuevos; el guard Auth/tenant permanece en cada handler. No hubo cambios
manuales de IAM ni escrituras Firestore/Auth.

El fixture sintético retenido `E2_2-BODEGA-STAGING-FIXTURE` ya existe y está
validado como recurso reutilizable; Gate E queda `PASS` sin crear otro fixture
(reutilizado en las evidencias enlazadas de Gate G y Gate H). Después del
deploy staging se deben revalidar el flujo de Gate F, repetir el rehearsal de
Gate G y emitir una nueva matriz de Gate H, tal como requiere ADR-SAAS-062.
El siguiente gate es F; la CI E2E post-merge cubre Emulator y no sustituye la
validación funcional en staging.

Gate I sigue `PENDING`: no se creó ni configuró el tenant real y no se
persistió la oferta. La aprobación interna de 1.600.000 COP permanece
documentada, pero no demuestra aceptación del cliente. La vigencia de oferta,
los usuarios iniciales y la normalización/confirmación final del catálogo e
inventario (incluidas unidades, presentaciones y cantidades iniciales)
requieren confirmación antes de persistirlos. Gate J, K y L también siguen
pendientes; E2.2 y el Goal G-SAAS-02 permanecen `EN EJECUCIÓN`.

ADR-SAAS-063 está implementada en `vercel.json` con
`git.deploymentEnabled.main = false`. La inspección read-only de Vercel mostró
que el deployment Production más reciente observado,
`dpl_4viR3AppP838CJjtUHYeBLo1W19C`, se creó el 2026-10-06 a las 09:52 -05,
antes de los merges de PR #462 (13:20 -05) y PR #461 (14:07 -05). No se observó
un deployment Production posterior a esos merges; no se cambió ningún alias.

Los rótulos A–F de la tabla histórica de ADR-SAAS-048 son gates internos de
esa decisión de superficie/fixture; el estado operativo actual de E2.2 se
registra en esta secuencia A–L.

### Checkpoint histórico — corte previo a PR #461 / #462 (iniciado 2026-10-04)

La reconciliación de Gate A confirma `main @
7f46d9e9a4ef300bb0333ff4e3fbcc201cbd6933`, CI post-merge
`37219515812` `PASS` y documentación alineada con el estado remoto de
`micafe-pos-staging`. La frontera de recuperación de operador de ADR-SAAS-058
está integrada y activa tras PR #433/#434/#435 como
`restablecerCredencialOperativa` (Node.js 22, `us-central1`, hash
`2841aa754aefeffa5ec56a2a07e943c430ea40be`, únicamente
`OPERATIONAL_PIN_PEPPER`).

La frontera de membresía de ADR-SAAS-059 y la auditoría de ADR-SAAS-060 están
integradas por PR #438 como `actualizarMembresiaBodegaV1` (Node.js 22,
`us-central1`, hash `e436c21e90afb71cc88e3b557ec2e82b97b094fe`, cero
Secrets). PR #439 alineó el Backoffice Bodega con la política vertical: los
operadores no reciben navegación genérica de restaurante y el alta inicia como
`vendedor`. Estas integraciones y deploys no sustituyen la evidencia funcional
autenticada ni convierten escenarios no ejecutados en `PASS`.

PR #442 integró el allowlist de previews para la recuperación de credenciales
y su actualización dirigida quedó activa en staging como
`restablecercredencialoperativa-00003-xes` (Node.js 22, `us-central1`,
`OPERATIONAL_PIN_PEPPER` como único Secret). PR #443 integró la corrección de
cierre canónico de turnos con efectivo esperado cero mediante
`e5562bf904fb9e680d069f9cb7c8706ef6658c23`; su CI post-merge
`37259422639` terminó `PASS`. Sobre el fixture existente se verificaron
reemisión, activación y acceso PWA, y se cerró el turno sintético sin inventar
efectivo. Estas evidencias no crean otro fixture ni sustituyen la matriz
completa.

**Gate actual:** `GATE B — IMPLEMENTACIÓN`, `EN EJECUCIÓN — IMPLEMENTAR
ADR-SAAS-062 Y REVALIDAR EL FLUJO DE VENTA ANTES DEL TENANT REAL`.
ADR-SAAS-061 fue implementado e integrado mediante PR #455 (merge
`37c878034cd32f4103aa85e61a901b0f5c342e46`); la frontera fue reconciliada
por PR #458 (merge
`fb9f7d079e1cbdf53050cc85958ee896c8d5c6b9`), cuya CI post-merge terminó
`PASS` en el run `37442386369`. El deploy dirigido de `saas-commercial` a
`micafe-pos-staging` también terminó `PASS`; no creó una oferta ni un tenant.
Gate H quedó `E2.2 CERTIFIED` el 2026-10-05 mediante la matriz
[`G-SAAS-02-E2-2-GATE-H-CERTIFICATION-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-H-CERTIFICATION-2026-10-05.md).
Gate F quedó `PASS` el 2026-10-05:
aislamiento de configuración A/B, retry autenticado e idempotente, flujos
operativos Bodega, Backoffice vigente y replay canónico de membresía/claims/
auditoría están respaldados por evidencia staging. La reconciliación final del
replay está en
[`G-SAAS-02-E2-2-GATE-F-CLAIMS-RESTORATION-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-F-CLAIMS-RESTORATION-2026-10-05.md).
No se crean tenants ni fixtures adicionales y no se toca producción. Gate G
quedó `PASS` el 2026-10-05 mediante el rehearsal documentado en
[`G-SAAS-02-E2-2-GATE-G-REHEARSAL-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-G-REHEARSAL-2026-10-05.md):
el turno sintético se abrió y cerró con base `0`, una venta de efectivo de
`5.000 COP`, stock posterior `4`, diferencia de caja `0`, depósito neto
`5.000 COP`, recibo/auditoría `CONFIRMADO` y sin lock activo. Gate H
consolidó esos resultados, el estado remoto y los límites pendientes: E2.2
quedó certificado para el flujo anterior de venta directa y habilitó el
preflight de Gate I; esa certificación no cubre la aprobación previa añadida
por ADR-SAAS-062.

ADR-SAAS-062 fue aceptado el 2026-10-06 para que cada vendedor presente una
solicitud server-authoritative y la administración la apruebe antes de la venta
canónica. La autorización vence en 24 horas y no reserva inventario; un cambio
de precio invalida la revisión y exige una nueva solicitud. Diana, como
administradora que también venderá, conserva venta directa por el comando
canónico con permiso explícito `sell`; no crea ni aprueba sus propias
solicitudes. Esta ampliación reabre Gate B. Tras su implementación e integración
se deben repetir las pruebas afectadas de Gate F, el rehearsal de Gate G y la
matriz de Gate H antes de continuar con la creación/configuración del tenant
real en Gate I. La oferta de 1.600.000 COP aún no está persistida y el tenant
real no existe.

El responsable del proyecto aprobó ADR-SAAS-063 el 2026-10-06: el proyecto
Vercel `cafeatrato` conservará los Preview de PR y deshabilitará los
deployments Git automáticos de `main`; cualquier release de producción requiere
un gate posterior independiente. PR #462 implementa esta barrera y debe
integrarse antes de reanudar la auditoría/merge de PR #461. Esta decisión no
autoriza release, promoción de alias, tráfico productivo ni modifica Firebase;
E2.2 continúa `EN EJECUCIÓN`.

### Checkpoint histórico — 2026-10-05 (supersedido por PR #461)

En staging pasaron los subescenarios de aislamiento de lectura de configuración
tenant A/B con dos contextos Auth independientes y retry autenticado/idempotente
de apertura seguido del cierre canónico del turno sintético. La evidencia y su
mutation audit están en
[`G-SAAS-02-E2-2-GATE-F-ISOLATION-RETRY-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-F-ISOLATION-RETRY-2026-10-05.md).

La comprobación autenticada del Backoffice Bodega en el preview vigente pasó
para acceso, contexto del fixture, navegación y política de operadores. La
evidencia está en
[`G-SAAS-02-E2-2-GATE-F-BACKOFFICE-UI-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-F-BACKOFFICE-UI-2026-10-05.md).
Esto corrige el checkpoint anterior que indicaba que solo se había alcanzado
el login del operador de plataforma.

La comprobación staging exigida por ADR-SAAS-059/060 también quedó en `PASS`:
una única invocación autenticada del comando canónico devolvió HTTP 200, el
vendedor volvió a iniciar sesión con claims del fixture y consultó el catálogo,
y el replay conservó una sola obligación y un solo hecho append-only. Gate G
quedó posteriormente cerrado mediante el rehearsal enlazado arriba. Gate H
quedó certificado mediante la matriz vigente. Tenant real, aceptación
operativa y producción siguen pendientes; E2.2 continúa `EN EJECUCIÓN`.

El preflight documental inicial de Gate I confirmó el 2026-10-05 que aún no
había datos comerciales y operativos autorizados de Distribuidora Las Jiménez;
por ello no se creó ni configuró un tenant real. Esa evidencia conserva el
estado de su ejecución. Posteriormente se autorizó una tarifa anual específica
por tenant, por lo que ADR-SAAS-061 fue aceptada el 2026-10-05. La frontera fue
implementada, auditada e integrada mediante PR #455 (merge
`37c878034cd32f4103aa85e61a901b0f5c342e46`). Al corte de este preflight
(2026-10-05), Gate I seguía pendiente de CI post-merge, preflight reproducible
y deploy controlado de `saas-commercial`; ese estado fue supersedido el
2026-10-06 por la reconciliación documentada abajo. No se creó ni configuró un
tenant real. El detalle del
preflight inicial y su mutation audit están en
[`G-SAAS-02-E2-2-GATE-I-PREFLIGHT-BLOCKED-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-I-PREFLIGHT-BLOCKED-2026-10-05.md).

### Reconciliación post-merge y deploy staging — PR #458 (2026-10-06)

PR #458 integró la resolución server-side de los términos de oferta. Su merge
`fb9f7d079e1cbdf53050cc85958ee896c8d5c6b9` está en `origin/main`; la CI
post-merge terminó `PASS` en el run `37442386369`. La frontera comercial se
desplegó de forma dirigida únicamente a `micafe-pos-staging` mediante
`firebase deploy --only functions:saas-commercial --project micafe-pos-staging`.
`saas-commercial` registra `consultarOfertaComercialTenantSaas` y
`ejecutarComandoComercialSaas`, ambas Node.js 22, `us-central1`, cero Secrets;
las dos revisiones quedaron `READY` con 100 % del tráfico en su revisión
vigente. La evidencia de build, artefacto, digest, configuración, smoke de
autenticación, rollback y mutation audit está en
[`G-SAAS-02-E2-2-GATE-I-COMMERCIAL-DEPLOY-2026-10-06.md`](evidence/G-SAAS-02-E2-2-GATE-I-COMMERCIAL-DEPLOY-2026-10-06.md).

Este deploy cierra únicamente el subgate técnico de publicación staging. No
se creó ni persistió la oferta, no se ejecutó Bootstrap o Activation y no se
creó ni configuró el tenant real. Gate I continúa `EN EJECUCIÓN`; la vigencia
explícita de la oferta y las precondiciones documentadas para registrar la
oferta y efectuar el alta real siguen pendientes. E2.2 permanece `EN
EJECUCIÓN`; no se declara producción lista ni se autoriza su acceso.

La reconciliación de ADR-SAAS-062 y la aceptación de su cambio de alcance se
registran en
[`G-SAAS-02-E2-2-ADR-SAAS-062-ACCEPTANCE-2026-10-06.md`](evidence/G-SAAS-02-E2-2-ADR-SAAS-062-ACCEPTANCE-2026-10-06.md).

### Reconciliación post-merge — PR #447 (2026-10-05; checkpoint inicial supersedido)

La prueba canónica de Gate F detectó que la activación y el replay exacto de
una membresía Bodega no restauraban los claims del vendedor después de la
desactivación. La corrección mínima quedó integrada mediante PR #447 en
`main @ 59365d1b916d740f6f0d96c4edb570c2df9c86f8` (HEAD del PR
`38af2d0da5d0ec0620046418fb8952f19b3d8a59`); la CI post-merge
`37329105800` terminó `success`. La implementación añade cobertura de replay
elegible y evita sobrescribir claims que pertenecen a otro tenant.

En el checkpoint inicial posterior al merge de PR #447, el update controlado
seguía pendiente por la solicitud del CLI de generar identidades administradas
de Pub/Sub y Eventarc; esa incertidumbre sobre su generación/reutilización
efectiva sigue registrada como `UNKNOWN` y no se reporta cambio manual de
política IAM.

La reconciliación posterior confirma que staging ya ejecuta la revisión
`actualizarmembresiabodegav1-00002-zog` de
`actualizarMembresiaBodegaV1` (Node.js 22, `us-central1`, cero Secrets), con
100 % del tráfico y hash `795e32a293708f60528c80d1463e2dd8fcc055e0`. El Cloud
Build `3b319894-1013-4f9f-a458-36ea80753122` terminó `SUCCESS`; aunque su
`sourceProvenance` está vacío, los 39 archivos del source ZIP coinciden byte
por byte con el paquete en `main @ 6896886e91812eb73f345b08739d71ac6f3e2d01`.
La revisión previa `00001-cuj` sigue retenida sin tráfico, ahora marcada
`Retired` por Cloud Run.

En ese checkpoint inicial, la sonda sin Auth respondió `401 UNAUTHENTICATED` y
la lectura posterior confirmó que no cambió la membresía, la obligación
emitida ni los claims. En ese momento el replay canónico autenticado seguía
pendiente y Gate F estaba `BLOCKED / PENDING AUTHENTICATED CANONICAL REPLAY`.
Ese estado fue supersedido por la validación posterior documentada en el
checkpoint vigente de arriba y en la evidencia enlazada; Gate F está ahora en
`PASS`. El detalle y la auditoría de mutaciones están en
[`G-SAAS-02-E2-2-GATE-F-CLAIMS-RESTORATION-2026-10-05.md`](evidence/G-SAAS-02-E2-2-GATE-F-CLAIMS-RESTORATION-2026-10-05.md).

### Checkpoint histórico — 2026-10-03

La evidencia consolidada de Gate F está integrada en `main` mediante PR #430,
merge commit `1e822c7dbe456eff5868db7fc2626157ed39a0fd`. En el fixture
retenido `E2_2-BODEGA-STAGING-FIXTURE` se verificaron autenticación PWA de un
vendedor sintético, ventas por transferencia y efectivo, turno, inventario,
stock insuficiente, autoridad server-side, credencial anterior/nueva,
payload manipulado y replay/idempotencia secuencial y concurrente. El PIN no
se registra. Gate F permanece `BLOCKED / PENDING FUNCTIONAL MATRIX` porque no
existe un segundo contexto vendedor canónico utilizable para A/B ni una ruta
staging desplegada para revocar/restaurar credenciales de un vendedor; el
retry de red dedicado tampoco se ha ejecutado en staging. No se crea otro
tenant ni se modifica producción para cerrar artificialmente esos casos.

ADR-SAAS-058 queda aceptado como decisión mínima para aislar
`restablecerCredencialOperativa` en `saas-tenant-credential-recovery`, con la
autoridad de administrador tenant y el único Secret existente
`OPERATIONAL_PIN_PEPPER`. Su implementación, preflight, deploy y validación
permanecen pendientes; esta aceptación no transforma ningún escenario de Gate
F en `PASS`.

ADR-SAAS-059 queda aceptado como decisión mínima para impedir que el Backoffice
de Bodega administre roles o módulos ajenos al vertical. La futura frontera
`saas-bodega-membership` gestionará exclusivamente el estado de vendedores
Bodega, sin Secrets, mientras `crearIncorporacionDirecta` conservará el alta
canónica con validación vertical. Implementación, preflight, deploy y
validación permanecen pendientes; no se crearon usuarios ni fixtures ni se
modificó producción.

ADR-SAAS-060 queda aceptado como decisión mínima para completar la auditoría
canónica e idempotente de `actualizarMembresiaBodegaV1`. Extiende únicamente
los tipos append-only de auditoría para el cambio de estado de un vendedor
Bodega y preserva la ruta legacy para verticales no Bodega. Implementación,
preflight, deploy y validación permanecen pendientes; E2.2 continúa `EN
EJECUCIÓN`.
El CI post-merge del commit anterior terminó `PASS`; E2.2 permanece `EN
EJECUCIÓN`.

### Checkpoint histórico — 2026-09-11

La auditoría operativa y de seguridad vigente está registrada en
[`docs/security/G-SAAS-02-AUDITORIA-2026-08-23.md`](../security/G-SAAS-02-AUDITORIA-2026-08-23.md)
y prevalece sobre los párrafos históricos de esta sección. El Goal permanece
`ACTIVO`, con M2/E2.1 en ejecución y E2.2 habilitado en paralelo para el corte
técnico reusable de Bodega MVP-1, porque todavía falta la evidencia de que el
primer cliente pueda operar el Trial completo. E2.2 no crea ni configura el
tenant real hasta superar sus gates. El checkpoint confirma que las
operaciones críticas tienen cobertura reusable local, pero separa esa evidencia
de la certificación del tenant real, del release productivo y del Trial.

- **PR #375:** fusionado en `origin/main @ 6f61437b4932bc5e650f1690f82d1981c1e35593`; `ADR-SAAS-037` queda aceptado e implementado. La CI del PR y la CI post-merge (`34637120894`) terminaron completamente en verde.
- **P1-09:** integrado en PR #351, pero `DISABLED / FAIL CLOSED` hasta completar los gates externos.
- **Security re-scan:** la lectura/listado global de `usuarios` quedó aislada por Rules y servicio backend tenant-aware; el escaneo de configuración no reportó hallazgos. `npm audit --omit=dev` conserva vulnerabilidades de dependencias preexistentes, fuera del alcance de ADR-SAAS-037.
- **Restricciones preservadas:** `empresaId` es la frontera de seguridad; `espacioId` no se convierte en Sede; no se implementa multi-sede.
- **Bodega MVP-1 / E2.2:** ADR-SAAS-041 y ADR-SAAS-042 quedan aceptados. PR #382 integró la fundación reusable, PR #383 clientes empresariales, PR #384 presentaciones/precios, PR #385 contrato/autoridad U3-A, PR #386 resolución/stock U3-B y PR #387 confirmación atómica U3-C en `origin/main @ 93f8819`; PR #388 integró U4→U5 (PWA vendedor y backoffice administrativo) y PR #389 la certificación integrada. Bodega MVP-1 está `CERTIFIED / MERGED / PASS` en `origin/main @ 5e0d0274b474f3aa5d871788fc0c9aefa36caf74`. El siguiente gate es el ensayo de onboarding/staging: siguen prohibidos tenant real, datos o secretos reales, despliegue, operación fiscal, Wompi y operaciones productivas hasta completar los gates de provisioning.
- **ADR-SAAS-048 / E2.2:** aceptado el 2026-09-29 para gobernar temporalmente la superficie Bodega en `saas-auth` y el concepto `E2.2-BODEGA-STAGING-FIXTURE` con retención auditada. Gate A — aprobación documental quedó `COMPLETED / ACCEPTED`; Gate B — preflight técnico de `saas-auth` quedó `BLOCKED / SUPERADO MEDIANTE DECISIÓN ARQUITECTÓNICA` por ADR-SAAS-049. La aceptación no autoriza deploy, fixture, Bootstrap, Activation ni producción; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-049 / E2.2:** aceptado el 2026-09-29 como Gate arquitectónico `COMPLETED / ACCEPTED` para el boundary dedicado `saas-bodega`, inicialmente con cinco callables Bodega, `us-central1`, Node.js 22 y cero Secrets. PR #400 integró `functions-bodega`, el manifest `saas-bodega` y su closure mínima en `main` mediante `a89b5f17567abd45e1b177b76c9822c4add985ee`; la CI post-merge `36740060340` terminó `PASS`. El preflight y deploy staging dirigidos de las cinco callables quedaron verificados el 2026-09-30; sus revisiones están `ACTIVE`, con cero Secrets y 100 % de tráfico más reciente. ADR-SAAS-052 complementa explícitamente esa frontera con una sexta callable, sin reabrir ni reinterpretar el corte original. Fixture, validación funcional, rehearsal, certificación, cutover y producción permanecen pendientes; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-052 / E2.2:** aceptado el 2026-10-01 para completar la creación de categorías Bodega mediante `crearCategoriaBodegaV1` en `saas-bodega`, `us-central1`, Node.js 22 y cero Secrets. PR #409 integró la callable, su adaptador administrativo mínimo y el enforcement Rules de categorías Bodega en `main` mediante `9f307fe75d1069dc08279c87aaac0156a56503be`; la CI post-merge `36968156967` terminó `PASS`. El preflight y deploy staging quedaron verificados con revisión `crearcategoriabodegav1-00001-zin`, hash `41b7db7415558b023086b660d8a07f2681b8d94e` y Cloud Build `d3e01185-c265-47a1-b70e-00033762ae57`. La validación contra el fixture Bodega retenido y la reanudación de Gate E permanecen pendientes; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-047 / E2.2:** aceptado el 2026-09-28 para aislar la lectura tenant-aware de `obtenerConfiguracionEmpresa` en `saas-tenant-configuration`, con cero Secrets. La implementación local `3bc59c2c579ffa7500ea7d041ddd75b6cf436aab` fue desplegada y certificada en staging como `obtenerconfiguracionempresa-00002-pib` (Node.js 22, `us-central1`, 100 % tráfico, cero Secrets). El baseline histórico `obtenerconfiguracionempresa-00001-zif` se conserva sin tráfico y sin procedencia Git reproducible. El PR #395 fue fusionado en `main` mediante `27d83d0d7fa8a736a3fca34e4a27d9bc6709c3c2` el 2026-09-29 01:12:11 UTC; su HEAD `cf2e4c87a28592127e05746c58bd830ba38b0d0a` está integrado, los checks previos al merge terminaron `PASS` y la integración Git fue verificada. Cualquier validación posterior vinculada a esa integración y producción permanecen pendientes; E2.2 continúa `EN EJECUCIÓN` y esta evidencia no modifica otros boundaries ni autoriza producción.
- **ADR-SAAS-050 / E2.2:** aceptado el 2026-09-30 para aislar las dos superficies de acceso de plataforma al tenant en `saas-platform-tenant-access`: `obtenerDetalleEmpresaPlataformaSaas` y `reemitirCredencialInicialTemporalSaas`. El detalle conserva cero Secrets; la reemisión enlaza exclusivamente el Secret existente `OPERATIONAL_PIN_PEPPER`. La frontera quedó integrada en `main` mediante PR #407 (`f0baeeea455b9380da8126a7e7061cfb87d121d0`); su deploy y la reemisión controlada del fixture fueron gates posteriores separados. El fixture sintético retenido `E2_2-BODEGA-STAGING-FIXTURE` está `ACTIVE`; no autoriza fixtures adicionales ni producción. E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-051 / E2.2:** aceptado el 2026-09-30 y ejecutado mediante PR #405, integrado en `main @ c3f7727268109f8f3128f00e930f45e9cbe926eb`. Extrae el núcleo neutral y único de emisión/reemisión de credenciales e incorporación que permite a `saas-platform-tenant-access` reutilizar el emisor canónico sin importar `saas-auth`; conserva hash, transacción, idempotencia y auditoría, sin endpoints ni Secrets propios. Deploy, tráfico, reemisión, Bootstrap, Activation, fixture adicional y producción continúan pendientes bajo sus gates separados. E2.2 permanece `EN EJECUCIÓN`.
- **ADR-SAAS-053 / E2.2:** aceptado el 2026-10-02 para aislar la recuperación de un administrador tenant activo en `saas-platform-credential-recovery`: `restablecerCredencialAdministradorTenantSaas`, `reemitirRestablecimientoCredencialAdministradorTenantSaas` y `activarRestablecimientoCredencial`. La decisión conserva los contratos, la autoridad y la auditoría de ADR-SAAS-017, enlaza exclusivamente `OPERATIONAL_PIN_PEPPER` y no autoriza desplegar `saas-auth`, reemitir el fixture, Bootstrap, Activation, fixtures adicionales ni producción. La implementación, el preflight y el deploy staging permanecen como gates posteriores separados; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-053 / E2.2 — reconciliación posterior:** la implementación de `saas-platform-credential-recovery` quedó integrada en `main` mediante `163afec5058f86ef7ddb97f0b34976b0fadee408` / `223ccce695a15fa44a220bcfe020f5f415778366`. El preflight y el deploy dirigido en `micafe-pos-staging` quedaron verificados con tres Functions `ACTIVE` en `us-central1`, Node.js 22, hash `32b5099d812dbbe1df67437a840000a082a7ec58` y únicamente el Secret existente `OPERATIONAL_PIN_PEPPER`. La reemisión y activación del administrador sintético, la validación funcional, el rehearsal y la certificación siguen pendientes; E2.2 permanece `EN EJECUCIÓN`.
- **ADR-SAAS-054 / E2.2:** aceptado el 2026-10-02 para habilitar la implementación controlada de `saas-operational-onboarding` (`crearIncorporacionDirecta`) y `saas-bodega-operations` (las seis superficies operativas definidas). El PR #414 documenta la decisión y el PR técnico #415 quedó integrado en `main @ 8710b04400ed58973ccbc33b268f20dc0eeede3f`; la CI post-merge `37066206636` terminó `PASS`. El deploy staging dirigido creó las siete Functions autorizadas: `crearIncorporacionDirecta` con el único Secret `OPERATIONAL_PIN_PEPPER` y las seis operaciones Bodega con cero Secrets, todas `ACTIVE` en `us-central1`, Node.js 22 y 100 % de tráfico más reciente. PR #416 corrigió el bloqueo de readiness fiscal del vendedor Bodega y quedó integrado en `main @ e3b414dc61f111dbc585c8fa7e73f8fd303a165f`, con CI post-merge `37072427708` `PASS`. Gate F permanece pendiente de ejecutar contra `E2_2-BODEGA-STAGING-FIXTURE`; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-055 / E2.2:** aceptado el 2026-10-03 para habilitar la frontera controlada `saas-platform-financial-account-provisioning`, con la callable `provisionarCuentaOperativaTenantSaas`, `us-central1`, Node.js 22 y cero Secrets. PR #421 integró su implementación en `main` mediante `d3ae278990dda42d157257eb8619d549cb9d6ab2` (commit técnico `276590739ff7e80bb825c75a33a1764844183c69`); los checks previos al merge terminaron `PASS`. El preflight y deploy staging quedan reconciliados con hash `4e82efe79e1b272828b1dd6d1a25f6d3172a26b1`, generación `1791001875431513` y Cloud Build `451f5474-e7fb-48b8-b181-e723746fe4e3`; la invocación canónica del fixture respondió `200` y creó la cuenta `bancolombia`. No se amplió `saas-auth`, no se modificó Bootstrap ni se escribió directamente el fixture. Gate F continúa `BLOCKED` hasta completar la matriz funcional; E2.2 continúa `EN EJECUCIÓN`.
- **ADR-SAAS-056 / E2.2:** aceptado el 2026-10-03 para materializar la lectura backend-only `consultarAuditoriaPlataformaSaas` en el boundary read-only existente `saas-platform-resources`, con `us-central1`, Node.js 22 y cero Secrets. La decisión conserva ADR-SAAS-012: facultad server-side `PLATAFORMA_CONSULTAR`, filtros selectivos, paginación y proyección sanitizada; no autoriza lectura directa de Firestore ni el deploy de `saas-auth`. La implementación, CI, preflight, deploy staging y validación del panel Historial del Backoffice quedaron verificados; la callable está `ACTIVE` y el panel respondió `200` para el fixture retenido. El subgate de auditoría de Gate F queda `PASS`; la matriz funcional completa, aislamiento y negativos siguen pendientes; E2.2 permanece `EN EJECUCIÓN`.
- **ADR-SAAS-057 / E2.2:** aceptado el 2026-10-03 tras el deploy controlado de ADR-SAAS-056: el panel Historial alcanzó la callable, pero Firestore requirió el índice compuesto `saas_auditoria(agregado.id ASC, agregado.tipo ASC, registradoEn DESC)`. El índice `CICAgJiUpoMK` fue creado exclusivamente en `micafe-pos-staging` y alcanzó `READY`; el panel se reintentó y mostró cuatro eventos `CONFIRMADO`, con respuesta HTTP `200`. No se modificaron Functions, Rules, Auth, IAM, Secrets, fixture ni producción; el subgate de auditoría de Gate F queda `PASS` y la matriz funcional completa permanece pendiente; E2.2 permanece `EN EJECUCIÓN`.
- La formulación inicial del registro de ADR-SAAS-053 conserva el estado al
  momento de aceptación; la reconciliación posterior anterior es la fuente de
  verdad vigente para implementación y deploy.
- **Bloqueadores externos:** autorización de despliegue, secretos Wompi, evidencia WAF, autorización del tenant y ventana productiva; Recovery independiente ya está en `PASS`.
- **Excepción paralela — P2-05:** F1–F4 de la integración administrativa POS → Dusema quedaron recuperadas e integradas en `main @ 91bb6ae` bajo ADR-SAAS-038, sin modificar el resultado comercial, Milestone, Epic ni criterios de aceptación de G-SAAS-02. ADR-SAAS-039 queda `Propuesto` para el staging controlado: la Etapa B no está ejecutada y no autoriza provisioning, configuración externa, secretos, bindings reales, despliegue ni pruebas E2E hasta su aprobación explícita y la aprobación documentada de la región Firestore.

- **Revision de ADR-SAAS-031:** PR #289 registró la revisión inicial y PR #301 aceptó la alternativa B para ejecución controlada: backup diario, retención de 35 días, RPO ≤24 h, RTO ≤4 h, restore a una base nueva aislada en `micafe-pos/southamerica-east1`, responsable cloud autorizado, rollback sin tocar `(default)` y costo variable bajo billing habilitado. El ADR no autoriza escrituras del tenant, inicio del Trial anual ni restore sobre la base de origen.
- **Revisión de ADR-SAAS-030:** la decisión de continuidad de G-SAAS-02 del 2026-08-14 aceptó la alternativa B para el cutover server-authoritative de productos, insumos, ajustes y mermas. El alcance exige Functions idempotentes, resolución server-side de actor/tenant/lifecycle/artículo/stock/secuencia, Rules read-only para esas colecciones, pruebas de Functions/Rules/Emulator y rollback sin editar históricos. La aceptación no autoriza escrituras productivas.
- **Revisión de ADR-SAAS-033:** la auditoría de reservas internas aceptó Functions server-authoritative para cancelar y completar, con agenda atómica, lock tenant-aware, cobro DEMO determinista e idempotencia. La reserva pública y Wompi permanecen fuera de este alcance. La aceptación no autoriza escrituras productivas.

- **Evidencia de release vigente:** PR #296 publico la recoleccion read-only contra `origin/main @ 3d5ef26`; CI, Vercel, Functions, Rules y Storage quedaron PASS. Smoke productivo y recovery permanecen MISSING. Esta evidencia no autoriza escrituras ni inicia el Trial anual.

- **Reconciliacion posterior:** PR #292 registro esta evidencia en el Goal y mantuvo el estado `ACTIVO`, sin cambios de runtime ni de produccion.
- **Reconciliacion posterior:** PR #294 integró una prueba end-to-end de la secuencia post-vencimiento del Trial histórico: suspensión canónica, relación anual append-only, readiness para reactivar Empresa, nueve capacidades y preservación contractual de la raíz. No cambió producción ni acepta `ADR-SAAS-031`.
- **Reconciliacion posterior:** PR #296 publicó evidencia read-only vigente contra `origin/main @ 3d5ef26`; CI, Vercel, Functions, Rules y Storage quedaron reconciliados. Recovery y smoke productivo continúan pendientes, sin cambios de runtime ni de producción.
- **Reconciliacion posterior:** PR #298 publicó el preflight read-only actual contra `origin/main @ 8f0fa6f7bfe3dbd20aa15598bbdb281448f079b6`; el tenant conserva el Trial histórico, no existe relación anual y recovery continúa como `BLOCKER`. No hubo escrituras productivas.
- **Reconciliación posterior:** PR #299 reconcilió el Goal después del preflight; PR #300 incorporó la verificación read-only de billing habilitado, PITR deshabilitado, cero schedules y cero backups al ADR-031. PR #301 aceptó ADR-SAAS-031 y su CI post-merge quedó en verde (`origin/main @ ac21c10330e9e22f99f93929a7b96a1982fc2de1`). No hubo escrituras productivas.
- **Reconciliación posterior:** PR #303 registró la ejecución de ADR-SAAS-031: el schedule diario de 35 días quedó observable con ID `fa16b7c4-ecb8-418f-bf3a-815da592fabc` en `origin/main @ 6cb69968ffea33df8e34d92926005a4e77ec8f3c`. La configuración de recovery está en PASS; el primer backup, restore aislado, RPO/RTO y atestación independiente siguen pendientes. No se modificó el tenant ni se inició el Trial anual.
- **Reconciliación posterior:** PR #305 publicó el preflight read-only vigente contra `origin/main @ 552628e5c7682abe82845712daf5eb178cea648a`: tenant, raíz histórica, plan anual, configuración histórica, operador y ausencia de relación anual permanecen confirmados; el único WAITING es el Trial histórico abierto hasta `2026-09-02`. No hubo escrituras productivas.
- **Reconciliación posterior:** PR #307 integró el guard de restore de recovery contra `origin/main @ 5a8f045eec62c230afffde9d7bed67f2fd90ccf5`, con validación estricta de proyecto, ubicación, backup y destino aislado, sin restaurar sobre `(default)` y sin ejecutar si el backup no es observable. La CI post-merge quedó verde (`31819426634`); el primer backup, restore productivo aislado, RPO/RTO y atestación independiente siguen pendientes.
- **Reconciliación posterior:** PR #309 integró el transporte REST autenticado para observar el backup y solicitar el restore cuando `FIREBASE_ACCESS_TOKEN` se entrega fuera de Git, manteniendo `gcloud` como fallback y sin cambiar el tenant ni el schedule. Quedó integrado en `origin/main @ 6745e4c679f6d8be9caf71ce6e3d906f501161ce`; la CI post-merge (`31825032595`) está verde. El primer backup, restore productivo aislado, RPO/RTO y atestación independiente siguen pendientes.
- **Reconciliación posterior:** PR #311 integró evidencia read-only del transporte REST de recovery contra `origin/main @ d02d6bbf0dea10ec958356df892bc4a9c511b0f5`; la CI post-merge (`31829960025`) terminó en verde. El endpoint de backups respondió HTTP 200 pero aún no expone un backup observable; el guard rechazó un identificador inexistente y no invocó restore. El primer backup, restore productivo aislado, RPO/RTO y atestación independiente siguen pendientes. No hubo escrituras productivas ni inicio del Trial anual.
- **Reconciliación posterior:** PR #313 publicó la evidencia read-only vigente contra `origin/main @ 47c16ecf45265a49add6448b281e9a504272d302`; la CI post-merge (`31834771417`) terminó en verde. CI, Vercel y las 74 Functions activas en Node.js 22 quedaron reconciliados. El release global continúa `INCOMPLETE`: smoke productivo, Rules/Storage independientes, primer backup observable, restore aislado, RPO/RTO y atestación de recovery siguen pendientes. No hubo escrituras productivas ni inicio del Trial anual.
- **Reconciliación posterior:** PR #315 integró la reconciliación independiente de Rules y Storage contra `origin/main @ 430950d62b11570389fc167fae42dccac1d535f9`; la CI post-merge (`31839380376`) terminó en verde. Los hashes actuales de `firestore.rules` y `storage.rules` coinciden con los hashes desplegados observados por la API GET postdeploy, sin cambios entre ambos SHAs. Rules y Storage quedan PASS; smoke productivo, primer backup observable, restore aislado, RPO/RTO y atestación de recovery siguen pendientes. No hubo escrituras productivas ni inicio del Trial anual.
- **Decisión posterior:** `ADR-SAAS-032` fue aceptado por instrucción explícita del Product Owner para cerrar anticipadamente el Trial mensual de Café Atrato sin alterar sus fechas, plan, capacidades ni snapshot histórico. Se integró un modo de preflight anticipado que exige referencia de decisión y atestación independiente de recovery; la observación del 2026-08-14 mantiene la ejecución bloqueada porque todavía no existe backup observable ni token Firebase de operador para la callable. No hubo escrituras productivas.
- **Reconciliación posterior:** PR #317 integró ADR-SAAS-032, el preflight de cierre anticipado y el gate de autenticación read-only del operador. Quedó fusionado en `origin/main @ 05f70a84c98a0f30bda3b1151552e541b1e46135`; su CI post-merge (`31844323881`) terminó en verde. No hubo escrituras productivas.
- **Reconciliación posterior:** PR #318 quedó fusionado en `origin/main @ e136ea899a4e9269e14ad51bb4fc8e1f6092fc97`; su CI post-merge (`31846393519`) terminó en verde. El preflight read-only vigente confirmó la identidad Firebase del operador contra `consultarContextoPlataforma` y dejó `RECOVERY_EVIDENCE_MISSING` como único bloqueo para cualquier escritura del tenant. No hubo escrituras productivas.
- **Reconciliación posterior:** contra `origin/main @ 83aa5c2a08fcbcf3bef85dd3d1d11ad66a7525a6`, el preflight read-only volvió a confirmar la identidad Firebase del operador y mantuvo `RECOVERY_EVIDENCE_MISSING` como único bloqueo de escritura. No hubo escrituras productivas.
- **Reconciliación posterior:** PR #323 integró `ADR-SAAS-033`, las Functions server-authoritative para cancelación/completado interno, el cliente por comandos, Rules de solo lectura y pruebas de replay. La CI del PR y la CI post-merge terminaron en verde; `origin/main` quedó en `65f9fa00a1cfaa4eddd5395e7bceeaa9d952218d`. No hubo escrituras productivas.
- **Reconciliación posterior:** el release de `origin/main @ 7d9078f` desplegó y verificó las Rules y las 79 Functions activas, incluyendo las cinco callables de inventario/merma/reservas de PR #322/#323. La evidencia read-only `G-SAAS-02-POS-REMEDIATIONS-RELEASE-2026-08-15.md` confirma CI/Vercel/Rules/Storage PASS; smoke productivo y recovery permanecen pendientes. No se escribieron documentos del tenant.
- **Reconciliación posterior:** PR #326 integró la observación read-only del schedule de recovery y de la ventana inicial del primer backup en `origin/main @ c2ff8855d2564972886d0f4f9bb296f5f3035d0e`; su CI post-merge `31869772371` terminó en verde. El schedule diario de 35 días permanece único y sin cambios; aún no existe backup observable, restore aislado ni atestación independiente. La cuenta de servicio local no tiene permisos de backups/restore, por lo que el ensayo requerirá un operador con permisos de recovery. No hubo escrituras productivas.

- **Progreso:** PR #246 integró M1; PR #247 sincronizó el estado del Goal; PR #248 integró el gate read-only de certificación para tenants en Trial; PR #249 reconcilió el estado vivo; PR #250 registró la evidencia read-only de producción; PR #251 reconcilió la evidencia y la documentación posterior al merge; PR #252 y #253 sincronizaron el estado vivo; PR #256 publicó la evidencia del catálogo anual y alineó el runbook; PR #257 aceptó ADR-SAAS-029; PR #258 materializó la relación contractual append-only y actualizó los consumidores; PR #260 integró el lifecycle anual server-side: confirmación manual de pago ligada a la relación, recibo con snapshot, vencimiento, scheduler, idempotencia y runbook operativo. PR #264 integró la evidencia contractual anual, PR #265 reconcilió el estado del Goal, PR #266 integró la auditoría global del POS y PR #267 reconcilió nuevamente el Goal con el merge de #266. PR #269 integró el preflight read-only de transición y su evidencia. PR #270 reconcilió el Goal después de ese merge. PR #271 reconcilió la evidencia posterior al merge sin cambiar runtime. PR #272 reconcilió el estado del Goal después del merge de #271. PR #273 integró el recolector read-only de evidencia de release y su runbook. PR #274 reconcilió el estado posterior al merge de #273. PR #275 alineó la evidencia final con `main`. PR #276 reconcilió la evidencia final post-merge sin cambiar runtime. PR #278 integró la observación read-only de Rules, Storage y recovery; su CI completa, E2E, Vercel y CI post-merge quedaron en verde. PR #279 registró la verificación postdeploy de Rules y Storage. El deploy controlado posterior sincronizó Rules y Storage con `main @ a644d1d`, como registra la evidencia postdeploy. PR #280 integró el mapa Function → hash y cerró la reconciliación por Function con 74 Functions activas en Node.js 22. PR #281 registró la evidencia de reconciliación de Functions posterior al merge. PR #282 incorporó `ADR-SAAS-031` en estado Propuesto para resolver la política de recovery productivo. PR #284 publicó la evidencia final read-only y el preflight contra el release observado. PR #285 reconcilió la trazabilidad del Goal después del merge de #284, sin cambios de runtime. PR #286 estabilizó las referencias de evidencia posteriores al merge, sin cambios de runtime ni de producción. PR #287 reconcilió la trazabilidad del Goal después del merge de #286, sin cambios de runtime ni de producción. PR #294 integró la prueba end-to-end de la secuencia post-vencimiento del Trial histórico, sin cambios de runtime ni de producción. Los gates pendientes siguen siendo smoke productivo y recovery verificable. Café Atrato conserva el Trial mensual histórico y todavía no existe relación anual materializada en producción.
  PR #333 integró la corrección del verificador de restore, la evidencia del ensayo aislado y la reconciliación de ADR-SAAS-031; quedó fusionado en `origin/main @ 6b6a54df3216abd5c42c2bd3f5d2c5ad70d4ef4f` con CI post-merge `31879879743` en verde. Recovery independiente queda PASS; smoke productivo, autenticación real del operador, transición contractual y Trial anual siguen pendientes. No hubo escrituras del tenant.
- PR #334 reconcilió el estado del Goal después del merge de #333 y quedó fusionado en `origin/main @ 6b00fd9f180754a381367529d82a9e12509aeb0e`, sin cambios de runtime ni escrituras productivas. La evidencia read-only del SHA vivo confirma CI, Vercel, 79 Functions Node.js 22, Rules, Storage y punto de recovery en PASS; el smoke autenticado continúa MISSING.
- PR #335 alineó la trazabilidad del Goal con el SHA vivo y quedó fusionado en `origin/main @ c25960e64cf1841abd19fc3f2fa609f450444ee6`; su CI post-merge `31882714342` terminó en verde. No cambió runtime ni produjo escrituras productivas.
- PR #336 dejó la referencia del siguiente paso basada en el SHA vivo resuelto al ejecutar el preflight y quedó fusionado en `origin/main @ 7d39e73277e8a9a8a7017a192b7e5a30a66273d9`; su CI post-merge `31883902120` terminó en verde. No cambió runtime ni produjo escrituras productivas.
- PR #342 corrigió la selección del operador del preflight para exigir coincidencia con el UID Firebase autenticado. Quedó fusionado en `origin/main @ cbb6004ebb8b17d182c10e5d528e6918a3af4bd1`; la CI post-merge `31933806981` terminó en verde. La evidencia read-only vigente confirma `OPERATOR_AUTHENTICATION_CONFIRMED`; no hubo escrituras productivas.
- Auditoría funcional read-only contra `origin/main @ cbb6004`: ventas, inventario de productos/insumos y Kardex, recetas y consumo de insumos, cocina/KDS, salón, compras, turnos y arqueo, mermas, finanzas, gastos, cuentas de cobro, clientes, reportes, permisos y configuración tienen consumidores tenant-aware y servicios reales. Las certificaciones de emulador `P0-06` (turnos/arqueo), `P1-02` (recetas/modificadores) y `P1-04` (salón/cocina) pasaron, al igual que typecheck, build de aplicación, build de Functions y lint. Esto certifica el código y el aislamiento; no sustituye el smoke autenticado de Café Atrato.
- Divergencia funcional/comercial detectada: el catálogo contractual anual vigente materializa nueve capacidades (`sell`, `inventory`, `purchases`, `clientes`, `finanzas`, `reservas`, `waste`, `shifts`, `cuentas_cobro`). `recipes`, `kitchen`, `salon`, `reports`, `gastos`, `permissions`, `settings` e `historial` existen en el producto, pero no forman parte de esas nueve capacidades y por ello no se habilitan automáticamente en el tenant. Ampliar la oferta requiere una decisión de Product Owner y su ADR/actualización contractual; no se cambia silenciosamente durante el Trial histórico.
- **Estado:** ACTIVO.
- PR #349 corrigio el indice compuesto faltante para Finanzas (`transacciones_financieras`: `empresaId ASCENDING`, `fecha DESCENDING`). Quedo fusionado en `origin/main @ 2cc04ca8fef83e4545e7a7dc5fa5702336fd6018` con CI y Vercel en verde. El indice se desplego en `micafe-pos`, alcanzo estado `READY` y la consulta equivalente del PWA respondio sin `FAILED_PRECONDITION`; no se modificaron documentos ni el Trial.
- PR #353 quedó fusionado en `origin/main @ 1448e03fa5210ad857881b1af94997aff62f1636`. El corte cerró la autoridad server-side de precio, nombre, código, costo, categoría, modificadores, impuestos, pago y estado en la confirmación fiscal; rechazó snapshots cliente obsoletos o manipulados, preservó la rama interna de Wompi bajo sus precondiciones y añadió pruebas adversariales. La CI del PR terminó en verde y no hubo escrituras productivas. Este merge cubre el subcorte fiscal de P0-03; la certificación integral de venta, inventario y tesorería continúa pendiente.
- **Post-merge:** PR #322 quedó fusionado en `origin/main @ 70d2035` tras CI y Vercel verdes; el cutover server-authoritative de inventario, ajustes y mermas quedó integrado sin escrituras productivas. PR #323 quedó fusionado en `origin/main @ 65f9fa0`; reservas internas y agenda quedaron bajo Functions server-authoritative, Rules de solo lectura y saga DEMO idempotente, con CI post-merge verde.
  PR #333 quedó fusionado con recovery verificado; la siguiente unidad técnica es obtener una cuenta/ventana segura para el smoke productivo autenticado y repetir el preflight contra el SHA vivo. No se adelantan nuevas capacidades fuera de G-SAAS-02.
- PR #334 quedó fusionado como reconciliación documental del Goal; `origin/main` actual es `6b00fd9f180754a381367529d82a9e12509aeb0e` y no alteró el runtime observado.
- PR #335 quedó fusionado como reconciliación documental del Goal; `origin/main` actual es `c25960e64cf1841abd19fc3f2fa609f450444ee6` y su CI post-merge quedó en verde.
- PR #375 cerró ADR-SAAS-037: lectura global de perfiles aislada por tenant, Rules sin listados de `usuarios`, endpoint backend mínimo para administradores y pruebas de aislamiento. Quedó fusionado en `origin/main @ 6f61437b4932bc5e650f1690f82d1981c1e35593`; CI post-merge `34637120894` terminó en verde. Security re-scan y Recovery emulator (`14/14` pruebas unitarias y `e2e:p0-10`) pasaron; no se realizaron escrituras productivas.
- PR #336 quedó fusionado como reconciliación documental del Goal; su CI post-merge quedó en verde y no alteró el runtime observado.
- **Siguiente trabajo autónomo:** continuar con el siguiente blocker P0/P1 independiente —primero aislamiento tenant de identidad/usuarios y después certificaciones operativas— sin esperar la activación de Wompi. El smoke productivo y la transición contractual de Café Atrato permanecen separados y bloqueados hasta disponer de ventana, autorización y evidencia externa; no abrir trabajo de MT-U10, MT-U11, Sede, referidos u offline.
- **PR completados:** #246, #247, #248, #249, #250, #251, #252, #253, #256, #257, #258, #260, #262, #263, #264, #265, #266, #267, #269, #270, #271, #272, #273, #274, #275, #276, #278, #279, #280, #281, #282, #284, #285, #286, #287, #289, #290, #291, #292, #294, #296, #298, #299, #300, #301, #303, #305, #307, #309, #311, #313, #315, #317, #318, #322, #323, #326, #334, #335, #336, #342, #353.
- PR #349 queda añadido a los PR completados: indice descendente de Finanzas desplegado y verificado en estado `READY`, sin escrituras de documentos ni cambios del Trial.
-  PR #333 queda añadido a los PR completados: recovery aislado ejecutado y verificado con destino separado, integridad mínima, RPO/RTO medidos y documentación de ADR-SAAS-031; la raíz de Café Atrato permanece intacta.
- **Siguiente PR esperado para el track externo:** conseguir una cuenta/ventana segura para el smoke productivo autenticado y repetir el preflight read-only contra el SHA vivo de `origin/main`, resuelto nuevamente al ejecutar el preflight. Después, y solo con ventana histórica resuelta, recovery PASS y todos los gates restantes en PASS, ejecutar el cierre canónico aprobado, materializar la relación ANUAL de 30 días de Café Atrato, activar sus nueve capacidades y publicar la evidencia. No se autoriza ninguna escritura de tenant mientras el smoke autenticado siga pendiente.
- **Milestone activo:** `M2 — Provisioning y onboarding`.
- **Epic activo:** `E2.1 — Tenant de referencia`; `E2.2 — Configuración inicial` queda autorizado en paralelo únicamente para el corte técnico reusable de Bodega MVP-1, sin crear ni configurar el tenant real.


## Identidad estable

- **Goal:** `G-SAAS-01`
- **Resultado:** operar comercialmente el SaaS multi-tenant con un contrato anual manual, Trial controlado, lifecycle server-side, evidencia contractual inmutable y el plano de operadores autorizado, sin ampliar el alcance aprobado.
- **Estado:** COMPLETADO
- **Inicio formal:** 2026-08-12
- **Rama base al adoptar:** `main @ 6ded075`
- **Fuente de alcance:** `G-SAAS-01-PRODUCT-DECISION-RESOLUTION.md`, aprobada por el Product Owner y conservada en este repositorio.

## Alcance aprobado

MT-U9 queda limitado a la operación comercial inicial del plan inclusivo:

- cobro anual manual confirmado únicamente por un operador SaaS autorizado;
- nueva versión `ANUAL` de `mvp_comercial`, preservando intacta la versión mensual histórica;
- snapshot contractual inmutable de cada nueva Suscripción, con identidad y versión del Plan, código, periodicidad, precio, moneda, capacidades, límites, una Sede conceptual, fiscalidad opcional y fechas contractuales;
- Trial de 30 días, sin cambio de Plan durante Trial y suspensión inmediata al finalizar sin pago confirmado;
- reactivación mediante confirmación manual y periodo anual calculado server-side;
- cancelación programada al final del periodo pagado, sin pérdida anticipada de acceso;
- sin archivado ni eliminación automática de tenants o datos;
- catálogo canónico de capacidades: `sell`, `inventory`, `purchases`, `clientes`, `finanzas`, `reservas`, `waste`, `shifts`, `cuentas_cobro`.

Fuera de alcance: billing automático, Wompi como billing SaaS, Sede técnica,
múltiples Sedes, MT-U10, MT-U11, límites cuantitativos, overages, paquetes de
facturación electrónica, referidos, offline, notificaciones y eliminación
automática de datos.

## Milestone y Epics

### MT-U9 — Contrato y operación comercial inicial — COMPLETADO

| Epic | Resultado | Estado |
|---|---|---|
| E9.1 Contrato comercial y snapshot | Product Decision preservada, ADR-SAAS-028 aceptado y contrato de Suscripción versionado sin mutación retroactiva. | COMPLETADO |
| E9.2 Plan anual y Trial | `mvp_comercial` conserva su versión mensual y obtiene versión `ANUAL`; Trial de 30 días sin cambio de Plan ni gracia. | COMPLETADO |
| E9.3 Cobro y lifecycle manual | Confirmación anual manual, reactivación server-side, suspensión por vencimiento y cancelación al final del periodo. | COMPLETADO |
| E9.4 Operación y certificación | Panel de operadores, auditoría, Rules, pruebas y evidencia de la operación comercial inicial. | COMPLETADO |

## Definition of Done de G-SAAS-01

El Goal solo termina cuando E9.1–E9.4 están implementados o certificados,
documentación y ADR están alineados, las pruebas y auditorías pasan, la CI de
`main` está verde y el contrato anual puede operarse sin billing automático,
sin mutar snapshots históricos y sin ampliar MT-U9.

## Estado vivo

- **Progreso:** PR #243 aceptó e integró el contrato y ADR-SAAS-028; PR #244 implementó E9.1–E9.4 y quedó integrado en `main @ ca2c20c`. La CI post-merge quedó verde con tipos, builds, Rules, Functions, Emulator y E2E. La oferta anual queda fijada en `1.800.000 COP` y la versión mensual histórica permanece intacta.
- **Estado:** COMPLETADO.
- **PR completados:** #243, #244.
- **Siguiente PR esperado:** ninguno para MT-U9; la activación de la oferta en un entorno concreto es una operación manual mediante los comandos canónicos y no una migración automática.
- **Milestone activo:** ninguno; `MT-U9 — Contrato y operación comercial inicial` está COMPLETADO.
- **Epic activo:** ninguno; `E9.1`–`E9.4` están COMPLETADOS.

## Baseline histórica

El contenido que sigue conserva la evidencia histórica de `G-MVP-01`. Sus
Milestones, Epics, PR y estados no son trabajo pendiente ni autorización para
ampliar el nuevo Goal.

## Identidad estable

- **Goal:** `G-MVP-01`
- **Resultado:** Cualquier tenant puede operar la primera versión comercial del SaaS de forma segura, íntegra, recuperable y reusable; Café Atrato permanece como primer tenant de referencia.
- **Estado:** COMPLETADO
- **Inicio formal:** 2026-08-01
- **Rama base histórica al adoptar:** `main @ 0958181`
- **Fuente de alcance inicial:** `BACKLOG-EJECUTABLE-MVP-CAFE-ATRATO.md`, prioridad P0.

## Estado actual post-MVP (2026-08-11)

- **ACTUAL:** `G-MVP-01` está COMPLETADO en la línea base funcional de cierre del MVP (`main @ 65a9fb85d9159eb949ffaf18c5a99ed6377b1554`). La reconciliación documental posterior quedó integrada por PR #241.
- **ACTUAL:** M1, M2, M3 y M4/E4.2 están COMPLETADOS; la CI post-merge de `main` está verde.
- **ACTUAL:** B3-026/B3-027 están COMPLETADOS. El cierre productivo autorizado eliminó únicamente los cuatro objetivos allowlisted y no requiere nuevas ejecuciones.
- **ACTUAL:** Web/PWA es la única superficie soportada. Electron/P0-08 está RETIRADO; sus referencias se conservan solo como historial.
- **ACTUAL:** no existe Milestone, Epic ni PR funcional activo del Goal. ADR-SAAS-036 autoriza únicamente un corte independiente de remediación de seguridad P1-09 bajo `M3 / E3.2`; no activa Wompi, no reabre el alcance funcional y no cambia el siguiente PR operativo. Fiscalidad/DIAN y la validación física de hardware siguen condicionadas; notificaciones y offline siguen en backlog.
- **Reconciliación P1-09:** PR #351 quedó fusionado en `origin/main @ 96a1a3c32ab5d547a00a93e9df686c7e73e02258`; la CI post-merge `32592546684` y Vercel terminaron en verde. El scan Codex Security post-merge no encontró regresiones del corte y separó un MEDIUM preexistente en `usuarios`. La capacidad continúa deshabilitada y bloqueada para activación por falta de Function desplegada, secretos/bindings, WAF, readiness fiscal/tesorería y smoke productivo. No hubo pagos ni escrituras productivas.

La cronología y los estados intermedios que aparecen más abajo son **HISTÓRICOS** y se conservan como evidencia de decisiones, implementaciones y cierres. No deben interpretarse como trabajo pendiente ni como autorización para abrir una nueva fase.

## Alcance del Goal

Incluye los resultados necesarios para que el SaaS pueda venderse a múltiples
tenants y para certificar, cuando corresponda, el canal de cada tenant:

- tenant, Trial, acceso y configuración operativa certificados;
- ventas DEMO durante Trial y readiness fiscal condicional para operación FISCAL;
- venta, inventario, compras y tesorería bajo autoridad de servidor consistente;
- cobros, anulaciones, cuentas financieras, cuentas por cobrar y turnos certificados;
- impresión y canal de caja productivo cuando el tenant lo requiera;
- recuperación de Firestore comprobada;
- prueba integral y preparación de la primera versión comercial.

P1, P2 y P3 permanecen en backlog salvo aprobación explícita de cambio de
alcance. El portal SaaS ya integrado se considera parte de la baseline técnica;
su existencia no autoriza nuevas ampliaciones fuera del MVP. Café Atrato se
utiliza como tenant de referencia, pero no define la arquitectura ni la oferta.

Los Milestones M1–M4 reorganizan la prioridad del MVP reusable. P0-02 conserva
la capacidad fiscal condicional para operación FISCAL/productiva, mientras
ADR-SAAS-020 habilita la operación DEMO no fiscal sin datos del cliente ni
escrituras productivas.
ADR-SAAS-021 admite P0-12 como trabajo del núcleo transaccional y mantiene la
autoridad única server-side para compras.
ADR-SAAS-022 acepta un catálogo mínimo tenant-aware de proveedores para P1-03,
sin crédito, cuentas por pagar, fiscalidad, migraciones ni dependencia de Café
Atrato.

ADR-SAAS-023 acepta la frontera server-authoritative para operaciones de salón
y cocina, con idempotencia, concurrencia segura y máquina de estados válida;
su implementación P1-04 quedó integrada en `main` mediante el PR #192.

La decisión de producto vigente clasifica P0-07/E3.1 como capacidad técnica
COMPLETADA para Web/PWA: el navegador usa el diálogo estándar y el PC aporta el
driver de la impresora. La prueba con un equipo térmico concreto es una validación
operativa posterior y NO BLOQUEANTE. P1-02 ya quedó integrado como certificación
reusable con Emulator, CI y fixtures multi-tenant.

## Milestones y Epics

### M1 — Fundación SaaS y Trial listos para operar — COMPLETADO

Resultado: cualquier tenant puede provisionarse, acceder al Trial y resolver su
configuración operativa sin depender de datos fiscales reales.

| Epic | Resultado | Backlog | Estado |
|---|---|---|---|
| E1.1 Tenant operativo | Empresa, administrador, membresía, claims, configuración, módulos y espacios certificados. | P0-01 | COMPLETADO |
| E1.2 Readiness fiscal | Capacidad opcional de identidad, impuestos, numeración y asignación cuando un tenant decide operar FISCAL/DIAN. | P0-02, P0-09 | CONDICIONAL / NO BLOQUEANTE |

### M2 — Núcleo transaccional íntegro — COMPLETADO

Resultado: venta, stock, tesorería, cuentas y turnos mantienen sus invariantes ante operación y reintento.

| Epic | Resultado | Backlog | Estado |
|---|---|---|---|
| E2.1 Venta server-authoritative | La segunda fase de venta no depende de transacciones críticas del cliente. | P0-03 | COMPLETADO |
| E2.2 Compatibilidad financiera | Todas las rutas usan cuentas válidas del tenant sin IDs históricos funcionales. | P0-05 | COMPLETADO |
| E2.3 Cobro y anulación | Efectivo, transferencia, mixto, crédito y anulación certificados sin duplicados. | P0-04 | COMPLETADO |
| E2.4 Turnos y arqueo | Apertura, relevo, cierre ciego y movimientos coinciden. | P0-06 | COMPLETADO |
| E2.5 Compras e inventario operativos | Compra, ledger de inventario, costo y efecto financiero se confirman bajo autoridad única server-side. | P0-12, P1-01, P1-03 | COMPLETADO |

### M3 — Canal productivo y recuperación — COMPLETADO

Resultado: el canal de caja acordado imprime, se distribuye cuando aplique y puede recuperarse de una pérdida controlada.

| Epic | Resultado | Backlog | Estado |
|---|---|---|---|
| E3.1 Impresión física | Venta y reimpresión generan tickets Web/PWA compatibles con 58/80 mm; la validación con hardware concreto es operativa y no bloqueante. | P0-07 | COMPLETADO |
| E3.2 Distribución de caja | Web/PWA es la única superficie soportada; Electron queda retirado. | P0-08 | COMPLETADO |
| E3.3 Recuperación | Restauración Firestore comprobada y documentada. | P0-10 | COMPLETADO |
| E3.4 Recuperación de acceso | Administrador y operadores recuperan credenciales mediante autoridad server-side, activación segura, auditoría e idempotencia. | P0-11 | COMPLETADO |

### Línea paralela aprobada — núcleo POS reusable — COMPLETADO

Resultado: las variantes de producto que consumen insumos mantienen sus
snapshots comerciales, inventario e idempotencia bajo la autoridad server-side,
sin depender de hardware, fiscalidad ni producción.

| Epic | Resultado | Backlog | Estado |
|---|---|---|---|
| E2.6 Recetas y modificadores | La venta DEMO con receta y modificadores conserva el snapshot comercial y descuenta los insumos correctos de forma tenant-aware. | P1-02 | COMPLETADO |

### Línea paralela — operaciones de salón — COMPLETADA

Resultado propuesto: salón, cuentas múltiples, comandas y cocina operan de forma
concurrente, tenant-aware e idempotente, reutilizando la autoridad server-side
existente y sin depender de hardware ni de datos fiscales reales.

| Epic | Resultado | Backlog | Estado |
|---|---|---|---|
| E2.7 Salón y cocina | Certificación reusable de cuentas, mesas, comandas y transiciones de cocina. | P1-04 | COMPLETADO |

### M4 — Certificación comercial — COMPLETADO

Resultado: la cadena venta → inventario → caja → turno → ticket → recuperación pasa en un entorno representativo, la documentación está alineada y la integración final en `main` está verde.

| Epic | Resultado | Estado |
|---|---|---|
| E4.1 Certificación integral | Evidencia completa del recorrido operativo y decisiones condicionales. | COMPLETADO |
| E4.2 Release readiness | Auditoría final, CI verde y decisión de comercialización Web/PWA con capacidades tenant-specific explícitas. | COMPLETADO |

## Definition of Done del Goal

Este Goal se marca `COMPLETADO` solo cuando:

- todos los Milestones anteriores están cerrados;
- los criterios P0 aplicables están demostrados;
- el canal Web/PWA y la compatibilidad de impresión 58/80 mm están demostrados;
  la validación de hardware concreto queda como actividad operativa no bloqueante;
- la fiscalidad/DIAN está documentada como capacidad tenant-specific condicional,
  sin ser requisito para operar el POS DEMO/operativo;
- arquitectura, ADR, código y documentación coinciden;
- todas las pruebas requeridas y la certificación integral pasan;
- todos los PR tienen auditoría `APROBADO PARA MERGE`;
- la CI de `main` está completamente verde;
- todo el alcance está integrado en `main`;
- el SaaS está listo para una primera operación comercial multi-tenant y Café
  Atrato puede utilizarse como tenant de referencia.

## Estado histórico — G-MVP-01 (no es fuente activa)

> Esta sección solo se actualiza ante un evento oficial: merge de un PR, aprobación de un ADR o cambio de planificación aprobado. Mantén los seis campos; no agregues diarios, narrativas ni listas paralelas durante la implementación.

- **Progreso:** ADR-SAAS-013, ADR-SAAS-014, ADR-SAAS-015, ADR-SAAS-016, ADR-SAAS-017, ADR-SAAS-018, ADR-SAAS-019, ADR-SAAS-020 y ADR-SAAS-021 aceptados; PR #157 integrado en `main @ 6df0c75` con `CrearSuscripcionTrial`, verificador read-only y smoke E2E reutilizable; PR #159 integrado en `main @ 2a0d508` con el plan SaaS genérico `mvp_comercial` y su validación local reusable; PR #161 integrado en `main @ 43d1faf` con la resolución canónica de capacidades del Plan para la configuración B1; PR #163 integrado en `main @ dbe7c41` con el smoke E2E de P0-01 alineado al Plan, validación de PWA/POS y exclusión de `shifts`; PR #165 integrado en `main @ 32c7aa1` con la Fase 2 de ventas server-authoritative, idempotencia, auditoría, transacción Admin SDK y prueba E2E local; PR #167 integrado en `main @ 0ac5b23` con la eliminación de la escritura financiera legacy desde cliente, inicialización financiera solo lectura y smoke E2E de Finanzas en PWA y Backoffice; PR #168 integrado en `main @ 4297457` con la certificación manual de P0-01, evidencia productiva read-only y cierre de E1.1; PR #170 integrado en `main @ 341b4fe` con ventas DEMO no fiscales durante Trial, elegibilidad reusable, autoridad server-side, idempotencia, auditoría, Fase 2 operativa y separación de evidencia fiscal; PR #172 integrado en `main @ 0df10d3` con `shifts` incorporado al plan SaaS genérico `mvp_comercial`; PR #174 integrado en `main @ f7ccf60` con ADR-SAAS-017 aceptado y P0-11/E3.4 incorporado a la planificación; PR #175 formaliza ADR-SAAS-018, cuya implementación de notificaciones queda para un PR posterior separado; PR #176 integrado en `main @ b9e969d` con recuperación segura de credenciales de administrador y operadores, activación temporal one-shot, revocación de sesiones, evidencia fuera de banda, auditoría e idempotencia; PR #178 integrado en `main @ 714aebd` con ADR-SAAS-019 aceptado y sus invariantes canónicas de cuentas; PR #179 integrado en `main @ ac0e0cd` con resolución financiera tenant-aware por `empresaId + claveOperativa`, rechazo de IDs físicos, aislamiento, idempotencia, auditoría y pruebas reutilizables; PR #181 integrado en `main @ d2571a1` con certificación reusable en Emulator del ciclo multi-tenant de turnos, venta DEMO, egreso, faltante, sobrante, relevo, cierre, replay y evidencia en CI; PR #182 integrado en `main @ c15adeb` con exportación/importación separadas de Firestore y Auth Emulator, fixtures de dos tenants, login restaurado, huella íntegra, aislamiento multi-tenant y evidencia de restauración en CI; PR #183 integrado en `main @ 55bc16e` con liquidación server-authoritative de cuentas por cobrar, idempotencia, auditoría, separación DEMO/FISCAL y reversión auditable; en producción, el plan, el Trial de 30 días y los ocho módulos aprobados están materializados; P0-01 está certificado, la ruta DEMO está validada localmente y su verificador automatizado, smoke local y evidencia manual están en PASS. P0-02 sigue condicionado a datos fiscales reales; P0-04/E2.3 está integrado y no requiere datos fiscales reales ni escrituras productivas para su alcance DEMO; P0-06/E2.4 y P0-10/E3.3 están completados. P0-07/E3.1 tiene el transporte técnico integrado y requiere hardware real y P0-08/E3.2 depende de la decisión de canal y P0-07, mientras P0-09 depende de P0-02 y la decisión fiscal. PR #184 integrado en `main @ 7ceffda` con transporte reutilizable de impresión para venta y reimpresión, fallback PWA, formatos 58/80 mm, reimpresión DEMO segura y escape HTML. El transporte técnico queda integrado; la certificación física de P0-07/E3.1 sigue requiriendo hardware real. PR #185 integrado en `main @ 360d9b4` con la sincronización del estado `BLOQUEADO` de E3.1 y su condición externa.
  PR #211 integrado en `main @ 3c27a13` tras auditoria `APROBADO PARA MERGE`, CI completamente verde y Vercel verde; E4.2-CI-001 convierte Operator Portal y R1-A Web/PWA en gates obligatorios, genera evidencia reusable y mantiene reservas/Wompi y los gates externos fuera de alcance.
  PR #212 integrado en `main @ 86221c6` tras auditoria `APROBADO PARA MERGE`, CI completamente verde y Vercel verde; B3-A amplía el inventario dry-run read-only de Eventos legacy con referencias y objetos Storage, evidencia determinista con hashes y sin tokens crudos, detección de assets compartidos y huérfanos, y verificación Emulator sin escrituras.
- **Estado:** COMPLETADO.
> **Reconciliación histórica (2026-08-12):** la mención anterior de P0-08/E3.2 como dependiente de canal o hardware queda supersedida por la decisión Web/PWA-only y PR #224; P0-08 no es trabajo ejecutable. B3-027 está cerrado y sus evidencias fueron reconciliadas por PR #238/#239.
> La fuente de verdad posterior a la decisión de producto es la clasificación vigente documentada al final de esta sección: la capacidad técnica del MVP Web/PWA está completa; la validación física de impresión es operativa y no bloqueante; fiscalidad/DIAN es tenant-specific y condicional; reservas/Wompi queda en backlog futuro.
  PR #209 integrado en `main @ 6f51ce5` tras auditoria `APROBADO PARA MERGE` y CI completamente verde; alinea el contrato y la evidencia de E4.2, cierra los seguimientos ya resueltos de Storage y del plan maestro, y mantiene como pendientes reales las superficies no cubiertas y los gates externos.
  PR #211 integrado en `main @ 3c27a13` con E4.2-CI-001; Operator Portal y R1-A Web/PWA quedan cubiertos por CI como release gates obligatorios, con evidencia reusable y sin escrituras productivas.
  E4.2 registra como completada la ejecución productiva controlada de B3-027: el preflight final confirmó `safeToExecute=true`, el recovery fue verificado antes de borrar y el journal registra exactamente cuatro targets `ELIMINADO`. La evidencia externa conserva plan, recovery, journal y hashes; el asset excluido permanece intacto.
  El release gate de E4.2 está cerrado para el MVP Web/PWA; Storage, el plan maestro y las suites de aislamiento siguen siendo barreras contra regresiones.
  PR #205 quedo integrado en `main @ 87bd651` tras auditoria `APROBADO PARA MERGE` y CI completamente verde. E4.2-SEC-002A actualiza `next` a 16.3.0 y deja las vulnerabilidades productivas criticas y altas en cero; permanecen siete moderadas de cadenas legacy de uuid/tooling, documentadas fuera de alcance por requerir cambios mayores incompatibles.
  PR #203 quedo integrado en `main @ e881d2b` tras auditoria `APROBADO PARA MERGE` y CI completamente verde. PR #205 completo la actualizacion de Next a 16.3.0. E4.2-SEC-002 queda mitigado mediante actualizaciones compatibles reproducibles en `package-lock.json`; permanecen documentados los riesgos residuales de cadenas legacy de tooling.
  PR #197 quedó integrado en `main @ b3098ce` con B2 de Eventos tenant-aware: resolución pública server-side `slug → empresaId`, lectura únicamente de eventos activos del tenant resuelto, exclusión de legacy sin `empresaId`, aislamiento multi-tenant, integración en landing, casos negativos y certificación Emulator/CI.
  PR #187 quedó integrado en `main @ fae007a` tras auditoría `APROBADO PARA MERGE` y CI completamente verde.
  PR #186 quedó integrado en `main @ 50c3866` con compras server-authoritative, snapshots comerciales, ledger, costo, inventario, efecto financiero, idempotencia, auditoría y CI completamente verde.
  PR #188 quedó integrado en `main @ 6298e81` con ADR-SAAS-022 aceptado para el catálogo tenant-aware de proveedores y sus invariantes de snapshots, estado enum y desactivación segura.
  PR #189 quedó integrado en `main @ 119e898` con el catálogo tenant-aware reusable de proveedores, estado enum, aislamiento Rules, resolución por `empresaId + proveedorId`, snapshots históricos, idempotencia de compras y desactivación segura sin mutación de históricos.
  PR #190 quedó integrado en `main @ 9e58ef4` con la certificación reusable de P1-02/E2.6: snapshot de receta y modificadores, consumo transaccional de insumos, ledger, auditoría, idempotencia y aislamiento multi-tenant en Emulator/CI; la corrección de orden transaccional no cambió la autoridad server-side ni las Rules.
  PR #191 quedó integrado en `main @ 09688c1` con P1-07: CI como release gate, lint ejecutable, preflight seguro de Auth/Firestore/Functions Emulator, suites operativas integradas y smoke E2E P0-01 con evidencia; ADR-SAAS-023 quedó aceptado.
  PR #192 quedó integrado en `main @ 86d97d1` con P1-04/E2.7: operaciones de salón y cocina server-authoritative, tenant-aware, idempotentes, transaccionales, auditadas y con máquina de estados sin regresiones; las escrituras directas del cliente permanecen denegadas por Rules.
  PR #193 quedó integrado en `main @ 67c873d` con E4.1: certificación integral reusable del núcleo SaaS/POS en Emulator/CI, evidencia JSON automática, aislamiento multi-plataforma de emuladores y registro explícito de gates externos pendientes.
  PR #194 quedó integrado en `main @ 91d9e5b` con E4.2: auditoría de release readiness, contrato y runner de evidencia solo lectura, CI conectado, decisión de release CONDICIONAL y registro de cinco seguimientos técnicos y seis gates externos pendientes. ADR-SAAS-024 fue aceptado con el modelo de Storage completamente tenant-aware; su ejecución queda separada en PR A / P2-03 (Storage) y PR B posterior (Eventos tenant-aware), sin mezclar fronteras ni modificar Firestore en PR A.
   PR #195 quedó integrado en `main @ f5200ab` con PR A / P2-03: contrato tenant-aware de Firebase Storage, `storage.rules` deny-by-default, aislamiento por `empresaId`, rutas nuevas para productos y assets públicos, Storage Emulator/CI, evidencia automática y cierre del seguimiento de Storage de E4.2. ADR-SAAS-025 fue aceptado y PR #196 quedó integrado en `main @ 6428f93` con B1: contrato Firestore tenant-aware de Eventos, aislamiento administrativo por tenant, consultas filtradas, servicio, UI administrativa, índice y pruebas multi-tenant. PR #197 quedó integrado en `main @ b3098ce` con B2: lectura pública contextualizada por slug, resolución server-side, aislamiento multi-tenant, exclusión de legacy, integración de landing y certificación Emulator/CI. PR #199 quedó integrado en `main @ 7af0c2b` con B3-A: inventario legacy read-only, manifiesto de mapeos explícitos, clasificación determinista, evidencia con hash y certificación Emulator/CI sin escrituras. PR #201 quedó integrado en `main @ 5ac0ec7` con B3-B: backfill idempotente y transaccional solo en Emulator, preservación de snapshots, replay no-op, aislamiento de conflictos y evidencia automática sin escrituras productivas. PR #207 quedó integrado en `main @ 4e3151a` con soporte de Application Default Credentials para ejecutar B3-A read-only contra un proyecto configurado, además de estabilización del smoke P0-01/E4.1; no se realizaron escrituras productivas. El cierre productivo de B3-027 se completó posteriormente mediante el operador autorizado y quedó documentado por PR #235; la preparación read-only de PR #207 se conserva como antecedente histórico.
 - **PR completados:** PR #147, PR #149, PR #151, PR #153, PR #155, PR #157, PR #159, PR #161, PR #163, PR #165, PR #167, PR #168, PR #170, PR #172, PR #174, PR #175, PR #176, PR #178, PR #179, PR #181, PR #182 y PR #183, PR #184, PR #193, PR #194, PR #195, PR #196, PR #197, PR #199, PR #201, PR #203, PR #204, PR #205 y PR #207, PR #224, PR #226, PR #229, PR #230, PR #231, PR #232, PR #233, PR #235 y PR #236 — incluye B3-B de Eventos tenant-aware con backfill Emulator-only, idempotencia, preservación de snapshots y evidencia sin escrituras productivas, además del cierre productivo B3-027 exacto y documentado. El cierre productivo de B3 queda cerrado; los gates externos restantes continúan explícitos.
  PR #186 actualizó el contrato de compras y quedó integrado en `main @ 50c3866`; PR #187 quedó integrado en `main @ fae007a` con la primitiva canónica reusable del ledger para venta, compra, ajustes y mermas, apertura lazy, secuencia, saldo, replay, aislamiento tenant-safe y certificación de Rules. PR #189 quedó integrado en `main @ 119e898` con el catálogo tenant-aware reusable de proveedores y la integración segura con compras.
  PR #188 quedó integrado en `main @ 6298e81` con ADR-SAAS-022 aceptado; el catálogo tenant-aware de proveedores y la integración de compras forman el alcance de P1-03.
  PR #189 quedó integrado en `main @ 119e898`; P1-03 y E2.5 quedan completados.
  PR #211 queda añadido a los PR completados: E4.2-CI-001 integra Operator Portal y R1-A Web/PWA como gates obligatorios, con evidencia automatica, aislamiento de emuladores y sin escrituras productivas.
  PR #212 queda añadido a los PR completados: B3-A integra el inventario read-only de assets Storage de Eventos, sin inferencia de tenant, sin migración y sin escrituras productivas; CI y Vercel quedaron completamente en verde.
  PR #224 queda añadido a los PR completados como unidad canónica de migración: integra los 14 golden tickets sintéticos de #216 y el retiro definitivo de Electron de #222; CI, E4.1, E4.2, Vercel y el gate post-merge de `main` quedaron en verde.
  PR #226 quedó añadido a los PR completados: ADR-SAAS-026 fue aceptado y el mecanismo de cierre controlado y recuperable de Eventos legacy quedó integrado y certificado en Emulator/CI, con allowlist estricta, journal, recovery, idempotencia y `productionWrites: false`. PR #229 quedó integrado con ADR-SAAS-027 aceptado y el operador productivo independiente B3-027, protegido por proyecto/bucket fijos, manifiesto externo exacto, recovery, journal, precondiciones por objetivo y confirmación interactiva fuera de CI. La ejecución autorizada del 2026-08-11 eliminó exactamente el Evento legacy y los tres assets del allowlist; la evidencia permanece fuera de Git. PR #235 quedó integrado en `main @ 73cacf4` con la corrección de validación JSON del recovery y el cierre técnico/documental de B3-027; PR #236 reconcilió este estado en la documentación y quedó integrado en `main @ 9c725b0`; ambas CI post-merge terminaron en verde. PR #230 quedó integrado como sincronización documental posterior; PR #231 reconcilió el estado de release del dry-run B3-026, PR #232 alineó el SHA vivo del Goal con `main` y PR #233 registró el estado posterior.
  - **Siguiente unidad recomendada:** no existe otra unidad funcional del Goal. Las validaciones físicas, la activación fiscal por tenant y reservas/Wompi son decisiones o actividades posteriores no bloqueantes; notificaciones y offline permanecen en backlog.
  - **Milestone activo:** ninguno; `M1`, `M2`, `M3` y `M4` están COMPLETADOS para el alcance del MVP Web/PWA.
    - **Epic activo:** ninguno. `E4.2 — Release readiness` está COMPLETADO: CI de `main`, Operator Portal, R1-A Web/PWA, E4.1 y el cierre B3-027 están verdes y documentados. `E3.1` está COMPLETADO técnicamente para impresión Web/PWA 58/80 mm; la prueba con hardware físico queda como validación operativa NO BLOQUEANTE. `E1.2/P0-02` y `P0-09` son capacidades fiscales CONDICIONADAS por tenant, y `P1-09` queda en BACKLOG.

 P0-07/E3.1 ya dispone del transporte Web/PWA y de layouts 58/80 mm. El navegador
 usa el diálogo estándar y el PC aporta el driver de la impresora; probar un equipo
 térmico concreto es una validación operativa posterior y NO bloquea el MVP.
P0-12 puede ejecutarse íntegramente con Emulator y conserva separadas las
certificaciones físicas y fiscales.

La provisión productiva aprobada, la verificación automatizada y la evidencia manual de login, resolución del tenant y visibilidad de UI/Rules completan P0-01/E1.1. La ruta DEMO permite evaluar el POS durante el Trial sin datos fiscales ficticios. P0-04/E2.3 quedó integrado sobre la autoridad server-side aprobada por ADR-SAAS-020, sin cambios en Rules, Bootstrap, migraciones ni producción. ADR-SAAS-021, P0-12/E2.5, P1-01 y P1-03 quedaron integrados; compras, proveedores, costos, snapshots e idempotencia están certificados de forma reusable. P0-07/E3.1 está completado técnicamente para Web/PWA 58/80 mm; la validación física de un equipo concreto es operativa y no bloqueante. P0-02/E1.2 y P0-09 quedan condicionados a que cada tenant decida activar fiscalidad.

La línea paralela E2.6/P1-02 quedó integrada sin modificar la autoridad de
ventas ni las Rules: certifica el contrato existente mediante una venta DEMO,
snapshot de receta y modificadores, consumo transaccional de insumos, ledger,
aislamiento tenant e idempotencia. P1-04/E2.7 quedó integrado sobre ADR-SAAS-023
con operaciones de salón/cocina server-authoritative, idempotencia, auditoría,
transacciones y máquina de estados sin regresiones. E4.2 quedó integrado sobre
su runner de readiness, con capacidades condicionales documentadas y sin bloqueos
para el MVP Web/PWA. PR A
/ P2-03 quedó integrado con el contrato seguro de Firebase Storage y su
certificación tenant-aware. B1, B2, B3-A y B3-B de Eventos tenant-aware quedaron integrados bajo ADR-SAAS-025; ADR-SAAS-026 y PR #226 integraron el mecanismo de cierre controlado y recuperable. B3-027 ejecutó después el cierre productivo autorizado de los cuatro targets exactos; el journal, recovery y evidencia externa quedaron verificados, y el asset excluido permanece intacto. PR #235 integró el cierre técnico/documental y la corrección del round-trip JSON del recovery en `main @ 73cacf4`, con CI post-merge verde.
> **Decisión vigente (2026-08-11, tras merge del PR #224):** el producto se distribuye únicamente como Web/PWA. Electron, su empaquetado y P0-08 quedan retirados; las referencias históricas se conservan como trazabilidad y no representan una superficie soportada.
