import { defineConfig, devices } from '@playwright/test'
import { loadEnv } from 'vite'

// Local: as variáveis vêm do app/.env.local. No CI, já estão no ambiente (vindas do
// `supabase status`) e têm prioridade. Os testes em Node (ex.: sincronização) também as leem.
const variaveis = loadEnv('production', import.meta.dirname, 'VITE_')
for (const [nome, valor] of Object.entries(variaveis)) process.env[nome] ??= valor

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
