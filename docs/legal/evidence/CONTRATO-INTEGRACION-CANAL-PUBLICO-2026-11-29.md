# Contrato de integración — canal público de privacidad

**Corte:** 2026-11-30
**Rama:** `codex/e2-2-public-privacy-intake`, basada en `main@257d4813f69e4beefb6e52a2c6d3be1179d606d4`
**Decisión:** ADR-SAAS-114, alternativa A, aceptado localmente para implementación
Emulator/sintética.
**Estado:** implementación local completa y validada con fixtures sintéticos;
PR independiente en preparación. Sin despliegue remoto ni prueba de datos reales.

## 1. Preflight y dependencia de #706

El preflight del `2026-11-29` quedó supersedido: PR #706 se fusionó el
`2026-11-30` en `main@257d4813f69e4beefb6e52a2c6d3be1179d606d4`. El check
requerido de #706 y la CI post-merge `46437827198` terminaron `SUCCESS` para ese
SHA. La rama de este trabajo sigue independiente y parte exactamente de esa
base; no duplica el contenido de #706.

ADR-SAAS-102/103 y sus expedientes están ahora integrados por #706. La
implementación local utiliza los escritores transaccionales compartidos que
aceptan el mismo `Transaction`; no crea una segunda implementación del dominio.

## 2. Interfaces integradas desde #706

Las callables de #706 mantienen su contrato. #114 añadió los helpers de
transacción compartida que se usan en la promoción:

| Interfaz | Contrato actual | Requisito para integración pública |
|---|---|---|
| Callable `tramitarReclamoPrivacidadSaas` → `tramitarReclamoPrivacidad(db, actor, data)` | Exige autenticación Firebase, token vigente/revocación verificada, UID coincidente y `PRIVACIDAD_RECLAMOS_TRAMITAR`. El cliente del formulario no puede llamarla. | Se conserva. La callable de entradas verifica su facultad de cola y el helper destino vuelve a validar la facultad de reclamos dentro de la misma transacción. |
| Reclamo `RECIBIR` | Acepta `empresaId`, `consecutivo` y `recibido` como fecha civil `YYYY-MM-DD`; crea estado `RECIBIDO`, conserva el consecutivo y fija el plazo de requerimiento de subsanación desde la recepción. | La autoridad destino se confirma en Backoffice; nunca se confía en `empresaId` enviado por el titular. La promoción conserva `receivedAt` sin cambiar el cómputo civil existente. |
| Reclamo `REGISTRAR` | Exige `empresaId`, `consecutivo`, `clienteId`, `motivo`, `instruccionRef`, `identidadRef`, `recibido`, `completo`, `trasladoRef` y `verificacionConfirmada=true`; si hay subsanación requiere referencias/fechas. Valida la ficha `clientes`, crea anotación de reclamo y actualiza contador en transacción. | Usa `registrarReclamoPrivacidadEnTransaccion` con el mismo `Transaction` que actualiza la cola. |
| Callable `tramitarConsultaPrivacidadSaas` → `tramitarConsultaPrivacidad(db, actor, input)` | Exige autenticación y `PRIVACIDAD_CONSULTAS_TRAMITAR`. `RECIBIR` usa `empresaId`, `consecutivo`, `recibido`; `REGISTRAR` agrega `identidadRef`, `instruccionRef` y `verificacionConfirmada=true`. | Usa `registrarConsultaPrivacidadEnTransaccion` con el mismo `Transaction` que actualiza la cola. |

## 3. Implementación local del canal

- HTTP público: `gestionarEntradaPublicaPrivacidad`, con `SUBMIT` y `LOOKUP`,
  CORS allowlist, POST/JSON estricto, límites del cuerpo, respuestas genéricas,
  `no-store`, `no-referrer` y origen de red fail-closed.
- Callable de Backoffice: `tramitarEntradaPublicaPrivacidadSaas`; autentica
  token vigente/UID, exige `PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR`, y vuelve a
  exigir la facultad del expediente al promover.
- Cola: `privacidad_entradas_publicas/{id}` y subcolección `actuaciones`, con
  lectura/escritura cliente denegada por Rules. Cuotas efímeras HMAC por origen
  confiable y global usan `privacidad_entrada_cuotas` con TTL corto.
- Ruta pública `/privacidad/solicitudes` y página Backoffice
  `/backoffice/entradas-privacidad`. No se concedió la facultad por bootstrap.
- Formulario sin login, sin IDs tenant/cliente, folio aleatorio y secreto de
  256 bits. Se almacenan HMAC, nunca secretos en claro; la consulta solo revela
  estado general. Reintentos conservan la clave solo para el mismo contenido.
- La promoción conserva `receivedAt` y fecha civil original, crea caso/nota y
  actualiza la cola en una transacción idempotente.

