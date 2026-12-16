// Vite serves public/ in dev and copies it to dist/ in production.
import { copyFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const destination = 'public/pyodide'
mkdirSync(destination, { recursive: true })
for (const file of ['pyodide.js', 'pyodide.asm.js', 'pyodide.asm.wasm', 'pyodide-lock.json', 'python_stdlib.zip']) {
  copyFileSync(require.resolve('pyodide/' + file), destination + '/' + file)
}
