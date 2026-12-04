# ADR-SAAS-120 — Integridad del control de plazos ante identidades privilegiadas

**Estado: Propuesto.** Goal G-SAAS-02 → M2 → E2.2. No autoriza cambios de infraestructura ni implementación.

## Problema

El control de ADR-SAAS-119 y su última actuación se escriben atómicamente en la base principal. Las Rules impiden el acceso de clientes, pero el runtime legal dispone de permisos IAM de escritura sobre esa base. Una identidad con esos permisos puede modificar o eliminar el control y sus actuaciones sin usar la callable; el hash no es una firma ni impide recrearlos. La ausencia del control se interpreta como `COMPLETO`, por compatibilidad inicial. Por tanto, la protección actual no demuestra integridad frente a un runtime comprometido o un administrador de infraestructura.

Firestore permite limitar IAM por base de datos; las bibliotecas de servidor no aplican Rules. No existe una transacción Firestore entre bases distintas que conserve la coordinación transaccional actual.

## Alternativas

1. **Conservar el diseño y añadir observabilidad independiente.** Activar Data Access `DATA_WRITE`, proteger su acceso y retención, definir alerta y procedimiento de respuesta. No impide escrituras privilegiadas ni acredita integridad histórica; es mitigación, no cierre del riesgo.
2. **Autoridad de control separada de los escritores.** Mantener la coordinación transaccional para las rutas existentes, pero diseñar una autoridad independiente que autentique por sí misma al operador, verifique facultades y publique una evidencia criptográfica y un estado de control resistentes a manipulación por el runtime de reclamos. Debe detectar ausencia, regresión y replay; proteger sus claves y estado contra el runtime; definir un protocolo de pausa, drenaje y recuperación que no prometa atomicidad entre servicios; y fallar cerrado ante indisponibilidad o inconsistencias. Requiere especificación detallada, análisis de carreras, migración y pruebas de fallos antes de implementar.
3. **Separar todo el dominio de reclamos y control en otra base/servicio.** Permite una frontera IAM por base, pero exige resolver los accesos a clientes y facultades, la consistencia entre bases y la migración de expedientes. Tiene mayor alcance y riesgo operativo.

## Recomendación

Evaluar la alternativa 2 como diseño de corrección, utilizando la 1 como detección complementaria. Antes de aceptarla hay que especificar la fuente de autoridad y su estado duradero, la separación de credenciales y permisos, la forma de validar usuario y facultades sin confiar en afirmaciones del runtime, comportamiento con estado ausente, defensa frente a rollback/replay, consistencia en pausas, disponibilidad, observabilidad, costos, migración y rollback. No se declara que una firma por sí sola resuelva la eliminación o regresión del control.

## Prueba preliminar de observabilidad — 2026-12-04

En `micafe-pos-staging` se habilitó temporalmente `DATA_WRITE` para `datastore.googleapis.com`, se esperó la propagación y se creó y eliminó un documento sintético. Se observó un evento `google.firestore.v1.Firestore.Commit` que identificaba el documento sintético y tenía identidad del principal. Después se restauró la configuración anterior y se confirmó que no quedaba una entrada específica de auditoría para ese servicio. Una primera prueba sin espera no produjo evidencia visible. Esta muestra confirma un evento de escritura, no la cobertura de todas las operaciones, la existencia de alertas ni la resistencia al borrado de logs. No se activó auditoría en producción.

El analizador local `scripts/legal/claim-control-audit.mjs` acepta por stdin una lista JSON de eventos de Data Access y resume exclusivamente escrituras cuya ruta en `request.writes` corresponda al control o sus actuaciones. No imprime los documentos ni el correo del principal; emite una huella del principal, método, fecha y número de operaciones para investigación. Un evento identificado no demuestra abuso. La ausencia de coincidencias no demuestra ausencia de escrituras: el registro puede no estar activado, el evento puede llegar tarde o no contener esa ruta, y el analizador no configura alertas ni protege la retención. El análisis es una mitigación de observabilidad, no una autoridad independiente ni sustituto de mínimo privilegio.

## Criterios mínimos para una propuesta implementable

- Demostrar que el runtime de reclamos no puede generar ni alterar evidencia válida, ni restaurar un estado anterior sin detección.
- Cubrir control eliminado, eventos alterados, replay, pausas concurrentes, funciones antiguas en vuelo y caída de la autoridad.
- Mantener consultas disponibles cuando sea seguro, y rechazar nuevas creaciones ante incertidumbre sobre el control.
- Preservar expedientes anteriores y `RECIBO_INICIAL_V2`; probar el corte, la recuperación y el rollback con datos sintéticos en Emulator y staging.
- Inventariar identidades administrativas y registrar que un administrador de infraestructura con control de la autoridad, claves y auditoría puede seguir alterando el sistema; establecer separación de funciones y respuesta.

Fuentes: [estructura de reglas y clientes de servidor](https://docs.cloud.google.com/firestore/native/docs/security/rules-structure), [permisos por base de datos](https://docs.cloud.google.com/firestore/native/docs/manage-databases), [auditoría de Firestore](https://docs.cloud.google.com/firestore/native/docs/audit-logging).
