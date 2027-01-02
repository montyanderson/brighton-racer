import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'
import { createServer } from 'vite'
import { encode, decode } from '../src/finish.js'
const { chromium } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
for (const paint of [-1, 0, 0x246abc, 0xffffff])
  for (let i = 0; i < 240; i++) {
    const n = (paint + 1) * 240 + i
    assert.equal(decode(n).paint, paint)
    assert.equal(encode(decode(n)), n)
  }
for (const bad of [Infinity, -1, 1.8, 16777217 * 240, NaN]) assert.equal(encode(decode(bad)), 0)
const server = await createServer({
  server: { host: '127.0.0.1', port: 4196, hmr: false },
  logLevel: 'error',
})
await server.listen()
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
try {
  const p = await browser.newPage()
  await p.addInitScript(muteTestPage)
  await p.goto(server.resolvedUrls.local[0] + 'asphalt.jpg')
  const results = await p.evaluate(async () => {
    const { trafficCar, catalogue } = await import('/src/car.js')
    const { restoreLook, saveLook, materials, encode } = await import('/src/finish.js')
    const scene = { add() {} }
    const code = encode({ paint: 0x18c091, rim: 3, stripe: 2, finish: 1, tint: 3 })
    const rows = []
    const colours = (root) => {
      const entries = []
      root.traverse((m) => {
        if (m.isMesh && !m.material.isShaderMaterial) entries.push(m.material.color.getHex())
      })
      return entries
    }
    for (const { id, type } of catalogue) {
      const traffic = trafficCar(scene, id),
        peer = trafficCar(scene, id),
        local = restoreLook(trafficCar(scene, id, false, true))
      if (local.root.userData.type !== type) throw Error('Wrong local model ' + type)
      const original = colours(traffic),
        peerOriginal = colours(peer)
      const remote = materials(peer)
      if (local.styleCode) throw Error('Unexpected saved style ' + id)
      saveLook(local, code)
      remote.apply(code)
      const matches = (list) => [0x18c091, 0xffcf51, 0x614327].every((c) => list.includes(c))
      if (!matches(colours(local.root)) || !matches(colours(peer)))
        throw Error('Missing custom material ' + id)
      if (JSON.stringify(original) !== JSON.stringify(colours(traffic)))
        throw Error('Traffic recoloured ' + id)
      if (restoreLook(trafficCar(scene, id, false, true)).styleCode !== code)
        throw Error('Not restored ' + id)
      remote.apply(0)
      if (JSON.stringify(peerOriginal) !== JSON.stringify(colours(peer))) throw Error('Failed reset ' + id)
      remote.dispose()
      rows.push(local.spec.name)
    }
    return rows
  })
  console.log('Isolated body, wheel and tint materials, restore and reset tested on', results.join(', '))
  assert.equal(new Set(results).size, 138)
} finally {
  await browser.close()
  await server.close()
}
