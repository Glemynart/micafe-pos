# Revisión documental v0.12 — 2026-11-29

**Goal:** `G-SAAS-02 → M2 → E2.2`  
**Bundle:** `dusema-pos-2026-11-v0.12` — `PREPARACION`  
**Estado:** cuatro documentos `BORRADOR`; no vigentes ni exigibles.  
**Entrada en vigor:** no fijada.

## Cambios jurídicos y editoriales

- Corrige el reembolso por retracto a quince días calendario para todas las
  modalidades del artículo 47 de la Ley 1480, conforme a C-192 de 2026; mantiene
  separada la reversión del pago, limitada a sus supuestos de comercio
  electrónico.
- Incorpora una interpretación prudente de la Ley 2573 para las ventas a crédito
  de Diana; usa el 19 de noviembre de 2026 como vigencia, según la CRC. Integra
  los condicionamientos de C-413/25: denuncia del negocio dentro del mismo plazo
  de veinte días hábiles, suspensión hasta decisión judicial penal o civil
  cuando se aportan soportes y la obligación no se cancela, y exoneración si la
  verificación propia encuentra elementos de suplantación. El POS no reanuda
  cobros automáticamente. El alcance de «establecimientos comerciales con esta
  competencia» sigue sin delimitación general para comercios no vigilados.
- Aclara que el registro interno de cartera no hace a Dusema acreedor, fuente u
  operador de información por sí solo; una integración con centrales requeriría
  nueva evaluación y autorización.
- Incluye el reporte SIC de incidentes de seguridad dentro de quince días hábiles
  cuando encaje en el Título V de la Circular Única, y distingue ese reporte del
  aviso general a titulares.
- Retira la fecha objetivo del 15 de diciembre de 2026; no se publica ni activa
  una fecha hasta cerrar los gates.
- Conserva limitaciones factuales: el RUT no tuvo verificación independiente;
  los contactos, proveedores, contratos y ciclos de borrado no están todos
  comprobados.

La revisión jurídica interna completa, su matriz de responsabilidades, certeza,
fuentes y brechas está en el
[informe jurídico interno](INFORME-JURIDICO-INTERNO-DUSEMA-2026-11-29.md).

## Estado de documentos y entornos

| Documento | Versión | Estado | Staging | Producción | Aceptación |
|---|---|---|---|---|---|
| Términos del servicio | 0.12 | `BORRADOR` | No desplegado en este corte | No publicado | Deshabilitada |
| Política de tratamiento | 0.12 | `BORRADOR` | No desplegada en este corte | No publicada | Deshabilitada |
| Aviso de autorización | 0.12 | `BORRADOR` | No desplegado en este corte | No publicado | Deshabilitada |
| Anexo por tenant | 0.12 | `BORRADOR` | No desplegado en este corte | No publicado | Deshabilitada |

Los assets v0.2–v0.11 se preservan sin modificación. La actualización local
del bundle no modifica staging ni producción. El último rollout acreditado de
documentos fue v0.11 en staging; las rutas productivas revisadas conservan la
página heredada en `/terminos` y no tienen las otras tres rutas legales.

## Validación y límites

La prueba `npm run test:legal-bundle` debe validar fuente, snapshot y hashes
históricos. La evidencia del PR debe registrar el resultado real una vez
ejecutada. No hay nuevo smoke autenticado sobre v0.12 hasta un rollout controlado
en staging. El último CI remoto observado corresponde a `a08b02a`; no valida los
cambios locales descritos aquí.

No hubo exportación o supresión de datos reales, envío de correo, aceptación
legal de clientes, cambios en Rules/IAM/Functions/Storage ni despliegue a
staging o producción durante esta revisión. Las pruebas sintéticas anteriores
no certifican esas operaciones.

## Decisión de release

v0.12 es una mejora del borrador y no un release final. Mantener `PREPARACION`,
no habilitar aceptación real ni presentar los textos como términos vigentes.
Los requisitos que todavía impiden ese paso se detallan en el informe y en
`docs/legal/evidence/ESTADO-PR706-2026-11-29.md`.

