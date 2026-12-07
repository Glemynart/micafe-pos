# Postflight IAM — `saas-tenant-profile` — staging — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**PR:** [#734](https://github.com/Glemynart/micafe-pos/pull/734)  
**SHA integrado:** `a13a5c20e60e61ee306a8a0d98b0ad6a6b7430fc`  
**CI post-merge:** run `47742455985`, `SUCCESS` para ese SHA.  
**Entorno:** `micafe-pos-staging` (`192423427245`).

## Runtime y permisos

- Codebase: `saas-tenant-profile`; callable única: `registrarPerfilComercialBodegaV1`.
- Runtime: `saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Rol custom: `projects/micafe-pos-staging/roles/saasTenantProfileRuntime`, vinculado solo a la cuenta runtime.
- Permisos concedidos: `datastore.databases.get`, `datastore.entities.get`, `datastore.entities.list`, `datastore.entities.create` y `datastore.entities.update`.
- No se crearon claves administradas por usuario. No se cambiaron Rules, Storage, Scheduler, otros codebases ni producción. Se conservó el binding preexistente `roles/editor` de Compute para rollback.
- Cloud Run: revisión `registrarperfilcomercialbodegav1-00005-xam`, condición `Ready=True`, 100 % del tráfico en esa revisión. La Function está `ACTIVE` en Node.js 22.

## Smoke sintético

Se usó una identidad temporal y el tenant de ensayo `bodega-staging-rehearsal-20260921`; no se accedió al tenant de Diana ni a registros reales.

| Escenario | Resultado |
| --- | --- |
| Solicitud sin autenticación | `401 UNAUTHENTICATED` |
| Escritura autenticada del perfil por la callable | PASS |
| Reintento idempotente | PASS |
| Restauración de los campos comerciales originales | PASS |
| Perfil permanece incompleto, sin habilitar operación | PASS |
| Eliminación/verificación de identidad Auth y membresía temporales | PASS |
| Evidencia de auditoría append-only de la prueba | Conservada en staging |
| Errores de Cloud Run en la ventana consultada | 0 |

El smoke temporal modificó solo campos sintéticos y los restauró antes de terminar. El estado final del perfil continúa incompleto. La prueba dejó los registros técnicos append-only previstos; no se borraron porque son evidencia de auditoría.

## Auditoría Firestore

La política IAM directa del proyecto conserva `DATA_READ` y `DATA_WRITE` para
`datastore.googleapis.com`, con cero grupos de exención. La consulta de Data
Access para el principal runtime, con ventana de 20 minutos posterior al smoke,
devolvió 60 eventos: 48 `BatchGetDocuments`, 6 `RunQuery` y 6 `Commit`, sin
denegaciones en los códigos revisados. Los eventos atribuyen las operaciones a
la cuenta runtime dedicada. Para Firestore Native, Google documenta que se usa
el nombre de servicio `datastore.googleapis.com` para configurar auditoría de
`datastore.googleapis.com` y `firestore.googleapis.com` ([documentación de
Firestore](https://docs.cloud.google.com/firestore/native/docs/audit-logging)).

## Límites y siguiente paso

Esto demuestra el runtime, el conjunto de permisos y el flujo sintético de esta
callable en staging; no certifica todos los caminos del tenant, reglas de
Firestore, exportación/supresión real ni otras Functions. El preflight
productivo separado está en
[`PREFLIGHT-IAM-SAAS-TENANT-PROFILE-PRODUCCION-2026-12-06.md`](PREFLIGHT-IAM-SAAS-TENANT-PROFILE-PRODUCCION-2026-12-06.md).
Producción no fue modificada en este piloto.
