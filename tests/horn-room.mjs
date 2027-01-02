import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const address = new URL('/live', process.argv[2] || 'http://127.0.0.1:8787/')
assert.equal(address.hostname, '127.0.0.1')
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
try {
  const page = await browser.newPage()
  await page.addInitScript(muteTestPage)
  await page.goto(address.href)
  const data = await page.evaluate(async () => {
    const delay = (ms) => new Promise((done) => setTimeout(done, ms))
    const address = new URL('/live', location.href)
    address.protocol = 'ws:'
    const sockets = []
    const toot = JSON.stringify(['horn'])
    async function player(x, model = 40, epoch = 0, y = 1) {
      const ws = new WebSocket(address)
      const p = { ws, signals: [], move: 0 }
      sockets.push(ws)
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('No movement acknowledgement')), 6000)
        ws.onerror = () => reject(Error('WebSocket failed'))
        ws.onmessage = (e) => {
          const m = JSON.parse(e.data)
          if (m[0] === 'hello') {
            p.id = m[1]
            ws.send(JSON.stringify([x, y, 30, 0, 0, 0, model, epoch]))
          }
          if (m[0] === 'horn') p.signals.push(m)
          if (m[0] === 'move') p.move++
          if (!m.length) {
            clearTimeout(timer)
            resolve()
          }
        }
      })
      return p
    }
    try {
      const driver = await player(8),
        pedestrian = await player(-16, -2),
        boat = await player(58, 41, 2, -9.16),
        parked = await player(-33, 3, -1),
        distant = await player(85),
        roof = await player(-29, 3, 1, 66)
      for (let i = 0; i < 4; i++) driver.ws.send(toot)
      pedestrian.ws.send(toot)
      parked.ws.send(toot)
      await delay(199)
      const early = structuredClone({
        driver: driver.signals,
        pedestrian: pedestrian.signals,
        boat: boat.signals,
        parked: parked.signals,
        distant: distant.signals,
        roof: roof.signals,
      })
      const joining = await player(23)
      await delay(1065)
      const first = joining.signals.length
      driver.ws.send(toot)
      driver.ws.send(JSON.stringify([9, 1, 30, 0, 0, 0, 40, 0]))
      boat.ws.send(toot)
      await delay(198)
      return {
        early,
        first,
        owner: driver.id,
        boat: boat.id,
        driver: driver.signals,
        pedestrian: pedestrian.signals,
        joined: joining.signals,
        moves: joining.move,
        distant: distant.signals,
        parked: parked.signals,
      }
    } finally {
      for (const ws of sockets) ws.close(1000)
    }
  })
  assert.deepEqual(data.early.driver, [])
  assert.deepEqual(data.early.pedestrian, [['horn', data.owner]])
  assert.deepEqual(data.early.boat, data.early.pedestrian)
  for (const list of [data.early.distant, data.early.parked, data.early.roof]) assert.deepEqual(list, [])
  assert.equal(data.first, 0)
  assert.deepEqual(data.driver, [['horn', data.boat]])
  assert.equal(data.pedestrian.length, 2)
  assert.equal(data.joined.length, 2)
  assert.equal(data.moves, 1)
  assert.deepEqual(data.distant, [['horn', data.boat]])
  assert.deepEqual(data.parked, [])
  console.log('Horn event, cooldown, no echoes, range, altitude, driver state and motion passed')
} finally {
  await browser.close()
}
