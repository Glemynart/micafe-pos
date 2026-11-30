# Verificación de borradores legales v0.10 en staging — 2026-11-28

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`
- **PR:** [#706](https://github.com/Glemynart/micafe-pos/pull/706)
- **SHA:** `f2203854ecfc631bb5024798727640d8f7216b81`
- **Entorno:** Firebase App Hosting `micafe-pos-staging`, `us-central1`
- **Resultado:** rollout verificado en staging. Los cuatro documentos siguen en `BORRADOR`, el bundle en `PREPARACION`; no están vigentes ni habilitados para aceptación real.

## CI, rollout y tráfico

- El check `Tipos y pruebas` del SHA exacto completó `SUCCESS`: [run 46189952991](https://github.com/Glemynart/micafe-pos/actions/runs/46189952991).
- El check de App Hosting `micafe-pos-staging/us-central1/micafe-pos` completó `SUCCESS` en el mismo PR/SHA.
- El commit posterior `3b14713` (capturas y evidencia de staging) completó CI en **129/129 pasos**: [run 46193171541](https://github.com/Glemynart/micafe-pos/actions/runs/46193171541). Cualquier commit posterior debe pasar su propio CI.
- Rollout manual dirigido al SHA verificado: `firebase --project micafe-pos-staging apphosting:rollouts:create micafe-pos --git-commit f2203854ecfc631bb5024798727640d8f7216b81 --force`.
- Cloud Run reportó `micafe-pos-build-2026-11-28-007` como última revisión lista y con 100 % del tráfico de staging.
- No se cambió la configuración de rollouts automáticos ni se desplegó a producción.

## Páginas y assets

- `/terminos`, `/privacidad`, `/aviso-autorizacion` y `/anexo-tratamiento`: HTTP 200; las cuatro páginas indican borrador y versión v0.10.
- Los cuatro assets `/legal/v0.10/` responden HTTP 200. SHA-256 remoto calculado sobre UTF-8 con saltos LF coincide con el hash del bundle:

| Asset | Coincide | SHA-256 esperado |
|---|---:|---|
| `terminos-servicio.md` | Sí | `d8534063e073b37ac0a4c30d38d1ad47fc7d4c2aad21cf0b33b6753ccd6a9ec5` |
| `politica-tratamiento.md` | Sí | `af40d88e5eac28f3de2c3daa5fa4877ca6211ebac2385f5ac3ce69895df6c1e8` |
| `aviso-autorizacion.md` | Sí | `cba900e3411ddbf93abbced925284bffb38e7ac48d8a53187e4857a6ae57a5e5` |
| `anexo-tratamiento.md` | Sí | `bce1963d3009e8ae35df2f665aec92ec81b4578ba0c5a622d2aafcb0bd423502` |

## Smoke visual autenticado de Backoffice

- Comando: `npm run e2e:privacy:staging`; resultado **2/2 PASS** en Chromium, 38,2 s.
- El recorrido creó operadores, tenants, clientes y un reclamo sintéticos; verificó acceso autorizado, registro y consulta del caso, constancia de respuesta, cierre, aislamiento entre tenants y denegación para un operador sin la facultad. La prueba eliminó los fixtures y verificó que no quedaran usuarios ni documentos de prueba.
- Capturas revisadas y guardadas sin datos reales: [caso abierto](screenshots/PR706-staging-reclamo-abierto-sintetico-2026-11-28.png) y [caso resuelto](screenshots/PR706-staging-reclamo-resuelto-sintetico-2026-11-28.png).
- La prueba no cubre recepción de un reclamo de un cliente real ni la entrega de una respuesta por un canal externo.

## Exportación y supresión: Emulator

- Java: Temurin JDK 21.0.13; todas las pruebas se limitaron a proyectos `demo-*` locales.
- Exportación/aprobación: `npx firebase --project demo-dusema-export emulators:exec --only firestore,storage "node --test scripts/legal/emulator-export.test.mjs scripts/legal/export-approval-link.emulator.test.mjs"` — **2/2 PASS**. Verificó consulta sintética aislada por tenant y emisión, previsualización y consumo atómico de enlace de un solo uso.
- Supresión: `npx firebase --project demo-dusema-erasure emulators:exec --only firestore "node --test scripts/legal/emulator-erasure.test.mjs"` — **2/2 PASS**. Verificó rechazo de adaptadores remotos antes de red y borrado atómico, retención, aislamiento, replay y versión obsoleta dentro del Emulator.
- Funciones legales: `npx firebase --project demo-legal-acceptance emulators:exec --only firestore "npm --prefix functions-legal run test:emulator"` — **8/8 PASS**. Cubrió autoridad, aceptación contractual, reclamos, consultas, aislamiento y facultad/canal sintéticos para contacto exportador.
- Suite unitaria local de `functions-legal`: `npm --prefix functions-legal test` — **35 PASS, 7 omitidas** porque requieren Emulator; las suites Emulator correspondientes se ejecutaron arriba y pasaron **8/8**.
- Estas pruebas prueban controles sintéticos; no son una exportación integral ni certifican borrado físico o vencimiento de backups de producción.

## Comprobación de producción

- En `https://pos.dusema.com`, `/terminos` responde HTTP 200 y todavía contiene la referencia histórica a Café Atrato; `/privacidad`, `/aviso-autorizacion` y `/anexo-tratamiento` responden HTTP 404.
- Esta comprobación fue solo HTTP de lectura. No se modificó producción. La publicación de una versión legal revisada allí sigue bloqueada por revisión jurídica y gates operativos pendientes.

## Límites

- Esta evidencia certifica CI, rollout técnico y respuestas HTTP/hashes; no certifica cumplimiento legal ni aprobación de los textos.
- No se ejecutaron exportaciones, supresiones ni escrituras con datos reales. El smoke de staging creó y limpió únicamente fixtures sintéticos; las pruebas de exportación/supresión se limitaron a Emulator. No se hicieron cambios de Functions, Rules, IAM o Storage.
- Los gates jurídicos, de proveedores, exportación/supresión real, IAM y Storage siguen abiertos.
