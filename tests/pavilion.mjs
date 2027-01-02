import { gardenPoint, arrival, southGate } from '../src/royal/plan.js'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
await mkdir('checks/pavilion', { recursive: true })
const errors = []
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 810 } },
  )
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.addInitScript(muteTestPage)
  await page.addInitScript(() => {
    window.lostContext = false
    document.addEventListener('webglcontextlost', () => (window.lostContext = true), true)
  })
  const shot = (name) =>
    page.screenshot({ path: 'checks/pavilion/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const palace = 'Royal Pavilion and India Gate'
  await open('india-gate&car=duke&rain=1')
  await until(() => playa.scene.getObjectByName('Lily pond')?.visible)
  await page.evaluate(async () => {
    const { localPoint, gardenPoint } = await import('/src/royal/plan.js')
    const { grade } = await import('/src/surface.js')
    const { P } = playa.state
    window.track = []
    window.drive = (u, v) => {
      const [x, z] = gardenPoint(u, v)
      const a = 0.443
      Object.assign(P, {
        x,
        z,
        angle: a,
        cam: a,
        look: 0,
        tilt: 0,
        mode: 1,
        y: grade(x, z),
        speed: 0,
        vx: 0,
        vz: 0,
      })
    }
    const sample = () => {
      const [x, z] = localPoint(P.x, P.z)
      if (!P.walk)
        track.push({
          x,
          z,
          damage: P.damage,
          viewY: playa.camera.position.y,
          dry: document.querySelector('.rain').hidden,
        })
      requestAnimationFrame(sample)
    }
    sample()
  })
  await page.waitForTimeout(1123)
  await shot('india-gate')
  for (const [u, v] of [southGate, arrival]) {
    if (u === arrival[0]) await page.evaluate(([x, z]) => drive(x - 9.6, z), [u, v])
    else await page.keyboard.press('c')
    await page.waitForTimeout(335)
    await page.evaluate(() => (track.length = 0))
    await page.keyboard.down('w')
    await page.waitForFunction((x) => track.at(-1)?.x > x + 6.17, u, { timeout: 9500 })
    await page.keyboard.up('w')
    const data = await page.evaluate(() => track)
    assert(data.length > 6)
    assert(data.every((q) => q.damage === 0 && Math.abs(q.z - v) < 0.148))
    const under = data.filter((q) => Math.abs(q.x - u) < 2.22)
    assert(under.length >= 2)
    assert(under.every((q) => q.dry && q.viewY < 4.77))
    assert(!data[0].dry && !data.at(-1).dry)
  }
  await page.keyboard.press('t')
  const visit = async (u, v, a, tilt) => {
    const [x, z] = gardenPoint(u, v)
    await page.evaluate(
      ([x, z, a, tilt]) => {
        const { state } = playa
        state.visitGarden(['Pavilion Gardens', x, z, a])
        state.P.eye = true
        state.P.tilt = tilt
        document.querySelector('#announce').style.opacity = 0
        document.body.classList.add('cinematic')
      },
      [x, z, a, tilt],
    )
    await page.waitForTimeout(782)
  }
  await visit(-5.64, 58.162, -1.133, -0.051)
  const measure = () =>
    page.evaluate((name) => {
      const group = playa.scene.getObjectByName(name)
      const glass = playa.scene.getObjectByName('Lily pond')
      return {
        near: group.visible,
        local: group.children.every(
          (o) => o.geometry.userData.local && Number.isFinite(o.geometry.boundingSphere.radius),
        ),
        mirror: glass.material.uniforms.hasImage.value,
        shader: playa.renderer.info.programs.filter((p) => p.diagnostics?.runnable === false).length,
        owner: glass.material.userData.local,
        phone: group.children[0].geometry.index.count < 120000,
        skyline: group.parent.children[0].visible,
        eco: document.querySelector('select[aria-label="Rendering quality"]').value === 'eco',
      }
    }, palace)
  const result = await measure()
  console.log(mode, result)
  assert(result.near && result.local && result.owner && !result.skyline)
  assert.equal(result.shader, 0)
  assert.equal(result.phone, phone)
  assert.equal(result.mirror, +(mode !== 'safe' && !result.eco))
  await shot('pool')
  await visit(1, -47.3, 2.262, -0.218)
  await shot('forecourt')
  await visit(-13, 14.72, 1.154, -0.286)
  await shot('arcade')
  await page.evaluate((name) => {
    const model = playa.scene.getObjectByName(name)
    const pond = playa.scene.getObjectByName('Lily pond')
    window.disposed = 0
    const watch = (resource) => resource.addEventListener('dispose', () => disposed++)
    model.children.forEach((mesh) => watch(mesh.geometry))
    for (const mat of new Set(model.children.map((m) => m.material))) watch(mat)
    watch(model.children[1].material.map)
    watch(pond.material)
    watch(pond.geometry)
  }, palace)
  await visit(0, phone ? 232 : 361, -1.128, -0.07)
  await until(() => playa.scene.getObjectByName('Pavilion skyline')?.visible)
  assert.equal((await measure()).mirror, 0)
  await visit(0, 1361, -1.128, -0.091)
  await until(() => !playa.scene.getObjectByName('Landmark · pavilion'))
  assert.equal(await page.evaluate(() => disposed), 8)
  await visit(-5.64, 58.162, -1.133, -0.051)
  await until(() => playa.scene.getObjectByName('Royal Pavilion and India Gate')?.visible)
  const returned = await measure()
  assert.deepEqual(returned, result)
  console.log('Two covered drives, courtyard, lily pond, skyline, eviction and return passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
