# Revisión jurídica complementaria — borrador legal v0.14

> Esta revisión conserva el estado observado al redactarse. Después, la v0.14
> se sirvió en staging y pasó el smoke autenticado 4/4 de #706; la v0.15 es el
> borrador actual, no desplegado. Consulte el [cierre jurídico-operativo más
> reciente](CIERRE-JURIDICO-OPERATIVO-2026-11-29.md) para el estado vigente.

**Consulta y corte:** 29 de noviembre de 2026.
**Alcance:** revisión del modelo de Dusema POS y de los cuatro documentos de
`G-SAAS-02 → M2 → E2.2`, para el PR #706.
**Naturaleza:** investigación jurídica interna con fuentes oficiales y términos
públicos de proveedores. No es concepto vinculante, firma profesional ni
certificación legal o de seguridad.

## Conclusión ejecutiva

La v0.14 corrige la afirmación anterior de que, por vender a crédito, Diana debe
tratarse como potencialmente cubierta por la Ley 2573 de 2026. Esa afirmación
iba más allá de lo que permiten las fuentes disponibles. La conclusión actual
es **INCERTIDUMBRE NORMATIVA** e **INFORMACIÓN FACTUAL PENDIENTE**: el texto legal
puede abarcar a comercios que conceden crédito, pero no define de manera general
qué significa «demás establecimientos comerciales con esta competencia»; la
SFC identifica la calidad de fuente como factor relevante para los artículos 7
y 8 en el contexto que analizó y remitió las preguntas generales de alcance a
la SIC. No se verificó si Diana reporta o consulta datos de sus compradores con
un operador u otro tercero.

La respuesta prudente es un procedimiento manual de recepción, preservación de
la evidencia y clasificación del caso. Mientras se clasifica una reclamación
concreta, el negocio puede pausar solo la cobranza de la deuda discutida como
precaución. Esta pausa no se presenta como una obligación legal ya confirmada
para Diana. Si se concluye que la operación sí está comprendida, el negocio
debe aplicar los deberes y términos legales que correspondan; el POS no debe
decidir cobertura ni reiniciar cobros automáticamente.

La v0.14 también documenta el riesgo contractual específico de Vercel Hobby. No
hay prueba de que datos de clientes hayan llegado allí, así que no se califica
como incidente. La investigación no permite declarar listos para vigencia los
textos ni cumplimiento integral: permanecen pendientes la comprobación de
proveedores y canales, la ficha/anexo aceptado por tenant, el enforcement
global, las pruebas de salida con datos/archivos reales, supresión y copias, y
el smoke autenticado de la versión legal candidata.

## Clasificación de conclusiones

| Asunto | Clasificación | Conclusión de esta revisión |
|---|---|---|
| Vigencia general de Ley 2573 | INTERPRETACIÓN JURÍDICA RAZONABLE | Se publicó en el Diario Oficial 53.496 el 20-05-2026. El plazo general de seis meses lleva al 20-11-2026 al aplicar el art. 52 de Ley 4/1913; un radicado oficial de CRC informa 19-11. Al 29-11 la ley ya habría entrado en vigor bajo cualquiera de los cómputos. |
| Alcance a comercios no vigilados | INCERTIDUMBRE NORMATIVA | La ley no define de forma general la frase «demás establecimientos comerciales con esta competencia». SFC no resolvió el alcance para todo comercio y remitió preguntas generales a SIC. |
| Operación de Diana | INFORMACIÓN FACTUAL PENDIENTE e INCERTIDUMBRE NORMATIVA | Diana vende bienes a tiendas con pago diferido, pero no se confirmó si consulta, reporta o suministra datos de cartera a operadores/terceros. El sistema observado registra cartera interna y no integra un operador. No basta para afirmar cobertura o exclusión total. |
| Función de Dusema en deuda de compradores | CONCLUSIÓN JURÍDICA FUNDAMENTADA sobre la evidencia de código | Dusema brinda la herramienta; no vende la mercancía, no decide el crédito ni aparece como acreedor o fuente/operador. Eso no elimina los deberes propios de Dusema bajo protección de datos ni resuelve un uso futuro de información crediticia externa. |
| Derechos de privacidad | CONCLUSIÓN JURÍDICA FUNDAMENTADA | El prestador natural sigue sujeto a obligaciones de Ley 1581 aunque, bajo el RUT suministrado, no resulte obligado a RNBD según Decreto 90/2018. La exención de inscripción no es exención de tratamiento, seguridad o atención. |
| Términos de Vercel Hobby | CONCLUSIÓN JURÍDICA FUNDAMENTADA sobre el texto público; INFORMACIÓN FACTUAL PENDIENTE sobre datos | Los términos publicados reservan Hobby para uso personal/no comercial y permiten uso de contenido para entrenamiento de modelos y compartir contenido con terceros para desarrollar/mejorar productos. No se verificó que datos de clientes se hayan enviado a Vercel. |
| Aceptación electrónica | CONCLUSIÓN JURÍDICA FUNDAMENTADA, condicionada a evidencia | Un registro electrónico puede servir como prueba, pero el checkbox no es automáticamente firma digital ni acredita por sí solo representación. Deben preservarse versión/hash, identidad, facultad, texto, acto afirmativo, fecha e integridad. |

