import { defineConfig, devices } from '@playwright/test';

// Le backend doit déjà tourner. Les écrans viennent de `npm run export`.
export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:4000' },
  webServer: { command: 'node e2e/serve.mjs', port: 4000, reuseExistingServer: true },
});
