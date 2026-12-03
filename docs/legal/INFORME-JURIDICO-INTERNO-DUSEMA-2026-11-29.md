# Informe jurídico interno — Dusema POS

**Fecha de corte:** 29 de noviembre de 2026  
**Ámbito:** preparación de G-SAAS-02 → M2 → E2.2, PR #706.  
**Naturaleza:** revisión interna fundamentada en fuentes oficiales y en evidencia del repositorio. No es concepto vinculante de autoridad, dictamen de abogado ni certificación de cumplimiento.

> **Actualización de vigencia documental:** la revisión jurídica sustantiva de
> v0.14 continúa como base. El estado posterior del PR #706, el smoke autenticado
> 4/4 de la v0.14 en staging y el borrador vigente v0.16 están en el
> [cierre jurídico-operativo](CIERRE-JURIDICO-OPERATIVO-2026-11-29.md). Las
> referencias operativas anteriores de este informe son históricas y no
> sustituyen ese cierre.

## 1. Conclusión ejecutiva

La revisión documental 0.14 corrige la conclusión anterior sobre la Ley 2573:
no hay sustento suficiente para calificar a Diana como cubierta ni excluida solo
por vender a crédito o por no tener una integración visible con operadores de
información. Se identifican los argumentos de ambas lecturas y se adopta una
precaución operativa provisional, claramente separada de una obligación legal
confirmada. También se revalidaron los instrumentos públicos de Vercel y
Firebase/Google y se ajustó la explicación de riesgos por proveedor.

La evidencia revisada no permite concluir que Dusema o Diana cumplan
integralmente todas las obligaciones ni que los documentos puedan entrar en
vigor.

**Recomendación:** conservar el bundle en `PREPARACION` y los cuatro documentos
como `BORRADOR`. No activar aceptación real ni desplegar a producción todavía.
El contenido puede avanzar como borrador jurídico interno; los gates que siguen
abiertos son hechos, acuerdos y capacidad operativa comprobable, no una exigencia
automática de contratar abogado externo.

## 2. Modelo concreto examinado

Dusema POS se ofrece como software SaaS multiempresa provisionado por backoffice.
El negocio cliente opera catálogo, compradores, ventas, inventario, compras,
proveedores, cartera y abonos. El sistema conserva autenticación, membresías,
contratos y datos de soporte propios del prestador. Para la operación de Diana,
el negocio vende bebidas a tiendas, concede plazos comerciales y registra pagos
parciales; el código atribuye la venta y el saldo al negocio. No se encontró en
el código revisado una decisión de crédito tomada por Dusema ni un reporte a
centrales de riesgo.

La separación contractual de responsable y encargado es por finalidad y
operación, no global: el negocio decide por qué trata los datos de sus
compradores y usuarios; Dusema decide sus finalidades propias de contratación,
cuentas, seguridad, soporte y facturación. Al alojar datos del negocio siguiendo
sus instrucciones, Dusema puede actuar como encargado y mantiene deberes legales
propios. La etiqueta del contrato no desplaza las responsabilidades que la ley
atribuye a cada rol.

El RUT compartido por el prestador coincide visualmente con los campos de
identidad usados en los borradores. No se hizo validación independiente ante
DIAN. La evidencia suministrada identifica a Sebastián Agudelo Muñoz como
persona natural; no acredita una sociedad distinta ni una marca registrada.

## 3. Marco normativo y evaluación de pertinencia

