# Matriz de permisos — `saas-platform-context` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Base de implementación:** `main@d7cb89895f84a5b6c10398ad9fb9f6d26ac9bd49`
**Proyecto de staging:** `micafe-pos-staging` (`192423427245`)  
**Proyecto de producción:** `micafe-pos` (`882525811433`)  
**Estado:** piloto operativo de staging completado; candidato de producción en la rama `codex/e2-2-iam-platform-context-production`. La migración productiva aún no se ejecutó. Evidencias: [piloto staging](RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md) y [preflight de producción](PREFLIGHT-IAM-SAAS-PLATFORM-CONTEXT-PRODUCCION-2026-12-06.md).

## Alcance observado

El codebase declara una sola callable: `consultarContextoPlataforma`. El
preflight previo al despliegue encontró el runtime predeterminado. Tras el
piloto del 2026-12-06, la Function está `ACTIVE` en `us-central1`, con timeout
60 s y la identidad dedicada de staging. El análisis cubre el camino de
autorización y su registro de denegaciones, no otras codebases o workloads.

## Operaciones y permisos IAM

| Camino | Operación del Admin SDK | Colección | Permiso requerido |
|---|---|---|---|
| Contexto autorizado | Lectura de documento por UID | `saas_operadores/{uid}` | `datastore.entities.get` |
| Autorización denegada | Crear obligación transaccional | `saas_auditoria_obligaciones/{uuid}` | `datastore.entities.create` |
| Emisión de evidencia | Leer obligación y evidencia existente | `saas_auditoria_obligaciones/{uuid}`, `saas_auditoria/{uuid}` | `datastore.entities.get` |
| Emisión de evidencia | Crear evidencia y actualizar obligación | `saas_auditoria/{uuid}`, `saas_auditoria_obligaciones/{uuid}` | `datastore.entities.create`, `datastore.entities.update` |
| Inicialización del cliente Firestore | Acceso a metadatos de base requerido por el SDK | Base Firestore del proyecto | `datastore.databases.get` |

El recorrido del código no llama Admin Auth, Storage, Scheduler, FCM, Secret
Manager, Cloud Run ni APIs de IAM. La autenticación de la callable valida el
token administrado por Firebase; no concede permisos de administración de Auth
al runtime. Firestore Rules no reemplaza los chequeos server-side, porque esta
Function usa Admin SDK.

## Rol mínimo candidato

La definición está en [`iam/saas-platform-context-runtime-role.yaml`](../../../iam/saas-platform-context-runtime-role.yaml):
`datastore.databases.get`, `datastore.entities.get`, `datastore.entities.create`
y `datastore.entities.update`. No incluye `list`, `delete`, acceso a otros
servicios, `roles/editor` ni privilegios de despliegue. El rol personalizado
se creó en staging y se vinculó solo a la cuenta runtime. El smoke autenticado
confirma el camino de lectura autorizado; las escrituras de obligación por
denegación se probaron luego con un operador sintético sin facultad: la callable
devolvió la denegación esperada y su runtime creó/actualizó la obligación y la
evidencia; Cloud Audit Logs atribuyó `create` y `update` concedidos a la SA de
staging. El usuario sintético temporal fue eliminado. El detalle está en el
seguimiento del postflight del piloto.

Identidad creada y vinculada únicamente en staging:
`saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
La identidad productiva prevista, aún no creada, es
`saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com`. La función
falla cerrada para proyectos concretos desconocidos. La matriz, la autorización
operativa y el plan de rollback están revisados antes de crear la identidad o el
binding productivo.

## Criterios del piloto en staging

1. Confirmar que los datos usados son sintéticos y que ningún tenant productivo
   se consulta.
2. Habilitar y comprobar `DATA_READ`/`DATA_WRITE` de Firestore en el audit
   config antes del despliegue; usar solo canarios sintéticos.
3. Crear la cuenta y el rol candidato solo en `micafe-pos-staging`, vincular el
   rol únicamente a la cuenta runtime.
4. Desplegar solo `saas-platform-context`; verificar identidad, revisión lista
   y 100 % de tráfico.
5. Smoke autenticado permitido con sesión de operador ya autorizada. La
   denegación de operador sin facultad se mantiene cubierta por Emulator; no se
   creó una identidad sintética adicional en staging.
6. Revisar logs de servicio y Data Access de Firestore y confirmar que no hubo
   acceso a Auth Admin, Storage ni a producción; si no se puede atribuir un
   evento al runtime, documentar esa limitación sin inferir éxito del audit log.
7. Rollback: volver la callable al runtime Compute previo mientras su binding
   `roles/editor` de staging siga intacto; comprobar ambos flujos y conservar el
   rol/SA nuevos hasta confirmar que no tengan otros consumidores. No se retira
   ningún rol del runtime compartido.

## Resultado del piloto en staging

El postflight del 2026-12-06 está en
[`RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md`](RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md).
Resumen: `DATA_READ`/`DATA_WRITE` quedaron activos; el rol personalizado de
cuatro permisos se vinculó solo a la SA dedicada; la callable quedó `ACTIVE`,
revisión `consultarcontextoplatforma-00003-liy`, con 100 % de tráfico; el smoke
autenticado permitido cargó el contexto autorizado y leyó el control de reclamos
`INICIAL`, revisión 2. No se cambió el control. Una consulta posterior de logs
no encontró eventos atribuibles a esa invocación. En una prueba sintética
posterior, una identidad temporal sin facultad recibió la denegación esperada;
la auditoría Firestore registró `create`/`update` concedidos por la SA de staging
y la identidad temporal fue eliminada. Esto verifica también el camino de
auditoría, sin probar otros codebases ni todos los tenants.

## Dependencias del piloto

`functions-platform-context` tiene seis vulnerabilidades moderadas transitivas
reportadas por `npm audit --omit=dev` después de aplicar actualizaciones
compatibles; no quedan hallazgos críticos o altos. Las cadenas restantes son
`glob`/`minimatch` vía `google-gax` y `uuid` vía `gaxios`. No se fuerza una
actualización mayor de esas dependencias dentro del piloto IAM; la CI debe
confirmar que el lockfile actualizado mantiene builds y descubrimiento.

## Fuera de alcance

La migración productiva cubre solo esta callable y queda condicionada al
preflight, integración del código y smoke descritos en el documento de
producción. No retira `roles/editor`, no cambia las demás Functions ni los jobs
Scheduler, no cambia service agents, no toca Storage y no certifica el
aislamiento de otros codebases.
