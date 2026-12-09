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
- Se usó la sesión autorizada ya abierta en el Backoffice de staging. La empresa inspeccionada fue únicamente el fixture sintético retenido `E2_2-BODEGA-STAGING-FIXTURE`.
- La ficha muestra estado de empresa `suspendida` y suscripción `suspended`. El código de la callable exige estado empresarial `trial` o `activa` y rechaza los demás con `EMPRESA_NO_OPERATIVA`.
- El intento autenticado con clave `smoke-iam-20261209` y nombre sintéticos llegó al runtime dedicado. Data Access registró, alrededor de `2026-12-09T01:47:39Z`, llamadas `BatchGetDocuments`, `RunQuery` y `Rollback` bajo esa identidad. No se observó un evento `Firestore.Commit` bajo la cuenta en la ventana revisada; no hubo confirmación de creación y la transacción abortada no escribió la cuenta ni sus recibos. El código rechaza el estado suspendido con `EMPRESA_NO_OPERATIVA`.
- La prueba muestra que el runtime obtiene acceso de lectura y que un fallo de precondición aborta la transacción sin commit. **No demuestra el camino autorizado de escritura, la creación de recibos, el replay idempotente ni la evidencia de auditoría de éxito.**
- Después de ese intento, el 2026-12-08 se invocó únicamente la acción canónica **Reactivar** de Backoffice para el mismo fixture sintético. El lifecycle respondió `READINESS_COMERCIAL_INCOMPLETA [400]`; la página continuó mostrando empresa `suspendida`, revisión 3, y suscripción `suspended`, revisión 2. No hubo reactivación ni se volvió a ejecutar la callable de provisioning.
- El código de lifecycle requiere readiness comercial vigente o relación contractual elegible para pasar la empresa a `activa`. La respuesta no identifica cuál registro o vigencia causó la falta; esta evidencia no inspecciona ni atribuye datos contractuales del fixture.
- No se creó otra empresa ni se intentó usar un tenant real. No se escribieron directamente documentos Firestore ni se modificó el estado de suscripción. La página quedó abierta en la ficha del fixture.

## Dictamen y siguiente condición

**Resultado: IAM y despliegue staging completados; certificación positiva del piloto pendiente.** No se debe declarar completo el piloto hasta probar creación, recibos, replay idempotente y evidencia con una empresa sintética en estado `trial` o `activa`.

El fixture retenido sigue suspendido y no se pudo reactivar por la vía canónica porque no satisface el preflight comercial. El siguiente smoke necesita un tenant sintético autorizado que ya tenga readiness comercial vigente o que se habilite por el flujo comercial aprobado; no se debe omitir el lifecycle gate ni cambiar directamente la suscripción. No se debe trasladar la prueba a Diana.

## Límites preservados

- Sin cambios en producción, Rules, buckets ni datos de clientes reales. No se cambiaron políticas o contenido de Storage, otros codebases ni build identity.
- `roles/editor` se conserva para rollback; no se declara completada la migración IAM global de las 117 Functions.
- La política de auditoría demuestra configuración, no garantiza por sí sola captura de cada evento.
- La lectura verificada queda limitada a la ejecución sintética indicada; no equivale a una certificación global de mínimo privilegio.
