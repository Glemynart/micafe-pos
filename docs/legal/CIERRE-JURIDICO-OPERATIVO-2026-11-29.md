# Cierre jurídico, operativo y de seguridad — Dusema POS

**Corte:** 29 de noviembre de 2026  
**Alcance:** `G-SAAS-02 → M2 → E2.2`; revisión del PR #706.  
**Naturaleza:** investigación jurídica interna y revisión de evidencia técnica. No es concepto vinculante, dictamen externo ni certificación integral.

## Dictamen ejecutivo

Dusema puede seguir preparando sus textos, pero **no recomiendo publicarlos como
versiones definitivas ni activar aceptación contractual en producción todavía**.
Los cuatro borradores quedaron alineados en v0.15 y corrigen hechos verificables
del RUT; conservan `BORRADOR` y el bundle `PREPARACION`. La operación real aún
no permite respaldar compromisos sobre canales de atención, proveedores,
entrega/exportación, supresión y copias.

El producto no es automáticamente responsable de todo dato que aloja ni queda
exento por llamarse encargado: el rol se asigna por finalidad y operación. Para
los créditos de Diana, ella es quien vende, fija plazos, recibe abonos y decide
la cobranza. Dusema registra el flujo por instrucciones del negocio; no se
encontró que decida esos créditos ni que reporte a centrales. La incertidumbre
de la Ley 2573 para comercios no vigilados impide afirmar categóricamente que
Diana está cubierta o excluida. El POS no debe automatizar esa clasificación.

## 1. Revisión jurídica y posición

| Régimen | Conclusión aplicada al producto |
|---|---|
| Ley 1581 de 2012 y Decreto 1074 de 2015 | Aplican al tratamiento de datos personales. Dusema es responsable para los fines propios de cuenta SaaS, contratación, seguridad, facturación y soporte que determine; es encargado al alojar y tratar datos del negocio por instrucciones. Diana/el negocio es responsable de informar y atender a compradores, empleados, vendedores y proveedores cuya información carga. Las etiquetas contractuales no sustituyen el análisis real. |
| Ley 1266 de 2008 y Ley 2157 de 2021 | Una cartera dentro del POS es tratamiento de datos personales y exige protección bajo Ley 1581. El registro interno de saldo no convierte, por sí solo, a Dusema en acreedor ni demuestra que sea fuente u operador de información. Si Diana reporta/consulta externamente, o Dusema empieza a administrar y poner datos de obligaciones a disposición de usuarios/terceros, hay que reclasificar el flujo, los roles y los avisos antes de activarlo. |
| Ley 2573 de 2026 | Al 29-11-2026 la vigencia general ya se cumple bajo los cómputos oficiales de 19 o 20 de noviembre. Su frase “demás establecimientos comerciales con esta competencia” no delimita a los comercios no vigilados. La SFC consideró relevante la calidad de fuente para los artículos 7 y 8 en el contexto consultado y trasladó la duda general a la SIC; no resolvió el caso de Diana. Ella concede plazo comercial, pero no se verificó si comparte datos de deudores con terceros. Conclusión: incertidumbre normativa más hecho pendiente. Como control prudencial, el negocio puede pausar solo el cobro disputado mientras clasifica un caso; no presentar esa pausa como deber confirmado ni reanudar automáticamente por reloj. |
| Ley 2300 de 2023 | Sus límites de cobranza aplican cuando la comunicación y la relación concreta están en su ámbito. Diana, como acreedora/gestora, debe evaluar sus canales y horarios; si Dusema llegara a cobrar por encargo, asumiría obligaciones acordes con esa actividad. El código revisado no muestra que Dusema cobre las cuentas de las tiendas. |
| Ley 527 de 1999 | La contratación y aceptación electrónica pueden dejar evidencia válida si el método permite atribución, integridad y consulta. Una casilla no prueba automáticamente firma digital ni facultades de representación. El flujo de #706 guarda versión/hash y recibo, lo que mejora trazabilidad, pero la identidad y autoridad del administrador deben comprobarse en el contrato particular. |
| Ley 1480 de 2011, Ley 2439 de 2024 y C-192 de 2026 | Aplican si existe relación de consumo; una tienda que compra para reventa no es necesariamente destinataria final. Se debe evaluar cada relación. Cuando haya retracto aplicable, la decisión de C-192 fija 15 días calendario como máximo para la devolución en los supuestos examinados. |
| RNBD (Decreto 90 de 2018) | El RUT suministrado identifica al prestador como persona natural. En ese supuesto no se identifica obligación de inscripción bajo el alcance registral descrito para sociedades/ESAL que superen el umbral de activos y entidades públicas; no desaparecen los demás deberes de Ley 1581. Revaluar si una persona jurídica distinta presta el servicio o decide el tratamiento. |

