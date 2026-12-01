# Smoke autenticado de staging — privacidad y excepciones de aceptación

**Fecha:** 2026-11-30, America/Bogota
**Goal:** G-SAAS-02 → M2 → E2.2
**PR:** [#708](https://github.com/Glemynart/micafe-pos/pull/708)
**Commit servido:** 2905a4f259640988f5186f8b55c27695b60e5458
**Entorno:** solo micafe-pos-staging; fixtures sintéticos.

## Candidato y dependencias

- App Hosting rollout: build-2026-12-01-002, estado READY; el build reporta como fuente exacta 2905a4f259640988f5186f8b55c27695b60e5458.
- Cloud Run: la revisión micafe-pos-build-2026-12-01-002 recibe el 100 % del tráfico de staging.
- Functions legales: las cinco Functions objetivo están activas con saas-legal-runtime; hash de despliegue observado 40a108a628ecbadf2ceb57eceaa711ba1481e43d.
- Firestore Rules: release de staging 7e6494d8-5bda-4336-a22f-19b4b0f1a3eb, con contenido coincidente con firestore.rules del candidato.
- Las Functions de recepción pública no están desplegadas ni habilitadas.
- No se modificaron recursos productivos durante este corte.

## Smoke

Comando: npm run e2e:privacy:staging
Playwright ejecutó 4 escenarios autenticados; resultado: 4 passed, 0 failed, en 1.2 minutos.

| Escenario | Resultado |
|---|---|
| Reclamo sintético de principio a fin: registro, detalle, actuación, cierre y aislamiento entre tenants | PASS |
| Plazo de respuesta calculado desde la recepción verificable de subsanación | PASS |
| Operador sin facultad: la UI no muestra el trámite y la callable rechaza la operación | PASS |
| Separación de consultas y reclamos, respuesta, estado y restricciones de facultad | PASS |

Las pruebas crean cuentas, operadores y tenants sintéticos y limpian los fixtures al terminar; el código del smoke usa bloques finally y verifica la ausencia de varios documentos fixture después de la limpieza. Las capturas incluidas en este expediente muestran exclusivamente datos de prueba.

## Capturas

- [Reclamo abierto sintético](screenshots/2026-11-30-adr115-staging/reclamo-abierto-sintetico.png)
- [Reclamo resuelto sintético](screenshots/2026-11-30-adr115-staging/reclamo-resuelto-sintetico.png)
- [Subsanación y plazo](screenshots/2026-11-30-adr115-staging/reclamo-subsanado-plazo.png)
- [Consulta abierta sintética](screenshots/2026-11-30-adr115-staging/consulta-abierta-sintetica.png)
- [Consulta respondida sintética](screenshots/2026-11-30-adr115-staging/consulta-respondida-sintetica.png)
- [Reclamos denegados al operador de consultas](screenshots/2026-11-30-adr115-staging/reclamos-denegados-operador-consultas.png)
- [Consultas denegadas al operador de reclamos](screenshots/2026-11-30-adr115-staging/consultas-denegadas-operador-reclamos.png)

## CI y límites

- CI del HEAD 2905a4f: [run 46563773679](https://github.com/Glemynart/micafe-pos/actions/runs/46563773679), SUCCESS.
- App Hosting staging rollout: SUCCESS.
- Este smoke demuestra los flujos de privacidad en Backoffice y las excepciones operativas que deben permanecer accesibles. No prueba la pantalla de aceptación contractual, no activa el control de Diana, no acredita que los documentos sean jurídicamente aptos ni constituye aceptación de la cliente.
- Los documentos v0.16 siguen en borrador; el bundle sigue en PREPARACION. No se consultó ni modificó información real de Diana, su Trial, oferta o recibos.
- La validación corresponde a staging y no certifica producción, exportación ni supresión de datos reales.

La ejecución Playwright generó además el reporte HTML local en artifacts/e2e/operator-portal-staging/privacy-claims/html/index.html.
