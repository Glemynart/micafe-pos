# ADR-SAAS-116 — Captura y verificación de la ficha de tratamiento por tenant

## Estado

**Aceptado — 2026-12-01 por aprobación expresa del responsable; alcance operativo ampliado a staging sintético el 2026-12-02 y a un corte técnico productivo acotado el 2026-12-03 por aprobación expresa.**

Goal: `G-SAAS-02 → M2 → E2.2`. Complementa ADR-SAAS-108 y ADR-SAAS-115. La aprobación inicial autorizó implementación local y pruebas Emulator con datos sintéticos. El 2026-12-02 se autorizó además un corte limitado a staging sintético para validar este PR. El 2026-12-03, el responsable autorizó expresamente trabajar en producción para completar este corte: desplegar Rules y el codebase `saas-legal` desde PR #709, y permitir el rollout automático de App Hosting después de integrar ese PR. Esta extensión no autoriza publicar documentos legales, activar exigibilidad, capturar declaraciones reales, aceptar por Diana, exportar o suprimir datos reales, usar Storage, enviar correos ni modificar otros codebases o retirar `roles/editor`.

## Contexto

ADR-SAAS-108 acepta que el anexo se construya como un snapshot tenant-específico
con fuentes versionadas y verificadas. ADR-SAAS-115 consume ese snapshot y falla
cerrado cuando falta o cambia. El repositorio no contiene un escritor de
`saas_legal_tenant_annexes`: la función actual solo lee y valida la colección;
las pruebas la siembran directamente.

La ficha exige identidad y representación del negocio, instrucciones del
responsable, módulos, categorías y finalidades, contacto autorizado, proveedores
y regiones, conservación y controles. Hoy no existe una ruta para que el negocio
declare sus instrucciones ni un proceso explícito que distinga una declaración
pendiente de una fuente verificada. Permitir que un operador marque cualquier
entrada como `VERIFICADO` sin una autoridad y evidencia definidas permitiría
presentar un anexo inexacto como contractual.

No se deben copiar RUT, cédulas u otros soportes de identidad a Firestore ni a
Storage. Las referencias de verificación deben ser opacas y no contener números
de documento, correos, teléfonos ni enlaces con credenciales.

## Decisión requerida

Definir quién puede declarar, verificar y versionar los datos del anexo de un
tenant antes de que el snapshot quede disponible para aceptación.

## Alternativas

### A. Declaración del tenant y verificación separada por Dusema — recomendada

Un administrador activo del tenant completa su perfil de negocio e instrucciones
en la sesión de su negocio. El servidor guarda la declaración como
`PENDIENTE_VERIFICACION`, con UID y fecha de servidor, y no la usa para aceptar.
Un verificador de Dusema con una facultad dedicada revisa fuera del POS la fuente
oficial o instrucción autorizada, registra solo una referencia opaca del soporte,
la fuente/tipo, UID verificador y fecha, y confirma los campos comprobados. No se
almacenan copias del soporte.

Solo tras ambas etapas el servidor puede producir la fuente `VERIFICADO` que
consume ADR-SAAS-108. La confirmación aumenta la revisión del anexo e invalida,
atómicamente, el control de exigibilidad de ADR-SAAS-115. Las instrucciones de
tratamiento deben ser confirmadas por el administrador del negocio; el
verificador no las inventa ni las sustituye. La facultad de verificación debe
ser específica, revocable y distinta de aceptar por el tenant o activar el
release.

### B. Declaración y autoverificación por el administrador del tenant

El admin declara identidad, representación e instrucciones y las marca
`VERIFICADO` en un solo flujo con su propia confirmación. Reduce el trabajo de
Dusema, pero no distingue una fuente revisada de una declaración unilateral y
debilita el requisito de ADR-SAAS-108 de usar datos verificados. No recomendada.

### C. Provisionamiento manual exclusivo por Dusema

Un operador de plataforma crea directamente toda la ficha fuera de un flujo del
tenant y registra referencias de soporte. Evita desplegar un formulario del
cliente, pero dificulta obtener instrucciones genuinas del responsable y deja
una escritura privilegiada sin flujo auditable por el tenant. No recomendada.

## Consecuencias de la recomendación

- Se agregan estados separados de declaración y verificación; una declaración
  incompleta o pendiente nunca puede alimentar un snapshot aceptable.
- El tenant solo puede leer y proponer cambios a su propia ficha por Functions
  autenticadas. Rules siguen negando lecturas/escrituras directas de la fuente
  canónica y del snapshot.
- La verificación y promoción se realizan en una callable de servidor con
  facultad dedicada, tenant explícito, validación estricta de referencias,
  auditoría append-only e invalidación atómica del release.
- Las instrucciones se confirman por el admin activo del tenant. El flujo no
  presume que módulos/plan sean instrucciones; no captura autorizaciones de los
  titulares de datos.
- Cada nueva verificación crea versión nueva; recibos y snapshots anteriores no
  se modifican. Revocar una verificación invalida la exigibilidad sin borrar
  historial.
- Ningún paso envía correo, almacena archivos de identidad, activa Storage,
  exporta datos ni modifica términos, Trial, precio, plan o producción.

## Validaciones requeridas si se aprueba

1. Un admin activo solo puede declarar para su tenant; membresía inactiva, rol
   insuficiente y tenant vecino son denegados.
2. Declaraciones incompletas o sin instrucción afirmativa permanecen pendientes
   y el snapshot/aceptación falla cerrado.
3. El mismo admin no puede verificar su propia ficha salvo decisión empresarial
   posterior expresa y auditada; el verificador necesita la facultad dedicada.
4. Referencias con PII, URLs/tokens, soportes adjuntos o campos inesperados son
   rechazados.
5. Verificación escribe fuente y auditoría de forma atómica, incrementa revisión
   e invalida la exigibilidad; reintentos no duplican auditoría ni versiones.
6. Cambio o revocación de la fuente hace fallar el snapshot/hash y preserva
   recibos existentes.
7. Emulator/Rules/E2E usa solo tenants y datos sintéticos. Todo smoke de staging
   requiere autorización operativa separada, cotejo de SHA/frontend/Functions/
   Rules y verificación de limpieza de sus datos sintéticos.
8. Se demuestra que otros tenants, contrato, oferta y Trial no cambian.

## Límites

La aprobación permite implementar y probar con datos sintéticos en Emulator.
La autorización operativa del 2026-12-02 permitió desplegar el candidato #709
solo en `micafe-pos-staging` y ejecutar allí el smoke sintético documentado. El
responsable amplió el 2026-12-03 esa autorización para un corte técnico
productivo específico: Rules y `saas-legal` de #709 antes del merge, seguidos
del rollout automático de App Hosting tras la integración. El preflight, CI,
auditoría y comprobación de cada release siguen siendo obligatorios. La
extensión no valida la identidad ni completa la ficha de Diana, no publica los
documentos, no permite su aceptación ni autoriza exportaciones/supresiones
reales, Storage, correo u otros codebases. El tenant permanece en preparación
hasta que se superen los gates de ADR-SAAS-115 y Diana acepte personalmente el
bundle exacto que corresponda.

## Aprobación

Aceptado el 2026-12-01: alternativa **A**, declaración del tenant y verificación separada por Dusema. El 2026-12-02, después del preflight, el responsable autorizó extender el alcance operativo de #709 a staging sintético únicamente. No se alteran la decisión de arquitectura ni los límites de producción.

**Extensión operativa del 2026-12-03:** el responsable autorizó completar este corte en producción, de manera acotada a los componentes y límites enumerados en el estado y en “Límites”. No se modifica el diseño aceptado ni se habilita la aceptación contractual.
