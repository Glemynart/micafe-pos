# Master Security Plan — MiCafe POS SaaS

Estado: `VIGENTE` para el corte P1-09 basado en `origin/main @ 9cdb25f0ad52eb1e3b4a44c6f6e924403a43f3b9` al 2026-08-22.

Este documento registra controles y riesgos relevantes para G-SAAS-02. No declara desplegado en producción ningún recurso que no tenga evidencia de despliegue. Los riesgos fuera del Trial permanecen en backlog y no se convierten en alcance automáticamente.

## Modelo de autoridad

- `empresas/{empresaId}.estado`: lifecycle del tenant.
- `membresias/{empresaId}_{uid}`: membresía, rol, permisos y estado.
- Claims Auth: proyección emitida por Functions.
- `configuraciones/{empresaId}`: configuración tenant-aware.
- Functions/Admin SDK: autoridad de provisioning, lifecycle, operaciones críticas y auditoría.
- Firestore/Storage Rules: frontera de acceso del cliente y aislamiento por `empresaId`.

No se usa Espacio como frontera de seguridad ni se introduce una Sede técnica para G-SAAS-02.

## Controles implementados en `main`

- Firestore Rules con fallback deny, aislamiento tenant-aware y colecciones críticas backend-only.
- Storage Rules tenant-aware, límites de tamaño y tipos MIME.
- Auth con membresía canónica, claims proyectados y credenciales operativas temporales.
- Commands server-authoritative con envelope, idempotencia, auditoría y efectos transaccionales para operaciones críticas.
- Ledger financiero e inventario append-oriented; los egresos son backend-only
  y no se crean, modifican ni borran desde el cliente. Las mutaciones de stock
  de catálogo y mermas quedan bajo el cutover aceptado de `ADR-SAAS-030`.
- Las reservas internas y su agenda quedan bajo el cutover aceptado de
  `ADR-SAAS-033`; cancelación y completado usan Functions idempotentes y el
  cliente no puede escribir esas colecciones.
- Backoffice para consulta, lifecycle, soporte consentido, recuperación de credenciales y auditoría.
- CI con typecheck, builds, Rules, Storage Rules, Functions, Emulator y E2E según superficie.

## Controles obligatorios antes del Trial

- SHA de aplicación y Functions identificado.
- CI verde para ese SHA.
- Rules y Storage desplegados y verificados en el proyecto correcto.
- Smoke test productivo sin datos inventados.
- Secretos fuera de Git y evidencia redactada.
- Punto de recuperación, rollback y responsable operativo.
- Runbook de provisioning, soporte, incidentes y recuperación validado.

## Riesgos pendientes del Goal

