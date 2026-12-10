# Revisión histórica del primer candidato legal 0.19

**Estado de este registro histórico:** revisión preliminar del primer candidato. Fue sustituida por el dictamen final de [release v0.19](../REVISION-V0.19-2026-12-10.md); no describe el estado actual del paquete.

> La recomendación preliminar de no publicar, consignada abajo, reflejaba los gates existentes en ese momento. La autorización operativa posterior y la revisión final están registradas en el dictamen enlazado. El release no se considera desplegado hasta que el postflight confirme el SHA y las huellas servidas.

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
de diseño que impedía el flujo simple y las correcciones ya retiraron la
afirmación incorrecta sobre la Ley 2573 de 2026. La configuración de Make/Wompi
también quedó verificada para el build observado. Persisten gates distintos de
la redacción: release no autorizado por ADR-SAAS-121, certificación operativa
de exportación/supresión/restauración y riesgo IAM productivo.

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
- Se excluyó Wompi del servicio estándar por instrucción del prestador. Una
  consulta de metadatos de App Hosting confirmó que el build productivo activo
  no contiene las variables que habilitan el checkout Wompi ni el webhook de
  Make; el código heredado queda identificado como inactivo y sujeto a revisión
  antes de cualquier reactivación.
- Se actualizó este dictamen IAM con el inventario del 2026-12-09: producción
  tiene 133 Functions, 113 con runtime Compute y las 133 con build Compute;
  staging tiene 147 Functions, 118 con runtime Compute y las 147 con build
  Compute. Seis Scheduler usan Compute en cada proyecto. Por tanto, la cifra
  anterior de 115 Functions quedó obsoleta. El inventario y sus límites están
  en `docs/legal/evidence/INVENTARIO-IAM-COMPUTE-STAGING-PRODUCCION-2026-12-09.md`.

## Investigación complementaria — 2026-12-10

Esta sección distingue hechos del proyecto, documentación pública del proveedor
y elementos que todavía no se pudieron verificar. La consulta de producción fue
de metadatos; no se abrieron expedientes ni se leyeron datos de clientes,
secretos o variables con valores.

### Google/Firebase: aceptación y condiciones

- El prestador informa que aceptó en línea los términos y que no conoce un
  contrato negociado separado. Firebase documenta que la aceptación se hace
  una vez por Cuenta de Google, no por proyecto; se completa en Firebase
  Console y no puede consultarse o ejecutarse mediante Firebase CLI, REST o
  Terraform. Por tanto, no debe presentarse la falta de un recibo por proyecto
  como prueba de que no hubo aceptación. Tampoco se pudo demostrar desde los
  metadatos del proyecto qué versión vio la cuenta ni la fecha de aceptación.
- Los términos de Firebase vigentes consultados (modificados el 4 de diciembre
  de 2026) sujetan Firestore fuera del nivel Starter, Functions, Storage, App
  Hosting y Authentication fuera del nivel Starter a los términos de Google
  Cloud. El proyecto tiene facturación habilitada, pero la consola de billing
  del titular no se inspeccionó. La página de entidad contratante decide por
  dirección de facturación; Colombia no aparece como fila separada para esos
  servicios y el resultado sería Google LLC si la dirección de facturación
  confirmada es Colombia. No se afirma esa entidad para la cuenta concreta
  hasta verificar su perfil de facturación.
- Google publica que Authentication procesa exclusivamente en Estados Unidos;
  Firestore permite fijar región y la instancia productiva está en
  `southamerica-east1` (São Paulo). Otros servicios Firebase pueden usar
  infraestructura global o ubicaciones configuradas por servicio. No debe
  describirse todo Firebase como alojado en Brasil ni como exclusivamente
  estadounidense.
- El Data Processing Addendum actual de Google Cloud describe eliminación de
  Customer Data dentro de un máximo de 180 días luego de una instrucción de
  borrado; al terminar el contrato contempla hasta 30 días de recuperación y
  luego hasta 180 días para completar el borrado, sujeto a ley. No se asume que
  todos esos términos apliquen sin excepción al contrato/producto de esta
  cuenta. Aun cuando apliquen, ese plazo del proveedor no equivale al plazo de
  supresión que Dusema puede prometer al tenant: Firestore conserva backups
  diarios configurados por 35 días y los ciclos de Logs, Storage, Auth, caché y
  otros destinos tienen que tratarse por separado.
