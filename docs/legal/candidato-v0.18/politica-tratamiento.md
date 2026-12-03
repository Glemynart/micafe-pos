# Política de tratamiento de datos personales — Dusema POS

**BORRADOR / PREPARACIÓN 0.18 — revisión interna al 2026-12-03. No está vigente ni es exigible. No tiene fecha de entrada en vigor; su publicación requiere cerrar y comprobar los gates jurídicos, contractuales, técnicos y operativos.**

## 1. Identidad y roles

Sebastián Agudelo Muñoz, prestador de Dusema POS, identificado con NIT
1000292576-3, con domicilio declarado en Apartadó, Antioquia, y dirección
principal declarada en el RUT en Calle 92 #95A-119, Apartadó, Antioquia; correo
segucor0526@gmail.com y teléfono +57 310 333 7837, es el contacto operativo
principal de privacidad designado por el prestador para los tratamientos propios
de Dusema. La atención de solicitudes se asigna a este contacto; esta información
no implica disponibilidad continua. La dirección principal del RUT puede recibir
notificaciones oficiales; no se ofrece atención presencial. Sebastián monitorea
el WhatsApp +57 310 333 7837 como canal adicional de atención.

Actúa como responsable respecto de los datos para los cuales determina las
finalidades de contratación, soporte y administración propia del servicio.
Respecto de los datos personales que un negocio administra de sus clientes,
empleados, vendedores o proveedores, actúa como encargado únicamente en la
medida en que los trata por cuenta de ese negocio y conforme a sus instrucciones
documentadas. El negocio determina las finalidades de esos tratamientos. Si
Dusema determina por separado una finalidad propia, su rol se evalúa para ese
tratamiento específico. El rol depende de quién decide la finalidad y los medios
esenciales, no solo del contrato o del tipo de dato.

## 2. Datos, operaciones y finalidades

El POS procesa las categorías que se describen a continuación cuando el negocio
usa el módulo correspondiente. No todos los campos ni integraciones están
activos en cada tenant. Los datos en observaciones o textos libres pueden incluir
información personal que el usuario decida registrar; el negocio debe limitarla
a lo necesario y no ingresar datos sensibles o de menores mientras el flujo no
haya sido evaluado para ese uso. La inclusión de una categoría no autoriza una
finalidad distinta.

### 2.1 Datos tratados para finalidades propias de Dusema

| Categoría | Finalidad y operaciones necesarias |
|---|---|
| Identificación y contacto de contratantes | Recoger, consultar y actualizar datos para contratar, comunicar condiciones y atender solicitudes. |
| Usuarios autorizados y datos de autenticación | Crear y administrar cuentas y membresías, autenticar administradores y vendedores, asignar roles y permisos, proteger sesiones y prevenir accesos no autorizados. |
| Datos de soporte | Recibir, analizar y responder solicitudes; limitar adjuntos y acceso a lo necesario. |
| Información comercial del servicio | Gestionar ofertas, contrato, pago y evidencia de cumplimiento conforme a obligaciones aplicables. |

### 2.2 Datos tratados por cuenta del negocio

