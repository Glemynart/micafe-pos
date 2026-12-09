# Postflight IAM — `saas-tenant-credential-recovery` — staging

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual por codebase; ADR-SAAS-058, recuperación por administrador del tenant.
- **Fecha local:** 2026-12-09, America/Bogota. Timestamps de GCP se muestran en UTC.
- **PR integrado:** [#764](https://github.com/Glemynart/micafe-pos/pull/764), squash merge.
- **SHA integrado y desplegado:** `a4ae6cebd134c98a4dcd33d20e21733175eb0f78`.
- **CI del PR:** run `48394588152`, `SUCCESS` (130 pasos).
- **CI post-merge:** [run `48401167840`](https://github.com/Glemynart/micafe-pos/actions/runs/48401167840), `SUCCESS` para el SHA integrado.
- **Entorno único:** `micafe-pos-staging` (`192423427245`), región `us-central1`. Producción no se modificó.

## Reconciliación del preflight

El preflight de #764 se repitió contra el SHA integrado antes de escribir IAM. Se verificó que la cuenta `saas-tenant-recovery-runtime` y el rol candidato aún no existían, que `DATA_READ`/`DATA_WRITE` de Firestore y `DATA_READ` de Secret Manager estaban activos sin miembros exentos en esas entradas, y que Compute conservaba `roles/editor`. El secreto `OPERATIONAL_PIN_PEPPER` existía; no se leyó su valor.

## IAM creado y verificado

- Cuenta runtime: `saas-tenant-recovery-runtime@micafe-pos-staging.iam.gserviceaccount.com`, unique ID `112199378601583325725`; no tiene claves administradas por usuario.
- Rol custom de proyecto: `projects/micafe-pos-staging/roles/saasTenantCredentialRecoveryRuntime`, etapa `BETA`, con exactamente:
  - `datastore.databases.get`
  - `datastore.entities.get`
  - `datastore.entities.list`
  - `datastore.entities.create`
  - `datastore.entities.update`
  - `firebaseauth.users.get`
  - `firebaseauth.users.update`
- El binding del rol custom apunta a esa cuenta dedicada. `roles/secretmanager.secretAccessor` se vinculó a la misma identidad únicamente en el secreto `OPERATIONAL_PIN_PEPPER`.
- Compute conserva `roles/editor` y su binding previo. No se cambiaron políticas de IAM de producción.

## Despliegue

Se desplegó solo `functions:saas-tenant-credential-recovery` al proyecto `micafe-pos-staging`, desde `main@a4ae6ce`. La revisión observada está `ACTIVE` en Node.js 22:

| Campo | Valor observado |
|---|---|
| Callable | `restablecerCredencialOperativa` |
| Runtime | `saas-tenant-recovery-runtime@micafe-pos-staging.iam.gserviceaccount.com` |
| Revisión lista | `restablecercredencialoperativa-00005-mib` |
| Tráfico | 100 % a `restablecercredencialoperativa-00005-mib` |
| Build identity | `192423427245-compute@developer.gserviceaccount.com` |
| Cloud Build | `997a2e3f-6d73-48f8-bfb0-da7e5c52c0a9` |
| Actualización | `2026-12-09T20:55:52.150048888Z` |

El dry-run empaquetó únicamente el codebase `saas-tenant-credential-recovery` y detectó el Secret ya existente `OPERATIONAL_PIN_PEPPER`. No se desplegaron Rules, Storage, App Hosting ni otros codebases.

## Smoke y auditoría

- La invocación remota sin autenticación respondió HTTP `401`, callable `UNAUTHENTICATED`, con el mensaje genérico “Autenticación requerida.”
- Secret Manager Data Access registró dos `AccessSecretVersion` exitosos de `OPERATIONAL_PIN_PEPPER` bajo la identidad runtime el `2026-12-09T20:55:46.149265266Z` y `2026-12-09T20:55:47.632022485Z`. El valor no se leyó ni se imprimió.
- No se encontraron eventos Firestore atribuidos a esta identidad en las dos horas consultadas. Esto concuerda con el rechazo temprano de la llamada anónima y **no** prueba las lecturas/escrituras del camino autenticado.
- La consulta de Cloud Run no devolvió registros `severity>=ERROR` de la callable en las dos horas revisadas.
- **Smoke funcional positivo de ADR-SAAS-058: pendiente.** La ficha sintética abierta en Backoffice está `suspendida`; su membresía inicial de administrador aparece `activa`, pero la credencial temporal no está activada. No se cambió su estado ni se reemitió la credencial, y no se ejecutó un restablecimiento sobre un miembro no administrador sintético. El escenario aprobado debe comprobar revocación de la credencial anterior, emisión y activación de la recuperación temporal y su auditoría. Después, el tenant debe quedar suspendido. Esta prueba no puede considerarse satisfecha por el 401 anónimo ni por la suite local/CI.

## Límites y rollback

- La prueba local/CI del codebase cubre handler, aislamiento y fail-closed del resolver; la respuesta anónima remota no sustituye el escenario funcional positivo completo de ADR-SAAS-058.
- La identidad de build sigue siendo Compute y Compute conserva `roles/editor` para rollback. No retirar ese rol hasta migrar y verificar por separado runtime, build y Scheduler, completar las limitaciones de inventario y revisar simulaciones IAM compatibles.
- No se usaron credenciales, registros ni datos de Diana. No se modificaron producción, Rules, Storage, aceptación contractual ni tenants comerciales reales.

## Dictamen

El despliegue staging del runtime dedicado está confirmado y el caso anónimo negativo pasó. **El piloto no queda completamente certificado** hasta ejecutar el smoke autenticado positivo con identidad sintética activa y registrar la auditoría Firestore que corresponda.
