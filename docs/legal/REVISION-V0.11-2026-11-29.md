# Revisión documental v0.11 — 2026-11-29

**Goal:** `G-SAAS-02 → M2 → E2.2`

**Bundle:** `dusema-pos-2026-11-v0.11` — `PREPARACION`  
**Estado:** cuatro documentos `BORRADOR`; no vigentes ni exigibles.

## Cambio

La política v0.10 identificaba erróneamente sus plazos de conservación como
pertenecientes a la versión 0.8. Esta revisión aclara que los plazos de este
borrador retoman decisiones operativas propuestas en 0.6 y revisadas en 0.8.
Siguen sujetos a revisión jurídica y a comprobar que el proceso pueda cumplirlos.
No cambia los plazos ni convierte esos objetivos en obligaciones legales generales.

Se publica una nueva instantánea versionada para mantener intactos los assets
v0.10 ya servidos en staging. El 2026-11-29 se desplegó el bundle v0.11 en
staging desde `8e0f798f6123e6d290d3a77d3f8c6c4460b9f7b9`. Las cuatro rutas
responden HTTP 200 y sus SHA-256 remotos coinciden con los hashes del catálogo.
Producción no se modificó. El bundle permanece en `PREPARACION` y no permite
aceptar los documentos. La evidencia completa está en
[`ROLLOUT-STAGING-LEGAL-PR706-8E0F798-2026-11-29.md`](evidence/ROLLOUT-STAGING-LEGAL-PR706-8E0F798-2026-11-29.md).

## Estado por documento

| Documento | Versión | Estado | Staging | Producción | Aceptación |
|---|---|---|---|---|---|
| Términos del servicio | 0.11 | `BORRADOR` | HTTP 200; hash verificado | No publicado | Deshabilitada |
| Política de tratamiento | 0.11 | `BORRADOR` | HTTP 200; hash verificado | No publicada | Deshabilitada |
| Aviso de autorización | 0.11 | `BORRADOR` | HTTP 200; hash verificado | No publicado | Deshabilitada |
| Anexo por tenant | 0.11 | `BORRADOR` | HTTP 200; hash verificado | No publicado | Deshabilitada |

El check de CI del PR #706 y el check App Hosting del rollout terminaron en
`SUCCESS`. El smoke autenticado de Backoffice aún no se repitió sobre v0.11;
el último smoke autenticado sintético disponible corresponde a v0.10 y está
referenciado en `docs/legal/evidence/ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md`.

La revisión no constituye aprobación jurídica ni resuelve la aplicabilidad de la
Ley 2573 a la cartera a crédito del negocio. Los gates de proveedores,
exportación/supresión, correo, Storage e IAM continúan abiertos.

## SHA-256 UTF-8/LF

| Documento | SHA-256 |
|---|---|
| Términos | `2c394afdef8d1c7093bdaadbc37436b4eaa3af3b326eedd65c806e94868fc872` |
| Política de tratamiento | `cab692b788a14ea969fe0668924b407e4a16151b90d1266b9ffa992f8e5b7400` |
| Aviso de autorización | `3b27afb6ed58df9057ec0eb5ec70659705db4f2dedb639d9d8d3ad9cf42ca03e` |
| Anexo por tenant | `60c56df74ec8a431c87c0a1de5bd38963959e23248c5d291f9accd9499ac5801` |

`npm run test:legal-bundle` comprueba que los documentos fuente coincidan con
los assets y hashes declarados, y que las instantáneas v0.6–v0.10 permanezcan
intactas.
