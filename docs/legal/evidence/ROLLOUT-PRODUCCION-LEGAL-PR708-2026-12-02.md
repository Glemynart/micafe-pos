# Rollout automático de #708 en producción — 2026-12-02

**Tipo:** verificación read-only del despliegue automático de App Hosting.
**Proyecto / backend:** `micafe-pos` / `micafe-pos`, región `us-central1`.
**SHA integrado:** `18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`.

## Recursos verificados

La consulta autenticada `GET projects/micafe-pos/locations/us-central1/backends/micafe-pos/rollouts` devolvió:

- Rollout `rollout-2026-12-02-005`: `SUCCEEDED`, no reconciliando.
- Build `build-2026-12-02-006`: `READY`.
- Fuente del build: `main`, hash `18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`.
- URI de fuente: el commit integrado de #708 en `Glemynart/micafe-pos`.

El `GET https://pos.dusema.com/terminos` respondió HTTP 200 y el HTML visible
identifica la versión `0.17`, muestra `Borrador` y `no exigible`, y no muestra
`PUBLICADO`.

## Límites

- Esto acredita solo el rollout de App Hosting asociado al merge y el texto
  público que sirve la ruta consultada.
- No acredita despliegue de Cloud Functions ni Firestore Rules a producción;
  esos componentes no fueron desplegados en este corte.
- No se creó control de exigibilidad para Diana ni se registró aceptación.
- El CI post-merge `46986787918` estaba `in_progress` al tomar esta evidencia;
  su resultado terminal debe añadirse al cerrar ese run.
- No se modificaron IAM, Storage, el plan anual ni datos del tenant.

Este resultado técnico no constituye aprobación jurídica ni autoriza hacer
exigible el borrador v0.17.
