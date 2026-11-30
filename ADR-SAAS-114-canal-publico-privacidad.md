# ADR-SAAS-114 — Radicación pública y consulta segura de solicitudes de privacidad

## Estado

**Aceptado para implementación local y pruebas sintéticas — 2026-11-29.**
Aceptación explícita del responsable. No autoriza staging, Storage, correo,
documentos exigibles, aceptación contractual ni producción; la misión vigente
requiere preflight aparte para staging y excluye los demás efectos.
Goal: `G-SAAS-02 → M2 → E2.2`.

## Contexto

La ruta pública `/privacidad` muestra la política, pero no recibe solicitudes.
Las páginas `/backoffice/privacidad` y `/backoffice/consultas-privacidad` son
operaciones internas y sus callables exigen operadores autenticados y facultades
explícitas. Las reglas Firestore niegan lectura directa de
`privacidad_reclamos` y `privacidad_consultas`.

ADR-SAAS-102 y ADR-SAAS-103 no autorizan a un titular anónimo a crear o consultar
directamente esos expedientes: exigen trámite privado, verificación e instrucción
cuando Dusema actúa por cuenta de un negocio. ADR-SAAS-104 preserva la recepción
incompleta y ADR-SAAS-110 fija el origen del plazo de respuesta para un reclamo
completo. Por tanto, el canal público no debe eludir esas autoridades ni cambiar
el cómputo aceptado.

La misión pide un canal accesible sin login, constancia y consulta segura de
estado. No hay envío de correo probado; Gmail personal no está conectado. El
bucket Firebase de staging no existe y ADR-SAAS-111 sigue propuesto. No se debe
introducir un correo, domicilio operativo, bucket o proveedor como hecho sin
verificarlo.

## Problema

Permitir que cualquier titular radique una solicitud sin revelar si existe una
ficha, cliente o tenant y sin dar acceso público a los expedientes internos.
Backoffice debe poder verificar identidad, representación e instrucciones,
clasificar la solicitud como consulta o reclamo, y continuar por los flujos
existentes conservando la fecha original de recepción.

## Alternativas

### A. Cola pública no verificada, separada de los expedientes internos — recomendada

Un endpoint server-side público guarda una recepción mínima en una colección
privada `privacidad_entradas_publicas`. Devuelve una constancia y un secreto de
consulta de alta entropía que se muestra una sola vez. Un operador autorizado
revisa esa cola, verifica identidad/representación y el ámbito del negocio, y
promueve la entrada de forma idempotente al flujo vigente de consultas o
reclamos. La promoción conserva el `receivedAt` original, registra la
verificación y referencia ambas entradas.

La solicitud pública no proporciona `empresaId`, `clienteId`, IDs Firestore,
facultades ni una instrucción empresarial. El usuario describe el negocio en
texto libre; Backoffice resuelve y verifica el destino por fuera de la entrada.
No se leen ni modifican fichas de cliente durante la radicación.

### B. Escribir directamente en `privacidad_reclamos` o `privacidad_consultas`

Rechazada. La persona anónima todavía no ha acreditado identidad, legitimación
ni instrucciones del responsable del tenant. También mezcla facultades,
estados y plazos de los ADR 102/103 con una frontera pública nueva.

### C. Recibir solicitudes únicamente por correo o teléfono

No implementable hoy: no se verificó un canal de entrada supervisado y Gmail no
está conectado. La política puede publicar un canal solo después de que el
responsable confirme que lo atiende y que los datos de contacto son correctos.

## Decisión recomendada

Adoptar la alternativa A con los límites de esta sección. El sitio público
presentaría la política y un formulario para consultas, reclamos, corrección,
actualización, supresión cuando corresponda e información del tratamiento.
`tipoSolicitud` es una categoría declarada por el usuario, no una decisión legal
ni una confirmación de que la solicitud esté completa.

### Recepción y datos

- Ruta propuesta: `/privacidad/solicitudes`; el envío va a una ruta server-side
  propia de la aplicación. No se llama Firebase Admin desde el navegador ni se
  permite acceso directo de Firestore.
- Capturar únicamente nombre del solicitante, medio de respuesta que el usuario
  controla y su dirección, nombre del titular si actúa otra persona, tipo de
  solicitud, descripción estrictamente necesaria y texto libre del negocio
  relacionado. No solicitar documento de identidad completo, historia de
  compras ni adjuntos identificatorios en el primer formulario.
- Declarar recepción con fecha/hora del servidor, zona UTC persistida y hora
  local presentada como `America/Bogota`; generar folio aleatorio no secuencial.
- Crear una entrada en estado `RECIBIDA_PENDIENTE_VERIFICACION`. Esta constancia
  acredita la recepción técnica; no certifica identidad, representación,
  legitimación, integridad ni procedencia del contenido.
