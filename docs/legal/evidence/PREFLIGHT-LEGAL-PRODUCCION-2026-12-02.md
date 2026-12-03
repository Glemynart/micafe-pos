# Preflight de aceptación legal en producción — 2026-12-02

**Tipo:** lectura únicamente. No se modificaron Functions, Rules, App Hosting,
datos, IAM, Storage ni configuración.

## App Hosting público

| Ruta | HTTP | Contenido observado |
|---|---:|---|
| `https://pos.dusema.com/terminos` | 200 | Términos v0.17 con “Borrador · no exigible”. |
| `https://pos.dusema.com/privacidad/solicitudes` | 200 | “Canal de solicitudes temporalmente no disponible”. |

No se enviaron formularios ni se ingresaron datos personales.

## Functions de producción

`firebase functions:list --project micafe-pos --json` devolvió 117 Functions.
Entre las funciones relacionadas con documentos legales solo aparecen activas:

- `aceptarDocumentosLegalesTenant` — `us-central1`.
- `consultarEstadoLegalTenant` — `us-central1`.

No aparecen desplegadas las Functions de exigibilidad ni las cinco Functions
de captura/verificación del anexo tenant de #709.

## Firestore Rules de producción

- Release: `projects/micafe-pos/releases/cloud.firestore`.
- Ruleset: `projects/micafe-pos/rulesets/23b49a84-6282-4df1-9c97-60513697c5d7`.
- Última actualización reportada: `2026-11-25T23:35:48.074157Z`.
- SHA-256 del Ruleset activo normalizado: `96a5b22bf0c050cd2b51ca541062fe89d1f8c63a116ba826d762fb9d931dae2f`.
- SHA-256 de `origin/main:firestore.rules` normalizado: `1aa5ea6cd02738fa26b3360fc8471583c98e42ff8d48062318ea9f5057371138`.
- Los hashes no coinciden. La Rules activa conserva `match /{document=**}` con
  `allow read, write: if false`; pero no contiene `tenantLegalOperable`, ni
  rutas `saas_legal_*` del control de exigibilidad/anexo del candidato actual.

El `deny` por defecto no equivale a aplicar el control de aceptación por tenant:
la Rules de producción no exige el recibo versionado de Diana para las
operaciones protegidas que incorpora #708.

## Consecuencia

El frontend público sigue sirviendo borradores, el canal de recepción web está
deshabilitado y las Functions/Rules productivas no aplican el control legal
tenant-scoped. Por lo tanto Diana aún no puede aceptar un bundle publicado con
el enforcement aprobado. El PR #709 y su smoke de staging no cambian ese estado.

Este preflight no autoriza el corte productivo. Antes de activarlo deben estar
aptos los documentos y la ficha real verificada; luego hay que aprobar y
coordinar los SHA compatibles de App Hosting, Functions y Rules, con preflight
de IAM y smoke de producción. La aceptación se debe producir desde la sesión de
Diana; no se debe crear en su nombre.
