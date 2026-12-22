import { defineConfig, devices } from '@playwright/test';

// Le backend (port 8080) et le site (port 3000) doivent déjà tourner.
export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Pixel 7'], baseURL: process.env.XEW_WEB_URL ?? 'http://localhost:3000' },
});