| Riesgo | Estado | Tratamiento |
|---|---|---|
| Functions productivas no demostradas contra el SHA actual | Pendiente | Gate M4: despliegue identificable y smoke test |
| Identidad runtime compartida por Functions productivas | Hallazgo confirmado el 2026-11-26: 117 Functions v2 usan la cuenta Compute predeterminada, con `roles/editor` a nivel de proyecto. También seis jobs de Cloud Scheduler la usan como identidad OIDC. | `ADR-SAAS-105` fue aceptado para migración gradual por codebase y piloto en staging. No retirar Editor ni cambiar IAM productivo hasta completar inventario global, probar permisos mínimos y cerrar gates por codebase. Compute Engine y Cloud Asset Inventory no pudieron verificarse porque sus APIs están deshabilitadas; no se habilitaron. |
| Recuperación productiva no ensayada | Pendiente | Gate M4: backup/restore o justificación documentada |
| Enforcement contractual por tenant | Arquitectura aceptada por ADR-SAAS-115; implementación pendiente | Implementar control/proyección server-only y guardas en Functions, API y Rules. Mantener tenants no incluidos sin cambio y conservar disponibles autenticación, documentos, privacidad, soporte y aceptación. Staging sintético y release identificable antes de activar; no publicar borradores ni cambiar comerciales. |
| Mutaciones directas históricas de stock, mermas y reservas internas | Remediado y desplegado | `ADR-SAAS-030`/PR #322 y `ADR-SAAS-033`/PR #323 integrados; las 79 Functions y Rules fueron desplegadas/reconciliadas. El release productivo aún exige smoke y recovery independientes. |
| Escrituras directas y callable legacy de `/compras` en Bodega | Diseño aceptado; controles no implementados | `ADR-SAAS-072` acepta denegar create/delete cliente solo para `BODEGA_MVP1` por proyecto; `ADR-SAAS-075` acepta que `registrarCompraOperativaV1` rechace ese vertical también en replay, preservando otros verticales. Implementar y verificar cliente, callable y Rules juntos; sin deploy hasta Gate C y gates aplicables. |
| Corte de Rules con compras en curso | Implementación local pendiente de release | `ADR-SAAS-081` acepta un control de release por tenant, server-authoritative y fail-closed para nuevas compras. No usa lifecycle `suspendida`; Functions, Rules, inicialización de controles, ventana y smoke siguen requiriendo autorizaciones separadas. |
| Colisión de IDs de Functions Bodega con `saas-auth` | Diseño aceptado; renombre no implementado | `ADR-SAAS-074` aceptó los cuatro conflictos activos observados; `ADR-SAAS-076` amplía el renombre a los once IDs duplicados en manifiestos (los otros siete no están confirmados activos en producción). Preserva `saas-auth`. Cambiar cliente/Functions, pasar gates C/D/F/G/H; no autoriza deploy. |
| Perfil comercial inicial Bodega sin readiness fiscal | Diseño aceptado; flujo no implementado | `ADR-SAAS-073` acepta callable aislada y campos canónicos para que Diana complete los datos de negocio y opere en DEMO sin facturación electrónica. No autoriza crear tenant real, recibir PII ni desplegar. |
| Fiscalidad externa | Condicional | Solo si el cliente selecciona FISCAL y aporta datos aprobados |
| Hardware de impresión | Condicional | Validar modelo/driver 58/80 mm si el cliente lo requiere |
| MT-U10 límites/consumo | Fuera de G-SAAS-02 | No implementar sin necesidad y decisión de producto |
| MT-U11 multiempresa por identidad | Fuera de G-SAAS-02 | Un usuario → un tenant es suficiente |
| Reservas públicas/Wompi de clientes | Remediación autorizada; capacidad desactivada | `ADR-SAAS-036` exige precio servidor, intención inmutable, validación exacta, saga fiscal, cuenta tenant-aware y WAF antes de activar. No cambia reservas internas de `ADR-SAAS-033` ni billing SaaS. |
| Wompi como billing SaaS, offline y centro completo de notificaciones | Fuera de G-SAAS-02 | No implementar sin nueva decisión de producto. La alerta durable de solicitud pendiente de Bodega es una excepción específica aceptada por ADR-SAAS-065; su IAM y despliegue continúan limitados a staging por ADR-SAAS-066/067 y sus gates. |

## Respuesta a incidentes

ADR-SAAS-120 añade para el plazo de reclamos un límite de modo por revisión de despliegue, separado del control de Firestore. No protege los expedientes frente a escrituras directas de una identidad con permisos amplios; el corte requiere comprobar IAM, configuración, drenaje y rollback antes de activarlo.

P0/P1 exige contener, reproducir, corregir mediante PR, probar, fusionar, desplegar, verificar y registrar. No se ocultan incidentes ni se reinicia artificialmente el Trial.

Una corrección financiera no elimina silenciosamente el hecho original ni modifica directamente cuentas o ledger. Debe utilizar un command backend canónico o permanecer escalada como dependencia.

## Evidencia y privacidad

No se versionan PINs, tokens, service accounts, credenciales fiscales ni documentos completos con PII. La evidencia conserva estados, identificadores mínimos, fechas, SHA, resultados y referencias de auditoría.