| Fuente | Aplicación al producto | Certeza |
|---|---|---|
| Constitución, arts. 15, 20 y 78 | Intimidad/hábeas data, información y protección del consumidor; marco para interpretar los regímenes legales. | Conclusión jurídica fundamentada. |
| Ley 1581 de 2012 y Decreto 1074 de 2015 | Aplican al tratamiento de datos de personas naturales en Colombia: roles, autorización cuando proceda, aviso/política, derechos, seguridad, deberes de responsable/encargado y contratos de transmisión. | Conclusión jurídica fundamentada; el rol concreto depende de cada flujo. |
| Decreto 1377 de 2013, compilado en Decreto 1074 | Reglamenta autorizaciones, avisos, ejercicio de derechos y transmisiones internacionales por cuenta del responsable; exige delimitar el encargo por contrato. | Conclusión jurídica fundamentada. |
| Ley 1266 de 2008 y Ley 2157 de 2021 | Cobran relevancia si datos de cumplimiento/incumplimiento se reportan a operadores de información o se consultan allí. Registrar cartera dentro del POS no convierte por sí solo a Dusema en fuente u operador. | Conclusión jurídica fundamentada para el código examinado; reevaluar antes de una integración externa. |
| Ley 2573 de 2026 | Regula supuestos de suplantación y cobro ligados a la adquisición de bienes/servicios; posible aplicación a comercio que vende a crédito. | Aplicabilidad a Diana no determinada. La SFC señala que para los arts. 7 y 8 es relevante la calidad de fuente respecto de la obligación; el alcance de otros comercios sigue remitido a la SIC. No se verificó si Diana reporta esa cartera. C-413/25 condiciona los arts. 8 y 9. |
| Ley 2300 de 2023 | Límites de cobranza cuando la gestión se dirige a consumidores dentro de su ámbito. En compras B2B para reventa la calidad de consumidor depende del destino y hechos concretos. | Conclusión condicionada al tipo de comprador y operación. |
| Ley 527 de 1999 y Código General del Proceso, Ley 1564 de 2012, arts. 243–247 | Mensajes de datos pueden tener valor probatorio; integridad, autenticidad, identificación, conservación y contexto importan. Una casilla no es automáticamente firma digital ni resuelve toda controversia de representación. | Conclusión jurídica fundamentada. |
| Ley 1480 de 2011, Ley 2439 de 2024 y C-192 de 2026 | Aplican si existe relación de consumo. La condición depende de si el cliente es destinatario final, no solo de su forma jurídica. C-192 unifica en 15 días calendario el máximo de devolución por retracto para las modalidades del art. 47. | Conclusión fundamentada para el alcance de C-192; aplicación de consumo caso por caso. |
| Ley 962 de 2005, art. 28 y Código de Comercio, art. 60 | Diez años para libros y papeles de comerciantes y otros sujetos legalmente obligados, no para todo dato, usuario o registro de un tenant por defecto. | Conclusión jurídica fundamentada, limitada a documentos que califican. |
| Decreto 90 de 2018 | RNBD: aplica a sociedades y entidades sin ánimo de lucro con activos totales superiores a 100.000 UVT y personas jurídicas públicas. El RUT aportado identifica al prestador como persona natural, categoría no incluida en el ámbito registral del decreto; si otra persona jurídica es el verdadero responsable, se evalúa esa entidad y sus activos. La excepción no elimina demás deberes de privacidad. | Conclusión jurídica fundamentada sobre el supuesto documentado por el RUT; solo debe reabrirse si una persona jurídica distinta presta el servicio o decide el tratamiento. |
| Título V de la Circular Única de la SIC | Reporte de incidentes que encajen en su definición dentro de 15 días hábiles desde detección y conocimiento por el área/persona responsable; alcanza también a responsables no obligados al RNBD y encargados según la instrucción SIC. | Instrucción administrativa vigente consultada; verificar supuesto y canal en cada incidente. |

## 4. Ley 2573 de 2026 y Diana

La Ley 2573 está fechada el 19 de mayo y aparece en el Diario Oficial 53.496,
publicado el 20 de mayo de 2026. El artículo 52 de la Ley 4 de 1913 define la
promulgación como la inserción en el periódico oficial y la consuma en la fecha
del número publicado. Por eso, la lectura más sólida del artículo 13 sitúa la
vigencia general seis meses después de la publicación, el 20 de noviembre de
2026, excepto los parágrafos 1 y 2 del artículo 5, vigentes desde la
promulgación. La CRC, en su radicado 2026539543 del 20 de noviembre, indica el
19 de noviembre; ese dato oficial informativo no explica la diferencia y
contradice la fecha que resulta de aplicar la definición legal de promulgación.
Clasificación: INTERPRETACIÓN JURÍDICA RAZONABLE; al corte del 29 de noviembre
la ley general ya habría entrado en vigor bajo cualquiera de las dos fechas.

