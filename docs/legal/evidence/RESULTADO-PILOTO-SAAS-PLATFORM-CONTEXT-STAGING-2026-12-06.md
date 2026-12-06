# Resultado del piloto runtime `saas-platform-context` en staging

**Fecha:** 2026-12-06 (America/Bogota)  
**Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`  
**PR:** [#729](https://github.com/Glemynart/micafe-pos/pull/729)  
**Checkout desplegado:** `codex/e2-2-iam-context-pilot`, HEAD
`6f462c6b92ae5651131bc42b7a1def0272f24a46`  
**Proyecto:** `micafe-pos-staging` (`192423427245`)  
**Producción:** sin cambios.

## Autorización y superficie

El despliegue se limitó a la callable `consultarContextoPlataforma` del
codebase `saas-platform-context`. No se desplegaron App Hosting, Rules, Storage
ni otros codebases. No se cambió el estado del control de reclamos. La cuenta
Compute de staging y sus bindings existentes se conservaron para rollback.

Firebase CLI verificó/habilitó las APIs requeridas por el despliegue en
staging (`cloudfunctions`, `cloudbuild`, `artifactregistry`, `run`, `eventarc`,
`pubsub` y `storage`) y generó/aseguró las identidades administradas de
Eventarc y Pub/Sub. No se cambiaron sus permisos ni se hizo ningún cambio en
producción.

## Auditoría Firestore e IAM

- Configuración de auditoría de `datastore.googleapis.com` comprobada antes del
  despliegue: `DATA_READ` y `DATA_WRITE`, sin exenciones; etag observado
  `BwZh_J5Wz8Y=`.
- Canario Firestore sintético creado, leído y eliminado antes del despliegue.
  La consulta de auditoría identificó cuatro eventos del canario, incluidos
  `Firestore.GetDocument` y `Firestore.Commit`; después de la eliminación, la
  lectura del documento devolvió `404`. No se conservaron datos del canario.
- Cuenta runtime creada en staging:
  `saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Rol personalizado vinculado únicamente a esa cuenta:
  `projects/micafe-pos-staging/roles/saasPlatformContextRuntime`, con
  `datastore.databases.get`, `datastore.entities.get`,
  `datastore.entities.create` y `datastore.entities.update`.
- No se concedió `roles/editor` a la identidad nueva. No se retiraron permisos
  de la cuenta compartida ni se alteraron cuentas de servicio ajenas.

## Despliegue verificado

- Comando: `firebase deploy --only functions:saas-platform-context --project micafe-pos-staging --non-interactive`.
- Cloud Build `22de15c7-3464-4051-9a6c-d73debc01127`: `SUCCESS`,
  `2026-12-06T20:13:34Z`–`2026-12-06T20:14:06Z`.
- `consultarContextoPlataforma`: `ACTIVE`, Node.js 22, región `us-central1`,
  timeout 60 s, actualización `2026-12-06T20:14:25Z`.
- Runtime: `saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com`;
  revisión lista
  `consultarcontextoplatforma-00003-liy`, con 100 % del tráfico.
- Recurso de Function: proyecto y `GCLOUD_PROJECT` son ambos
  `micafe-pos-staging`. El código de esta rama bloquea otros proyectos.
- Cloud Build no expone una atestación Git del SHA en los metadatos consultados;
  la correspondencia con el checkout se basa en el despliegue ejecutado desde
  la rama limpia y el origen/generación registrados por Functions, no en una
  atestación emitida por Cloud Build.

## Smoke autenticado

Después del despliegue se recargó la ruta de Backoffice staging
`/backoffice/plazos-reclamos` con la sesión de operador de plataforma ya
autorizada. El `PlatformProvider` invoca `consultarContextoPlataforma`; la
pantalla volvió a mostrar “Operador autorizado” y luego leyó el control de
reclamos `INICIAL`, revisión 2. Esto demuestra que la invocación autenticada y
la lectura Firestore permitida completaron con el runtime dedicado. No se
imprimió ni copió UID, token, cookie ni contenido de expedientes. El control no
se modificó.

La consulta posterior de Cloud Logging con filtros de la revisión y de la
cuenta runtime no encontró eventos coincidentes en la ventana. Por ello el
smoke se acredita por la respuesta visible del producto y no se afirma que el
evento específico quede atribuido en logs. La configuración de Data Access se
comprobó y el canario sintético anterior sí dejó eventos verificables.

Se intentó obtener un token OAuth de corta duración para probar directamente
`create/update` con la identidad runtime; IAM denegó
`iam.serviceAccounts.getAccessToken`. No se generó token, no se amplió el
binding para conseguirlo y no se intentó la escritura directa. La efectividad
de `datastore.entities.create/update` queda comprobada en la definición y
binding del rol, pero no mediante una llamada real de esa SA. Las consultas de
Policy Troubleshooter en staging también fueron denegadas al operador actual;
no se otorgaron facultades para forzarlas.

El camino negativo de operador no autorizado y la creación de obligaciones de
auditoría continúan cubiertos por Emulator/CI. No se creó un usuario sintético
adicional en staging para forzar ese camino. El smoke no certifica aislamiento
completo de todos los tenants ni de otros codebases.

## Límites y rollback

- No se desplegó ni modificó producción, App Hosting, Rules, Storage, datos de
  producción, aceptación contractual, ni cuentas de Diana.
- Permanecen 115 Functions productivas y seis jobs de Scheduler con la cuenta
  Compute compartida; este piloto no los migra ni retira `roles/editor`.
- Reversión: desplegar nuevamente esta Function con runtime Compute en staging
  desde un cambio de código revisado; mantener la SA y el rol dedicados hasta
  confirmar que no tengan otros consumidores. No borrar la identidad ni quitar
  bindings del runtime compartido como parte del rollback.
- El PR #729 sigue abierto y en draft. Al cierre de esta evidencia, su check de
  CI `Tipos y pruebas` seguía en ejecución; esta evidencia operativa no
  sustituye CI, auditoría de PR ni revisión humana.

## Seguimiento sintético del camino denegado — 2026-12-06

Más tarde ese día se creó temporalmente una identidad Auth sintética de staging,
sin ficha `saas_operadores` ni facultades. La llamada autenticada a
`consultarContextoPlataforma` respondió `PERMISSION_DENIED` (HTTP 403), como se
esperaba. La identidad Auth de prueba se eliminó inmediatamente después.

Cloud Audit Logs para el runtime dedicado registró lecturas Firestore
concedidas y commits con `datastore.entities.create` y
`datastore.entities.update` concedidos. Esto acredita el camino real de la
callable que registra la denegación y la evidencia de auditoría bajo la cuenta
runtime dedicada; no se generó un token para suplantar la cuenta ni se consultó
un operador o tenant real. Por el diseño append-only, permanecen en staging los
registros técnicos sintéticos de auditoría; no se borraron ni se presentan como
datos reales. Producción, Rules y Storage quedaron intactos.

PR #729 quedó integrado por squash en
`main@d7cb89895f84a5b6c10398ad9fb9f6d26ac9bd49`; este seguimiento actualiza el
estado del PR al cierre del piloto.