El ID interno existente se deriva de `SHA-256(JSON.stringify([empresaId,
consecutivo]))`. Debe permanecer interno. El folio público no revela ni reemplaza
`casoId`, `empresaId` o `clienteId`.

## 4. Detalle de contratos implementados localmente

### 4.1 Recepción pública

`POST` a endpoint HTTPS público, rate-limited y con cuerpo acotado. La ruta
visual es `/privacidad/solicitudes`. El endpoint pertenece al codebase
`functions-legal` para utilizar su identidad runtime
dedicada; la página no debe escribir en Firestore ni enviar Admin SDK desde el
navegador.

Entrada mínima implementada:

```ts
type PublicIntakeRequest = {
  submissionKey: string;      // aleatorio, conserva reintentos del mismo envío
  accessSecret: string;       // aleatorio de 256 bits; no se persiste en claro
  solicitante: { nombre: string; medioRespuesta: "EMAIL" | "TELEFONO"; contacto: string };
  titularNombre?: string;     // solo si quien presenta actúa por otra persona
  negocioRelacionado?: string; // texto libre, no empresaId ni slug consultable
  tipo: "CONSULTA" | "RECLAMO";
  motivo: "ACCESO" | "CORRECCION" | "ACTUALIZACION" | "SUPRESION" | "TRATAMIENTO" | "OTRO";
  descripcion: string;
  honeypot?: string;          // debe permanecer vacío
};
```

Validar esquema exacto, tamaños y enumeraciones en servidor; rechazar campos
extra, documentos de identidad adjuntos, IDs de Firestore, tenant y cliente. El
servidor registra un documento privado `privacidad_entradas_publicas/{id}` con
folio aleatorio, huella idempotente, `receivedAt` del servidor, fecha civil
Bogotá, estado `RECIBIDA_PENDIENTE_VERIFICACION`, referencias de contacto
mínimas y HMAC del secreto. No persistir secretos, token raw, IP cruda o cuerpo
de petición en logs.

**Reintentos sin revelar un secreto almacenado:** el navegador crea `submissionKey`
y `accessSecret` criptográficamente aleatorios antes del primer envío y los
conserva solo en memoria mientras ese envío/reintento está activo. El backend
guarda HMAC de cada valor, vinculado a la huella del payload, y devuelve el
mismo folio si recibe de nuevo las mismas credenciales y contenido. No almacena
el secreto en claro ni lo reenvía por email. Si el navegador pierde ambos antes
de obtener la respuesta, un envío nuevo puede crear otro folio; se informa al
usuario que solo debe volver a enviar si no recibió constancia.

Salida mínima: `{ folio, receivedAt, estado, accessSecret }`. `accessSecret` se
devuelve solo al titular que envió el mismo secreto; la respuesta no incluye
`casoId`, `empresaId`, `clienteId` ni datos de terceros. La UI presenta el
secreto una vez, fuera de URL y fuera de telemetría, junto con instrucciones
para conservarlo.

### 4.2 Consulta pública de estado

`POST` con `{ folio, accessSecret }`. El servidor normaliza/limita la petición,
calcula HMAC, aplica cuota de intentos y comparación de tiempo constante. Un
folio inexistente y una combinación incorrecta devuelven mismo estado HTTP,
estructura y mensaje. Respuesta autorizada limitada a estado general, próxima
acción y fecha de recepción/vencimiento aplicable; no muestra contenido,
identidad, contacto, razón social, referencias o expediente. Sin canal de
contacto confirmado no hay recuperación del secreto perdido.

### 4.3 Revisión y promoción por Backoffice

La callable autenticada `tramitarEntradaPublicaPrivacidadSaas` acepta acciones `LISTAR_PENDIENTES`,
`CONSULTAR`, `ASIGNAR`, `SOLICITAR_SUBSANACION` y `PROMOVER`. Revalidar en servidor
token Firebase, revocación, UID, operador activo y versión de autorización en
cada mutación.

- La cola requiere nueva facultad explícita
  `PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR`, nunca incluida en bootstrap/default.
- `PROMOVER` requiere además `PRIVACIDAD_CONSULTAS_TRAMITAR` o
  `PRIVACIDAD_RECLAMOS_TRAMITAR`, según destino. No inferir autoridad por ser
  admin, soporte o `OPERADORES_GOBERNAR`.
- Backoffice confirma tenant y, para reclamo sobre directorio, `clienteId` por
  medio de controles internos autorizados. Para tenant exige las referencias de
  identidad, representación e instrucción aplicables. No muestra si existe un
  tenant a partir de una consulta pública.
- Entradas de áreas fuera de cobertura de los expedientes actuales quedan en
  escalamiento privado según ADR-SAAS-102; no crear una ficha o expediente por
  inferencia.
