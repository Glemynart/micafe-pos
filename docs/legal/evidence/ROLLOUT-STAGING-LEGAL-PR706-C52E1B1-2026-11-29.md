# Rollout de documentos legales a staging — PR #706 — 2026-11-29

## Alcance y autorización

Se publicó únicamente en staging para validar el bundle documental de trabajo.
El bundle v0.13 y sus cuatro documentos continúan `PREPARACION/BORRADOR`; esta
prueba no los habilita para aceptación contractual ni modifica producción.

## Evidencia del artefacto

- Proyecto: `micafe-pos-staging`.
- Backend: `micafe-pos`, región `us-central1`.
- Commit fuente: `c52e1b18f9db944b59e40239bf12a802cce34c25`.
- CI de GitHub Actions: run
  [46246791279](https://github.com/Glemynart/micafe-pos/actions/runs/46246791279),
  check `Tipos y pruebas`, `success` para el mismo SHA.
- Build App Hosting: `build-2026-11-29-002`, estado `READY`.
- Rollout App Hosting: `build-2026-11-29-002`, estado `SUCCEEDED`, actualizado
  2026-11-29 09:43:44 UTC.

## Comprobación pública

Consultas HTTP GET posteriores al rollout, sin enviar datos de usuario:

| Ruta staging | Estado | Contenido observado |
|---|---:|---|
| `/terminos` | 200 | v0.13, borrador visible |
| `/privacidad` | 200 | v0.13, borrador visible |
| `/aviso-autorizacion` | 200 | v0.13, borrador visible |
| `/anexo-tratamiento` | 200 | v0.13, borrador visible |

No se pudo ejecutar smoke autenticado en esta sesión: ni `list_apps` ni
`list_windows` expusieron una ventana de Edge y no hay herramienta de control
del navegador integrado disponible. No se automatizó autenticación ni se usó
el equipo completo.

## Producción y límites

Las comprobaciones HTTP de producción en el mismo corte conservaron el estado
anterior: `/terminos` respondió 200 sin versión identificable y
`/privacidad`, `/aviso-autorizacion` y `/anexo-tratamiento` respondieron 404.
No se creó rollout ni se modificaron Functions, Rules, IAM o datos en
producción. Tampoco se registraron aceptaciones, exportaron o suprimieron datos
reales.

La prueba confirma que App Hosting sirve el candidato en staging; no valida por
sí sola el recorrido autenticado, la exigibilidad jurídica, la autorización
del representante ni la exportación/supresión integral.
