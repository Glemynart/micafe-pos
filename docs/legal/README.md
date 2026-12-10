# Dusema POS — documentos legales versionados

El bundle versionado actual es v0.18. Las cuatro fuentes legales y sus copias
públicas deben conservar la misma huella, comprobada por
npm run test:legal-bundle.

## Documentos

- [Términos del servicio](terminos-servicio.md).
- [Política de tratamiento de datos personales](politica-tratamiento.md).
- [Aviso de privacidad y autorización](aviso-autorizacion.md).
- [Anexo de tratamiento por cuenta del negocio](anexo-tratamiento.md).
- [Revisión interna y fuentes jurídicas de v0.18](REVISION-V0.18-2026-12-06.md).

Los cuatro documentos se sirven bajo public/legal/v0.18. El Término y el
Anexo son contractuales; la Política y el Aviso informan y no registran por sí
solos consentimiento de titulares terceros.

## Exigibilidad por negocio

El bundle publicado no cambia por sí solo contratos previos ni habilita
aceptación a todos los negocios. El servidor requiere un control de release
específico para el tenant, ligado al contrato vigente, los documentos exactos y
la ficha particular verificada. Para Distribuidora Las Jiménez, Diana debe
declarar la ficha en su sesión; una persona verificadora de Dusema distinta
contrasta las referencias; después Diana acepta desde su propia cuenta. El pago
anual ya conciliado no equivale a aceptar una versión posterior.

## Próxima experiencia de aceptación — ADR-SAAS-121

ADR-SAAS-121 fue aceptado el 2026-12-10. Para una siguiente versión, define
mostrar al administrador autenticado los cuatro documentos, pedir aceptación
expresa de Términos y Anexo estándar y guardar un recibo ligado a la versión,
hash, contrato, tenant y sesión. La Política y el Aviso se presentan como
informativos; la aceptación empresarial no representa consentimiento de
clientes, empleados ni otros titulares.

El bundle v0.18 que hoy está publicado no se modifica retroactivamente y su
Anexo todavía exige una ficha particular. No se debe pedir que Diana acepte
v0.18 con la experiencia simplificada. Una versión candidata corregida debe
resolver esa contradicción y superar la revisión factual/legal antes de que el
control de release del tenant pueda exigirla. La ficha y las adendas de
tratamientos particulares dejarán de bloquear el contrato base, pero las
funciones que queden fuera del Anexo estándar requerirán su instrumento
particular.

El paquete de trabajo [candidato v0.19](candidato-v0.19/REVISION.md) aplica ese
cambio a borradores, pero sigue **NO APROBADO PARA PUBLICAR**: no está en
`public/legal`, no está configurado como bundle vigente y conserva verificaciones
factuales y jurídicas pendientes.

La publicación no certifica exportación integral, supresión, restauración,
eliminación de copias de proveedores ni cumplimiento integral de cada cliente.
Esas capacidades y responsabilidades se describen con sus límites en los
documentos.

## Fuentes y evidencia

- [Revisión interna y dictamen de publicación v0.18](REVISION-V0.18-2026-12-06.md).
- [Auditoría Data Access de Firestore en producción](evidence/FIRESTORE-DATA-ACCESS-PRODUCCION-2026-12-06.md).
- [ADR-SAAS-115: exigibilidad legal por tenant](../../ADR-SAAS-115-activacion-legal-por-tenant.md).
- [ADR-SAAS-116: ficha y verificación del anexo](../../ADR-SAAS-116-ficha-anexo-tratamiento-tenant.md).
- [ADR-SAAS-120: integridad del control de plazos](../../ADR-SAAS-120-integridad-control-plazos.md).
- [ADR-SAAS-121: aceptación simple del bundle por tenant](../../ADR-SAAS-121-aceptacion-simple-documentos-tenant.md).

La conciliación histórica v0.17 se conserva en
[README-HISTORICO-V0.17-2026-12-03](README-HISTORICO-V0.17-2026-12-03.md);
sus snapshots y afirmaciones operativas son históricos y no describen el corte
actual.
