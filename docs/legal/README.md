# Dusema POS — borradores legales

Estado: **BORRADOR PARA REVISIÓN; NO VIGENTE NI EXIGIBLE COMO NUEVA VERSIÓN**.
Preparación: 2026-11-23; revisión documental más reciente: 2026-12-03. Versión de trabajo: `0.17`.

La reconciliación vigente de los cuatro textos y del estado técnico posterior al
merge de #709 está en
[RECONCILIACION-LEGAL-V0.17-2026-12-03](RECONCILIACION-LEGAL-V0.17-2026-12-03.md).
La instantánea de producción posterior a #714 que aparece al final de este
README es anterior al corte de #709 y quedó supersedida por esa reconciliación.

ADR-SAAS-115 (aceptado el 2026-11-30) habilita implementar enforcement de
aceptación limitado por tenant para Diana. No cambia el estado de borrador de la
v0.17 ni autoriza publicarla o aceptarla antes de cerrar los gates documentales,
comerciales y de seguridad.

La revisión de términos, política, aviso y anexo del 2026-11-25 produjo la
versión de trabajo `0.3`; las revisiones posteriores produjeron `0.4` y `0.5`.
`0.2` a `0.14` permanecen como versiones inmutables en sus rutas públicas. Las
versiones `0.10`, `0.11`, `0.13` y `0.14` se sirvieron en staging; la v0.14 se
usó en el smoke autenticado 4/4 de #706. La v0.15 fue el borrador de trabajo
anterior; la v0.16 fue un borrador intermedio y la v0.17 es el borrador actual,
servido en producción por App Hosting con el marcador `Borrador · no exigible`;
no se ha hecho exigible. Se conservan inmutables los snapshots históricos.
Véanse [hallazgos y fuentes](REVISION-2026-11.md) y
[ADR-SAAS-099 aceptado para implementación](../../ADR-SAAS-099-aceptacion-legal-versionada.md).
La revisión jurídica interna y de fuentes oficiales del 2026-11-29 corrigió el
reembolso por retracto y evaluó la Ley 2573 para la cartera Bodega. La revisión
complementaria v0.14 concluye que la cobertura de Diana no está determinada y
ajusta el análisis de proveedores. La v0.15 corrigió la clasificación de la
dirección del RUT. La v0.16 incorpora ubicaciones de servicios verificadas y
limita lo que puede afirmarse sobre subencargados, Vercel y canales; no cambia
las conclusiones legales ni hace vigente el texto.
La revisión v0.17 corrigió el plazo para subsanar un reclamo incompleto, armonizó
ADR-SAAS-110 y separó los flujos condicionales de proveedores. No es una
certificación profesional ni cierra los pendientes factuales y operativos; el
texto sigue en borrador y no es exigible. Véanse la
[revisión v0.17](REVISION-V0.17-2026-12-02.md),
[revisión v0.14](REVISION-V0.14-2026-11-29.md), el [informe interno](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md) y el
[cierre jurídico-operativo](CIERRE-JURIDICO-OPERATIVO-2026-11-29.md).

La [decisión operativa inicialmente preparada para el borrador 0.6](OPERACION-Y-CONSERVACION.md)
incorpora metadatos remotos de backups/regiones y fija objetivos por categoría
para conservación y salida. Distingue esos objetivos de los ciclos observados
de proveedores y de mecanismos todavía no implementados.

La [comprobación de proveedores](PROVEEDORES-EVIDENCIA-2026-11.md) confirmó Vercel
Hobby y sus límites. PR #704 retiró Analytics y deshabilitó nuevos despliegues Git
automáticos. El inventario encontró 106 previews y cuatro deployments de
producción; las previews no se eliminaron. Se retiró el alias público Café Atrato,
que luego respondió 404. Las cuatro URLs directas de producción consultadas
redirigieron a SSO; no se cambió el plan ni se borraron esos deployments. La
aptitud contractual del uso residual sigue sin resolverse. La exportación se diseña en
[ADR-SAAS-100 aceptado para implementación controlada](../../ADR-SAAS-100-exportacion-salida-tenant.md).
Ninguno de esos resultados acredita firma de contratos o entrega de datos reales.

