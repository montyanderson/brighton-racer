// Bake from the same traffic models used by the renderer. Only the two
// distant meshes and their contact shadow dimensions go into the download.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { pack } from './pack-traffic.mjs'
import { muteTestPage } from '../tests/quiet.mjs'

const server = await createServer({
  server: { host: '127.0.0.1', port: 4196, hmr: false },
  logLevel: 'error',
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
  const page = await browser.newPage()
  await page.addInitScript(muteTestPage)
  await page.goto(server.resolvedUrls.local[0] + 'asphalt.jpg')
  const shells = await page.evaluate(async () => {
    const { trafficCar, catalogue } = await import('/src/car.js')
    const { buildShell } = await import('/src/distantCars.js')
    function part(g) {
      return {
        position: [...g.attributes.position.array],
        index: [...g.index.array],
        color: g.attributes.color && [...g.attributes.color.array],
      }
    }
    const scene = { add() {} }
    return catalogue
      .filter(({ id }) => id !== 40)
      .map(({ id, type }) => {
        const { paint, trim, w, d } = buildShell(trafficCar(scene, id))
        return [type, w, d, part(paint), part(trim)]
      })
  })
  const lines = shells.map(([type, w, d, paint, trim]) => {
    assert(w > 0 && d > 0 && !paint.color && trim.color)
    return '  ' + JSON.stringify(type) + ': ' + JSON.stringify([w, d, pack(paint), pack(trim)])
  })
  writeFileSync('src/trafficShells.json', '{\n' + lines.sort().join(',\n') + '\n}\n')
  console.log('Packed', lines.length, 'distant vehicles')
} finally {
  await browser?.close()
  await server.close()
}
