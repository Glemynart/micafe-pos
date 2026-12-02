# ADR-SAAS-115 — Activación contractual limitada por tenant

## Estado

**Aceptado — 2026-11-30, por aprobación expresa del responsable en este hilo.**

Goal: `G-SAAS-02 → M2 → E2.2`. Complementa ADR-SAAS-099 y precisa, para la
activación limitada a Diana, el enforcement por tenant relacionado en ADR-SAAS-113.
La aprobación autoriza la implementación, pruebas locales/Emulator y el preflight
correspondiente de staging. No publica documentos por sí sola, no registra la
aceptación de Diana, no modifica el Trial ni la oferta y no permite saltar los
gates de seguridad y release de las fases 8–9 de la misión vigente.

## Contexto

El objetivo operativo es presentar documentos contractuales únicamente a
Distribuidora Las Jiménez y permitir que su administradora los acepte desde su
propia sesión. No se debe habilitar ni bloquear por accidente a los demás
tenants.

La implementación versionada de ADR-SAAS-099 registra un recibo server-side,
pero el bundle actual es global y está en `PREPARACION`; ADR-SAAS-113 propone un
enforcement coherente entre backend y Rules, pero sigue sin aprobar. Cambiar el
estado global del bundle a `EXIGIBLE` podría alcanzar a otros clientes. Un guard
visual o limitar la aceptación a una sola pantalla no protegería operaciones
directas.

El preflight del 2026-11-30 confirmó además que el tenant no tiene recibos de
aceptación, ficha de anexo ni autoridad de contacto de privacidad. La suscripción
conserva la oferta anual manual aprobada por ADR-SAAS-087, pero su Trial de 15
días terminó el 2026-11-09. La aceptación de documentos no puede extenderlo,
reiniciarlo ni convertir el saldo anual en un contrato activo.

## Decisión requerida

Definir cómo se publica un bundle y se exige su aceptación para un único tenant,
manteniendo una autoridad verificable para Functions, API y Rules y sin alterar
la experiencia de otros clientes.

## Alternativas

### A. Control de exigibilidad por tenant — recomendada

Separar la publicación/versionado del bundle de la activación contractual de
cada negocio. Mantener un catálogo inmutable de documentos publicados y un
control server-only por tenant que identifica el bundle y contrato requeridos,
su estado, revisión y evidencia de transición. La configuración para Diana
apunta a un único bundle exacto y a una única referencia contractual.

El recibo append-only de ADR-SAAS-099 continúa como evidencia canónica. Una
proyección server-only del recibo vigente, ligada a tenant, contrato, bundle y
revisión de activación, permite que las Functions y Rules consulten el mismo
estado operativo. Solo Admin SDK/servicio autorizado puede modificar control o
proyección; Rules niega escrituras del cliente. El control no acepta en nombre
de Diana.

El enforcement debe aplicar solo cuando el control de ese tenant está activo y
para el bundle exacto. Se prueban y documentan como `EXCEPTED` las rutas públicas
de documentos, autenticación, recuperación, soporte, derechos de privacidad,
aceptación y Backoffice de plataforma. Se clasifican las operaciones de datos de
negocio y se protege cada superficie usada por Diana, incluidas Functions,
rutas API y acceso directo a Firestore; Storage queda fuera de uso en este corte
y no se cambia su configuración.

El despliegue se hace en staging con datos sintéticos primero. Para producción,
la activación requiere documentos aptos, contrato/Trial vigente reconciliado,
ficha tenant verificada, preflight de identidad runtime y Rules, SHA compatible
y operación de release auditada. La activación inicial solo puede referirse a
`distribuidora-las-jimenez`; no se cambia el comportamiento de los demás
tenants.

### B. Exigibilidad global del bundle

Publicar el bundle como exigible para todos los tenants y coordinar una transición
general. No se recomienda para este objetivo: amplía el alcance, podría
bloquear clientes no informados y requiere una migración contractual de toda la
población.

### C. Aceptación visible sin enforcement

Dejar la pantalla de aceptación accesible sin bloquear operaciones de negocio.
No se recomienda como solución final: registra el recibo, pero no garantiza que
el servicio opere bajo las condiciones aceptadas ni evita rutas alternas.

## Consecuencias y límites

- A mantiene separado el estado global de publicación del alcance de
  exigibilidad por tenant.
- El ID, versión y hash de cada texto deben ser inmutables; un cambio material
  crea una versión nueva y puede exigir una aceptación nueva para el tenant
  afectado, sin alterar recibos previos.
- Si falta el control, el recibo, el contrato o hay una discrepancia de revisión,
  el backend falla cerrado para operaciones de negocio únicamente cuando ese
  tenant está formalmente incluido. Las rutas exceptuadas continúan disponibles.
- Ninguna aceptación, control de release o proyección modifica Plan, precio,
  duración, fecha o estado comercial del Trial.
- La interfaz separa el contrato comercial y el anexo de tratamiento de los
  avisos informativos y de cualquier autorización personal de titulares. La
  aceptación de Diana no autoriza por terceros.
- El inventario de Functions, API, Rules y consumidores debe ser completo para
  las operaciones que se declaren protegidas. Conteos estáticos o un E2E visual
  por sí solos no acreditan enforcement.
- La aprobación de este ADR habilita implementación y pruebas locales/Emulator,
  además del preflight de staging definido en la misión vigente. El despliegue
  productivo queda condicionado a que documentos aptos, condiciones comerciales
  reconciliadas, identidad runtime, Rules, SHA y smoke satisfagan los gates de
  release; la aprobación no sustituye esas evidencias. Nunca permite aceptar en
  nombre de Diana ni cambiar precio, plan o Trial.

## Validación requerida

1. Tenant incluido sin recibo: operaciones de negocio denegadas; lectura de
   documentos, privacidad, recuperación y soporte disponibles.
2. Tenant incluido con recibo válido: operaciones incluidas permitidas.
3. Tenant no incluido: conserva exactamente el comportamiento previo.
4. Usuario sin facultad, membresía inactiva o tenant vecino: aceptación y
   escrituras denegadas.
5. Hash/bundle/contrato/revisión ausentes, alterados o vencidos: falla cerrada
   para el tenant incluido, sin modificar historial.
6. Reintento y concurrencia: un recibo consistente e inmutable.
7. Rules/Emulator, Functions y rutas API prueban lecturas y escrituras por
   tenant; rutas exceptuadas siguen operando.
8. Staging solo con fixture sintético; rollback de exigibilidad no borra recibos
   ni altera condiciones comerciales.
9. Smoke posterior identifica el SHA servido y confirma que no hubo efecto en
   otros tenants.

## Rollback

Una acción administrativa auditada puede pausar la exigibilidad de ese tenant o
devolver su control a preparación. No borra recibos ni cambia el contrato, la
oferta, el Trial o la información del negocio. Se restauran artefactos
compatibles de Functions/Rules y se verifica que los flujos de privacidad y
soporte sigan accesibles.

## Aprobación

Aceptado el 2026-11-30: alternativa **A**, control de exigibilidad por tenant,
limitado inicialmente a Distribuidora Las Jiménez y sujeto a todos los criterios
de este ADR.
