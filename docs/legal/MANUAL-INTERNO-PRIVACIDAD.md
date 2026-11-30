# Manual interno de tratamiento de datos personales — Dusema POS

**BORRADOR INTERNO 0.1 — 2026-11-28. No adoptado, no vigente y no acredita cumplimiento.**

Este borrador reúne las reglas internas de Dusema para tratar datos personales
propios y los que procesa por instrucciones de los negocios que usan el POS.
La revisión jurídica interna de documentos y normas se registró en
[el informe de 2026-11-29](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md).
Antes de tratar este texto como procedimiento vigente, el prestador debe
adoptarlo y verificar los hechos, canales y capacidades operativas. La política
externa informa a los titulares; este documento organiza las prácticas internas
y no la reemplaza. El repositorio donde se versiona es
público: no agregar aquí expedientes, identificaciones, credenciales ni otra
información personal o confidencial.

## 1. Identificación, alcance y control

- **Servicio:** Dusema POS, prestado por la persona natural identificada en los
  términos en borrador.
- **Contacto operativo propuesto:** el prestador designó un contacto principal
  para solicitudes de privacidad. No hay suplente documentado; la continuidad
  es un riesgo pendiente.
- **Ámbito:** cuentas y contactos del servicio; datos que los negocios registran
  de sus clientes, vendedores y proveedores; solicitudes de privacidad;
  información de soporte, seguridad y facturación.
- **Regla de roles:** Dusema actúa como encargado cuando trata información de un
  negocio siguiendo sus instrucciones documentadas. Puede ser responsable
  independiente para las finalidades propias del servicio. Cada tratamiento se
  clasifica por su propósito y autoridad real; el producto no convierte por sí
  solo a Dusema en responsable de toda información del tenant.
- **Control de cambios:** cada modificación registra versión, fecha, causa,
  aprobador y procedimientos afectados. Una versión nueva no cambia
  retroactivamente los expedientes ni las aceptaciones anteriores.

## 2. Estado operativo conocido

Al 2026-11-28, el flujo legal de Backoffice y sus pruebas están en preparación;
staging contiene datos sintéticos y documentos marcados como borradores. La
interfaz legal y el recorrido operativo no están habilitados en producción. La
exportación con datos reales no está certificada y la supresión real no se ha
probado. Por tanto:

1. No registrar casos reales en staging ni en herramientas de desarrollo.
2. No enviar documentos de identidad, expedientes ni exportaciones por issues,
   commits, chats de desarrollo o enlaces públicos.
3. No afirmar que el correo publicado en los borradores, el POS o un repositorio
   concreto es un canal seguro hasta comprobar acceso, recepción, respuesta y
   conservación restringida.
4. Si llega una solicitud real antes de habilitar el flujo, preservar fecha,
   canal y contenido mínimo en un medio seguro efectivamente disponible; no
   prometer que el sistema la registró. Escalarla al contacto operativo y al
   negocio responsable cuando corresponda, sin reiniciar el plazo por traslado.
5. Detener una entrega o borrado si no se puede verificar la identidad,
   legitimación, autorización del negocio, alcance, retención legal o destino.

## 3. Reglas para el ciclo de tratamiento

### 3.1 Antes de recolectar o habilitar una finalidad

La persona que proponga un tratamiento debe documentar: finalidad específica,
categorías de datos y titulares, rol de Dusema y del negocio, fuente, fundamento
aplicable, información entregada al titular, acceso autorizado, sistemas y
proveedores, retención y método de salida. Debe limitar los campos a lo
necesario. Si la finalidad, fundamento o rol no están claros, no se amplía el
formulario ni se habilita un nuevo uso hasta resolverlo.

No se presume que datos sensibles o de menores sean necesarios para el POS. Si
un negocio propone tratarlos, debe detenerse esa incorporación hasta evaluar
necesidad, autorización y salvaguardas específicas.

### 3.2 Acceso, uso y divulgación

- Conceder acceso por función y tenant, con el mínimo privilegio necesario.
- Verificar que una consulta, corrección, exportación o entrega afecte solo al
  titular y al negocio pertinentes.
- Requerir una instrucción verificable del negocio antes de decidir sobre datos
  cuyo responsable sea ese negocio, salvo deber legal propio u orden competente.
- No copiar payloads personales a logs, reportes de CI, documentación pública ni
  evidencias de pruebas. Usar referencias opacas y datos sintéticos.
- Revisar accesos privilegiados y conservar las actuaciones en el expediente
  restringido definido para ese flujo.

### 3.3 Consultas y reclamos

Aplicar el [procedimiento operativo de consultas y privacidad](PROCEDIMIENTO-CONSULTAS-PRIVACIDAD.md)
y el expediente autorizado. Registrar fecha y hora de Colombia, canal, tipo,
identidad/legitimación verificada, tratamiento, tenant, responsable, eventos,
plazo, respuesta y constancia de envío. Solicitar solo los datos necesarios
para verificar identidad o representación; nunca usar PIN, contraseña o código
de sesión como prueba.