El [cierre de comprobaciones accesibles](CIERRE-COMPROBACIONES-2026-11.md)
incorpora las respuestas del prestador, ciclos reales de Storage/logs, ausencia
de TTL y metadatos de 48 colecciones raíz. Identifica las capacidades todavía
no implementadas que impiden declarar exigibilidad o cumplimiento completo.

Trazabilidad: `G-SAAS-02 → M2 → E2.2`, preparación documental del onboarding
comercial autorizada por el responsable en este chat. Base técnica:
`ce70af69754d98d5d61311dd2673423a9d471eef`.

## Documentos

- [Términos del servicio](terminos-servicio.md).
- [Política de tratamiento](politica-tratamiento.md).
- [Aviso de privacidad](aviso-autorizacion.md).
- [Anexo de tratamiento por cuenta del negocio](anexo-tratamiento.md).
- [Manual interno de privacidad](MANUAL-INTERNO-PRIVACIDAD.md) — borrador no
  adoptado; de uso interno y pendiente de revisión y habilitación operativa.

Estos borradores usan los datos suministrados por el prestador. El extracto del
RUT que el prestador compartió el 2026-11-26 se cotejó con los datos de
identificación que aparecen en los borradores; no se hizo una consulta
independiente a DIAN. Esto no acredita registro de marca ni constitución de una
sociedad.
«Dusema POS» identifica el servicio; el prestador indicado es una persona natural.

## Revisión necesaria antes de publicar

La [decisión operativa de vigencia, reclamos y salida](VIGENCIA-Y-TRAMITE.md)
define los plazos propuestos por categoría y el resultado del ensayo sintético;
no hay una fecha de entrada en vigor fijada. El mecanismo para tramitar reclamos reales está en el
[ADR-SAAS-102 aceptado para implementación](../../ADR-SAAS-102-tramite-reclamos-privacidad.md).

1. Conservar la trazabilidad de los datos del prestador; el RUT suministrado fue
   cotejado con la información del borrador, pero no hubo validación independiente
   ante DIAN. La revisión jurídica interna y sus límites están en el [informe
   interno](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md).
2. Definir tiempos reales de atención, disponibilidad y recuperación. No ofrecer
   un SLA, respaldo periódico o restauración garantizada sin evidencia operativa.
3. Validar factual y técnicamente los plazos seleccionados para v0.15 (propuestos
   inicialmente en v0.6), implementar
   o asignar las tareas de salida/supresión y documentar los ciclos de copias.
   La ausencia de borrado automático actual no justifica conservación indefinida.
4. Inventariar proveedores, destinatarios, países/regiones efectivos y contratos
   de transmisión. Google/Firebase/GCP aparece en la arquitectura; deben
   verificarse también hosting, correo y cualquier otro proveedor efectivo.
5. Revisar obligaciones tributarias del prestador y aplicabilidad de normas de
   consumo según la relación concreta; no presumir que todo contrato empresarial
   queda excluido ni prometer facturación DIAN no habilitada.
6. Evaluar si corresponde inscripción en RNBD según sujeto obligado y régimen
   vigente; no afirmar que todo SaaS debe inscribirse.
7. El prestador designó a Sebastián Agudelo Muñoz como contacto operativo
   principal de privacidad. No hay suplente, lo que es un riesgo de continuidad,
   no un requisito legal autónomo identificado. Aún deben probarse los canales y
   el archivo restringido antes de activar casos reales.
8. No hay una fecha de entrada en vigor. Fijarla únicamente cuando se cierren
   los gates, se apruebe el texto, se publique la versión exacta y el flujo de
   aceptación esté comprobado; no hay efecto retroactivo para clientes existentes.

Avance: backup diario Firestore de 35 días y snapshots recientes `READY`
comprobados solo por metadatos; soporte temporal de diagnóstico y CSV parcial
comprobados en código. Pendientes materiales: acuerdos efectivos con proveedores,
exportación completa de tenant, supresión/ciclo de archivos y limpieza de caché.
ADR-SAAS-099 está aceptado para implementar la aceptación versionada; estos
pendientes siguen impidiendo publicar los textos como finales o exigirlos.

La revisión 0.5 documenta además que las imágenes del módulo de eventos son
públicas y descargables, y que eliminar el evento no retira el archivo de Storage.
La interfaz de administración ahora lo advierte; la eliminación automática del
asset sigue pendiente y no se declara implementada.

## Corte técnico de aceptación versionada

