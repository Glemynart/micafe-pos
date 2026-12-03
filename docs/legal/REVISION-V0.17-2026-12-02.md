# Revisión interna del borrador legal v0.17 — 2026-12-02

**Resultado:** documentos corregidos para revisión técnica; **NO APROBADOS PARA PUBLICACIÓN NI PARA ACTIVAR ACEPTACIÓN CONTRACTUAL**.

**Alcance:** términos del servicio, política de tratamiento, aviso de privacidad/autorización y anexo de tratamiento por cuenta del negocio. Esta es una revisión interna de contenido y consistencia con el código y la evidencia disponible; no es concepto de abogado colombiano ni certificación de cumplimiento.

## Hallazgos corregidos

1. **Reclamos incompletos.** El borrador anterior decía que el titular debía subsanar dentro de cinco días desde la recepción. El artículo 15 de la Ley 1581 fija esos cinco días para que el responsable o encargado requiera completar; tras el requerimiento, si pasan dos meses sin que llegue la información, se entiende desistido el reclamo. La v0.17 corregida ahora refleja esa secuencia.
2. **Plazo de respuesta del reclamo.** Se retiró la frase obsoleta que pedía validar la regla ya aceptada en ADR-SAAS-110. El borrador describe los quince días desde el día siguiente a la recepción verificable del reclamo completo como una regla operativa interna, no como interpretación vinculante de la SIC o un juez, y deja claro que el historial no se recalcula.
3. **Evidencia del flujo.** El trámite de consultas y reclamos pasó un smoke sintético 4/4 en staging el 2026-11-29, contra el SHA `bb3b468edf3bab723b106780024b2ba801f56f37`, con Functions y Rules cotejadas. Esto no acredita despliegue productivo ni recepción del correo manual. La evidencia reproducible está en [SMOKE-AUTENTICADO-STAGING-2026-11-29](evidence/SMOKE-AUTENTICADO-STAGING-2026-11-29.md).
4. **Canal de contacto.** El prestador designó `segucor0526@gmail.com` y a Sebastián Agudelo Muñoz para revisar y coordinar solicitudes manualmente. No se conectó Gmail ni se probó envío/recepción; el buzón no crea radicado automático. Se corrigieron las afirmaciones que lo presentaban como canal verificado. El teléfono es adicional y la dirección del RUT no se ofrece como punto de atención presencial.
5. **Proveedores e integraciones.** Se separaron los flujos condicionales de Wompi, Make, la ruta heredada `/landing`, fuentes web y enlace DIAN. No se declaran activos por estar en código, ni subencargados autorizados sin instrumento y flujo acreditados. El desglose y sus límites están en [PROVEEDORES-EVIDENCIA-2026-11](PROVEEDORES-EVIDENCIA-2026-11.md), con adenda de esta fecha.
6. **Crédito de clientes del negocio.** Los términos describen el ledger como herramienta para que el negocio registre ventas a crédito, abonos y saldos. No afirman que Dusema sea acreedor de esos compradores. Se aclaró que no hay consulta/reporte a operadores en ese flujo y que guardar un saldo no prueba ni excluye por sí solo los roles y deberes de la Ley 1266; cualquier transmisión a un tercero requiere volver a clasificar el flujo.
7. **PQR de consumo.** Se distingue el trámite de privacidad de las PQR de consumo. El texto no afirma que el correo de privacidad sea un canal de PQR de consumo ni que exista hoy un módulo con radicado y seguimiento; esa exigencia debe evaluarse antes de ofrecer contratación electrónica a consumidores cuando aplique.

## Posición jurídica interna

