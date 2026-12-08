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

La política Data Access de Firestore verificada en el preflight previo mantiene `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, sin exenciones. En la verificación inicial posterior al despliegue y anterior al smoke, Cloud Logging mostró actividad `INFO`/`NOTICE` de `obtenerdetalleempresaplataformasaas`, cero entradas `severity>=ERROR` para el servicio y aún ningún evento Data Access atribuible a la identidad runtime.

## Smoke autenticado de solo lectura — 2026-12-08

- Se reutilizó la sesión autorizada existente en Edge y se abrió el detalle del fixture retenido `E2_2-BODEGA-STAGING-FIXTURE`. La página mostró el identificador sintético, estado de empresa y datos de suscripción/provisionamiento; esos datos se leyeron en la UI y no se copiaron a esta evidencia.
- Cloud Run registró dos solicitudes `POST` HTTP 200 a `obtenerdetalleempresaplataformasaas` alrededor de `2026-12-08T07:49:15Z`. Cloud Logging registró 24 eventos Firestore Data Access atribuibles a `saas-platform-tenant-runtime`: 18 `BatchGetDocuments` y 6 `RunQuery`; `status.code` estuvo ausente en los 24 eventos y no se observaron errores Cloud Run para el servicio en la ventana consultada.
- El uso autenticado de `PLATAFORMA_CONSULTAR`, la respuesta de detalle y las lecturas del runtime están **VERIFICADOS** para `obtenerDetalleEmpresaPlataformaSaas` y el fixture sintético.
- No se llamó `reemitirCredencialInicialTemporalSaas`; no se reemitió ni expuso un PIN, no se crearon cuentas temporales y no se consultó un tenant real. La reemisión sigue sin smoke positivo porque ese flujo cambiaría credenciales y produciría escrituras.
- El panel separado “Tenant Dusema” mostró un error genérico. Su callable `consultarTenantDusemaSaas` no aparece en el inventario de Functions de staging (`gcloud functions list` no la devolvió). Esta superficie está fuera de las dos Functions de `saas-platform-tenant-access`; no es un fallo del rol runtime del piloto. No se desplegó ni se modificó esa integración.

**Resultado:** el corte IAM de lectura de `saas-platform-tenant-access` queda **VERIFICADO EN STAGING** para autenticación, autorización de consulta y acceso Firestore con la identidad dedicada. La callable de reemisión no se ejecutó y no se certifica con este smoke. El aviso del panel Dusema requiere un preflight y alcance separados.

## Límites y pendientes globales

- No se consultó ni modificó producción. No se cambiaron Rules, Storage, datos de Diana, aceptación contractual, otros codebases ni App Hosting.
- Este piloto no completa el inventario ni la migración de las Functions restantes que usan la cuenta predeterminada con `roles/editor`.
- No retirar `roles/editor` en staging o producción hasta inventariar consumidores, comprobar jobs y agentes de servicio, y completar Policy Simulator como exige ADR-SAAS-105.
- Preflight base: [PREFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07](PREFLIGHT-IAM-SAAS-PLATFORM-TENANT-ACCESS-STAGING-2026-12-07.md).
- Decisión: [ADR-SAAS-105 — identidades runtime de Functions con mínimo privilegio](../../../ADR-SAAS-105-identidades-runtime-functions-minimo-privilegio.md).