La ruta histórica `/terminos` se reemplazó en la rama con una vista del borrador,
claramente marcada como no vigente. La versión final se mostrará solo después de
su aprobación. Publicar documentos accesibles antes de aceptar y permitir descargar
la versión exacta. El representante del negocio acepta el contrato; la
autorización personal corresponde al titular o a quien esté legitimado. Un
administrador no puede autorizar indiscriminadamente por todos sus clientes.

ADR-SAAS-099 aceptado define la autoridad y persistencia: identidad autenticada,
tenant, facultad declarada de representación, documentos/versiones/huellas,
fecha de servidor y evidencia de acción afirmativa. La implementación separa
aceptación contractual de autorizaciones personales. No guarda PIN, contraseñas,
tokens ni IP/UA. Las pruebas cubren autorización, aislamiento, idempotencia,
huellas y Rules. No cambia snapshots, precio, Trial, pagos ni plazo.

El flujo técnico de aceptación versionada fue implementado en el PR #706 y quedó
integrado por squash en main mediante el commit
257d4813f69e4beefb6e52a2c6d3be1179d606d4 (2026-11-30). PR #708, que implementa
el control de exigibilidad por tenant conforme a ADR-SAAS-115, quedó integrado
por squash en `main@18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a` el 2026-12-02.
El CI post-merge `46986787918` terminó `SUCCESS`. En staging, el frontend, Rules
y Functions legales fueron cotejados y el smoke autenticado con datos sintéticos pasó 5/5. El rollout automático de App Hosting
en producción `rollout-2026-12-02-005` / `build-2026-12-02-006` quedó
`SUCCEEDED` / `READY` desde ese SHA; el GET público de `/terminos` confirmó que
v0.17 sigue como borrador. Ese rollout no despliega por sí solo Functions ni
Firestore Rules.

El smoke autenticado anterior de privacidad pasó 4/4 con fixtures sintéticos
para reclamos, subsanación/plazos, separación de facultades y consultas. La
evidencia reproducible está en [smoke autenticado de staging](evidence/SMOKE-AUTENTICADO-PRIVACIDAD-STAGING-ADR115-2026-11-30.md).
El smoke 5/5 de #708 añadió el control de exigibilidad. Ninguna prueba valida ni
activa la aceptación contractual de Diana.

El catálogo legal permanece en PREPARACION: los textos continúan como borradores
y no se ofrece aceptación contractual. No se registró consentimiento de Diana ni
se cambiaron su oferta o Trial. Los términos comerciales/Trial deben
reconciliarse, el anexo y la autoridad de contacto del negocio deben verificarse,
y el release funcional productivo requiere cerrar los gates jurídicos,
comerciales y de seguridad. El frontend/draft sí se actualizó automáticamente
al integrar #708; no se desplegaron sus Functions ni Rules a producción, no se
creó control de exigibilidad para Diana y no se registró aceptación. La
[evidencia del rollout](evidence/ROLLOUT-PRODUCCION-LEGAL-PR708-2026-12-02.md)
detalla el corte y sus límites.

## Fuentes oficiales consultadas

- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981): derechos, autorización, deberes y atención de solicitudes.
- [Decreto 1074 de 2015, protección de datos](https://www.cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_1074_2015_pr025.htm): política, aviso y autorización.
- [Decreto 1074, transmisión](https://www.cancilleria.gov.co/sites/default/files/Normograma/docs/decreto_1074_2015_pr026.htm): relación responsable/encargado.
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276): mensajes de datos y contratación electrónica.
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306): aplicación condicionada a la relación de consumo.

Las fuentes orientan la revisión; los borradores no constituyen certificación de
cumplimiento. La rama añade validaciones automatizadas de hashes, Functions y
Rules; el estado de ejecución de esas validaciones se reporta en el PR. Ningún
resultado técnico por sí solo certifica cumplimiento jurídico.

## Revisión documental del 2026-11-25

Se revisaron en paralelo términos, política, aviso, anexo y documentos
operativos. Los cuatro espejos internos/públicos coinciden y el catálogo
versionado usa sus hashes actuales. Los textos continúan en `BORRADOR` y el
bundle en `PREPARACION`; no hay versión exigible ni aceptación registrada.
Las fechas y plazos propuestos en la matriz de conservación no están aprobados
ni configurados como borrado automático.

