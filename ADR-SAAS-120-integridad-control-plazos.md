# ADR-SAAS-120 — Integridad del control de plazos ante identidades privilegiadas

**Estado: Aceptado para implementación y pruebas locales**, 2026-12-04, por decisión técnica delegada por el responsable. Goal G-SAAS-02 → M2 → E2.2. El despliegue requiere preflight y verificación específica; la aceptación no acredita seguridad integral ni modifica producción.

## Problema

El control de ADR-SAAS-119 y su última actuación se escriben atómicamente en la base principal. Las Rules impiden el acceso de clientes, pero el runtime legal dispone de permisos IAM de escritura sobre esa base. Una identidad con esos permisos puede modificar o eliminar el control y sus actuaciones sin usar la callable; el hash no es una firma ni impide recrearlos. La ausencia del control se interpreta como `COMPLETO`, por compatibilidad inicial. Por tanto, la protección actual no demuestra integridad frente a un runtime comprometido o un administrador de infraestructura.

Firestore permite limitar IAM por base de datos; las bibliotecas de servidor no aplican Rules. No existe una transacción Firestore entre bases distintas que conserve la coordinación transaccional actual.

## Alternativas

1. **Conservar el diseño y añadir observabilidad independiente.** Activar Data Access `DATA_WRITE`, proteger su acceso y retención, definir alerta y procedimiento de respuesta. No impide escrituras privilegiadas ni acredita integridad histórica; es mitigación, no cierre del riesgo.
2. **Autoridad de control separada de los escritores.** Mantener la coordinación transaccional para las rutas existentes, pero diseñar una autoridad independiente que autentique por sí misma al operador, verifique facultades y publique una evidencia criptográfica y un estado de control resistentes a manipulación por el runtime de reclamos. Debe detectar ausencia, regresión y replay; proteger sus claves y estado contra el runtime; definir un protocolo de pausa, drenaje y recuperación que no prometa atomicidad entre servicios; y fallar cerrado ante indisponibilidad o inconsistencias. Requiere especificación detallada, análisis de carreras, migración y pruebas de fallos antes de implementar.
3. **Separar todo el dominio de reclamos y control en otra base/servicio.** Permite una frontera IAM por base, pero exige resolver los accesos a clientes y facultades, la consistencia entre bases y la migración de expedientes. Tiene mayor alcance y riesgo operativo.
4. **Límite independiente en la configuración de cada revisión.** Las recepciones exigen que el modo en Firestore coincida con `DUSEMA_RECLAMOS_MODO_AUTORIZADO` de la revisión (`COMPLETO`, `INICIAL` o `PAUSADO`). Sin configuración válida o ante discrepancia no crean reclamos. El runtime de datos no debe tener permiso para cambiar la configuración de las Functions o Cloud Run. El control transaccional y sus actuaciones permanecen; el valor de despliegue limita los modos que una alteración de Firestore puede activar.

## Recomendación

Se acepta la alternativa 4 para implementación y pruebas, con la 1 como detección complementaria. La alternativa 2 queda sin implementar: sus propiedades de consistencia y disponibilidad aún no están especificadas. El límite por revisión evita que cambiar o borrar el control haga que una Function correcta cambie a un modo distinto al autorizado; no impide que una identidad con escritura directa cree o altere expedientes saltándose la Function. Tampoco protege contra comprometer el proceso, el despliegue o una identidad administradora. La auditoría y la separación de despliegue siguen siendo necesarias.

### Transición, migración y recuperación

Antes de desplegar este código se fija el valor de ambas Functions en el modo vigente y se comprueban configuración, identidad efectiva, timeout máximo y 100 % del tráfico. Una revisión sin valor válido bloquea creaciones; las consultas de casos no dependen de este límite. Para cambiar entre `COMPLETO` e `INICIAL`: desplegar ambas con `PAUSADO`, confirmar 100 % de tráfico y esperar al menos el timeout máximo de las revisiones anteriores; cambiar el control a `PAUSADO` con el comando autorizado; desplegar ambas con el modo destino manteniendo el control pausado; confirmar tráfico y drenaje; cambiar el control al modo destino. Una falta de coincidencia bloquea temporalmente las creaciones. El rollback sigue el mismo orden inverso y debe conservar soporte para expedientes `RECIBO_INICIAL_V2`. Si no se prueba el drenaje o aparecen revisiones antiguas capaces de recibir tráfico, detener el corte. No se presume atomicidad entre despliegues.

El valor ausente solo se admite en un proceso de prueba `demo-` que usa Firestore Emulator en loopback; nunca se considera válido en staging o producción. Antes de activar se deben verificar también permisos IAM heredados e impersonación del runtime, restricciones de edición y despliegue, timeout efectivo, reversión, auditoría y pruebas sintéticas de ambas rutas. No se atribuye integridad a los eventos por el hash actual.

## Prueba preliminar de observabilidad — 2026-12-04

En `micafe-pos-staging` se habilitó temporalmente `DATA_WRITE` para `datastore.googleapis.com`, se esperó la propagación y se creó y eliminó un documento sintético. Se observó un evento `google.firestore.v1.Firestore.Commit` que identificaba el documento sintético y tenía identidad del principal. Después se restauró la configuración anterior y se confirmó que no quedaba una entrada específica de auditoría para ese servicio. Una primera prueba sin espera no produjo evidencia visible. Esta muestra confirma un evento de escritura, no la cobertura de todas las operaciones, la existencia de alertas ni la resistencia al borrado de logs. No se activó auditoría en producción.

