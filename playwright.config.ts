import { defineConfig } from '@playwright/test';
import { baseConfig } from './e2e/playwright.base';

export default defineConfig({
  ...baseConfig,
  reporter: 'list',
  use: { ...baseConfig.use, baseURL: 'http://localhost:3000', ignoreHTTPSErrors: true },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
