# Alcance de la Ley 2573 frente a ventas a crédito del POS — 2026-11-29

## Hallazgo

La Ley Estatutaria 2573 de 2026 está fechada el 19 de mayo y fue publicada en
el Diario Oficial 53.496 del 20 de mayo de 2026. Su artículo 13 dispone una
vigencia general dentro de los seis meses siguientes a la promulgación, salvo
los parágrafos 1 y 2 del artículo 5, vigentes desde la promulgación. Al corte
de esta revisión (29 de noviembre de 2026), el período de vigencia diferida ya
transcurrió cualquiera que sea el cómputo entre esas fechas; esta evidencia no
fija el día inicial exacto. Sus artículos 5, 7 y 8 regulan, entre otros puntos, la
validación de identidad en la adquisición, la atención de solicitudes de
presunta suplantación, la suspensión de cobros y el tratamiento de obligaciones
asociadas a información reportada. La interacción entre los plazos y condiciones
de los artículos 5, 7, 8 y 9 requiere revisión jurídica antes de automatizarla.

La expresión «demás establecimientos comerciales con esta competencia» no está
definida ni acompañada de un listado en la ley. En el Boletín Jurídico No. 124,
modificado el 19 de noviembre de 2026, la Superintendencia Financiera dejó
constancia de esa falta de definición y trasladó a la SIC preguntas sobre su
alcance. Para la aplicación de los artículos 7 y 8 a entidades vigiladas,
explicó que es relevante determinar si la entidad actúa como fuente de
información respecto de la obligación discutida. Ese concepto no determina la
situación jurídica de Distribuidora Las Jiménez ni de los clientes Bodega del
POS.

## Evidencia del producto

- El flujo Bodega permite confirmar una venta a crédito y persistirla como
  pendiente, asociada al cliente y con saldo pendiente: `functions/src/bodega-vendedor/ventas-confirmation.ts`.
- El módulo permite consultar la cartera y registrar abonos: `functions/src/bodega-vendedor/credit-payments.ts`.
- No se encontró un flujo específico para reclamaciones por suplantación,
  suspender cobros por una obligación disputada, registrar la investigación de
  ese caso ni enviar reportes a operadores de información. La revisión fue
  estática; no demuestra qué procedimientos realiza el negocio fuera del POS.

## Evaluación y límite

Dusema presta el software y no aparece como vendedor, acreedor de las ventas de
los tenants ni operador de información de crédito. El negocio tenant sí puede
otorgar plazo y gestionar cobros; la descripción operativa de Bodega incluye
ventas a crédito y abonos. Con la evidencia disponible no se puede concluir si
ese negocio es un «establecimiento comercial con esta competencia» bajo la Ley
2573, ni atribuir a Dusema las obligaciones directas del vendedor. La SIC no
publicó en la búsqueda oficial efectuada el 29 de noviembre una respuesta
general que resuelva ese alcance.

Este hallazgo no afirma incumplimiento ni declara que el POS ya cumple con esa
ley. Sí bloquea afirmar que el flujo de crédito del POS brinda soporte integral
para las obligaciones de suplantación hasta clasificar el rol del negocio y
acordar qué asistencia prestará Dusema como proveedor/encargado.

## Decisión pendiente y recomendación

Antes de activar documentos legales como definitivos para clientes que venden
a crédito, obtener una clasificación jurídica para el modelo concreto: ventas
de la bodega, tipo de clientes, cobros y cualquier comunicación de información
a operadores externos. Mantener diferenciados los reclamos de privacidad de
una disputa de deuda por suplantación.

Si se decide que el POS debe asistir al tenant con ese proceso, la capacidad
requiere un alcance y ADR separados. La evaluación deberá considerar un caso
por tenant/obligación, registro verificable de recepción, bloqueo de cobro
reversible, seguimiento de los plazos aplicables, conservación y entrega de
soportes, e investigación/decisión por el negocio; el POS no debe declarar por
sí mismo que ocurrió o no ocurrió una suplantación. No implementar ni cambiar
las ventas, cartera, reglas o documentos vigentes dentro del PR #706 sin la
decisión de alcance y arquitectura correspondiente.

## Fuentes oficiales

- [Ley Estatutaria 2573 de 2026, Diario Oficial 53.496, PDF de la Rama Judicial](https://sidn.ramajudicial.gov.co/SIDN/NORMATIVA/TEXTOS_COMPLETOS/7_LEYES/LEYES%202026/Ley%202573%20de%202026.pdf).
- [Ley 4 de 1913, artículos 52, 59 y 60, Gestor Normativo](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=8426), para distinguir fecha de promulgación/publicación y cómputo general.
- [Superintendencia Financiera, Boletín Jurídico No. 124, concepto sobre el alcance de «establecimientos comerciales con esta competencia»](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
- [Gestor Normativo de Función Pública, Ley 2573 de 2026](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136).
