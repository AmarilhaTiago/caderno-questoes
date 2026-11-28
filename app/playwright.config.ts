import { defineConfig, devices } from '@playwright/test'

const PORTA = 4173

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://127.0.0.1:${PORTA}`, trace: 'on-first-retry' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Galaxy S23 do Tiago: Chrome no Android, 360 px de largura (requisito mínimo do PRD).
    {
      name: 'celular',
      use: { ...devices['Galaxy S9+'], viewport: { width: 360, height: 780 } },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --host 127.0.0.1 --port ${PORTA} --strictPort`,
    url: `http://127.0.0.1:${PORTA}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
})
