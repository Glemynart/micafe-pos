# ADR-SAAS-121 — Aceptación simple del bundle legal por tenant

## Estado

**Aceptado — 2026-12-10, alternativa A, por aprobación expresa del responsable en este hilo.**

Goal: G-SAAS-02 → M2 → E2.2. Aprobado para reemplazar, en la aceptación base del servicio, los requisitos de captura y verificación previa de la ficha establecidos por ADR-SAAS-108, ADR-SAAS-115 y ADR-SAAS-116. Esta decisión autoriza la adaptación documental y de código, las pruebas sintéticas locales/Emulator y la preparación del preflight; no autoriza publicaciones, despliegues ni activación de exigibilidad.

### Autorización posterior de publicación — 2026-12-10

Después de revisar los documentos y pedir que se corrija lo faltante, el responsable autorizó continuar con la publicación del bundle v0.19 y las acciones técnicas necesarias. Esta autorización posterior amplía el alcance operativo que inicialmente se había limitado en ADR-SAAS-121: permite abrir el PR, integrar tras sus gates y desplegar App Hosting, Firestore Rules y solo `saas-legal` a producción si el preflight final confirma el SHA, las huellas y el estado del tenant. La exigibilidad se habilitará únicamente para `distribuidora-las-jimenez` mediante el comando auditado; el responsable no acepta en nombre de Diana y no se escribirá el recibo por ella. No se alteran su plan, precio, pago ni vigencia. Wompi permanece excluido.

## Contexto

El bundle legal publicado como v0.18 contiene cuatro documentos: Términos del servicio y Anexo de tratamiento contractual; Política y Aviso son informativos. La experiencia existente condiciona la aceptación a que el tenant complete una ficha privada de tratamiento y una persona de Dusema verifique sus fuentes. Esa condición hace que Diana tenga que llenar un flujo adicional antes de poder aceptar.

El responsable solicita una experiencia de aceptación conocida: al iniciar sesión como administradora, mostrar enlaces legibles a los documentos, una manifestación expresa y un botón para aceptar y continuar. La aceptación debe quedar registrada para el tenant y el contrato correctos, sin fingir que Diana aceptó, sin pedirle adjuntar el RUT y sin convertir la aceptación contractual en autorización de los clientes, proveedores o empleados del negocio.

La ficha previa es una decisión del producto y del anexo actual, no un formulario que la ley exija literalmente. El producto sí debe presentar un Anexo que describa con veracidad el tratamiento estándar que realmente presta Dusema. Los datos o instrucciones particulares que no se necesiten para ese servicio estándar no deben inventarse ni declararse verificados.

## Problema de decisión

Definir si un administrador tenant puede aceptar un contrato base y un Anexo estándar desde una pantalla de inicio de sesión, sin completar ni verificar primero una ficha particular, y cómo aislar del contrato base los tratamientos no estándar.

## Alternativas

### A. Click-wrap del contrato base y Anexo estándar — recomendada

Después de autenticarse, el administrador ve una pantalla obligatoria de aceptación para el bundle que el control server-side exige a ese tenant. La pantalla tiene enlaces directos y separados a los cuatro documentos. Presenta casillas sin marcar para aceptar los Términos y el Anexo estándar, y una declaración de que la persona tiene facultad para aceptar en nombre del negocio. El botón **“Aceptar y continuar”** permanece deshabilitado hasta que se confirmen las casillas requeridas. La política y el aviso se ofrecen para lectura; cualquier constancia de lectura se diferencia visual y jurídicamente de la aceptación contractual y no se presenta como consentimiento de terceros.

El Anexo estándar documenta las operaciones, datos, proveedores, regiones, retención y controles comunes que Dusema efectivamente utiliza para prestar el POS. La instrucción del negocio se limita a tratar datos en la medida necesaria para prestar esas funciones, conforme al contrato y al Anexo. No declara como hechos del tenant información que Dusema no haya comprobado. Si una función requiere un tratamiento fuera de ese alcance, esa función queda deshabilitada para el tenant hasta completar el acuerdo o instrucción adicional aplicable.

El servidor crea un recibo inmutable ligado al tenant, contrato vigente, administrador autenticado, identificadores/versiones/huellas de los documentos contractuales, declaración de facultad y hora de servidor. No registra aceptación en nombre de Diana ni permite que un operador de Backoffice la sustituya. Un recibo anterior nunca se reescribe ni se retrofecha.

Los datos particulares de contacto, representante, instrucciones especiales, retención negociada o tratamientos adicionales se administran en un flujo separado de perfil/adenda. Ese flujo deja de ser una precondición para aceptar y operar bajo el contrato base. No almacena copias del RUT o documentos de identidad.

### B. Mantener la ficha verificada como paso previo

Conservar ADR-SAAS-108/115/116 sin cambios y mantener la ficha como requisito para la aceptación. Preserva el mayor detalle particular, pero mantiene el bloqueo y la fricción que motivaron esta decisión.

### C. Mostrar los enlaces y registrar solo una aceptación de interfaz

Añadir la pantalla y el botón sin cambiar la ficha previa ni las autoridades del backend. No se recomienda: puede aparentar que el cliente ya aceptó aunque el servidor siga impidiendo esa aceptación o que las reglas y operaciones no estén alineadas.

## Decisión recomendada

