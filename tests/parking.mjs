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
  await p.goto(url + '?start=brunswick' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 45000,
  })
  const shot = async (name) => {
    await p.waitForTimeout(523)
    await p.screenshot({ path: 'checks/gameplay/' + mode + '-parked-' + name + '.jpg', quality: 92 })
  }
  const lod = await p.evaluate(async () => {
    const { distantCar } = await import('/src/distantCars.js')
    const { trafficCar } = await import('/src/car.js')
    const { networkBody } = await import('/worker/vehicles.mjs')
    const stats = { original: 0, reduced: 0, models: 0, correct: true }
    function count(root) {
      let tris = 0
      root.traverse((o) => {
        if (!o.isMesh) return
        const g = o.geometry
        tris += (g.index?.count || g.attributes.position.count) / 3
        g.computeBoundingSphere()
        if (!Number.isFinite(g.boundingSphere.radius)) stats.correct = false
      })
      return tris
    }
    for (let i = -1; i < 40; i++) {
      const source = trafficCar({ add() {} }, i)
      const lod = distantCar(source)
      const a = count(source),
        b = count(lod)
      const body = networkBody(i)
      if (b < 80 || b > a || lod.userData.spec !== source.userData.spec || lod.userData.i !== i || !body.w)
        stats.correct = false
      stats.original += a
      stats.reduced += b
      stats.models++
    }
    return stats
  })
  console.log('Traffic rendering', mode, lod)
  assert.ok(lod.correct && lod.reduced < lod.original * 0.46)
  async function survey(id) {
    await p.evaluate(async (id) => {
      const { stops } = await import('/src/coast.js')
      const spot = stops.find((s) => s[0] === id)
      if (!spot) throw Error('No destination ' + id)
      playa.state.coast(spot)
    }, id)
    await shot(id)
    const row = await p.evaluate(() => {
      const { state, renderer } = playa
      const list = state.traffic.filter((t) => t.g.visible && t.marking)
      const types = new Set(),
        coats = new Set()
      let near = 0,
        far = 0,
        aligned = true,
        centres = Infinity
      for (const t of list) {
        types.add(t.g.userData.type)
        coats.add(t.tint)
        if (t.g.userData.distant) far++
        else near++
        if (
          !Number.isFinite(t.x + t.z + t.y + t.angle + t.bank + t.pitch) ||
          t.speed ||
          t.hit ||
          t.occupied ||
          (t.g.userData.tint !== t.tint && t.tint)
        )
          aligned = false
        for (const o of list) if (o !== t) centres = Math.min(centres, Math.hypot(o.x - t.x, o.z - t.z))
      }
      return {
        near,
        far,
        aligned,
        centres,
        types: types.size,
        colours: coats.size,
        heat: state.P.heat,
        lost: renderer.getContext().isContextLost(),
      }
    })
    console.log(id, JSON.stringify(row))
    assert.ok(row.aligned && row.heat === 0 && !row.lost && row.centres > 4.7)
    return row
  }
  let total = 0
  for (const id of ['sussex', 'freshfield', 'regency', 'hove', 'brunswick']) {
    const sample = await survey(id)
    total += sample.near + sample.far
  }
  assert.ok(total > (phone ? 20 : 90))
  const target = await p.evaluate(() => {
    const { state, driver } = playa
    const t = state.traffic.find(
      (t) => t.g.visible && !t.g.userData.distant && t.marking === 6 && t.tint && !t.hit,
    )
    if (!t) return null
    const c = Math.cos(t.angle),
      s = Math.sin(t.angle)
    const x = t.x + c * 1.67,
      z = t.z + s * 1.67
    state.visitGarden(['Parked car', x, z, t.angle])
    const paints = new Set()
    t.g.traverse((o) => {
      if (o.userData.coat === 'body') paints.add(o.material.color.getHex())
    })
    return [t.g.userData.type, t.tint, [...paints]]
  })
  console.log('Parked target', target)
  assert.ok(target && target[2].includes(target[1]))
  await shot('door')
  await p.waitForFunction(() => document.querySelector('#help').textContent.includes('Break into'), null, {
    timeout: 4500,
  })
  if (phone) await p.locator('[data-key="KeyF"]').tap()
  else await p.keyboard.press('f')
  await p.waitForFunction(() => !playa.state.P.walk && !playa.state.job, null, { timeout: 5000 })
  const taken = await p.evaluate(() => [
    playa.car.root.userData.type,
    playa.car.paint.color.getHex(),
    playa.state.P.heat,
  ])
  console.log('Driving', taken)
  assert.deepEqual(taken.slice(0, 2), target.slice(0, 2))
  assert.ok(taken[2] > 0)
  await shot('taken')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
