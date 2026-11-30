import { expect, test } from "@playwright/test";

test("E16: la radicación pública funciona en móvil y escritorio y el secreto queda fuera de la constancia", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const submitted: Array<{ action: string; data: Record<string, unknown> }> = [];
  let secret = "";
  await page.route("https://us-central1-demo-legal-acceptance.cloudfunctions.net/gestionarEntradaPublicaPrivacidad", async route => {
    const request = route.request().postDataJSON() as { action: string; data: Record<string, unknown> };
    submitted.push(request);
    secret = String(request.data.accessSecret ?? "");
    await route.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        accepted: true,
        receipt: {
          folio: "DPS-" + "A".repeat(48),
          receivedAt: "2026-11-30T12:00:00.000Z",
          receivedDate: "2026-11-30",
          estado: "RECIBIDA",
          siguientePaso: "Conserve el folio y el secreto para consultar el estado.",
          accessSecret: secret,
        },
      }),
    });
  });

  await page.goto("/privacidad/solicitudes");
  await expect(page.getByRole("heading", { name: "Consultas y reclamos de privacidad" })).toBeVisible();
  await page.getByLabel("Nombre de quien presenta").fill("Persona sintética");
  await page.getByLabel("Medio de contacto").selectOption("EMAIL");
  await page.getByLabel("Correo o teléfono").fill("sintetico@example.invalid");
  await page.getByLabel("Tipo de solicitud").selectOption("RECLAMO");
  await page.getByLabel("Motivo").selectOption("ACCESO");
  await page.getByLabel("Describe tu solicitud").fill("Prueba sintética de la experiencia pública de privacidad.");
  await page.getByRole("button", { name: "Radicar solicitud" }).click();

  const receipt = page.getByRole("region", { name: "Constancia de recepción" });
  await expect(receipt).toBeVisible();
  await expect(receipt).toContainText("DPS-" + "A".repeat(48));
  await expect(page.getByText(secret, { exact: true })).toBeVisible();
  expect(secret).toMatch(/^[a-f0-9]{64}$/);
  expect(submitted).toHaveLength(1);
  expect(submitted[0]?.action).toBe("SUBMIT");
  expect(page.url()).not.toContain(secret);

  const mobileWidth = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
  expect(mobileWidth.scrollWidth).toBeLessThanOrEqual(mobileWidth.width);

  await page.emulateMedia({ media: "print" });
  const printState = await page.evaluate(() => ({
    printedText: document.querySelector(".receipt-print")?.textContent ?? "",
    secretVisibility: getComputedStyle(document.querySelector(".no-print")!).visibility,
    receiptVisibility: getComputedStyle(document.querySelector(".receipt-print")!).visibility,
    isPrint: matchMedia("print").matches,
  }));
  expect(printState.isPrint).toBe(true);
  expect(printState.printedText).not.toContain(secret);
  expect(printState.secretVisibility).toBe("hidden");
  expect(printState.receiptVisibility).toBe("visible");
  await page.emulateMedia({ media: "screen" });
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktopWidth = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
  expect(desktopWidth.scrollWidth).toBeLessThanOrEqual(desktopWidth.width);
});