Como referencia legal, las consultas tienen un máximo de diez días hábiles y,
si no se atienden dentro de ese término, se informa antes del vencimiento el
motivo y la nueva fecha, que no puede superar cinco días hábiles adicionales.
Si quien recibe no es competente para resolver, trasladar el reclamo a quien
corresponda en máximo dos días hábiles e informar al solicitante. Si está
incompleto, pedir subsanación dentro del término legal de cinco días desde su
recepción; si no se aporta lo requerido dentro de dos meses desde el
requerimiento, registrar el desistimiento conforme a la ley. Recibido completo,
incluir la leyenda «reclamo en trámite» y su motivo en el registro afectado en
un máximo de dos días hábiles y mantenerla hasta decidirlo.

El artículo 15 fija quince días hábiles desde el día siguiente al recibo del
reclamo. Para los casos nuevos, ADR-SAAS-110 adopta como regla operativa contar
desde la recepción verificable del reclamo completo; la ley no define
expresamente en ese inciso el efecto de una subsanación. Esta es una
interpretación jurídica razonable, no una lectura vinculante de la SIC o de un
juez. Se conservan fechas y vencimientos históricos. Si no puede responderse en
el plazo, informar antes del vencimiento los motivos y la fecha de respuesta,
que no puede superar ocho días hábiles adicionales. La regla de calendario de
ADR-SAAS-104 es una convención operativa versionada, no una interpretación
oficial.

No cerrar un caso sin registrar decisión, fundamento, respuesta, fecha,
constancia de entrega o intento, anotación en el registro afectado cuando
corresponda y el destino de la evidencia. Una queja que corresponda a un
negocio se traslada con la fecha original y se coordina sin revelar datos del
solicitante antes de verificar legitimación.

### 3.3.1 Alegación de suplantación en una deuda del negocio

Una disputa de deuda con alegación de suplantación no se tramita solo como
reclamo ordinario de datos ni se deja seguir por el proceso normal de cobranza.
Abrir un caso separado, conservar la fecha y soportes mínimos, y notificar sin
demora al negocio acreedor. Como precaución, detener recordatorios y cobros de la
obligación discutida mientras se confirma el alcance; no afectar cuentas distintas.

La Ley 2573 de 2026 está vigente desde noviembre de 2026. La lectura más sólida
del artículo 13, con la definición de promulgación del artículo 52 de la Ley 4
de 1913, cuenta seis meses desde su publicación oficial el 20 de mayo y arroja
el 20 de noviembre. La CRC informa el 19 de noviembre; registrar esa discrepancia
como interpretación razonable, no como certeza incontrovertible. No asumir
cobertura de la Ley 2573 solo porque el negocio vende a crédito. El Concepto
2026159628-004, publicado por la SFC en su Boletín Jurídico 124, señala que,
para las medidas de sus artículos 7 y 8, el elemento jurídicamente relevante es
si el sujeto actúa como fuente de información respecto de la obligación
cuestionada. La SFC indica que la ley no define la expresión «demás
establecimientos comerciales con esta competencia» y trasladó a la SIC las
preguntas generales sobre ese alcance. Esa orientación no resuelve por sí sola
el caso de un comercio no vigilado.

El POS revisado registra cartera internamente y no integra un operador de
información. No hay evidencia en el expediente de que Diana reporte datos de
esas ventas a una central; tampoco se verificó su práctica externa. Por tanto,
la cobertura legal de su deuda queda indeterminada, no afirmada. Si la
evaluación del actor y los hechos de la operación determina que está
comprendida, el negocio debe seguir el procedimiento aplicable. La calidad de
fuente es un factor relevante para los artículos 7 y 8 conforme a la orientación
de la SFC, pero no se formula aquí como condición universal ya resuelta para
todo el artículo 5. Mientras se aclara una
alegación concreta, pausar por precaución el cobro de esa obligación disputada
es una medida preventiva, no una conclusión de que la Ley 2573 necesariamente
cubra a Diana.

Si resulta aplicable, el negocio debe suspender de inmediato el cobro y comunicar
el término de veinte días hábiles para aportar denuncia y soportes. La
Sentencia C-413/25 condicionó el artículo 8: dentro del mismo término el propio
negocio comprendido debe presentar la denuncia penal correspondiente. Si la
persona no presenta denuncia y soportes, el artículo 8 permite al acreedor
valorar reanudar; el POS no lo hace automáticamente al vencer el plazo. Si la
persona los presenta y el negocio no cancela la obligación, la suspensión
continúa hasta pronunciamiento judicial, incluido el archivo de la indagación,
o decisión judicial civil que defina la obligación. El artículo 10 permite
exonerar cuando la verificación del negocio encuentra elementos de suplantación;
el negocio no decide que no hubo suplantación. Dusema es proveedor
tecnológico/encargado en la cartera del tenant; no es acreedor, no declara la
deuda válida y no decide si hubo delito.