La ley incluye operadores de telecomunicaciones, entidades financieras o
crediticias y demás establecimientos comerciales con competencia para ofrecer
bienes o servicios mediante adquisición a crédito. El texto no define ni
delimita de forma general el último supuesto para comercios no vigilados. Hay
argumentos a favor de incluir a un vendedor que concede plazo: la formulación
literal y la finalidad de suspender cobros de bienes/servicios adquiridos por
suplantación no exigen expresamente, para todo el capítulo, que el comercio
reporte a una central. En sentido delimitador, el artículo 7 modifica la Ley
1266 y la definición de fuente exige suministrar datos a un operador; además,
el Concepto 2026159628-004 de la SFC identifica la condición de fuente como
elemento relevante para los artículos 7 y 8 en el contexto consultado y remite
las preguntas de alcance general a la SIC. El concepto no fija por sí solo una
regla general para el comercio ordinario.

La venta de Diana a tiendas para reventa puede no ser una relación de consumo
bajo la Ley 1480; ello tampoco resuelve el ámbito subjetivo de la Ley 2573. La
operación descrita sí incluye concesión de plazo, pero no se verificó si Diana
consulta o suministra datos de obligaciones a operadores u otros terceros. El
POS revisado registra cartera internamente y no integra un operador. **Resultado:
INCERTIDUMBRE NORMATIVA e INFORMACIÓN FACTUAL PENDIENTE.** No es defendible
afirmar cobertura confirmada ni exclusión categórica. Como precaución, se
recomienda que ante una alegación concreta el negocio preserve la recepción y
los soportes, detenga provisionalmente solo la cobranza de la deuda discutida
mientras clasifica el caso y evite un reinicio automático. Esta medida es un
control prudencial interno, no una obligación legal de Ley 2573 ya establecida
para Diana. Los deberes especiales se presentarán como exigibles solo si el
análisis del caso confirma que la operación está comprendida.

La Sentencia C-413/25 es el control constitucional previo de la ley y sus
condicionamientos deben leerse junto al texto sancionado. Para el artículo 8,
la Corte dispuso que, dentro del mismo término de veinte días hábiles, el
operador, entidad crediticia o establecimiento comercial comprendido también
presente la denuncia penal correspondiente. El parágrafo 1 del artículo 8
permite al acreedor valorar la reanudación si la persona no presenta denuncia y
soportes dentro del plazo; esto no equivale a una transición automática de
estado en el POS.

La Corte condicionó el artículo 9: cuando hay denuncia y soportes, la suspensión
se mantiene hasta pronunciamiento judicial, incluido el archivo de la
indagación, o, en su defecto, una decisión judicial civil que defina la
existencia de la obligación. El archivo es culminación formal de indagación
preliminar, no cosa juzgada ni extinción de la acción penal. El artículo 10
permite al negocio exonerar si su verificación encuentra elementos de
suplantación; le prohíbe concluir que no hubo suplantación. Por tanto, la
sentencia armoniza rutas que el informe anterior presentaba como tensión
irresuelta.

Recomendación operativa para Diana: recibir y preservar la fecha y los soportes
de cualquier alegación; clasificar si el negocio y la operación concreta están
comprendidos; y, mientras se realiza esa clasificación, considerar como
precaución la pausa temporal de la cobranza de la obligación disputada. Si se
confirma cobertura, aplicar los plazos, avisos, suspensión, entrega documental,
reporte e investigación que correspondan, con revisión humana de las salidas.
No reanudar automáticamente al día veinte ni pausar obligaciones no discutidas.
La calidad de fuente es un factor jurídicamente relevante para los artículos 7
y 8 según la SFC, pero su criterio no permite afirmar que la ausencia de reporte
externo excluya por sí sola a todo comercio de los restantes deberes de la ley.

Además, si el sujeto está comprendido, el artículo 5.4 requiere tramitar las
solicitudes o quejas de personas suplantadas dentro de diez días hábiles. El
artículo 5.7 obliga a entregar, a petición de la persona, copia de la información
y documentos usados para aprobar el producto/servicio; C-413/25 eliminó las
condiciones de exigir denuncia o los otros requisitos del artículo 6 para ese
acceso. El artículo 5.8 prevé el reporte a DIAN que corresponda para prevenir
perjuicios tributarios, el numeral 5.9 ordena a la fuente denunciar posible
estafa cuando encuentre discrepancias documentales y el 5.10 exige investigar
la eventual participación de funcionarios y actuar si hay indicios o pruebas.
Estos deberes no deben asignarse a Dusema por el solo hecho de alojar cartera;
sí deben revisarse si Dusema es directamente sujeto respecto de una adquisición
de su propio servicio o actúa en una función legalmente comprendida.

