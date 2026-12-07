# Matriz y preflight IAM — `saas-platform-resources` — staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual por codebase.
- **Base de implementación:** `main@675cc758c7d43e06f38fb454d61e10fcaa618f84`.
- **Alcance:** implementación y piloto sintético solo en `micafe-pos-staging`; no autoriza IAM, Functions ni despliegues en producción, Rules, Storage ni retiro de `roles/editor`.

## Codebase seleccionado

- `firebase.json` declara `saas-platform-resources`, fuente `functions-platform-resources`.
- El codebase exporta exactamente dos callables HTTPS Gen 2 en `us-central1`: `listarRecursosPlataformaSaas` y `consultarAuditoriaPlataformaSaas`.
- La selección continúa el plan por etapas de ADR-SAAS-105. Ambas funciones son parte del Backoffice de plataforma y consultan datos de varias empresas; por ello el permiso IAM de Firestore será a nivel de proyecto y **no** se presenta como aislamiento de tenant. La autorización `PLATAFORMA_CONSULTAR`, la facultad adicional `OPERADORES_GOBERNAR`, las proyecciones de salida y los límites de consulta siguen siendo controles de aplicación obligatorios.
- `functions-platform-resources/src/runtime-identity.ts` permite identidad dedicada únicamente en `micafe-pos-staging`. Emuladores y `demo-*` no reciben identidad cloud; producción y cualquier proyecto concreto no autorizado fallan cerrados.

## Preflight read-only

Las lecturas de Cloud Functions, Service Accounts, roles, bindings y política de auditoría se ejecutaron con `--project` explícito el 2026-12-07. No se crearon recursos ni se cambiaron IAM o tráfico.

| Comprobación | Staging `micafe-pos-staging` (`192423427245`) | Producción `micafe-pos` (`882525811433`) |
| --- | --- | --- |
| Functions activas del codebase | 2: `listarRecursosPlataformaSaas`, `consultarAuditoriaPlataformaSaas` | 2 con los mismos nombres |
| Runtime observado | `192423427245-compute@developer.gserviceaccount.com` | `882525811433-compute@developer.gserviceaccount.com` |
| Revisión observada | `listarrecursosplataformasaas-00003-sur`, `consultarauditoriaplataformasaas-00002-meb` | `listarrecursosplataformasaas-00017-gib`, `consultarauditoriaplataformasaas-00017-hoz` |
| Última actualización observada | `2026-10-23T23:14:41Z` | `2026-12-02T08:49:32Z` y `2026-12-02T13:50:57Z` |
| Cuenta runtime candidata | `saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com`, no existe | No se crea ni se configura en este corte |
| Rol custom candidato | `projects/micafe-pos-staging/roles/saasPlatformResourcesRuntime`, no existe | No se crea ni se configura en este corte |
| Binding de la candidata | No existe | Sin cambios |
| Auditoría de datos Firestore | `DATA_READ` y `DATA_WRITE` activos; `exemptedMembers` vacío | No se cambia |
| Rol compartido de Compute | Conserva `roles/editor` y los bindings actuales para rollback | Sin cambios |

En el proyecto de staging, el rol ya existente `saasTenantProfileRuntime` contiene los cinco permisos propuestos abajo. Esto confirma que cada permiso Firestore está admitido en un rol custom de staging; no se requiere conceder un permiso nuevo ni ampliar otro rol. La lectura global de Policy Simulator sigue incompleta por el error de tipos de recurso no soportados descrito en [el inventario de consumidores](IAM-RUNTIME-PRODUCCION-READONLY-2026-12-07.md), por lo que no se usa para afirmar que sea seguro retirar `roles/editor`.

El runtime de staging es anterior al código de `main`. La rama desplegable debe partir del SHA integrado declarado arriba e incluir solo este codebase; la verificación posterior debe confirmar ese SHA/código y ambas revisiones nuevas.

## Operaciones y permisos justificados por el código

El análisis sigue los dos exports hasta `functions/src/platform/`, `queries.ts`, `tenant-access-detail.ts`, `onboarding/service.ts`, `suscripciones/relacion-vigente.ts` y `audit.ts`.

| Camino | Operaciones de Firestore | Permiso |
| --- | --- | --- |
| Autorizar operador de plataforma | `get` de `saas_operadores/{uid}` | `datastore.entities.get` |
| Listar empresas, planes, suscripciones, operadores, soporte o provisionamientos | Consultas con filtros, orden y límite sobre `empresas`, `planes`, `suscripciones`, `saas_operadores`, `saas_soporte_autorizaciones`, `provisionamientos_empresariales` | `datastore.entities.list` |
| Cursores y expansión de plan/contrato | `get` por ID de cursor, `planes/{planId}/versiones/{version}`, `suscripciones/{empresaId}/relaciones/_vigente` y la relación referenciada | `datastore.entities.get` |
| Detalle de empresa y onboarding | Lecturas directas y queries acotadas sobre `empresas`, `suscripciones`, `configuraciones`, `membresias`, `incorporaciones`, `credenciales_operativas`, `provisionamientos_empresariales`, `numeraciones`, `asignaciones_numeracion` y versiones de plan | `datastore.entities.get`, `datastore.entities.list` |
| Consultar auditoría | Query limitada sobre `saas_auditoria`; `get` del documento cursor si se envía | `datastore.entities.list`, `datastore.entities.get` |
| Denegar operador, operador inactivo, facultad ausente o contexto obsoleto | Transacción: crear obligación en `saas_auditoria_obligaciones`, leer obligación/evidencia, crear evidencia en `saas_auditoria` y actualizar obligación | `datastore.entities.get`, `datastore.entities.create`, `datastore.entities.update` |
| Inicializar Firestore Admin SDK | Acceso al metadato de la base de datos usado por el cliente | `datastore.databases.get` |

