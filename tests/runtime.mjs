// Serve a production build and a local room on the same origin.
import { preview } from 'vite'
import { Miniflare } from 'miniflare'
const assets = await preview({ preview: { host: '127.0.0.1', port: 4188, strictPort: true } })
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
