# Postflight IAM — `saas-operational-auth` — staging

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual por codebase.
- **Fecha local:** 2026-12-09, America/Bogota. Timestamps de GCP y GitHub están en UTC.
- **PR:** [#762](https://github.com/Glemynart/micafe-pos/pull/762), integrado por squash.
- **SHA integrado y desplegado:** `264ce5d07b0f717eaf884e8f50196bcb36ab1fd9`.
- **CI del PR:** run `48291729705`, `SUCCESS` (incluyó “Tipos y pruebas”, 130/130 pasos).
- **CI post-merge:** [run `48297953985`](https://github.com/Glemynart/micafe-pos/actions/runs/48297953985), `SUCCESS` para el SHA integrado.
- **Entorno único:** `micafe-pos-staging` (`192423427245`). No se desplegó ni modificó producción.

## Despliegue y revisión activa

- Se ejecutó únicamente `functions:saas-operational-auth` después de que #762 quedó integrado en `main`.
- `autenticarOperativo` aparece `ACTIVE`, Gen 2, Node.js 22, región `us-central1`, actualización `2026-12-09T18:49:58Z`.
- Cloud Run reporta la revisión lista `autenticaroperativo-00005-muj`, `Ready=True`, con 100 % del tráfico. La cuenta runtime observada es `saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- La URI observada es `https://autenticaroperativo-qn7mt3dyyq-uc.a.run.app`.

## IAM efectivo observado

La cuenta runtime dedicada no tiene claves administradas por usuario. El rol custom del proyecto contiene exactamente:

- `datastore.databases.get`
- `datastore.entities.get`
- `datastore.entities.list`
- `datastore.entities.update`
- `firebaseauth.users.get`
- `firebaseauth.users.update`

El único binding de `saasOperationalAuthRuntime` en la política de proyecto observado apunta a la cuenta runtime dedicada. En el recurso de esa cuenta, el rol `saasOperationalAuthTokenSigner` contiene únicamente `iam.serviceAccounts.signBlob` y está vinculado a la propia identidad runtime.

El acceso a Secret Manager está limitado al secreto nombrado `OPERATIONAL_PIN_PEPPER`, pero la política efectiva observada en ese secreto concede `roles/secretmanager.secretAccessor` a tres identidades: la runtime dedicada de este codebase, `saas-platform-tenant-runtime` y la cuenta Compute predeterminada. No se leyó ni imprimió el valor del secreto. La cuenta Compute predeterminada conserva además `roles/editor` en el proyecto, como ruta de rollback vigente.

## Auditoría y smoke sintético

- La política de auditoría de staging tiene `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones. La búsqueda de eventos nativos de Firestore se hizo con `protoPayload.serviceName="firestore.googleapis.com"` y la identidad runtime dedicada.
- En la ventana del smoke original se observaron nueve eventos Firestore: cinco `BatchGetDocuments`, dos `RunQuery` y dos `Commit`, entre `2026-12-09T12:32:56Z` y `2026-12-09T12:33:12Z`; no hubo permisos denegados. No se imprimieron datos de documentos.
- Tras el despliegue de la revisión `00005-muj`, el smoke negativo adicional generó dos eventos `RunQuery` bajo la identidad runtime, a las `18:46:09Z` y `18:50:28Z`; no registraron `status.code` de error. La callable respondió HTTP 401 con `Credenciales operativas inválidas.` para un código sintético inexistente.
- La consulta de Cloud Run para `autenticaroperativo` no devolvió entradas `severity>=ERROR` en las dos horas revisadas después del redeploy.
- El smoke positivo con la credencial sintética temporal llegó a la pantalla `Define tu PIN definitivo`, evidencia de que la callable emitió una sesión válida para el primer ingreso. Se canceló la activación: no se fijó un PIN definitivo ni se marcó “recordar código”. Las variables transitorias usadas en el navegador se limpiaron.
- El tenant sintético creado por el flujo canónico de Backoffice fue `E2_2-OPAUTH-SMOKE-20261209-01` (`MVP_COMERCIAL` v2, trial estándar de 30 días). Después de la prueba se suspendió por la acción canónica: estado `suspendida`, revisión 2; suscripción `trialing`, revisión 1; credencial pendiente de activación. No es un tenant de Diana ni contiene datos reales.

## Auditoría de Secret Manager y actualización del postflight

- El 2026-12-09 se agregó `DATA_READ` para `secretmanager.googleapis.com` en la política de auditoría de **staging únicamente**, sin exenciones. Se preservaron las otras entradas de `auditConfigs` y el `etag`; el valor del secreto no fue leído.
- Después se redeplegó únicamente `functions:saas-operational-auth` al mismo proyecto staging para forzar la lectura del secreto por la revisión activa. Cloud Audit Logs registra dos invocaciones exitosas de `AccessSecretVersion` de `OPERATIONAL_PIN_PEPPER`, el `2026-12-09T18:49:50.968573654Z` y `18:49:53.548517541Z`, bajo `saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com`; no muestran código de error.
- Google advierte que los logs Data Access pueden producir cargos por volumen adicional; el consumo debe vigilarse en staging. No se añadieron sinks ni exportaciones de logs. Fuente: [habilitar Data Access audit logs](https://docs.cloud.google.com/logging/docs/audit/configure-data-access).

## Limitaciones y acciones no realizadas

- Este postflight acredita un único codebase y un smoke sintético en staging; no certifica toda la aplicación ni la migración global de IAM.
- No se retiró `roles/editor`, no se cambió la identidad de build, no se desplegaron Rules, Storage u otros codebases, y no se cambió la configuración de aceptación contractual. El inventario actualizado está en [INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md](INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md).
- No se usaron datos ni sesión de Diana. Producción quedó intacta.
- Pendiente bajo ADR-SAAS-105: migrar de forma separada y probar las identidades de runtime, build y Scheduler; completar la enumeración de workloads que no se pudieron consultar con APIs deshabilitadas; ejecutar Policy Simulator donde soporte el recurso y documentar las brechas restantes. Mantener `roles/editor` hasta demostrar cobertura y rollback para todos los consumidores.

## Dictamen

**Piloto de `saas-operational-auth` en staging: función activa con identidad runtime dedicada y permisos de Firestore/Auth/signer delimitados; smoke positivo y negativo completados con datos sintéticos; tenant de smoke suspendido.** No se declara terminada la migración IAM global ni certificada la auditoría de lecturas de Secret Manager.
