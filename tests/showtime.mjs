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
await mkdir('checks/showtime', { recursive: true })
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
    page.screenshot({ path: 'checks/showtime/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const name = 'Brighton Dome, Corn Exchange & Museum'
  await open('showtime&car=duke&rain=1&light=night')
  await until(
    () =>
      playa.scene.getObjectByName('Inside the Dome · Bath stone')?.visible &&
      playa.state.railHelp?.includes('stage lights'),
  )
  await page.evaluate(async () => {
    const { onChurch, churchPoint, theatre } = await import('/src/dome/plan.js')
    const { grade } = await import('/src/surface.js')
    const { P } = playa.state
    window.drive = (u, v, q = 0) => {
      const [x, z] = churchPoint(u, v),
        a = theatre.a + q
      Object.assign(P, {
        x,
        z,
        y: grade(x, z),
        angle: a,
        cam: a,
        look: 0,
        tilt: 0,
        mode: 1,
        speed: 0,
        vx: 0,
        vz: 0,
      })
    }
    window.track = []
    function read() {
      const [x, z] = onChurch(P.x, P.z)
      if (!P.walk)
        track.push({
          x,
          z,
          y: P.y,
          s: P.speed,
          damage: P.damage,
          dry: document.querySelector('.rain').hidden,
          cam: playa.camera.position.y,
        })
      requestAnimationFrame(read)
    }
    read()
  })
  await page.waitForTimeout(535)
  const measure = () =>
    page.evaluate((name) => {
      const near = playa.scene.getObjectByName(name)
      const batches = near.children.filter((o) => o.name !== 'Fly bar shafts')
      const sha = playa.renderer.info.programs.filter((q) => q.diagnostics?.runnable === false)
      const track = window.track
      return {
        title: near.name,
        haze: !!near.getObjectByName('Fly bar shafts'),
        tri: batches.reduce((n, q) => n + q.geometry.index.count / 3, 0),
        errors: sha.length,
        batches: batches.length,
        weather: track.at(-1)?.dry,
        active: near.visible,
        quality: batches.find((o) => o.material.map?.name?.startsWith('Church Street')).material.map.image
          .width,
      }
    }, name)
  const result = await measure()
  console.log(mode, result)
  assert.equal(result.haze, mode !== 'safe')
  assert.equal(result.errors, 0)
  assert.equal(result.batches, 7)
  assert.equal(result.quality, phone ? 784 : 1792)
  assert(result.active && result.weather)
  assert(result.tri < (phone ? 50000 : 150000))
  const cue = async () => {
    if (phone) await page.locator('i[data-key="KeyE"]').tap()
    else await page.keyboard.press('e')
  }
  await shot('start')
  for (const [k, title] of ['Follow spot', 'Amber & blue', 'Curtain call', 'House lights'].entries()) {
    await cue()
    await page.waitForFunction(
      (text) => document.querySelector('#announce').textContent.toLowerCase().includes(text.toLowerCase()),
      title,
      { timeout: 2800 },
    )
    await page.waitForTimeout(165)
    await page.evaluate(() => (document.querySelector('#announce').style.opacity = 0))
    await shot('lights-' + k)
  }
  await page.keyboard.press('f')
  await until(() => playa.state.P.walk)
  await cue()
  await until(() => document.querySelector('#announce').textContent.toLowerCase().includes('follow spot'))
  await page.keyboard.press('f')
  await until(() => !playa.state.P.walk)
  // Authoritative wall tests include the sloping threshold, lowest arch,
  // winding entrance to the stalls and camera clearance in both directions.
  for (const [u, v, yaw, dir, stop, id] of [
    [10.64, 6.21, 0, -1, -20, 'foyer'],
    [-6.595, -21, 0, -1, -50, 'stalls'],
    [-6.595, -44, Math.PI, 1, -22, 'circle'],
    [10.64, -22, Math.PI, 1, 2.03, 'street'],
  ]) {
    await page.evaluate(([u, v, yaw]) => drive(u, v, yaw), [u, v, yaw])
    await page.waitForTimeout(216)
    await page.evaluate(() => (track.length = 0))
    await page.keyboard.down('w')
    try {
      await page.waitForFunction(([stop, dir]) => track.at(-1)?.z * dir > stop * dir, [stop, dir], {
        timeout: 7700,
      })
    } finally {
      await page.keyboard.up('w')
      const rows = await page.evaluate(() => track)
      console.log(id, rows.length, rows.at(-1))
    }
    const rows = await page.evaluate(() => track)
    assert(rows.length > 6)
    assert(
      rows.every((q) => q.damage < 0.01 && Math.abs(q.x - u) < 0.269),
      id,
    )
    const arch = rows.filter((q) => q.z > -13 && q.z < -0.612)
    if (id === 'foyer' || id === 'street') {
      assert(arch.length >= 2 && arch.every((q) => q.cam < 8.01 && q.dry))
      assert(rows.some((q) => !q.dry))
    }
  }
  await page.evaluate((name) => {
    const group = playa.scene.getObjectByName(name)
    window.disposed = 0
    for (const mesh of group.children) mesh.geometry.addEventListener('dispose', () => disposed++)
    const map = group.children.find((q) => q.material.map?.name?.startsWith('Church Street')).material.map
    map.addEventListener('dispose', () => disposed++)
  }, name)
  await page.evaluate(() => playa.state.visitGarden(['Pier', -148, 1362, 0]))
  await until(() => !playa.scene.getObjectByName('Dome skyline'))
  assert.equal(await page.evaluate(() => disposed), 8 + Number(mode !== 'safe'))
  await page.evaluate(async () => {
    const { churchPoint, theatre } = await import('/src/dome/plan.js')
    window.look = (u, v, tx, tz, tilt) => {
      const a = theatre.a + Math.atan2(tx - u, v - tz)
      const { state } = playa
      state.visitGarden(['Church Street', ...churchPoint(u, v), a])
      state.P.eye = true
      state.P.tilt = tilt
      document.querySelector('#announce').style.opacity = 0
      document.body.classList.add('cinematic')
    }
    look(23, 10, 10.64, 0, -0.205)
  })
  await until(() => playa.scene.getObjectByName('Inside the Dome · Bath stone')?.visible)
  await shot('return')
  assert.equal(await page.evaluate(() => lostContext), false)
  assert.deepEqual(errors, [])
  console.log('Showtime, four lighting cues, both directions, controls on foot, rain and re-entry passed')
} finally {
  await browser.close()
}
