# Revisión documental v0.10 — 2026-11-28

**Goal:** `G-SAAS-02 → M2 → E2.2`

**Bundle:** `dusema-pos-2026-11-v0.10` — `PREPARACION`
**Estado:** cuatro documentos `BORRADOR`; no vigentes ni exigibles.

## Cambio

La revisión de proveedores detectó una afirmación incorrecta en la política y
en sus resúmenes: el 2026-11-25 se inventariaron 106 previews de Vercel, pero
no se eliminaron. Se retiró el alias público histórico `cafeatrato.vercel.app`,
que respondió HTTP 404 el 2026-11-28. Las cuatro URLs directas de deployments
`Production` consultadas redirigieron a SSO. La política ahora distingue esos
hechos y enlaza la evidencia técnica.

También se añadió una inspección estática acotada del repositorio público
`Glemynart/SaaS`, ligado a `saa-s-web`. Los indicios apuntan a una aplicación
separada de gestión laboral con API configurada por variables de entorno y
PostgreSQL. No se inspeccionó la configuración runtime ni se determinó el
tránsito efectivo de datos. Este hallazgo no permite declarar que el producto
carece de relación comercial con Dusema POS.

Se creó el bundle v0.10 para mantener intactos los cuatro assets v0.9 que ya
respondían en staging. El único cambio sustantivo en los textos legales es la
corrección factual descrita. Esta revisión no constituye aprobación jurídica,
no activa aceptación, no publica textos definitivos y no autoriza cambios en
producción.

## Matriz de estado por documento

| Documento | Redactado v0.10 | Validación técnica | Aprobación jurídica y factual | Staging | Producción | Aceptación contractual |
|---|---|---|---|---|---|---|
| Términos del servicio | Sí | Sí | Pendiente | Servido como borrador | No publicado | Deshabilitada |
| Política de tratamiento | Sí | Sí | Pendiente | Servida como borrador | No publicada | Deshabilitada |
| Aviso de autorización | Sí | Sí | Pendiente | Servido como borrador | No publicado | Deshabilitada |
| Anexo de tratamiento | Sí | Sí | Pendiente | Servido como borrador | No publicado | Deshabilitada |

La validación técnica del bundle v0.10 corresponde al SHA desplegado
`f2203854ecfc631bb5024798727640d8f7216b81`: pruebas del bundle, CI y smoke
autenticado sintético en staging. La revalidación del 2026-11-29 confirmó en el
HEAD `506b3e3db581b105eaa956670d3a40e3e6c4a8a7` que el check obligatorio del PR
terminó `SUCCESS` (run [46198754720](https://github.com/Glemynart/micafe-pos/actions/runs/46198754720)).
El estado de rutas públicas y el CI están reconciliados en
[`ESTADO-PR706-2026-11-29.md`](evidence/ESTADO-PR706-2026-11-29.md). Esto no
convierte los borradores en aprobados ni autoriza merge o producción. En el código, la
aceptación requiere que el bundle sea `EXIGIBLE` y que cada documento contractual
requerido esté `PUBLICADO`; por ello el estado `PREPARACION` mantiene la
aceptación cerrada.

## SHA-256 UTF-8/LF

| Documento | SHA-256 |
|---|---|
| Términos | `d8534063e073b37ac0a4c30d38d1ad47fc7d4c2aad21cf0b33b6753ccd6a9ec5` |
| Política de tratamiento | `af40d88e5eac28f3de2c3daa5fa4877ca6211ebac2385f5ac3ce69895df6c1e8` |
| Aviso de autorización | `cba900e3411ddbf93abbced925284bffb38e7ac48d8a53187e4857a6ae57a5e5` |
| Anexo por tenant | `bce1963d3009e8ae35df2f665aec92ec81b4578ba0c5a622d2aafcb0bd423502` |

## Estado y validación

- El bundle sigue `PREPARACION` y los cuatro documentos `BORRADOR`; el backend
  debe continuar rechazando aceptaciones de este bundle.
- `npm run test:legal-bundle` verifica fuentes, assets, hashes y preservación
  de v0.9/v0.8/v0.7/v0.6.
- CI del commit candidato y rollout/smoke en staging terminaron; la evidencia
  está en `evidence/ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md`.
  Producción no se modifica mientras
  sigan abiertos los gates jurídicos, de proveedores, exportación/supresión,
  Storage e IAM.
