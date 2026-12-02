# ADR-SAAS-113 — Enforcement verificable de aceptación legal por tenant

## Estado

**Propuesto para un rollout general; el corte limitado a Diana queda gobernado
por ADR-SAAS-115, aceptado el 2026-11-30.**

Goal: `G-SAAS-02 → M2 → E2.2`. Complementa ADR-SAAS-099; no la reemplaza.
Este ADR no autoriza activar `EXIGIBLE`, cambiar Rules/IAM remotos ni bloquear
clientes actuales.

## Contexto

ADR-SAAS-099 aprobó la aceptación contractual versionada por el administrador
representante y exige probar el enforcement en comandos, lecturas protegidas y
Rules antes de declarar los documentos exigibles. El PR #706 implementa el
recibo y la consulta para el administrador, pero el gate no cubre aún las
superficies de negocio.

Inspección estática del candidato #706, `7fdc214`:

- La consulta callable legal informa `EXIGIBLE/PREPARACION`; aceptar verifica
  estado del tenant y del bundle.
- El layout admin usa `AdminGuard`, `MarketingGuard` y
  `CommercialProfileGate`; no incluye un gate legal.
- `/pos` comprueba sesión, módulos, vertical y onboarding; no consulta aceptación
  contractual. Backoffice usa `PlatformGuard` y debe permanecer separado.
- Firestore Rules autorizan operaciones con membresía, rol, permisos y estado
  del tenant; no consultan aceptación legal. Los recibos sí deniegan lectura y
  escritura directa.
- Storage Rules autorizan por tenant/rol; no consultan aceptación.
- El barrido estático encuentra 88 apariciones de `onCall` en Functions y 10
  rutas `route.ts` bajo `app/api`. Esos conteos no sustituyen la clasificación
  individual de consumidores, endpoints públicos, webhooks y tareas programadas.

Un gate visual sería evadible con llamadas directas a Functions, Firestore,
Storage o API. Un gate backend que ignore las lecturas directas también sería
incompleto. Además, impedir acceso a soporte, consulta de documentos o ejercicio
de derechos por falta de aceptación crearía un bucle y no forma parte del
contrato aprobado.

## Decisión requerida

Definir una autoridad coherente para el estado de publicación exigible y la
aceptación del tenant que puedan consultar tanto el backend como Rules, y una
lista explícita de operaciones exceptuadas para preservar login, soporte,
derechos de privacidad y la propia aceptación.

## Alternativas

### A. Estado de release más proyección server-side por tenant — recomendada

Mantener un control de release legal autoritativo con bundle requerido y estado
`PREPARACION/EXIGIBLE`; mantener en cada empresa una proyección server-only del
recibo vigente aceptado. El recibo append-only de ADR-SAAS-099 sigue siendo la
evidencia canónica. Al aceptar, la misma transacción valida el recibo y actualiza
la proyección. Backend y Rules comparan ambas versiones.

La app puede dirigir al admin a aceptar, pero el bloqueo efectivo se aplica en:

- funciones tenant-aware para lecturas y mutaciones operativas;
- Firestore Rules para lecturas/escrituras directas de datos de negocio;
- Storage Rules para assets privados de negocio;
- handlers de `app/api` que operen sobre datos o acciones del tenant.

Las rutas públicas de documentos, autenticación, logout/recuperación, soporte,
consultas y reclamos de privacidad, aceptación legal, exportación/supresión
autorizadas y Backoffice de plataforma quedan fuera del gate operativo.
Marketing y vendedores no aceptan el contrato: si la versión es exigible y falta
la aceptación, reciben una salida informativa que identifica al administrador
que debe resolverla.

### B. Comprobación solo en Functions y rutas de API

Se valida aceptación en servicios server-side, pero no en lecturas/escrituras
directas de Firestore o Storage. No se recomienda porque deja accesos de negocio
alternativos.

### C. Gate solo en la interfaz

