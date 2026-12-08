import assert from "node:assert/strict";
import { getApps } from "firebase-admin/app";
import test from "node:test";
import "./index";

test("initializes the Firebase Admin default app before serving the callable", () => {
  assert.ok(getApps().some((app) => app.name === "[DEFAULT]"));
});
