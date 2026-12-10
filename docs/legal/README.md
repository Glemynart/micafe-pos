# Dusema POS — documentos legales versionados

El bundle publicado que prepara este release es v0.19. Las fuentes legales y
los cuatro archivos de `public/legal/v0.19` deben conservar la misma huella;
`npm run test:legal-bundle` comprueba esa integridad.

## Documentos

- [Términos del servicio](terminos-servicio.md).
- [Política de tratamiento de datos personales](politica-tratamiento.md).
- [Aviso de privacidad](aviso-autorizacion.md).
- [Anexo de tratamiento por cuenta del negocio](anexo-tratamiento.md).
- [Revisión interna final v0.19](REVISION-V0.19-2026-12-10.md).
- [Revisión histórica del primer candidato v0.19](candidato-v0.19/REVISION.md).

Las cuatro rutas públicas del release son `/legal/v0.19/terminos-servicio.md`,
`/legal/v0.19/politica-tratamiento.md`, `/legal/v0.19/aviso-autorizacion.md`
y `/legal/v0.19/anexo-tratamiento.md`. Términos y Anexo son contractuales. La
Política y el Aviso informan; mostrarlos o descargarlos no registra por sí solo
consentimiento de titulares terceros.

## Vigencia y aceptación por negocio

La publicación de documentos informativos no significa que todos los negocios
hayan aceptado un contrato nuevo. La exigibilidad contractual requiere un
control específico del tenant ligado al contrato comercial vigente, al bundle
exacto y a las huellas de Términos y Anexo. Para Distribuidora Las Jiménez, el
control se activa únicamente para ese tenant. Diana debe revisar y aceptar la
versión desde su propia sesión; ni el pago anual ni una acción de Dusema cuentan
como aceptación en su nombre.

ADR-SAAS-121 define el click-wrap: el administrador autenticado revisa los
cuatro documentos; acepta expresamente Términos y Anexo estándar; el sistema
guarda un recibo ligado a versión, hashes, contrato, tenant y sesión. El Anexo
estándar no requiere completar una ficha particular para contratar el servicio
base. Funciones o tratamientos fuera de su alcance requieren evaluación e
instrumento separado antes de habilitarse.

El bundle global anterior v0.18 se conserva en `public/legal/v0.18` para
preservar evidencia histórica. Aceptaciones existentes no se reescriben. Los
cambios a v0.19 no alteran plan, precio, pagos ni período contratado.

## Alcance y límites

La revisión interna describe los flujos observados, las responsabilidades de
Dusema y del negocio, los proveedores identificados y las incertidumbres que no
se pudieron comprobar. No es un dictamen de abogado externo ni certifica el
cumplimiento integral de todos los clientes.

La exportación integral, supresión, expiración de copias y restauración no están
certificadas con datos reales. La migración IAM productiva tampoco está completa.
Los documentos no prometen una purga integral ni una fecha global de borrado y
describen el riesgo de privilegio pendiente. La publicación no elimina estas
limitaciones.

## Fuentes y evidencia

- [Revisión interna y fuentes jurídicas v0.19](REVISION-V0.19-2026-12-10.md).
- [Revisión histórica v0.18](REVISION-V0.18-2026-12-06.md).
- [Postflight de publicación v0.18](evidence/PRODUCCION-LEGAL-V018-POSTDEPLOY-2026-12-06.md).
- [Auditoría Data Access Firestore](evidence/FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md).
- [ADR-SAAS-115: exigibilidad legal por tenant](../../ADR-SAAS-115-activacion-legal-por-tenant.md).
- [ADR-SAAS-116: ficha y verificación del Anexo](../../ADR-SAAS-116-ficha-anexo-tratamiento-tenant.md).
- [ADR-SAAS-120: integridad del control de plazos](../../ADR-SAAS-120-integridad-control-plazos.md).
- [ADR-SAAS-121: aceptación simple del bundle por tenant](../../ADR-SAAS-121-aceptacion-simple-documentos-tenant.md).

La conciliación histórica v0.17 se conserva en
[README-HISTORICO-V0.17-2026-12-03](README-HISTORICO-V0.17-2026-12-03.md).
