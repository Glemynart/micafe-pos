# Revisión interna final del release legal v0.19

**Fecha de revisión:** 10 de diciembre de 2026  
**Dictamen interno de contenido:** **APROBADO PARA PUBLICACIÓN DOCUMENTAL**, con los límites de este informe.  
**Estado operativo:** la publicación depende de integrar y desplegar el mismo SHA en App Hosting, `saas-legal` y Firestore Rules, y verificar las huellas en producción. La aceptación contractual se habilita solo mediante control por tenant para `distribuidora-las-jimenez`; Diana debe aceptarlo personalmente.

Esta es una revisión interna del responsable del proyecto, no un dictamen de un abogado externo, una certificación de cumplimiento integral ni una garantía de que cada negocio cumpla sus obligaciones. No se registró ni se simula una aceptación de Diana.

## Alcance y decisión

Se revisaron los cuatro textos, la política de versiones y el flujo de click-wrap aprobado por ADR-SAAS-121. La versión 0.19 corrige la contradicción de v0.18: el contrato SaaS estándar y su Anexo ya no dependen de completar una ficha privada específica de cada tenant. El Anexo cubre solo los tratamientos estándar descritos; una capacidad fuera de ese marco requiere evaluación y acuerdo separado antes de habilitarla.

La publicación informativa de Política y Aviso no equivale a consentimiento de los titulares cuyos datos ingresan los negocios. El contrato exige la aceptación expresa de Términos y Anexo por el administrador autenticado que declara tener facultad para representar al negocio. El recibo se liga al tenant, la versión, los hashes, el contrato y la sesión. Para Diana, ningún administrador de Dusema acepta en su nombre.

Se conserva v0.18 y todo recibo histórico sin alterar. La publicación de v0.19 no modifica plan, precio, pagos, vigencia ni otras condiciones particulares vigentes.

## Revisión de los cuatro documentos

| Documento | Tipo en el flujo | Hallazgo y decisión |
|---|---|---|
| Términos del servicio | Contractual | Identifica al prestador y canales; distingue oferta, aceptación y pago; no presume renovación ni retracto aplicable a todo cliente; aclara que el POS no vende los productos de los tenants ni es el acreedor de su cartera. Aprobado para publicación. |
| Política de tratamiento | Informativo | Separa los usos propios de Dusema de los datos tratados por instrucciones del negocio; informa categorías, finalidades, derechos, canales, ubicaciones y conservación; no convierte el click-wrap empresarial en autorización de terceros. Aprobada para publicación. |
| Aviso de privacidad | Informativo | No se titula ni presenta como autorización universal; identifica contacto, derechos y canal manual. Separa la información pública del consentimiento personal cuando este se requiera. Aprobado para publicación. |
| Anexo de tratamiento | Contractual | Define instrucciones y responsabilidades estándar; excluye usos no descritos y no exige ficha particular como condición del contrato base. Distingue registros de cartera del negocio y cobranza o reporte de crédito. Aprobado para publicación con esos límites. |

Los textos indican que exportación integral, supresión, restauración y expiración de todas las copias no están certificadas con datos reales. No prometen borrado instantáneo, plazo global de purga, disponibilidad continua, atención automática de PQR ni capacidades fiscales que no estén habilitadas. Incluyen los canales reales informados por el prestador y señalan que son manuales y no emiten radicado automático.

## Posición jurídica aplicada

