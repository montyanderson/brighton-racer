// Bake from the same traffic models used by the renderer. Only the two
// distant meshes and their contact shadow dimensions go into the download.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { digits, units } from '../src/trafficShells.js'
import { muteTestPage } from '../tests/quiet.mjs'

function pack(part) {
  const { position, index, color } = part
  let out = ''
  function put(delta) {
    let n = (delta << 1) ^ (delta >> 31)
    while (n >= 32) {
      out += digits[32 + (n & 31)]
      n >>>= 5
    }
    out += digits[n]
  }
  assert(position.length % 3 === 0 && position.length / 3 < 65536)
  put(position.length / 3)
  put(index.length)
  const quantized = position.map((x) => Math.round(x * units))
  for (let i = 0; i < quantized.length; i++) put(quantized[i] - (i < 3 ? 0 : quantized[i - 3]))
  for (let i = 0; i < index.length; i++) put(index[i] - (i ? index[i - 1] : 0))
  if (color) {
    assert.equal(color.length, position.length)
    for (let start = 0; start < color.length; ) {
      let stop = start + 3
      while (
        stop < color.length &&
        color[stop] === color[start] &&
        color[stop + 1] === color[start + 1] &&
        color[stop + 2] === color[start + 2]
      )
        stop += 3
      put((stop - start) / 3)
      for (let j = 0; j < 3; j++) put(color[start + j] - (start ? color[start - 3 + j] : 0))
      start = stop
    }
  }
  return out
}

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