La política y el aviso separan el contrato del negocio de las autorizaciones
personales de sus clientes, empleados y otros titulares. Los logins de admin,
Backoffice y POS muestran enlaces a privacidad/aviso antes de pedir credenciales;
solo el admin tenant ve también los documentos contractuales. Los enlaces no
registran consentimiento.

La auditoría de vigencia sigue **NO APROBADA**. El RUT suministrado ya se cotejó
con los campos de identificación de los borradores, sin consulta independiente a
DIAN. Antes de publicar o exigir una versión definitiva aún deben comprobarse los
canales y el archivo restringido; cerrar productos, cuentas, subencargados y
ubicaciones efectivos; validar datos, finalidades e instrucciones por
tratamiento; y completar el smoke autenticado y la evidencia de exportación y
supresión dentro de su alcance. El inventario de proveedores aún incluye
integraciones heredadas no confirmadas. La revisión no es un dictamen jurídico
ni una certificación integral.

## Revisión documental 0.6 — 2026-11-26

La revisión 0.6 alinea términos, política, aviso, anexo y catálogo versionado
con la decisión operativa delegada: objetivo de release 2026-12-15, ventana de
salida de 30 días calendario, objetivo de supresión/anonimización activa dentro
de 60 días y conservación ordinaria de soporte y expedientes de privacidad hasta
12 meses, con excepciones documentadas. La versión 0.5 y sus hashes se conservan
sin cambios. La decisión no se ha activado ni se presenta como obligación legal
general; el bundle sigue en `PREPARACION` y los cuatro documentos en `BORRADOR`.

La fecha solo será efectiva con el release definitivo y cierre de sus gates. Los
plazos no certifican exportación, borrado, expiración de respaldos, cumplimiento
jurídico integral ni capacidad de atención. Continúan pendientes los canales y
archivo restringido, smoke autenticado positivo, acuerdos/alcance de proveedores,
exportación real autorizada, supresión real, control de copias y revisión jurídica
externa. Detalle y fuentes oficiales: [revisión v0.6](REVISION-V0.6-2026-11-26.md).

## Revisión documental 0.7 — 2026-11-28

La revisión v0.7 conserva los assets v0.6 que ya respondían en staging y genera
una nueva ruta versionada para los cuatro borradores. Los términos explicitan
que el POS no verifica edad ni bloquea una venta de bebidas alcohólicas; se
contrastó con [Ley 124 de 1994, art. 1](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=291),
[Decreto 120 de 2010](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=38680)
y [Ley 1801 de 2016, art. 38](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=80538).
La política, el aviso y el anexo no cambian sustantivamente en este corte; su
versión se incrementa para mantener el bundle homogéneo.

Al registrar el primer corte, estos assets v0.7 aún no se habían desplegado.
Una revalidación posterior confirmó su despliegue solo en staging. No se
habilitó aceptación ni se publicaron en producción.

## Revisión documental 0.8 — 2026-11-28

La v0.8 incorpora la precisión aprobada en ADR-SAAS-110: para los casos nuevos,
el plazo de quince días hábiles de respuesta parte de la recepción verificable
del reclamo completo; los expedientes históricos mantienen sus vencimientos.
Los cuatro assets v0.7 permanecen intactos y el bundle v0.8 tiene fuentes,
descargas y hashes UTF-8/LF verificados por prueba automatizada.

El bundle `dusema-pos-2026-11-v0.8` sigue en `PREPARACION`, con los cuatro
documentos en `BORRADOR`. Después de esta revisión documental se desplegó solo
a staging mediante `build-2026-11-28-002` (fuente `485970a`); no se desplegó a
producción ni se habilitó aceptación. El smoke autenticado sintético en staging
pasó y está documentado en
[`REVALIDACION-GATES-PR706-2026-11-28.md`](evidence/REVALIDACION-GATES-PR706-2026-11-28.md).
Esta revisión no es aprobación jurídica. Siguen abiertos los gates de exactitud
factual, contratos/canales de proveedores, contacto/canal para exportación,
supresión y conservación reales, ADR-SAAS-109 e IAM productivo. El ruleset activo
de `main` exige cero aprobaciones de GitHub; la aprobación jurídica/factual de
los documentos sigue pendiente.

## Revalidación de cierre — 2026-11-28 07:32 UTC

