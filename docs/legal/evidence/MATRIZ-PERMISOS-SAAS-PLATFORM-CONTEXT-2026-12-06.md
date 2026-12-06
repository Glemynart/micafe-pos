# Matriz de permisos — `saas-platform-context` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Base de revisión:** `main@16d8f73410e2e5811a5457297f21730e43f9eb1c`  
**Proyecto de staging:** `micafe-pos-staging` (`192423427245`)  
**Proyecto de producción:** `micafe-pos` (`882525811433`)  
**Estado:** implementación revisable en PR #729; piloto operativo completado solo en staging. Evidencia y límites en [resultado del piloto](RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md).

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
denegación siguen cubiertas por Emulator, no por una prueba negativa en staging.

Identidad creada y vinculada únicamente en staging:
`saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
La función falla cerrada para cualquier proyecto concreto distinto de staging;
esto impide desplegar accidentalmente este runtime en producción antes de una
autorización y una matriz independientes. El preflight inicial no encontró la
identidad de staging ni el rol personalizado candidato; el postflight registra
su creación y despliegue.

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
no encontró eventos atribuibles a esa SA, por lo que no se afirma trazabilidad
de esa invocación ni un smoke negativo en staging.

## Dependencias del piloto

`functions-platform-context` tiene seis vulnerabilidades moderadas transitivas
reportadas por `npm audit --omit=dev` después de aplicar actualizaciones
compatibles; no quedan hallazgos críticos o altos. Las cadenas restantes son
`glob`/`minimatch` vía `google-gax` y `uuid` vía `gaxios`. No se fuerza una
actualización mayor de esas dependencias dentro del piloto IAM; la CI debe
confirmar que el lockfile actualizado mantiene builds y descubrimiento.

## Fuera de alcance

Este PR no migra producción, no retira `roles/editor`, no cambia service
agents, no crea bindings de Scheduler, no toca Storage y no prueba el aislamiento
completo de otros codebases. El piloto en staging no certifica por sí solo la
migración de producción.
