# Postflight — release legal v0.18 en producción — 2026-12-06

**Proyecto:** `micafe-pos` (`882525811433`)
**PR:** [#727](https://github.com/Glemynart/micafe-pos/pull/727)
**SHA integrado:** `3e516299191b3b6e27ec5bab843d9fa41e96b00c`
**Alcance:** App Hosting automático, Firestore Rules y codebase `saas-legal`.

## CI y App Hosting

- CI del PR, run `47637485738`: `SUCCESS` para el candidato `75128403`.
- CI post-merge, run `47640623557`: `success` para el SHA integrado exacto.
- App Hosting completó `rollout-2026-12-06-003` (`SUCCEEDED`) y
  `build-2026-12-06-003` (`READY`). El recurso de build identifica como fuente
  `main@3e516299191b3b6e27ec5bab843d9fa41e96b00c`.
- Cloud Run de App Hosting tiene como última revisión lista
  `micafe-pos-build-2026-12-06-003`; su tráfico ponderado es 100 %.
- GET público: `/terminos` y `/privacidad` respondieron HTTP 200 y muestran
  v0.18, sin el rótulo de borrador.

## Documentos publicados

Los cuatro documentos se descargaron desde `pos.dusema.com` y se compararon
con sus archivos de `public/legal/v0.18/`. Las huellas SHA-256 coinciden tras
normalizar saltos de línea:

| Documento | Ruta pública | SHA-256 |
| --- | --- | --- |
| Términos del servicio | `/legal/v0.18/terminos-servicio.md` | `e30ddea9e541af3cb21c15a959a0885bf8bcf1e604bb055dc1e62a2ae96074e0` |
| Política de tratamiento | `/legal/v0.18/politica-tratamiento.md` | `db8efb182873923c4769d0e65c44ad5027e7096b1739e419976414278a6e7572` |
| Aviso y autorización | `/legal/v0.18/aviso-autorizacion.md` | `9d9c57a830f5fca0bad7a101ed11f4803131f06ac78fb5c9b36713a9c48c4558` |
| Anexo por cuenta del negocio | `/legal/v0.18/anexo-tratamiento.md` | `7364792855bc5593ba7ce960408ffb3a078d1523753c7272e67ffc5e36261487` |

Las cuatro rutas respondieron HTTP 200. La coincidencia acredita el contenido
servido frente al candidato, no equivale a concepto de abogado externo ni a
certificación integral de cumplimiento.

## Firestore Rules y Functions

- Release `projects/micafe-pos/releases/cloud.firestore` actualizado el
  `2026-12-06T10:57:00.900271Z`.
- Ruleset activo: `97cc2bcd-382d-4612-8a03-fb925ef0bb89`.
- SHA-256 normalizado de `firestore.rules` local y activo:
  `7eeafe657480b8fdda3eb1af10cb2a736cb2e565ca654835c43b8dd2c7843f11`.
- Despliegue focalizado ejecutado desde el árbol cuyo contenido coincide con
  el árbol del SHA integrado: `firebase deploy --only
  firestore:rules,functions:saas-legal --project=micafe-pos`.
- Inventario post-deploy: 18/18 Functions del codebase `saas-legal` en estado
  `ACTIVE`, runtime Node.js 22, timeout 60 s, con
  `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com` y
  `DUSEMA_RECLAMOS_MODO_AUTORIZADO=COMPLETO`.
- Se encontraron los 18 servicios Cloud Run correspondientes; para cada uno,
  la última revisión lista recibe 100 % del tráfico ponderado.
- El despliegue no borró Functions y no tocó Storage.

## Alcance legal por tenant y controles sin cambiar

- El bundle público global v0.18 está publicado y marcado como `EXIGIBLE` en
  el catálogo de versiones del producto.
- No se creó ni cambió el control `controles_release_privacidad` de ningún
  tenant, no se creó recibo y no se registró aceptación en producción.
- La exigibilidad y el bloqueo operativo son por tenant. Para Distribuidora
  Las Jiménez siguen pendientes la declaración de identidad e instrucciones
  por su administradora, la verificación independiente del anexo y la
  activación versionada del tenant. Diana debe revisar y aceptar desde su
  propia sesión; el sistema no debe aceptar por ella.
- La auditoría Data Access de Firestore ya había sido habilitada y comprobada
  con un canario sintético de lectura/escritura en producción. La evidencia y
  sus límites están en
  [auditoría Data Access](FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md).

## Pendientes y límites

- La cuenta Compute predeterminada conserva `roles/editor` y sigue siendo
  runtime de 115 Functions ajenas a `saas-legal`; seis jobs de Scheduler también
  usan su identidad OIDC. La separación de las 18 Functions legales no elimina
  el permiso efectivo `iam.serviceAccounts.actAs` que proviene del rol amplio.
- `iam.googleapis.com` Data Access registra actividad futura, pero no prueba
  usos previos ni impide impersonación. La ventana de observación aún no permite
  una conclusión negativa sobre suplantación.
- Sigue pendiente la matriz por operación para los demás codebases, sus
  pilotos en staging y rollbacks antes de migrarlos. No se retiró ningún
  `roles/editor` ni self-binding durante este release.
- Exportación, supresión y restauración integral con datos/archivos reales no
  están certificadas; este release no leyó ni alteró registros de negocio.
- El smoke reproducible autenticado de staging y los tests Emulator de #727
  usaron identidades y datos sintéticos. No se completó una inspección visual
  autenticada del Backoffice.
