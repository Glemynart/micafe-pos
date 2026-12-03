# ADR-SAAS-116 — validación local y Emulator

Fecha: 2026-12-01
Goal: `G-SAAS-02 → M2 → E2.2`
Rama: `codex/e2-2-tenant-annex-capture`
Base comprobada al iniciar el corte: `origin/main@aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`.

## Revalidación tras integrar #708 — 2026-12-02

La rama fue rebasada sobre `main@18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`.
La prueba Emulator detectó dos defectos reales que la cobertura inicial no
ejercitaba:

1. Las callables del anexo no llamaban al helper compartido de ADR-SAAS-115.
   Ahora el helper común acepta `ANEXO_TENANT` y las tres mutaciones del anexo
   lo invocan directamente dentro de la misma transacción. Un control `EXIGIBLE`
   invalida la proyección de aceptación e incrementa su revisión; un control
   corrupto cancela toda la transacción.
2. El admin podía quedar bloqueado fuera de la ficha necesaria para corregir o
   renovar precisamente la aceptación legal. La verificación de identidad y
   membresía sigue siendo obligatoria y el acceso sigue limitado a un admin
   activo del tenant; solo este flujo de documentos usa la excepción
   `DOCUMENTOS`, igual que el flujo de aceptación.

El test Emulator ya no inyecta una implementación simulada del helper. Usa el
SDK Admin de `functions/` que comparte el código probado, evitando objetos de
timestamp incompatibles entre las dos instalaciones del SDK del monorepo.

| Validación de la corrección | Resultado observado |
| --- | --- |
| Emulator focalizado, escritura real del anexo, invalidación atómica y recibo histórico preservado | 2 PASS, 0 FAIL |
| Suite Emulator legal completa (`npm --prefix functions-legal run test:emulator`) | 11 PASS, 0 FAIL, 0 omitidas; proyecto `demo-legal-acceptance` |
| Caso de control corrupto | Rechazo `LEGAL_RELEASE_CONTROL_INVALID`; transacción revertida |
| `npm --prefix functions run build` | PASS |
| `npm --prefix functions-legal run build` | PASS |
| `npx tsc --noEmit` | PASS |
| `npm run build` | PASS; Next.js 16.4.6 generó las 62 páginas estáticas y rutas dinámicas |
| `npm --prefix functions-legal run test` | 45 PASS, 0 FAIL; 10 Emulator omitidas en esta ejecución sin Emulator |
| `git diff --check` | PASS |

La CI del PR actualizado sigue como validación final; su resultado se registrará
cuando termine.

## Resultado

La declaración tenant, verificación independiente, versionado, auditoría,
revocación e invalidación atómica del control pasaron las validaciones locales
con datos sintéticos. La revalidación posterior a #708, abajo, supersede la base
y el estado de integración descritos en la evidencia inicial del 2026-12-01.

## Validaciones

| Comando | Resultado observado |
| --- | --- |
| `npx tsc --noEmit` | PASS |
| `npm run build` | PASS; incluye `/backoffice/anexos-tenant` |
| `npm --prefix functions run build` | PASS |
| `npm --prefix functions-legal run build` | PASS |
| `npm --prefix functions-legal test` sin Emulator | 38 PASS, 0 FAIL; 10 pruebas Emulator omitidas por no estar levantado el servicio |
| `npx firebase --project demo-legal-acceptance emulators:exec --only firestore "npm --prefix functions-legal run test:emulator"` | 11 PASS, 0 FAIL, 0 omitidas; replica el comando de CI |
| `npm run test:rules` | 54 PASS, 0 FAIL |
| `npm run test:auth-foundation` | 570 PASS, 0 FAIL; 27 omitidas por sus condiciones locales |
| `npm run test:backoffice-ui` | 36 PASS, 0 FAIL |
| `git diff --check` | PASS |

La cobertura Emulator incluye referencias con PII/URL/token rechazadas,
incluidos NIT, cédula y teléfono con puntos o guiones; declaración vinculada al
tenant, facultad independiente, rechazo de autoverificación, cotejo de identidad
y representación, idempotencia, versionado, auditoría, revocación, preservación
del recibo previo y rechazo de snapshot aceptable después de revocar. Rules niega
acceso cliente directo a las colecciones nuevas.

La revisión de código detectó que el filtro anterior solo rechazaba seis dígitos
contiguos. Se endureció el servidor para rechazar seis o más dígitos aunque se
separen con puntuación, evitando que un soporte personal se introduzca como
referencia supuestamente opaca.

## Dependencia de integración

Al iniciar el trabajo, #708 aún no estaba integrado. Tras su integración en
`18f9888`, la rama se rebasó sobre ese SHA y extendió el helper compartido con
`ANEXO_TENANT`; no se copió ni duplicó el mecanismo.

## Límites de autorización

Estas pruebas no utilizaron datos reales ni escribieron fuera de Emulator. No
se inició staging, Storage ni producción; no se enviaron correos, no se
capturaron soportes, no se publicaron documentos legales y no se registró una
aceptación contractual real. Los documentos legales del repositorio continúan
marcados como borrador.

Este resultado acredita las pruebas locales listadas; no certifica la exactitud
de hechos reales del tenant, la suficiencia jurídica de los documentos ni la
preparación de una publicación.

## Excepción de validación sintética en staging — 2026-12-03

Después de la evidencia local anterior, se autorizó expresamente desplegar el
candidato #709 únicamente en staging y ejecutar un smoke con datos sintéticos.
El frontend, las cinco Functions legales y Firestore Rules se cotejaron contra
`3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`. El recorrido autenticado de
Backoffice pasó 12/12 escenarios, sin errores de consola, y verificó limpieza
de cuentas, tenants, fichas y auditoría sintéticos. El reporte y la captura
están en [SMOKE-ANEXO-STAGING-2026-12-03](SMOKE-ANEXO-STAGING-2026-12-03.md).

Esta excepción de staging no cambia los límites restantes: no se modificó
producción o Storage, no se enviaron correos, no se publicaron documentos, no
se creó aceptación real y no se exportaron datos reales. Tampoco certifica la
exactitud de la ficha de Diana ni constituye aprobación jurídica.