- **Datos personales — Ley 1581 de 2012 y Decreto 1074 de 2015:** el rol depende de las finalidades y medios efectivos. Dusema es responsable de sus datos de contratación, autenticación, seguridad y soporte; para los datos de clientes, proveedores y personal que el negocio registra por sus fines, Dusema actúa como encargado en el alcance de las instrucciones. La aceptación del SaaS no reemplaza el aviso, base jurídica ni autorizaciones que correspondan al negocio frente a sus titulares.
- **Información crediticia — Leyes 1266 de 2008 y 2157 de 2021:** que el POS guarde facturas, saldos y abonos internos no convierte automáticamente a Dusema en acreedor, fuente u operador de información. La calificación depende de quién concede el crédito, usa, comunica o reporta información y ante quién. El Anexo no ofrece reportes a centrales ni traslada a Dusema las decisiones de crédito del negocio.
- **Suplantación y crédito comercial — Ley Estatutaria 2573 de 2026:** la ley fue promulgada en mayo de 2026 y el término general de seis meses del artículo 13 ya había transcurrido al 10 de diciembre. Su texto se dirige, entre otros, a establecimientos comerciales con competencia para ofrecer bienes o servicios a crédito. Como Diana vende mercancía a crédito, el Anexo adopta para el negocio una postura preventiva frente a las salvaguardas de suplantación, sin afirmar que todo artículo sobre reportes de la Ley 1266 aplique automáticamente ni que Dusema realice cobro. Las obligaciones recaen en quien ofrece el bien/crédito o realiza la gestión que corresponda; el POS no decide si ocurrió fraude ni automatiza esos trámites. La aplicación concreta debe atender el tipo de crédito y la competencia regulada.
- **Cobranza — Ley 2300 de 2023:** quien contacte consumidores para cobrar, directa o indirectamente, debe cumplir las reglas aplicables de canales, horarios y periodicidad. El negocio que gestiona sus propias cuentas debe clasificar la relación y realizar esa gestión; Dusema solo almacena o procesa los datos operativos bajo instrucciones, y el POS no envía recordatorios de cobro automáticos.
- **Mensajes de datos — Ley 527 de 1999:** el click-wrap usa autenticación, manifestación expresa, versión/hash y recibo consultable como evidencia electrónica. Esa estructura no elimina la necesidad de acreditar facultades ni resuelve por sí sola cualquier controversia sobre representación.
- **Consumo — Ley 1480 de 2011, Ley 2439 de 2024 y Sentencia C-192 de 2026:** Dusema se ofrece principalmente a negocios. La calidad de consumidor se decide por el destino final y los hechos de cada contrato; no se descarta solo por ser persona jurídica. Si hay relación de consumo y procede retracto, el reembolso máximo de quince días calendario aplica uniformemente a las modalidades previstas en el artículo 47, según C-192/26. El documento no inventa una excepción automática porque el servicio digital haya comenzado.

### Fuentes oficiales consultadas