- La Ley 1581 y el Decreto 1074 exigen asignar roles según las decisiones y operaciones reales. El negocio es, en principio, responsable de las finalidades que determina para clientes, proveedores y personal. Dusema puede ser encargado al operar esos datos bajo instrucciones y responsable independiente respecto de contratación, seguridad, cuentas y contactos propios. Ninguna etiqueta contractual elimina deberes legales propios.
- La aceptación del SaaS no constituye autorización general para datos de clientes, vendedores o proveedores del negocio. Cuando la autorización personal sea exigible, debe ser previa, informada, consultable y específica a las finalidades y al titular legitimado.
- La Ley 1266, modificada por las leyes 2157 y 2573, requiere una clasificación por flujo. El POS registra saldos, pero no consulta ni reporta a centrales/operadores en la funcionalidad revisada. No se concluye de ello que todo tratamiento de datos de crédito quede fuera de la Ley 1266. Si el negocio reporta, consulta o comparte datos de obligaciones, cambian el análisis y las obligaciones.
- A la fecha de esta revisión, ya transcurrió el período general de seis meses desde la promulgación de la Ley 2573. Su referencia a establecimientos comerciales con competencia para ofrecer crédito no permite concluir, con la evidencia disponible, que todas las ventas semanales a tiendas de Diana estén incluidas o excluidas. Se conserva una advertencia condicional, sin automatizar decisiones legales. La [Sentencia C-413/25](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm) condiciona el trámite en los supuestos cubiertos: la copia documental no puede depender de una denuncia penal y la suspensión de cobro dura hasta el pronunciamiento judicial definido por la Corte.
- La Ley 2300 impone límites a quienes efectivamente adelantan gestiones de cobranza frente a consumidores, incluso por terceros o cesión. El código revisado permite registrar cartera y abonos, pero no se identificó envío de comunicaciones de cobro por Dusema. Si el producto comienza a contactar deudores por cuenta del negocio, debe revisarse de nuevo.
- Las reglas de retracto, información precontractual, resumen, confirmación y PQR de las leyes 1480 y 2439 dependen de que exista una relación de consumo y del canal de contratación. No se infiere que una operación B2B esté excluida por llamarse empresarial ni que el contrato vigente de Diana cambie por publicar una versión futura.
- La aceptación electrónica debe identificar al iniciador, mostrar los documentos/versiones exactos y conservar una evidencia confiable y consultable; la cuenta del representante y la autorización para representar al negocio se deben verificar por separado. Los borradores no prueban la aceptación de Diana.

## Bloqueos para publicar o exigir los documentos

1. **Canal real de solicitudes:** un GET público de solo lectura a `/privacidad/solicitudes` en producción devolvió HTTP 200, pero muestra “Canal de solicitudes temporalmente no disponible”; el formulario no está operativo. El prestador designó un buzón Gmail manual, pero su recepción desde un tercero, monitoreo y procedimiento seguro de traslado no se han probado porque no se autorizó conectar Gmail. Hasta habilitar un canal real y verificar su recepción, la política no debe presentar el formulario ni el buzón como recepción integrada.
2. **Ficha de Diana:** completar y verificar la identidad del negocio y representante, persona/área de privacidad, instrucciones, categorías, finalidades, subencargados, ubicaciones, medidas y salida del tratamiento. Una ficha incompleta no es un anexo aceptable.
3. **Aceptación y cumplimiento server-side:** #708 (exigibilidad versionada por tenant) se fusionó en `main@18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`. Su CI del PR quedó verde y el smoke autenticado sintético de staging pasó 5/5, con frontend, Rules y Functions cotejadas. El rollout automático de App Hosting a producción quedó `SUCCEEDED` con build `READY` desde ese SHA; el GET de `/terminos` confirma v0.17 como borrador. Ese rollout no desplegó Functions ni Rules a producción y no creó un control para Diana. #709 implementa por separado la ficha del tenant; está en staging en el commit `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63` y su smoke autenticado sintético pasó 12/12 con frontend, Rules y cinco Functions cotejadas. La ficha real de Diana aún no está declarada ni verificada. La aceptación contractual sigue desactivada porque los documentos continúan en borrador.
4. **Proveedores/contratos:** el prestador declaró cuenta Gmail personal y aceptación online de términos Google, sin contrato aparte. Falta vincular independientemente la cuenta contratante, entidad/versión aplicable y cobertura por producto; confirmar flujos runtime opcionales; cerrar el alcance de Vercel separado y el riesgo de artefactos históricos. El informe interno no acredita contratos.
5. **Exportación y supresión:** la evidencia actual es de Emulator/sintéticos. No se certificó la integridad de exportación real, archivos, respaldos, restauración ni ejecución de supresión en producción. No prometer esos resultados como servicio vigente.
6. **Seguridad operativa:** la revisión read-only previa observó Functions de producción con identidad Compute predeterminada y `roles/editor`, y hallazgos de Storage que requieren tratamiento independiente. No se modificó IAM/Storage en este PR.
7. **Canal de consumo electrónico:** si Dusema contrata a consumidores por medios electrónicos, confirmar e implementar en ese mismo medio la información, condiciones descargables, resumen, confirmación y PQR con radicado/seguimiento que correspondan. El borrador no reemplaza esos controles.
8. **Fecha y versión:** fijar vigencia solo después de publicar la versión exacta, probar los enlaces y cerrar los gates. No retrotraer el consentimiento al pago del 2026-11-07 ni cambiar el precio anual previamente conciliado.