- La lectura reciente de Firestore confirmó una programación diaria de backup
  con retención configurada de 35 días. Esto confirma configuración, no
  vencimiento real, purga ni restauración probada. La evidencia previa observa
  `_Default` Logs por 30 días y `_Required` por 400 días; tampoco certifica que
  un evento ya haya expirado.

### Integraciones heredadas no activas en el build productivo observado

- **Make:** `lib/eventos-service.ts` guarda el evento en Firestore y, si está
  definida `NEXT_PUBLIC_MAKE_WEBHOOK_URL`, hace desde el cliente un POST que
  incluye `id`, `empresaId` y todos los campos de `data`. El objeto de evento
  puede contener texto y una URL de imagen; el esquema no minimiza esos campos
  para el webhook. Al ser una variable `NEXT_PUBLIC_`, una configuración de
  build se entrega al cliente. La consulta de solo lectura del build productivo
  que sirve el 100 % del tráfico confirmó que `NEXT_PUBLIC_MAKE_WEBHOOK_URL` no
  está presente en su configuración efectiva. El POST no se activa en ese
  build. El código continúa siendo capaz de usarlo si se añade la variable; no
  debe configurarse para datos personales hasta aprobar destinatario, alcance,
  ubicación y términos, y actualizar el Anexo.
- **Wompi:** por instrucción del prestador, no se utilizará y queda excluido del
  servicio estándar. El flujo de reservas heredado exige `RESERVAS_PUBLICAS_ENABLED`,
  una llave pública y el secreto de integridad antes de crear un hold; el
  servicio conserva campos de contacto de la reserva y devuelve datos para
  iniciar checkout. El endpoint legacy de Next responde 503 y
  `wompiReservasWebhookV1` está en el código pero no se exporta desde el índice
  actual de Functions; la lectura del inventario productivo no encontró una
  Function con nombre Wompi. La configuración efectiva del build productivo no contiene
  `RESERVAS_PUBLICAS_ENABLED`, `NEXT_PUBLIC_WOMPI_PUB_KEY` ni
  `WOMPI_INTEGRITY_SECRET`; la Function webhook tampoco está desplegada. Por
  tanto Wompi no recibe datos en el build observado. La integración permanece
  como código heredado inactivo y no debe volver a habilitarse sin una nueva
  decisión, revisión contractual y actualización documental.
- **Vercel:** el repositorio identifica `saa-s-web` como aplicación aparte y
  no demuestra un flujo hacia tenants del POS. No se incorpora como proveedor
  del POS con la evidencia disponible; su revisión corresponde a ese producto
  separado.

### Salida, supresión, restauración e IAM

- El exportador versionado recorre el alcance declarado de Firestore y Storage
  con generación exacta de los objetos y controles de autorización; su
  manifiesto termina `RECONCILED_DECLARED_SCOPE_NOT_CERTIFIED`. No demuestra
  cobertura histórica integral ni entrega al titular. No se ejecutó con datos
  reales.
- El plan de supresión sigue siendo `PREVIEW_ONLY` y no ejecutable. Las pruebas
  Emulator usan fixtures sintéticos; no acreditan borrado en Auth, Storage,
  logs, backups, cachés, proveedor ni restauración con reaplicación de
  restricciones. Ningún plazo de purga global puede anunciarse como garantizado.
- El inventario productivo más reciente de 2026-12-09 registra 133 Functions:
  113 usan Compute en runtime y las 133 usan Compute para build; seis jobs de
  Scheduler usan Compute para OIDC. Compute conserva `roles/editor`, que
  incluye `iam.serviceAccounts.actAs`. Esto corrige el antiguo total de 117,
  pero no elimina el riesgo. No se modificó IAM en esta revisión.

### Fuentes consultadas

