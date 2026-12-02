# Rollout automático de documentos legales en producción — PR #713

Fecha de verificación: 2026-12-02. Consulta read-only.

## Identificación

- Repositorio: `Glemynart/micafe-pos`.
- PR #713: fusionado por squash en `main@5e8d2db90b5744ecd4724d8be167b4e19c183c3d`.
- Backend App Hosting: proyecto `micafe-pos`, región `us-central1`, backend `micafe-pos`.
- Rollout: `rollout-2026-12-02-004`, estado `SUCCEEDED`.
- Build: `build-2026-12-02-005`, estado `READY`.
- Origen reportado por el recurso Build: rama `main`, hash
  `5e8d2db90b5744ecd4724d8be167b4e19c183c3d`.

## Comprobación de la ruta pública

Una solicitud HTTP GET a `https://pos.dusema.com/terminos` devolvió la página
que identifica el documento como versión `0.17` y muestra `Borrador · no
exigible`. La página no presenta esa versión como contrato vigente.

## Límites de esta evidencia

- Confirma el rollout de App Hosting para el frontend de #713; no confirma ni
  ejecuta despliegues de Cloud Functions o Firestore Rules.
- No se creó un control de exigibilidad para ningún tenant.
- No se registró, alteró ni simuló una aceptación de Diana.
- No se modificaron Storage, IAM ni datos de negocio.
- El resultado no es una aprobación jurídica profesional ni certifica que los
  documentos estén listos para publicación contractual.
