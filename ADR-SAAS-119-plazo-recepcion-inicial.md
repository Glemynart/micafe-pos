# ADR-SAAS-119 — Seguimiento conservador desde la recepción inicial

**Estado: Aceptado el 2026-12-03 por decisión delegada del responsable.**
Sustituye ADR-SAAS-110 únicamente para expedientes nuevos. Goal G-SAAS-02,
Milestone M2, Epic E2.2. La aprobación del responsable se expresó al pedir que
se cerrara la decisión y se corrigiera la regla.

## Decisión

Para nuevos reclamos se adopta como seguimiento conservador el vencimiento de
quince días hábiles desde el día siguiente a la recepción inicial. La recepción
de subsanación se conserva y no reinicia este cómputo. El plazo para requerir
subsanación y el de anotación conservan sus orígenes propios. Se muestra una
fecha orientativa mientras el caso está incompleto; no se decide automáticamente
el efecto jurídico de una subsanación tardía. El artículo 15 de la Ley 1581
fija el término desde la recepción y regula la subsanación; no se afirma que
esta decisión sea interpretación vinculante de la autoridad.

Se consideraron mantener el origen en recepción completa (ADR-110), suspender
el reloj o usar recepción inicial; se escoge la última para anticipar el
seguimiento. Se guarda `RECIBO_INICIAL_V2` en la recepción. Los expedientes
ya completos con `RECIBO_COMPLETO_V1` o legacy conservan su interpretación y
vencimientos; los incompletos existentes sin versión continúan bajo la regla
anterior al completarse y muestran la fecha orientativa inicial. No se hace
migración silenciosa ni se modifican casos reales. Los abiertos deben revisarse
operativamente antes de confiar en una fecha posterior a esa referencia.

## Coordinación adicional — 2026-12-04

El límite por revisión de despliegue de ADR-SAAS-120 complementa esta coordinación: una revisión sin modo autorizado válido bloquea nuevas recepciones y el despliegue inicial exige configuración explícita.

Estado: **aceptada para implementar y probar sintéticamente**, por la delegación
del responsable y su instrucción de resolver y probar la transición. El
control por variable de entorno en dos Functions no permite cambiar las dos
rutas atómicamente. Se adopta un documento privado compartido de Firestore,
leído dentro de cada transacción de creación, con estados `COMPLETO`, `INICIAL`
y `PAUSADO`. La ausencia del documento usa `COMPLETO` para que el despliegue
inicial sea compatible con las revisiones anteriores. Un cambio transaccional
del documento coordina ambas rutas; `PAUSADO` rechaza nuevas escrituras
y las lecturas siguen disponibles. Un valor inválido falla cerrado.
Los expedientes ya recibidos conservan su versión incluso si se completan
después; no se vuelve a una revisión que no pueda leer `RECIBO_INICIAL_V2`.

El control está denegado a clientes en Rules. `transicionarPlazoReclamosSaas`
revalida la facultad `LEGAL_RELEASE_GOBERNAR` en la transacción, exige revisión
esperada y referencia de evidencia, fuerza el paso por pausa y crea una
actuación por comando junto al cambio. La lectura del control exige que su
última actuación coincida; una alteración sin esa evidencia falla cerrada. La
referencia identifica evidencia declarada por el operador; no verifica por sí
misma el estado del despliegue. Firestore IAM actúa a nivel de base de datos:
una identidad de servidor con escritura amplia todavía podría alterar tanto el
control como las actuaciones. Este registro no sustituye un IAM mínimo ni prueba
de integridad frente a una identidad de infraestructura comprometida.

Si no existe el control, la transacción comprueba que tampoco existan actuaciones
históricas antes de aplicar el valor inicial `COMPLETO`; de lo contrario falla
cerrado. Esto detecta la eliminación aislada del control, pero no impide que
una identidad privilegiada elimine tanto el control como todas las actuaciones.

Antes de activarlo se debe demostrar la
serialización frente a transacciones en curso, controlar el primer despliegue
y la coexistencia con revisiones antiguas, ajustar Rules e inventario y probar
las dos rutas y rollback en Emulator y staging. La decisión no autoriza por sí
sola escrituras reales ni despliegues. El procedimiento actual no se considera
verificado para producción.
Las pruebas deben cubrir fechas de recepción y subsanación distintas, versión
anterior, idempotencia, permisos y aislamiento; el despliegue requiere un
corte coordinado de Functions y pantalla, verificación de staging y preflight
de producción. Esta decisión no publica documentos ni acepta por un cliente.

Fuente: [Ley 1581 de 2012, artículo 15](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
