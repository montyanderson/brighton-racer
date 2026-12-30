import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1390, height: 769 } },
  )
  const errors = []
  await mkdir('checks/gameplay', { recursive: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 190))
  })
  await p.goto(url + '?start=multistorey' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 50000,
  })
  // Hold the moving traffic outside the test. Keep the parked cars, all
  // the physical walls, wheel contact, steering and walking simulation.
  await p.evaluate(() => {
    const traffic = playa.state.traffic
    for (let i = traffic.length - 1; i >= 0; i--)
      if (traffic[i].lane) {
        traffic[i].g.visible = false
        traffic.splice(i, 1)
      }
  })
  for (const id of [
    'eastlink',
    'inlet',
    'slip',
    'marine',
    'under',
    'walk',
    'west',
    'east',
    'roof',
    'branch',
    'return',
    'flyover',
  ]) {
    const result = await p.evaluate(async (id) => {
      const { parkPoint, parkLocal, parkingHeight: Y, angle } = await import('/src/deckPlan.js')
      const { state, frame, driver } = playa
      const { P, keys } = state
      const a = (u, v, n = 1) => [...parkPoint(u, v), Y(n)]
      const legs = {
        west: [a(8.6, 58), a(8.6, 12)],
        east: [a(164.2, 61), a(164.2, 36, 2)],
        roof: [a(17.4, -15, 9.72), a(17.6, 10, 9)],
        branch: [
          [2031.37, 1365, 6.46],
          [2026.6, 1386, 5.9],
          [2020.7, 1406.1, 5.4],
          a(17.7, 0, 9),
          a(17.7, 9, 9),
        ],
        walk: [
          a(218.6, 32, 6),
          a(236.64, 32, 6),
          a(236.62, 42.7, 6),
          a(241, 47.33, 6),
          a(270, 48, 5.8),
          a(284.4, 48, 5.7),
          a(284.4, 30, 1.55),
        ],
        return: [
          a(17.75, 9, 9),
          a(17.55, -13, 9.6),
          [2020.7, 1406.1, 5.4],
          [2026.6, 1386, 5.9],
          [2031.37, 1365, 6.46],
        ],
        marine: [
          [2212.3, 1487.3, -6.83],
          [2158.5, 1472.8, -3.8],
          [2098, 1456, -3.4],
          [2044.73, 1441.3, -3.16],
          [2025.9, 1432, -3.09],
          [2016, 1420, -2.98],
          [2013, 1400, -2.69],
          [2019, 1370, -2.02],
          [2026, 1339, -0.92],
          [2035, 1304, 1.28],
          [2043, 1272, 2.64],
        ],
        under: [
          [2013.2, 1396, -2.85],
          [2022.5, 1354.3, -1.46],
          [2028.6, 1330.3, -0.26],
          [2032, 1316.2, 0.365],
          [2044.4, 1271.66, 2.48],
        ],
        flyover: [
          [2844.2, -3785.8, 47.47],
          [2824.9, -3771.83, 48.25],
          [2789, -3742, 48.6],
          [2754, -3698.6, 48.88],
          [2704, -3629, 45.92],
          [2676, -3595, 43.0],
        ],
        inlet: [
          [2084, 1262, 4.44],
          [2076, 1270, 4.4],
          [2063.6, 1293.9, 5.07],
          [2054.6, 1314, 5.72],
          [2036.5, 1349, 6.6],
        ],
        slip: [
          [2076, 1270, 4.4],
          [2063.6, 1293.9, 5.07],
          [2054.7, 1303.6, 5.57],
          [2043.5, 1313.3, 6.1],
          [2029.4, 1321.1, 7.08],
          [1999.7, 1326.6, 8.83],
          [1966.7, 1325.8, 10.68],
        ],
        eastlink: [
          [2236, 1301, 13.76],
          [2210.5, 1297.9, 12.02],
          [2191.4, 1291.9, 10.94],
          [2163.5, 1273.8, 9.05],
          [2144.5, 1259.2, 7.7],
          [2139.4, 1244, 7.77],
        ],
      }[id]
      const [x, z, h] = legs[0],
        heading = Math.atan2(legs[1][0] - x, z - legs[1][1])
      state.coast(['trial', id, x, z, heading])
      P.y = h
      for (let j = 0; j < 4; j++) frame(0.01)
      if (id === 'walk') {
        state.action('KeyF', true)
        state.action('KeyF', false)
        for (let j = 0; j < 30; j++) frame(0.01)
      }
      let complete = 0,
        maxAir = 0,
        lastY = h,
        drop = 0,
        highest = 0
      const checkpoints = []
      const o = id === 'walk' ? driver.g.position : P
      for (const [x, z, h] of legs.slice(1)) {
        for (let j = 0; j < 2200; j++) {
          const dx = x - o.x,
            dz = z - o.z,
            d = Math.hypot(dx, dz)
          const dir = Math.atan2(dx, -dz)
          const turn = dir - P.angle - P.yaw * 0.23
          const e = Math.atan2(Math.sin(turn), Math.cos(turn))
          if (id === 'walk') {
            P.cam = dir
            keys.boost = true
            keys.w = true
          } else {
            const speed = 8.3 / (1 + Math.abs(e) * 1.7)
            keys.w = P.speed < speed
            keys.a = e < -0.012
            keys.d = e > 0.012
          }
          frame(0.01)
          maxAir = Math.max(P.air, maxAir)
          drop = Math.max(drop, lastY - o.y)
          lastY = o.y
          if (d < (id === 'walk' ? 0.37 : 1.55)) {
            complete++
            break
          }
        }
        highest = Math.max(highest, Math.abs(o.y - h))
        checkpoints.push([o.x, o.z, o.y, h].map((v) => Math.round(v * 10) / 10))
        if (complete !== checkpoints.length) break
      }
      for (const k in keys) keys[k] = false
      return {
        walk: P.walk,
        complete,
        expected: legs.length - 1,
        damage: P.damage,
        heat: P.heat,
        maxAir,
        drop,
        highest,
        checkpoints,
      }
    }, id)
    const msg = id + ' ' + JSON.stringify(result)
    assert.equal(result.walk, id === 'walk', msg)
    assert.equal(result.complete, result.expected, msg)
    assert.equal(result.damage, 0, msg)
    assert.equal(result.heat, 0, msg)
    assert.ok(result.highest < 0.7 && result.drop < 0.31 && result.maxAir < 0.24, msg)
    console.log(mode, id, result.complete, 'waypoints')
    await p.waitForTimeout(180)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-connection-' + id + '.jpg', quality: 88 })
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
