# ADR-SAAS-116 — validación local y Emulator

Fecha: 2026-12-01  
Goal: `G-SAAS-02 → M2 → E2.2`  
Rama: `codex/e2-2-tenant-annex-capture`  
Base comprobada al iniciar el corte: `origin/main@aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`.

## Resultado

La declaración tenant, verificación independiente, versionado, auditoría,
revocación y controles de Rules pasaron las validaciones locales indicadas
abajo con datos sintéticos. La integración de invalidación del control de
exigibilidad sigue pendiente de ADR-SAAS-115 (#708); la implementación falla
cerrada si existe ese control y todavía no se inyecta su adaptador compartido.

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

Al consultar #708, estaba abierto, CI requerido `SUCCESS`, `mergeStateStatus`
`CLEAN` y sin decisión de revisión humana. Su helper
`invalidarControlLegalPorCambioFuente` aún limita la fuente a
`DESIGNACION_CONTACTO | AUTORIDAD_CONTACTO` y no se encuentra en la base
comprobada. Después de la revisión e integración humana de #708, esta rama debe
actualizarse contra `main`, añadir `ANEXO_TENANT` al contrato compartido,
inyectar el helper en las tres escrituras y repetir las validaciones afectadas.
No se copió ni duplicó el mecanismo.

## Límites de autorización

Estas pruebas no utilizaron datos reales ni escribieron fuera de Emulator. No
se inició staging, Storage ni producción; no se enviaron correos, no se
capturaron soportes, no se publicaron documentos legales y no se registró una
aceptación contractual real. Los documentos legales del repositorio continúan
marcados como borrador.

Este resultado acredita las pruebas locales listadas; no certifica la exactitud
de hechos reales del tenant, la suficiencia jurídica de los documentos ni la
preparación de una publicación.