## Fuentes oficiales revisadas

- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981), especialmente arts. 4, 9, 12, 14, 15, 17 y 18.
- [Decreto 1074 de 2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608), reglas de responsable, encargado, contrato de transmisión y persona/área de atención.
- [Ley 1266 de 2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488), y [Ley 2157 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley 2573 de 2026](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136) y [Sentencia C-413/25](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm).
- [Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276), arts. 7–12 y 14–16.
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), modificada por [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116).
- [Boletín Jurídico 124 de la Superintendencia Financiera](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/) sobre el alcance interpretativo de la Ley 2573 para establecimientos comerciales.

## Revalidación posterior al merge de #713 — 2026-12-02

- PR #713 quedó integrado por squash en `main@5e8d2db90b5744ecd4724d8be167b4e19c183c3d`; el check requerido `Tipos y pruebas` terminó `SUCCESS` (run `46936441094`).
- App Hosting de producción registró `rollout-2026-12-02-004` en `SUCCEEDED` y `build-2026-12-02-005` en `READY`, ambos desde `main@5e8d2db90b5744ecd4724d8be167b4e19c183c3d`. La página pública `/terminos` muestra v0.17 con `Borrador · no exigible`.
- La promoción automática solo confirma el frontend/documentos de #713. No se desplegaron las Rules o Functions de #708 ni se creó un control tenant, y no se habilitó la aceptación de Diana.
- La evidencia reproducible está en [ROLLOUT-PRODUCCION-LEGAL-PR713-2026-12-02](evidence/ROLLOUT-PRODUCCION-LEGAL-PR713-2026-12-02.md).

## Revalidación de #709 en staging — 2026-12-02 Bogotá / 2026-12-03 UTC

- Se autorizó expresamente un corte limitado a staging sintético. No se extendió la autorización a producción.
- App Hosting verificó el commit candidato `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`; rollout `build-2026-12-03-001` `SUCCEEDED`, build `READY`.
- Se cotejaron las cinco Functions de anexo activas y el ruleset desplegado con el candidato. La evidencia incluye SHA del ruleset y resultado por escenario.
- El smoke autenticado de Backoffice pasó 12/12; aislamiento, facultad específica, revocación, invalidación atómica y limpieza sintética quedaron verificados. Cero errores de consola.
- Evidencia: [SMOKE-ANEXO-STAGING-2026-12-03](evidence/SMOKE-ANEXO-STAGING-2026-12-03.md).
- Esto corrige el estado técnico de #709 descrito arriba, pero no resuelve la ficha de Diana, la prueba del canal de contacto, los proveedores/ubicaciones/retenciones, la certificación de salida real, ni los hallazgos operativos de IAM/Storage. La aceptación de documentos permanece deshabilitada y v0.17 permanece `BORRADOR`.