La [Ley 1581](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981)
y el [Decreto 1074](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608)
delimitan los deberes de responsables y encargados; el análisis por finalidad
es consistente con la [Sentencia C-468 de 2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-468-25.htm).
Para el alcance incierto de la Ley 2573 se contrastaron su
[texto oficial](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2573_2026.htm),
la [Sentencia C-413 de 2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm)
y el [Boletín Jurídico 124 de la SFC](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
La Ley 1266 y la [Ley 2157](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246)
deben revisarse de nuevo antes de cualquier consulta o reporte a operadores.
También se consultaron las leyes [2300](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990),
[527](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276),
[1480](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306),
[2439](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116)
y la [Sentencia C-192 de 2026](https://www.corteconstitucional.gov.co/relatoria/2026/c-192-26.htm).

La política debe estar escrita o disponible electrónicamente y tener el
contenido reglamentario exigido; la
[SIC resume ese requisito](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/politicas-de-tratamiento-de-datos-personales).
No existe una regla general que exija que cada usuario acepte todos los
términos antes de iniciar sesión: el aviso/política deben presentarse en el
contexto de recolección; el contrato lo acepta quien tenga facultad; la
autorización personal, si es la base aplicable, requiere manifestación
informada y específica del titular o representante legitimado. Una aceptación
empresarial no autoriza por sí sola el tratamiento de los compradores de Diana.

Las obligaciones tributarias y contables de Diana por ventas, cartera, recibos
y conservación de soportes le corresponden al negocio. El POS ayuda a registrar
información; no sustituye factura electrónica DIAN, asesoría contable ni
calificación jurídica del cliente como consumidor.

## 2. Documentos corregidos

Los cuatro documentos y los assets públicos versionados se sincronizaron como
**v0.15**. Se corrigió la descripción de la dirección: el RUT acredita la
dirección principal declarada, pero no que sea canal probado de notificación
judicial o de recepción de solicitudes. Se normalizó el teléfono y la política
ya no se refiere a v0.13 como si fuera la versión actual.

| Documento | Estado | Control |
|---|---|---|
| [Términos](terminos-servicio.md) | `BORRADOR 0.15` | Contrato, plan y precio particulares requieren aceptación por representante con facultad; no son vigentes. |
| [Política](politica-tratamiento.md) | `BORRADOR / PREPARACIÓN 0.15` | Informa roles, finalidades, derechos y conservación propuesta; canales y operación todavía deben probarse. |
| [Aviso y autorización](aviso-autorizacion.md) | `BORRADOR / PREPARACIÓN 0.15` | No registra consentimiento; una autorización personal debe mantenerse separada del contrato SaaS. |
| [Anexo de tratamiento](anexo-tratamiento.md) | `BORRADOR 0.15` | Plantilla; no acredita acuerdo de transmisión aceptado por Diana ni ficha particular completa. |

El [bundle](../../lib/legal/legal-bundle.ts) queda en `PREPARACION`; sus
SHA-256 UTF-8/LF se reconcilian en `public/legal/v0.15`. No se cambió a
`PUBLICADO` o `EXIGIBLE`. La v0.14 continúa como historial y es la versión
incluida en el smoke autenticado ya realizado en staging.

## 3. Responsabilidades

| Actividad | Dusema POS | Negocio cliente / Diana |
|---|---|---|
| Cuenta, contrato SaaS, seguridad, soporte y facturación propios | Responsable de sus finalidades y deberes; debe probar canales y controles. | Entrega datos de representantes legítimos y conserva contrato/oferta. |
| Clientes, ventas, saldos, pagos y proveedores cargados por tenant | Encargado por instrucciones; conserva deberes propios de seguridad y cooperación. | Responsable de finalidades, base jurídica, avisos, exactitud, derechos y decisiones comerciales. |
| Crédito semanal, plazo extendido y recaudo | Herramienta de registro; no concede el crédito según el código revisado. | Vendedora/acreedor: define el cupo o plazo, soportes, abonos, cobranza y respuesta al deudor. |
| Suplantación/Ley 2573 | Mantener plataforma y asistir según instrucciones lícitas; no decide cobertura, deuda ni denuncia del negocio. | Evalúa cada caso y su ámbito; si aplica, cumple sus plazos y actuaciones. La cobertura de comercio no vigilado está sin resolver. |
| Centrales de riesgo | No hay integración identificada; no habilitar por analogía. | Si reporta o consulta, documenta el régimen, autorizaciones, contratos y procesos aplicables. |
| Incidente | Investiga, contiene y cumple sus reportes propios; informa al negocio cuando afecte datos que procesa por su cuenta. | Evalúa afectación a sus titulares y sus comunicaciones. La SIC señala reporte dentro de 15 días hábiles en los supuestos de su Circular Única, también para ciertos responsables no inscritos en RNBD y encargados ([SIC](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/cumplimiento-de-la-obligacion-del-reporte-de-incidentes-de-seguridad)). |
| Terminación/salida | Verifica autoridad, alcance y retenciones; entrega y suprime solo en proceso probado. | Instruye entrega, destinatario y conservación/supresión lícitas. |

## 4. Proveedores y datos

| Proveedor/superficie | Datos/rol observado | Estado y limitación |
|---|---|---|
| Google Firebase / Google Cloud | Auth, Firestore, Functions, App Hosting, Storage, logs y algunos flujos de Messaging; servicios centrales del POS. | El prestador informó aceptación online, sin contrato separado. No se obtuvo una constancia independiente de cuenta/versión ni mapa de ubicación completo por servicio. Los términos son distintos por producto; no se afirma residencia única en Colombia. Google publica subencargados y condiciones en [Firebase](https://firebase.google.com/terms), [Firebase Privacy](https://firebase.google.com/support/privacy/), [Firebase DPA](https://firebase.google.com/terms/data-processing-terms), [Google Cloud DPA](https://cloud.google.com/terms/data-processing-addendum/) y [subprocesadores](https://cloud.google.com/terms/subprocessors). |
| Vercel | Equipo Hobby; `saa-s-web` sirve una aplicación separada de gestión laboral/educativa; deployments históricos de `cafeatrato`. | No hay prueba de que datos personales del POS hayan llegado allí. La URL API de runtime no se inspeccionó. Hobby limita el uso a personal/no comercial y sus términos permiten usos de contenido para mejora/modelos; el DPA publicado cubre Pro/Enterprise ([Terms](https://vercel.com/legal/terms), [DPA](https://vercel.com/legal/dpa)). No se cambió el plan ni se borraron artefactos. No usarlo para datos comerciales del POS hasta resolver plan, flujo y retención. |
| Gmail personal | Correo declarado de contacto. | No se conectó ni probó; no hay envío/recepción efectiva acreditada. Sin dumps, credenciales ni expedientes por correo. |
| Wompi, Make.com, Maps, Fonts/otros enlaces | Código heredado o condicional con posibilidad de pasar datos de reserva/eventos o datos del navegador. | Configuración/activación y contratos no fueron confirmados. No se presentan como subencargados activos confirmados del POS; inventariar por entorno antes de habilitarlos. |
| GitHub | Código y colaboración; repositorio público. | No guardar datos, archivos de exportación, tokens ni expedientes de clientes en el repositorio o issues. DPA público no prueba cobertura de la cuenta/producto concreto. |

La [Ley 1581](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981)
y el Decreto 1074 exigen especificar las transmisiones y deberes de encargado;
la lista de proveedores deberá ser por producto, región y flujo, no una
afirmación de que todos procesan la misma información.

## 5. Exportación, supresión y conservación

**No existe certificación de salida real.** Se acreditaron pruebas sintéticas
locales/Emulator y flujos sintéticos de staging. El mapeo técnico clasifica las
48 colecciones raíz observadas, pero no se leyeron sus datos reales ni se
descargaron archivos de tenants. La prueba de esquema/allowlist no acredita que
cubran toda la historia de todas las empresas, subcolecciones o contenidos.
`productionExportCertified` continúa `false`.

ADR-SAAS-106 aceptó un enlace de aprobación de un solo uso a contacto previamente
verificado; permite solo implementación y pruebas sintéticas. No se probó un
proveedor externo que envíe y confirme entrega ni se verificó el contacto
representante de Diana. No existe solicitud real validada para autorizar un
paquete. Por ello, no generar ni entregar una exportación real.

ADR-SAAS-101 habilita supresión por categorías solo en Emulator y con fixtures.
Bloquea identidades compartidas, retenciones/holds o alcance ambiguo; preserva
ledger y pruebas que no se pueden destruir por defecto. No se borró nada real.
Tampoco se probó restaurar una copia y reaplicar supresiones.

Metadatos observados en producción: Firestore en `southamerica-east1`, copias
diarias con 35 días de retención; Storage con soft delete de 7 días; logs
`_Default` 30 días y `_Required` 400 días; TTL Firestore por defecto sin
políticas configuradas en la consulta. Esas son superficies distintas; no
prometer purga inmediata en backups ni conservación uniforme. Las copias
requieren al vencimiento su expiración y no eliminan datos de otros sistemas.
La [guía oficial de backups Firestore](https://firebase.google.com/docs/firestore/backups)
confirma que las copias persisten hasta vencimiento o borrado. Ley 962 art. 28
y Código de Comercio art. 60 pueden exigir diez años para libros/papeles
comerciales concretos; ese plazo no se extiende automáticamente a toda cuenta,
PII o telemetría ([Ley 962](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=17004)).

## 6. IAM y Storage

### IAM de Functions

La lectura productiva del 27-11 encontró **117/117 Functions** con la cuenta
Compute predeterminada y `roles/editor`. También se observaron seis jobs
Cloud Scheduler con esa identidad; el inventario global no se completó porque
las APIs de Compute/Cloud Asset Inventory no estaban disponibles. No retirar
Editor globalmente ni cambiar producción con esta evidencia parcial.

El piloto `saas-legal` de staging ya usa
`saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com` y rol
personalizado acotado. El candidato actual tiene cinco Functions legales con
esa identidad; el smoke 4/4 pasó contra staging. Esto comprueba el codebase
legal, no toda la plataforma.

**Plan recomendado:** (1) inventariar runtimes, Scheduler y dependencias por
codebase y API; (2) mapear permisos efectivos con mínimo privilegio, usando
Policy Simulator/Policy Analyzer cuando estén disponibles; (3) probar un
codebase independiente en staging, incluidos permisos positivos/negativos,
rotación, logs y rollback; (4) migrar producción una identidad/codebase por
corte aprobado, con canary y rollback verificado; (5) retirar Editor compartido
solo cuando no queden consumidores. La producción sigue sin cambios.

### Firebase Storage y ADR-SAAS-111

Producción tiene `uniformBucketLevelAccess=false`. En los 24 meses previos se
registraron 20 accesos concedidos exclusivamente por ACL sin identidad/objeto
atribuible; los siete objetos activos inspeccionados no tenían grants públicos,
pero no se puede generalizar esa muestra. El Data Access audit log de Storage
no estaba configurado. Staging **no tiene bucket Firebase de aplicación**;
solo existen buckets auxiliares de Functions/provisioning. No se creó bucket
ni se ejecutó el test ACL/UBLA. ADR-SAAS-111 sigue `Propuesto`.

La validación preparada requiere un bucket Firebase de staging aislado, datos
syntéticos y las mismas rutas, Rules e identidades; probar lecturas/escrituras
por Firebase SDK, acceso IAM/ACL, aislamiento entre tenants, activos públicos
intencionales, borrado/restauración, logs y rollback. No reutilizar buckets de
artefactos. UBLA elimina ACL y se vuelve irreversible tras 90 días; no
habilitarlo en producción hasta explicar los accesos ACL y completar pruebas
([documentación Google](https://docs.cloud.google.com/storage/docs/uniform-bucket-level-access)).
Crear un bucket es una escritura remota y permanece pendiente de aceptación del
ADR y autorización operativa.

## 7. Vercel

El servicio POS de producción está en Firebase App Hosting; #704 deshabilitó
nuevos despliegues Git de Vercel para ese proyecto, pero no borra artefactos
históricos. `saa-s-web` es otra aplicación; su servidor obtiene `API_URL` o
`NEXT_PUBLIC_API_URL`, usa PostgreSQL y no contiene referencias estáticas a
Firebase/POS. Sin leer secretos, no se pudo probar el destino del API ni la
relación comercial. No hay evidencia de que datos personales del POS lleguen a
Vercel, tampoco evidencia suficiente para descartarlo en runtime.

La cuenta Hobby está bajo términos de uso personal/no comercial; el DPA público
no incluye Hobby. Recomendación: mantener separado el proyecto educativo, no
poner datos de tenants en Vercel Hobby y decidir si `saa-s-web` es comercial;
si sí, migrar a servicio compatible o resolver términos/DPA por un mecanismo
autorizado. No se cambió el plan, no se generaron consumos y no se tocaron
deployments. Revisar también retención y protección de previews históricos.

## 8. PR #706 y evidencia técnica

Consulta GitHub al iniciar este cierre: #706 estaba `OPEN`, no era draft y
`mergeStateStatus=CLEAN`; HEAD `2b9a5b3252b45b60837b31c553461c7c67e2fae8`. El check requerido
`Tipos y pruebas` reporta `SUCCESS` (run 46288038270). No hay reviews ni
solicitudes de revisor; el único comentario visible es automático de Vercel, sin
revisión humana pendiente. El smoke de staging reporta 4/4; Emulator 20/20; el
bundle 9/9 para la versión v0.14 que estaba desplegada. Producción no cambió.

Este cierre introduce la v0.15 y por eso invalida el hash del bundle anterior.
`npm run test:legal-bundle` se ejecutó después del cambio: **9/9 PASS**, incluidas
fuente, asset y huellas históricas. No se repetirán E2E autenticados o el
recorrido de staging, porque los cambios son documentales y no alteran runtime;
el informe del PR debe diferenciar el smoke
4/4 de v0.14 del candidato v0.15 aún no desplegado. Tras actualizar este PR, CI
debe pasar para el nuevo HEAD. No se hace merge en este corte.

## Decisiones/gates que siguen abiertos

1. **Contacto y canales:** confirmar disponibilidad real y recepción supervisada
   de correo/teléfono/dirección antes de publicar canales de derechos. El RUT
   acredita dirección principal declarada, no una oficina ni una recepción
   postal probada.
2. **Diana / crédito:** documentar si consulta o reporta cartera a terceros,
   cómo valida identidad y cómo cobra; resolver por hechos la cobertura de Ley
   2573 sin convertir la incertidumbre en una promesa del POS.
3. **Proveedores:** obtener por consola la cuenta/versión de los términos Google
   aplicables y mapear regiones; clasificar `saa-s-web` y los conectores
   condicionales. No se puede afirmar aptitud comercial de Vercel Hobby.
4. **Transferencia por cuenta de Diana:** completar y aceptar anexo, instrucciones,
   autoridad representante, categorías, subencargados, destinos y retenciones.
5. **Exportación real:** falta canal/proveedor de entrega probado, contacto
   autorizado verificable e instrucción de exportación vinculada a tenant y
   alcance. Mantener bloqueada.
6. **Supresión:** falta prueba de ciclo de vida completo con sistema vivo,
   identidades, archivos y restauración de copias que reimponga restricciones;
   no borrar datos reales todavía.
7. **IAM prod:** inventario de cargas completo, matriz y simulación antes de
   definir roles por codebase; cualquier cambio de producción es corte autorizado
   aparte.
8. **Storage:** ADR-SAAS-111 propuesto; crear bucket Firebase independiente de
   staging y probarlo antes de decidir UBLA; no tocar el bucket productivo.
9. **Aceptación contractual:** ADR-SAAS-113 sigue `Propuesto`; el guard global no
   existe. Antes de poner términos como exigibles, resolver autoridad única,
   excepción de soporte/derechos, altas nuevas y transición notificada de
   clientes actuales. Mantener login y derechos accesibles.
10. **Publicación:** aprobar empresarialmente el texto y hechos por versión,
    publicar rutas coherentes y obtener aprobación contractual por tenant con
    representante autorizado. Ninguna aprobación técnica suple estos pasos.

## Recomendación de publicación

**No activar en producción en este momento.** Continuar #706 como listo para
revisión técnica, mantener la v0.15 como borrador y el bundle en `PREPARACION`.
Después de cerrar los hechos de proveedor/contacto, anexo por tenant, operación
de exportación/supresión y el diseño aprobado de enforcement, hacer un corte de
staging con la versión exacta, verificar rutas/aceptación y entonces preparar
un cambio productivo independiente con autorización específica.

La política informativa y el aviso deben quedar accesibles antes de recolectar
datos mediante los formularios correspondientes, pero eso no exige convertir
todos los textos en contratos exigibles ni bloquear el login con una aceptación
global. Solicitar aceptación contractual solo cuando el contenido esté aprobado,
la versión exacta esté publicada, exista autoridad de representación comprobada
y se presente el acuerdo correcto a cada negocio.

## Addendum operativo v0.16 — 2026-11-29

Este addendum supersede los datos de versión/estado del PR que figuran arriba;
las conclusiones de publicación y los bloqueos que no se cierran aquí siguen
vigentes.

- Los cuatro textos de trabajo ahora son v0.16; siguen marcados como borrador.
  El inventario operativo está en
  [`evidence/INVENTARIO-PROVEEDORES-2026-11-29.md`](evidence/INVENTARIO-PROVEEDORES-2026-11-29.md).
- Metadatos productivos confirman Firestore en Brasil, Auth en EE. UU., recursos
  Functions/Scheduler/Storage y región primaria de App Hosting en Iowa. App
  Hosting usa `GLOBAL_ACCESS`, que permite presencia global de configuración y
  contenido cacheado. No se inspeccionó contenido cacheado ni se afirma que la
  base de datos o todos los datos se repliquen globalmente.
- La entidad, versión y evento de aceptación del contrato Google aplicable a la
  cuenta siguen sin vincularse. Vercel `saa-s-web` es un producto separado;
  sus rutas pueden procesar información laboral si se usan con datos reales,
  pero los destinos de API/PostgreSQL/R2 y el uso efectivo no se verificaron.
  No se extrajeron secretos ni se cambió el plan.
- El correo personal no está conectado ni probado, y el Backoffice de privacidad
  es un registro interno, no un canal público de recepción. Los canales reales
  siguen bloqueando declarar operativo el procedimiento.
- PR #706 permanece abierto y sin merge. Al inicio de este corte el HEAD era
  `42111cc0a03001bf82afc64c2a628cfad8da03f2`, estado `CLEAN`, sin revisiones
  humanas ni solicitudes de revisión; `Tipos y pruebas` estaba en `SUCCESS`
  (run `46322464897`). El smoke autenticado 4/4, Emulator 20/20 y bundle 9/9
  previamente acreditados corresponden al candidato anterior y no se repiten
  por cambios documentales. Tras el push se requiere CI para el nuevo HEAD; el
  smoke de v0.14 no acredita v0.16 desplegada.
- Producción no se modificó. Aceptación contractual, exportación y supresión
  reales siguen deshabilitadas. El registro durable para reaplicar restricciones
  tras restauraciones, el piloto de mínimo privilegio y el bucket de staging
  dependen de sus ADR/preflight; no se cambiaron IAM, bucket o datos reales.

Recomendación vigente: mantener el bundle `PREPARACION`, documentos `BORRADOR`
y aceptación contractual deshabilitada en producción. No hay base suficiente
para declarar cumplimiento jurídico-operativo integral ni para activar los
documentos. La versión 0.16 documenta evidencia y límites conocidos, pero no
cierra los gates de contrato de encargado, canal real de reclamos, salida de
datos, supresión/restauración ni seguridad de infraestructura.

### Fuentes jurídicas y técnicas principales

- [Ley 1581/2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981), [Decreto 1074/2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608).
- [Ley 1266/2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488), [Ley 2157/2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246), [Ley 2573/2026](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_2573_2026.htm).
- [Decreto 90/2018 sobre RNBD](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=85039), [Ley 962/2005, art. 28](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=17004).
- [Ley 2300/2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990), [Ley 527/1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276), [Ley 1480/2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), [Ley 2439/2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116).
- [C-413/2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm), [C-468/2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-468-25.htm), [C-192/2026](https://www.corteconstitucional.gov.co/relatoria/2026/c-192-26.htm), [SFC, Boletín Jurídico 124](https://www.superfinanciera.gov.co/publicaciones/10116313/boletin-juridico-no-124/).
- [Términos Firebase](https://firebase.google.com/terms), [Firebase Privacy](https://firebase.google.com/support/privacy/), [Google Cloud DPA](https://cloud.google.com/terms/data-processing-addendum/), [subprocesadores Google](https://cloud.google.com/terms/subprocessors), [Vercel Terms](https://vercel.com/legal/terms), [Vercel DPA](https://vercel.com/legal/dpa).
- [Google Cloud UBLA](https://docs.cloud.google.com/storage/docs/uniform-bucket-level-access), [Firebase Storage Rules](https://firebase.google.com/docs/storage/security), [Firestore backups](https://firebase.google.com/docs/firestore/backups).