- No borrar ni reiniciar la fecha inicial al pedir verificación o subsanación.
  La clasificación posterior debe invocar los estados, plazos y reglas de los
  ADR 102, 103, 104 y 110; el operador no cambia el vencimiento mediante la
  promoción.
- No guardar cuerpo, contacto, secreto, folio completo ni soportes en logs.
  Responder con mensajes genéricos; el endpoint aplica esquema estricto, límite
  de cuerpo y longitudes, método POST, origen same-site/CORS cerrado y controles
  antiabuso server-side.

### Consulta de estado y privacidad por defecto

- Entregar un secreto aleatorio de 256 bits y un folio no enumerable solo al
  finalizar el envío; guardar únicamente un HMAC/hash del secreto, no el secreto
  en Firestore. El folio sin el secreto no permite consultar.
- La consulta requiere folio más secreto, usa comparación segura, límite de
  intentos y respuestas uniformes ante folio/secreto inválidos. La respuesta
  muestra solo estado general, próxima acción y, cuando corresponda, vencimiento;
  nunca nombre, correo, negocio, descripción, identidad ni datos del expediente.
- El secreto es una capacidad de acceso: quien lo obtenga puede consultar el
  estado permitido. Sin un canal de entrega verificado, no hay recuperación del
  secreto; el usuario tendría que volver a radicar o usar el canal empresarial
  que se confirme. La app no lo envía por correo.
- Definir antes del uso real la retención de entradas pendientes, evidencia de
  solicitudes y secretos revocados; no se fija aquí un plazo legal no verificado.

### Trámite en Backoffice

- La nueva cola solo es legible por servidor y por operadores activos con una
  facultad explícita y auditable para revisar entradas públicas. No se deriva
  automáticamente de ser admin, soporte, operador de consultas o de reclamos.
- Para promover, el operador debe verificar identidad y representación, escoger
  el tipo de expediente y acreditar la instrucción del negocio cuando aplique.
  La capacidad de tramitar la entrada no sustituye las facultades específicas
  `PRIVACIDAD_CONSULTAS_TRAMITAR` o `PRIVACIDAD_RECLAMOS_TRAMITAR`.
- La promoción es atómica e idempotente, conserva el folio público y
  `receivedAt`, y crea una referencia cruzada sin copiar más PII de la necesaria.
  Si identidad, autoridad, negocio o instrucción no se pueden verificar, queda
  pendiente de subsanación; no se busca globalmente por documento ni se muestra
  si un tenant/cliente existe.
- El canal no autoriza entregar al solicitante datos de tenant. La respuesta se
  registra por el flujo privado existente y solo se comunica por un canal
  verificado según las instrucciones y facultades vigentes.

### Antispam, adjuntos y entornos

- Aplicar cuotas server-side por origen de red normalizado a partir de un
  encabezado de proxy confiable, además de una cuota global, honeypot y límites
  de tamaño/frecuencia. No confiar en IP, empresa, tenant o contador enviados en
  el cuerpo. Si la plataforma no ofrece un origen de red verificable, no activar
  el endpoint público hasta incorporar un control de borde aprobado.
- Para no convertir la radicación en una superficie anónima de carga/ejecución,
  **la primera fase no admite archivos**. Permite describir el soporte o su
  referencia y mantiene la recepción funcional sin Gmail. La carga privada de
  soportes es un requisito pendiente que depende de aprobar ADR-SAAS-111,
  crear y validar un bucket Firebase independiente en staging, y definir
  cuarentena, validación de tipo/tamaño, acceso de operadores, expiración,
  auditoría y borrado. Ningún enlace firmado se trata como identidad: Google
  documenta que cualquier poseedor puede usarlo mientras esté vigente.
- Implementar primero con Emulator y fixtures sintéticos. Un despliegue en
  staging requiere preflight de reglas, servicio runtime, cuotas y URL; no altera
  producción. Producción, publicación de documentos, aceptación contractual,
  cargas reales y envíos externos quedan fuera de esta aprobación.

## Consecuencias

**A favor:** ofrece radicación sin depender de correo; evita exponer IDs o
documentos internos; preserva evidencia de recepción; reutiliza las facultades,
verificación y plazos ya aprobados; separa recepción de decisión y respuesta.

**Costos/pendientes:** añade una colección y facultad nuevas, controles contra
abuso, manejo de token de consulta y limpieza/retención. La pérdida del token no
se puede recuperar sin un canal verificado. El formulario de texto no recibe
adjuntos hasta cerrar Storage y cuarentena. El canal público no queda operativo
para producción hasta comprobar que una persona revisa la cola y publicar datos
de contacto empresariales confirmados.

## Criterios de aceptación para la implementación posterior

