# Revisión interna del candidato 0.18 — 2026-12-03

Estado: borrador de trabajo; no se ha incorporado al bundle ni es exigible.
Se conserva la versión pública 0.17 sin cambios.

Los cuatro textos reflejan la confirmación del prestador: el correo designado
continúa, Sebastián atiende las solicitudes, el teléfono/WhatsApp indicado es
un canal adicional monitoreado y la dirección del RUT recibe notificaciones
oficiales. El contacto y la gestión son manuales; no se acredita una prueba de
recepción ni radicación automática. El anexo distingue persona natural con
nombre comercial de sociedad y el tratamiento de la ficha privada del negocio.
La política aclara los campos exigidos por el alta de vendedor Bodega.

## Cuestiones pendientes antes de habilitar aceptación

- La ficha e instrucciones del tenant deben declararse y verificarse mediante
  el flujo previsto; la sesión admin por sí sola no demuestra representación.
- ADR-SAAS-119 adopta para casos nuevos un seguimiento conservador desde la
  recepción inicial una vez activado el control compartido en modo `INICIAL`.
  La ausencia del control conserva la regla anterior; los vencimientos
  históricos no cambian. Deben revisarse los casos abiertos y validar el corte
  antes del despliegue. Esta corrección candidata no describe el comportamiento
  productivo actual.
- Deben vincularse los términos efectivos del proveedor cloud y confirmar las
  integraciones opcionales realmente activas. Exportación, supresión y
  restauración reales siguen sin certificación integral; no prometer capacidades
  o plazos que no se puedan cumplir.
- El canal manual necesita evidencia operativa de recepción y registro, y un
  procedimiento para respetar plazos de consultas y reclamos.

La revisión es interna: no acredita cumplimiento legal integral ni constituye
una aceptación contractual. La versión solo podrá incorporarse con assets y
huellas coherentes tras cerrar estos puntos; un recibo de aceptación debe
vincular el tenant, el actor, la ficha y el texto aceptado.

Fuentes: [Ley 1581 de 2012, artículos 14 y 15](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981),
[Decreto 1377 de 2013, contrato de transmisión](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=53646),
[Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276).
