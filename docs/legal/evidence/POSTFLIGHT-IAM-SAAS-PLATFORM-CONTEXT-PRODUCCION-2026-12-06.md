# Postflight IAM productivo — `saas-platform-context` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Proyecto:** `micafe-pos` (`882525811433`)  
**Release integrado:** PR #730, merge `cbda2b03679a53b7d3c6abe423816b40d2958af4`  
**Tipo de verificación:** despliegue de una callable y smoke autenticado de solo lectura.

## CI y base

- PR #730 quedó fusionado por squash el 2026-12-06 a las 22:07:36 UTC.
- CI del PR `47705430151`, HEAD `70266b3de83801405a6580e2eab1729e2a86ae69`: `SUCCESS`.
- Repetición post-merge de CI de #729 `47701456740`, SHA
  `d7cb89895f84a5b6c10398ad9fb9f6d26ac9bd49`: `SUCCESS`.
- Build focalizado anterior al deploy: `npm --prefix functions-platform-context run build` — `PASS`.

## IAM aplicado y verificado

- Cuenta runtime creada: `saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com`.
- Rol custom `projects/micafe-pos/roles/saasPlatformContextRuntime`, etapa
  `BETA`, con exactamente estos permisos:
  - `datastore.databases.get`
  - `datastore.entities.get`
  - `datastore.entities.create`
  - `datastore.entities.update`
- El binding productivo del rol custom se limita a esa cuenta runtime y no
  tiene condición. No se generaron llaves de cuenta.
- El binding existente `roles/editor` de la cuenta Compute predeterminada se
  conservó; no se cambió ninguna otra identidad ni binding.
- Auditoría Firestore: `DATA_READ` y `DATA_WRITE`, sin exenciones. Auditoría IAM:
  `DATA_READ`, sin exenciones.

## Deploy y smoke

- Comando focalizado: `npx firebase deploy --only functions:saas-platform-context --project=micafe-pos`.
- `consultarContextoPlataforma` quedó `ACTIVE` en `us-central1`; su runtime es
  la cuenta dedicada. Cloud Run reportó `Ready`, `ConfigurationsReady` y
  `RoutesReady` verdaderos, con 100 % del tráfico en
  `consultarcontextoplataforma-00018-xos`.
- La consulta de auditoría Data Access posterior al despliegue devolvió dos
  eventos `google.firestore.v1.Firestore.BatchGetDocuments` atribuidos a la
  identidad runtime dedicada: `2026-12-06T22:15:31.963773Z` y
  `2026-12-06T22:16:11.173091Z`. Se conservó el resumen de método/hora; no se
  copiaron rutas de documentos ni contenido de negocio a esta evidencia.
- Smoke autenticado con sesión autorizada preexistente en el navegador
  integrado: `/backoffice/operadores` mostró un operador activo autorizado; al
  abrir Dashboard, `/backoffice` terminó de cargar “Panorama de la plataforma”
  y el resumen operativo. Consola: cero errores y cero advertencias.
- No se abrieron fichas individuales de negocio, no se cambiaron facultades,
  no se crearon reclamos ni se ejecutaron escrituras. El Dashboard puede
  presentar indicadores agregados de plataforma.

## Límites, siguiente paso y rollback

- Este corte reduce privilegios del runtime de una callable; no cierra
  `iam.serviceAccounts.actAs` de la cuenta Compute ni elimina `roles/editor`.
- Inventario verificado después del corte: 114 Functions y seis jobs de
  Scheduler aún usan la cuenta Compute predeterminada. El siguiente paso aprobado es
  construir la matriz de permisos y ejecutar el piloto del próximo codebase en
  staging. La migración productiva de cada código posterior requiere su propio
  preflight y verificación. La retirada de `roles/editor` sigue prohibida hasta
  reconciliar todos los consumidores y completar Policy Simulator.
- Para rollback de esta callable se conserva la revisión previa
  `consultarcontextoplataforma-00017-xaj` y la cuenta Compute con sus bindings.
  No se ejecutó rollback.
- El bundle legal v0.18 publicado, su control por tenant y esta migración IAM
  son frentes distintos. La aceptación de Diana requiere su declaración,
  verificación independiente y su propia sesión. Exportación, supresión y
  restauración con datos reales siguen sin certificación.

## Reproducción de verificaciones

```powershell
gcloud.cmd functions describe consultarContextoPlataforma --gen2 --project=micafe-pos --region=us-central1 --format="yaml(state,serviceConfig.serviceAccountEmail,updateTime)"
gcloud.cmd run services describe consultarcontextoplataforma --project=micafe-pos --region=us-central1 --format="yaml(status.latestReadyRevisionName,status.traffic,status.conditions)"
gcloud.cmd iam roles describe saasPlatformContextRuntime --project=micafe-pos --format="yaml(name,stage,includedPermissions)"
gcloud.cmd projects get-iam-policy micafe-pos --format=json
```

La política IAM completa puede contener identidades y condiciones no necesarias
para divulgar. La inspección de esta auditoría filtró en memoria únicamente el
binding runtime nuevo, el binding existente de Compute y los bloques de
auditoría descritos arriba; no guardó la política completa.