1. Emulator: radicación sin autenticación; folios no secuenciales; cuerpo,
   método y límites inválidos rechazados; reintentos idempotentes.
2. Rules: cliente sin lectura/escritura de la cola, consultas o reclamos; otro
   tenant y operador sin facultad denegados.
3. Antiabuso: cuotas por origen confiable y global, bloqueo temporal,
   respuestas sin PII, logs minimizados y sin secretos.
4. Privacidad: token aleatorio no persistido en claro; folio por sí solo no
   descubre existencia; token incorrecto y folio inexistente son indistinguibles.
5. Trámite: promoción consulta/reclamo atómica, idempotente y con `receivedAt`
   original; instrucción/representación faltante mantiene el caso en revisión.
6. UI accesible en móvil/desktop, política enlazada, confirmación descargable o
   imprimible que no revele el secreto de consulta en URL ni analytics.
7. Emulator/E2E sintéticos para aislamiento, enumeración, abuso, token perdido,
   promoción concurrente, deadlines y operadores revocados.
8. No declarar producción lista hasta probar el responsable operativo, canal de
   respuesta, retención y la capacidad de recibir/contestar solicitudes reales.

## Dependencias y autorización

- ADR-SAAS-102/103/104/110 permanecen vigentes; esta propuesta los complementa.
- ADR-SAAS-111 sigue propuesto. Sin su aprobación y preflight, no crear bucket,
  habilitar ACL/UBLA ni implementar adjuntos.
- La aceptación habilita implementación y pruebas sintéticas locales. La
  autorización de staging deberá usar el preflight del corte. No autoriza
  operaciones ni despliegues en producción.
- La promoción depende de los expedientes y facultades de ADR-SAAS-102/103,
  integrados por PR #706 en `main@257d4813f69e4beefb6e52a2c6d3be1179d606d4`.
  La rama independiente de ADR-SAAS-114 parte de ese SHA y reutiliza sus
  escritores transaccionales compartidos; no duplica ni apila esas capacidades.

## Estado de implementación local — 2026-11-30

- PR #706 está fusionado; sus checks requeridos y la CI post-merge para
  `257d4813f69e4beefb6e52a2c6d3be1179d606d4` terminaron en `SUCCESS`.
- La implementación ADR-SAAS-114 reside en la rama independiente
  `codex/e2-2-public-privacy-intake`, basada exactamente en ese SHA.
- Los escenarios E1–E16 pasaron con datos sintéticos: Emulator, Rules,
  descubrimiento/carga de Functions, SSR y E2E local responsive/impresión.
  Typecheck, builds y ESLint también pasaron. El detalle reproducible está en
  `docs/legal/evidence/CONTRATO-INTEGRACION-CANAL-PUBLICO-2026-11-29.md`.
- No se desplegó a staging ni producción, no se modificó Storage, no se
  enviaron mensajes y no se usaron datos reales. La aceptación local del ADR no
  autoriza esos efectos.
- La primera fase sigue sin adjuntos. Antes de un preflight de staging deben
  verificarse el proxy/origen que provee IP confiable, provisionar el secreto
  HMAC de staging y cerrar la retención operativa de la nueva cola. La cola no
  tiene TTL legal; solo las cuotas antiabuso expiran automáticamente.
- La auditoría final corrigió la selección de IP del `X-Forwarded-For`: el
  origen ahora es el valor inmediatamente anterior al sufijo de proxies
  confiables (`longitud - saltos - 1`), ignorando prefijos que el cliente pudo
  aportar. Una prueba sintética cubre un prefijo falsificado y dos proxies.
  Google Cloud documenta que la lista normalmente empieza con el cliente y
  continúa con proxies; la cantidad real de saltos de staging sigue sin
  verificarse y por eso el endpoint falla cerrado si no está configurada.

## Fuentes técnicas

- [Cloud Functions for Firebase: HTTP requests](https://firebase.google.com/docs/functions/http-events)
  documenta funciones HTTP y sus métodos/CORS; CORS no autentica ni autoriza al
  solicitante.
- [Cloud Functions request headers](https://docs.cloud.google.com/functions/docs/reference/headers)
  describe el orden habitual de `X-Forwarded-For` como cliente seguido por
  proxies; el ingress concreto requiere verificación antes de configurar el
  número de saltos confiables.
- [Firebase App Check for Cloud Functions](https://firebase.google.com/docs/app-check/cloud-functions)
  describe enforcement para callables. App Check se considera defensa
  complementaria, no verificación de identidad ni sustituto del control de
  abuso del endpoint de radicación.
- [Google Cloud Storage: Signed URLs](https://docs.cloud.google.com/storage/docs/access-control/signed-urls)
  advierte que cualquier poseedor puede usar una URL vigente para la operación
  y el objeto firmados; por eso se difieren adjuntos a la decisión Storage.
