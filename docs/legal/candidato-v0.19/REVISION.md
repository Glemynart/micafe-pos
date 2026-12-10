# Revisión del candidato legal 0.19

**Estado: BORRADOR INTERNO · NO APROBADO PARA PUBLICAR NI EXIGIR.**

Este paquete conserva el contenido de trabajo de v0.18 y cambia la descripción
de aceptación del Anexo para reflejar ADR-SAAS-121: el contrato base estándar no
requiere una ficha privada de cada tenant; los tratamientos fuera del alcance
estándar necesitan evaluación e instrumento separado. No modifica el bundle
v0.18 publicado, sus archivos, hashes ni recibos históricos.

## Cambios incluidos

- Los cuatro documentos se identifican como borradores v0.19 y no se copiaron a
  `public/legal`, al bundle vigente ni a la configuración de exigibilidad.
- El Anexo distingue el acuerdo estándar de las instrucciones o tratamientos
  particulares y deja de presentar la ficha tenant como paso previo universal.
- La aceptación empresarial no se presenta como consentimiento de clientes,
  empleados u otros titulares ni como verificación externa de representación.

## Dictamen de esta revisión

**NO LISTO PARA PUBLICAR NI EXIGIR.** La modificación resuelve la contradicción
de diseño que impedía el flujo simple, pero la revisión factual y jurídica
encontró una afirmación sustantiva incorrecta sobre la Ley 2573 de 2026 y
dependencias operativas aún sin evidencia suficiente.

## Correcciones de esta revisión

- Se retiró de Términos y Anexo la atribución a la Ley 2573 de deberes generales
  de reportar a la DIAN y de investigar funcionarios. Esas obligaciones
  aparecían en una versión del proyecto legislativo, pero no en el texto final
  promulgado. Se conservó la obligación vigente de la fuente de denunciar
  estafa que el artículo 7 de la Ley 2573 adiciona como numeral 7 de la parte II
  del artículo 16 de la Ley 1266, cuando ese supuesto se configure.
- Se alineó la postura para negocios que conceden crédito: aplicar
  preventivamente las salvaguardas de suplantación de la Ley 2573; separar de
  ello las obligaciones de reporte de la Ley 1266, que dependen de los roles y
  del flujo real. La Corte C-413/25 eliminó la denuncia penal como requisito
  para entregar los documentos de aprobación y condicionó el término del
  artículo 8 para el deber de denuncia del establecimiento comprendido.
- El título del Aviso ya no lo presenta como formulario de autorización. Su
  carácter informativo queda separado de la aceptación de Términos y Anexo.
- Se actualizó este dictamen IAM con el inventario del 2026-12-09: producción
  tiene 133 Functions, 113 con runtime Compute y las 133 con build Compute;
  staging tiene 147 Functions, 118 con runtime Compute y las 147 con build
  Compute. Seis Scheduler usan Compute en cada proyecto. Por tanto, la cifra
  anterior de 115 Functions quedó obsoleta. El inventario y sus límites están
  en `docs/legal/evidence/INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md`.

## Bloqueos para publicar

- No se recuperó evidencia de la versión y entidad contractual de Google/Firebase
  aceptadas para la cuenta del proyecto. La política de Firebase confirma que
  Authentication procesa en EE. UU. y que otros productos pueden operar en
  ubicaciones globales; falta vincular los productos, términos y condiciones
  aplicables a la cuenta concreta.
- No se verificó en configuración de producción si las integraciones opcionales
  Wompi y Make están activas, ni su contrato, destinatario y región. No deben
  quedar cubiertas por el Anexo estándar mientras ese flujo no se confirme.
- Vercel corresponde a una aplicación separada; no se identificó un flujo desde
  ella hacia los tenants del POS. No debe tratarse como proveedor del POS sin
  evidencia de ese flujo.
- La exportación, supresión, expiración de copias y restauración solo tienen
  pruebas sintéticas; la operación integral real no está certificada.
- La migración IAM de producción sigue incompleta. Compute mantiene
  `roles/editor`; retirar ese rol no es seguro hasta migrar runtime, build y
  Scheduler y verificar sus permisos y rollback.

## Huellas de revisión del texto candidato

Estas huellas SHA-256 identifican el contenido de los cuatro archivos en esta
revisión y se usan en las pruebas sintéticas. No constituyen hashes de release,
no publican los documentos y no habilitan aceptación.

| Documento | Versión candidata | SHA-256 del contenido UTF-8 con saltos LF |
|---|---:|---|
| Términos del servicio | 0.19 | `b069fba726e6d69920d9732044136669a6bcac91b0108d5d3bc57d347a5097e0` |
| Política de tratamiento | 0.19 | `7959affba986f197701cfbb909384c2882399bcfa92bb8906ed6d3630f4d50f9` |
| Aviso de privacidad | 0.19 | `d0ed5e03813d49a75117e5bed9db04f26106536580a83fe526990d64df84e3a1` |
| Anexo de tratamiento | 0.19 | `7a3c36f896c8b7ab20c60001673468036b765dd8997f077ba44beeef887b7b1c` |

Antes de asignar hashes de release, publicar estos textos o hacer exigible el
bundle a un tenant, debe reconciliarse con evidencia el inventario de
proveedores y los flujos activos; deben cerrarse los límites de exportación,
supresión y restauración; y debe completarse la revisión factual/legal final de
los cuatro documentos. El corte de mínimo privilegio es un riesgo de seguridad
abierto y requiere su propio plan y gate; este borrador no lo presenta como
resuelto.

La revisión interna no es un dictamen de abogado externo ni certifica el
cumplimiento integral del SaaS. No se activó aceptación ni se hizo una escritura
en staging o producción.
