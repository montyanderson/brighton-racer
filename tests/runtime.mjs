// Same-origin local room. Use --dev for tests that need driver controls.
import { build, preview } from 'vite'
import { Miniflare } from 'miniflare'
const server = { host: '127.0.0.1', port: 4188, strictPort: true }
const dev = process.argv.includes('--dev')
const outDir = dev ? 'checks/gameplay/devdist' : 'dist'
// Keep the instrumented local client outside the deployable directory.
if (dev) await build({ define: { 'import.meta.env.DEV': 'true' }, build: { outDir }, logLevel: 'error' })
const assets = await preview({ preview: server, build: { outDir } })
const runtime = new Miniflare({
  modules: true,
  scriptPath: 'worker/live.mjs',
  compatibilityDate: '2026-01-01',
  host: '127.0.0.1',
  port: 8787,
  durableObjects: { ROOMS: { className: 'Freeplay', useSQLite: true } },
  serviceBindings: {
    ASSETS: (request) => {
      const { pathname, search } = new URL(request.url)
      return fetch('http://127.0.0.1:4188' + pathname + search)
    },
  },
})
console.log((await runtime.ready).href)

async function stop() {
  await runtime.dispose()
  assets.httpServer.close()
}
process.once('SIGTERM', stop)
process.once('SIGINT', stop)
