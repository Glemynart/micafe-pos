# Smoke del modo vigente de reclamos en staging — 2026-12-04

**Resultado:** PASS, 3/3 escenarios; limpieza sintética PASS.

## Corte observado

- Proyecto Firebase: `micafe-pos-staging`.
- Modo leído por el smoke: `COMPLETO` (sin cambiar el control de release).
- `tramitarReclamoPrivacidadSaas`: `ACTIVE`, entorno autorizado `COMPLETO`,
  runtime `saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com`,
  última actualización `2026-12-04T19:41:06Z`.
- `tramitarEntradaPublicaPrivacidadSaas`: `ACTIVE`, entorno autorizado
  `COMPLETO`, mismo runtime dedicado, última actualización
  `2026-12-04T19:41:08Z`.
- La prueba usó el frontend público de staging únicamente para obtener su
  configuración Firebase pública. No se guardó ni se registró la API key.
- El arnés corregido se probó sobre la base
  `main@65d9b5eaf28d4460c5c407cff246fa812d192101`; el cambio del arnés aún no
  estaba integrado. No se desplegaron Functions, Rules ni App Hosting para
  esta comprobación.

## Escenarios

| Escenario | Resultado |
|---|:---:|
| Recepción autenticada bajo el modo actual, con versión `RECIBO_COMPLETO_V1` | PASS |
| Promoción sintética de una entrada pública a expediente con versión `RECIBO_COMPLETO_V1` | PASS |
| Control de release conservado sin cambios | PASS |
| Eliminación de casos, entrada, cliente, operador, tenant y usuario sintéticos | PASS |

Identificador de ejecución: `claim-smoke-e9a0ddfd-0114-43e9-910d-b8ab526a5591`.

## Validación local complementaria

En Firebase Emulator, con `demo-legal-transition`, codebase `saas-legal`, y
secreto HMAC aleatorio temporal local:

- transición `COMPLETO → PAUSADO → INICIAL → PAUSADO → COMPLETO`, recibo y
  promoción en cada modo, lectura durante pausa y rollback: PASS, limpieza PASS;
  ejecución `claim-smoke-9086e72e-3b09-4be5-aa6e-3470b803d9e2`;
- valla con revisión autorizada `COMPLETO` frente a control `INICIAL`: ambas
  rutas rechazadas con `failed-precondition`; rollback y limpieza: PASS;
  ejecución `claim-smoke-0deec5bb-9f15-4674-9bb2-6fbc3f7e6154`.

El secreto temporal del Emulator y sus archivos de configuración se retiraron
al terminar las pruebas.

## Alcance y pendiente

Un intento anterior de ejecutar la transición completa directamente en
staging cambió el control de Firestore sin desplegar entre pasos revisiones de
Functions con modos coincidentes. La valla rechazó correctamente la recepción
en el paso `INICIAL` (`CONTROL_DESPLIEGUE_NO_COINCIDE`) y el `finally` del arnés
limpió los fixtures. Ese intento **no demuestra** que la transición de staging
esté operable.

El arnés ahora limita staging al smoke del modo actualmente desplegado y no
escribe el control. La transición real a `INICIAL` sigue pendiente de ejecutar
el procedimiento secuencial de ADR-SAAS-120: pausa, despliegue/versionado de
ambas Functions, verificación del tráfico y drenaje, despliegue de destino y
cambio autorizado del control. Esta evidencia no certifica el UI de Backoffice,
el despliegue integral de reclamos, la publicación legal ni producción. No se
usaron datos de Diana, no se tocaron producción o Storage y no se enviaron
correos.