El artículo 5.4 habla de dar trámite dentro de diez días hábiles. La Corte
precisó que el parágrafo 3 del mismo artículo, aunque el texto publicado remite
por error al «numeral 3», se refiere al numeral 4; la elusión de respuesta
tiene efectos de silencio conforme a la Ley 2157. Si el negocio también es
fuente ante un operador de información, el artículo 7 de la Ley 2573 modifica
la Ley 1266: fija diez días para cotejar los documentos y solicitar la
modificación del dato, y el operador debe materializarla dentro de diez días
desde que la fuente lo informa. Para las peticiones/reclamos del artículo
16.II.8 de la Ley 1266 continúa el plazo de quince días hábiles, prorrogable por
ocho, con silencio positivo. Son deberes y relojes relacionados, pero no
idénticos. La guía recomienda iniciar y documentar la gestión sustantiva dentro
de diez días y procurar responder dentro de ese plazo; si concurren los
supuestos de Ley 1266, mantener también sus plazos y efectos. Esta es una
cautela operativa, no una conclusión de que todos los comercios deban aplicar
la totalidad del régimen de fuente de información.

El parágrafo 1 del artículo 5 ordenó a SIC y SFC, coordinadas con MinTIC y cada
cual dentro de sus competencias, reglamentar protocolos dentro de seis meses
desde la expedición. La Ley está fechada el 19 de mayo y publicada el 20; al
corte del 29 de noviembre el plazo aparece transcurrido bajo cualquiera de
esas referencias.
En la búsqueda oficial se localizó la Carta Circular 77 de la SFC (18-11-2026),
que informa un protocolo dirigido a entidades vigiladas por esa Superintendencia;
la propia SFC describe sus cartas circulares como comunicaciones informativas.
No se localizó una publicación conjunta SIC/SFC/MinTIC de alcance general. Esto
no demuestra que no exista otra publicación ni permite declarar incumplimiento
de las autoridades. Tampoco suspende las obligaciones directamente vigentes del
artículo 5 para sujetos comprendidos. Antes de un caso real debe revalidarse el
canal oficial y el instrumento vigente aplicable al actor.

## 5. Responsabilidades por actividad

| Actividad | Dusema | Negocio cliente |
|---|---|---|
| Cuenta SaaS, representantes, suscripción, soporte y seguridad propia | Responsable para los fines que determine, con deberes de información, seguridad y atención. | Titular de los datos que entregue para contratar; debe mantener datos de contacto y representantes correctos. |
| Registro de compradores, ventas, cartera y pagos del tenant | Encargado cuando procesa por instrucciones; también conserva deberes legales propios de encargado. | Responsable de definir finalidades, base jurídica, aviso/autorización, exactitud, consultas y decisiones comerciales. |
| Concesión y cobranza del crédito de tienda | Herramienta de registro; no decide el crédito ni es acreedor según el código examinado. | Vendedor y acreedor; define plazo, soportes y cobranza. La cobertura de Ley 2573 se clasifica por hechos y alcance legal, sin presumirla ni descartarla solo por la venta a crédito. |
| Reporte/consulta a centrales | No se encontró integración revisada; no habilitar por analogía. | Si decide reportar, debe hacer un análisis legal y operativo propio y acordar con Dusema una ampliación de alcance. |
| Incidente de datos | Contener, investigar y cumplir reportes/comunicaciones propios; avisar al negocio cuando se afecten datos tratados por su cuenta. | Cooperar, evaluar avisos debidos por su base, instrucciones y afectación a titulares. |
| Salida del servicio | Verificar autoridad, entregar lo cubierto y ejecutar solo supresión validada, con excepciones y copias documentadas. | Designar destinatario y dar instrucciones lícitas de entrega, conservación y supresión. |

## 6. Auditoría de los cuatro documentos

