# Procedimiento operativo de consultas de datos personales

**BORRADOR OPERATIVO — revisión 2026-11-29. No está activado para titulares.**

Las rutas y Functions de privacidad están disponibles en staging; producción
recibió únicamente el corte aislado de Firestore Rules. Una sesión autenticada
de Edge cargó en staging la ruta `/backoffice/privacidad` con contexto validado,
pero no presentó un caso ni probó una callable autorizada. En producción siguen
pendientes App Hosting, las Functions de consultas y reclamos y el recorrido
autenticado. Este procedimiento aún no constituye un servicio operativo ni un
canal de recepción verificado. El prestador designó a Sebastián Agudelo Muñoz,
administrador de Dusema, como contacto operativo principal de sus solicitudes.
No se designó suplente; esto se registra como riesgo de continuidad, no como
requisito legal autónomo identificado. Falta probar los canales y validar el
repositorio restringido antes de activar casos reales.

La obligación legal de atender una solicitud no desaparece por esos límites
técnicos. Mientras el flujo no esté activado, cada parte debe aplicar el medio
seguro que tenga efectivamente disponible y conservar evidencia; el proyecto
no ha acreditado un archivo o repositorio externo apto para este fin. No se debe
registrar identidad, mensajes o anexos en issues, commits o canales públicos.

## Alcance y clasificación

Una **consulta** solicita conocer la información personal vinculada al titular;
un **reclamo** solicita corrección, actualización, supresión o denuncia un
incumplimiento. Una solicitud puede contener ambas partes: registrar y tramitar
cada una con su plazo y evidencia. Una consulta no crea automáticamente la
leyenda de reclamo. Las solicitudes de consumo, suplantación, información
crediticia o incidentes deben clasificarse aparte cuando tengan otro régimen o
autoridad; no forzarles los plazos de esta guía. En especial, una oposición a
una cuenta por cobrar que alegue suplantación no se debe tratar como consulta
ordinaria ni dejar que la cola estándar continúe el cobro automáticamente. Abrir
un caso separado, preservar la fecha y comunicarlo de inmediato al negocio
acreedor por un canal restringido. Mientras se determina la aplicación legal,
pausar como precaución la gestión de la obligación disputada; no suspender otras
deudas no cuestionadas sin fundamento. No asumir que vender a crédito basta
para quedar comprendido por la Ley 2573 de 2026. El Concepto 2026159628-004 de
la SFC indica que, para sus artículos 7 y 8, es jurídicamente relevante que el
sujeto actúe como fuente de información respecto de la obligación. La SFC
señala que la expresión «establecimientos comerciales con esta competencia» no
tiene definición ni listado legal y remitió las preguntas generales a la SIC;
esa orientación no resuelve por sí sola a comercios no vigilados. El POS
revisado solo registra cartera interna y no integra operadores de información;
no se verificó la práctica externa del tenant. La cobertura de una deuda
concreta queda pendiente de clasificación factual y jurídica. La pausa
preventiva durante esa verificación no equivale a declarar que el artículo 8
necesariamente aplica.

Si el negocio resulta comprendido, debe suspender inmediatamente el cobro de la
obligación discutida cuando recibe el aviso de suplantación, comunicar que la
persona cuenta con veinte (20) días hábiles para denunciar y presentar los
soportes previstos, y tramitar oportunamente la solicitud o queja especial. El
artículo 5.4 establece diez (10) días hábiles para dar trámite a solicitudes o
quejas de personas suplantadas. Como control prudente, iniciar y documentar la
gestión sustantiva dentro de esos diez días y procurar responder en ese término.
Este plazo especial no se confunde con los veinte días de la persona ni con los
quince días, prorrogables por ocho, del artículo 16 de la Ley 1266 cuando se
active ese régimen. La Corte precisó que el parágrafo 3 del artículo 5, aunque
el texto publicado remite por yerro al numeral 3, se refiere al numeral 4 y
conserva el efecto de silencio de la Ley 2157. Son relojes relacionados, pero
no idénticos: la guía procura respuesta en diez días y exige conservar también
el plazo de Ley 1266 si el negocio actúa como fuente ante un operador. Para una
cartera interna sin ese flujo no se presume automáticamente la aplicación de
todo el régimen de información crediticia.

La persona puede pedir copia de la información y documentos utilizados para
aprobar el producto o servicio. Conforme a C-413/25, no se puede negar ni
condicionar esa entrega a presentar denuncia o cumplir los demás requisitos del
artículo 6. Se verifica identidad de manera proporcional para proteger la
información, sin convertir esa validación en una barrera indebida.