El analizador local `scripts/legal/claim-control-audit.mjs` acepta por stdin una lista JSON de eventos de Data Access y resume exclusivamente escrituras cuya ruta en `request.writes` corresponda al control o sus actuaciones. No imprime los documentos ni el correo del principal; emite una huella del principal, método, fecha y número de operaciones para investigación. Un evento identificado no demuestra abuso. La ausencia de coincidencias no demuestra ausencia de escrituras: el registro puede no estar activado, el evento puede llegar tarde o no contener esa ruta, y el analizador no configura alertas ni protege la retención. El análisis es una mitigación de observabilidad, no una autoridad independiente ni sustituto de mínimo privilegio.

## Interfaz operativa para staging — 2026-12-05

La ruta protegida de Backoffice `/backoffice/plazos-reclamos` consulta una proyección
mínima mediante una callable autenticada y exige la misma facultad
`LEGAL_RELEASE_GOBERNAR` para leer o transicionar. No entrega el documento privado
ni escribe Firestore desde el navegador. La navegación oculta la ruta fuera de
staging/Emulator y el acceso directo tampoco consulta el control en producción.
Las callables de consulta y transición rechazan también invocaciones directas
fuera de `micafe-pos-staging` o de un proyecto `demo-*` con Firestore Emulator
local; el servidor conserva la autoridad final. Esto mantiene el alcance
aprobado fuera de producción.

La pantalla no despliega Functions ni comprueba por sí misma el tráfico o el
drenaje. Antes de cada paso, un operador declara una referencia de evidencia y
confirma la revisión de ambas rutas, el 100 % del tráfico y el timeout máximo de
las revisiones anteriores. La referencia se registra, pero no se verifica de
forma independiente; esta limitación se comunica en la interfaz. El procedimiento
se conserva en dos etapas: ambas rutas en `PAUSADO`, confirmación auditada del
control, ambas rutas en el modo destino, y confirmación auditada final. La lectura
del control comprueba que la última actuación coincida y falla cerrada ante
inconsistencias. Tras completar el preflight, la interfaz registra la transición
server-side mediante la callable; no despliega Functions ni valida de forma
independiente el contenido de la referencia declarada.

## Corte sintético en staging — 2026-12-05

El candidato `1b901bb5679e2a9ff67f490457672bba9129dc70` se publicó únicamente en
`micafe-pos-staging`. App Hosting backend `micafe-pos` terminó `READY` con el
rollout `micafe-pos-build-2026-12-05-002` y 100 % de tráfico. Producción no se
modificó.

La secuencia se completó en dos fases. Primero, las recepciones quedaron al
100 % en `PAUSADO` (`tramitarReclamoPrivacidadSaas-00029-nuk` y
`tramitarEntradaPublicaPrivacidadSaas-00019-mim`); tras verificar los 60 s de
timeout/drain, la callable registró el control `PAUSADO`, revisión 1, con
referencia `ADR120_STG_00029_00019_DRAIN60_20261205`. Luego se desplegaron las
revisiones destino `INICIAL` (`tramitarReclamoPrivacidadSaas-00031-sad` y
`tramitarEntradaPublicaPrivacidadSaas-00021-hey`), cada una `Ready=True` y con
100 % de tráfico. Tras verificar el timeout/drain de 60 s, la misma interfaz
registró `INICIAL`, revisión 2, con referencia
`ADR120_STG_00031_00021_DRAIN60_20261205`. Las callables de lectura y control
quedaron disponibles en `consultarplazoreclamossaas-00001-dol` y
`transicionarplazoreclamossaas-00017-qah`.

Observación operativa: en este despliegue, Firebase CLI actualizó las
revisiones de Functions pero dejó asignado el 100 % de tráfico a las revisiones
anteriores. Antes de cambiar el control se inspeccionó Cloud Run y se asignó
tráfico explícitamente a cada revisión destino; el preflight debe verificar el
tráfico observado, no inferirlo del mensaje de éxito del deploy.

El smoke autenticado sintético `claim-smoke-17ad9675-4ad6-4b4b-99f3-195d1ec0d9da`
terminó `PASS`, `cleanup=PASS`, con modo `INICIAL`: recepción en modo actual,
promoción de entrada pública y control sin cambios durante el smoke. Solo se
usaron identidades y fixtures sintéticos; el smoke eliminó sus fixtures. No se
cambiaron Rules o Storage ni se activaron documentos legales o aceptación
contractual. Este resultado no certifica producción ni el tratamiento de casos
reales.

## Criterios mínimos para una propuesta implementable

- Demostrar que el runtime de reclamos no puede generar ni alterar evidencia válida, ni restaurar un estado anterior sin detección.
- Cubrir control eliminado, eventos alterados, replay, pausas concurrentes, funciones antiguas en vuelo y caída de la autoridad.
- Mantener consultas disponibles cuando sea seguro, y rechazar nuevas creaciones ante incertidumbre sobre el control.
- Preservar expedientes anteriores y `RECIBO_INICIAL_V2`; probar el corte, la recuperación y el rollback con datos sintéticos en Emulator y staging.
- Inventariar identidades administrativas y registrar que un administrador de infraestructura con control de la autoridad, claves y auditoría puede seguir alterando el sistema; establecer separación de funciones y respuesta.

Fuentes: [estructura de reglas y clientes de servidor](https://docs.cloud.google.com/firestore/native/docs/security/rules-structure), [permisos por base de datos](https://docs.cloud.google.com/firestore/native/docs/manage-databases), [auditoría de Firestore](https://docs.cloud.google.com/firestore/native/docs/audit-logging).
