# Verificación de integraciones opcionales en App Hosting — 2026-12-10

## Resultado

Consulta de metadatos, de solo lectura, al proyecto Firebase `micafe-pos` y al
backend de producción `micafe-pos` en `us-central1`:

- El endpoint de tráfico informa que `build-2026-12-08-006` recibe el 100 % del
  tráfico.
- El build aparece en estado `READY`.
- La configuración efectiva del build no contiene los nombres de variables
  `NEXT_PUBLIC_MAKE_WEBHOOK_URL`, `RESERVAS_PUBLICAS_ENABLED`,
  `NEXT_PUBLIC_WOMPI_PUB_KEY` ni `WOMPI_INTEGRITY_SECRET`.
- La configuración de override del backend tampoco contiene esos nombres.

No se consultaron ni guardaron valores de variables o secretos, contenido de
clientes, expedientes, logs o transacciones. Esta evidencia solo describe el
corte leído en esa fecha; un build o cambio de configuración posterior requiere
repetir la verificación.

## Interpretación limitada

- El webhook de Make no se activa por `NEXT_PUBLIC_MAKE_WEBHOOK_URL` en el build
  observado. El código cliente conserva una ruta condicional, por lo que no se
  debe afirmar que nunca podría activarse.
- Wompi no se utiliza por decisión del prestador. Las variables que el código
  heredado exige no están en la configuración efectiva del build observado; no
  se considera un proveedor del servicio estándar.
- Esta consulta no verifica cuentas contractuales, facturación, términos de
  terceros, eventos históricos ni versiones de builds anteriores.

## Fuentes de API del proveedor

- [App Hosting traffic API](https://firebase.google.com/docs/reference/apphosting/rest/v1/projects.locations.backends.traffic)
- [App Hosting builds API (`effectiveEnv`)](https://firebase.google.com/docs/reference/apphosting/rest/v1beta/projects.locations.backends.builds)