- [Ley 1581 de 2012](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981) y [Decreto 1074 de 2015](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=76608).
- [Ley 1266 de 2008](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488) y [Ley 2157 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley 2573 de 2026](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136) y [Sentencia C-413 de 2025](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm).
- [Ley 2300 de 2023](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
- [Ley 527 de 1999](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276).
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116) y [Sentencia C-192 de 2026](https://www.corteconstitucional.gov.co/relatoria/2026/C-192-26.htm).
- [Circular Externa SIC 002 de 2025 sobre transmisiones internacionales y tecnología](https://sedeelectronica.sic.gov.co/sites/default/files/normativa/CE%20002-2025%20-%20Circular%20Transferencia%20de%20Tecnologi%CC%81a.pdf).

## Proveedores y datos observados

La Política y el Anexo describen los proveedores según configuración, código y evidencia disponibles; no afirman que una integración opcional esté activa por el solo hecho de que haya código.

| Proveedor o flujo | Tratamiento descrito y límite de la evidencia |
|---|---|
| Google Firebase / Google Cloud | Firestore productivo en `southamerica-east1` (São Paulo); Firebase Authentication procesa en EE. UU.; Functions, Scheduler, Storage, App Hosting y Cloud Logging deben entenderse por servicio, recurso y región observados. App Hosting usa acceso global para configuración/contenido cacheado; no se promete residencia exclusiva. El recibo de aceptación de Google, entidad contractual de facturación y DPA aplicable a esta cuenta no se verificaron. |
| Cloud Logging | Se observaron retenciones configuradas de 30 días en `_Default` y 400 en `_Required`; Data Access de Firestore para lectura/escritura quedó habilitado y se probó con eventos sintéticos. La configuración no demuestra que todos los registros hayan vencido o hayan sido purgados. |
| Gmail personal del prestador | Correo manual informado para solicitudes; no hay integración del POS ni radicado automático. No se verificaron por acceso al buzón sus copias o retención. No se deben enviar credenciales ni bases completas. |
| Make.com | El código contiene un webhook opcional. El build de App Hosting que recibía el 100 % del tráfico el 10-12-2026 no tenía `NEXT_PUBLIC_MAKE_WEBHOOK_URL`; por tanto, el envío no operaba en ese corte. Una futura activación requiere revisión y actualización documental. |
| Wompi | Excluido del servicio por decisión del prestador. El checkout heredado no estaba habilitado en el build observado y su webhook no aparecía desplegado. No se enviaban datos a Wompi en ese corte. No reactivar sin nueva decisión y revisión. |
| `saa-s-web`/Vercel | Aplicación separada; con la evidencia disponible no se identificó flujo de datos entre ella y los tenants del POS. No se presenta como subencargado del POS. |
| Google Maps / Google Fonts / DIAN | Maps y solicitud directa de fuente aparecen en la ruta heredada `/landing`; su disponibilidad productiva no se certificó. `next/font/google` descarga fuentes en build y la aplicación sirve esos archivos. Un QR fiscal puede abrir consulta de DIAN mediante CUFE desde el dispositivo; no se afirma integración server-side. |

Las ubicaciones, endpoints y configuración son observaciones fechadas, no una garantía de que todos los datos de cada tenant sigan una única ruta. El contrato y la entidad de Google de esta cuenta concreta quedan expresamente sin identificar hasta consultar el perfil de facturación y los términos aceptados por el titular.

## Riesgos operativos que siguen abiertos

- **Exportación, supresión y restauración:** las pruebas son sintéticas o parciales. No se ha certificado la exportación integral con archivos/metadatos reales ni la supresión a través de Auth, Storage, logs, backups, cachés y proveedores, ni una restauración que reaplique restricciones. No se afirma una fecha global de borrado.
- **Mínimo privilegio:** el inventario de 2026-12-09 registró 133 Functions productivas, con 113 usando Compute como runtime y las 133 usando Compute para build; seis trabajos de Scheduler usaban Compute para OIDC. La cuenta Compute mantenía `roles/editor`. No se ha completado la migración integral ni demostrado que el riesgo de `iam.serviceAccounts.actAs` quede eliminado. Este release informa el riesgo; no modifica IAM ni certifica aislamiento por identidad.
- **Retenciones reales:** Firestore tiene backups diarios configurados con retención de 35 días; se observaron soft delete de siete días en buckets examinados. No se verificó expiración efectiva de cada copia ni se inventariaron todas las cachés/proveedores.
- **Atención manual:** el prestador monitorea correo, WhatsApp y dirección informados; no hay radicación automática. Los casos que requieran seguimiento deben registrarse manualmente y tramitarse dentro de los términos aplicables.

Estos riesgos no se ocultan ni se convierten en promesas contractuales. Su solución requiere trabajo operativo separado; no autoriza a ignorar las obligaciones que legalmente apliquen.

## Integridad del paquete

Las siguientes huellas son del texto UTF-8 con saltos LF y deben coincidir con los archivos públicos, las fuentes del repositorio y el catálogo de Functions:

| Documento | SHA-256 |
|---|---|
| Términos del servicio v0.19 | `ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b` |
| Política de tratamiento v0.19 | `8182f6a6adfd30977f57e62137c5740a8b13a97eb7f5f56b9372db5c53f0b3f6` |
| Aviso de privacidad v0.19 | `23b3693279af1d2e8c26c6bbc97d3a9e81da335888538d0945b715344e9919a4` |
| Anexo de tratamiento v0.19 | `a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031` |

El hash acredita identidad e integridad de los bytes, no verdad material de cada declaración ni validez automática del contrato. El test de catálogo compara fuente, asset y hash; CI y el postflight de producción deben volver a verificar las rutas servidas.

## Gates para activar a Diana

1. Integrar el PR con los hashes, `BUNDLE_LEGAL_ACTUAL` v0.19, `anexoModo: ESTANDAR`, reglas y funciones compatibles.
2. Esperar CI post-merge verde y desplegar desde el SHA integrado exacto: App Hosting automático, Firestore Rules y solo el codebase `saas-legal`.
3. Confirmar que las cuatro rutas públicas responden 200 con hashes exactos, las Functions legales están activas en 100 %, y Rules aceptan solo los dos documentos contractuales v0.19.
4. Inspeccionar el control de release existente de `distribuidora-las-jimenez`, contrato/plan anual vigente y autorización de operador. No alterar su precio ni vigencia; no tocar otros tenants.
5. Ejecutar smoke sintético que compruebe el bloqueo previo, visibilidad/descarga de los cuatro documentos y rechazo de aceptación en tenant u operador fuera de alcance. Revisar la auditoría de la transición.
6. Solo después, activar `EXIGIBLE` para el tenant permitido. Diana revisa y confirma personalmente en su sesión; si no acepta, la aplicación mantiene el bloqueo correspondiente y no se fabrica recibo.

**Conclusión:** el contenido v0.19 queda aprobado internamente para publicación con alcance limitado y transparencia sobre las capacidades pendientes. La publicación técnica y la activación por tenant todavía requieren los gates indicados; esta revisión no los presenta como completados.
