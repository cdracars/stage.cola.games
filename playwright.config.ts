import { defineConfig } from "@playwright/test";

const port = 4173;

// Checks the exported site in `out/`, so run `yarn build` first.
export default defineConfig({
  testDir: "./tests/site",
  outputDir: "./test-results",
  snapshotPathTemplate: "{testDir}/expected/{projectName}/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    browserName: "chromium",
    colorScheme: "light",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    {
      name: "phone",
      testMatch: "pictures.spec.ts",
      use: { viewport: { width: 390, height: 844 } },
    },
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: {
    command: `node tests/site/serve.mjs ${port}`,
    port,
    reuseExistingServer: false,
  },
});
