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

El rollback despliega el mismo lector compatible con ambas versiones y fija
`PRIVACIDAD_PLAZO_RECEPCION_INICIAL=false` tanto en
`tramitarReclamoPrivacidadSaas` como en `tramitarEntradaPublicaPrivacidadSaas`;
ambas Functions crean reclamos, la segunda al promover entradas públicas. Esto
hace que las recepciones nuevas usen `RECIBO_COMPLETO_V1`. Los expedientes
ya recibidos conservan su versión anterior, incluso si se completan después.
No se debe volver a una revisión anterior que desconozca `RECIBO_INICIAL_V2`.
El procedimiento requiere verificar en staging la configuración real en ambas
Functions, la propagación entre revisiones e instancias y la lectura de ambas
versiones antes de aplicarlo. Durante la transición se debe suspender la creación
por ambas rutas hasta que ambas revisiones tengan la misma configuración; después
se habilita el tráfico y se comprueban las dos rutas con datos sintéticos.
Las pruebas deben cubrir fechas de recepción y subsanación distintas, versión
anterior, idempotencia, permisos y aislamiento; el despliegue requiere un
corte coordinado de Functions y pantalla, verificación de staging y preflight
de producción. Esta decisión no publica documentos ni acepta por un cliente.

Fuente: [Ley 1581 de 2012, artículo 15](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