Si el negocio resulta comprendido, el artículo 5.4 de la Ley 2573 exige dar
trámite a las solicitudes o quejas de personas suplantadas en diez días hábiles.
El negocio responsable debe abrir el caso y documentar la gestión sustantiva
antes de ese vencimiento, procurando responder en el mismo término. La Corte
precisó que el parágrafo 3 del artículo 5 remite al numeral 4, aunque el texto
publicado conserva el yerro «numeral 3»; la elusión de respuesta tiene los
efectos de silencio previstos por la Ley 2157. Dusema conservará la fecha
original, avisará sin demora por canal restringido y cooperará sobre la
información que trata. Si Dusema es directamente el proveedor del producto o
servicio presuntamente adquirido por suplantación, evaluará y atenderá sus
propios deberes; no presume exclusión por ser proveedor SaaS. Esto es distinto
de los veinte días hábiles comunicados a la persona para denunciar y entregar
soportes y de los quince días hábiles, prorrogables por ocho, de las
reclamaciones de información crediticia cuando se active Ley 1266.

La persona puede solicitar copia de la información y documentos usados para
aprobar el producto/servicio sin presentar denuncia penal; C-413/25 eliminó esa
condición. Verificar identidad de forma proporcionada, sin convertirla en una
barrera. Si el sujeto está comprendido, verificar además los deberes de
identificación al adquirir, reporte a DIAN para evitar perjuicios tributarios,
investigación interna y acciones por indicios de participación de personal;
cuando se actúe como fuente, cumplir los deberes de reporte/cotejo y denuncia
por discrepancias que ordena la ley; la fuente tiene diez días para cotejar y
pedir la modificación, y el operador dispone de diez días desde el aviso de la
fuente para materializarla. No afirmar que el POS automatiza estos deberes: el
proceso actual es manual y requiere una persona asignada.

El artículo 7 de la Ley 2573 modifica el trámite de hábeas data de la Ley 1266
cuando actúa una fuente de información. El POS revisado registra cartera
internamente y no integra un operador de información; no habilitar reportes o
consultas externas sin nuevo análisis jurídico, base jurídica, instrucción y
controles. La Ley 2300 aplica a gestiones de cobranza frente a consumidores;
ante relaciones B2B de reventa la calidad del deudor puede ser distinta, por lo
que se aplicará un estándar prudente de canales autorizados, horarios y no
hostigamiento.

### 3.4 Incidentes de seguridad

Ante sospecha de acceso, alteración, pérdida, divulgación o indisponibilidad que
pueda afectar datos personales:

1. Preservar la evidencia técnica disponible y limitar nuevos accesos o cambios
   que puedan agravar el evento; no borrar evidencia.
2. Registrar cuándo se detectó, quién la reportó, sistemas/tenants potenciales,
   datos posiblemente afectados y acciones tomadas, minimizando datos en el
   registro.
3. Determinar si Dusema es responsable, encargado o ambos para cada tratamiento.
   Cuando actúe como encargado, informar al negocio responsable y asistirlo de
   acuerdo con el contrato y los hechos verificados.
4. Evaluar obligaciones de comunicación a titulares y autoridades, destinatario,
   contenido y plazo aplicables. Para violaciones de códigos de seguridad,
   pérdida, robo o acceso no autorizado a datos personales, comprobar si aplica
   el reporte ante la SIC del Título V de su Circular Única: la guía oficial
   fija quince (15) días hábiles desde que se detecta y llega a conocimiento de
   la persona o área que atiende incidentes, también para responsables no
   obligados al RNBD y encargados. Verificar el alcance del evento y el canal
   vigente; no confundir este reporte con una regla general de aviso a titulares.
   No inferir que un evento es reportable o no reportable sin documentar esa
   evaluación.
5. Documentar decisión, fundamento, comunicaciones, seguimiento y cierre.

El simulacro documentado es de mesa; no certifica detección, notificación ni
respuesta real en producción.

### 3.5 Proveedores y transferencias

Antes de habilitar un proveedor que procese datos personales, registrar servicio,
propósito, categorías, región/configuración relevante, subencargados conocidos,
instrumento contractual aplicable, instrucciones, seguridad, retención/salida y
responsable de verificarlo. No extender automáticamente un acuerdo a productos
distintos del que cubre. Si esos datos no están acreditados, registrar la
incertidumbre y no describir al proveedor como aprobado para ese tratamiento.