| Categoría | Datos que el negocio puede registrar | Finalidad operativa del negocio |
|---|---|---|
| Clientes y compradores | Nombre; documento y teléfono cuando se ingresen; pedidos, productos, ventas, pagos, abonos, saldos y notas asociadas. | Identificar al cliente, preparar y entregar pedidos, registrar ventas, gestionar cartera y conciliación de pagos. En el flujo Bodega se puede elegir el cliente y dejar el pedido pendiente de pago. |
| Proveedores | Nombre o razón social; NIT, teléfono, correo y dirección cuando se ingresen; compras, saldos y pagos asociados. | Administrar proveedores, compras, obligaciones y pagos del negocio. |
| Vendedores, empleados y operadores | Nombre, identificador de acceso, rol, código operativo y actividad atribuida a la cuenta. | Habilitar acceso por funciones y atribuir ventas y actuaciones. Las credenciales de autenticación se tratan para validar el acceso; el negocio no debe compartir PIN o contraseñas. |
| Inventario, catálogo y operaciones | Referencias a productos, existencias, movimientos, compras, ventas, recibos y auditoría que pueden quedar vinculadas a un cliente, proveedor o usuario. | Controlar catálogo, inventario y operación comercial del negocio. Los datos empresariales no personales también están sujetos a confidencialidad. |
| Eventos y material publicado | Título, descripción, fecha, hora, categoría, imagen y usuario creador cuando el negocio use el módulo de eventos. | Publicar información de eventos del negocio. La imagen puede identificar personas y quedar visible/descargable públicamente hasta que se retire el archivo por separado. |
| Reservas públicas y pagos | Si se habilita esa capacidad: nombre, correo, teléfono, horario reservado e identificadores de la transacción procesada por Wompi. | Gestionar la reserva y confirmar el pago solicitado. Wompi interviene solo cuando la capacidad pública está habilitada y el checkout se usa. |
| Notificaciones | Token de notificación del navegador/dispositivo y estado del permiso cuando se activan notificaciones push. | Enviar avisos operativos solicitados por el usuario. No se usan para publicidad. |
| Documentos fiscales | Si el negocio habilita la emisión fiscal: datos del comprador y de la operación incluidos en el documento, CUFE y QR de consulta. | Generar y consultar los documentos fiscales que el negocio emita. El QR puede abrir el portal de consulta de la DIAN con el CUFE. |

Los campos obligatorios dependen del formulario; en el directorio de clientes,
documento y teléfono pueden ser opcionales en algunos formularios; el alta por
vendedor Bodega los exige. El negocio determina y comunica la
finalidad de cada dato, limita su captura a lo necesario y obtiene y conserva la
autorización cuando corresponda. La aceptación del contrato SaaS no autoriza el
tratamiento de datos de clientes, empleados, vendedores o proveedores del
negocio.

Antes de recolectar esos datos, el negocio debe poner a disposición su propio
aviso y política, y conservar evidencia de la autorización cuando sea exigible.
El enlace a la política de Dusema informa sobre los tratamientos propios de
Dusema y no sustituye los documentos del negocio. El POS no registra hoy la
autorización de esos titulares; el negocio debe documentarla por un medio válido
que permita consultarla después.

Las funciones opcionales solo tratan esas categorías cuando el negocio las
habilita y utiliza. No se autoriza recopilar datos ajenos a las finalidades
informadas.
La información empresarial también queda protegida por confidencialidad aunque
no toda ella constituya dato personal.

El módulo de eventos permite al negocio subir imágenes para mostrarlas en una
página pública. En la configuración observada, cualquier visitante puede ver
y descargar el archivo sin iniciar sesión. Una fotografía que permita identificar
a una persona puede ser dato personal; el negocio determina la finalidad y debe
contar con la base jurídica y la autorización que correspondan antes de publicarla.
Eliminar el registro del evento no elimina automáticamente el archivo de Storage;
su enlace directo puede seguir disponible hasta que se procese una eliminación
separada. Este flujo técnico de retiro aún no está integrado al POS.

La publicidad requiere finalidad y autorización independiente cuando corresponda;
no se condiciona el servicio a aceptarla. Este borrador no autoriza vender bases
de datos ni usar datos personales para entrenar modelos externos. Un uso nuevo,
incluida una finalidad incompatible, requiere evaluación, información y la base
jurídica o autorización que corresponda antes de habilitarlo.

## 3. Autorización, datos sensibles y menores

Como regla general, el responsable obtiene autorización previa, expresa e
informada antes o a más tardar al recolectar los datos, mediante un mecanismo
que permita consultarla posteriormente. Solo puede tratar datos sin autorización
cuando concurra una excepción legal aplicable, incluida alguna de las previstas
en el artículo 10 de la Ley 1581 de 2012; el fundamento debe identificarse y
documentarse para ese tratamiento. Al solicitar autorización se informan con
claridad los datos, cada finalidad específica, los derechos y el contacto del
responsable. Una casilla contractual, la lectura de esta política, una casilla
premarcada, el silencio o que un administrador cargue los datos de otra persona
no demuestran por sí solos la autorización de ese titular. Si se usa un formulario
electrónico, debe presentar la opción afirmativa sin marcar, mostrar las
finalidades concretas y conservar evidencia consultable. La ley no exige que la
autorización se obtenga mediante una casilla cuando exista otro medio válido.