Se muestra la pantalla de aceptación al administrador y se ocultan módulos hasta
que acepte. No se recomienda: no protege APIs, reglas ni Storage.

## Consecuencias de la alternativa recomendada

- Se necesita una clasificación completa de cada callable, ruta HTTP, raíz de
  Firestore, regla Storage, tarea programada y flujo de autenticación antes de
  activar el control. Los conteos estáticos iniciales no son una certificación.
- La proyección de empresa es un índice operativo, no reemplaza ni modifica el
  recibo inmutable. Solo Admin SDK puede escribirla; Rules deniega su mutación
  desde el cliente.
- La autoridad del bundle requerido debe ser única y coherente con el catálogo
  versionado del release. Un estado `PREPARACION` deja operar como hoy; solo una
  activación separada y autorizada cambia el estado a `EXIGIBLE`.
- La versión aceptada debe coincidir exactamente con bundle, relación contractual
  y hash vigente. Cambio de contrato o de versión invalida la proyección para
  acceso operativo sin borrar el recibo anterior.
- Error, ausencia, discrepancia o versión desconocida falla cerrada para datos de
  negocio solo cuando el release está `EXIGIBLE`; los flujos exceptuados siguen
  disponibles.
- La activación para clientes existentes exige aviso y transición verificable.
  No se bloquea silenciosamente a Diana ni se registra aceptación por ella.
- Rules y Functions se despliegan en staging primero. La promoción de documentos
  a `EXIGIBLE`, las escrituras de configuración y cualquier despliegue productivo
  requieren gates operativos separados.

## Criterios de implementación y aceptación

1. Inventario revisado contra exports desplegables, rutas, Rules, Storage y
   consumidores reales; cada superficie queda `GATED`, `EXCEPTED` o `PUBLIC` con
   justificación y pruebas asociadas.
2. Tests Rules/Emulator prueban tenant sin aceptar, aceptación vigente, recibo
   ausente/corrupto, contrato cambiado y bundle obsoleto, tanto en lecturas como
   escrituras directas.
3. Tests Functions/API prueban que operaciones de negocio deniegan sin aceptación
   exigible y permiten con aceptación correcta; los endpoints de privacidad,
   soporte, auth y aceptación siguen funcionando.
4. Tests Storage cubren objetos privados y públicos según su clase, sin cambiar
   permisos entre tenants.
5. E2E staging cubre admin acepta, vendedor bloqueado hasta la aceptación,
   operación posterior, rechazo, cambio de versión, logout y recuperación.
6. Se verifica rollback de `EXIGIBLE` a `PREPARACION` sin eliminar recibos ni
   abrir escrituras cliente de aceptaciones.
7. El bundle permanece `PREPARACION` hasta aprobación factual/comercial,
   publicación controlada y fecha/aviso aprobados. Ningún test por sí solo
   convierte los borradores en vigentes.

## Alcance fuera de este ADR

- Autorizar términos, precios, renovaciones o responsabilidades comerciales.
- Obtener consentimientos personales de compradores, empleados u otros titulares.
- Publicar documentos en producción o definir su fecha de vigencia.
- Autorizar exportación, supresión, escrituras o cambios IAM en producción.
- Bloquear o marcar aceptado un tenant real durante la implementación.

## Rollback

Mantener compatibilidad con recibos históricos. La autoridad puede volver a
`PREPARACION` mediante una acción administrativa auditada, sin borrar evidencia.
Deshacer cambios de Rules/Functions con los artefactos anteriores y verificar
que los flujos de soporte y privacidad sigan disponibles. No cambiar aceptación
ni contrato del tenant como efecto del rollback.

## Aprobación

Pendiente. La alternativa recomendada es **A**. La aceptación de este ADR
autorizaría implementar y probar el enforcement en Emulator/staging; no
autorizaría activarlo para un cliente, despliegue productivo ni escrituras
remotas.