- `PROMOVER` consume la entrada y crea el caso/enlace en una sola transacción
  Firestore, con clave idempotente estable y `receivedAt` original. No realizar
  `RECIBIR`, luego `REGISTRAR` y luego actualizar la cola como tres transacciones
  externas independientes.
- Para no duplicar lógica, `registrarReclamoPrivacidadEnTransaccion` y
  `registrarConsultaPrivacidadEnTransaccion` reutilizan los validadores/escritores
  de #706 con el mismo `Transaction`. En reclamos, el mismo commit incluye caso,
  anotación privada, contador de ficha y promoción de la cola. En consultas,
  caso y promoción de cola.
- La entrada conserva `receivedAt` exacto como Timestamp. `recibido`/`completo`
  seguirán usando las fechas civiles que exigen los servicios actuales para
  calcular plazos. No cambiar el origen de plazos aprobados en ADR-SAAS-110.
- Reintento del mismo `folio + destino + verificación + operador` produce el
  mismo `casoId`/estado sin duplicados; intento con destino, actor o huella
  distintos se rechaza y audita.

## 5. Contrato de persistencia y seguridad

| Colección/campo | Acceso previsto | Datos |
|---|---|---|
| `privacidad_entradas_publicas/{id}` | Escritura/lectura solo servidor; Firestore Rules `allow read, write: if false`. | Campos mínimos de recepción, estado, HMAC, `receivedAt`, vínculo a caso tras promoción, y referencias de actuaciones. No soportes ni copias de identidad. |
| Restricción de intentos | Control servidor con clave derivada HMAC de origen de red confiable, cuotas por origen y global. | Nunca guarda IP cruda. `PUBLIC_PRIVACY_TRUSTED_PROXY_HOPS` define cuántas entradas de proxy confiables ocupan el sufijo derecho de `X-Forwarded-For`; se toma la IP inmediatamente anterior (`longitud - saltos - 1`) y se ignoran prefijos no confiables. Si la cadena es corta, inválida o la configuración falta, el endpoint falla cerrado. La cantidad real de saltos del ingress aún debe verificarse antes de desplegar. |
| `privacidad_entrada_cuotas` | Solo servidor; cliente no puede leer ni escribir. | Guarda contadores y HMAC del origen, nunca la IP cruda. `expiresAt` marca expiración lógica a 24 horas; la eliminación TTL física es asíncrona y no se usa para autorizar solicitudes. |
| Rules de reclamos, consultas y anotaciones privadas | Sin acceso Firebase client; sus callables conservan facultades actuales. | Mantener el cierre existente; la cola nueva también deniega acceso directo a clientes. |
| `privacidad_reclamos`, `privacidad_consultas` | Sin acceso Firebase client; sus callables conservan facultades actuales. | Se modifica solo mediante servicio de promoción reutilizable dentro de transacción. |

No adjuntos, Storage, correo, producción ni datos reales. Las cuotas antiabuso
quedan lógicamente inactivas tras 24 horas y la política TTL elimina sus
documentos de manera asíncrona; la autorización no depende de esa eliminación.
Los expedientes públicos no tienen TTL. Definir y aprobar su retención antes de
uso real; no asignar TTL legal sin decisión/evidencia.

## 6. Escenarios Emulator y criterios de aceptación

