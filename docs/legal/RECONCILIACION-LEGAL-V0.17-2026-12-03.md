# Reconciliación jurídica y técnica del bundle v0.17 — 2026-12-03

## Dictamen interno

Los cuatro textos v0.17 son **coherentes entre sí y aptos para continuar como borradores internos**. No los apruebo como versión final para publicación contractual ni habilito la aceptación de Diana: faltan hechos verificables del tenant, un canal real probado y cierre de varias obligaciones operativas. Esta revisión interna no sustituye un concepto jurídico externo ni acredita cumplimiento integral.

No cambié los bytes de los cuatro documentos ni sus snapshots públicos. La evidencia disponible no justifica inventar los datos que faltan. `npm run test:legal-bundle` pasó 9/9 y confirma la igualdad entre fuentes, copias públicas versionadas y hashes declarados.

## Revisión de los cuatro documentos

| Documento | Resultado de consistencia | Falta para cerrarlo |
|---|---|---|
| [Términos del servicio](terminos-servicio.md) | Identifica al prestador como persona natural, distingue el servicio del negocio cliente y no convierte el pago de Diana en aceptación retroactiva. El alcance de ventas a crédito separa el registro del POS de ser acreedor o reportante. | Confirmar si solo se contrata con negocios o también con personas naturales consumidoras; confirmar domicilio que recibe notificaciones oficiales; revisar los términos comerciales generales, soporte y compromisos de disponibilidad que realmente ofrecerá Dusema. |
| [Política de tratamiento](politica-tratamiento.md) | Distingue responsable/encargado según cada finalidad; no trata la aceptación SaaS como autorización general de compradores, empleados o proveedores; presenta como condicionales las integraciones que no están acreditadas. | Verificar el canal de privacidad y su monitoreo; proveedores y flujos que sí están activos; cuenta y términos efectivos de Google; instrucciones de Diana y tratamiento real de datos de compradores y cartera. |
| [Aviso y autorización](aviso-autorizacion.md) | Separa el aviso informativo, la aceptación contractual y la autorización personal; no atribuye al administrador una autorización general por terceros. | Confirmar las finalidades/medios de contacto realmente habilitados y asegurar que cualquier autorización personal se obtenga de cada titular o representante legitimado. |
| [Anexo de tratamiento](anexo-tratamiento.md) | Está correctamente marcado como plantilla incompleta; la ficha versionada y verificada por tenant es requisito antes de aceptarlo. | Completar la identidad y autoridad del representante de Diana, sus instrucciones, categorías, finalidades, canales, subencargados, medidas y salida. La ficha debe completarse en el flujo protegido del tenant, no en un documento público. |

## Estado técnico revalidado

- PR #709 se integró por squash el 2026-12-03 en `main@4e7250e21c8aa6460bc45d2309bd1d20f7cbab54`; su check requerido terminó `SUCCESS`.
- El corte posterior desplegó en producción las Firestore Rules del candidato y el codebase `saas-legal` con 16 Functions activas bajo identidad dedicada. La cuenta Compute predeterminada y su binding `roles/editor` permanecen intactos.
- App Hosting sirve el borrador v0.17. Las rutas públicas consultadas `/terminos`, `/privacidad` y `/anexo-tratamiento` respondieron HTTP 200 y mostraron `Borrador · no exigible`. Esto no hace exigible el bundle ni prueba una aceptación.
- El smoke integral de ADR-SAAS-116 en staging está acreditado en [la evidencia actual](evidence/SMOKE-ANEXO-STAGING-2026-12-03-CURRENT.json): **11/11 escenarios PASS**, frontend/Functions/Rules cotejados y limpieza sintética verificada. No repetí el smoke porque no hubo cambios posteriores en el código, Rules ni Functions bajo prueba. Este resultado no es un smoke productivo ni usa datos de Diana.
- La actualización de `cambiarFacultadesOperadorSaas` quedó activa en producción (revisión `cambiarfacultadesoperadorsaas-00019-quh`, 2026-12-03T16:47:58Z), corrigiendo el backend desfasado que causaba HTTP 400 al guardar la nueva facultad. No se asignaron ni reemplazaron facultades de ningún operador. Si el 400 persiste, se necesita el nombre/UID del operador y el mensaje sanitizado; la escritura de facultades reemplaza el conjunto completo.
- El endpoint público de recepción de solicitudes de privacidad permanece deshabilitado y responde con su estado de cierre; el Gmail personal designado por el prestador es un canal manual, no probado para recepción/seguimiento y sin radicado automático.

