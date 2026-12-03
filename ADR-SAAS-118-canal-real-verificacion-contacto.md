# ADR-SAAS-118 — Verificación del canal del representante

## Estado

**Aceptado para implementación sintética**, 2026-12-02, por delegación expresa
del responsable para revisar y decidir si la propuesta era aprobable o debía
corregirse. Se acepta la alternativa A con los límites de este ADR.
`G-SAAS-02 → M2 → E2.2`.

La aprobación habilita código local y Emulator con un proveedor simulado. No
selecciona ni contrata un proveedor real, no autoriza envíos externos, cambios
DNS/IAM, despliegues, exportaciones reales, publicación de documentos ni
aceptación contractual. El canal real requerirá un preflight nuevo y autorización
operativa específica.

## Contexto

ADR-SAAS-106 exige que una instrucción de exportación llegue al representante
designado por el negocio. ADR-SAAS-107/109/112 separan la designación server-side
y la facultad del operador. El dominio crea un desafío de un solo uso, pero el
Backoffice sintético lo consume desde la sesión del operador; eso no demuestra
que el representante controle el canal.

La prueba del canal, la identidad de la sesión tenant y la facultad para aceptar
un contrato son evidencias distintas. Verificar un email no prueba por sí solo
representación legal ni constituye aceptación contractual o aprobación de una
exportación. El alcance inicial es solo `distribuidora-las-jimenez`.

El dominio admite `EMAIL_VERIFICADO` y `WHATSAPP_VERIFICADO`, pero no hay un
proveedor real comprobado para ninguno. WhatsApp no está cubierto por este ADR.

## Decisión

### A. Flujo desacoplado, correo como primer canal y proveedor aún no elegido — aceptada

1. Un operador de plataforma con `EXPORTACION_CONTACTO_GOBERNAR` designa,
   consulta o revoca el contacto y puede iniciar el desafío a su destino ya
   registrado. Backoffice ve estado y referencia opaca de entrega, nunca el
   secreto.
2. El representante consume el desafío desde una sesión autenticada de
   administrador activo del mismo tenant. Una callable tenant-side deriva el
   UID/tenant de Firebase Auth, comprueba en servidor la membresía activa con rol
   `admin` y valida el mismo `empresaId`. No confía en tenant, UID o rol del
   navegador.
3. La verificación tenant-side consume el desafío atómicamente, ligado a
   proyecto, tenant, ID/versión de designación, canal, expiración y hash del
   token. Registra el UID del admin que lo consumió y la referencia del operador
   que inició el envío. Un operador de plataforma no verifica desafíos reales;
   la verificación de Backoffice sigue restringida a fixtures sintéticos.
4. El primer canal potencialmente habilitable será correo. La implementación
   aprobada aquí usa solo adapter simulado en Emulator: no conecta SDK, API key,
   DNS ni proveedor externo. WhatsApp queda deshabilitado hasta una decisión y
   prueba separadas.
