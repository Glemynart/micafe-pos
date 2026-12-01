import assert from "node:assert/strict";
import test from "node:test";
import { isPublicPrivacyIntakeEnabled } from "./public-privacy-intake-feature";

test("public privacy intake is closed unless explicitly enabled", () => {
  assert.equal(isPublicPrivacyIntakeEnabled(undefined), false);
  assert.equal(isPublicPrivacyIntakeEnabled(""), false);
  assert.equal(isPublicPrivacyIntakeEnabled("true"), false);
  assert.equal(isPublicPrivacyIntakeEnabled("1"), true);
});