La fotografía completa de producción y sus límites están en el [checkpoint post-#709 del Goal](../goals/GOAL-MVP-COMERCIAL.md). El reporte histórico de #714 sigue describiendo el estado anterior al corte posterior de #709; no debe usarse como fotografía actual.

## Datos reales que faltan

1. **Negocio de Diana y representación:** razón social exacta, NIT, nombre de quien representa y evidencia de facultad. No envíes el RUT completo por este chat: usa la ficha protegida dentro del tenant y guarda allí solo referencias a soportes.
2. **Contacto de privacidad del negocio:** persona/área, correo o teléfono oficial, quién revisa solicitudes y cada cuánto, y contacto alterno. Debe confirmarse desde el negocio.
3. **Instrucciones del tratamiento:** tipos de titulares y campos que se registran realmente; finalidades por módulo; tiempo de uso; procedimiento al terminar el servicio; datos que Diana considera instrucciones de negocio. Confirma también si sus compradores son personas naturales y si consulta, reporta o comunica obligaciones a centrales/terceros, o si envía gestiones de cobro.
4. **Canal y dirección del prestador:** confirmar que `segucor0526@gmail.com` seguirá siendo el canal público de privacidad y quién lo monitorea; confirmar si la dirección principal reportada en el RUT recibe notificaciones oficiales, aunque no haya atención presencial. No hace falta reenviar los datos del RUT ya suministrados.
5. **Google/Firebase:** email de la cuenta Google Cloud/Firebase que contrató el proyecto, titular (persona/organización), región de facturación y evidencia no secreta de la aceptación online o de la pantalla de acuerdos vigentes. No compartir contraseña, PIN, cookies o claves. Google publica términos de Firebase y un Cloud Data Processing Addendum incorporado al acuerdo aplicable; hace falta vincular la aceptación real y versión a la cuenta del proyecto.
6. **Integraciones efectivamente activas:** confirmar si en producción se usa Make, Wompi, FCM/notificaciones, Vercel `saa-s-web`, Google Maps u otro proveedor con datos personales. Basta indicar sí/no y qué clase de datos; no revelar URLs, tokens ni secretos. El código por sí solo no prueba que el flujo esté habilitado.
7. **Alcance comercial de Dusema:** confirmar si el cliente SaaS siempre es un negocio o si también se vende a personas naturales; esto determina qué obligaciones de información y PQR de comercio electrónico deben aplicarse al flujo concreto.

La decisión operativa sobre vigencia se mantiene: ninguna aceptación futura se retrotrae al pago del 2026-11-07; solo tendrá efecto desde que la versión final publicada sea aceptada afirmativamente por el representante en su propia sesión. Los objetivos de exportación/supresión del borrador no se presentan como compromisos hasta certificar que pueden cumplirse.

## Base normativa revisada

- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981) y [Decreto 1074 de 2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608): roles, autorización, atención de titulares y transmisión responsable/encargado.
- [Ley 1266 de 2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488) y [Ley 2157 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246): aplicabilidad condicionada a cómo se recolecta, administra, consulta o comunica información financiera/comercial.
- [Ley 2573 de 2026](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136) entró en vigor seis meses después de su promulgación (19 de noviembre de 2026, salvo las excepciones del artículo 13). El alcance respecto de comercios no vigilados sigue dependiendo de los hechos y de la interpretación competente; no se afirma que toda venta semanal a crédito esté cubierta o excluida.
- [Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990): se analiza si Dusema o Diana realmente adelantan gestiones de cobranza y frente a qué tipo de deudor.
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276): mensajes de datos y evidencia electrónica.
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), modificada por la [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116): aplicación según exista relación de consumo y contratación electrónica.
- [Términos actuales de Firebase](https://firebase.google.com/terms) y [Cloud Data Processing Addendum de Google](https://cloud.google.com/terms/data-processing-addendum): instrumentos públicos actuales; no prueban qué cuenta los aceptó ni qué versión rige el proyecto.