## Revalidación read-only de producción — 2026-12-03

La fotografía del 2026-12-02 se confirmó contra el SHA actual de `main` (`18f9888`). App Hosting sigue sirviendo v0.17 como borrador desde el build `build-2026-12-02-006`; en Functions solo están activas las funciones de aceptación y consulta de estado, y las Rules productivas no coinciden con `main` ni incluyen `tenantLegalOperable`/las rutas privadas del control legal. Esta verificación fue de solo lectura y no habilita el release. Detalle y hashes: [preflight legal read-only 2026-12-03](evidence/PREFLIGHT-LEGAL-PRODUCCION-2026-12-03.md).
## Revalidación de canal público en producción — 2026-12-02

- Una solicitud HTTP GET anónima y de solo lectura a `https://pos.dusema.com/privacidad/solicitudes` devolvió `200` y el encabezado “Canal de solicitudes temporalmente no disponible”. La página instruye no ingresar ni enviar datos personales allí.
- El código mantiene el formulario cerrado salvo que `DUSEMA_PUBLIC_PRIVACY_INTAKE_ENABLED=1`; la comprobación no inspeccionó secretos ni modificó configuración.
- Por tanto, el formulario público no sustituye hoy el correo manual como canal de contacto. Tampoco se validó la recepción del correo. No se hizo una escritura de prueba ni se cambió producción.

## Preflight de control legal en producción — 2026-12-02

- La lectura actual de Firebase CLI encontró 117 Functions productivas; de las legales, solo `aceptarDocumentosLegalesTenant` y `consultarEstadoLegalTenant` están activas. No están desplegadas las Functions de exigibilidad ni las cinco Functions de captura/verificación de anexo de #709.
- La release activa de Firestore Rules sigue en el ruleset `23b49a84-6282-4df1-9c97-60513697c5d7`, actualizado el 2026-11-25. Su hash difiere de `main`; conserva denegación por defecto, pero no incluye `tenantLegalOperable` ni las rutas del control de aceptación/anexo.
- Evidencia read-only y hashes: [PREFLIGHT-LEGAL-PRODUCCION-2026-12-02](evidence/PREFLIGHT-LEGAL-PRODUCCION-2026-12-02.md). No hubo escrituras ni despliegues.
- Esto confirma que la publicación de App Hosting por sí sola no habilita la aceptación contractual de Diana. El gate productivo requiere un corte coordinado de App Hosting, Functions y Rules, además de los gates de ADR-SAAS-115.

## Revalidación del alcance de Ley 2573 — 2026-12-02

- El Concepto 2026124048-004 de la SFC precisa que, para entidades financieras/crediticias bajo su competencia, la suspensión inicial del cobro por una posible suplantación no depende de una denuncia previa; también aclara el plazo de veinte días y que la entidad no declara por sí misma la inexistencia de suplantación.
- El Concepto 2026159628-004 de la SFC indica que no está definida la expresión “demás establecimientos comerciales con esta competencia” y que la calidad de fuente es relevante para los artículos 7 y 8. No resuelve si Diana está cubierta ni si comunica datos de cartera a un operador.
- La posición sigue condicional y el POS no automatiza la clasificación ni los plazos. Detalle y fuentes: [revisión de Ley 2573 aplicada a ventas a crédito](evidence/REVISION-LEY-2573-VENTAS-CREDITO-2026-11-29.md).

## Revalidación de Ley 2573 y protocolo SFC — 2026-12-03

