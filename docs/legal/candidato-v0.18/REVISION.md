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

## Revalidación operativa y decisión interna — 2026-12-04

- Producción responde HTTP 200 en `/terminos`, `/privacidad` y
  `/anexo-tratamiento`; las tres páginas declaran `Borrador · no exigible`.
  `/privacidad/solicitudes` informa que el canal está temporalmente no
  disponible. No se enviaron formularios ni se escribieron datos.
- La consulta read-only de Cloud Functions encontró 131 Functions v2 activas en
  `us-central1`: 16 usan `saas-legal-runtime` y 115 usan la cuenta Compute
  predeterminada, que mantiene `roles/editor`. No se modificó IAM.
- Las dos Functions productivas de recepción de reclamos están activas bajo la
  cuenta dedicada, pero no tienen `DUSEMA_RECLAMOS_MODO_AUTORIZADO` configurado.
  Sus revisiones fueron actualizadas el 2026-12-03, antes de la integración de
  #718 y ADR-SAAS-120; por tanto, no se afirma que el código con la nueva valla
  esté desplegado allí. El endpoint público sigue apagado y no se enviaron
  POST. Antes de desplegar la valla se requiere un corte coordinado y preflight
  específico; no se cambia esa configuración en esta revisión.
- En `micafe-pos-staging`, ambas Functions de reclamos tienen el modo
  `COMPLETO`, cuenta runtime dedicada y timeout de 60 segundos. El smoke del
  modo actual pasó 3/3 escenarios sintéticos, sin modificar el control. La
  transición a `INICIAL` no está certificada: el intento previo falló cerrado
  al detectar que la configuración y el control no coincidían. El preflight
  read-only del 2026-12-05 confirmó 100 % del tráfico en las últimas revisiones
  (`tramitarreclamoprivacidadsaas-00027-wad` y
  `tramitarentradapublicaprivacidadsaas-00017-lag`), con la variable de modo
  `COMPLETO` y el runtime dedicado. El documento de control no existe y la
  subcolección de transiciones está vacía, por lo que el modo efectivo inicial
  sigue siendo `COMPLETO`. No se ejecutó la transición ni se usaron datos
  reales.
- La vista de producción de Backoffice (`pos.dusema.com`) muestra dos
  operadores activos con `LEGAL_RELEASE_GOBERNAR`. La vista de staging
  (`micafe-pos--micafe-pos-staging.us-central1.hosted.app`) muestra dos
  operadores activos, pero ninguno tiene esa facultad. No se cambió ninguna
  facultad en esta revisión. El requisito de autoridad para la transición
  sintética en staging sigue pendiente.
- La evaluación de la política de uso aceptable se actualizó por separado en
  [`PROPUESTA-POLITICA-USO-ACEPTABLE-Y-AVISOS-v0.2`](../PROPUESTA-POLITICA-USO-ACEPTABLE-Y-AVISOS-v0.2.md).
  Solo se aprueba como borrador interno; no se incorpora al bundle 0.18 ni se
  publica como regla vigente. La sección 3.6 de los términos de Google Cloud
  depende del uso principal del servicio, supuesto que aún no está resuelto.

### Dictamen

**NO APROBADO PARA PUBLICACIÓN NI PARA EXIGIR ACEPTACIÓN CONTRACTUAL.** Los
textos 0.18 continúan siendo borradores. Antes de reabrir el gate se requiere:
1. que el tenant declare su ficha e instrucciones y que el verificador designado
   contraste las referencias desde el flujo previsto;
2. completar y probar el procedimiento de atención, incluyendo recepción y
   registro por un canal que realmente se monitoree; el endpoint público de
   privacidad permanece apagado;
3. conciliar proveedores, términos/versión de la cuenta cloud y ubicaciones;
4. validar el cambio de modo de reclamos primero en staging, incluyendo casos
   abiertos y rollback;
5. cerrar la certificación real de exportación/supresión/restauración y el plan
   IAM/Storage productivo, o limitar los compromisos publicados a capacidades
   efectivamente verificadas;
6. publicar el paquete y habilitar la aceptación solo después de una revisión
   factual/jurídica y hacer que Diana acepte desde su propia sesión. El pago del
   2026-11-07 no equivale a aceptación de una versión posterior.

La lectura de producción y staging fue de solo lectura. No se modificaron
Functions, Rules, App Hosting, Storage, IAM, expedientes ni aceptación legal.
