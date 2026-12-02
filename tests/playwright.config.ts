import { defineConfig } from '@playwright/test';

/**
 * Pré-requisito: o executável Doutor-IE-QA-test-win-x64.exe precisa estar
 * rodando em http://localhost:3000 (veja README.md).
 */
export default defineConfig({
  testDir: '.',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  outputDir: '../evidencias/test-results',
  reporter: [
    ['list'],
    ['html', { outputFolder: '../evidencias/playwright-report', open: 'never' }],
    ['json', { outputFile: '../evidencias/resultados/results.json' }],
  ],
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'api', testMatch: /api\/.*\.spec\.ts/ },
    { name: 'e2e', testMatch: /e2e\/.*\.spec\.ts/, use: { browserName: 'chromium' } },
  ],
});