Las rutas exitosas de ambas callables son de lectura. La escritura ocurre solo para evidencia de una denegación de autorización. El codebase no declara secretos ni usa Admin Auth, Storage, Scheduler, FCM, Cloud Run, IAM u otros servicios externos. La autenticación del ID token es validada por Firebase; no exige un permiso IAM de Auth Admin para estas funciones.

La instalación fijada por `package-lock.json` reveló dos avisos críticos y siete moderados en dependencias transitivas. Se actualizaron dentro de los rangos existentes; el build del codebase pasó. La nueva lectura `npm audit --omit=dev` reporta cero críticos/altos y seis moderados en `glob`/`minimatch` (vía `google-gax`/`rimraf`) y `uuid` (vía `gaxios`). No se cambió ninguna dependencia directa. Este remanente queda visible para revisión; no se afirma que el árbol esté libre de vulnerabilidades.

## Rol mínimo candidato

El archivo [`iam/saas-platform-resources-runtime-role.yaml`](../../../iam/saas-platform-resources-runtime-role.yaml) contiene únicamente:

- `datastore.databases.get`
- `datastore.entities.get`
- `datastore.entities.list`
- `datastore.entities.create`
- `datastore.entities.update`

No concede `datastore.entities.delete`, permisos de Firebase Auth, Storage, Scheduler, Cloud Run, Secret Manager, IAM ni despliegue. Los permisos de entidades aplican al proyecto Firestore completo: el rol no restringe colecciones. El handler y su autorización server-side no se sustituyen por IAM.

## Criterios para el piloto staging después de integrar el PR

1. Repetir el preflight con el SHA vigente y confirmar que solo se seleccionan estas dos Functions.
2. Confirmar de nuevo `DATA_READ` y `DATA_WRITE` sin miembros exentos; la lectura de configuración no prueba por sí misma que los logs se retengan ni que una petición concreta haya sido auditada.
3. Crear únicamente la cuenta runtime y el rol nombrados aquí, sin claves administradas por usuario; vincular ese rol solo a la cuenta runtime. Conservar `roles/editor` en Compute para rollback.
4. Desplegar solo `functions:saas-platform-resources` desde `main` integrado; comprobar las dos revisiones `READY`, 100 % de tráfico, identidad dedicada, configuración sin secretos y respuestas autenticadas de lectura.
5. Con una sesión autorizada, consultar una lista de recursos sintéticos o de prueba sin abrir fichas de clientes ni exponer contenido en logs. Confirmar que un usuario autenticado sin la facultad requerida recibe `PERMISSION_DENIED`; la ruta de denegación debe conservar su registro de evidencia bajo la nueva identidad.
6. Consultar logs de Cloud Run y Data Access Firestore en una ventana acotada. Atribuir operaciones por identidad/revisión, documentar todo evento no visible y no inferir que ausencia de logs equivale a ausencia de llamadas.
7. Rollback: redeplegar este codebase con su runtime Compute previo mientras `roles/editor` siga presente; comprobar la lectura y denegación, y conservar identidad/rol nuevos hasta verificar que no tengan otros consumidores.

Un permiso denegado, una revisión no lista, una identidad inesperada o datos no sintéticos detiene el piloto. No se amplía el rol de manera automática.

## Validación local previa al PR

- `npm ci --prefix functions-platform-resources --ignore-scripts`: completó con el lockfile.
- `npm run build` en `functions-platform-resources`: `PASS`.
- `git diff --check`: `PASS`.
- No se ejecutaron suites manualmente; CI ejecutará build, discovery, module-load e identidad runtime antes de cualquier merge. No hubo despliegues ni mutaciones IAM en esta etapa.

## Límites

- La matriz no autoriza migrar las dos Functions en producción ni ninguna de las otras codebases.
- No retira `roles/editor`, no modifica Scheduler, build identities, service agents, Rules, Storage, datos de negocio ni aceptación legal.
- No certifica aislamiento tenant por IAM, integridad del historial de auditoría ni retención de logs.
- La cuenta Compute y los seis jobs Scheduler productivos siguen siendo parte del inventario global pendiente; el Policy Simulator no produjo un diff completo.
