# Postflight IAM — `saas-tenant-configuration` — staging

**Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`

**Proyecto:** `micafe-pos-staging` (`192423427245`)

**Fuente integrada:** `main@2b69315cc3f41188fc04c4bf86173bb8dcd55981`

**Alcance:** solo `saas-tenant-configuration` en staging. Producción, Rules, Storage y aceptación legal no se modificaron.

## Integración y despliegue

- PR #738 se integró por squash en `a763ac58c771c4863bb8513817d2836c4b68ea8b`; su CI post-merge `47777563711` terminó `SUCCESS`.
- PR #739 corrigió el ID de cuenta de servicio para cumplir el límite de IAM. Se integró por squash en `2b69315cc3f41188fc04c4bf86173bb8dcd55981`; sus checks requeridos (`47778977317`) y el CI post-merge (`47783799222`) terminaron `SUCCESS`.
- `obtenerConfiguracionEmpresa` está `ACTIVE` en `us-central1`, runtime Node.js 22 y con `saas-tenant-config-runtime@micafe-pos-staging.iam.gserviceaccount.com`. La actualización remota fue `2026-12-07T08:54:32.471196204Z` y el hash de Functions reportado por Firebase es `818ccf92026a036b119e5cd8b8e17610ac9758da`.
- El rol `projects/micafe-pos-staging/roles/saasTenantConfigurationRuntime` está en etapa `BETA` y contiene exactamente `datastore.entities.get` y `firebaseauth.users.get`. El único binding de este rol apunta a la cuenta runtime dedicada.
- La cuenta no tiene llaves `USER_MANAGED`; el listado mostró únicamente una llave `SYSTEM_MANAGED` administrada por Google. La cuenta Compute predeterminada conserva `roles/editor` para rollback del piloto.

## Smoke autenticado sintético

Se creó un usuario Firebase Auth temporal, se le asignaron claims y se prepararon exclusivamente documentos sintéticos de empresa, membresía y configuración. No se envió correo ni se consultó o modificó el tenant de Diana.

| Escenario | Resultado |
| --- | --- |
| Lectura callable autenticada | `PASS` |
| Llamada sin autenticación rechazada como `UNAUTHENTICATED` | `PASS` |
| `empresaId` ajeno enviado por el cliente ignorado; prevaleció el claim autenticado | `PASS` |
| Eliminación del usuario y los tres documentos de prueba | `PASS` |

El primer intento llegó correctamente a la callable, pero el runner local comprobó el nombre comercial en una ruta incorrecta. Se corrigió la aserción y se repitió el smoke completo; el resultado final fue `PASS`. El runner temporal y el archivo local de configuración Firebase se eliminaron después.

## Auditoría y postflight

- La política de auditoría del proyecto conserva `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`; no se observaron miembros exentos.
- En la ventana de auditoría consultada, la identidad runtime generó 10 eventos `google.firestore.v1.Firestore.BatchGetDocuments`, todos sin código de error y sin eventos de escritura. La consulta de errores `severity >= ERROR` para la revisión Cloud Run no devolvió registros.
- La relectura de la Function confirmó estado `ACTIVE`, cuenta runtime dedicada, hash esperado y el codebase `saas-tenant-configuration`.
- No se desplegaron Rules ni Storage, no se alteraron documentos de negocio y no se desplegó ni escribió en producción.

## Resultado y límites

El piloto de mínimo privilegio para este codebase en staging queda **verificado**. Esto demuestra el camino sintético de lectura de esta callable bajo la identidad dedicada; no certifica operaciones con el tenant real, aceptación contractual, autorización por Rules ni otros codebases.

El track IAM sigue incompleto: se debe continuar el inventario de consumidores de la cuenta Compute, evaluar dependencias con Policy Simulator y migrar cada codebase mediante su propia matriz, prueba, preflight y rollback. `roles/editor` no se debe retirar todavía. Producción no queda autorizada por este postflight.

**Evidencia relacionada:** [matriz y preflight IAM](MATRIZ-IAM-SAAS-TENANT-CONFIGURATION-STAGING-2026-12-07.md); [PR #738](https://github.com/Glemynart/micafe-pos/pull/738); [PR #739](https://github.com/Glemynart/micafe-pos/pull/739).