- [Términos de Firebase](https://firebase.google.com/terms?hl=en), última
  modificación consultada: 4 de diciembre de 2026.
- [FAQ de Firebase: aceptación de términos](https://firebase.google.com/support/faq/)
  y [privacidad, servicios y ubicaciones de procesamiento](https://firebase.google.com/support/privacy).
- [Entidades contratantes de Google Cloud](https://cloud.google.com/terms/google-entity?hl=es-419)
  y [Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum/).
- [Backups de Cloud Firestore](https://firebase.google.com/docs/firestore/backups)
  y [eliminación en Google Cloud](https://docs.cloud.google.com/docs/security/deletion).
- [Firebase App Hosting: traffic](https://firebase.google.com/docs/reference/apphosting/rest/v1/projects.locations.backends.traffic)
  y [builds / `effectiveEnv`](https://firebase.google.com/docs/reference/apphosting/rest/v1beta/projects.locations.backends.builds).
- Código de integración: `lib/eventos-service.ts`,
  `app/api/reservas/hold/service.ts`, `app/api/webhooks/wompi/service.ts` y
  `functions/src/reservas-publicas/wompi.ts`. IAM: evidencia enlazada en el
  inventario del 9 de diciembre citado arriba. El corte de App Hosting está
  documentado en
  [`APP-HOSTING-PROVEEDORES-PRODUCCION-2026-12-10.md`](../evidence/APP-HOSTING-PROVEEDORES-PRODUCCION-2026-12-10.md).

### Cierre de los hallazgos

La aceptación online de Firebase queda respaldada por la declaración del
prestador y la regla pública de aceptación por cuenta; el recibo/versionado y la
entidad exacta de facturación siguen sin verificarse a nivel de cuenta. Los
documentos identifican Google/Firebase y remiten a los términos de cuenta sin
afirmar una entidad contractual específica; por eso esa verificación no bloquea
la precisión factual de este candidato. El corte consultado confirma que Make y
Wompi no están activos en el build productivo observado; la decisión del
prestador excluye Wompi. Exportación/supresión/restauración reales y mínimo
privilegio productivo tampoco están certificados. El dictamen permanece
**NO LISTO PARA PUBLICAR NI EXIGIR**; estos bloqueos no impiden que el PR de
aceptación simple continúe su revisión técnica, pero sí impiden activar el
bundle como contrato vigente.

## Estado de los bloqueos de publicación

### Resueltos para la exactitud del candidato

- **No bloquea este candidato:** el recibo y la entidad exacta de facturación
  de Google no se recuperaron. La redacción nombra Google/Firebase y no inventa
  una entidad ni afirma que cada tenant haya aceptado los términos de Google.
  Si se formula una conclusión sobre la entidad contratante de Dusema, primero
  debe verificarse el perfil de facturación.
- **Resuelto para el corte observado:** el build productivo activo no contiene
  las variables que habilitan Make o Wompi. Wompi queda excluido por decisión
  del prestador; Make permanece como código opcional apagado. Un cambio futuro
  de configuración exige preflight y actualización documental antes de activar
  cualquiera de esos flujos.
- **Fuera del alcance del POS:** Vercel corresponde a una aplicación separada;
  no se identificó un flujo desde ella hacia tenants del POS. No se incluye
  como proveedor del servicio estándar con la evidencia disponible.

### Siguen abiertos

- La exportación, supresión, expiración de copias y restauración solo tienen
  cobertura sintética/parcial; no se presentan como certificadas y los
  documentos no prometen purga integral o instantánea. Antes de afirmar que el
  servicio ya puede ejecutar y certificar esos procesos se requiere cerrar el
  plan operativo y las pruebas aprobadas. No se debe exportar o borrar datos de
  Diana como una “prueba”.
- **Riesgo de seguridad pendiente:** la migración IAM de producción no está
  completa. Compute mantiene `roles/editor`; retirarlo no es seguro hasta
  migrar runtime, build y Scheduler y verificar permisos y rollback. Este
  candidato no modifica IAM ni resuelve ese riesgo.
- La revisión de los documentos v0.19 sigue siendo interna: no reemplaza una
  aprobación del responsable ni autoriza publicación, exigibilidad o
  despliegue. ADR-SAAS-121 mantiene esos gates fuera de este PR.

## Huellas de revisión del texto candidato

Estas huellas SHA-256 identifican el contenido de los cuatro archivos en esta
revisión y se usan en las pruebas sintéticas. No constituyen hashes de release,
no publican los documentos y no habilitan aceptación.

| Documento | Versión candidata | SHA-256 del contenido UTF-8 con saltos LF |
|---|---:|---|
| Términos del servicio | 0.19 | `b069fba726e6d69920d9732044136669a6bcac91b0108d5d3bc57d347a5097e0` |
| Política de tratamiento | 0.19 | `fa91d3ca331419469803985a130c867f668b604ceb5cdaf3e4a097a7b1cf33f9` |
| Aviso de privacidad | 0.19 | `d0ed5e03813d49a75117e5bed9db04f26106536580a83fe526990d64df84e3a1` |
| Anexo de tratamiento | 0.19 | `63c2b8ee0a4a4883d7c4652f766f1264fbfc81ecc59e7fcabedba83ff79dae0e` |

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
