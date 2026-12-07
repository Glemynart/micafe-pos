# Preflight y reconciliación de índices Firestore — G-SAAS-02

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Base revisada:** `main @ 3c5ce70333fdd249c70b7596cb89cb8d7db7821d` (post-merge PR #735).
- **Proyecto productivo:** `micafe-pos` (`882525811433`).
- **Proyecto de staging:** `micafe-pos-staging` (`192423427245`).
- **Alcance de este cambio:** reconciliar el manifiesto versionado con índices observados en producción, dejando evidencia y evitando borrar los dos índices que solo existen allí. No incluye despliegue de producción, Rules, Storage ni datos de negocio.

## PR #735 y preflight de IAM

PR #735 se integró por squash en `main @ 3c5ce70333fdd249c70b7596cb89cb8d7db7821d`. El CI requerido (`47747646698`) y el post-merge (`47751359941`) terminaron `SUCCESS` para el candidato integrado.

En producción se desplegó únicamente `functions:saas-tenant-profile`. `registrarPerfilComercialBodegaV1` está `ACTIVE`, Node.js 22, revisión `registrarperfilcomercialbodegav1-00002-sep`, `Ready` con 100 % de tráfico en `saas-tenant-profile-runtime@micafe-pos.iam.gserviceaccount.com`. El rol `saasTenantProfileRuntime` contiene cinco permisos Firestore: `datastore.databases.get` y `datastore.entities.get/list/create/update`. La cuenta no tiene claves administradas y el rol está vinculado solo a ella. La cuenta Compute conserva `roles/editor` para rollback.

La invocación anónima válida respondió `401 UNAUTHENTICATED`. No se ejecutó el flujo autenticado de escritura en un tenant real ni se usó la sesión de Diana. No se registró una lectura/escritura positiva de esa Function en la auditoría Firestore durante la ventana revisada; por eso el release del runtime no se presenta como smoke autenticado completo.

La política IAM de auditoría productiva contiene `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones. Esta configuración cubre los eventos de acceso a Firestore Native. No se modificaron la política de auditoría, Firestore Rules ni Storage en este corte.

El binding autorreferente `roles/iam.serviceAccountTokenCreator` se retiró de las cuentas Compute predeterminadas de producción y staging, conservando `roles/editor`. Esto quita la autoimpersonación directa de esas cuentas, pero no elimina `actAs` concedido por Editor ni certifica todos los consumidores del proyecto. Producción conserva 113/133 Functions en Compute, 18 en `saas-legal`, una en `saas-platform-context`, una en `saas-tenant-profile`, y seis jobs Scheduler con OIDC de Compute. El retiro de Editor permanece bloqueado hasta terminar inventario de workloads y Policy Simulator.

## Estado de índices en staging

Se desplegó `firestore:indexes` únicamente a `micafe-pos-staging`; no se desplegaron Rules. El proyecto reportó 54/54 índices compuestos `READY` y dos field overrides. Los cuatro índices compuestos relevantes para obligaciones y soporte quedaron `READY`; el field index `relaciones.estado` con `COLLECTION_GROUP / ASCENDING` también quedó `READY`.

Las ejecuciones naturales de `reconciliarAuditoriaPlataformaSaas` y `reconciliarVencimientosComercialesSaas` respondieron HTTP 200 a las 05:23:16Z y 05:23:10Z. `expirarSoportesSaas` devolvió HTTP 500 a las 05:23:20Z porque su índice todavía estaba `CREATING` en ese instante; luego el índice quedó `READY`. Sus siguientes ciclos respondieron HTTP 200 a las 05:28:06Z y 05:33:08Z. `reconciliarAuditoriaPlataformaSaas` respondió HTTP 200 a las 05:28:10Z. El siguiente ciclo natural de quince minutos de `reconciliarVencimientosComercialesSaas` respondió HTTP 200 a las 05:38:21Z. No se forzaron ejecuciones, pues los jobs cambian estados.

## Preflight antes del release

La comparación read-only entre `firestore.indexes.json` y Firestore productivo encontró cinco definiciones del manifiesto que no estaban desplegadas:

| Colección | Campos del índice ausente |
| --- | --- |
| `ventas` | `empresaId ASC`, `estado ASC`, `estadoOperativo ASC`, `fecha ASC` |
| `turnos` | `empresaId ASC`, `fechaApertura ASC` |
| `saas_auditoria` | `agregado.id ASC`, `agregado.tipo ASC`, `registradoEn DESC` |
| `ventas` | `empresaId ASC`, `clienteId ASC`, `schemaVersion ASC`, `estado ASC` |
| `privacidad_entradas_publicas` | `estado ASC`, `receivedAt ASC` |

Entre los faltantes estaba el índice `COLLECTION_GROUP / ASCENDING` para `relaciones.estado`, también definido como field override en el manifiesto. El scheduler productivo `reconciliarVencimientosComercialesSaas` lo requiere; su ejecución natural de las 05:29:01Z falló con `FAILED_PRECONDITION` porque el índice no existía en producción. El postflight confirma el resultado después del despliegue.

Producción tiene además dos índices que no están en el manifiesto y deben preservarse:

| Colección | Campos existentes solo en producción |
| --- | --- |
| `eventos` | `activo ASC`, `fecha ASC` |
| `saas_auditoria` | `agregado.tipo ASC`, `agregado.id ASC`, `registradoEn DESC` |

El manifiesto de este PR agrega esas dos definiciones con el orden observado, además de conservar las 54 definiciones ya versionadas. El despliegue completo esperado queda en 56 índices y evita que las definiciones actuales de producción se pierdan al reconciliar.

## Field override TTL y efecto de retención

El manifiesto también declara TTL para `privacidad_entrada_cuotas.expiresAt`. Esa colección almacena contadores de protección antiabuso: el ID del origen se deriva mediante HMAC; el documento contiene conteo, vencimiento y marca temporal, no el formulario ni el contacto del solicitante. El código asigna vencimiento al cierre de la ventana de 15 minutos más 24 horas.

Activar el TTL en producción hizo elegibles para borrado los contadores ya vencidos y futuros, normalmente dentro de las 24 horas posteriores al vencimiento; no borra reclamos ni consultas. La documentación oficial advierte que el TTL elimina documentos de forma asíncrona y que habilitar una política sobre una colección existente puede borrar en lote los documentos expirados: [Firestore TTL](https://firebase.google.com/docs/firestore/ttl).

El segundo field override es `relaciones.estado`, que crea el índice ascendente con alcance `COLLECTION_GROUP` necesario para las consultas del scheduler. Ambos overrides están presentes en el manifiesto; no se debe desplegar la configuración completa hasta revisar que el inventario incluya los dos índices productivos exclusivos, como hace este PR.

## Ejecución del release y rollback

1. PR #736 quedó integrado por squash en `main @ 0e7af05b732d82f2a2f218fef51aae2a6c834634`; el CI requerido (`47758014999`) y el post-merge (`47761760233`) terminaron `SUCCESS`.
2. Se repitió el preflight por proyecto. El manifiesto de 56 índices no tenía índices remotos exclusivos; antes del despliegue staging requería dos altas y producción cinco. La auditoría Firestore productiva conservaba `DATA_READ` y `DATA_WRITE`, sin exenciones.
3. Se ejecutó `firebase deploy --only firestore:indexes --project micafe-pos-staging`. El proyecto quedó con 56/56 índices compuestos `READY`; `relaciones.estado` quedó `COLLECTION_GROUP / ASCENDING / READY` y TTL de cuotas `ACTIVE`. No se desplegaron Rules, Functions ni Storage.
4. Los schedulers de auditoría, expiración de soportes y vencimientos ejecutaron ciclos naturales HTTP 200 posteriores al despliegue staging (06:18:08Z, 06:18:20Z y 06:23:08Z). No hubo invocaciones manuales.
5. Tras repetir el preflight, se ejecutó `firebase deploy --only firestore:indexes --project micafe-pos`. Producción quedó con 56/56 índices compuestos `READY`; `relaciones.estado` quedó `COLLECTION_GROUP / ASCENDING / READY` y TTL de cuotas `ACTIVE`. No se desplegaron Rules, Functions ni Storage.
6. En producción, auditoría y expiración de soportes respondieron HTTP 200 a las 06:43:08Z y 06:44:10Z. El scheduler de vencimientos respondió HTTP 500 a las 06:44:08Z mientras su índice aún estaba en construcción; después de quedar `READY`, su ciclo natural siguiente respondió HTTP 200 a las 06:59:09Z. No se forzó ninguna ejecución.
7. La relectura postflight confirmó Data Access `DATA_READ` y `DATA_WRITE` sin exenciones. No se modificó la configuración de auditoría.
8. Si el despliegue requiere rollback, conservar índices ya creados hasta validar que no hay consultas dependientes. No borrar datos de negocio ni deshabilitar Rules como parte del rollback. Deshabilitar el TTL detiene eliminaciones futuras, pero no restaura contadores de cuota ya expirados.

## Límites y pendientes

- Este PR no activa aceptación contractual ni publica otra versión legal.
- No certifica exportación, supresión o restauración con datos reales.
- No completa la migración de las 113 Functions ni los seis schedulers que aún usan Compute.
- No certifica un smoke autenticado productivo de la escritura de perfil; no se usó tenant real.
- La primera migración IAM de `saas-tenant-configuration` y la reconciliación de las 113 Functions/seis schedulers restantes de Compute siguen pendientes; `roles/editor` no se retiró.
