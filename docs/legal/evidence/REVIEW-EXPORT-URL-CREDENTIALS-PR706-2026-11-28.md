# Revisión de credenciales en URLs exportadas — PR #706 — 2026-11-28

**Goal:** `G-SAAS-02 → M2 → E2.2`
**Rama:** `codex/e2-2-legal-acceptance`
**Estado:** corrección local validada; pendiente CI del nuevo HEAD.

## Hallazgo

La revisión estática encontró que la proyección de datos y el adaptador de
activos externos rechazaban algunas credenciales en query strings (`token`,
`access_token`, firmas Google/AWS), pero no los parámetros genéricos `sig` y
`Signature`. Una URL de activo externo con SAS de Azure podía conservar la
firma en el bundle de salida. La misma brecha aplicaba a URLs HTTP(S) dentro de
campos escalares permitidos.

La reproducción local con un valor sintético confirmó que el proyector
conservaba `?sig=SYNTHETIC_SECRET` antes de la corrección.

## Corrección

- Se centralizó la detección de parámetros de credenciales para referencias de
  activos externos y campos escalares.
- Se bloquearon `sig`, `signature`, `auth`, `authorization`, `credential`,
  `client_secret`, `api_key`, `access_key`, `id_token`, parámetros de token y
  nombres de firma/credencial Google, AWS, CloudFront y Azure SAS.
- Se agregaron casos sintéticos para SAS de Azure, URLs firmadas de AWS y
  CloudFront/Google, tanto en la exportación como en la proyección del esquema.
- URLs externas sin parámetros reconocidos como credenciales siguen siendo
  referencias externas; esta detección no pretende reconocer firmas incluidas
  en el path o esquemas propietarios desconocidos.

## Validación

- `node --test scripts/legal/legal-tools.test.mjs`: **36/36 PASS**.
- `npx eslint scripts/legal/export-schema.mjs scripts/legal/tenant-export.mjs scripts/legal/legal-tools.test.mjs`: **PASS**.
- `git diff --check`: **PASS** antes de registrar esta evidencia.
- CI de PR #706 para el HEAD previo seguía en progreso; el nuevo HEAD deberá
  completar su propio CI antes del merge.
- Pruebas exclusivamente sintéticas; no se leyeron, exportaron ni alteraron
  datos o archivos de tenants reales.