| Documento | Revisión y corrección v0.14 | Límite actual |
|---|---|---|
| Términos del servicio | Identifica al prestador según RUT aportado; distingue suscripción y condiciones particulares; preserva derechos irrenunciables; aborda retracto/reembolso; delimita crédito, roles del POS y tratamiento prudente de alegaciones sin presumir cobertura universal de Ley 2573. | No vigente; contacto, canal, oferta, suspensión, SLA y flujo real del prestador necesitan verificación y detalle contractual por cliente. |
| Política de tratamiento | Separa datos propios de Dusema y datos tratados por instrucciones del tenant; informa derechos, plazos, proveedores condicionales, retención por categorías y límites reales; incorpora cómputo ADR-SAAS-110, el alcance condicionado de Ley 2573 y reporte SIC de incidentes cuando aplique. | No se probaron todos los canales/proveedores, expiración física, exportación real ni supresión; tratamiento de formularios y datos por tenant requiere completar ficha y avisos. |
| Aviso y autorización | Separa contrato empresarial de autorización personal; no autoriza en bloque publicidad/terceros; aclara titular, finalidades y manifestación afirmativa; advierte que representante del tenant no consiente por todos sus clientes y que el acceso a documentos no se condiciona a denuncia penal. | No existe en el POS el flujo final por titular/finalidad; los enlaces y canales deben publicarse y probarse antes de solicitar manifestaciones. |
| Anexo de tratamiento | Define el encargo por finalidad, instrucciones, seguridad, asistencia, incidentes, proveedores, salida y supresión; distingue cartera interna de reporte externo y deja sin prejuzgar cobertura de comercios no vigilados. | Sigue plantilla incompleta; no acredita acuerdo de transmisión con Diana ni subencargados, destinos, seguridad pactada o instrucciones particulares aceptadas. |

No se identificó una cláusula que deba conservarse a pesar de contradecir una
norma imperativa. Se corrigió la limitación principal observada en retracto y se
evitaron promesas absolutas de borrado, disponibilidad, servicio fiscal o
responsabilidad cero. Esta conclusión es una revisión interna del texto actual,
no una garantía sobre cómo se comercializará o ejecutará cada cláusula.

## 7. Aceptación electrónica y pruebas

El código de #706 exige sesión actual, rol admin y membresía activa del tenant,
facultad declarada, versión/hash exactos, snapshot contractual y escritura
transaccional idempotente. La autorización personal se mantiene separada de la
aceptación contractual. Estas salvaguardas fortalecen evidencia; no convierten
la casilla, por sí sola, en firma digital ni convalidan una representación
inexistente. La evidencia se valora atendiendo a autenticidad, integridad,
identificación, fiabilidad del método y contexto contractual.

La inspección del código confirma que la interfaz está en
`/admin/documentos-legales`; no se encontró un guard que aplique esa aceptación
a todas las operaciones del negocio. El bundle en `PREPARACION` evita pedir una
aceptación de borradores, pero todavía no satisface el enforcement previsto por
ADR-SAAS-099 para altas nuevas. Antes de marcar el bundle `EXIGIBLE`, se debe
inventariar y proteger el acceso de negocio en rutas, comandos, lecturas y Rules;
demostrar que un alta nueva no opera antes de aceptar; y definir transición
comunicada para clientes existentes sin bloqueo silencioso ni aceptación por
terceros.

ADR-SAAS-113 sobre enforcement de aceptación legal permanece en estado
`Propuesto`. Este informe no lo acepta ni habilita una nueva autoridad o guard
global; esa frontera debe superar su gate de arquitectura antes de implementar.

Bundle candidato: v0.14, `PREPARACION`; documentos `BORRADOR`. No se debe
habilitar aceptación real hasta aprobar versión, ficha contractual por tenant
y publicación exacta. La evidencia mutable de la rama, base, revisiones y CI
del PR #706 se mantiene en
[`evidence/ESTADO-PR706-2026-11-29.md`](evidence/ESTADO-PR706-2026-11-29.md);
un check verde solo demuestra los controles técnicos que ejecuta, no vigencia
jurídica, representación real ni publicación efectiva. El SHA
`c52e1b18f9db944b59e40239bf12a802cce34c25` se desplegó después en staging y
las cuatro rutas públicas respondieron 200 con v0.13 en borrador; el smoke
autenticado de ese SHA no se pudo realizar en esta sesión. Ese rollout no cubre
v0.14. El CI del SHA `7fdc2142964ebb0596e3f5ec0f2126f89e76462e` terminó
`SUCCESS` en el run `46255940453`; cualquier actualización posterior requiere
su propia CI. La evidencia de
rollout está en
[`evidence/ROLLOUT-STAGING-LEGAL-PR706-C52E1B1-2026-11-29.md`](evidence/ROLLOUT-STAGING-LEGAL-PR706-C52E1B1-2026-11-29.md).

