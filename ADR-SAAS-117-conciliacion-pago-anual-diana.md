# ADR-SAAS-117 — Conciliación del pago anual de Diana con fecha efectiva

## Estado

**ACEPTADO — 2026-12-02.** El responsable aprobó esta decisión para implementar
y verificar con Emulator y datos sintéticos. La aceptación no autoriza staging,
operaciones productivas, despliegues ni la conciliación real del pago.

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
- **Tenant delimitado:** `distribuidora-las-jimenez`.
- **Oferta vigente:** `MVP_COMERCIAL` v2, ANUAL, pago manual,
  `1.600.000 COP`; Trial individual de 15 días conforme a ADR-SAAS-087.
- **Fecha efectiva reportada por el responsable:** `2026-11-07`.

## Contexto y evidencia

La lectura read-only de producción del 2026-12-01 encontró la Empresa en
`trial`, la suscripción raíz en `trialing`, `trialInicio=2026-10-25`,
`trialFin=2026-11-09`, sin `periodoInicio`/`periodoFin`, sin relación
contractual vigente y sin recibos de pago en `pagos_saas`. El responsable
confirmó después que el pago manual se recibió el 2026-11-07. Esta confirmación
debe conservarse como declaración del operador; no se observó un soporte externo
ni se debe afirmar que el sistema lo haya conciliado.

El scheduler productivo falla al consultar el grupo de colección `relaciones`
por falta del índice de campo `estado` para `COLLECTION_GROUP`. Por ello la
transición automática del Trial expirado tampoco se ha aplicado.

El comando actual `ConfirmarPagoAnualRelacionContractual` calcula el comienzo
con la fecha de ejecución del servidor y requiere una relación vigente. La
creación actual de relación exige que el Trial raíz ya esté cerrado y crea un
nuevo Trial de 30 días. Ejecutar esos comandos tal cual reiniciaría el tiempo
de prueba o iniciaría un nuevo año desde hoy, y no representaría el pago
reportado del 7 de noviembre. Editar documentos directamente tampoco dejaría
un recibo ni una auditoría canónica.

## Decisión propuesta

Mantener intactos el Plan, la oferta, el precio y la duración anual aprobados.
Tratar los 11 meses solicitados como el tiempo aproximado restante de la
anualidad pagada, no como un nuevo contrato de 11 meses.

Para conciliar el caso delimitado, agregar un comando transaccional de
plataforma, con facultad `COMERCIAL_GOBERNAR`, expected revisions, idempotencia
y auditoría, que:

1. opere solo sobre `distribuidora-las-jimenez` y únicamente si la Empresa y la
   suscripción raíz aún coinciden con el estado expirado observado;
2. valide el Plan/snapshot anual y derive `1.600.000 COP` desde la oferta
   persistida, sin aceptar precio, Plan, capacidades o fechas de vigencia
   arbitrarias del cliente;
3. registre por separado la fecha efectiva declarada `2026-11-07` y la fecha
   real en que el operador la concilia (`confirmadoEn` server-side), junto con
   una referencia interna de pago no sensible y el actor que la confirmó;
4. en una transacción, cierre la suscripción raíz de Trial con una transición
   actual y auditable, sin alterar sus fechas históricas; materialice una
   relación contractual anual activa y su control vigente, cree el recibo
   append-only, y active la Empresa;
5. falle sin cambios si detecta recibos, relación vigente, revisiones, Plan,
   estado o fechas distintas a los preflight esperados. No debe crear otro
   Trial ni modificar el catálogo público.

La vigencia propuesta es el intervalo semiabierto
`[2026-11-07, 2027-11-07)`: acceso hasta el final del 2026-11-06 en la
convención comercial `[inicio, fin)`, con expiración al iniciar el 2027-11-07.
Al 2026-12-02 restan aproximadamente 11 meses y 5 días. La fecha de pago cae
dentro del Trial original; el historial del Trial conserva sus fechas y la
relación pagada pasa a ser la autoridad vigente desde su fecha efectiva, sin
reiniciar ni prolongar el Trial.

La corrección del índice de vencimientos debe prepararse como cambio separado o
como corte técnico coordinado. No se debe desplegar el índice y dejar vencer el
Trial antes de conciliar el pago: el orden del release tiene que evitar que el
scheduler suspenda el acceso después de materializar la anualidad.

## Alternativas

| Alternativa | Decisión | Motivo |
| --- | --- | --- |
| Conciliar el año desde la fecha efectiva reportada y conservar el Plan anual | Recomendada | Representa el contrato y pago confirmados; hoy deja cerca de 11 meses. |
| Iniciar 12 meses desde la fecha de conciliación | Rechazada | Añadiría tiempo que no corresponde a la fecha de pago informada. |
| Crear un producto o contrato especial de 11 meses desde hoy | Rechazada | Cambia la duración anual aprobada y requiere un acuerdo comercial distinto. |
| Editar manualmente documentos de Firestore | Rechazada | Evita la autoridad canónica, la idempotencia y la evidencia transaccional. |

## Criterios de aceptación

- Pruebas Emulator demuestran la conciliación exacta del tenant y del pago con
  fecha efectiva `2026-11-07`, precio persistido y fin `2027-11-07`.
- La hora de confirmación queda separada de la fecha efectiva.
- Reintentos idempotentes no duplican recibos, relaciones ni auditoría.
- Revision conflict, pago duplicado, relación vigente, tenant distinto, Plan o
  snapshot discordante y fecha futura fallan cerrados sin escrituras.
- El Trial histórico conserva su fecha original y no se crea ni reinicia otro
  Trial.
- Rules, resolutores de capacidades, Backoffice y rutas operativas usan la
  relación anual vigente y preservan el aislamiento tenant.
- La suite del scheduler cubre vencimientos root/relación; el índice faltante se
  verifica en Emulator o staging antes de proponer el corte operativo.
- Producción permanece sin cambios hasta que el PR se integre, el preflight
  vigente confirme las dependencias y el comando específico se ejecute con
  autorización comercial auditada.

## Consecuencias y límites

- No se cambia el precio público ni la oferta individual ya aprobada.
- El periodo es anual desde la fecha de pago, no un plazo contractual nuevo de
  11 meses.
- El estado productivo actual (`trial`) no prueba que la cuenta personal de
  Diana tenga una membresía activa; el smoke de su inicio de sesión sigue siendo
  una comprobación separada.
- Esta propuesta no publica ni activa los borradores legales, no modifica
  Storage o IAM y no autoriza escrituras ni despliegues productivos.
