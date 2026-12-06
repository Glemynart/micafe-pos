# Preflight IAM productivo — `saas-platform-context` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`
**Proyecto verificado:** `micafe-pos` (`882525811433`)
**Identidad de consulta:** cuenta del responsable con `roles/owner` (correo omitido)
**Tipo:** consultas read-only; no se modificaron cuentas, roles, Functions, Rules,
Storage, Firestore ni datos de tenants.

## Estado actual confirmado

- `consultarContextoPlataforma` está `ACTIVE` en `us-central1`, con runtime
  `882525811433-compute@developer.gserviceaccount.com`, revisión
  `consultarcontextoplataforma-00017-xaj` y tráfico al 100 %. Su última
  actualización observada fue `2026-10-25T06:19:11Z`.
- La cuenta
  `saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com` y el rol
  `projects/micafe-pos/roles/saasPlatformContextRuntime` todavía no existen.
- Inventario actual de `us-central1`: 133 Functions, de las cuales 115 usan la
  identidad Compute predeterminada y 18 `saas-legal-runtime`. Los seis jobs de
  Scheduler consultados también usan OIDC de la cuenta Compute.
- La política de proyecto conserva `roles/editor` para la cuenta Compute, la
  cuenta de servicios de Google Cloud y `micafe-pos@appspot.gserviceaccount.com`.
  No se quitaron estos bindings porque todavía hay workloads activos que usan
  la cuenta Compute.

## Auditoría

- `datastore.googleapis.com`: `DATA_READ` y `DATA_WRITE`, ambos sin exenciones.
  La prueba sintética de Firestore descrita en
  [`FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md`](FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md)
  confirmó la generación de eventos de lectura y escritura. El audit config se
  revalidará antes del deploy.
- `iam.googleapis.com`: `DATA_READ`, sin exenciones. Google documenta que la
  generación de tokens del Service Account Credentials API se audita como
  Data Access bajo este servicio. Una consulta de 30 días no devolvió eventos
  `GenerateAccessToken`; esta ausencia no demuestra que no hubiera uso antes
  de habilitarse la auditoría.
- La consulta de Admin Activity sí devolvió eventos `iam.serviceAccounts.actAs`
  el 6 de diciembre, por el propietario del proyecto y agentes de servicio
  administrados por Google, contra identidades de Compute, Functions y Firebase
  App Hosting. Sus marcas de tiempo coinciden con las ventanas de despliegue
  observadas; el log prueba uso de `actAs` para adjuntar identidades, no que se
  hayan emitido tokens ni que hubiese acceso indebido. Se conservan los eventos
  y las ventanas de observación, sin inferir ausencia histórica de uso.
- El alcance de Cloud Asset y la política efectiva de IAM confirman que
  `roles/editor` da a la Compute predeterminada `iam.serviceAccounts.actAs` en
  el proyecto. Por ello separar el runtime de una función reduce sus permisos
  de datos, pero no cierra por sí solo la ruta de `actAs` mientras quede Editor.

## Rol mínimo candidato

Se conserva la matriz demostrada en Emulator y staging:

- `datastore.databases.get`
- `datastore.entities.get`
- `datastore.entities.create`
- `datastore.entities.update`

No incluye `list`, `delete`, permisos de Auth, Storage, Scheduler, Cloud Run o
IAM, privilegios de despliegue ni `roles/editor`. La evidencia de las cuatro
operaciones del flujo de autorización y auditoría está en
[`MATRIZ-PERMISOS-SAAS-PLATFORM-CONTEXT-2026-12-06.md`](MATRIZ-PERMISOS-SAAS-PLATFORM-CONTEXT-2026-12-06.md)
y el resultado de staging en
[`RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md`](RESULTADO-PILOTO-SAAS-PLATFORM-CONTEXT-STAGING-2026-12-06.md).

## Orden autorizado y precondiciones del corte

1. Integrar a `main` el cambio de identidad, pruebas y documentos revisados.
2. Confirmar nuevamente SHA, proyecto, estado del Function, Data Access de
   Firestore, rol y cuenta dedicados ausentes, e IAM sin cambios inesperados.
3. Crear la cuenta runtime y el rol custom en producción; conceder el rol solo
   a esa identidad. No tocar bindings de Compute ni service agents.
4. Desplegar exclusivamente `functions:saas-platform-context` desde el SHA
   integrado, sin desplegar Rules, Storage ni otros codebases.
5. Verificar Function `ACTIVE`, identidad runtime dedicada y 100 % de tráfico;
   comprobar logs Data Access del camino sintético negativo de autorización y
   un smoke positivo con operador real autorizado, sin mostrar datos privados.
6. Si no se dispone de una sesión positiva autorizada, no se afirmará smoke
   completo. El estado técnico del deploy quedará claramente distinguido de la
   validación autenticada.

## Rollback y límites

- SHA inmediatamente anterior al piloto de staging y a este cambio: `16d8f73410e2e5811a5457297f21730e43f9eb1c`. Permite reconstruir el runtime
  previo para esta callable si el release falla; no cambia el resto del
  proyecto.
- Mantener la identidad Compute y sus bindings intactos durante el corte para
  permitir rollback. Conservar la cuenta/rol nuevos si ya no reciben tráfico;
  no borrarlos hasta verificar ausencia de consumidores.
- No retirar `roles/editor`, no modificar service accounts de Google, no tocar
  otros codebases ni los seis jobs Scheduler. La migración de 115 Functions y
  Scheduler requiere inventarios, matrices, pilotos y gates separados.
- El preflight no certifica que no haya habido impersonación, no retira
  `actAs`, no certifica IAM heredado de organización/carpeta y no prueba
  exportación, supresión o restauración de datos reales.