## 8. Proveedores, circulación y RNBD

La evidencia técnica distingue Firebase/GCP, Vercel, correo, y conectores
condicionales heredados. El propietario declaró que aceptó los términos de
Google en línea y que no existe contrato separado. No se inspeccionó en consola
la cuenta, versión o constancia exacta de aceptación, ni se determinó la
ubicación de todos los servicios. Los productos Firebase no comparten
necesariamente un único instrumento: Firestore, Functions, Storage, App Hosting
y Auth se listan bajo Google Cloud Platform Terms; Firebase Hosting, Realtime
Database y Cloud Messaging remiten a Google APIs Terms y a Firebase Data
Processing and Security Terms. El Cloud Data Processing Addendum se incorpora
al acuerdo Google Cloud aplicable. No se presume que un DPA cubra todos los
productos ni que todos los datos estén en una única región.

El equipo Vercel fue observado en plan Hobby, con artefactos históricos aún
existentes; las solicitudes anónimas examinadas estuvieron protegidas por SSO,
pero esto no acredita borrado o aptitud comercial. Los términos actuales de
Vercel, actualizados el 19 de octubre de 2026, limitan Hobby a uso personal o no
comercial, permiten uso de contenido para entrenar modelos de IA/aprendizaje
automático y compartirlo con terceros para desarrollar/mejorar productos; el
DPA publicado cubre clientes Pro y Enterprise, no Hobby. El plan observado no
es una base aprobada para alojar contenido/datos del POS con uso comercial. No
hay evidencia de que datos personales de clientes hayan llegado a Vercel; esto
identifica un riesgo contractual y factual, no un incidente confirmado. El
proyecto Vercel de staging separado `saa-s-web` tampoco está demostrado como
receptor de datos del POS. Antes de reanudar cualquier uso comercial que
procese contenido, hay que confirmar que ningún dato de tenant fue incorporado
y cerrar los despliegues históricos o cambiar a un plan/contrato adecuado.

Gmail fue declarado como cuenta personal. El responsable rechazó conectar Gmail
para pruebas por ahora; no se cuenta aquí con envío/recepción externa verificada.
El correo declarado no debe describirse como canal funcional hasta tener prueba
consentida. Wompi, Make, Maps, Fonts y el enlace DIAN aparecen en superficies
condicionales/heredadas; activación y transferencia de datos se deben confirmar
por entorno antes de listarlos como subencargados efectivos.

El RNBD no es obligación general de todo SaaS ni de cada persona natural. El
RUT compartido identifica al prestador como persona natural; el Decreto 90 de
2018 limita la inscripción obligatoria a sociedades y entidades sin ánimo de
lucro por encima del umbral de activos y a personas jurídicas públicas. Con la
evidencia disponible, no se identifica obligación de RNBD para el prestador
natural. Solo cambia el análisis si una persona jurídica distinta es quien
presta el servicio o decide el tratamiento; en tal caso se verifica su tipo y,
para sociedad o ESAL, sus activos totales. La exclusión registral no releva al
responsable natural de las demás obligaciones de la Ley 1581.

## 9. Conservación, entrega, exportación y supresión

Los diez años se limitan a libros y papeles de comerciantes u otros sujetos
legalmente obligados, con reproducción exacta; no justifican conservar todos
los datos del SaaS. Los objetivos 30 días para pedir entrega, 60 días para
supresión/anonimización activa, 12 meses para casos ordinarios y siete días para
paquete temporal son decisiones operativas de borrador, no plazos universales
impuestos por Ley 1581 ni compromisos activos.

Hay núcleos y pruebas con fixtures/Emulator; el código aplica allowlists y falla
cerrado ante esquema desconocido. No se leyó ni exportó el payload real de un
tenant, no se cotejaron archivos históricos y referencias con un paquete de
producción, ni se probó entrega a un destino autorizado. La supresión se validó
con datos sintéticos; no cubre/certifica Auth, Storage, datos compartidos o
copias físicas. Los metadatos disponibles muestran ciclos específicos, no
expiración real universal ni restauración certificada.