El [inventario de proveedores y evidencia](PROVEEDORES-EVIDENCIA-2026-11.md)
contiene hallazgos de solo lectura. No es un registro contractual completo ni
demuestra qué versión aceptó cada cuenta.

### 3.6 Conservación, exportación y supresión

Seguir la [operación y conservación](OPERACION-Y-CONSERVACION.md) y el
[procedimiento de salida](IMPLEMENTACION-SALIDA.md), pero distinguir propuesta,
configuración observada y comportamiento probado. Para toda salida:

- verificar identidad, autoridad, tenant, alcance y canal de entrega;
- generar la exportación con alcance declarado, integridad y cifrado;
- comprobar legibilidad, relaciones y archivos dentro del alcance;
- registrar entrega y acuse sin exponer el contenido en la evidencia;
- identificar obligaciones, retenciones, litigios, ledger o identidades
  compartidas que impidan borrar;
- dejar constancia de lo eliminado, anonimizado, retenido y de lo que pueda
  persistir en respaldos o ciclos del proveedor.

El preflight, las pruebas con fixtures y los despliegues de staging no equivalen
a exportación integral o supresión real. No ejecutar esas acciones en
producción hasta que sus gates, autorizaciones y mecanismos sean verificables.

## 4. Registros, confidencialidad y revisión

El expediente de privacidad conserva referencias y actuaciones necesarias, no
copias de identidad innecesarias. El acceso debe restringirse a operadores
autorizados y quedar registrado. La retención se define por categoría,
finalidad, obligación y holds; no usar una fecha genérica para todo el tenant.
La matriz y configuración real de sistemas y respaldos deben reconciliarse antes
de prometer un plazo de eliminación.

Quien acceda a datos debe mantener confidencialidad y reportar usos fuera de su
función. El responsable revisa este manual y sus procedimientos cuando cambien
finalidades, proveedores, infraestructura, ley, plazos, autoridad o hallazgos de
incidente; también registra una revisión periódica y los elementos correctivos.

## 5. Pendientes para adopción y operación

Este borrador no queda adoptado hasta cerrar y dejar evidencia de:

- adopción expresa del manual y asignación de responsables de continuidad;
- contacto y canal de recepción/respuesta externos verificados, con medio
  restringido para expedientes y cobertura de continuidad;
- implementación y pruebas sintéticas de la facultad/callables/UI dedicada
  aceptada en ADR-SAAS-109; el contacto real y el proveedor siguen sin estar
  autorizados ni verificados;
- contratos/instrumentos y subencargados confirmados para cada producto usado;
- conciliación de retenciones, regiones, respaldos, logs y Storage; resolución
  del riesgo de ACL/identidad reportado en ADR-SAAS-111 sin cambios hasta contar
  con decisión y preflight aprobados;
- pruebas autenticadas completas en staging de consultas/reclamos, aislamiento,
  exportación y supresión dentro del alcance que pueda probarse sin datos reales;
- autorización específica y procedimiento controlado antes de cualquier
  exportación real; ninguna supresión real se autoriza mediante este manual;
- aprobación expresa del prestador y asignación de responsable/suplente.

Hasta entonces, mantener `BORRADOR / PREPARACIÓN`, no exigir aceptación a
clientes ni declarar el servicio legalmente certificado.

## Fuentes y documentos relacionados

- [Ley 1581 de 2012, artículos 14, 15, 17 y 18 — Gestor Normativo de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- [SIC: diferencia entre política de tratamiento y manuales internos](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/diferencia-entre-politica-de-tratamiento-de-datos-y-manuales-internos-de-tratamiento-de-datos).
- [Política para titulares](politica-tratamiento.md), [aviso](aviso-autorizacion.md), [términos](terminos-servicio.md) y [anexo por negocio](anexo-tratamiento.md), todos borradores.
- [Consultas y reclamos](PROCEDIMIENTO-CONSULTAS-PRIVACIDAD.md), [conservación](OPERACION-Y-CONSERVACION.md), [salida](IMPLEMENTACION-SALIDA.md) e [inventario de proveedores](PROVEEDORES-EVIDENCIA-2026-11.md).
- [ADR-SAAS-104](../../ADR-SAAS-104-tramite-reclamos-incompletos.md), [ADR-SAAS-110](../../ADR-SAAS-110-plazo-reclamo-completo.md), [ADR-SAAS-109](../../ADR-SAAS-109-facultad-contacto-exportacion.md) y [ADR-SAAS-111](../../ADR-SAAS-111-acceso-acls-storage.md).
- [Ley 2573 de 2026](https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202573%20de%202026.pdf), [Sentencia C-413/25](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm), [radicado CRC 2026539543](https://www.crcom.gov.co/sites/default/files/webcrc/documents/2026-11/Radicado-2026539543-Comentarios-Proyecto-Ley-407-26.pdf), [Boletín Jurídico 124 de la SFC](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/) y [Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