| ID | Escenario sintético | Resultado y evidencia |
|---|---|---|
| E1 | Recepción anónima válida | **PASS — Emulator**, `functions-legal/src/public-privacy-intake.emulator.test.ts` (E1): folio aleatorio, `receivedAt` del servidor, estado pendiente y sin Firebase Auth. |
| E2 | Token e idempotencia | **PASS — Emulator**, mismo archivo (E2/E3): replay idéntico devuelve el mismo folio; Firestore guarda HMAC y no el secreto en claro. **PASS — E2E**, `tests/e2e/privacy-public-local/public-intake.spec.ts`: el secreto no queda en URL. No hay logging de payload en los handlers revisados. |
| E3 | Reintento conflictivo | **PASS — Emulator**, mismo archivo (E3): otro cuerpo o secreto con la misma clave se rechaza sin reemplazar la entrada. |
| E4 | Schema/body | **PASS — Emulator**, mismo archivo (E4/E9): campos extra, IDs tenant/cliente, enum inválido y longitudes excesivas se rechazan; **PASS — pruebas HTTP** cubren tamaño, método y origen antes de operar sobre expedientes. |
| E5 | Antispam | **PASS — Emulator**, mismo archivo (E5): honeypot, límite por origen y techo global independiente de 100 solicitudes se verifican; el contador por origen vuelve a admitir al concluir su ventana. Las respuestas son genéricas y no se guardan IP cruda ni datos de tenant en cuota. |
| E6 | Consulta secreta | **PASS — Emulator**, mismo archivo (E6): requiere folio y secreto; consulta válida entrega estado general, credenciales erradas son indistinguibles y se limitan los intentos. **PASS — UI**, `components/legal/public-privacy-intake-page.tsx`: explica que el secreto se muestra una vez y no puede recuperarse; consulta sin folio o sin secreto se rechaza. |
| E7 | Rules | **PASS — Rules Emulator, 53/53**, suite `test:rules`: clientes autenticados y anónimos no leen/escriben cola ni expedientes privados; las reglas previas siguen cerradas. |
| E8 | Facultades | **PASS — Emulator**, integración E8: facultad de cola no sustituye facultad del expediente; revocación y cambio de versión de autorización bloquean la operación siguiente. |
| E9 | Aislamiento | **PASS — Emulator**, E4/E9 y E9/E13: tenant enviado por formulario y ficha perteneciente a otra empresa son rechazados; no queda caso ni transición parcial. |
| E10 | Promoción de consulta | **PASS — Emulator**, integración E10: verificación e instrucción, vínculo del caso con la entrada, `receivedAt` original y vencimiento de 10 días quedan coherentes. |
| E11 | Promoción de reclamo | **PASS — Emulator**, integración E11: requiere facultad, verificación y ficha de la empresa; expediente, anotación, contador y cola se escriben juntos; se conserva recepción inicial y cálculo desde fecha completa aprobada. |
| E12 | Replay/concurrencia | **PASS — Emulator**, integración E12: dos comandos concurrentes y replay idéntico producen un único expediente/anotación; comando conflictivo se rechaza y no crea duplicados. |
| E13 | Datos fuera del directorio | **PASS — Emulator**, E13: ficha inexistente o de otro tenant no promueve, no crea expediente/anotación y mantiene la entrada pendiente. |
| E14 | Fallo a mitad | **PASS — Emulator**, E14: interrupción sintética revierte expediente, anotación, contador y cola; retry del mismo comando crea un único estado coherente y se verifica expediente, anotación, contador y referencia de cola. |
| E15 | Sin dependencias prohibidas | **PASS — revisión estática y alcance de cambios**: los esquemas y handler no guardan adjuntos, identidad documental, correo, Storage ni IP cruda; los handlers no registran payloads. La ejecución de este PR no tocó Storage, staging, producción ni datos reales. |
| E16 | UI | **PASS — Vitest 1/1 y Playwright 1/1**, `components/legal/public-privacy-intake-page.test.tsx` y `tests/e2e/privacy-public-local/public-intake.spec.ts`: acceso anónimo, política enlazada, errores genéricos, folio/fecha/estado imprimibles, secreto separado y excluido de URL/impresión, ancho móvil/escritorio sin desbordamiento. |

Resultado reproducible al `2026-11-30`: E1–E6 y E8–E15 pasan en Firestore
Emulator con `demo-legal-acceptance` en la suite de integración; E7 pasa en
Rules Emulator (53/53); E16 pasa en Vitest y Playwright locales. Las pruebas de
rollback y recuperación E14 se ejecutaron en esta revisión. También pasaron el
descubrimiento/carga de módulo, SSR, 38 pruebas unitarias legales, typecheck,
builds, ESLint y `git diff --check`. No se probaron staging, producción ni datos
reales. La revisión corrigió el índice del cliente en `X-Forwarded-For`: se
selecciona la dirección inmediatamente antes del sufijo de proxies confiables;
una regresión cubre prefijo falsificado y dos proxies. La cantidad real de
saltos de staging sigue sin verificarse y es precondición para un despliegue.

## 7. Investigación de la carpeta local `functions-legal/`

La inspección del `2026-11-29`, antes del merge, encontró `lib/` compilado y
`node_modules/` ignorado como residuos del checkout previo. #706 integró en
`main` los fuentes y manifiestos de `functions-legal/`; en esta rama `src/`,
manifests y pruebas son ahora archivos de código rastreados. `lib/` continúa
siendo salida ignorada de build y no se incluirá en el PR.

## 8. Próximo paso y límites de release

Crear el PR independiente para revisión técnica desde la rama basada en
`257d481`. Antes de cualquier preflight de staging se requiere verificar la
configuración de proxy/origen confiable, provisionar el secreto HMAC en staging,
y definir retención y supervisión de la nueva cola. Esta entrega no autoriza
staging, Storage, correo, publicación legal, aceptación contractual, datos reales
ni producción.

## 9. Referencia técnica

[Cloud Functions request headers](https://docs.cloud.google.com/functions/docs/reference/headers)
documenta `X-Forwarded-For` como una lista que normalmente empieza por la IP
cliente y continúa con proxies. El código selecciona la dirección inmediatamente
antes del sufijo confiable configurado e ignora cualquier prefijo anterior. La
cantidad real de saltos del ingress de staging aún debe verificarse antes de
configurarla o desplegar.
