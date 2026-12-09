# Postflight IAM — `saas-platform-financial-account-provisioning` — staging

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **ADR:** ADR-SAAS-105, alternativa C, migración gradual por codebase.
- **Fecha local:** 2026-12-08, America/Bogota. Timestamps de GCP y GitHub en esta evidencia están en UTC.
- **SHA desplegado:** `6737b579e0c65ae00f1ce6cf4080f6e166dc1c2d` (`main`, PR #757).
- **CI requerido de #757:** run `48198207978`, `SUCCESS`; 129 pasos, cero fallidos.
- **CI post-merge:** run `48203119757`, `SUCCESS` para `6737b579e0c65ae00f1ce6cf4080f6e166dc1c2d`.
- **Entorno único:** `micafe-pos-staging` (`192423427245`). Producción no se consultó ni modificó durante este piloto.

## Cambios remotos aplicados

Tras repetir el preflight read-only y esperar el CI post-merge:

1. Se creó `saas-platform-finacct-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
2. La cuenta está habilitada y no tiene claves administradas por usuario.
3. Se creó el rol `projects/micafe-pos-staging/roles/saasPlatformFinancialAccountRuntime` con exactamente:
   - `datastore.databases.get`
   - `datastore.entities.get`
   - `datastore.entities.list`
   - `datastore.entities.create`
   - `datastore.entities.update`
4. El único binding de ese rol es a la cuenta runtime dedicada.
5. Se conservó `roles/editor` de la cuenta Compute para rollback; no se retiraron permisos compartidos.
6. Se desplegó exclusivamente `functions:saas-platform-financial-account-provisioning` desde `main@6737b57` con Firebase CLI 15.34.0. No se desplegaron Rules, Storage ni otros codebases.

## Verificación del servicio

- `provisionarCuentaOperativaTenantSaas`: `ACTIVE`, Gen 2, Node.js 22, `us-central1`.
- Revisión lista: `provisionarcuentaoperativetenantsaas-00003-gij`; 100 % del tráfico va a esa revisión.
- Identidad runtime observada: `saas-platform-finacct-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Build identity observada: cuenta Compute predeterminada, sin cambio.
- Firestore Data Access: `DATA_READ` y `DATA_WRITE` activos para `datastore.googleapis.com`, sin `exemptedMembers`.

## Smoke sintético y resultado

- El endpoint callable sin autenticación respondió HTTP `401` con `UNAUTHENTICATED`.
- Se usó la sesión autorizada de Backoffice de staging y se creó, por el flujo canónico de Bootstrap, el tenant sintético `E2_2-IAM-FINPROV-SMOKE-20261209` (`MVP_COMERCIAL` v2, trial estándar de 30 días). No se vinculó a una persona ni a un tenant Dusema real.
- La primera ejecución autenticada de `provisionarCuentaOperativaTenantSaas`, con clave y nombre sintéticos, mostró el resultado **Cuenta operativa provisionada**. Cloud Audit Logs de Data Access registró a las `2026-12-09T04:18:19Z` dos `Firestore.Commit` exitosos bajo `saas-platform-finacct-runtime`: un commit con la cuenta y sus recibos de comando/idempotencia, y otro con la obligación y evidencia de auditoría. Los permisos observados incluyeron `datastore.entities.create` y, para el registro de auditoría, `datastore.entities.create/update`; no se imprimieron valores de documentos.
- El segundo envío usó la misma clave operativa de negocio, pero la interfaz creó nuevos `commandId`, `idempotencyKey` y `correlationId` mediante `crypto.randomUUID()` en cada invocación. El servicio respondió `CUENTA_YA_EXISTE [409]`; Data Access registró `Rollback` a las `2026-12-09T04:18:41Z` y no registró un tercer `Commit`. Este resultado confirma rechazo del duplicado de clave de negocio, **no** un replay del mismo comando idempotente.
- El 2026-12-09 se añadió y ejecutó `functions-platform-financial-account-provisioning/src/account-provisioning.firestore-emulator.test.ts` contra un Firestore Emulator local y un project ID `demo-` exclusivo. Reutilizó exactamente el mismo envelope en las dos llamadas; verificó una cuenta, recibos de comando/idempotencia, una obligación de auditoría `EMITIDA` y una sola evidencia. El test limpia los documentos sintéticos al terminar. Ejecución reproducible desde la raíz (con dependencias del codebase instaladas):

  ```powershell
  $env:NODE_PATH = (Resolve-Path '.\functions-platform-financial-account-provisioning\node_modules').Path
  firebase.cmd --project demo-e2-2-financial-account-idempotency emulators:exec --only firestore "npm --prefix functions-platform-financial-account-provisioning run build && npm --prefix functions-platform-financial-account-provisioning test"
  ```

  Resultado: build y `13/13` pruebas del codebase pasaron. El project ID `demo-` evita apuntar a Firebase remoto y el CLI confirmó que los servicios no emulados fallarían. La prueba unitaria existente `replay idempotente no duplica cuenta, comando ni auditoría` también sigue pasando. El test de Emulator importa el artefacto compilado del codebase para compartir la misma instalación de Firebase Admin usada al desplegar; `test:emulator` construye ese artefacto antes de correr. CI ejecuta el caso Emulator en un paso dedicado. Esta evidencia valida el comportamiento transaccional en Emulator; no es un replay autenticado contra staging. La interfaz actual genera un envelope nuevo en cada envío y no se reutilizaron credenciales ni se alteró la UI para simularlo.
- Tras el smoke, se ejecutó **Suspender** por la acción canónica de lifecycle. Backoffice confirmó empresa `suspendida`, revisión 2; suscripción `trialing`, revisión 1. La credencial temporal permaneció pendiente de activación y no se utilizó. El tenant no quedó operativo.
- El intento previo contra `E2_2-BODEGA-STAGING-FIXTURE` sigue siendo evidencia negativa: el lifecycle rechazó reactivarlo con `READINESS_COMERCIAL_INCOMPLETA [400]`, sin modificar su estado `suspendida` ni su suscripción `suspended`.

## Dictamen y siguiente condición

**Resultado: escritura positiva y evidencia de auditoría verificadas en staging bajo la identidad dedicada; replay de mismo envelope verificado por separado en Firestore Emulator; el tenant de smoke quedó suspendido.** No se hizo replay remoto contra staging porque el formulario genera claves nuevas en cada envío. La evidencia separa correctamente el `409` remoto de duplicado comercial del replay idempotente y no reutiliza credenciales de sesión. Si se requiere un replay autenticado remoto como criterio adicional, se necesita un mecanismo de smoke aprobado que preserve el envelope de manera segura.

No se omitió el lifecycle gate ni se alteró directamente la suscripción. No se usaron datos reales de clientes y no se trasladó la prueba a Diana.

## Límites preservados

- Sin cambios en producción, Rules, buckets ni datos de clientes reales. No se cambiaron políticas o contenido de Storage, otros codebases ni build identity.
- `roles/editor` se conserva para rollback; no se declara completada la migración IAM global de las 117 Functions.
- La política de auditoría demuestra configuración, no garantiza por sí sola captura de cada evento.
- La lectura verificada queda limitada a la ejecución sintética indicada; no equivale a una certificación global de mínimo privilegio.
