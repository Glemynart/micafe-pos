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
- `autenticarOperativo` aparece `ACTIVE`, Gen 2, Node.js 22, región `us-central1`, actualización `2026-12-09T12:16:13Z`.
- Cloud Run reporta la revisión lista `autenticaroperativo-00004-yut`, `Ready=True`, con 100 % del tráfico. La cuenta runtime observada es `saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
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
- En la ventana del smoke se observaron nueve eventos Firestore: cinco `BatchGetDocuments`, dos `RunQuery` y dos `Commit`, entre `2026-12-09T12:32:56Z` y `2026-12-09T12:33:12Z`; no hubo permisos denegados. No se imprimieron datos de documentos.
- Los logs de Cloud Run del servicio `autenticaroperativo` mostraron 15 entradas en la ventana consultada, cero con severidad `ERROR`; se observaron dos verificaciones de callable y un evento `operational_auth_direct_activation_required`.
- El smoke negativo con una credencial sintética incorrecta fue rechazado con el mensaje genérico de credenciales inválidas.
- El smoke positivo con la credencial sintética temporal llegó a la pantalla `Define tu PIN definitivo`, evidencia de que la callable emitió una sesión válida para el primer ingreso. Se canceló la activación: no se fijó un PIN definitivo ni se marcó “recordar código”. Las variables transitorias usadas en el navegador se limpiaron.
- El tenant sintético creado por el flujo canónico de Backoffice fue `E2_2-OPAUTH-SMOKE-20261209-01` (`MVP_COMERCIAL` v2, trial estándar de 30 días). Después de la prueba se suspendió por la acción canónica: estado `suspendida`, revisión 2; suscripción `trialing`, revisión 1; credencial pendiente de activación. No es un tenant de Diana ni contiene datos reales.

## Limitaciones y acciones no realizadas

- No hay configuración `DATA_READ`/`DATA_WRITE` para `secretmanager.googleapis.com` en la política de auditoría del proyecto. La consulta de logs de acceso al secreto no devolvió eventos; por ello **no se afirma que el acceso al secreto haya quedado auditado**. La habilitación de esos logs queda para un cambio separado, con evaluación de alcance y costos.
- Este postflight acredita un único codebase y un smoke sintético en staging; no certifica toda la aplicación ni la migración global de IAM.
- No se retiró `roles/editor`, no se cambió la identidad de build, no se desplegaron Rules, Storage u otros codebases, y no se cambió la configuración de aceptación contractual.
- No se usaron datos ni sesión de Diana. Producción quedó intacta.
- Pendiente bajo ADR-SAAS-105: completar el inventario de Functions y otros consumidores que usan Compute, correr Policy Simulator por codebase y preparar migraciones graduales posteriores. Mantener `roles/editor` hasta demostrar cobertura y rollback para todos los consumidores.

## Dictamen

**Piloto de `saas-operational-auth` en staging: función activa con identidad runtime dedicada y permisos de Firestore/Auth/signer delimitados; smoke positivo y negativo completados con datos sintéticos; tenant de smoke suspendido.** No se declara terminada la migración IAM global ni certificada la auditoría de lecturas de Secret Manager.
