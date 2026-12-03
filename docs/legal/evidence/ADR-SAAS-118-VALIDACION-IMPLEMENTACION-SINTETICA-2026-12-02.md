# Evidencia de implementación sintética — ADR-SAAS-118

**Fecha local:** 2026-12-02 (America/Bogota)

**Proyecto:** G-SAAS-02 → M2 → E2.2

**Rama:** codex/e2-2-real-contact-channel-adr

**Base validada:** origin/main en 18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a
**PR:** [#714](https://github.com/Glemynart/micafe-pos/pull/714)

## Alcance probado

La implementación permite consumir un desafío únicamente desde la sesión
autenticada de un admin activo del mismo tenant. El servidor deriva UID y tenant
de la sesión, verifica la membresía dentro de la transacción y guarda la
atribución del operador iniciador y del admin que verificó.

El código solo puede escribirse en un proyecto demo-* con Firestore Emulator.
El token se almacena como SHA-256, dura hasta diez minutos, se consume una vez
y queda invalidado después de cinco códigos incorrectos. Una designación admite
hasta tres desafíos en una hora y no permite crear otro mientras haya uno vigente.
Las Rules mantienen inaccesibles desde clientes los desafíos, destinos,
controles de límite, versiones y eventos. Las autoridades sintéticas de
Backoffice y los registros antiguos sin actor verificador no habilitan el anexo
ni el exportador.

## Resultados reproducibles

| Validación | Resultado |
|---|---:|
| npm --prefix functions-legal run build | PASS |
| npm --prefix functions-legal test | 46 PASS, 0 FAIL, 10 omitidas por requerir Emulator |
| npx firebase emulators:exec --only firestore --project demo-legal-contact "npm --prefix functions-legal run test:emulator" | 11 PASS, 0 FAIL |
| npm run test:rules | 55 PASS, 0 FAIL |
| npm run build:functions | PASS |
| npm run test:auth-foundation | 575 PASS, 0 FAIL, 29 omitidas por requerir Emulator |
| ESLint focalizado sobre los archivos cambiados | PASS |
| git diff --check | PASS |

Los escenarios de Emulator cubren admin válido, tenant vecino, rol insuficiente,
membresía inactiva, UID iniciador/verificador, código incorrecto, bloqueo al
quinto intento, expiración, repetición, límite de envíos, no filtración del
destino/secreto y fallo cerrado fuera del proyecto demo. La suite de Rules
comprueba además la denegación de lectura y escritura de challenge_limits.

## Límites

No se conectó proveedor real, no se envió correo o WhatsApp, no se desplegó a
staging ni producción, no se consultaron ni modificaron datos reales, no hubo
exportación real, no se publicaron documentos y no se registró aceptación
contractual. Esta evidencia acredita implementación local y pruebas sintéticas;
no certifica un canal real ni habilita la operación de Diana.
