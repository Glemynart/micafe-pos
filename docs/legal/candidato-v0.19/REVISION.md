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

### Integraciones opcionales

- **Make:** `lib/eventos-service.ts` guarda el evento en Firestore y, si está
  definida `NEXT_PUBLIC_MAKE_WEBHOOK_URL`, hace desde el cliente un POST que
  incluye `id`, `empresaId` y todos los campos de `data`. El objeto de evento
  puede contener texto y una URL de imagen; el esquema no minimiza esos campos
  para el webhook. Al ser una variable `NEXT_PUBLIC_`, una configuración de
  build se entrega al cliente. No se inspeccionó el valor ni la configuración
  de App Hosting, así que no se afirma que esté activo en producción. Hasta
  comprobar que está ausente o que su escenario, propietario, datos, región y
  DPA están aprobados, esta integración no debe incluirse como subencargado
  activo del servicio estándar ni recibir datos personales.
- **Wompi:** el flujo de reservas públicas exige `RESERVAS_PUBLICAS_ENABLED`,
  una llave pública y el secreto de integridad antes de crear un hold; el
  servicio conserva campos de contacto de la reserva y devuelve datos para
  iniciar checkout. El endpoint legacy de Next responde 503 y
  `wompiReservasWebhookV1` está en el código pero no se exporta desde el índice
  actual de Functions; la lectura del inventario productivo no encontró una
  Function con nombre Wompi. Esto no demuestra que el flujo público esté
  apagado, porque las variables de App Hosting no se leyeron. Wompi se excluye
  del flujo Bodega confirmado; antes de habilitar reservas/pagos se debe
  verificar cuenta, condiciones, campos entregados y estado de cada flag.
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
- [Términos y documentos de privacidad de Make](https://www.make.com/terms-and-conditions)
  y [Política de privacidad de Wompi Colombia](https://wompi.co/es/co/politica-de-privacidad).
- Código de integración: `lib/eventos-service.ts`,
  `app/api/reservas/hold/service.ts`, `app/api/webhooks/wompi/service.ts` y
  `functions/src/reservas-publicas/wompi.ts`. IAM: evidencia enlazada en el
  inventario del 9 de diciembre citado arriba.

### Cierre de los hallazgos

La aceptación online de Firebase queda respaldada por la declaración del
prestador y la regla pública de aceptación por cuenta; el recibo/versionado y la
entidad de facturación siguen sin verificarse a nivel de cuenta. Los hechos de
ubicación y backup ya se pueden divulgar con cautela. En cambio, la presencia de
Make y el estado de las variables de Wompi siguen sin resolverse y afectan qué
datos podrían salir del POS. Exportación/supresión/restauración reales y mínimo
privilegio productivo tampoco están certificados. El dictamen permanece
**NO LISTO PARA PUBLICAR NI EXIGIR**; estos bloqueos no impiden que el PR de
aceptación simple continúe su revisión técnica, pero sí impiden activar el
bundle como contrato vigente.

## Bloqueos para publicar

- Confirmar en el perfil de facturación del titular la dirección que determina
  la entidad contractual de Google; guardar evidencia de la consola/términos de
  la cuenta cuando esté disponible. La aceptación online fue informada por el
  prestador, pero no existe una evidencia exportable por proyecto.
- Confirmar, sin revelar valores, si App Hosting tiene habilitada
  `NEXT_PUBLIC_MAKE_WEBHOOK_URL` o los flags/credenciales de Wompi. Si Make
  está habilitado, inspeccionar con autorización el escenario y el DPA o
  mantenerlo apagado para datos personales. Si reservas Wompi están
  habilitadas, cerrar términos y flujo antes de incluirlas en el Anexo.
- Vercel corresponde a una aplicación separada; no se identificó un flujo desde
  ella hacia los tenants del POS. No debe tratarse como proveedor del POS sin
  evidencia de ese flujo.
- La exportación, supresión, expiración de copias y restauración solo tienen
  cobertura sintética/parcial; se requiere plan operativo, alcance verificable
  y pruebas aisladas aprobadas antes de afirmar capacidad integral. No se debe
  exportar o borrar datos de Diana como una “prueba”.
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
