import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PublicPrivacyIntakePage } from "./public-privacy-intake-page";

test("E16 public privacy UI is anonymous, links the policy, and separates its receipt from the secret", () => {
  const html = renderToStaticMarkup(createElement(PublicPrivacyIntakePage));
  assert.match(html, /href="\/privacidad"/);
  assert.match(html, /name="nombre"/);
  assert.match(html, /name="tipo"/);
  assert.match(html, /name="motivo"/);
  assert.match(html, /name="descripcion"/);
  assert.match(html, /name="sitioWeb"/);
  assert.match(html, /Consultar estado/);
  assert.match(html, /No adjuntes documentos de identidad/);
  assert.doesNotMatch(html, /name="empresaId"|name="clienteId"|type="file"/);
  assert.doesNotMatch(html, /accessSecret/);
});