La autorización verbal atribuida a Diana no aporta un canal verificado ni un
folio que el flujo de exportación pueda validar. ADR-SAAS-106/107/108/109/112
habilitan código y pruebas sintéticas, no exportar datos reales. No se requiere
sesión de Diana si el mecanismo acordado es un enlace de un solo uso, pero sí
verificar contacto/representante, obtener aprobación vinculada al tenant y
probar canal y entrega antes de leer datos. No completar la evidencia de
autoridad es un bloqueo real para la exportación real.

## 10. Seguridad, incidentes y operación

Staging contiene un piloto de funciones legales con identidad dedicada y una
prueba sintética de reclamos. Producción tiene una superficie distinta; las
funciones de reclamos/exportación/supresión no están todas publicadas, no hay
smoke autenticado final sobre v0.13 y no se revisaron datos reales.

La SIC indica reporte de incidentes definidos (violación de códigos, pérdida,
robo o acceso no autorizado a una base con datos personales) dentro de quince
días hábiles desde detección y conocimiento por el área/persona competente,
incluidos responsables no obligados al RNBD y encargados en los supuestos de la
Circular Única. Este reporte no debe confundirse con obligación automática de
notificar a todo titular por cualquier interrupción. La decisión de reportar,
avisar y preservar se documenta por evento. El manual contiene el procedimiento
de mesa; no se ha certificado detección ni respuesta real.

## 11. Brechas materiales y criterio verificable de cierre

| Brecha | Evidencia/acción necesaria para cerrarla |
|---|---|
| Identidad/canales del prestador y tenant | La identidad fiscal del prestador natural consta en el RUT aportado, sin validación independiente. Confirmar que contacto y canales reciben, asignan y dejan prueba; guardar prueba operativa sin credenciales ni documentos de identidad en Git. Cada tenant debe llenar ficha y nombrar su contacto. |
| Instrumentos de proveedores y ubicaciones | Vincular contrato online/cuenta/servicios/versión aplicable Google; clasificar staging separado; cerrar Vercel Hobby y retención de previews; identificar correo y conectores realmente activos, países, destinatarios y bases contractuales. |
| Ficha/anexo de Diana y contratos SaaS | Verificar representación, condiciones comerciales, datos/operaciones por tenant, instrucciones, subencargados, seguridad, retención y salida; no inferir aceptación de sesiones anteriores. |
| Reclamos/privacidad reales | Probar canal, expediente, legitimación, asignación y constancia; migrar los permisos requeridos a producción con revisión de IAM y smoke autenticado, respetando el bloqueo global de identidad Compute/Editor. |
| Enforcement de aceptación contractual | El formulario admin registra aceptación, pero la inspección no encontró un guard global. Inventariar lecturas, comandos, rutas y Rules; probar cierre fail-closed para altas nuevas y transición explícita para clientes existentes antes de hacer `EXIGIBLE`. |
| Exportación integral real | Contacto autorizado verificado, enlace de aprobación de un uso funcional, inventario completo de payloads/subcolecciones/archivos, prueba de integridad y aislamiento con tenant y entrega restringida; sin exponer el paquete en evidencias. |
| Supresión | Procedimiento verificable por categoría, dependencias/holds, Storage/Auth/cachés y ciclos de backups; ensayo real solo con instrucción legítima y plan controlado. No afirmar borrado global mientras haya copias recuperables. |
| Protocolos Ley 2573 | La búsqueda al 2026-11-29 localizó la Carta Circular 77 de la SFC para vigiladas, pero no una publicación conjunta SIC/SFC/MinTIC de alcance general. Verificar en canales oficiales si existe instrumento posterior; esta falta de evidencia no suspende las obligaciones vigentes ni permite afirmar incumplimiento estatal. |
| Cobranza por suplantación Ley 2573 | No afirmar cobertura de Diana por el solo hecho de vender a crédito. El Concepto 2026159628-004 de la SFC (Boletín 124) identifica como elemento jurídicamente relevante para los artículos 7 y 8 la condición de fuente de información respecto de la obligación; la SFC no define el alcance general de «demás establecimientos comerciales con esta competencia» y remitió esa pregunta a la SIC. El POS no integra un operador y no se verificó la práctica externa de Diana. Clasificar el supuesto antes de presentar deberes como aplicables; documentar pausa cautelar de la deuda disputada como control preventivo. Si se confirma cobertura, informar el procedimiento manual conforme a C-413/25 y al artículo 5; automatizarlo en el POS requiere alcance separado y ADR. |
| Release legal | Revisar/aceptar v0.14, servir cuatro rutas iguales al bundle, correr pruebas, hacer smoke autenticado de staging, auditar PR y después planificar un corte coordinado. Producción requiere autorización y gates separados. |

