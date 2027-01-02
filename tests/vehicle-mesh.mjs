import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright'
import { muteTestPage } from './quiet.mjs'
const server = await createServer({
  server: { host: '127.0.0.1', port: 4197, hmr: false },
  logLevel: 'error',
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--mute-audio'] })
  const page = await browser.newPage()
  await page.addInitScript(muteTestPage)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 140))
  })
  await page.route('**/favicon.ico', (r) => r.fulfill({ status: 204 }))
  await page.goto(server.resolvedUrls.local[0] + 'asphalt.jpg?safe=1')
  const report = await page.evaluate(async () => {
    const { trafficCar, catalogue, trafficPaint, trafficInfo } = await import('/src/car.js')
    const { trafficDisplay } = await import('/src/trafficDisplay.js')
    const { deflate } = await import('/src/tyrePressure.js')
    const { poseTyres } = await import('/src/flatWheel.js')
    const { buildShell, preparedCar, distantCar } = await import('/src/distantCars.js')
    const { units, loadTrafficShells } = await import('/src/trafficShells.js')
    if (preparedCar(trafficInfo(0))) throw Error('Unexpected preloaded car')
    await loadTrafficShells()
    function match(template, part, type) {
      function check(a, b, epsilon = 0) {
        if (a.length !== b.length) throw Error('Distant vertex count ' + type)
        for (let i = 0; i < a.length; i++)
          if (Math.abs(a[i] - b[i]) > epsilon) throw Error('Stale traffic geometry ' + type)
      }
      check(template.index.array, part.index.array)
      check(template.attributes.position.array, part.attributes.position.array, 0.5 / units)
      if (template.attributes.color) check(template.attributes.color.array, part.attributes.color.array)
    }
    const scene = { add() {} }
    const seen = new Set()
    let near = 0,
      far = 0,
      panels = 0,
      count = 0
    function measure(root, unique = false) {
      let bytes = 0,
        triangles = 0,
        parts = 0
      root.traverse((m) => {
        if (!m.isMesh || (unique && seen.has(m.geometry))) return
        parts++
        const g = m.geometry
        if (unique) seen.add(g)
        const vertices = g.getAttribute('position').count
        if (!vertices) throw Error('No vertices')
        for (const a of Object.values(g.attributes)) {
          bytes += a.array.byteLength
          if (a.count !== vertices) throw Error('Inconsistent vertex count')
          for (let j = 0; j < a.array.length; j++)
            if (!Number.isFinite(a.array[j])) throw Error('Non-finite vertex')
        }
        if (g.index) {
          bytes += g.index.array.byteLength
          for (const idx of g.index.array) if (idx >= vertices) throw Error('Invalid index')
        }
        triangles += (g.index?.count || vertices) / 3
      })
      return { bytes, triangles, parts }
    }
    const cost = []
    for (const { id, type } of catalogue) {
      const stock = trafficCar(scene, id)
      const a = measure(stock, true)
      near += a.bytes
      if (id === 40) continue
      const shell = preparedCar(trafficInfo(id), trafficPaint(id, type))
      if (!shell || shell.userData.type !== type) throw Error('Missing traffic data ' + type)
      const [body, trim, shadow] = shell.children
      const template = buildShell(stock)
      match(template.paint, body.geometry, type)
      match(template.trim, trim.geometry, type)
      if (shadow.scale.x !== template.w || shadow.scale.z !== template.d) throw Error('Shadow ' + type)
      const fallback = distantCar(stock)
      if (body.material !== fallback.children[0].material) throw Error('Distant paint ' + type)
      const b = measure(shell, true)
      far += b.bytes
      if (b.parts > 3) throw Error('Distant detail ' + type)
      const car = trafficCar(scene, id, false, true)
      const { bytes, triangles } = measure(car.body)
      for (const { rim } of car.wheels) {
        if (rim.children.length > 40) throw Error('Unbatched wheel ' + type)
      }
      panels = Math.max(panels, bytes)
      cost.push({ type, bytes: a.bytes, total: bytes, triangles })
      if (id >= 73) {
        if (car.wheels.length !== 4 || triangles < 5000) throw Error('Missing chassis ' + type)
        if (id === 96 && car.root.brushes?.length !== 2) throw Error('Missing brushes')
        if (id === 97 && car.root.tandem?.length !== 2) throw Error('Missing tandem axle')
        if (id === 100 && car.wheels[0].hub.position.y >= car.wheels[1].hub.position.y)
          throw Error('Staggered tyres lost')
        let delta = 0
        const snapshots = car.body.children.map((m) => m.geometry?.attributes.position.array.slice())
        car.deform(0.22, -car.spec.halfLength, 23)
        car.body.children.forEach((m, i) => {
          if (!m.geometry) return
          const a = m.geometry.attributes.position.array
          for (let j = 0; j < a.length; j++) delta += Math.abs(a[j] - snapshots[i][j])
        })
        if (!(delta > 0.01)) throw Error('Missing impact response ' + type)
        car.deform(0, 0, 0)
        car.body.children.forEach((m, i) => {
          if (!m.geometry) return
          const a = m.geometry.attributes.position.array
          for (let j = 0; j < a.length; j++)
            if (Math.abs(a[j] - snapshots[i][j]) > 0.000001) throw Error('Repair ' + type)
        })
        count++
      }
      if (!car.spec.bike) {
        for (let i = 0; i < 4; i++) {
          const w = car.wheels[i],
            pos = w.hub.position.clone()
          const source = w.rim.children.find((m) => m.material.userData.tyre)
          if (!source) throw Error('No rubber ' + type)
          const shared = source.geometry.attributes.position.array,
            copy = shared.slice()
          const count = w.hub.children.length
          car.deform(pos.x, pos.z, 32)
          if (car.wear.tyres?.worst !== i) throw Error('Wrong wheel ' + type + ' ' + i)
          deflate(car.wear.tyres, 3, 31)
          poseTyres(car, { dist: 0 })
          if (w.hub.position.y >= pos.y - 0.019 || source.visible || !w.patch?.parts.length)
            throw Error('No collapse ' + type)
          for (const { rubber } of w.patch.parts) {
            const a = rubber.geometry.attributes.position.array
            for (let j = 1; j < a.length; j += 3) {
              if (!Number.isFinite(a[j]) || a[j] * w.hub.scale.y + w.hub.position.y < -0.012)
                throw Error('Tyre below road ' + type)
            }
          }
          if (shared.some((a, j) => a !== copy[j])) throw Error('Modified shared geometry ' + type)
          if (!Number.isFinite(car.body.rotation.x + car.body.rotation.z))
            throw Error('Invalid suspension ' + type)
          car.deform(0, 0, 0)
          if (w.patch || !source.visible || w.hub.children.length !== count)
            throw Error('Retained deflated wheel ' + type)
          w.hub.position.copy(pos)
          car.body.position.y = 0
          car.body.rotation.set(0, 0, 0)
        }
      }
      car.dispose()
    }
    // IDs once used as numeric offsets for the last level of detail now
    // belong to substantially different near vehicles.
    const display = trafficDisplay(scene)
    for (const [id, d] of [
      [0, 200],
      [-1, 200],
      [100, 0],
      [99, 0],
      [0, 200],
      [99, 200],
      [100, 200],
      [116, 0],
      [116, 200],
      [127, 0],
      [128, 200],
      [126, 0],
      [101, 0],
      [0, 0],
      [100, 0],
    ]) {
      const actor = { g: display.reserve(id) }
      display.expose(actor, true, d)
      if (actor.g.userData.i !== id || !!actor.g.userData.distant !== d > 100)
        throw Error('Pooled wrong model ' + id)
      display.expose(actor, false)
    }
    return { near, far, panels, count, largest: cost.sort((a, b) => b.bytes - a.bytes).slice(0, 5) }
  })
  console.log('Vehicle geometry bytes', report)
  assert.equal(report.count, 56)
  assert.ok(report.near < 25 * 1024 ** 2 && report.far < 6 * 1024 ** 2)
  assert.ok(report.panels < 1.5 * 1024 ** 2)
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
