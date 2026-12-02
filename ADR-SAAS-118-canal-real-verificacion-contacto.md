# ADR-SAAS-118 — Canal real de verificación del contacto

## Estado

Propuesto. Goal `G-SAAS-02 → M2 → E2.2`. Complementa ADR-SAAS-106, 107, 109,
112, 115 y 116. Alcance inicial en producción: Distribuidora Las Jiménez.

## Problema

La activación contractual requiere una ficha y un contacto oficial verificados.
La callable de Backoffice solo permite escrituras sintéticas en Emulator con
destinos `.invalid`. Staging dispone de identidad runtime legal, pero eso no
acredita control de un buzón real. La declaración del negocio y la prueba de
control del canal son evidencias distintas.

## Alternativas

1. Correo transaccional mediante el puerto existente de entrega. Resend es el
   primer candidato para evaluar con dominio remitente de Dusema y una cuenta
   administrada por Dusema. Confirmar por escrito qué condiciones cubren a los
   destinatarios colombianos y revisar contenido retenido, eliminación, países,
   subencargados y controles de seguimiento. El DPA público por sí solo no
   acredita la cobertura efectiva de la cuenta. [DPA de Resend](https://resend.com/legal/dpa)
   y [subencargados](https://resend.com/legal/subprocessors).
2. Amazon SES mediante el mismo puerto. Requiere verificar remitente y obtener
   acceso de producción por región para enviar a destinatarios que no sean
   identidades verificadas. [Requisitos de Amazon SES](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html).
3. Verificación manual del canal. Una atestación sin desafío verificable
   debilita la prueba y no satisface la autoridad de contacto ya aprobada.

## Decisión recomendada

Evaluar la alternativa 1 con el transporte desacoplado que ya existe.
La primera implementación usa un proveedor simulado y direcciones sintéticas.
El piloto de entrega real se limita a buzones propios de Dusema después de
verificar condiciones, cuenta, dominio y retención. El alcance del piloto
termina en la verificación del contacto. La aprobación y la ejecución de
exportaciones permanecen bajo sus controles independientes.

El flujo sintético actual confirma el desafío desde Backoffice con la sesión
del operador. Para el canal real se conserva la autorización del operador
para iniciar la entrega. El representante designado consume el desafío desde
su sesión autenticada de administrador del mismo tenant. El operador ve el
estado y la referencia de entrega. El representante recibe el código por el
canal designado y lo ingresa directamente en el POS. La verificación acredita
control del canal y se vincula a la designación vigente. La aceptación
contractual requiere posteriormente su propia confirmación.

## Criterios

- El administrador designa el contacto por instrucción verificable. Un operador
  con la facultad dedicada registra la referencia de esa instrucción.
- El desafío se vincula a proyecto, tenant, canal y versión de la designación.
  Se entrega únicamente al destino designado. Se verifica una sola vez dentro
  de su vigencia, con límites de intentos y reenvíos. Un reemplazo o revocación
  invalida la versión previa. El registro del consumo identifica al
  representante que probó el canal y al operador que inició la entrega.
- El mensaje contiene únicamente la información necesaria para verificar el
  canal. La configuración desactiva el seguimiento innecesario. Secretos,
  tokens y direcciones quedan fuera de logs y auditoría visible.
- Staging y producción usan configuraciones independientes. El servidor
  rechaza el envío si falta la configuración, si falla la entrega o si el
  destino está fuera del alcance habilitado. La auditoría registra únicamente
  referencias de entrega y resultado.
- Probar reintentos, reenvío, expiración, revocación, separación de facultades,
  desactivación del proveedor y aislamiento entre tenants. Antes de invitar a
  Diana, comprobar el envío y recepción en buzones de Dusema y la verificación
  desde la sesión del contacto para un tenant sintético.

La aceptación de este ADR habilitaría código y pruebas sintéticas. Para un
piloto real se debe acreditar la cuenta y condiciones del proveedor y contar
con autorización para transmitir al destinatario del piloto. La aceptación
contractual de Diana sigue a cargo de su representante en su propia sesión.
