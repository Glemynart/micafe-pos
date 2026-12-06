# Matriz de permisos — `saas-platform-context` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Base de revisión:** `main@16d8f73410e2e5811a5457297f21730e43f9eb1c`  
**Proyecto de staging:** `micafe-pos-staging` (`192423427245`)  
**Proyecto de producción:** `micafe-pos` (`882525811433`)  
**Estado:** matriz y cambio de runtime preparados para revisión técnica; aún no se han creado identidad, rol ni binding.

## Alcance observado

El codebase declara una sola callable: `consultarContextoPlataforma`. En
staging está `ACTIVE`, región `us-central1`, timeout 60 s y todavía usa la
cuenta Compute predeterminada. El análisis cubre el camino de autorización y
su registro de denegaciones, no otras codebases o workloads.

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
servicios, `roles/editor` ni privilegios de despliegue. La creación del rol y
las cuatro capacidades deben validarse con la API IAM del proyecto staging
antes de vincularlo.

Identidad propuesta únicamente para staging:
`saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
La función falla cerrada para cualquier proyecto concreto distinto de staging;
esto impide desplegar accidentalmente este runtime en producción antes de una
autorización y una matriz independientes. El preflight inicial no encontró la
identidad de staging ni el rol personalizado candidato.

## Criterios del piloto en staging

1. Confirmar que el SHA desplegado en App Hosting, Rules y Functions es el
   candidato aprobado y que los datos usados son sintéticos.
2. Habilitar y comprobar `DATA_READ`/`DATA_WRITE` de Firestore en el audit
   config antes del despliegue; no usar eventos del tenant.
3. Crear la cuenta y el rol candidato solo en `micafe-pos-staging`, vincular el
   rol únicamente a la cuenta runtime y conceder a la identidad de despliegue
   solo la capacidad de adjuntarla.
4. Desplegar solo `saas-platform-context`; verificar identidad, revisión lista,
   100 % de tráfico y ausencia de errores `PERMISSION_DENIED`.
5. Prueba sintética autorizada: la callable permite un operador de fixture y
   deniega uno sin facultad; conservar el evento de auditoría append-only con
   UID sintético, sin eliminarlo durante la limpieza.
6. Revisar logs de servicio y Data Access de Firestore y confirmar que no hubo
   acceso a Auth Admin, Storage ni a producción.
7. Rollback: volver la callable al runtime Compute previo mientras su binding
   `roles/editor` de staging siga intacto; comprobar ambos flujos y conservar el
   rol/SA nuevos hasta confirmar que no tengan otros consumidores. No se retira
   ningún rol del runtime compartido.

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
