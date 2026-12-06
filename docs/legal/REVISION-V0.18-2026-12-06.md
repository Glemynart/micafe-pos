# Revisión interna y release legal 0.18 — 2026-12-06

## Dictamen

**APROBADO INTERNAMENTE PARA PUBLICACIÓN INFORMATIVA Y CONTRATACIÓN PROSPECTIVA, CON EXIGIBILIDAD POR TENANT.** Esta es una revisión interna con fuentes oficiales; no es un dictamen de abogado externo ni una certificación integral de cumplimiento.

Publicar el bundle no obliga automáticamente a todos los negocios. Para Distribuidora Las Jiménez, ADR-SAAS-115 exige un control de release específico; ADR-SAAS-116 exige que Diana declare la ficha privada e instrucciones y que una persona distinta las verifique. Este documento no activa el control ni acepta por ella.

## Reconciliación de los cuatro documentos

- Los Términos regulan el uso SaaS, condiciones comerciales sin alteración retroactiva, uso permitido, derechos de consumo cuando concurran y separación entre el POS y el crédito que el negocio concede a sus compradores.
- La Política identifica los tratamientos propios de Dusema y los que ejecuta por cuenta de cada negocio, derechos y plazos legales, contactos manuales, servicios y ubicaciones observados, tratamiento internacional y límites de exportación, supresión y restauración.
- El Aviso identifica al responsable para los tratamientos propios, finalidades y derechos; separa el acuerdo empresarial de la autorización personal y no presenta la aceptación del administrador como consentimiento de titulares terceros.
- El Anexo define la transmisión por cuenta del negocio y exige una ficha particular privada, completa y verificada antes de hacer exigible el acuerdo para ese tenant. El inventario de proveedores es preliminar y condicionado por el uso efectivo.

Las ventas a crédito descritas por el prestador atribuyen al negocio la decisión de otorgar el plazo, verificar al comprador, cobrar y conservar soportes. El POS registra saldos y pagos, pero no consulta ni reporta a operadores de información. Esta descripción no concluye categóricamente que las leyes 1266 o 2573 nunca apliquen: la clasificación depende de la intervención real y de la calidad de fuente del comercio. La Ley 2300 puede aplicar a gestiones de cobranza dentro de su ámbito.

## Estado operativo y de seguridad

