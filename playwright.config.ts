import { existsSync } from 'node:fs'
import { chromium, defineConfig } from '@playwright/test'

export default defineConfig({
  globalSetup: './tests/preview.ts',
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 3,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: existsSync(chromium.executablePath()) ? 'chromium' : 'chrome',
    locale: 'ru-RU',
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'phone', use: { viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true } },
  ],
})
