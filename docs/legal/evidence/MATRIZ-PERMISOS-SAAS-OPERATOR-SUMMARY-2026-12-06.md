# Matriz runtime IAM — `saas-operator-summary` — 2026-12-06

**Goal:** `G-SAAS-02 → M2 → E2.2`
**ADR:** ADR-SAAS-105, migración gradual por codebase
**Alcance aprobado ahora:** implementación, Emulator y piloto solo en `micafe-pos-staging`; producción permanece bloqueada para este codebase.

## Codebase y preflight staging

- `firebase.json` declara el codebase `saas-operator-summary`, fuente
  `functions-operator-summary`.
- El inventario de `micafe-pos-staging` del 2026-12-06 encontró la callable
  `obtenerResumenOperadorSaas` `ACTIVE` en `us-central1` con la identidad
  Compute predeterminada. Su última actualización observada fue
  `2026-10-23T23:10:46.741126630Z`.
- El proyecto de staging tiene auditoría Firestore `DATA_READ` y `DATA_WRITE`
  bajo `datastore.googleapis.com`. Una relectura directa de la configuración
  de auditoría confirmó cero `exemptedMembers` para ambos tipos. La misma
  comprobación read-only en producción también confirmó `DATA_READ` y
  `DATA_WRITE` sin excepciones. No se modificó la política de auditoría de
  ninguno de los proyectos. Esta comprobación corrige el conteo previo, que
  trató un valor nulo como una excepción.
- El inventario productivo también encontró una `obtenerResumenOperadorSaas`
  `ACTIVE`, aún con la cuenta Compute predeterminada, última actualización
  `2026-10-25T06:38:10.468152998Z`. `main` incluye cambios posteriores en la
  reconciliación de suscripciones; por eso el piloto ejecuta el código actual
  de `main` en staging, no una sustitución manual de identidad en la función
  productiva.
- El preflight de staging confirmó que la identidad y el rol no existían.
  Después se creó `saas-operator-summary-runtime@micafe-pos-staging.iam.gserviceaccount.com`,
  el rol `projects/micafe-pos-staging/roles/saasOperatorSummaryRuntime` y un
  único binding de proyecto para esa identidad. La cuenta no tiene claves
  administradas por usuario.

## Operaciones que justifican permisos

| Camino de la callable | Colecciones/lecturas | Acciones | Permiso Firestore |
| --- | --- | --- | --- |
| Autorizar operador | `saas_operadores/{uid}` | Leer facultades y versión de autorización | `datastore.entities.get` |
| Resumen global | `empresas` | Enumerar negocios del panel de plataforma | `datastore.entities.list` |
| Detalle por empresa | `empresas`, `configuraciones`, `suscripciones`, `membresias`, `planes/{id}/versiones/{v}`, `suscripciones/{empresaId}/relaciones`, `incorporaciones`, `credenciales_operativas` | Lecturas documentales y consultas acotadas | `datastore.entities.get`, `datastore.entities.list` |
| Readiness de onboarding | `numeraciones`, `asignaciones_numeracion`, además de empresa/configuración/suscripción/plan | Consultas por `empresaId` y lecturas documentales | `datastore.entities.get`, `datastore.entities.list` |
| Diagnóstico de provisioning | `provisionamientos_empresariales` | Consulta acotada por empresa | `datastore.entities.list` |
| Operador ausente, inactivo o sin facultad | `saas_auditoria_obligaciones`, `saas_auditoria` | Crear obligación, leer evidencia/obligación y marcar obligación emitida | `datastore.entities.get`, `datastore.entities.create`, `datastore.entities.update` |

La ruta positiva del resumen es de solo lectura. Las escrituras se limitan al
registro append-only de la denegación y su obligación transaccional. El código
no elimina entidades ni llama a Auth, Storage, Scheduler, Cloud Run o APIs IAM.

## Rol mínimo candidato

El rol aplicado desde `iam/saas-operator-summary-runtime-role.yaml` contiene:

- `datastore.databases.get`
- `datastore.entities.get`
- `datastore.entities.list`
- `datastore.entities.create`
- `datastore.entities.update`

No incluye `datastore.entities.delete`, Auth, Storage, Scheduler, Cloud Run,
IAM ni permisos de despliegue. Los permisos de Firestore son de alcance de
proyecto; no aíslan colecciones por IAM. La autorización de plataforma y la
proyección server-side siguen siendo obligatorias. Este rol reduce autoridad
de infraestructura y debe confirmarse en staging con las rutas positivas y de
denegación antes de promoverlo.