- La auditoría Data Access de Firestore en producción incluye DATA_READ y DATA_WRITE. Un canario sintético fue creado, leído y eliminado; se observaron eventos sintéticos de lectura, consultas, escritura y eliminación en Cloud Audit Logs. No se leyeron ni modificaron documentos de negocio. El ensayo no prueba inmutabilidad de logs, expiración o cobertura histórica completa. El 2026-12-06 también se habilitó `DATA_READ` de `iam.googleapis.com` para registrar eventos futuros de credenciales; la consulta histórica de 30 días no encontró eventos, pero no es concluyente porque esa auditoría no estaba activa. No se generó un token productivo como prueba. El costo y volumen de ambas fuentes deben medirse en una ventana representativa.
- La reconsulta read-only del 2026-12-06 encontró 131 Functions activas: las 16 del codebase `saas-legal` usan `saas-legal-runtime`; las otras 115 usan la identidad Compute predeterminada. Las 16 Functions legales tienen Node.js 22 y timeout de 60 s; ninguna expone hoy `DUSEMA_RECLAMOS_MODO_AUTORIZADO`. Seis jobs de Cloud Scheduler también usan la identidad compartida. `firebase.json` declara 21 codebases, 18 con despliegues activos; la tabla por codebase está en la [evidencia IAM actualizada](evidence/IAM-RUNTIME-PRODUCCION-READONLY-2026-12-06.md). La búsqueda dirigida de Cloud Asset encontró 132 servicios Cloud Run (131 Functions y App Hosting), tres buckets y ninguna VM; no cubre todo tipo de recurso. La política directa del proyecto mantiene `roles/editor` para Compute predeterminada, Cloud Services y App Engine default; no se modificó ningún binding.
- Cloud Asset Inventory confirma que el permiso `iam.serviceAccounts.actAs` está incluido en `roles/editor`, `roles/owner` y roles de agentes de servicio en el proyecto. Policy Troubleshooter evaluó `CAN_ACCESS` para `actAs` sobre `saas-legal-runtime`, `run.services.create` en el proyecto y `run.services.update` del servicio `tramitarreclamoprivacidadsaas`; devolvió `CANNOT_ACCESS` para `iam.serviceAccounts.getAccessToken`. Esto prueba capacidad de adjuntar o actualizar runtimes Cloud Run, no prueba que la identidad legal se haya adjuntado ni que hubiese acceso indebido. La cuenta del responsable es Owner, una facultad de administración que se mantiene fuera de este corte.
- La búsqueda de `iam.serviceAccounts.getAccessToken` encontró bindings de Token Creator de cada cuenta sobre sí misma para Compute predeterminada y `firebase-adminsdk-fbsvc`, además de bindings de agentes de servicio en el proyecto. No devolvió un principal humano con Token Creator ni un grant cruzado de Token Creator entre esas dos cuentas. Una búsqueda limitada al proyecto no demuestra ausencia de bindings heredados desde organización/carpeta. Los dos self-bindings se documentan para revisión; no se retiran sin probar quién los necesita.
- Una consulta válida de Cloud Audit Logs de `GenerateAccessToken` previa a la configuración de auditoría no encontró eventos en los últimos 30 días, pero el proyecto no tenía `DATA_READ` de IAM; el resultado no permite concluir si hubo o no uso. Se habilitó `DATA_READ` de `iam.googleapis.com` el 2026-12-06 y se verificó que siguieran activas las dos categorías de auditoría Firestore. Policy Troubleshooter está habilitado en `micafe-pos`; se evaluaron cuatro permisos/recursos, pero no se ejecutó Policy Simulator ni una matriz de evaluación por cada workload/recurso. La tabla de evidencia ya mapea las 21 codebases y los 131 runtimes observados; aún falta la matriz de permisos por operación, completar el inventario de otros tipos de workload y políticas heredadas, y rollback probado por codebase. La migración gradual de `saas-legal` no autoriza migrar otros codebases ni retirar `roles/editor`.

Detalle reproducible del corte y comandos de lectura: [IAM runtime de producción, 2026-12-06](evidence/IAM-RUNTIME-PRODUCCION-READONLY-2026-12-06.md). El preflight puntual del release está en [preflight de producción, 2026-12-06](evidence/PREFLIGHT-RELEASE-PRODUCCION-2026-12-06.md).
- Después de fusionar #726, App Hosting de producción completó automáticamente el rollout `rollout-2026-12-06-002`: build `build-2026-12-06-002`, `READY`, fuente exacta `main@ba4b0793a43f6a510ab7268f29066d83c9176005`; Cloud Run `micafe-pos-build-2026-12-06-002` está listo y recibe el 100 % del tráfico. Este SHA de dependencias todavía no incluye el bundle legal v0.18.
- El release actual de Rules es `cloud.firestore` → Ruleset `370653b1-26f6-48c7-a0fa-baed674c54ef`, actualizado el 2026-12-03. Su fuente difiere de `main@ba4b079` solo por la regla explícita de denegación redundante en `controles_release_privacidad`; la fusión de #726 no cambió Rules. El candidato v0.18 cambia las huellas admitidas; la suite Rules pasó 57/57 en Emulator y el archivo candidato deberá publicarse tras el merge.
- Las 16 Functions de producción del codebase `saas-legal` usan la identidad dedicada `saas-legal-runtime`, Node.js 22 y timeout 60 s, pero ninguna expone hoy `DUSEMA_RECLAMOS_MODO_AUTORIZADO`. El archivo local de producción fija `COMPLETO`, y no existe control Firestore de plazos que indique otra cosa; tras integrar se debe desplegar solo `saas-legal` desde el SHA exacto y comprobar todas las Functions afectadas, incluyendo las dos de recepción, con `COMPLETO`, revisión lista, 100 % de tráfico y drenaje antes de declarar el release operativo.
- La exportación, supresión y restauración reales siguen sin certificación integral. Las pruebas son sintéticas y los textos no prometen un SLA o una fecha global de purga.
- Firestore se observó en Brasil; Auth y recursos de ejecución tienen ubicaciones observadas en Estados Unidos. El prestador declara aceptación online de Google/Firebase y ausencia de contrato negociado separado; no se recuperó el recibo de la cuenta ni se afirma la versión contractual o DPA aplicable. Vercel no se identifica como receptor de datos POS; las cargas históricas separadas no han sido certificadas como eliminadas.

