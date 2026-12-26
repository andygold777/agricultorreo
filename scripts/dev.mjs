import { spawn } from 'node:child_process'

const api = spawn(process.execPath, ['server/index.mjs'], {
  stdio: 'inherit',
  env: { ...process.env, AGRI_API_ONLY: '1', PORT: '8787' },
})

const vite = spawn('npx', ['vite'], {
  stdio: 'inherit',
  env: process.env,
})

function shutdown() {
  api.kill('SIGTERM')
  vite.kill('SIGTERM')
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

api.on('exit', (code) => {
  if (code && code !== 0) process.exit(code)
})

vite.on('exit', (code) => {
  api.kill('SIGTERM')
  process.exit(code ?? 0)
})