## Ley 2573 y caso de Diana

### Fuentes y alcance

La Ley Estatutaria 2573 fue expedida el 19 de mayo de 2026 y publicada en el
Diario Oficial 53.496 el 20 de mayo. Su artículo 13 dispone vigencia general
dentro de seis meses desde promulgación, con los parágrafos 1 y 2 del artículo
5 vigentes desde la promulgación. El artículo 52 de la Ley 4 de 1913 vincula
promulgación a la publicación oficial. La CRC indicó 19 de noviembre en su
radicado 2026539543. Por la diferencia se clasifica la fecha exacta como
interpretación razonable; al 29 de noviembre la norma ya estaba vigente bajo
ambas lecturas.

La ley comprende operadores de telecomunicaciones, entidades financieras o
crediticias y «demás establecimientos comerciales con esta competencia» que
ofrecen bienes o servicios a crédito. A favor de una lectura amplia: Diana vende
mercancía con pago diferido y el propósito de la ley incluye frenar cobros de
adquisiciones fraudulentas; el artículo 8 no formula, en su texto, una
condición separada de reporte a una central antes de suspender el cobro. A favor
de una lectura más delimitada: la frase final carece de definición general, el
artículo 7 reforma la Ley 1266 y su régimen de fuentes, y el Concepto
2026159628-004 de la SFC señala que para los artículos 7 y 8 es relevante ser
fuente respecto de la obligación; la SFC trasladó a la SIC las preguntas
generales sobre el alcance de la expresión legal. Ese concepto orienta, pero no
es una regla general vinculante para un comercio no vigilado.

La tienda que compra a Diana para reventa puede no ser consumidora final bajo
la Ley 1480. Eso no decide por sí solo la aplicación de la Ley 2573, cuyo objeto
y sujetos están redactados en términos propios. El hecho pendiente es si Diana
consulta o suministra externamente datos de sus deudores; tampoco se verificó
qué validación de identidad hace en la venta. No debe asumirse que la base
interna convierte a Dusema en fuente ni que la falta de integración del POS
excluye automáticamente a Diana de todas las medidas de la ley.

### Consecuencia operativa

Ante una alegación concreta de suplantación, la guía para el negocio será:

1. Recibirla y conservar la fecha, la obligación afectada, la comunicación y
   los documentos disponibles con acceso restringido.
2. Clasificar con revisión humana si el actor y la operación encajan en la Ley
   2573. No exigir denuncia para entregar, previa verificación proporcional de
   identidad, la información/documentos de aprobación que la persona solicite.
3. Como precaución interna durante esa clasificación, pausar solo la cobranza
   de la obligación discutida; no presentar esa medida provisional como un
   deber legal ya confirmado para Diana.
4. Si se confirma que la operación está comprendida, aplicar las obligaciones
   de los artículos 5–10 conforme a C-413/25: términos de diez y veinte días
   según los supuestos respectivos, suspensión, deber propio de denuncia
   condicionado por la sentencia, manejo de soportes, entrega documental y
   salidas judiciales. No automatizar caducidad ni reanudación por reloj.
5. Si se detecta consulta/reporte externo, reabrir de inmediato la clasificación
   de fuente, el artículo 7, el contrato de transmisión, la autorización/base
   jurídica y el alcance funcional del POS.