## Plan de validación del piloto

1. Probar el mapeo de identidad: solo staging usa la cuenta nueva; Emulator no
   necesita identidad real; producción y proyectos no aprobados fallan cerrado.
2. Ejecutar build/discovery aislado y pruebas de la callable/autoridad/auditoría.
3. Repetir preflight de staging y crear identidad/rol solo después de revisar
   el PR y confirmar auditoría Data Access activa.
4. Desplegar únicamente `functions:saas-operator-summary` en staging.
5. Verificar runtime dedicado, revisión `READY`, 100 % de tráfico, smoke
   positivo autenticado y denegación sintética con su evidencia de auditoría.
6. Si un permiso o endpoint no concuerda con esta matriz, detener este codebase;
   no ampliar automáticamente el rol.

## Resultado del piloto en staging

- **Secuencia de revisión:** el runtime, la identidad y el binding de staging
  se desplegaron antes de abrir este PR. El responsable había autorizado el
  piloto sintético solo en staging; aun así, el orden difiere del paso 3 del
  plan del ADR, que indica revisar el PR antes de crear la identidad y el rol.
  Se deja explícito para revisión técnica. No se extrapola esta excepción a
  producción ni a otros codebases.
- **Despliegue:** el 2026-12-06 a las `22:48:35Z`, la callable quedó `ACTIVE`
  con `saas-operator-summary-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
  La revisión `obtenerresumenoperadorsaas-00003-cal` quedó `READY` con 100 % del
  tráfico. El árbol del código y dependencias desplegados quedó registrado en
  el commit `03282c3c5707c2915905362d4f815e8f4da62e4a`; no hubo cambios en esa
  función entre el despliegue y ese commit. Producción no se modificó.
- **Smoke autenticado:** desde una sesión autorizada del Backoffice de staging,
  `/backoffice` cargó el panorama operativo: 3 empresas sintéticas, 4 alertas y
  0 alertas críticas. La consola del navegador no registró errores ni avisos.
  No se abrió ninguna ficha individual ni se envió ningún comando.
- **Auditoría Firestore:** después del despliegue, los Data Access logs
  registraron primero 56 operaciones para la identidad runtime: 40
  `BatchGetDocuments` y 16 `RunQuery`, todas autorizadas. Después de la prueba
  negativa sintética, el total observado en una ventana de seis horas fue 61:
  43 `BatchGetDocuments`, 16 `RunQuery` y 2 `Commit`; los 61 eventos tuvieron
  estado autorizado. Los dos commits corresponden al registro transaccional de
  la denegación (evidencia append-only y obligación de auditoría). No se
  registraron rutas ni contenido de documentos en esta evidencia. La identidad
  runtime no está excluida de la auditoría.
- **Prueba negativa autenticada:** se obtuvo desde el frontend verificado de
  `micafe-pos-staging` una cuenta Auth temporal sintética, se comprobó que el
  `aud` del ID token correspondía a `micafe-pos-staging` y se invocó la URI de
  `obtenerResumenOperadorSaas` consultada en ese proyecto. La respuesta fue
  HTTP `403`, `PERMISSION_DENIED`, como se esperaba para una identidad sin
  registro ni facultad de plataforma. La cuenta sintética se eliminó
  correctamente al finalizar; no se envió correo. La única persistencia de la
  prueba son los dos registros técnicos de auditoría append-only ya contados
  arriba, en staging. No se guardaron email, UID ni token.
- **Pruebas:** build del codebase aislado y 5/5 pruebas de discovery pasaron;
  build de `functions` y 15/15 pruebas de resumen, autorización y auditoría
  pasaron. `npm audit` y `npm audit --omit=dev` en el codebase aislado reportaron
  0 vulnerabilidades luego de actualizar dependencias transitivas dentro de
  versiones compatibles.
- **Límite:** los caminos positivo y negativo de esta callable están probados
  en staging. La prueba negativa no sustituye pruebas de aislamiento entre
  tenants para otras callables ni la auditoría de los demás codebases.
  `roles/editor` permanece en el proyecto para rollback; este piloto no completa
  el inventario de los demás codebases ni autoriza retirarlo.

Este piloto no autoriza despliegue productivo de `saas-operator-summary` ni
cambios a otros codebases. El siguiente gate es revisión e integración del PR,
seguido de preflight productivo propio antes de promover esta identidad.
