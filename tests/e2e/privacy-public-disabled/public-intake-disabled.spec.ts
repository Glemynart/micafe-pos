import { expect, test } from "@playwright/test";

test("public privacy intake does not collect data while its service is disabled", async ({ page }) => {
  await page.goto("/privacidad/solicitudes");

  await expect(page.getByRole("heading", { name: "Canal de solicitudes temporalmente no disponible" })).toBeVisible();
  await expect(page.getByText("No ingreses ni envíes datos personales aquí.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: /Nombre de quien presenta/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Consultar la política de tratamiento" })).toHaveAttribute("href", "/privacidad");
});