5. Resend es candidato de investigación, no proveedor aprobado. Su material
   público consultado el 2026-12-02 indica que los datos almacenados están en
   Estados Unidos, que la región seleccionada controla desde dónde se envía
   correo pero no dónde se almacena, y enumera subprocesadores de EE. UU.
   [DPA](https://resend.com/legal/dpa),
   [subprocesadores](https://resend.com/legal/subprocessors) y
   [residencia y DPA](https://resend.com/enterprise/). Esto no demuestra la
   cuenta, el plan, el DPA efectivo, el alcance colombiano ni el instrumento
   aplicable de Dusema.

La decisión futura de proveedor debe establecer cuenta y términos efectivos,
rol y tratamiento de datos, países/regiones, retención de contenido y
metadatos, subencargados, incidentes, borrado/salida, seguridad del dominio y
cumplimiento del régimen colombiano aplicable a la transmisión internacional.
La revisión debe considerar la Ley 1581, el Decreto 1074 y la
[Circular Externa 002 de 2025 de la SIC](https://sedeelectronica.sic.gov.co/transparencia/normativa/circular-externa-no-002-del-07-de-octubre-de-2025).
No se presume que cláusulas publicadas para otros regímenes satisfagan por sí
solas los requisitos colombianos.

## Invariantes

- Solo un operador autenticado, activo y con la facultad dedicada inicia,
  consulta o revoca la designación. Esto no le permite aceptar en nombre del
  tenant ni ejecutar exportaciones.
- Solo una membresía activa `admin` del tenant derivado de la sesión consume el
  desafío real. Se rechazan operadores de plataforma, usuarios inactivos,
  roles insuficientes y tenants vecinos.
- El destino se obtiene exclusivamente de la designación pendiente y vigente;
  el cliente no lo sustituye. Reemplazar/revocar invalida los desafíos y la
  autoridad asociada a la versión anterior.
- El token aleatorio se persiste como hash, vence en no más de diez minutos, se
  consume una vez y queda invalidado después de cinco códigos incorrectos. El
  token no aparece en logs, UI de Backoffice ni eventos.
- Cada versión de designación admite máximo tres desafíos en una ventana de una
  hora; mientras un desafío esté vigente no se crea otro. El identificador del
  desafío sirve como clave de idempotencia de la entrega. Los errores externos
  no revelan si un destino existe.
- La evidencia privada registra versiones, referencia de entrega y resultado,
  UID del operador iniciador, UID del admin tenant que verificó y fechas de
  servidor. No registra token ni cuerpo del mensaje en auditoría.
- El mensaje solo incluye marca para reconocer a Dusema y código; no incluye
  ventas, cartera, datos de compradores ni el contrato completo. Sin píxeles de
  seguimiento ni analítica de apertura.
- Probar el canal no publica documentos, activa exigibilidad, acepta términos,
  confiere representación ni aprueba una exportación.
- Staging y producción usan configuraciones independientes. Sin proveedor
  aprobado/habilitado, todo intento real falla cerrado.

## Migración, operación y rollback

No se migran registros sintéticos ni se reinterpretan autoridades antiguas como
prueba consumida desde sesión tenant. Cualquier autoridad sin UID verificador
tenant asociado no puede satisfacer el flujo real y debe verificarse de nuevo.

El rollback deshabilita envío y consumo de desafíos reales sin borrar historial.
Los desafíos pendientes se marcan fallidos/expirados; no hay verificación
manual alternativa. Deshabilitar un proveedor no autoriza una exportación: sus
controles independientes continúan aplicando.

## Validación requerida para implementación sintética

1. Un admin activo del tenant correcto consume el código y queda atribuido; el
   evento enlaza al operador iniciador y al admin verificador.
2. Membresía ausente/inactiva, rol insuficiente, operador de plataforma,
   tenant/proyecto/canal incorrecto se rechazan sin escrituras.
3. Código inválido/vencido, desafío revocado o anterior, doble consumo y carrera
   con reemplazo no activan autoridad.
4. Fallo, timeout y reintento del adapter conservan idempotencia, estado
   coherente y errores genéricos.
5. Rules/Functions niegan acceso cliente al destino, código, desafío y eventos;
   logs/auditoría no contienen destino ni token.
6. Backoffice puede iniciar/consultar/revocar con la facultad, pero no verificar
   una designación real; el tenant no administra la facultad de plataforma.
7. Todos los datos y mensajes son sintéticos; no se envía correo real.

## Gates para un piloto real futuro

Antes del primer envío, un ADR/PR de proveedor documentará preflight contractual
y colombiano, cuenta y DPA efectivos, retención, subencargados/regiones, secreto
en gestor autorizado, SPF/DKIM/DMARC, límites antiabuso, métricas sin PII,
rollback e incidentes. Después se requiere una prueba de ida/vuelta en buzones
propios de Dusema, autorización operativa específica y revisión del resultado.
No se probará con Diana sin esos gates y autorización específica para ese envío.

## Consecuencias y reversión

El diseño provider-neutral evita comprometer a Dusema con un tercero cuyos
términos no se han verificado para la cuenta real. Esta fase implementa el flujo
tenant-side sintético: atribuye la identidad del admin verificador, comprueba
membresía, rol y tenant y consume el desafío atómicamente, sin activar un
proveedor. El piloto real sigue separado y no debe habilitarse hasta que bundle,
anexo y release sean aptos.

La reversión de la fase aprobada retira callable/UI sintéticas sin borrar
recibos ni modificar plan, pago, contrato o Trial. No habilita provider ni
cambia producción.

## Decisión aceptada

Se acepta **A** para implementar y probar el flujo tenant-side con adapter
simulado, UID de verificación y auditoría de doble actor. El proveedor de
producción sigue sin decidirse. Permanecen prohibidos envíos externos,
verificación de Diana, exportaciones reales y despliegues hasta superar los
gates separados.
