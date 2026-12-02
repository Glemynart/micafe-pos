# Evidencia técnica — ADR-SAAS-115

- **Fecha:** 2026-11-30, America/Bogota
- **Goal:** G-SAAS-02 → M2 → E2.2
- **Rama:** codex/e2-2-diana-legal-activation
- **Entorno inicial:** local y Firebase Emulator, exclusivamente con fixtures sintéticos.


**Revalidación posterior — 2026-11-30:** el candidato 2905a4f259640988f5186f8b55c27695b60e5458 quedó desplegado en App Hosting de staging al 100 %; cinco Functions legales objetivo están activas bajo saas-legal-runtime y CI terminó SUCCESS. El smoke autenticado de privacidad en staging pasó 4/4 escenarios sintéticos. Esta evidencia posterior supersede los renglones de límites abajo que indicaban que no se había desplegado ni ejecutado smoke en staging y que CI seguía pendiente. No cambia el dictamen jurídico ni los gates de producción. Véase [evidencia de smoke y rollout](SMOKE-AUTENTICADO-PRIVACIDAD-STAGING-ADR115-2026-11-30.md).

## Hallazgos cerrados

1. Las Rules y el resolver server-side podían divergir después de cambiar la ficha
   legal del tenant, la designación del contacto o la autoridad verificada. El
   control privado ahora conserva las revisiones de esas tres fuentes. Las
   mutaciones server-only existentes de designación (`propose`), verificación
   (`consume`) y revocación invalidan, dentro de la misma transacción, la
   proyección de aceptación y aumentan la revisión del control exigible. La
   resolución server-side vuelve a comparar hash y revisiones actuales. El
   cliente no puede escribir las fuentes ni el control según Rules.
2. El inventario del código confirmó que no existe un escritor de la ficha
   `saas_legal_tenant_annexes`; se crea y actualiza fuera de este flujo. Los
   escritores de `saas_export_contact_authorities` y
   `saas_export_contact_designations` quedan encapsulados en los dos
   repositorios Firestore examinados. Cualquier escritor nuevo de estas fuentes
   debe invalidar el control atómicamente antes de considerarse compatible.
3. Rules fija el ID, versión y hash del bundle v0.16 que el backend declara
   contractual. No vuelve a leer las tres fuentes en cada acceso cliente: el
   Emulator mostró que esos `get()` adicionales excedían el presupuesto de
   accesos de documento disponible para una operación compuesta. La garantía en
   Rules se apoya en que solo Admin SDK puede modificar las fuentes y en la
   invalidación atómica del control por todos los escritores existentes;
   Functions comprueba además hash y revisiones actuales al resolver el release.
4. El fin del periodo comercial se trata como exclusivo en la transición de
   release y coincide con `readinessComercial`: un Trial o periodo con fin en
   la fecha actual no permite activar exigibilidad ese día.

## Pruebas ejecutadas

| Validación | Resultado |
|---|---:|
| `npx tsc --noEmit` | PASS |
| `npm run build` (Next.js 16.4.6) | PASS |
| `npm run build:functions` | PASS |
| `npm --prefix functions-legal run build` | PASS |
| `npm run lint` | PASS |
| `npm --prefix functions-legal test` | 44 PASS, 0 FAIL, 8 SKIP |
| `firebase --project demo-legal-acceptance emulators:exec --only firestore,auth "npm --prefix functions-legal run test:emulator"` | 9/9 PASS |
| `npm run test:rules` | 55/55 PASS |
| `npm run test:auth-foundation` | 570 PASS, 0 FAIL, 27 SKIP |

Las pruebas cubren el bundle obsoleto, recibo válido, incremento de revisión con
aceptación anulada, tenant vecino, contrato y suscripción, expiración comercial,
propuesta/verificación/revocación de contacto, atomicidad del recibo y aislamiento
de expedientes. Los casos de Rules y Functions Emulator se ejecutaron contra
emuladores locales con datos sintéticos.

## Dictamen técnico del cambio

Los dos hallazgos de coherencia detectados en la auditoría anterior quedan
corregidos y cubiertos por pruebas locales. Este resultado evalúa únicamente el
código de este PR; no es una revisión jurídica profesional ni certifica staging
o producción.

## Límites que continúan vigentes

- Los documentos v0.16 continúan en borrador y el bundle en `PREPARACION`; no se
  debe ofrecer aceptación contractual.
- El Trial de 15 días aprobado para Diana venció el 2026-11-09. Este cambio no
  renueva ni modifica precio, plan, oferta o vigencia comercial.
- Aún faltan el anexo tenant verificado y la autoridad/contacto de Diana.
- El preflight de staging observó un rollout anterior al candidato. No se
  desplegó ni se ejecutó smoke de esta rama en staging.
- No se modificó producción, IAM, Storage, datos reales ni reglas remotas.
- Siguen pendientes la revisión humana y los checks de CI del nuevo HEAD del PR.