Dentro del mismo término de veinte días hábiles comunicado a la persona, el
negocio comprendido también debe formular la denuncia penal correspondiente,
según el condicionamiento de C-413/25. Si la persona no aporta denuncia y
soportes dentro del plazo, el artículo 8 permite al acreedor valorar la
reanudación; el POS no cambia el estado automáticamente. Si los aporta y el
negocio no cancela la obligación, la suspensión se mantiene hasta el
pronunciamiento judicial penal indicado por la Corte, incluido el archivo de la
indagación, o una decisión judicial civil que defina la obligación. El archivo
no es cosa juzgada ni extingue la acción penal. Si la verificación propia del
negocio encuentra elementos de suplantación, puede exonerar sin exigir denuncia
a la persona; no puede declarar que no existió suplantación.

Si la ley resulta aplicable, el negocio también debe revisar las obligaciones
del artículo 5 sobre verificación razonable de identidad e información al
contratar, reporte a DIAN para prevenir perjuicios tributarios, investigación
interna cuando corresponda y acciones por indicios de participación de personal.
Los deberes de reporte a operadores de información y de denuncia de discrepancias
del artículo 7 se evalúan cuando el negocio actúe como fuente y efectivamente
reporte información. Dusema facilita recepción, evidencia y traslado conforme a
una instrucción lícita; no es acreedor de la venta de Diana ni decide si hubo
suplantación. El alcance de la categoría de establecimientos no vigilados sigue
sin delimitación oficial general; aplicar esta guía es una postura preventiva,
no una declaración vinculante de cobertura.

La Ley 1266 cobra relevancia si datos de la obligación se suministran a un
operador de información; el POS revisado solo muestra cartera interna y no una
integración de reporte. La Ley 2300 de 2023 regula las gestiones de cobranza
frente a consumidores; en las ventas para reventa, la calidad de consumidor
puede ser discutible. Como estándar prudente, limitar la cobranza a canales
autorizados y horarios respetuosos y evitar contactos repetitivos o a terceros.

Los roles se determinan por tratamiento. Si Dusema opera datos de clientes o
proveedores por instrucciones de un negocio tenant, Dusema es encargado y el
negocio es responsable de esa operación. Dusema puede ser responsable
independiente respecto de datos que usa para sus propios fines. El prestador
designó a Sebastián Agudelo Muñoz como contacto operativo principal de Dusema
para solicitudes dirigidas al servicio. Cada negocio cliente debe designar su
propia persona o área para los tratamientos de los que es responsable (Decreto
1074 de 2015, art. 2.2.2.25.4.4). Un suplente de Dusema es una medida recomendada
de continuidad, no una condición legal autónoma; los canales funcionales y las
delegaciones de cada negocio aún deben documentarse.

Si Dusema recibe una solicitud relativa a datos de un tenant, conserva la fecha
original, identifica el titular y el tratamiento pertinente, avisa al negocio
responsable y presta asistencia. La remisión no reinicia el término. No revela
al negocio datos del solicitante sin verificar legitimación ni permite que el
administrador del tenant actúe automáticamente por todos sus clientes. Dusema
no decide por el negocio una entrega, rectificación o supresión sin instrucción
verificada, salvo un deber legal propio u orden competente. Esta coordinación
no elimina los deberes que la Ley 1581 también atribuye al encargado.

## Recepción y seguimiento

1. Registrar consecutivo único, fecha y hora de recepción en Colombia, canal,
   tipo de solicitud, tratamiento/tenant cuando proceda, parte que recibió,
   responsable de la atención y estado. Mantener el mensaje y los documentos
   necesarios en un repositorio con acceso restringido previamente verificado;
   en el registro operativo guardar una referencia, no copias innecesarias de
   documentos identificatorios. Si no existe un repositorio validado, no afirmar
   que el POS lo provee: derivar a un procedimiento seguro disponible y elevar
   el bloqueo operativo.
2. Verificar identidad y legitimación por un medio apropiado al riesgo; verificar
   además la representación cuando la persona actúe por otra. Si faltan datos,
   solicitar solo lo necesario y conservar constancia del requerimiento. No
   enviar información personal sin verificación ni usar PIN, contraseña o código
   de sesión como prueba de identidad.
3. Identificar fuentes pertinentes y el papel de Dusema. Si otra organización es
   responsable, documentar el traslado y la comunicación al solicitante cuando
   corresponda. No consultar datos de otros negocios ajenos a la solicitud.
4. Para la consulta aplicar el término máximo de diez días hábiles desde su
   recepción. Si no puede atenderse a tiempo, comunicar los motivos y la fecha
   de respuesta antes de vencer ese término; la respuesta no puede superar los
   cinco días hábiles adicionales previstos en la ley. Registrar vencimientos,
   calendario aplicado y constancia del aviso, si se utiliza la extensión.
5. Preparar una respuesta verificable con la información vinculada al titular,
   de forma que no se divulguen innecesariamente datos de otras personas. Enviar
   por un canal adecuado y conservar referencia, fecha y prueba de entrega o
   intento, sin incluir contraseñas, PIN ni enlaces públicos permanentes.
