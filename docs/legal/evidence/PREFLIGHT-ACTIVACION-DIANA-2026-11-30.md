# Preflight de activación contractual de Diana — 2026-11-30

## Dictamen actual

**NO APTO PARA ACTIVAR O SOLICITAR ACEPTACIÓN.** Los cuatro documentos v0.16
siguen explícitamente en borrador; el bundle está en `PREPARACION`, falta el
anexo verificado de este tenant, la autoridad de contacto no existe y el Trial
comercial ya venció aunque la suscripción conserve estado `trialing`. No se
escribieron datos ni se aceptó nada.

Este informe es una revisión interna técnica y documental, no una certificación
jurídica externa.

## Alcance y evidencia

- Goal: `G-SAAS-02 → M2 → E2.2`.
- Rama de trabajo: `codex/e2-2-diana-legal-activation`, basada en
  `main@aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`.
- PR #707: integrado por squash como `aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`.
  El check requerido y la CI post-merge `46505457425` terminaron `SUCCESS`.
  [PR #707](https://github.com/Glemynart/micafe-pos/pull/707).
- App Hosting producción: commit `aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d`,
  revisión `micafe-pos-build-2026-11-30-001`, 100 % del tráfico observado.
- App Hosting staging: revisión `micafe-pos-build-2026-11-29-003`. Sus rutas
  públicas sirven documentos v0.14; los cuatro archivos v0.16 responden 404.
  No se verificó en esta consulta una versión del frontend staging que permita
  validar la UI de #707.
- Producción: las páginas públicas `/terminos`, `/privacidad`,
  `/aviso-autorizacion` y `/anexo-tratamiento`, y los cuatro archivos legales
  v0.16 responden 200 y se identifican como borrador.
- Functions legales observadas: producción tiene
  `consultarEstadoLegalTenant` y `aceptarDocumentosLegalesTenant`, ambas bajo la
  cuenta Compute predeterminada; staging las ejecuta bajo
  `saas-legal-runtime`. Las Functions de recepción pública de #707 no aparecen
  en ninguno de los dos proyectos. La recepción pública no está operativa solo
  porque la página frontend exista.
- Las Functions legales de producción usan la cuenta Compute predeterminada,
  que conserva `roles/editor`; no se cambió IAM. El inventario de workloads y la
  migración segura de producción no están cerrados.
- La API de Firebase Rules no permitió leer el release activo: devolvió
  `403 SERVICE_DISABLED` para el proyecto consumidor de las credenciales locales,
  que no tenían proyecto de cuota asignado. No se verificó si esto corresponde
  al estado de la API en los proyectos Dusema; no se habilitó API ni se modificó
  configuración. El código local niega lecturas/escrituras cliente directas de
  recibos, pero no se certifica el ruleset remoto con ese dato.
- Firestore productivo: se leyeron solo documentos y campos de
  `distribuidora-las-jimenez`. No se consultaron otros tenants, catálogo,
  clientes ni expedientes.

## Estado del tenant y oferta

| Hecho observado | Resultado |
|---|---|
| Empresa y membresía administradora | Existen; la membresía del owner está activa y su rol es admin. |
| Aceptaciones legales guardadas | 0 en `empresas/distribuidora-las-jimenez/aceptacionesLegales`. |
| Ficha específica del anexo | No existe en `saas_legal_tenant_annexes`. |
| Autoridad de contacto de privacidad | No existe en `saas_export_contact_authorities`. |
| Campos de identificación legal/contacto en el documento de empresa | No están presentes. Esto no se completa con datos del RUT del prestador. |
| Oferta v2 | `oferta-distribuidora-jimenez-2026`, estado `CONSUMIDA`, `trialDias=15`, inicio `2026-10-25`. |
| Referencia de aceptación comercial | `G-SAAS-02-DIANA-TRIAL-15-DIAS-ACEPTADO-2026-10-23`. |
| Snapshot contractual | Plan `MVP_COMERCIAL` v2 anual, `1.600.000 COP`, Trial de 15 días. |
| Trial | Inicio `2026-10-25`; fin `2026-11-09`; estado de suscripción `trialing`. Desde el 2026-11-10 `readinessComercial` devuelve falso para un Trial vencido. |

La oferta fue consumida con el plazo aprobado por ADR-SAAS-087. Su duración ya
transcurrió; el estado `trialing` no renueva ni extiende el plazo. No se alteró
fecha, oferta, precio ni suscripción. Se requiere reconciliar la situación
comercial vigente por la vía autorizada antes de afirmar que el servicio puede
continuar luego de la aceptación.

## Implementación presente y brechas

1. La pantalla de documentos del admin y las callables server-side existen. La
   función solo acepta si el bundle es exigible y los documentos contractuales
   están publicados, el contrato coincide y existe un snapshot tenant válido.
2. El bundle `dusema-pos-2026-11-v0.16` sigue `PREPARACION`; los cuatro
   documentos son `BORRADOR`. La aceptación no está disponible y no se debe
   presentar la pantalla como si ya se pudiera aceptar.
3. La página separa Términos y Anexo de las piezas informativas. La aceptación
   empresarial no reemplaza autorización personal de cada titular ni autoriza
   publicidad. La autorización personal, cuando haga falta, debe ser previa,
   específica y capturarse en su flujo propio.
4. ADR-SAAS-108 permite el snapshot verificado, pero falta una fuente/operación
   autorizada para crear la ficha de Diana con identidad, representación,
   instrucciones, alcance de datos, subencargados, conservación y seguridad.
5. No hay enforcement transversal de aceptación posterior a la pantalla. ADR-
   SAAS-113 sigue propuesto. El estado global de bundle no permite activar solo
   a Diana sin resolver el modelo por tenant; el diseño está en
   [ADR-SAAS-115](../../../ADR-SAAS-115-activacion-legal-por-tenant.md).
6. No se ha probado un canal operativo de privacidad en producción: las
   Functions públicas de #707 no están desplegadas. Staging carece de los
   archivos v0.16 y el rollout reproducible autenticado para este corte.
7. No se certificó exportación/supresión real. Los documentos v0.16 transparentan
   ese límite, pero aún contienen objetivos y descripciones no respaldados por
   instrumentos/operación finalizados; no son aptos para exigir como DPA.

## Dictamen por documento

| Documento | Dictamen | Motivo de bloqueo |
|---|---|---|
| Términos v0.16 | **NO APTO PARA PUBLICACIÓN** | No tiene vigencia/fecha final ni canal de atención verificado; no puede reflejar con seguridad una condición comercial vigente mientras el Trial figura vencido y sin relación contractual nueva confirmada. |
| Política v0.16 | **NO APTO PARA PUBLICACIÓN** | La recepción pública no funciona en producción; proveedores, instrumentos de transmisión internacional y calendario operativo de conservación no están cerrados. |
| Aviso/autorización v0.16 | **NO APTO PARA PUBLICACIÓN** | No hay canal operativo probado y el aviso no constituye por sí solo una autorización personal capturada; ese flujo debe ser independiente y previo al tratamiento que la requiera. |
| Anexo v0.16 | **NO APTO PARA PUBLICACIÓN** | Es una plantilla; no hay ficha de Diana, instrucciones confirmadas, contacto verificado ni instrumento/subencargados contractualmente documentados. |

## Revisión jurídica interna

- La Ley 1581 de 2012 distingue consultas y reclamos. Las consultas tienen un
  término de 10 días hábiles; los reclamos completos, 15 días hábiles desde el
  día siguiente, con solicitud de subsanar dentro de cinco días y desistimiento
  presunto tras dos meses sin completar. El canal debe conservar prueba.
- El Decreto 1074 de 2015 exige delimitar las actividades del encargado mediante
  un contrato de transmisión con instrucciones, alcance y obligaciones. La
  distribución “Diana responsable / Dusema encargado” depende del tratamiento
  real; Dusema sigue siendo responsable independiente para los datos que trata
  para prestar su propio SaaS.
- La Ley 527 de 1999 admite mensajes de datos y firma electrónica si el método
  identifica al iniciador y muestra aprobación de forma confiable y apropiada.
  La autenticación, acción expresa, hash, recibo y tiempo server-side son
  evidencia útil; no prueban por sí solos facultad de representación ni
  autenticidad civil.
- El POS que registra saldos no convierte por ese solo hecho a Dusema en
  acreedor, fuente de información o gestor de cobranza. Diana conserva la
  decisión de otorgar crédito, la relación con compradores y los cobros. La Ley
  2300 sí alcanza a quien efectúa gestión de cobranza frente a consumidores;
  Dusema quedaría dentro de ese rol si empezara a contactar o cobrar por cuenta
  del negocio.
- La Ley 1266/2008 y su modificación por Ley 2157/2021 deben analizarse cuando
  información financiera/crediticia/comercial circule hacia operadores o
  terceros. No se debe describir el libro interno de saldos como reporte a
  centrales si ese flujo no existe.
- La Ley 2573 de 2026 fija obligaciones reforzadas para operadores de
  telecomunicaciones, entidades financieras/crediticias y establecimientos
  comerciales con competencia para otorgar bienes o servicios a crédito. Su
  entrada general ocurre seis meses después de la promulgación; al 2026-11-30
  ese periodo ya transcurrió. Su aplicación concreta a cada cliente de Diana y a
  Dusema depende de quién concede el crédito, a quién, y quién trata/cobra; el
  POS no permite presumir que Dusema sea acreedor ni fuente.
- La Ley 1480/2011 y Ley 2439/2024 aplican si la relación SaaS es de consumo; el
  destino empresarial exige análisis y no se resuelve solo por la forma jurídica.
  La Sentencia C-192/26 unificó en 15 días calendario el máximo de devolución
  para las modalidades de retracto del artículo 47 cuando ese derecho proceda.

### Fuentes oficiales consultadas

- [Ley 1581 de 2012 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981).
- [Decreto 1074 de 2015 — texto oficial](https://cancilleria.gov.co/sites/default/files/Normograma/docs/pdf/decreto_1074_2015_pr026.pdf).
- [Ley 527 de 1999 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=4276).
- [Ley 1266 de 2008 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=34488) y [Ley 2157 de 2021](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=173246).
- [Ley 2300 de 2023 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=213990).
- [Ley 2573 de 2026 — Función Pública](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=277136) y [Sentencia C-413/25 — Corte Constitucional](https://www.corteconstitucional.gov.co/relatoria/2025/C-413-25.htm).
- [Ley 1480 de 2011](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=44306), [Ley 2439 de 2024](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=257116) y [Sentencia C-192/26](https://www.corteconstitucional.gov.co/relatoria/2026/c-192-26.htm).
- [Circular Externa SIC 001 de 2025](https://sedeelectronica.sic.gov.co/sites/default/files/normativa/Circular%20Externa%20No.%20001.pdf) y [Circular Externa SIC 002 de 2025](https://sedeelectronica.sic.gov.co/transparencia/normativa/circular-externa-no-002-del-07-de-octubre-de-2025). La circular 002 se cita en su alcance propio y no como regla automática para todo SaaS.
- [Firebase Rules REST API](https://firebase.google.com/docs/reference/rules/rest) para la consulta del release remoto. El primer intento recibió 403 por falta de proyecto de cuota; véase la revalidación de solo lectura del 2026-12-01 al final de este expediente.

## Siguiente camino seguro

1. ADR-SAAS-115, alternativa A, fue aceptado el 2026-11-30. Su implementación
   tenant-scoped está en el PR #708; la aprobación no activa el control ni hace
   vigentes los documentos.
2. Confirmar por vía contractual autorizada qué estado comercial debe seguir al
   Trial expirado, sin reescribir el Trial histórico.
3. Completar y verificar la ficha de Diana y los hechos del anexo. El dato debe
   declararlo/verificarlo el negocio; el RUT del proveedor no sustituye el RUT
   o identidad de Diana.
4. Cerrar canales, inventario contractual de proveedores, instrucciones,
   retención y seguridad; corregir los documentos y actualizar hashes/bundle.
5. Completar preflight y smoke de staging con Functions/Rules alineadas y
   datos sintéticos; comprobar la identidad runtime y los artefactos.
6. Solo tras esos gates, habilitar el bundle para el tenant. Diana consulta y
   acepta desde su sesión; el operador no acepta por ella.

## Acciones no realizadas

No se aceptaron documentos; no se crearon fichas ni registros de autorización;
no se cambió oferta, Trial, suscripción, IAM, Rules, Storage ni Functions; no se
desplegó ni modificó producción o staging; no se usaron datos de otros tenants.

## Revalidación de Rules remotas — 2026-12-01 02:12 UTC

La consulta anterior a Rules queda superada: se repitió el `GET` del release y
del ruleset con `X-Goog-User-Project` asignado al proyecto consultado. No se
habilitó ninguna API ni se hicieron escrituras.

| Proyecto | Release activo | Ruleset | Comparación verificable |
|---|---|---|---|
| `micafe-pos` | `cloud.firestore`, actualizado `2026-11-25T23:35:48Z` | `23b49a84-6282-4df1-9c97-60513697c5d7` | No es idéntico a `origin/main`. El diff está limitado a declaraciones adicionales de denegación explícita en `main` para anotaciones/entradas públicas y sus cuotas, autoridades/destinos de exportación y anexos legales. Las Rules activas de producción conservan el `match /{document=**}` con lectura/escritura denegadas; el diff no revela un permiso de acceso que falte en producción. El enforcement de este PR no está desplegado. |
| `micafe-pos-staging` | `cloud.firestore`, actualizado `2026-11-29T12:46:12Z` | `77f6e653-c59d-4064-9db2-7378ebd9cb13` | El contenido remoto coincide con `bb3b468:firestore.rules` tras normalizar finales de línea; no coincide con el candidato del PR #708 ni con `origin/main`. |

El PR #708 (`codex/e2-2-diana-legal-activation`, HEAD
`0ca1ac03508f469768b1bf6f4be9f442a8fff5d1`) implementa el control tenant-scoped
aceptado en ADR-SAAS-115 y mantiene cerrada por defecto la recepción pública.
Su check requerido terminó `SUCCESS` en la ejecución `46553842263`. El candidato
no se desplegó a staging ni a producción; los resultados anteriores de staging
no acreditan su Rules ni su smoke autenticado.

Esta revalidación no cambia el dictamen documental o comercial del preflight:
los cuatro textos v0.16 siguen en borrador, el Trial aprobado terminó el
2026-11-09, y faltan el anexo/ficha y autoridad de contacto verificados. No se
activó la exigibilidad ni se registró aceptación de Diana.


## Revalidación de despliegues de staging y producción — 2026-12-01 05:04 UTC

Consulta de solo lectura contra Firebase App Hosting, Cloud Functions y Firestore Rules. Esta captura posterior supersede las observaciones de despliegue previas, incluida la verificación de Rules de las 02:12 UTC. No se consultaron documentos de negocio ni se realizaron escrituras.

| Entorno/superficie | Evidencia vigente |
|---|---|
| Staging — App Hosting | Rollout build-2026-12-01-002, SUCCEEDED, con 100 % del tráfico en ese build. La fuente es exactamente 2905a4f259640988f5186f8b55c27695b60e5458. |
| Staging — Functions | Las cinco Functions objetivo (aceptarDocumentosLegalesTenant, consultarEstadoLegalTenant, consultarExigibilidadLegalTenant, consultarExigibilidadLegalTenantSaas, transicionarExigibilidadLegalTenantSaas) están ACTIVE, con hash 40a108a628ecbadf2ceb57eceaa711ba1481e43d y la cuenta runtime dedicada saas-legal-runtime. |
| Staging — Firestore Rules | Release 7e6494d8-5bda-4336-a22f-19b4b0f1a3eb, actualizado 2026-12-01T02:23:33Z. Se obtuvo el ruleset remoto y se comparó con firestore.rules del PR después de normalizar finales de línea: coincidencia exacta; SHA-256 de ambos textos 755df12505dba0f3a300574d0fde78c5d29d88327686fd54bab9100927562716. |
| Staging — smoke | El smoke existente pasó 4/4 escenarios sintéticos de consultas/reclamos, subsanación, facultades y aislamiento. No prueba la aceptación contractual, no activa el control de Diana y no crea una aceptación real. |
| Producción — App Hosting | Rollout actual build-2026-11-30-001, SUCCEEDED, 100 % del tráfico observado en ese build y fuente aa7bedf68ab4512d1cd81e6c6891e3936e1ed23d, que coincide con main. La política tiene codebaseBranch=main; un rollout reciente desde main confirma que el automático está funcionando. |
| Producción — Functions | De las cinco Functions objetivo, solo aceptarDocumentosLegalesTenant y consultarEstadoLegalTenant están activas. Ambas tienen hash f8fe2c7a72eaf763790eab2d5944f668f04801c7 y usan la cuenta Compute predeterminada; la identidad conserva roles/editor. Las tres Functions nuevas de exigibilidad no están desplegadas. |
| Producción — Firestore Rules | Release 23b49a84-6282-4df1-9c97-60513697c5d7, actualizado 2026-11-25T23:35:48Z; no corresponde al candidato del PR. |

El preflight no modificó producción. La actualización previa de staging corresponde al corte ya evidenciado, no a esta consulta. Aunque staging tiene App Hosting, Functions y Rules compatibles, falta el smoke específico del flujo de aceptación. En producción el frontend sigue main automáticamente, mientras Functions y Rules todavía no tienen el candidato; no fusionar hasta preparar y ejecutar el corte coordinado.

Los documentos v0.16 continúan en borrador, el bundle está en PREPARACION, el Trial aprobado de Diana venció el 2026-11-09 y no se verificaron la ficha/anexo ni la autoridad de contacto. No se habilitó exigibilidad ni se aceptó en nombre de Diana.
