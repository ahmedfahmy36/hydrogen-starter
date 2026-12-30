import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 3100);

/** Browser tests of the built site, always against Shopify's demo store (mock.shop). */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  // On Windows the local server sometimes loses its connection to mock.shop.
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : 4,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? "github" : "list",
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 15"] } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort --bypass-lock`,
    url: `http://localhost:${PORT}`,
    env: { MOCK_SHOP: "1", PUBLIC_STORE_DOMAIN: "mock.shop" },
    timeout: 180_000,
  },
});