La Ley 2573 no obliga por sí sola a que el proveedor de software sea el gestor
del procedimiento o automatice la decisión sobre la deuda. Dusema debe cooperar
con instrucciones lícitas y cumplir sus deberes propios como responsable o
encargado. No debe calificar la suplantación, decidir si la deuda existe ni
reportar a operadores sin una autorización y un alcance separados.

## Auditoría y cambios de los cuatro documentos

| Documento | Evaluación y ajuste de v0.14 | Pendiente factual/operativo |
|---|---|---|
| Términos del servicio | Identifica al prestador declarado, separa contrato y autorización, limita promesas, describe el crédito del tenant y ahora exige recibir/clasificar una alegación sin presumir cobertura legal por ventas a plazo. | Aceptación real y representación por tenant; oferta, contacto, condiciones de suspensión/SLA y canales deben comprobarse. |
| Política de tratamiento | Separa tratamiento propio de Dusema y operaciones del tenant; cubre derechos, autorización cuando proceda, incidentes, conservación y proveedores; formula las medidas de Ley 2573 condicionalmente y no presume que la no integración con operadores excluya el caso. | Probar cada canal; completar inventario de flujos y subencargados; publicación exacta; recepción efectiva y atención. |
| Aviso y autorización | Distingue la aceptación empresarial del consentimiento personal; la manifestación personal, si se requiere, debe ser específica a datos/finalidades y del titular o representante legitimado. La consulta de documentos de adquisición no depende de denuncia penal. | Probar el aviso y enlace visible en cada formulario; no registrar aceptación retroactiva ni autorización general por el representante del tenant. |
| Anexo de tratamiento | Define instrucciones, finalidad, asistencia, seguridad, incidentes, salida y supresión; aclara la incertidumbre de Ley 2573 y que no existe una integración POS con operador. | Falta acuerdo particular aceptado por Diana, ficha de roles/instrucciones, subencargados, destinos, retención y medidas acordadas. |

No se encontró en esta revisión una cláusula concreta que sea facialmente
contraria a una norma imperativa y que deba borrarse íntegramente. Esta
conclusión se limita al texto visible; no equivale a validar hechos, adhesión,
representación, comunicaciones de venta o ejecución de las cláusulas.

## Proveedores y flujo de datos

### Google/Firebase

El responsable informó que aceptó los términos online y no tiene un contrato
separado. La página oficial vigente de Firebase asigna Firestore, Functions,
Storage, App Hosting y Authentication a Google Cloud Platform Terms; Firebase
Hosting, Realtime Database y Cloud Messaging remiten a Google APIs Terms y a
Firebase Data Processing and Security Terms. Para servicios GCP, el Cloud Data
Processing Addendum se incorpora al acuerdo aplicable. Estos instrumentos no
deben describirse como un solo DPA universal. No se comprobó la cuenta, versión
ni constancia de aceptación, ni las regiones efectivas de cada servicio. El
consentimiento online declarado es evidencia del hecho informado por el
responsable, no una verificación independiente de condiciones exactas.

### Vercel

La investigación interna del repositorio registra equipo Hobby, proyectos y
despliegues históricos, y un proyecto de staging separado. La configuración
actual de POS usa Firebase App Hosting y PR #704 deshabilitó nuevos despliegues
Git automáticos, pero eso no elimina despliegues anteriores ni verifica
expiración. Los términos Vercel publicados el 19-10-2026 limitan Hobby a uso
personal/no comercial y autorizan, para Hobby o Pro trial, uso del contenido
para entrenar modelos y compartirlo con terceros con fines de desarrollo y
mejora; el DPA publicado aplica a clientes Pro y Enterprise. La cuenta
observada no debe usarse como alojamiento comercial de contenido del POS bajo
esa configuración. No hay evidencia de que datos personales de clientes se
hayan enviado allí; por eso se registra como riesgo de proveedor/retención y no
como incidente confirmado. Se debe verificar qué contenido llegó, asegurar o
retirar deployments históricos y no reanudar uso comercial con contenido del
POS hasta acreditar plan y términos adecuados.

## Estado del proyecto, aceptación y publicación

- Los cuatro documentos v0.14 continúan en `BORRADOR`; bundle `PREPARACION`.
- Staging recibió v0.13; las cuatro rutas públicas respondieron 200 y mostraron
  borrador. No se completó un smoke autenticado sobre ese rollout. v0.14 no está
  desplegada ni comprobada por rutas.