6. Cerrar solo después de registrar el resultado y la constancia de respuesta;
   conservar evidencia bajo la matriz aplicable y revisar excepciones legales.
   Si la solicitud contiene reclamos abiertos, seguirlos por separado hasta su
   cierre; no presentar el cierre de la consulta como cierre de los reclamos.

## Reclamos y conservación de evidencia

Si la solicitud es un reclamo, abrir además el expediente correspondiente y
aplicar el procedimiento legal propio de reclamos: el requerimiento de
subsanación de los reclamos incompletos, el plazo de respuesta, las prórrogas y
la anotación «reclamo en trámite» en el registro afectado cuando proceda. No
usar el término de consultas para responder un reclamo ni cerrar ambos por una
sola anotación. La fecha original y los avisos realizados deben quedar
acreditados.

Si quien recibe un reclamo no es competente, trasladarlo a quien corresponda en
un máximo de dos días hábiles e informar al solicitante. Si está incompleto,
requerir la subsanación dentro de los cinco días siguientes a la recepción; si
transcurren dos meses desde ese requerimiento sin recibir la información, dejar
constancia del desistimiento. Al recibirse completo, agregar al registro
afectado la leyenda «reclamo en trámite» y el motivo en un máximo de dos días
hábiles, y mantenerla hasta la decisión.

Como regla operativa versionada para los casos nuevos, contar los quince días
hábiles de respuesta desde el día siguiente a la recepción verificable del
reclamo completo. Si hubo subsanación, usar la fecha efectiva documentada en que
se recibió la información faltante, no la fecha posterior en que el operador
registró o verificó el caso. El plazo de cinco días para requerir subsanación
conserva como origen la recepción inicial; la anotación del reclamo completo
conserva su término propio de dos días. No recalcular vencimientos persistidos
de expedientes históricos. Esta convención refleja ADR-SAAS-110. La revisión
jurídica interna la considera razonable, pero la ley no define expresamente en
ese inciso el efecto de la subsanación y no se encontró una interpretación
vinculante que resuelva esa lectura. Registrar siempre las fechas inicial, de
subsanación y de vencimiento; el flujo real sigue sin habilitarse hasta probar
los canales y permisos.
Si no es posible responder dentro del término, comunicar antes de su vencimiento
las razones y la nueva fecha de respuesta, que no puede superar ocho días
hábiles adicionales.

ADR-SAAS-104 adoptó un calendario operativo versionado para los casos nuevos,
incluyendo sábado no festivo como día hábil en ciertos términos. Es una regla
interna para calcular y persistir vencimientos, no una interpretación judicial
o concepto de la SIC sobre cómo se aplica el plazo de subsanación a Dusema. Los
expedientes históricos conservan su calendario y vencimiento guardados. Ante
ambigüedad sobre un caso concreto, escalarlo y proteger el término más corto
razonablemente aplicable mientras se obtiene orientación jurídica.

Conservar evidencia mínima con acceso restringido por la finalidad y plazo
aprobados. No asumir que los períodos de borrador (12 meses, 30/60 días u otros)
están vigentes o configurados. La ventana de backup observada de Firestore es de
35 días; Storage tiene siete días de soft delete recuperable en los buckets
examinados; Cloud Logging observó 30 días en `_Default` y 400 en `_Required`.
Estos ciclos no prueban supresión ni sustituyen la decisión de conservación del
expediente. La supresión real no fue probada y la exportación real no está
certificada.

## Verificación pendiente para operación integrada

ADR-SAAS-103 define el registro de consultas verificadas con autorización
específica, plazo, asignación al operador y registro de respuesta. Las pruebas
en Emulator no acreditan interfaz ni operación en producción. El corte observado
en staging sigue en BORRADOR y requiere smoke autenticado para ensayar el
recorrido, facultad, aislamiento y restricciones antes de habilitarlo. La
recepción pendiente de verificación se registra
con el plazo original; el operador asignado puede reasignar a otro operador
autorizado. La recuperación de expedientes de operadores inactivos requiere las
facultades conjuntas de privacidad y gobierno, y conserva una constancia; este
flujo sigue pendiente de ensayo en staging.

Fuentes: [Ley 1581 de 2012, arts. 14, 15 y 18](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981),
[Decreto 1074 de 2015, art. 2.2.2.25.4.4](https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1074_2015_pr026.pdf),
y [ADR-SAAS-102](../../ADR-SAAS-102-tramite-reclamos-privacidad.md),
[ADR-SAAS-103](../../ADR-SAAS-103-consultas-privacidad.md) y
[ADR-SAAS-104](../../ADR-SAAS-104-tramite-reclamos-incompletos.md). Véanse
además [Ley 2573 de 2026, Diario Oficial 53.496](https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202573%20de%202026.pdf),
[Ley 1266 de 2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488),
[Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990)
y el [Boletín Jurídico 124 de la SFC](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