Staging sirve v0.8 desde `485970a`; rutas y hashes canónicos coinciden, y el
E2E sintético de reclamos pasó 2/2. Producción continúa con rutas heredadas; no
se publicó ni se habilitó aceptación. La telemetría de Storage registra 20
accesos históricos concedidos exclusivamente por ACL; una revisión agregada no
halló grants públicos entre 7 objetos activos, pero no atribuyó las solicitudes
históricas. Además, un principal de usuario fuera de IAM tiene `OWNER` en los 7
objetos activos; su identidad se omitió y el acceso no se revocó. Tampoco se
halló configuración explícita de Data Access audit logs para Storage. Detalle
en la [revalidación ACL Storage](evidence/REVALIDACION-ACL-STORAGE-2026-11-28-0758Z.md).
Consulta la [revalidación operativa y de seguridad](evidence/REVALIDACION-CIERRE-2026-11-28-0732Z.md)
y el [ADR-SAAS-111 propuesto](../../ADR-SAAS-111-acceso-acls-storage.md).

## Revalidación de staging — v0.9, 2026-11-28

El rollout `build-2026-11-28-005` sirvió el commit `a9d0b5a` en staging con
100 % del tráfico; CI `46148192083` terminó en verde. Las cuatro rutas legales
responden 200 como `BORRADOR`, y los hashes remotos de `/legal/v0.9/` coinciden
con los archivos del bundle. El smoke autenticado sintético pasó 2/2. La
evidencia completa está en
[`ROLLOUT-STAGING-LEGAL-PR706-A9D0B5A-2026-11-28.md`](evidence/ROLLOUT-STAGING-LEGAL-PR706-A9D0B5A-2026-11-28.md).

La staging no publica los textos como vigentes ni habilita aceptación real.
Producción no recibió cambios en esta validación. La revisión jurídica,
exportación y supresión con datos reales, validación de proveedores y los gates
de IAM/Storage siguen abiertos; consulta la [matriz de auditoría](MATRIZ-AUDITORIA-2026-11-27.md)
y la [revalidación de cierre](evidence/REVALIDACION-CIERRE-2026-11-28-0732Z.md).

## Borrador v0.10 — 2026-11-28

La v0.10 crea una nueva ruta para preservar sin cambios los cuatro assets v0.9
ya servidos en staging. Corrige en la política la afirmación de que las 106
previews de Vercel fueron retiradas: fueron inventariadas, no eliminadas; el
alias público histórico fue el que se retiró. Se incorpora además evidencia
estática acotada del repositorio ligado a `saa-s-web`, sin afirmar un destino
de API runtime ni un flujo de datos no comprobados. Los cuatro documentos y el
bundle continúan `BORRADOR/PREPARACION`; esta actualización no es aprobación
jurídica, publicación ni autorización de aceptación real. v0.10 fue desplegada
solo a staging en el rollout documentado en
[`ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md`](evidence/ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md).
Las páginas públicas de staging, los cuatro hashes y el smoke visual autenticado
de Backoffice (2/2) se verificaron después del rollout; no hubo despliegue ni
cambios en producción.
La matriz documento por documento de redacción, validación, aprobación,
publicación y aceptación está en la [revisión v0.10](REVISION-V0.10-2026-11-28.md).
La v0.11 corrigió una referencia histórica de versión en los plazos de
conservación y conserva los assets v0.10 como snapshot inmutable. Se desplegó
solo a staging desde `8e0f798`; las cuatro rutas públicas y sus hashes se
verificaron. Sigue como borrador y no está habilitada para aceptación. Producción
no recibió cambios. Detalle en la [revisión v0.11](REVISION-V0.11-2026-11-29.md)
y en la [evidencia del rollout](evidence/ROLLOUT-STAGING-LEGAL-PR706-8E0F798-2026-11-29.md).
La revalidación anterior del PR está en
[`ESTADO-PR706-2026-11-29.md`](evidence/ESTADO-PR706-2026-11-29.md).

## Revisión jurídica interna y borrador v0.12 — 2026-11-29

La revisión interna consultó fuentes oficiales actualizadas y corrigió el
reembolso por retracto a la interpretación de la Sentencia C-192 de 2026. También
incorporó el reporte de incidentes a la SIC dentro de quince días hábiles cuando
se configure el supuesto del Título V de la Circular Única; no equivale a una
regla general de aviso a titulares. El
anexo, el procedimiento y el manual incorporan una posición prudente sobre la
Ley 2573: las ventas a crédito de Diana pueden quedar cubiertas; el POS no es el
acreedor ni tiene una integración observada con operadores de información, y
no se debe automatizar el reinicio de cobros. La descripción de los artículos
8–10 de este corte fue supersedida por la lectura de C-413/25; véase el corte
v0.13, que también precisa las obligaciones del artículo 5.

