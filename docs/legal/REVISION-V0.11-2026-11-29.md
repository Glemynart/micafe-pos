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
v0.10 ya servidos en staging. El bundle v0.11 continúa en `PREPARACION`; no se
desplegó en staging o producción y no permite aceptar los documentos.

## Estado por documento

| Documento | Versión | Estado | Staging | Producción | Aceptación |
|---|---|---|---|---|---|
| Términos del servicio | 0.11 | `BORRADOR` | No desplegado | No publicado | Deshabilitada |
| Política de tratamiento | 0.11 | `BORRADOR` | No desplegada | No publicada | Deshabilitada |
| Aviso de autorización | 0.11 | `BORRADOR` | No desplegado | No publicado | Deshabilitada |
| Anexo por tenant | 0.11 | `BORRADOR` | No desplegado | No publicado | Deshabilitada |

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
