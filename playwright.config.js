import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:4173/puzzle-practice/', trace: 'retain-on-failure' },
  projects: [
    { name: 'tablet-chromium', use: { ...devices['iPad (gen 7)'], defaultBrowserType: 'chromium', viewport: { width: 810, height: 1080 }, launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } } },
    ...(process.env.PW_WEBKIT === '1' ? [{ name: 'tablet-webkit', use: { ...devices['iPad (gen 7)'], defaultBrowserType: 'webkit' } }] : []),
  ],
  webServer: { command: 'node e2e/serve-dist.mjs', url: 'http://127.0.0.1:4173/puzzle-practice/', reuseExistingServer: false },
});
