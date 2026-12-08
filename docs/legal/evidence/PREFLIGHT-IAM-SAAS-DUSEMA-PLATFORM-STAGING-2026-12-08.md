# Preflight IAM de `saas-dusema-platform` — staging — 2026-12-08

**Alcance autorizado:** solo el proyecto `micafe-pos-staging` (`192423427245`),
después de PR revisable, con identidad dedicada y prueba sintética. No se
consultó `micafe-pos`, no se leyeron valores de secretos y no se accedió a
datos de Diana.

## Causa del aviso en Backoffice

La UI invoca `consultarTenantDusemaSaas`, pero el inventario de Functions de
staging no contiene esa callable. El source sí existe y está aislado en el
codebase `saas-dusema-platform`; no es una falla de
`saas-platform-tenant-access`.

## Metadatos observados en staging

- Cuenta activa de lectura: `segucor0526@gmail.com`; proyecto gcloud activo:
  `micafe-pos-staging`.
- `firebase.json` dirige el codebase a `functions-dusema-platform` y su única
  exportación es `consultarTenantDusemaSaas`.
- Los seis Secrets declarados por la callable existen con versión `1` en estado
  `enabled`: `DUSEMA_ADMIN_BASE_URL`, `DUSEMA_S2S_ISSUER`,
  `DUSEMA_S2S_AUDIENCE`, `DUSEMA_S2S_KID`, `DUSEMA_S2S_ENVIRONMENT` y
  `DUSEMA_S2S_PRIVATE_KEY`. No se obtuvieron sus valores.
- Las políticas IAM por secreto no contienen bindings. La política del proyecto
  conserva `roles/editor` en Compute, Cloud Services y App Engine; no se observó
  un binding de proyecto `roles/secretmanager.secretAccessor` para runtime.
- Existe `saas-platform-tenant-runtime`, pero su scope corresponde a otro
  codebase. No existe una identidad `saas-dusema-platform-runtime`.
- No se modificó IAM ni se desplegó la Function durante este preflight.

## Matriz propuesta y controles

La callable necesita Firestore para resolver empresa/binding y escribir la
auditoría. El rol custom versionado en
`iam/saas-dusema-platform-runtime-role.yaml` contiene únicamente:

- `datastore.databases.get`
- `datastore.entities.get`, `datastore.entities.list`
- `datastore.entities.create`, `datastore.entities.update`

Los permisos `roles/secretmanager.secretAccessor` se asignarán por separado y
solo sobre los seis Secrets de integración. No se agregan permisos Auth,
Storage, Rules, Delete o administración de proyecto. Se conserva Compute
`roles/editor` durante el piloto para rollback; no se autoriza retirarlo.

## Validación local y deuda de dependencias

- Build independiente de `saas-dusema-platform`: PASS.
- Pruebas del paquete: 14/14 PASS; incluyen autorización/aislamiento,
  discovery exacto, identidad fail-closed y permisos del rol.
- `npm audit fix` no forzado quitó las dos vulnerabilidades críticas del árbol
  de producción. Quedan seis vulnerabilidades moderadas en dependencias
  transitivas (`glob`/`minimatch` vía `gaxios`/`google-gax`); no se forzaron
  actualizaciones mayores.
- El preflight externo de Firebase Functions/Google Cloud CLI no pudo
  contrastarse con Context7 porque la cuota mensual de la herramienta estaba
  agotada. La configuración de runtime sigue el patrón local ya probado en
  codebases IAM de staging.

## Gate antes del deploy

Después de integrar el PR, repetir lectura de IAM y auditoría Data Access de
Firestore. Crear la cuenta/rol dedicados y seis bindings Secret Accessor por
recurso; verificar el `serviceAccount` del manifiesto; desplegar solo
`functions:saas-dusema-platform:consultarTenantDusemaSaas`. El smoke usará una
empresa y un binding sintéticos hacia un ID externo inexistente; debe devolver
un resultado normalizado, registrar auditoría y limpiar los documentos de
prueba. Si el entorno externo no permite probar ese caso sin tocar un tenant
real, detener el smoke positivo y dejarlo documentado.
