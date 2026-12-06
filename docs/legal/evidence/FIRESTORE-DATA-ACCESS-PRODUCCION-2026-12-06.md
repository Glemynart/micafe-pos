# Evidencia — auditoría Data Access de Firestore en producción — 2026-12-06

**Proyecto objetivo:** micafe-pos (número 882525811433).  
**Tipo:** cambio de configuración de auditoría y lectura de logs; sin exportar contenido de negocio.

## Configuración

La configuración de auditoría de datos del servicio de Firestore quedó con
DATA_READ y DATA_WRITE habilitados. Se conservaron los demás bindings IAM; esta
acción no asignó ni quitó roles a identidades.

La configuración local activa de gcloud apuntaba a micafe-pos-staging. Todas
las consultas y la operación se dirigieron explícitamente al proyecto
micafe-pos, para evitar confundir el entorno.

## Prueba sintética y evidencia

Se creó un documento canario aleatorio bajo la colección técnica
codex_firestore_audit_canaries, se leyó y se borró. La limpieza se confirmó y
se repitió como operación idempotente de seguridad; no se guardó contenido de
negocio ni datos personales en el canario.

En Cloud Audit Logs se observaron eventos Data Access de lectura/escritura
compatibles con creación, lectura, consulta y eliminación. La consulta de
logs mostró metadatos de método, principal técnico, hora y recurso; no se
copiaron contenidos de documentos al reporte. El intervalo de observación fue
aproximadamente 45 minutos y la consulta devolvió alrededor de dos docenas de
eventos Firestore, incluyendo tráfico ordinario. Por ello ese total no se
atribuye exclusivamente al canario ni constituye una medición representativa
de volumen/costo.

## Retención y límites

En el inventario se observaron buckets globales Cloud Logging con retenciones
configuradas de 30 días en _Default y 400 días en _Required; el bucket
_required está bloqueado. No se probó la expiración real de esos registros ni
su restauración. Los eventos de auditoría mejoran la trazabilidad, pero no
son una barrera contra una identidad administradora o una función con permisos
amplios, ni certifican accesos anteriores a la habilitación.

## Conclusión

**PASS — auditoría básica Data Access de Firestore habilitada y comprobada con
una operación sintética en producción.** Este resultado cierra el subgate de
configuración/lectura de auditoría para el release legal. No cierra la
migración de mínimo privilegio: todavía hay funciones y jobs con identidad
runtime compartida y permisos de proyecto amplios. Tampoco certifica
exportación, supresión, restauración, inmutabilidad o cumplimiento integral.