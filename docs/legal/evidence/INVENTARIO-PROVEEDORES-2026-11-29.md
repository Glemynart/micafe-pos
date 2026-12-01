# Inventario operativo de proveedores — corte 2026-11-29

**Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`  
**Método:** lectura de metadatos de Google Cloud/Firebase y Vercel, revisión de
código fuente y términos públicos. No se leyeron payloads de clientes, logs,
variables secretas, buzones, bases de datos, archivos ni contenido autenticado
de `saa-s-web`. Este inventario no prueba aceptación contractual ni sustituye
un acuerdo de transmisión firmado/aceptado.

## 1. Servicios de producción y datos POS

| Servicio | Función y categorías relevantes | Ubicación/alcance comprobado | Retención/limitación |
|---|---|---|---|
| Firebase Authentication | Inicio de sesión operativo, identificadores de cuenta y credenciales/tokens; datos técnicos de seguridad como IP y agente de usuario según documentación del proveedor. El código del POS usa Firebase Auth y custom tokens. | Firebase declara que Authentication opera exclusivamente desde centros de datos de Estados Unidos. No hay selección regional de Auth en el proyecto. | Google publica que las IP de Auth se conservan unas semanas y que otra información de autenticación se elimina de sistemas activos y backups dentro de 180 días después de iniciar la eliminación del usuario. No se probó este ciclo en una cuenta del proyecto. |
| Cloud Firestore | Datos tenant-aware: negocio, usuarios/roles, clientes, proveedores, catálogo, inventario, ventas, pagos, compras, contabilidad y expedientes legales. | Base de producción `southamerica-east1` (São Paulo, Brasil); staging `us-central1` (Iowa). La ubicación de staging no determina la ubicación de producción. | Backup de producción programado cada 35 días con retención de 35 días; PITR desactivado en el snapshot observado. No se probó una restauración ni la purga completa tras restaurarla. |
| Cloud Functions for Firebase | Operaciones server-side con datos enviados por solicitudes y acceso a Firestore/Auth. | 117 Functions de producción y 69 de staging en `us-central1` (Iowa). En producción las 117 usan la cuenta Compute predeterminada con `roles/editor`; staging tiene 5 Functions legales con identidad dedicada y 64 con la identidad predeterminada. | No se inspeccionaron logs de contenido. El conteo y las identidades son un snapshot de metadatos, no una certificación de mínimo privilegio. |
| Cloud Scheduler | Dispara tareas programadas que invocan servicios de la plataforma. | 6 jobs de producción y 1 de staging en `us-central1`; todos usan la identidad Compute predeterminada según el snapshot. | No se inspeccionó el payload de cada job. Logs de plataforma separados de los backups Firestore. |
| Cloud Storage for Firebase | Archivos del negocio y objetos generados por el POS, sujetos a las rutas usadas por la app. | Bucket Firebase de producción en `US-CENTRAL1` (Iowa). Staging no tiene bucket Firebase de aplicación; tiene buckets auxiliares de Functions/provisioning. | Soft delete configurado por 7 días en producción; `uniformBucketLevelAccess=false`. Se observaron métricas históricas de concesiones solo por ACL sin atribución completa; no se afirma acceso anónimo actual. No se probó borrado/restauración real de archivos. |
| Firebase App Hosting / Cloud Run / Cloud CDN | HTML, assets y ejecución server-side del POS. | Backend de producción y staging con región primaria `us-central1`. Ambos reportan `servingLocality=GLOBAL_ACCESS`: Google indica que configuración y contenido cacheado pueden replicarse a puntos de presencia globales; solicitudes no cacheadas se sirven desde la región principal. | No se inspeccionó qué contenido concreto quedó en caché. La configuración no demuestra replicación de todos los datos tenant. No se puede afirmar residencia exclusivamente regional. |
| Cloud Logging | Metadatos y registros operativos/seguridad. | Buckets globales observados en el proyecto. | `_Default`: 30 días; `_Required`: 400 días. No se leyó el contenido ni se verificó expiración. |
| Firebase Cloud Messaging | Token de dispositivo y notificaciones push opcionales, si el usuario concede permiso y el módulo se usa. | Código del POS contiene obtención/eliminación de token y servicio push; Firebase clasifica FCM como servicio global. | No se verificó el uso de FCM por tenant ni el payload efectivo de notificaciones en producción. No se atribuye finalidad publicitaria. |

Los contadores de Functions, ubicaciones de recursos y retenciones son hechos de
infraestructura a la fecha del snapshot. No describen por sí solos toda
ubicación de procesamiento, un subencargado específico o una prueba de borrado.

## 2. Entidad contractual, DPA y subencargados Google

Los términos públicos de Firebase clasifican Firestore, Functions, Storage,
App Hosting y Authentication bajo Google Cloud Platform Terms; FCM utiliza
Google APIs Terms y Firebase Data Processing and Security Terms. El Cloud Data
Processing Addendum dice que forma parte del acuerdo aplicable y entra en vigor
cuando el cliente lo acepta o las partes lo acuerdan. El responsable informó
haber aceptado términos online y no tener contrato separado, pero no se verificó
en cuenta qué entidad, acuerdo, fecha o versión aceptó. Una factura, billing
activo o uso del CLI no demuestra ese evento.

La tabla pública de entidad contractual indica Google LLC para acuerdos GCP cuya
dirección de facturación está en Colombia (ubicación no listada de otro modo),
salvo acuerdo previo distinto. Esto es la regla pública aplicable, no prueba de
la entidad del contrato concreto de Dusema.

### Revalidación de términos públicos — 2026-11-30

La página oficial de [Términos de Firebase](https://firebase.google.com/terms/)
(última modificación publicada: 2026-09-24) confirma que Cloud Firestore, Cloud
Functions for Firebase, Cloud Storage for Firebase, Firebase App Hosting y
Firebase Authentication se rigen por Google Cloud Platform Terms of Service y
sus Service Specific Terms. La misma página expresa que el uso de Firebase es
para fines relacionados con el comercio, negocio, oficio o profesión del usuario;
ese requisito es compatible con el uso empresarial declarado de Dusema POS y no
prohíbe por sí solo que el acceso administrativo use una cuenta Gmail personal.

Los [Google Cloud Platform Terms](https://cloud.google.com/terms/), sección 5.2,
remiten el tratamiento de Customer Data al [Cloud Data Processing
Addendum](https://cloud.google.com/terms/data-processing-addendum), que forma
parte del acuerdo aplicable. El Addendum define su fecha efectiva como la fecha
en que el cliente lo aceptó o las partes lo acordaron. Por tanto, las fuentes
públicas no establecen que sea imprescindible una firma manuscrita o un contrato
offline separado para este marco. El titular reportó aceptación online, pero
esta revisión no pudo identificar independientemente la cuenta, fecha, versión
ni la entidad de ese acuerdo; no se afirma un evento de aceptación verificado.

La [lista oficial de entidades contractuales de
Google](https://cloud.google.com/terms/google-entity) asigna Google LLC a GCP
cuando la dirección de facturación está en Estados Unidos o en una ubicación no
enumerada por separado. Colombia no aparece como entidad distinta en esa tabla;
Google LLC es, por ello, la entidad pública esperable si la facturación del
proyecto corresponde a Colombia. La dirección del RUT no prueba la dirección de
facturación del proyecto ni descarta un acuerdo previo o una compra mediante
revendedor. La entidad del acuerdo concreto sigue sin verificarse.

**Conclusión actualizada:** el tipo de cuenta Gmail y la falta de un contrato
offline separado no son, por sí solos, bloqueos para identificar el marco
contractual público de Firebase/GCP. Sigue pendiente verificar qué cuenta y qué
entidad aceptaron el acuerdo aplicable; Gmail personal debe tratarse por separado
para comunicaciones y no atribuirle un DPA de Google Workspace que no se ha
acreditado.

Google publica una lista general de terceros subencargados, con actividad,
servicio y región relevante. La página incluye actividades condicionales como
soporte iniciado por el cliente; no se atribuye el acceso a cada compañía de la
lista a este proyecto. Tampoco se identificó desde metadata qué subconjunto de
afiliadas o subencargados tuvo acceso a datos de Dusema. La lista puede cambiar.

Para el derecho colombiano se distingue la transmisión a un encargado que trata
datos por cuenta del responsable de una transferencia a otro responsable. La
ubicación fuera de Colombia no decide por sí sola el rol del destinatario. Se
requieren contrato, alcance de instrucciones, análisis de garantías y
clasificación conforme a Ley 1581, Decreto 1074 y, cuando corresponda, la
Circular SIC 002 de 2025. La evidencia contractual específica sigue pendiente.

## 3. Vercel y `saa-s-web` — producto separado

La lectura autenticada de metadatos confirma que el equipo Vercel está en Hobby
y que `saa-s-web` es una aplicación laboral/educativa separada del POS,
desplegada en `staging.dusema.com`, con región de Functions `iad1` (Washington,
D. C., EE. UU.). La página pública carga 16 scripts del mismo origen y la
inspección de sus hosts no encontró una API externa compilada en la portada.
Esto no revela el destino de las rutas autenticadas.

El repositorio fuente de `saa-s-web` contiene rutas Next.js server-side que leen
cookies de sesión, validan token y reenvían operaciones al backend configurado
por `API_URL` o `NEXT_PUBLIC_API_URL`. El esquema Prisma usa PostgreSQL y modela
empleados, identificadores/contactos, contratos, expedientes, afiliaciones,
nómina/PILA y documentos. El código integra un provider compatible con
Cloudflare R2 a través de variables `R2_*`. En el panel, las variables de
producción aparecen como valores secretos y la CLI no permite descargarlas;
no se leyó ni eludió esa protección. El proveedor/destino y región efectiva de
API, base de datos y almacenamiento siguen desconocidos.

El formulario público de solicitud de demo recoge nombre, organización, cargo,
correo, teléfono, tamaño de planta y necesidad indicada, pero en el código
revisado solo simula éxito localmente con una espera: no envía esos campos ni
crea un registro remoto. No se envió el formulario.

Si la aplicación se opera con registros reales, sus rutas server-side pueden
hacer que Vercel procese solicitudes/respuestas con datos de empleados y nómina.
No hay evidencia de actividad real ni de que esos datos correspondan a tenants
del POS. Por eso no se clasifica a Vercel como subencargado autorizado del POS,
pero tampoco se declara un flujo inexistente para la app laboral.

Vercel Terms vigentes desde 2026-10-19 restringen Hobby a uso personal o no
comercial y autorizan el uso de contenido Hobby para entrenamiento de modelos,
incluido compartirlo con terceros para desarrollo/mejora. El DPA publicado
aplica a planes Pro/Enterprise; no se acreditó su cobertura en Hobby. Vercel
documenta retención estándar de logs runtime por tres días, pero no se leyó el
estado de log drains o retención configurada en la cuenta. No se cambió plan,
dominio, proyecto ni despliegue y no se generó consumo.

**Control recomendado:** mantener `saa-s-web` separado de datos del POS y no
cargar datos reales de empleados/clientes hasta identificar API, base y bucket,
verificar sus regiones/retenciones y resolver plan/contrato de Vercel. No se
modificó ese sistema porque es otro repositorio/producto y cualquier cambio
requiere su propio alcance aprobado.

## 4. Canales, correo y registro

El contacto de privacidad declarado usa Gmail personal. No hay conector Gmail
activo, proveedor SMTP ni integración de envío identificada en el POS. No se
envió ni recibió correo de prueba. La página pública ofrece documentos, mientras
que `/backoffice/privacidad` permite al operador registrar y tramitar un caso;
esa pantalla autenticada no es un formulario público de recepción. El canal
externo, su acuse, monitoreo y continuidad no están probados.

No se inventa una oficina. La dirección principal declarada en el RUT no prueba
recepción física o postal. El titular responsable declarado para atender los
casos es Sebastián Agudelo Muñoz; no hay suplente comprobado.

## 5. Integraciones condicionales y desarrollo

| Servicio | Evidencia técnica | Conclusión |
|---|---|---|
| Wompi, Make.com, Google Maps/Fonts, consulta DIAN | Código heredado/condicional; configuración runtime y contratos no comprobados. | No listarlos como proveedores activos del POS hasta verificar uso y datos por entorno. |
| GitHub | Repositorio/CI y PRs. | Procesa código, metadatos de CI y eventualmente secretos de build; no se identificó envío de payloads de clientes a PRs. Contrato de cuenta y DPA específico sin vincular. |
| Gmail | Dato de contacto personal informado por el responsable. | Sin envío/recepción real verificados; no prometerlo como canal operativo. |

## 6. Fuentes oficiales consultadas

- [Firebase Privacy and Security](https://firebase.google.com/support/privacy/) — ubicaciones, Auth en EE. UU. y ventanas publicadas de eliminación de Auth.
- [Firebase Terms](https://firebase.google.com/terms/) y [Firebase Data Processing Terms](https://firebase.google.com/terms/data-processing-terms) — instrumentos por producto.
- [Google Cloud Data Processing Addendum](https://cloud.google.com/terms/data-processing-addendum) — incorporación y fecha efectiva dependen del acuerdo/aceptación.
- [Google Cloud contracting entity](https://cloud.google.com/terms/google-entity?hl=es) — regla pública por dirección de facturación.
- [Google Cloud subprocessors](https://cloud.google.com/terms/subprocessors) — lista general por servicio/actividad/región.
- [Firebase locations](https://firebase.google.com/docs/projects/locations), [App Hosting architecture](https://firebase.google.com/docs/app-hosting/about-app-hosting) y [App Hosting REST resource](https://firebase.google.com/docs/reference/apphosting/rest/v1/projects.locations.backends) — regiones y `GLOBAL_ACCESS`.
- [Firebase Storage locations](https://firebase.google.com/docs/storage/locations) y [Firestore backups](https://firebase.google.com/docs/firestore/backups).
- [Vercel Terms](https://vercel.com/legal/terms), [Vercel DPA](https://vercel.com/legal/dpa), [Function regions](https://vercel.com/docs/functions/configuring-functions/region) y [runtime logs](https://vercel.com/docs/logs).
- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981), [Decreto 1074 de 2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608) y [SIC: Circular 002 de 2025](https://sedeelectronica.sic.gov.co/publicaciones/boletin-juridico/concepto/alcance-de-la-circular-002-de-2025-sobre-transferencias-internacionales-de-datos).