Los formularios actuales no incluyen campos específicos para edad o datos
sensibles, pero el directorio de clientes no valida la edad y no impide que el
negocio registre a una persona menor. Por ello no se afirma que esos datos nunca
puedan aparecer. La protección legal de los datos de menores no equivale a una
prohibición absoluta de todo tratamiento: exige las condiciones reforzadas que
correspondan, la prevalencia de sus derechos y el análisis del interés superior.
Este módulo no implementa esas salvaguardas; por precaución operativa, no debe
usarse para registrar datos de menores o datos sensibles hasta que se evalúe y
habilite el tratamiento concreto con sus garantías. No se presume que el
administrador esté legitimado para autorizar por cada titular.

## 4. Derechos y atención

El titular puede conocer, actualizar y rectificar sus datos; solicitar prueba de
autorización e información sobre su uso; acceder gratuitamente; presentar quejas
ante la SIC y solicitar revocatoria o supresión cuando proceda. La supresión no
procede automáticamente si existe un deber legal o contractual de conservación.

El prestador designó segucor0526@gmail.com como canal principal para solicitudes
dirigidas a Dusema y a Sebastián Agudelo Muñoz para revisarlas y coordinarlas
manualmente. El buzón no está integrado al POS, no genera radicación automática
y su recepción externa no se ha probado; por eso esta designación no acredita
todavía un canal operativo verificado. El teléfono y WhatsApp +57 310 333 7837
es un medio monitoreado
adicional de contacto, no un canal para enviar credenciales, volcados de datos o
documentos de identidad completos. La dirección indicada en la sección 1 es el
domicilio declarado en el RUT y no es un punto de atención presencial. Al
presentar una solicitud, indicar la petición y los datos mínimos que permitan
localizar la relación o el registro. Solo se pedirá información proporcional
para verificar identidad o representación; no enviar PIN, contraseñas ni
tokens. Cuando llegue una solicitud relativa a datos que un negocio trata como
responsable, Dusema la remitirá o coordinará con ese negocio y dejará constancia
de recepción y traslado cuando corresponda. Esta asignación no cambia los roles
de responsable y encargado ni sustituye a la persona o área que cada negocio
cliente debe designar para sus propios tratamientos.

Si la solicitud llega a Dusema y corresponde al negocio, Dusema debe identificar
al responsable y dejar constancia de la remisión cuando corresponda. El registro
operativo distingue la fecha de recepción, la fecha de traslado y el medio de
respuesta. Estos datos se usan para dar seguimiento a la solicitud y acreditar
su atención.

Las consultas se atienden en hasta diez días hábiles desde su recepción. Si no
es posible responder dentro de ese término, se comunica el motivo y la fecha de
respuesta; la extensión no supera cinco días hábiles siguientes al vencimiento
del término inicial. Para los nuevos expedientes, Dusema cuenta los quince días
hábiles de respuesta desde el día siguiente a la recepción verificable del
reclamo completo; si hubo subsanación, conserva la fecha inicial y registra la
fecha efectiva en que recibió la información faltante. Esta es la regla
operativa adoptada en ADR-SAAS-110 para resolver una ambigüedad del artículo 15:
la ley fija quince días desde el recibo del reclamo, pero no dice expresamente
en ese inciso si un reclamo incompleto reinicia el cómputo al completarse. No es
una interpretación vinculante de la SIC o de un juez. Los vencimientos
históricos no se recalculan. Si no es posible responder, se informa el motivo y
la fecha, con extensión máxima de ocho días hábiles. Se aplican las reglas
legales para completar reclamos, remitirlos al competente y dejar constancia de
su trámite. Antes de acudir a la SIC se agota la consulta o el reclamo cuando la
ley así lo exige.

