import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://127.0.0.1:3018";

export default defineConfig({
  testDir: "./tests/e2e/privacy-public-disabled",
  testMatch: "*.spec.ts",
  fullyParallel: false,
  workers: 1,
  forbidOnly: true,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    ...devices["Desktop Chrome"],
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npx next dev --hostname 127.0.0.1 --port 3018",
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      ...process.env,
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: "demo-legal-acceptance",
      NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION: "us-central1",
      NEXT_PUBLIC_USE_EMULATORS: "0",
      DUSEMA_PUBLIC_PRIVACY_INTAKE_ENABLED: "0",
    },
  },
});
