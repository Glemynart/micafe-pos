# Postflight IAM — `saas-platform-tenant-access` — staging — 2026-12-07

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Proyecto:** `micafe-pos-staging` (`192423427245`).
- **Fuente integrada y desplegada:** `main@f29b0291dcd09a2a86bc2a8269f04d6881f93cfe`.
- **Alcance:** las dos Functions de `saas-platform-tenant-access` en staging. No incluye producción.
- **Zona horaria:** fechas del encabezado y del Goal en `America/Bogota`; marcas de Functions y Cloud Logging en UTC.

## Integración y CI

- PR #750 se integró por squash desde `55d1327337854aa15943b5034d4373712c656583` en `f29b0291dcd09a2a86bc2a8269f04d6881f93cfe`.
- La CI post-merge [run 47964465261](https://github.com/Glemynart/micafe-pos/actions/runs/47964465261) terminó `success` para el SHA integrado.
- La rama local de verificación quedó limpia y en detached HEAD exactamente en el SHA integrado antes del despliegue.

## Identidad IAM observada

- Cuenta runtime: `saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Rol custom: `projects/micafe-pos-staging/roles/saasPlatformTenantAccessRuntime`.
- Permisos del rol: `datastore.databases.get`, `datastore.entities.get`, `datastore.entities.list`, `datastore.entities.create`, `datastore.entities.update` y `firebaseauth.users.get`.
- La cuenta runtime es miembro del binding del rol custom en staging. No se modificaron otros bindings.
- `roles/secretmanager.secretAccessor` para la cuenta runtime está concedido únicamente sobre `OPERATIONAL_PIN_PEPPER`.
- La cuenta runtime no tiene claves administradas por usuario.
- La cuenta Compute predeterminada conserva `roles/editor` y su acceso al secreto para rollback. No se retiró ese rol.

## Despliegue y estado de las Functions

Se ejecutó desde el checkout limpio `main@f29b0291` el despliegue acotado:

```text
firebase deploy --project micafe-pos-staging --only functions:saas-platform-tenant-access --non-interactive
```

El CLI terminó `Deploy complete`; el comando no incluyó otros codebases, Rules, Storage ni App Hosting. La lectura posterior de metadata confirmó:

| Function | Estado | Runtime | Cuenta runtime | Build | Actualización (UTC) |
| --- | --- | --- | --- | --- | --- |
| `obtenerDetalleEmpresaPlataformaSaas` | `ACTIVE` | Node.js 22 | `saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com` | `5b5e6ca8-b33e-4b08-a368-99e4570112da` | `2026-12-08T02:18:09Z` |
| `reemitirCredencialInicialTemporalSaas` | `ACTIVE` | Node.js 22 | `saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com` | `5b5e6ca8-b33e-4b08-a368-99e4570112da` | `2026-12-08T02:18:11Z` |

La política Data Access de Firestore verificada en el preflight previo mantiene `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones. En las últimas cuatro horas, Cloud Logging devolvió seis entradas `INFO`/`NOTICE` de `obtenerdetalleempresaplataformasaas` alrededor del despliegue, cero entradas `severity>=ERROR` para el servicio y cero eventos Data Access atribuibles a la identidad runtime.

## Smoke autenticado: pendiente

- El smoke positivo de la callable de solo lectura no se completó. Tanto el conector de navegador integrado como su sesión Node informaron `failed to write kernel assets: El sistema no puede encontrar la ruta especificada (os error 3)` antes de exponer una pestaña. Restablecer la sesión no corrigió el fallo.
- La consulta de logs solo mostró actividad `INFO`/`NOTICE` alrededor del despliegue y ninguna consulta de Data Access atribuible a la nueva identidad. Por tanto, no hay evidencia de que `obtenerDetalleEmpresaPlataformaSaas` haya completado una lectura después del despliegue.
- No se llamó `reemitirCredencialInicialTemporalSaas`; no se reemitió ni expuso un PIN, no se crearon cuentas temporales y no se consultó un tenant real.
- El despliegue y las asignaciones IAM están verificados; el uso positivo del rol runtime **no** está verificado. El piloto queda **DESPLEGADO — SMOKE AUTENTICADO PENDIENTE**, no `VERIFICADO`.

Para cerrar el piloto falta ejecutar una invocación autenticada de solo lectura como operador con `PLATAFORMA_CONSULTAR`, limitada al fixture retenido `E2_2-BODEGA-STAGING-FIXTURE`, y observar la respuesta autorizada y eventos Firestore atribuibles a la identidad runtime. Si se requiere cambiar o crear cualquier cuenta/dato sintético, ese cambio debe quedar dentro del propio smoke, con limpieza comprobada y sin tocar el control del tenant.

## Límites y pendientes globales

- No se consultó ni modificó producción. No se cambiaron Rules, Storage, datos de Diana, aceptación contractual, otros codebases ni App Hosting.
- Este piloto no completa el inventario ni la migración de las Functions restantes que usan la cuenta predeterminada con `roles/editor`.
- No retirar `roles/editor` en staging o producción hasta inventariar consumidores, comprobar jobs y agentes de servicio, y completar Policy Simulator como exige ADR-SAAS-105.
- Preflight base: [PREFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07](PREFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07.md).
- Decisión: [ADR-SAAS-105 — identidades runtime de Functions con mínimo privilegio](../../../ADR-SAAS-105-identidades-runtime-functions-minimo-privilegio.md).
