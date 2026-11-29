# Rollout y verificación pública legal v0.11 — PR #706

- **Fecha:** 2026-11-29.
- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Proyecto:** `micafe-pos-staging`.
- **Backend:** `micafe-pos`, `us-central1`.
- **Commit solicitado al rollout:** `8e0f798f6123e6d290d3a77d3f8c6c4460b9f7b9`.
- **Resultado del comando de App Hosting:** `Successfully created a new rollout`.
- **Check App Hosting asociado a #706:** `SUCCESS`, completado `2026-11-29T03:51:03Z`.
- **CI del PR #706:** run [46220145505](https://github.com/Glemynart/micafe-pos/actions/runs/46220145505), `SUCCESS`, completado `2026-11-29T03:45:30Z`.
- **PR:** [#706](https://github.com/Glemynart/micafe-pos/pull/706), permanece abierto y en draft; `main` no se modificó.

## Verificación de assets en staging

Comprobación HTTP de solo lectura contra `https://micafe-pos--micafe-pos-staging.us-central1.hosted.app` después del rollout. Cada respuesta fue HTTP 200. Se calculó SHA-256 sobre los bytes devueltos y se comparó con el valor de `lib/legal/legal-bundle.ts`.

| Ruta | HTTP | SHA-256 remoto | Resultado |
|---|---:|---|---|
| `/legal/v0.11/terminos-servicio.md` | 200 | `2c394afdef8d1c7093bdaadbc37436b4eaa3af3b326eedd65c806e94868fc872` | Coincide |
| `/legal/v0.11/politica-tratamiento.md` | 200 | `cab692b788a14ea969fe0668924b407e4a16151b90d1266b9ffa992f8e5b7400` | Coincide |
| `/legal/v0.11/aviso-autorizacion.md` | 200 | `3b27afb6ed58df9057ec0eb5ec70659705db4f2dedb639d9d8d3ad9cf42ca03e` | Coincide |
| `/legal/v0.11/anexo-tratamiento.md` | 200 | `60c56df74ec8a431c87c0a1de5bd38963959e23248c5d291f9accd9499ac5801` | Coincide |

## Producción

Comprobación HTTP anónima de solo lectura el `2026-11-29T04:01Z`:

| Ruta en `pos.dusema.com` | HTTP | Observación |
|---|---:|---|
| `/terminos` | 200 | Contenido heredado de Café Atrato; no es v0.11 |
| `/privacidad` | 404 | Sin página publicada |
| Cuatro rutas `/legal/v0.11/*.md` | 404 | Bundle v0.11 no está en producción |

No se desplegaron cambios a producción, no se activaron aceptaciones y no se
leyeron ni modificaron datos de clientes.

## Alcance y límites

- Esta prueba acredita rollout de los assets públicos en staging e integridad
  de sus bytes; no acredita aprobación jurídica ni hace vigentes los borradores.
- No se repitió el smoke autenticado de Backoffice después de v0.11. El último
  smoke autenticado sintético disponible es el de v0.10, documentado en
  [`ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md`](ROLLOUT-STAGING-LEGAL-PR706-F220385-2026-11-28.md).
- Los cuatro documentos permanecen `BORRADOR`, el bundle `PREPARACION`, y la
  aceptación de documentos continúa deshabilitada.
- La exportación/supresión con datos reales, correo externo, Storage, IAM de
  producción y revisión jurídica/factual permanecen fuera de esta validación.