## 12. Conclusión final

**Estado interno:** revisión normativa y redacción v0.14 completadas como
borrador de revisión interna. La aplicabilidad de Ley 2573 a la cartera de Diana
sigue sin determinarse; la precaución operativa no se presenta como deber legal
confirmado. **Estado de salida:** NO LISTO para aceptación contractual en
producción ni para declarar cumplimiento legal integral. La razón no es una
exigencia automática de abogado externo; son los hechos y capacidades aún sin
probar en tabla 11 y la diferencia entre staging y producción.

Cuando esos gates se cierren, puede hacerse una nueva evaluación interna y
decidir publicación. Un profesional externo puede aportar revisión independiente,
pero no reemplaza los hechos, controles, acuerdos ni responsabilidades del
prestador y de cada negocio.

## 13. Fuentes oficiales consultadas al 2026-11-29

- [Constitución Política de Colombia, arts. 15, 20 y 78 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4125).
- [Ley 1581 de 2012 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- [Decreto 1074 de 2015, Título 2, Capítulo 25 — Cancillería, normograma](https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1074_2015_pr026.pdf).
- [Decreto 1377 de 2013 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646).
- [Decreto 90 de 2018 y RNBD — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=85039).
- [SIC, personas obligadas al RNBD y deberes que subsisten para no inscritos](https://sedeelectronica.sic.gov.co/index.php/publicaciones/boletin-juridico/concepto/cuales-personas-estan-obligadas-realizar-el-registro-de-bases-de-datos-personales-en-el-rnbd).
- [Ley 1266 de 2008 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488).
- [Ley 2157 de 2021 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley Estatutaria 2573 de 2026, Diario Oficial 53.496 — Rama Judicial](https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202573%20de%202026.pdf).
- [Ley 2573 de 2026 — Gestor Normativo de Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136).
- [Sentencia C-413/25 — Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm), condicionamientos a los artículos 8 y 9.
- [Radicado 2026539543 — CRC](https://www.crcom.gov.co/sites/default/files/webcrc/documents/2026-11/Radicado-2026539543-Comentarios-Proyecto-Ley-407-26.pdf), fecha de vigencia indicada para la Ley 2573.
- [Cartas Circulares 2026 — Superintendencia Financiera](https://www.superfinanciera.gov.co/publicaciones/10115975/cartas-circulares-2026/), registro oficial de la Carta Circular 77 y descripción del carácter informativo de estas comunicaciones.
- [Ley 4 de 1913, arts. 52 y 59–62 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=8426).
- [Boletín Jurídico 124, Concepto 2026159628-004 — Superintendencia Financiera](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
- [Ley 2300 de 2023 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
- [Ley 527 de 1999 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276).
- [Ley 1564 de 2012, arts. 243–247 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=48425).
- [Ley 1480 de 2011 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306).
- [Ley 2439 de 2024 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116).
- [Sentencia C-192 de 2026 — Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2026/c-192-26.htm).
- [Ley 962 de 2005, art. 28 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=17004).
- [Código de Comercio, art. 60 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=41102).
- [SIC, cumplimiento del reporte de incidentes de seguridad](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad).
- [SIC, uso de Firebase y protección de datos, 24 de febrero de 2025](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/uso-de-firebase-en-almacenamiento-de-datos-y-cumplimiento-normativo-en-colombia).
- [SIC, Circular Externa 002 de 2025 — transferencias de tecnología](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/alcance-de-la-circular-002-de-2025-sobre-transferencias-internacionales-de-datos).
- [Términos de Firebase, modificados el 24-09-2026](https://firebase.google.com/terms/), mapa de condiciones aplicables por producto.
- [Firebase Data Processing and Security Terms](https://firebase.google.com/terms/data-processing-terms).
- [Google Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum).
- [Términos de Vercel, actualizados el 19-10-2026](https://vercel.com/legal/terms), cláusulas de contenido, Hobby y Model Training.
- [Vercel Data Processing Addendum](https://vercel.com/legal/dpa), alcance declarado para clientes Pro y Enterprise.

