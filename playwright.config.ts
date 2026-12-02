import { defineConfig } from '@playwright/test'

// GitHub Actions と手元の両方で、ビルドした画面（vite preview）を iPhone 相当の WebKit で確認する。
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  outputDir: 'test-results',
  use: {
    baseURL: 'http://127.0.0.1:4173/mira/',
    browserName: 'webkit',
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
  },
  webServer: {
    command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4173 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173/mira/',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