Los cuatro textos del bundle suben a `0.12`, con snapshots nuevos en
`public/legal/v0.12/`; `0.11` permanece inmutable. Los documentos siguen
`BORRADOR`, el bundle permanece `PREPARACION`, y se retira la fecha objetivo de
publicación del 15 de diciembre. El detalle, niveles de certeza y fuentes están
en el [informe jurídico interno](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md)
y la [revisión documental v0.12](REVISION-V0.12-2026-11-29.md). Esto no activa
aceptaciones reales ni certifica producción, exportación, supresión o correo.

## Revisión complementaria y borrador v0.13 — 2026-11-29

La v0.13 añade el término especial de diez días hábiles para dar trámite a
solicitudes de personas suplantadas, el acceso a documentos sin exigir denuncia
penal conforme a C-413/25, y las obligaciones condicionadas de investigación,
reporte a DIAN y denuncia por discrepancias cuando correspondan. La Corte
aclara que el parágrafo 3 del artículo 5 contiene un yerro de referencia: donde
el texto publicado dice numeral 3, debe entenderse numeral 4. La guía diferencia
el trámite especial de diez días de la resolución de reclamos de Ley 1266
(quince días, prorrogables por ocho cuando aplique) y conserva ambos controles
sin tratarlos como plazos idénticos. No presenta la cautela operativa como
interpretación vinculante.

La Carta Circular 77 de la SFC, de 18-11-2026, compila orientaciones para sus
entidades vigiladas; no es el protocolo general conjunto previsto en el
parágrafo 1 ni resuelve el alcance de los comercios no vigilados. La ley dio a
las autoridades seis meses desde su expedición para reglamentar los protocolos;
al corte, esa ventana aparece transcurrida, pero la búsqueda oficial no permite
afirmar que no exista otra publicación ni declarar incumplimiento. Para la
vigencia general, el Diario Oficial fecha la publicación el 20-05-2026 y el
artículo 52 de la Ley 4 define la promulgación por esa fecha; el cómputo más
sólido del artículo 13 arroja 20-11-2026. El radicado CRC 2026539543 dice
19-11-2026 y no explica esa diferencia; al 29-11 la ley ya estaba vigente bajo
cualquiera de los dos cómputos. Las demás obligaciones vigentes no quedan
suspendidas por esta discrepancia.
Los cuatro documentos continúan `BORRADOR` en `PREPARACION`; v0.12 permanece
como snapshot inmutable. El estado posterior del rollout v0.13 a staging está
registrado en la sección siguiente. Véanse la [revisión v0.13](REVISION-V0.13-2026-11-29.md) y el [informe interno](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md).

## Decisión técnica posterior — 2026-11-28

ADR-SAAS-109 fue aceptado para implementación sintética de la facultad dedicada
de gobierno del contacto. Esa aceptación no habilita contactos reales, correo
externo, exportación/supresión ni producción. ADR-SAAS-111 sobre ACL de Storage
continúa propuesto. La revisión jurídica y los gates operativos de salida siguen
abiertos.

## Hallazgo inicial registrado en v0.13 — supersedido por v0.14

La Ley 2573 tiene vigencia general desde noviembre de 2026. Aplicando que la
promulgación es la publicación del Diario Oficial del 20 de mayo, el cómputo más
sólido del plazo del artículo 13 lleva al 20 de noviembre; el radicado oficial
2026539543 de la CRC informa el 19 de noviembre. Se conserva como interpretación
razonable y discrepancia de fuentes, no como fecha incontrovertible. El POS
registra ventas Bodega a crédito y abonos, pero no
tiene un proceso específico para disputas de deuda por suplantación. La
Sentencia C-413/25 condicionó los artículos 8 y 9: si el negocio queda cubierto,
debe formular su denuncia dentro del mismo plazo de veinte días hábiles; cuando
se presentan denuncia y soportes, la suspensión sigue hasta decisión judicial
penal (incluido archivo de indagación) o civil que defina la obligación. Si el
cliente no presenta soportes, el artículo 8 permite valorar la reanudación; el
POS no debe hacerlo automáticamente. La Corte también precisó que el negocio
puede exonerar si su propia verificación encuentra elementos de suplantación,
pero no declarar que no existió.

