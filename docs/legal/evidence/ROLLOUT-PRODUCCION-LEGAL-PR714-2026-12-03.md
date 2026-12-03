# Rollout automático de App Hosting posterior a PR #714

**Fecha de consulta:** 2026-12-03 (UTC).
**Tipo de evidencia:** consulta read-only de Firebase App Hosting REST API.
**Proyecto/backend:** `micafe-pos` / `micafe-pos`, `us-central1`.

## Resultado

- Rollout: `rollout-2026-12-03-001`, estado `SUCCEEDED`, creado `2026-12-03T06:20:55Z`.
- Build: `build-2026-12-03-001`, estado `READY`, creado `2026-12-03T06:20:55Z`.
- Fuente: rama `main`, SHA `2b6c24acffb45813d3c5960efe90744a00d7d4cb`, el merge squash de PR #714.
- Tráfico actual: 100% asignado a ese build.
- Política de rollout del backend: rama viva `main`.

## Alcance y límite de esta evidencia

El merge de #714 activó un rollout automático de App Hosting, pese a que ADR-SAAS-118 limitaba su implementación a Emulator y excluía despliegues. Este registro corrige el estado documental y deja constancia de esa desviación.

El resultado prueba el rollout de App Hosting y la versión fuente. No prueba despliegues de Firebase Functions o Firestore Rules. No se ejecutó un deploy manual, no se modificó el tráfico y no se hizo rollback. Tampoco se publicaron documentos legales, se habilitó aceptación contractual, se enviaron correos ni se escribieron datos reales.

## Inventario de Functions — consulta read-only

El 2026-12-03 `firebase functions:list` se ejecutó en los proyectos `micafe-pos-staging` y `micafe-pos`. Se cotejaron únicamente los nombres del flujo del anexo (#709) y la callable de verificación de contacto (#714):

- Staging: presentes las cinco Functions del anexo (#709); ausente `verificarContactoExportacionTenant` (#714).
- Producción: no aparece ninguna de esas seis Functions.

Este inventario no prueba el estado de Rules; el preflight separado indica que producción aún no tiene el enforcement correspondiente. El rollout de App Hosting no desplegó estas Functions.

## Fuente técnica

- Firebase App Hosting Rollouts: https://firebase.google.com/docs/app-hosting/rollouts
- Firebase App Hosting REST `Build` y `Traffic`: https://firebase.google.com/docs/reference/apphosting/rest
- La inspección consultó `rollouts`, el build exacto y `traffic` por API de lectura.
