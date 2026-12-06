# Preflight de release legal en producción — 2026-12-06

**Proyecto:** `micafe-pos` (`882525811433`), región `us-central1`.
**Tipo:** lecturas de metadatos de App Hosting, Cloud Run/Functions, Rules e IAM;
lectura del único control de plazos para verificar su presencia. No se leyeron
fichas, ventas, clientes, casos ni archivos de negocio. No se escribió en
producción.

## Estado observado antes del release

| Componente | Evidencia observada | Estado |
| --- | --- | --- |
| App Hosting | Backend `micafe-pos`; rollout `rollout-2026-12-06-001`, `SUCCEEDED`; build `build-2026-12-06-001`, `READY`; fuente `main@ba6105f72c613edd49bd2dbde4154fa7b45b01a4`; revisión Cloud Run `micafe-pos-build-2026-12-06-001`, 100 % del tráfico | Actual; todavía no contiene v0.18 |
| Firestore Rules | Release `projects/micafe-pos/releases/cloud.firestore`; Ruleset `370653b1-26f6-48c7-a0fa-baed674c54ef`, actualizado `2026-12-03T14:20:18Z`; SHA-256 normalizado `4c73fe079cd2999732e33dc40b07535fb012239b82fa3fc2f42d51a374746963` | La fuente activa coincide con `main@ba6105f` salvo el bloque explícito `allow read, write: if false` de `controles_release_privacidad`; la diferencia es una denegación redundante, no una concesión |
| Rules candidato v0.18 | SHA-256 normalizado del `firestore.rules` de esta rama: `7eeafe657480b8fdda3eb1af10cb2a736cb2e565ca654835c43b8dd2c7843f11` | Debe publicarse junto con la nueva huella de Términos y Anexo para que Rules y Functions reconozcan el bundle exacto |
| Data Access Firestore | IAM Audit Config de `datastore.googleapis.com`: `DATA_READ` y `DATA_WRITE`; evidencia/canario sintético en [auditoría Firestore](FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md) | Configurado y verificado; no requiere otro cambio antes de este release |
| Policy Troubleshooter | API `policytroubleshooter.googleapis.com` habilitada; `actAs` a `saas-legal-runtime` = `CAN_ACCESS`, `getAccessToken` = `CANNOT_ACCESS`, `run.services.create` y `run.services.update` = `CAN_ACCESS` para Compute predeterminada | Consultas read-only; confirma una ruta de adjuntar/actualizar runtimes, no uso efectivo. No se cambiaron bindings |
| Control de plazos | `controles_release_privacidad/plazo_reclamos` no existe; el código actual interpreta ausencia sin historial huérfano como `COMPLETO` | No se modificó el control |
| Functions legales | El codebase `saas-legal` tiene 16 Functions `ACTIVE`, todas con `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com`, Node.js 22 y timeout 60 s. Las dos de recepción son `tramitarReclamoPrivacidadSaas` y `tramitarEntradaPublicaPrivacidadSaas` | Ninguna de las 16 expone `DUSEMA_RECLAMOS_MODO_AUTORIZADO` en su entorno desplegado; desplegar el codebase puede actualizar las 16 y se debe verificar el inventario completo |
| Configuración fuente | `functions-legal/.env.micafe-pos` declara `DUSEMA_RECLAMOS_MODO_AUTORIZADO=COMPLETO` | Firebase CLI carga el `.env.<projectId>` y propaga sus variables a todas las Functions desplegadas del codebase ([documentación oficial](https://firebase.google.com/docs/functions/config-env)); el valor se debe comprobar en las 16 Functions después del deploy |

## Consecuencia para la secuencia de publicación

1. Integrar primero el PR de dependencias si supera la CI y la auditoría; la
   actualización de `dompurify` no modifica Rules o Functions.
2. Actualizar la rama legal contra el `main` integrado, volver a comprobar
   huellas y ejecutar CI del candidato.
3. El merge inicia el rollout automático de App Hosting. El corte de Rules y
   `saas-legal` debe usar exactamente el SHA integrado; desplegar únicamente
   `firestore:rules` y el codebase `saas-legal`, nunca el manifiesto completo.
4. Antes y después del despliegue, mantener `COMPLETO`; confirmar el estado de
   las 16 Functions del codebase. Para cada revisión que cambie, comprobar
   `DUSEMA_RECLAMOS_MODO_AUTORIZADO=COMPLETO`, runtime
   `saas-legal-runtime`, timeout esperado, revisión lista y 100 % del tráfico.
   Esperar el timeout/drain vigente como exige ADR-SAAS-120. Comprobar además
   las dos Functions de recepción de reclamos con smoke sintético.
5. Verificar el rollout de App Hosting por SHA, las huellas publicadas, el
   Ruleset activo y un smoke público sin datos personales. No activar el control
   de exigibilidad de Diana ni crear un recibo de aceptación: la ficha de su
   tenant sigue pendiente de su declaración y de una verificación separada.

## Dictamen de preflight

**Preparado para desplegar tras el merge y el CI requerido, con verificación
post-deploy obligatoria.** La auditoría Data Access de Firestore está activa.
La identidad runtime de las 16 Functions del codebase legal ya es dedicada.
La ausencia del modo explícito debe quedar corregida en las revisiones que
publique el despliegue focalizado de `saas-legal` desde el SHA integrado; el
postflight comprobará el inventario íntegro. No se modifica `roles/editor` ni
ningún otro codebase en este release.

Este preflight no es certificación integral de Rules, IAM o cumplimiento; no
certifica exportación, supresión o restauración real y no declara aceptados los
documentos por Diana.