La primera redacción v0.13 calificó a Diana como potencialmente cubierta por
prudencia. La relectura del Concepto 2026159628-004 de la SFC y de los artículos
1, 5, 7 y 8 llevó a retirar esa inferencia: vender a crédito no permite afirmar
por sí solo cobertura, y no tener integración visible con operadores tampoco
permite excluirla categóricamente. La conclusión vigente es incertidumbre
normativa e información factual pendiente. El historial de la revisión y la
precaución operativa están en la [evaluación detallada](evidence/REVISION-LEY-2573-VENTAS-CREDITO-2026-11-29.md)
y la [revisión jurídica v0.14](REVISION-V0.14-2026-11-29.md).

## Revisión jurídica v0.14 — 2026-11-29

La v0.14 corrige los términos, política y anexo para no presentar la cobertura
de Ley 2573 como determinada. Ante una alegación concreta, el procedimiento
recibe y conserva evidencia, clasifica el alcance y permite pausar solo la
cobranza discutida como medida preventiva mientras se revisa; esa pausa no se
declara deber legal confirmado para Diana. Si se determina cobertura, el negocio
aplica los deberes legales correspondientes con revisión humana.

La revisión también coteja los términos públicos actuales de Firebase/Google y
Vercel. El plan Vercel observado era Hobby; sus términos permiten model training
para el contenido y restringen Hobby a uso personal/no comercial, mientras el
DPA público indica cobertura Pro/Enterprise. No se encontró evidencia de que
datos personales de tenants se hayan enviado allí: es riesgo factual y
contractual no resuelto, no incidente confirmado. Los términos Google se
declararon aceptados online, pero la cuenta, versión aplicable y ubicaciones no
se verificaron. Véase el [informe interno v0.14](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md).

El bundle de aquella revisión permaneció `PREPARACION`, los cuatro documentos
`BORRADOR`, y ADR-SAAS-113 siguió propuesto. Posteriormente, la v0.14 se sirvió
en staging y el smoke de #706 la verificó; producción no cambió. La v0.15,
incorporada en este PR, aún no se ha desplegado. No se activó aceptación ni se
exportaron/borraron datos reales. El estado actual del PR y de los gates está en
el [cierre jurídico-operativo](CIERRE-JURIDICO-OPERATIVO-2026-11-29.md).

## Actualización v0.15 — 2026-11-29

La v0.15 conserva los cuatro documentos como borradores y el bundle en
`PREPARACION`. Corrige la dirección principal indicada en el RUT: no la llama
canal de notificación judicial ni afirma que esté habilitada para recibir
solicitudes. Normaliza el teléfono y elimina una referencia obsoleta a v0.13 en
la política. No cambia las conclusiones normativas ni autoriza publicación,
aceptación o despliegue. La v0.14 de staging se conserva como evidencia del
smoke ya realizado; no se repite ese recorrido por esta corrección editorial.

## Rollout v0.13 en staging — 2026-11-29

Después de que el CI del SHA `c52e1b18f9db944b59e40239bf12a802cce34c25`
terminó en verde, se desplegó ese commit únicamente al backend `micafe-pos` de
`micafe-pos-staging`. El rollout `build-2026-11-29-002` terminó
`SUCCEEDED`; las cuatro rutas públicas respondieron 200 y mostraron v0.13 como
borrador. El smoke autenticado de esta versión no se pudo realizar porque no
había una ventana Edge accesible en la sesión.

Producción no cambió: `/terminos` sigue respondiendo sin versión identificable
y las otras tres rutas legales continúan en 404. La evidencia de rollout,
fuente, checks y límites está en
[`ROLLOUT-STAGING-LEGAL-PR706-C52E1B1-2026-11-29.md`](evidence/ROLLOUT-STAGING-LEGAL-PR706-C52E1B1-2026-11-29.md).
El bundle sigue en `PREPARACION`, los documentos siguen en `BORRADOR`, y no se
habilitó aceptación contractual.

## Actualización v0.16 — 2026-11-29

