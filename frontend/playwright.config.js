import { defineConfig } from '@playwright/test'

const python = process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
const baseURL = 'http://127.0.0.1:8131'

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: { baseURL, channel: process.env.SMITH_BROWSER || undefined },
  expect: { timeout: 15000 },
  webServer: {
    command: python + ' -m uvicorn main:app --port 8131 --host 127.0.0.1',
    cwd: '../backend',
    env: { SMITH_AI_MODE: 'scripted', SMITH_DB: 'smith-e2e.db' },
    url: baseURL + '/api/health',
    reuseExistingServer: false,
  },
})