La alternativa A fue aprobada expresamente el 2026-12-10. Supersede únicamente los requisitos de ADR-SAAS-108, ADR-SAAS-115 y ADR-SAAS-116 que hacen obligatoria la ficha particular verificada antes de la aceptación base. Se mantienen las decisiones de dichos ADR sobre control por tenant, recibo append-only, hash exacto, validación server-side, Rules, acceso a soporte/privacidad, aislamiento de otros tenants y prohibición de aceptar por el administrador de plataforma.

La aceptación estándar se habilita exclusivamente para el tenant incluido en un control de release auditado y ligado a un contrato vigente. En este corte el alcance es distribuidora-las-jimenez; no se cambian automáticamente los demás tenants. Si los datos contractuales del tenant no permiten identificar con claridad a la parte que acepta, el release sigue bloqueado hasta resolver esa inconsistencia en la fuente contractual; el nuevo flujo no la oculta.

## Consecuencias y límites

- La revisión factual y jurídica del Anexo estándar debe terminar antes de marcar el bundle como aceptable. Si no se pueden confirmar proveedores, regiones, finalidades o retención aplicables, se corrige el documento o se mantiene el bundle en preparación; no se sustituye la evidencia faltante por una declaración de Diana.
- La declaración autenticada de facultad deja una constancia contractual, pero no equivale a verificar externamente identidad, representación o titularidad. No se afirmará que ocurrió esa verificación.
- Aceptar el Anexo no obtiene autorizaciones individuales de titulares ni reemplaza avisos, bases jurídicas o deberes del negocio cliente.
- El tenant podrá rechazar y salir. Autenticación, recuperación, consulta de documentos, soporte y derechos de privacidad permanecen accesibles. Solo se bloquean operaciones de negocio cuando su control por tenant esté formalmente EXIGIBLE y no haya recibo vigente.
- Un cambio material de contrato o bundle requiere una nueva aceptación del tenant afectado; el recibo previo permanece intacto.
- La aceptación del ADR autorizaría adaptar documentos y código, pruebas sintéticas en Emulator y la preparación de preflight para staging. No habilitaría datos reales, la aceptación de Diana, publicación o exigibilidad en producción, ni ningún despliegue productivo. Esos pasos requieren sus verificaciones y autorización operativa propias.
- No se cambia plan, precio, plazo pagado, Trial, módulos ni fecha de vigencia.

## Validaciones requeridas

1. Admin autenticado del tenant exigido ve enlaces funcionales a las cuatro versiones exactas y no puede continuar sin aceptar cada documento contractual requerido ni declarar que tiene facultad.
2. “Aceptar y continuar” genera un recibo server-side inmutable con tenant, contrato, UID, versiones y hashes exactos y hora de servidor; reintentos son idempotentes.
3. Negarse o cerrar la pantalla no genera recibo y mantiene accesibles logout, auth, documentos, soporte y privacidad.
4. Vendedor, usuario sin rol admin, sesión inactiva, operador de plataforma y tenant vecino no pueden aceptar por el administrador del tenant.
5. La política/Aviso y la aceptación contractual tienen etiquetas separadas; el registro no declara consentimientos personales de otros titulares.
6. Sin release exigible, la operación previa de otros tenants no cambia. Con release exigible, el tenant incluido permanece bloqueado para negocio hasta el recibo válido; versiones, contratos o hashes discrepantes fallan cerrado.
7. Las funciones no cubiertas por el Anexo estándar siguen bloqueadas hasta tener su instrumento particular; el flujo no las habilita de forma implícita.
8. Emulator cubre Rules, Functions/API, multitenancy, rollback, idempotencia y preservación de recibos históricos. Cualquier smoke de staging usa fixtures sintéticos y requiere preflight separado.
9. Si un preflight de staging se aprueba por separado, la UI puede observarse allí sin enviar una aceptación real. Diana acepta personalmente desde su sesión solo después de que la empresa apruebe el contenido y la exigibilidad.

## Migración y rollback

El despliegue del código no cambia los recibos existentes ni exige aceptación retroactiva. Primero se versiona y valida el Anexo estándar y se adapta el backend/UI; luego se prueba con datos sintéticos. La exigibilidad sigue apagada hasta completar el release del tenant. Si hay discrepancias, se pausa la exigibilidad del tenant mediante el control auditado, se restaura el artefacto compatible y se mantienen los recibos inmutables. El rollback no elimina datos ni modifica condiciones comerciales.

## Aprobación

Aceptado el 2026-12-10: alternativa A, click-wrap del contrato base y Anexo estándar. La aprobación permite corregir el bundle, implementar y probar en local/Emulator, y preparar el preflight de staging. No autoriza despliegues en staging o producción, activar exigibilidad para Diana, publicar una nueva versión legal como vigente ni registrar su aceptación. Esos pasos mantienen sus gates operativos independientes.

### Autorización operativa posterior — 2026-12-10

Después de aprobar ADR-SAAS-121, el responsable autorizó explícitamente continuar la revisión/corrección y, al superar el preflight, publicar el bundle v0.19 y desplegar lo necesario para habilitar su exigibilidad exclusivamente para `distribuidora-las-jimenez`. Wompi queda fuera del servicio. Esta autorización operativa no reemplaza los gates de integridad de documentos, CI, Functions, Rules, aislamiento ni verificación del contrato; tampoco registra la aceptación del tenant. Diana debe aceptar personalmente desde su cuenta. No se alteran plan, precio ni vigencia pagada.