- Producción no publicó esta versión; el estado anterior registró una página
  legacy en `/terminos` y 404 para las otras tres rutas.
- PR #706 sigue en borrador. La CI verde del SHA `7fdc214` no valida cambios
  posteriores de v0.14; estos requieren una ejecución nueva. La CI tampoco es
  certificación legal.
- ADR-SAAS-113 sobre enforcement global sigue propuesto. De acuerdo con el gate
  de arquitectura de AGENTS.md, no se cambia la frontera de aceptación antes de
  su aceptación explícita.
- No se aceptaron documentos en nombre de clientes, no se accedió a datos
  personales reales para esta revisión, no se exportó ni borró información y no
  se desplegó ni cambió IAM/Rules/producción.

## Pendientes verificables

1. Confirmar con el negocio, sin pedir datos innecesarios, si consulta o reporta
   datos de sus compradores a operadores o a terceros y qué verificación de
   identidad realiza al vender a crédito.
2. Verificar la cuenta Google, servicios/condiciones aplicables, ubicación de
   datos y aceptación online; habilitar canales reales de privacidad y probar
   recepción y registro de solicitudes.
3. Cerrar el uso comercial de Vercel Hobby: comprobar los destinos y contenidos
   de previews/staging, retirar artefactos que no deban permanecer y acreditar
   el plan/instrumento antes de reanudar cualquier tratamiento comercial.
4. Completar la ficha contractual de Diana, autoridad del representante,
   instrucciones, subencargados, categorías, conservación, salida y aceptación
   exacta del anexo.
5. Resolver ADR-SAAS-113 antes de implementar enforcement global; luego probar
   creación, transición de usuarios existentes y cierre de rutas/operaciones.
6. Completar smoke autenticado de la versión candidata, pruebas de Rules,
   aislamiento y funciones; certificar exportación integral y supresión solo con
   autorización, control de alcance y evidencia real; coordinar gates antes de
   cualquier release.

## Fuentes oficiales y contractuales consultadas

Consultadas el 29-11-2026. Se distingue ley y jurisprudencia vinculante de los
conceptos administrativos y de los términos privados de proveedores.

- [Ley Estatutaria 2573 de 2026, Diario Oficial 53.496 — Rama Judicial](https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202573%20de%202026.pdf), arts. 1–13.
- [Ley 4 de 1913 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=8426), arts. 52 y 59–62.
- [Sentencia C-413/25 — Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm), control estatutario y condicionamientos sobre suplantación.
- [Boletín Jurídico 124, Concepto 2026159628-004 — SFC](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/), concepto administrativo; fuente y remisión de alcance general a SIC.
- [Radicado 2026539543 — CRC](https://www.crcom.gov.co/sites/default/files/webcrc/documents/2026-11/Radicado-2026539543-Comentarios-Proyecto-Ley-407-26.pdf), referencia informativa al 19-11-2026.
- [Ley 1266 de 2008 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488), arts. 3 y 16.
- [Ley 2157 de 2021 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley 1581 de 2012 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- [Decreto 1074 de 2015 — Normograma Cancillería](https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1074_2015_pr026.pdf), reglamentación de protección de datos.
- [Decreto 90 de 2018 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=85039), RNBD.
- [Ley 527 de 1999 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276), mensajes de datos y firma electrónica.
- [Ley 1564 de 2012 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=48425), arts. 243–247.
- [Ley 2300 de 2023 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990), cobranza.
- [Ley 1480 de 2011 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), consumidor.
- [Ley 2439 de 2024 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116) y [Sentencia C-192/26 — Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2026/c-192-26.htm), retracto y devolución.
- [Ley 962 de 2005 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=17004), art. 28, conservación de libros y papeles.
- [SIC: reporte de incidentes de seguridad](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad), orientación administrativa sobre Circular Única.
- [Términos de Firebase](https://firebase.google.com/terms/), modificados el 24-09-2026, matriz de productos y condiciones.
- [Firebase Data Processing and Security Terms](https://firebase.google.com/terms/data-processing-terms).
- [Google Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum).
- [Términos de servicio de Vercel](https://vercel.com/legal/terms), actualizados el 19-10-2026, §§ 3–5.
- [Data Processing Addendum de Vercel](https://vercel.com/legal/dpa), alcance público para planes Pro y Enterprise.