Los cuatro borradores y el bundle interno incorporan evidencia de regiones y
servicios observados en Google Cloud/Firebase, los límites de `GLOBAL_ACCESS`,
el uso potencial de Vercel por `saa-s-web` (producto laboral separado) y los
canales de privacidad que aún no están probados. El detalle está en el
[inventario operativo de proveedores](evidence/INVENTARIO-PROVEEDORES-2026-11-29.md).
No se leyeron secretos, contenido de clientes, buzones ni bases de datos; no se
envió correo, no se cambió el plan de Vercel y no se tocó producción. La v0.16
sigue como `BORRADOR`; no se habilita aceptación.

## Revisión contractual adicional de Google — 2026-12-03

La revalidación oficial identificó una obligación condicional del Google Cloud
Platform Terms, sección 3.6, sobre contenido de terceros y avisos públicos. El
uso de Dusema POS podría entrar en ese supuesto por facilitar el registro y
gestión de ventas; la aplicación a un POS que documenta ventas presenciales no
está definida expresamente por Google. Hasta aclararlo, el borrador y el release
deben conservar este gate: política pública de contenido prohibido, canal de
avisos que se monitoree y atención oportuna si corresponde. El contacto Gmail
manual no se probó y no se afirma recepción verificada. Véase la
[revalidación v0.17](REVISION-V0.17-2026-12-02.md). La publicación y aceptación
siguen desactivadas; esta nota no modifica los documentos públicos ni producción.
## Instantánea histórica posterior a PR #714, anterior a #709 — 2026-12-03

Esta fotografía corresponde al intervalo entre los merges de #714 y #709. No
describe el estado posterior al corte coordinado de #709. Sus datos y límites
se conservan como historial en [preflight posterior a #714](evidence/PREFLIGHT-LEGAL-PRODUCCION-2026-12-03.md)
y [evidencia del rollout](evidence/ROLLOUT-PRODUCCION-LEGAL-PR714-2026-12-03.md).

## Reconciliación actual posterior a PR #709 — 2026-12-03

PR #709 quedó integrado por squash en `main@4e7250e21c8aa6460bc45d2309bd1d20f7cbab54`.
El corte productivo coordinado incorporó sus Rules y el codebase `saas-legal`
con identidad runtime dedicada; App Hosting sirve las páginas legales como
v0.17 `Borrador · no exigible`. El bundle continúa en `PREPARACION`, no hay
aceptación registrada de Diana y no se habilitó la recepción pública real de
reclamos. La habilitación técnica no vuelve vigentes los textos.

El smoke integral de ADR-SAAS-116 en staging pasó 11/11 escenarios con fixtures
sintéticos el 2026-12-03 sobre el candidato `9e6bd872f412c44941df2f69fb2ab1e11b5f3400`.
Es evidencia histórica: PR #718 cambió después las Functions de reclamos. El
smoke de transición de #718 pasó con fixtures y limpieza comprobada; cubrió
recepción directa y promoción en los modos de política, pero no repitió los
once escenarios de ADR-SAAS-116. Ninguno es un smoke autenticado de producción.
El backend
`cambiarFacultadesOperadorSaas` se actualizó de forma puntual para admitir la
nueva facultad; todavía no se asignó a ningún operador.

El inventario IAM read-only del 2026-12-03 encontró 131 Functions activas: 16
`saas-legal` usan una identidad dedicada y 115 siguen en la cuenta Compute
predeterminada con `roles/editor`; además, seis jobs de Scheduler usan esa misma
cuenta. No se retiró `roles/editor`. Detalle: [inventario IAM actual](evidence/IAM-RUNTIME-PRODUCCION-READONLY-2026-12-03.md).
Las conclusiones de contenido, hechos pendientes y límites de publicación están
en la [reconciliación v0.17](RECONCILIACION-LEGAL-V0.17-2026-12-03.md).

### Verificación posterior al merge de PR #718 — 2026-12-04

La lectura de App Hosting confirma que el merge de #718 activó su rollout
automático: `build-2026-12-04-001` terminó `READY` con fuente
`main@1ab86be3e33f065ce29f0e884e49f528becb72cb`; la revisión
`micafe-pos-build-2026-12-04-001` sirve el 100 % del tráfico. No se desplegaron
Functions ni Rules en ese corte. La publicación jurídica permanece desactivada:
los documentos visibles siguen identificados como `Borrador · no exigible`.
