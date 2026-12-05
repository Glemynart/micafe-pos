# Smoke autenticado de anexo por tenant en staging — 2026-12-05

**Resultado:** 11/11 escenarios sintéticos PASS; verificación de limpieza PASS.

**Alcance:** integración del flujo de ficha/anexo por tenant de ADR-SAAS-116 en
Backoffice. Este reporte no afirma que se haya ejecutado el recorrido integral
de reclamos de privacidad.

## Identidad del corte

- Entorno: Firebase `micafe-pos-staging`; frontend
  `https://micafe-pos--micafe-pos-staging.us-central1.hosted.app`.
- Commit de `main` probado: `2e54120a98f9808596efb4f825276908dc32bb7c`
  (PR #717).
- App Hosting staging: `build-2026-12-05-001`, `READY`, sirviendo 100 % del
  tráfico desde el mismo SHA.
- Firestore Rules staging: Ruleset activo
  `projects/micafe-pos-staging/rulesets/b9d07c01-f332-4747-8ad5-9a30f5838d6f`.
- Functions legales activas observadas para el recorrido: hash de anexo
  `f2767a041ab7ca6e03e4d65fd9333c25929c7e38`; hash de reclamos
  `27737cfcb6f194ff6ac5c9363fd57ed861d478b8`.
- El smoke usó cuentas sintéticas y el operador sintético con la facultad
  dedicada de verificación. No usó la cuenta de Diana ni cuentas reales.

## Escenarios

| # | Escenario sintético | Resultado |
|---:|---|:---:|
| 1 | Autenticación sintética y consulta del estado del tenant | PASS |
| 2 | Rules bloquea la lectura directa del expediente privado | PASS |
| 3 | Declaración pendiente, vínculo a instrucciones e idempotencia | PASS |
| 4 | Aislamiento entre tenants: el vecino no consulta ni lee la declaración ajena | PASS |
| 5 | Callable deniega al operador sin la facultad específica | PASS |
| 6 | Listado privado visible únicamente al verificador facultado | PASS |
| 7 | Backoffice autenticado muestra la declaración sintética | PASS |
| 8 | Verificación independiente crea snapshot versionado con identidad cotejada | PASS |
| 9 | Backoffice oculta la acción a un operador sin la facultad dedicada | PASS |
| 10 | Revocación conserva las versiones históricas y actualiza el estado activo | PASS |
| 11 | El recorrido no crea aceptación contractual ni activa el release | PASS |

## Evidencias

- Resultado estructurado: [`SMOKE-ANEXO-STAGING-2026-12-05.json`](SMOKE-ANEXO-STAGING-2026-12-05.json).
- Captura del Backoffice con datos sintéticos:
  [`SMOKE-ANEXO-STAGING-2026-12-05.png`](SMOKE-ANEXO-STAGING-2026-12-05.png).
- La captura está identificada por SHA-256
  `8a568583e203ceae2941be44c1a65b232eac904e2b89d9de725e2aa75727a139`.
- Ejecución reproducible desde el checkout con credenciales ADC habilitadas para
  staging y las variables de corte correspondientes:
  `npm run e2e:privacy:staging -- --grep 'ADR-SAAS-116'`.
- Se actualizaron los metadatos del test para que exija y registre el SHA,
  build, Ruleset y hashes de Functions del corte observado. Así el informe no
  puede reutilizar por defecto el SHA histórico codificado previamente.

## Límites

- El runner observó cero excepciones `pageerror`, fallos de solicitudes a
  staging y respuestas HTTP 5xx durante el recorrido.
- La comprobación final confirmó que se eliminaron los tenants, documentos y
  usuarios sintéticos creados por la prueba.
- No se tocaron producción, Storage ni Rules/Functions productivas. No se
  activaron documentos, no se creó aceptación real, no se usaron datos reales y
  no se enviaron correos.
- El smoke verifica el corte de App Hosting, Rules y Functions de staging
  indicado arriba; no constituye aprobación jurídica ni habilita el uso real
  de los documentos.