- El listado oficial de la SFC registra la Carta Circular 77 del 18 de noviembre de 2026, sobre atención de reportes por posible suplantación e identificación, con anexo. El enlace al texto y anexo completos no estuvo accesible en esta revisión; por ello no atribuyo al documento reglas operativas, destinatarios ni efectos concretos que no pude comprobar.
- El Concepto SFC 2026159628-004 indica que la Ley 2573 no define ni lista los “demás establecimientos comerciales con esta competencia” y que trasladó a la SIC las preguntas de alcance pertinentes. Con las fuentes primarias verificables aquí, no se resuelve si las ventas semanales a crédito de Diana están cubiertas.
- Se conserva una conclusión condicionada al flujo real: registrar cartera en el POS, sin consultar ni reportar a operadores de información, no convierte por sí solo a Dusema en acreedor o fuente de esos datos; si el negocio reporta, consulta, comunica obligaciones a terceros o dirige cobros, se debe reclasificar el flujo y aplicar el análisis correspondiente. Falta confirmar si los compradores son personas naturales y cómo Diana obtiene, verifica y usa esos datos.
- Fuentes oficiales: [listado de la Carta Circular 77 y su anexo](https://www.superfinanciera.gov.co/publicaciones/10116324/boletin-minhacienda-capitulo-superfinanciera-noviembre-2026/) y [Concepto 2026159628-004, Boletín Jurídico 124](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).

## Dictamen

La revisión corrige errores e inconsistencias materiales y deja los cuatro documentos más fieles a los hechos y al estado del producto. **No los apruebo para publicación o aceptación contractual.** Aunque #709 ya pasó el smoke autenticado sintético en staging, esa capacidad no está integrada/desplegada en producción y no contiene la ficha real declarada y verificada por Diana. Además, el contacto manual no se ha probado, la cobertura e instrumentos de proveedores no están cerrados y la salida/supresión y seguridad productiva no están certificadas. #708 tiene frontend en producción, pero no se desplegaron allí sus Rules y Functions ni se habilitó el control para Diana. Los documentos permanecen `BORRADOR`; el bundle permanece `PREPARACION`. Esto no impide revisar e integrar cambios técnicos aprobados, pero sí impide declarar la relación legal lista para aceptar.

## Revalidación de staging posterior al rebase de #709 — 2026-12-03

- El frontend de staging sirve exactamente `9e6bd872f412c44941df2f69fb2ab1e11b5f3400` (`build-2026-12-03-002`, rollout `SUCCEEDED`, build `READY`). Las cinco Functions del anexo están activas y el SHA-256 normalizado de Rules de staging coincide con el blob versionado del HEAD.
- `npm run e2e:privacy:staging` pasó 5/5 contra este corte para el flujo de reclamos, consultas, facultades, aislamiento y control legal fail-closed. No es una repetición del recorrido integral del anexo.
- El recorrido 12/12 documentado antes corresponde al candidato `3e1b97090f5bbfdfbd8da5d2882bc44264e03b63`; no se atribuye al HEAD actual. La evidencia exacta de cada componente y la limitación de cobertura están en [REVALIDACION-PR709-STAGING-2026-12-03](evidence/REVALIDACION-PR709-STAGING-2026-12-03.md).
- La lectura de producción sigue mostrando `main@2b6c24acffb45813d3c5960efe90744a00d7d4cb` en App Hosting, Rules distintas del HEAD y ausencia de las cinco Functions de anexo. `/terminos` continúa como `Borrador · no exigible`. El corte de staging no modificó producción.
- Dictamen técnico actualizado: el smoke integral actual de staging pasó **11/11** y la CI del HEAD `857fb191726436a0356953a88f76c9bf04fbb586` quedó verde. Ya no está pendiente repetir esa validación; solo se repetirá si cambia el código de ejecución, Rules o Functions. El PR sigue **NO APROBADO PARA MERGE** porque el merge promueve automáticamente App Hosting a producción cuando las Rules productivas difieren de las del candidato y faltan las cinco Functions del anexo; además, el PR no tiene review registrada. Esto bloquea la integración de este release, no la implementación sintética en staging. La publicación/aceptación contractual permanece bloqueada por los hallazgos jurídicos y operativos ya enumerados; esta evidencia no los resuelve.

## Revalidación contractual de Google Cloud — 2026-12-03

La revisión pública actual confirma que los términos de Firebase fueron modificados
el 2026-09-24. La tabla oficial ubica Cloud Firestore, Cloud Functions, Cloud
Storage, Firebase App Hosting y Firebase Authentication bajo Google Cloud
Platform Terms; Firebase Cloud Messaging aparece bajo Google APIs Terms, los Firebase Data Processing and Security Terms y el Firebase Paid Services Agreement. Los términos de Firebase declaran
que el uso de sus servicios corresponde a una actividad comercial/profesional,
salvo que aplique un acuerdo offline de Google Cloud. El prestador reportó
aceptación online y no reportó un contrato offline. Esto es coherente con que no
exista un PDF firmado aparte, pero no permite verificar qué cuenta aceptó,
cuándo ni qué versión quedó vinculada al proyecto.

Los Google Cloud Platform Terms definen su vigencia por aceptación del cliente y
remiten al Cloud Data Processing Addendum para el tratamiento de Customer Data.
Por tanto, la falta de un contrato firmado aparte no demuestra que falte todo
instrumento de tratamiento; la cuenta/aceptación efectiva y la versión aplicable
siguen sin evidencia independiente. La documentación pública indica que, sin
selección de ubicación de datos para el servicio, Google puede tratar datos en
instalaciones propias o de sus agentes; Authentication procesa exclusivamente
desde Estados Unidos, mientras Firestore, Functions, Storage y Messaging son
servicios globales sujetos a la selección y términos específicos aplicables.

### Avisos de contenido y uso de la plataforma

El §3.6 de los Google Cloud Platform Terms exige, si el uso principal de GCP
consiste en alojar contenido de terceros o facilitar ventas de bienes/servicios
entre terceros en la plataforma: (a) publicar una política que defina contenido
prohibido; (b) mantener un método público para recibir avisos de infracción,
además de un canal monitoreado de comunicaciones con Google; y (c) revisar y
atender oportunamente los avisos y retirar contenido cuando corresponda.

El POS permite a los negocios administrar pedidos, clientes y ventas entre el
negocio y sus compradores. Esto podría encajar en “facilitar” una venta en la
plataforma, aunque la documentación pública de Google no define si un POS que
registra operaciones presenciales/offline satisface ese supuesto. Como criterio
conservador, este requisito se trata como potencialmente aplicable hasta que se
confirme lo contrario. Los términos de trabajo ya prohíben introducir contenido
ilícito o usar el servicio contra la ley, pero el canal manual de correo no tuvo
prueba de recepción/monitoreo y el texto sigue en borrador. No se afirma que
exista incumplimiento ni que Google haya emitido una notificación.

Antes de declarar lista la publicación se requiere: publicar una política
explícita de uso/contenido prohibido y el método de notificación que se va a
atender; asignar revisión oportuna y un criterio de restricción/eliminación
cuando proceda; y confirmar que el administrador monitorea las notificaciones
de Google Cloud. El correo de contacto ya declarado podría servir como método
público si su acceso y monitoreo quedan confirmados. No se conectó el buzón, no
se envió correo a Google ni a terceros, y no se cambió configuración de
producción.

Fuentes oficiales consultadas el 2026-12-03:

- [Firebase Terms of Service](https://firebase.google.com/terms), fecha de
  modificación 2026-09-24, tabla de productos y nota de ubicación.
- [Google Cloud Platform Terms of Service](https://cloud.google.com/terms/),
  secciones 3.2, 3.6 y 5.2.
- [Firebase Data Processing and Security Terms](https://firebase.google.com/terms/data-processing-terms/),
  fecha de modificación 2024-08-21.
- [Privacy and Security in Firebase](https://firebase.google.com/support/privacy/),
  ubicación por producto.