## Revisión jurídica y fuentes oficiales consultadas

La revisión distingue los hechos del producto de las calificaciones que dependen de cada relación. Ley 1581 y Decreto 1074 fundamentan roles, derechos, autorización, consultas/reclamos y transmisión; leyes 1266, 2157 y 2573 se analizan según el tratamiento real y la calidad de fuente, no por una etiqueta comercial; Ley 2300 se condiciona a gestiones de cobranza; Ley 527 sustenta evidencia electrónica; Ley 1480 y sus modificaciones se aplican solo si la contratación configura consumo. La Circular SIC 002 de 2025 distingue la transmisión y la transferencia internacional, y no se presenta como regla automática de todo SaaS.

- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- [Decreto 1074 de 2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608).
- [Ley 1266 de 2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488) y [Ley 2157 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley 2573 de 2026](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136), [Sentencia C-413 de 2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm) y [Boletín Jurídico 124 de la Superintendencia Financiera](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
- [Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276).
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116) y [Sentencia C-192 de 2026](https://www.corteconstitucional.gov.co/relatoria/2026/C-192-26.htm).
- [Circular Externa SIC 002 de 2025](https://sedeelectronica.sic.gov.co/sites/default/files/normativa/CE%20002-2025%20-%20Circular%20Transferencia%20de%20Tecnologi%CC%81a.pdf).

## Condiciones para exigir la aceptación a Diana

1. Publicar la versión exacta 0.18 y conservar sus huellas.
2. Diana, en su sesión admin, declara quién es la parte responsable, su representación e instrucciones verdaderas.
3. Una persona verificadora de Dusema distinta de quien declara contrasta referencias opacas en el expediente privado.
4. Solo después se activa el control EXIGIBLE para ese tenant, ligado al contrato vigente, bundle y huellas de 0.18.
5. Diana acepta desde su propia sesión. Su pago anual no equivale a aceptar una versión legal nueva.

## Pendientes que no bloquean la publicación informativa, pero sí sus alcances propios

- Ficha privada del tenant, revisión independiente y aceptación de Diana.
- Migración IAM gradual de 115 Functions y seis jobs restantes; conservar el rol compartido hasta completar el análisis.
- Confirmar términos/condiciones contractuales de Google y subencargados para cada flujo efectivamente usado.
- Certificar exportación, supresión y restauración real antes de anunciarlas como completas.
- Medir volumen/costo de logs y revisar retención, acceso y recuperación en una ventana representativa.
- Publicar Rules y Functions de manera focalizada tras el merge, comprobar SHA/huellas, modo `COMPLETO`, runtime, timeout, drenaje y 100 % de tráfico; luego verificar App Hosting y ejecutar smoke público sin datos personales.
- Completar la matriz de permisos de runtime por operación y codebase, evaluación efectiva, inventario de workloads heredados/otros y rollback antes de solicitar una ampliación del corte IAM. `roles/editor` se conserva hasta ese trabajo y hasta una autorización arquitectónica/operativa específica.

La aprobación es una decisión interna de publicación informada. No constituye asesoría profesional externa, no certifica cada tratamiento real del tenant y no sustituye las responsabilidades independientes de Dusema y sus clientes.