Si el reclamo está incompleto, el responsable o encargado debe enviar el
requerimiento dentro de los cinco días siguientes a la recepción. El titular
cuenta con dos meses desde ese requerimiento para aportar la información
solicitada; si no lo hace, se entiende desistido. La remisión al competente se realiza
en hasta dos días hábiles, informando al interesado. Recibido el reclamo completo,
se incorpora al registro afectado la leyenda de reclamo en trámite dentro de dos
días hábiles y se conserva hasta resolverlo. Para los nuevos expedientes,
ADR-SAAS-110 adoptó como regla operativa contar los quince días desde el día
siguiente a la recepción verificable del reclamo completo; la subsanación
conserva el origen del requerimiento y no recalcula vencimientos históricos.
Esta decisión interna resuelve una ambigüedad operativa, no es una interpretación
vinculante de la SIC o de un juez. El flujo de consultas y reclamos se probó con
casos sintéticos en Emulator y staging el 2026-11-29 (4/4 escenarios de smoke;
véase la evidencia de PR #706). Eso no prueba recepción del correo, operación
en producción ni cobertura de todos los tipos de datos. El correo no genera un
radicado automático y la atención real no se declara certificada.

Si Dusema actúa como encargado, canaliza y colabora con el responsable sin
divulgar información de otros titulares ni alterar datos sin instrucción válida.

### Alegaciones de suplantación en adquisiciones o cartera

Si se recibe una solicitud de alguien que alega que otra persona usó su identidad
para adquirir un producto o servicio, se registra por separado de la consulta o
reclamo ordinario de datos y se escala al responsable de la obligación. La
solicitud de copia de los datos y documentos usados para aprobar el producto o
servicio no se condiciona a presentar denuncia penal; se aplica una comprobación
de identidad proporcional para evitar entregas a terceros, conforme a la
Sentencia C-413/25.

Cuando el responsable esté dentro del ámbito de la Ley 2573 de 2026, el artículo
5.4 establece diez días hábiles para dar trámite a las solicitudes o quejas de
personas suplantadas. Se procurará iniciar y documentar la gestión sustantiva en
ese término y responder dentro de él cuando sea posible. Ese plazo especial no
se confunde con los veinte días hábiles comunicados a la persona para presentar
denuncia y soportes, ni con el término de quince días hábiles, prorrogable por
ocho, de los reclamos de información crediticia bajo la Ley 1266. Si ambos
regímenes concurren se registran y cumplen los plazos aplicables en paralelo;
su interacción no se presenta como resuelta de manera vinculante. Dusema no
califica la deuda ni declara si hubo suplantación. La cobertura de comerciantes
no vigilados continúa siendo interpretativa: el texto legal alude a establecimientos
comerciales con competencia para vender a crédito, y la SFC destaca la calidad de
fuente para los artículos 7 y 8 en el contexto que analizó. La falta de una
integración del POS con operadores, por sí sola, no se presenta como una exclusión
categórica. El negocio debe preservar la recepción, clasificar el supuesto y
activar las medidas especiales si su operación queda comprendida.

## 5. Proveedores, seguridad y circulación

El acceso debe limitarse a personas y proveedores que lo necesiten y sujetarse a
obligaciones de confidencialidad, seguridad y finalidad limitada que correspondan.
Los controles técnicos concretos, las autorizaciones de acceso y los compromisos
contractuales de cada proveedor deben verificarse antes de describirlos como
vigentes. No se prometen controles que no hayan sido comprobados.

El snapshot técnico de producción, verificado por metadatos el 2026-11-29,
identifica ubicaciones distintas según el servicio: la base Firestore está en
`southamerica-east1` (Brasil); Firebase Authentication procesa datos en Estados
Unidos; las Functions, Cloud Scheduler y el bucket Firebase Storage están en
`us-central1`/`US-CENTRAL1` (Iowa); y el backend de App Hosting tiene región
principal `us-central1`. App Hosting está configurado con `GLOBAL_ACCESS`, que
permite replicar configuración y contenido cacheado en puntos de presencia
globales; no demuestra que expedientes de negocio hayan sido cacheados ni que
toda la base se replique globalmente. Cloud Logging tiene buckets globales con
retenciones observadas de 30 y 400 días. Estas observaciones describen recursos
concretos y pueden cambiar; no significan que toda operación se limite a esas
ubicaciones.

Firebase indica que Auth opera exclusivamente desde centros de datos de Estados
Unidos y que, si un producto no ofrece selección de ubicación, Google puede
procesar o almacenar datos donde él o sus agentes tengan instalaciones. El
inventario oficial de subencargados de Google es amplio, depende del producto,
región y actividad (por ejemplo, soporte iniciado por el cliente) y puede
cambiar; no se atribuye cada entidad publicada a un acceso efectivo a datos de
Dusema. La entidad contractual pública para acuerdos GCP con dirección de
facturación en Colombia apunta a Google LLC, salvo acuerdo distinto; no se
verificó la entidad, cuenta, fecha ni versión aceptada por este prestador.

Los flujos internacionales se clasificarán por rol: transmisión a un encargado
que trata datos por cuenta del responsable y transferencia a otro responsable
no son equivalentes. El contrato de encargado, su alcance, las garantías y la
regla aplicable deben verificarse para cada servicio; no se presume que aceptar
términos generales resuelva por sí solo los requisitos de la Ley 1581, el
Decreto 1074 o la Circular SIC 002 de 2025.

La revisión técnica identificó Google/Firebase/GCP para infraestructura,
autenticación, archivos y notificaciones; Vercel para builds/previews históricos
y para un proyecto separado de staging asociado a Dusema; y el correo Gmail de
contacto declarado. PR #704 retiró Analytics y deshabilitó nuevos despliegues
Git automáticos del proyecto histórico `cafeatrato`. El inventario autenticado
del 2026-11-25 encontró 106 previews y cuatro deployments de producción; las
previews no se eliminaron. Se retiró el alias público histórico
`cafeatrato.vercel.app`, que el 2026-11-28 respondió 404; las cuatro URLs
directas de producción consultadas redirigieron a SSO. Producción POS sirve
desde Firebase App Hosting. Véase la [evidencia detallada de Vercel](evidence/VERCEL-PROYECTOS-DUSEMA-READONLY-2026-11-28.md).

La revalidación del 2026-11-29 encontró además un proyecto Vercel de staging
separado, cuya portada identifica una aplicación de gestión laboral distinta
de la interfaz del POS. La metadata del proyecto sitúa sus Functions en
`iad1` (Washington, D. C., Estados Unidos). El código tiene rutas server-side
que reenvían solicitudes autenticadas al destino configurado en `API_URL` o
`NEXT_PUBLIC_API_URL`, y el esquema contempla datos de empleados, contratos,
expedientes y nómina/PILA. Por ello Vercel puede procesar esos datos si la app se
usa con registros reales; no se verificó actividad real, el destino del API, la
región de PostgreSQL ni si esos datos pertenecen a clientes de Dusema POS. No se
afirma que datos de tenants del POS hayan llegado a ese proyecto. Tiene
despliegues Git habilitados y un dominio personalizado que no está cubierto por
la protección SSO de deployments.
La cuenta observada está en Hobby: sus [términos](https://vercel.com/legal/terms)
limitan el plan a uso personal/no comercial e incluyen una cláusula de
entrenamiento sobre contenido y la posibilidad de compartirlo con terceros para
desarrollar o mejorar productos. El [DPA publicado](https://vercel.com/legal/dpa)
aplica al tratamiento por cuenta de clientes Pro y Enterprise, no Hobby. No hay
evidencia de que datos de clientes del POS hayan sido enviados a ese staging; no
se afirma que Vercel haya tratado o entrenado modelos con ellos. Por tanto, no
se declara ese staging como subencargado autorizado para datos del POS hasta
verificar el flujo y la cobertura aplicable. El código de `saa-s-web` implementa
acceso a PostgreSQL y una integración compatible con Cloudflare R2, pero no se
verificó que esas variables estén activas ni sus destinos. El plan Hobby, la
retención de artefactos y los contratos siguen sin resolverse; no se cambió el
plan ni se eliminaron deployments. No tratar Vercel Hobby como subencargado
autorizado para datos personales reales hasta resolver el contrato, flujo y
región. No afirmar que todos los datos permanecen en Colombia ni atribuir a toda
la plataforma una sola región. El inventario operativo interno conserva las
fuentes y limitaciones de esta comprobación.

El código contiene otras integraciones condicionales o heredadas; su presencia no
demuestra que estén habilitadas en producción ni que formen parte de la oferta
actual del POS:

- **Wompi:** el checkout está en la ruta heredada de reservas. El servidor lo
  rechaza si `RESERVAS_PUBLICAS_ENABLED` no está activo y también exige sus
  credenciales; no se comprobó la configuración efectiva del entorno. Si se
  habilita, el POS registra datos de contacto y de la reserva en Firestore y
  entrega al widget de Wompi los datos de la transacción indicados en el código.
- **Make.com:** el módulo de eventos envía un webhook solo si se configura
  `NEXT_PUBLIC_MAKE_WEBHOOK_URL`. El payload incluye identificadores de evento y
  tenant, título, descripción, fecha, hora, categoría y URL de imagen; texto o
  imágenes pueden contener datos personales. No se verificaron el destino ni la
  configuración de producción.
- **Google Maps y Google Fonts:** el mapa y la solicitud directa de Pacifico
  aparecen en la ruta heredada `/landing` de Café Atrato, no en las pantallas
  operativas del POS. El layout usa además `next/font/google`; esas fuentes se
  descargan durante la compilación y se sirven como archivos de la aplicación.
  No se comprobó si `/landing` continúa accesible en producción.
- **DIAN:** si un tiquete contiene CUFE, el QR abre una URL de consulta de la DIAN
  con ese identificador. Es una navegación iniciada por quien consulta, no una
  integración server-side ni, por sí sola, un subencargo de Dusema.

El inventario interno conserva el código, datos, condiciones de activación y
límites de cada observación. Antes de publicar una versión definitiva se deben
confirmar por entorno los flujos que se ofrecen, sus destinatarios, contratos y
regiones; no se autoriza ningún flujo solo por aparecer en código.

Los requerimientos de autoridades se atienden previa comprobación de competencia
y alcance, conservando evidencia y limitando la entrega a lo exigible.

Los incidentes deben evaluarse y gestionarse para determinar las comunicaciones
al responsable, a los titulares o a la SIC que exijan las normas e instrucciones
vigentes. Para las violaciones de códigos de seguridad, pérdida, robo o acceso
no autorizado a datos personales que deban reportarse conforme al Título V de la
Circular Única de la SIC, el reporte corresponde dentro de los quince (15) días
hábiles siguientes a su detección y conocimiento por la persona o área encargada
de atenderlos; el deber también puede alcanzar a responsables no obligados al
RNBD y a encargados. Se debe verificar el supuesto y canal aplicables, sin
confundir ese término con una regla general de aviso a titulares. El análisis
de inscripción en el RNBD es independiente del reporte de incidentes. El
procedimiento debe identificar responsable, fechas relevantes, alcance,
medidas y seguimiento, sin exponer datos adicionales a los afectados. El
prestador designó un contacto para recibir manualmente reportes dirigidos a
Dusema, pero la recepción externa y los controles del buzón no se han comprobado;
la plataforma no confirma automáticamente su recepción ([SIC, reporte de
incidentes](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad)).

En los inicios de sesión de administración y del POS, la opción «Recordar usuario»
o «Recordar código operativo» inicia desmarcada. Si la persona la activa, el código
se guarda en `localStorage` del navegador de ese dispositivo y permanece allí
hasta que el usuario desactive la opción o borre los datos del navegador; el PIN
no se guarda. Esta función no es una cookie y no sincroniza el código con otros
dispositivos. El usuario puede desactivar la opción para retirar el código local.

Cuando se habilitan notificaciones push, el navegador solicita permiso y el
sistema puede tratar un token FCM y el estado del permiso para enviar avisos
operativos. El permiso del navegador no equivale a autorización publicitaria ni
a autorización general de tratamiento. El retiro o limpieza del token al cerrar
sesión es de mejor esfuerzo y no acredita eliminación inmediata en todos los
sistemas. No se instala un banner que afirme cookies inexistentes.

## 6. Conservación y cambios

Las categorías y plazos de conservación de este borrador retoman decisiones
operativas propuestas inicialmente en el borrador 0.6 y revisadas en la versión
0.8. Siguen sujetas a comprobar que el proceso pueda ejecutarlas. Este borrador
no fija una fecha de entrada en vigor; antes de publicarlo se debe aprobar el
contenido, validar los canales y confirmar que los plazos técnicos puedan
cumplirse. Publicar la política informativa no equivale a autorización personal
ni produce efecto retroactivo.

| Categoría | Período previsto y disposición |
|---|---|
| Datos operativos del negocio y accesos exclusivos | Durante el servicio. Tras terminación efectiva, se retira el acceso ordinario y se permite solicitar la entrega durante 30 días calendario. Los datos prescindibles se suprimirán o anonimizarán de sistemas activos dentro de 60 días calendario, luego de verificar la entrega, instrucciones, dependencias y ausencia de deber documentado de conservación. No hay hoy TTL/job certificado que cumpla este objetivo. |
| Solicitudes ordinarias de soporte | Hasta 12 meses desde el cierre. Se eliminan antes los adjuntos que dejen de ser necesarios. Un reclamo, incidente, obligación o controversia se conserva por separado, con fundamento, acceso restringido y revisión periódica. |
| Expedientes de privacidad | Hasta 12 meses desde el cierre como regla operativa. Si hay controversia, requerimiento u obligación aplicable, se conserva solo la evidencia mínima mientras subsista el fundamento, con revisión trimestral. |
| Contratos, aceptaciones y documentos comerciales | Durante la relación y por el plazo legal que corresponda a cada documento. Cuando califiquen como libros o papeles de comercio, el objetivo es conservarlos diez años desde el último asiento, documento o comprobante de esa categoría; esa regla no se extiende automáticamente a todos los datos del tenant, usuarios o logs. Los demás soportes requieren fundamento y plazo propios. |
| Paquete local de exportación | Cifrado y restringido hasta confirmar la entrega; eliminar la copia temporal dentro de siete días calendario después de confirmar. El flujo aún no automatiza ni certifica ese borrado. |
| Logs, cachés y respaldos de proveedores | Se observan ciclos concretos, no una promesa global: backups Firestore diarios de 35 días; soft delete de siete días en buckets examinados; Cloud Logging global `_Default` 30 días y `_Required` 400 días. No se inventariaron todas las copias ni se probó su expiración; los datos pueden persistir después de la supresión activa según el ciclo del recurso. |

Los períodos de 30 días, 60 días y 12 meses son objetivos operativos del
prestador, no términos que la Ley 1581 imponga de forma general a todo SaaS.
No se conservan datos más allá de su finalidad sin fundamento; tampoco se
eliminan registros sujetos a deber legal, instrucción válida, controversia o
retención documentada. Una restauración debe reaplicar las restricciones y
supresiones vigentes antes de devolver datos al uso ordinario. El objetivo de
60 días para sistemas activos no es garantía de purga integral: el ciclo
observado de backups puede dejar snapshots hasta 35 días adicionales después
de la supresión activa y hay otros destinos no inventariados. No se ha probado
la exportación integral ni la supresión real en producción.

Los cambios sustanciales se comunicarán antes de aplicarse y requerirán nueva
aceptación contractual o autorización personal cuando corresponda. La fecha
objetivo no activa ni modifica contratos existentes por sí sola.

La base normativa y los pendientes constan en el índice interno de revisión del
proyecto.

La SIC advierte que solo las fotografías que permitan identificar a una o varias
personas naturales son datos personales; el uso y la finalidad deben evaluarse
para cada imagen. Véase la [guía de la SIC sobre tratamiento de fotografías](https://sedeelectronica.sic.gov.co/noticias/sic-expide-guia-para-el-correcto-tratamiento-de-las-fotografias-como-datos-personales).
