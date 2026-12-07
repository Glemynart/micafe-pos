# Preflight IAM — `saas-tenant-profile` — producción — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Base inspeccionada:** `main@a13a5c20e60e61ee306a8a0d98b0ad6a6b7430fc`  
**Proyecto:** `micafe-pos` (`882525811433`).  
**Tipo de operación:** solo lectura. No se modificaron Functions, IAM, tráfico, Firestore, Rules ni Storage.

## Resultado del preflight

| Control | Resultado observado |
| --- | --- |
| Callable objetivo | `registrarPerfilComercialBodegaV1`, `ACTIVE`, Node.js 22, `us-central1` |
| Runtime actual | `882525811433-compute@developer.gserviceaccount.com` |
| Revisión lista / tráfico | `registrarperfilcomercialbodegav1-00001-xen`, `Ready=True`, 100 % |
| Última actualización | `2026-10-14T09:29:23.737387075Z` |
| Cuenta productiva propuesta | `saas-tenant-profile-runtime@micafe-pos.iam.gserviceaccount.com`, ausente al preflight |
| Rol custom propuesto | `saasTenantProfileRuntime`, ausente al preflight |
| Auditoría Data Access | `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones |
| Compute `roles/editor` | Binding existente, se conserva para rollback |

El inventario productivo mostró la callable existente con el nombre y entry
point esperados. El codebase en `main` declara exactamente una callable para
`saas-tenant-profile`; el código de este PR delimita el cambio a esa función y
falla cerrado para cualquier proyecto que no esté explícitamente mapeado.
El rol candidato es el mismo validado en staging: cinco permisos de Firestore
justificados en
[`MATRIZ-PERMISOS-SAAS-TENANT-PROFILE-2026-12-07.md`](MATRIZ-PERMISOS-SAAS-TENANT-PROFILE-2026-12-07.md).

## Evaluación

No se observó una divergencia que impida preparar la migración específica de
este codebase: el runtime actual es el esperado, los recursos dedicados todavía
no existen y la política directa del proyecto habilita los logs de auditoría de
acceso a datos sin exenciones. El usuario activo de despliegue tiene
`roles/owner` directo en el proyecto. El cambio debe pasar primero por PR y CI;
antes de cualquier escritura o despliegue se repetirá este preflight contra el
SHA integrado y se comprobará el binding específico del rol.

Este preflight no autoriza ni ejecuta por sí solo el deploy. La autorización
operativa acotada está documentada en
[`ADR-SAAS-105`](../../../ADR-SAAS-105-identidades-runtime-functions-minimo-privilegio.md).
Quedan fuera Rules, Storage, Scheduler, otros codebases, service agents y el
retiro de `roles/editor`.
