import sharp from 'sharp'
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
await mkdir('checks/photos', { recursive: true })
const errors = []
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1376, height: 810 } },
  )
  page.on('pageerror', (e) => errors.push(e.stack || e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  await page.addInitScript(muteTestPage)
  await page.addInitScript(() => {
    window.lostContext = false
    document.addEventListener('webglcontextlost', () => (window.lostContext = true), true)
  })
  const shot = (name) =>
    page.screenshot({ path: 'checks/photos/' + mode + '-' + name + '.jpg', quality: 91, type: 'jpeg' })
  const until = (fn) => page.waitForFunction(fn, null, { timeout: 42000 })
  const open = async (query) => {
    await page.goto(base + '?start=' + query + (mode === 'safe' ? '&safe=1' : ''), {
      waitUntil: 'domcontentloaded',
    })
    await until(() => window.playa && document.getElementById('startup').hidden)
    assert(await page.evaluate(() => window.testAudioMuted))
  }

  const click = (selector) => page.locator(selector).click({ timeout: 6800 })
  const press = (key) => page.keyboard.press(key)
  const aim = () => page.locator('#finderMessage').getAttribute('data-aim')
  const settings = async (key, value) => {
    await click('#lensSettings button:text-is("' + key + '")')
    await page.locator('#photoValue').evaluate((input, n) => {
      input.value = n
      input.dispatchEvent(new Event('input'))
      input.dispatchEvent(new Event('change'))
    }, value)
    await page.waitForTimeout(131)
  }
  const waitCamera = async () => {
    await page.waitForSelector('#finder[open]')
    await page.waitForTimeout(530)
  }
  const stats = () =>
    page.evaluate(() => {
      const { state: s, camera: c, renderer: r } = playa
      return {
        car: s.P.spec.name,
        tick: s.time,
        location: [s.P.x, s.P.y, s.P.z],
        velocity: [s.P.vx, s.P.vy, s.P.vz],
        air: s.P.air,
        paused: s.paused,
        mode: s.P.mode,
        fov: c.fov,
        near: c.near,
        eye: c.position.toArray(),
        ratio: c.aspect,
        textures: r.info.memory.textures,
        programs: r.info.programs.length,
        wet: r.domElement.classList.contains('wet'),
        width: r.domElement.width,
        height: r.domElement.height,
        renderer: r.toneMappingExposure,
      }
    })
  const download = async (id) => {
    const request = page.waitForEvent('download', { timeout: 7000 })
    await click('#printTray a')
    const file = await request
    assert.match(file.suggestedFilename(), /^brighton-racer-.*\.jpg$/)
    const path = 'checks/photos/' + mode + '-' + id + '.jpg'
    await file.saveAs(path)
    const shot = sharp(path)
    const { width, height, format } = await shot.metadata()
    assert.equal(format, 'jpeg')
    const result = await shot.stats()
    assert(result.channels[1].stdev > 10, 'Empty photo')
    return { width, height }
  }
  const fits = async (items) => {
    const failures = await page.evaluate((items) => {
      const seen = [],
        bad = []
      for (const el of document.querySelectorAll(items)) {
        if (!el.getClientRects().length) continue
        const r = el.getBoundingClientRect()
        if (r.left < -0.7 || r.top < -0.7 || r.right > innerWidth + 0.7 || r.bottom > innerHeight + 0.7)
          bad.push(el.outerHTML.slice(0, 100))
        if (
          seen.some(
            (c) =>
              r.top < c.bottom - 0.7 &&
              r.bottom > c.top + 0.7 &&
              r.left < c.right - 0.7 &&
              r.right > c.left + 0.7,
          )
        )
          bad.push(el.outerHTML.slice(0, 100))
        seen.push(r)
      }
      return bad
    }, items)
    assert.deepEqual(failures, [])
  }
  const take = async () => {
    await click('#shutter')
    await page.waitForSelector('#printTray img[src]', { timeout: 7500 })
    await page.locator('#printTray img').evaluate((img) => img.decode())
  }
  const back = () => click('#printTray button')
  await open('jump-vault&light=day')
  await page.keyboard.down('w')
  await until(() => playa.state.P.air > 0.321)
  await press('p')
  await page.keyboard.up('w')
  await waitCamera()
  const flying = await stats()
  assert(flying.paused && flying.air > 0.3)
  await page.mouse.move(phone ? 41 : 143, 290)
  await page.mouse.down()
  await page.mouse.move(phone ? 208 : 743, 342, { steps: 10 })
  await page.mouse.up()
  if (!phone) {
    await settings('Aperture', 7)
    await settings('Film', 1)
  } else {
    assert.equal(await page.getByRole('button', { name: 'Aperture' }).count(), 0)
  }
  await press('n')
  await page.waitForTimeout(525)
  const freeze = await stats()
  assert.deepEqual(flying.location, freeze.location)
  assert.deepEqual(flying.velocity, freeze.velocity)
  assert.deepEqual(flying.tick, freeze.tick)
  assert.notDeepEqual(flying.eye, freeze.eye)
  await fits('#finder button,#photoValue')
  await shot('station-menu')
  await take()
  assert.deepEqual(await download('station'), { width: flying.width, height: flying.height })
  await back()
  await press('p')
  await until(() => !playa.state.paused && !playa.state.P.air)
  assert.equal((await stats()).near, 0.07)
  console.log('Froze mid-air, orbited, exported and landed over Brighton Station')

  await open('last-legs&light=night&rain=1')
  await press('c')
  await press('c')
  await page.waitForTimeout(630)
  let baseline
  for (let pass = 0; pass < 6; pass++) {
    await click('#openPhoto')
    await waitCamera()
    const seat = await stats()
    assert(seat.paused && seat.mode === 2 && seat.wet)
    await settings('Light', 6)
    if (!phone) await settings('Focus', 43)
    if (pass === 0) {
      await press('h')
      assert.equal(await page.locator('.cameraTools').isVisible(), false)
      await page.mouse.click(134, 226)
      assert.equal(await page.locator('.cameraTools').isVisible(), true)
      await shot('screen')
      await take()
      const { width, height } = await download('windscreen')
      assert(width === seat.width && height === seat.height)
      await back()
    }
    if (pass === 1) {
      await press('t')
      await page.waitForTimeout(570)
      assert.equal((await stats()).wet, false)
    }
    await press('Escape')
    await page.waitForTimeout(282)
    const again = await stats()
    assert(!again.paused && again.mode === seat.mode && again.wet)
    assert.equal(again.renderer, seat.renderer)
    if (pass === 2) baseline = again
    if (pass > 2) {
      assert.ok(again.programs <= baseline.programs + 1, 'Leaked a photo shader')
      assert.ok(again.textures <= baseline.textures + 3, 'Leaked a photo target')
    }
  }
  console.log('Repeated cockpit entry, wet weather, JPEG and release of photo resources passed')

  await open('pavilion&light=day')
  await page.waitForTimeout(1340)
  const capture = async () => {
    await press('p')
    await waitCamera()
    assert.equal(await aim(), 'ready')
    await take()
    await back()
  }
  await capture()
  await click('#shotBook')
  assert.equal(await page.locator('.proofs img').count(), 1)
  await click('[data-place=windmill]')
  await click('#photoRoute')
  assert(await page.evaluate(() => !playa.state.paused && playa.state.wp.photo === 'windmill'))
  await page.reload({ waitUntil: 'domcontentloaded' })
  await until(() => window.playa && document.getElementById('startup').hidden)
  await page.waitForTimeout(1120)
  await press('p')
  await waitCamera()
  assert.match(await page.locator('#shotBook').textContent(), /1 \/ 12/)
  await page.mouse.move(65, 352)
  await page.mouse.down()
  await page.mouse.move(phone ? 372 : 1348, 345, { steps: 15 })
  await page.mouse.up()
  await page.waitForTimeout(270)
  assert.notEqual(await aim(), 'ready')
  await press('r')
  await page.waitForTimeout(273)
  assert.equal(await aim(), 'ready')
  await press('Escape')
  const ids = await page.evaluate(async () => {
    const { photoSpots } = await import('/src/photoTrail.js')
    return photoSpots((await import('/src/coast.js')).stops).map((s) => s.id)
  })
  for (const id of ids) {
    if (id === 'pavilion') continue
    await page.evaluate(async (key) => {
      const stops = (await import('/src/coast.js')).stops
      playa.state.coast(stops.find((s) => s[0] === key))
    }, id)
    await page.waitForTimeout(1320)
    await capture()
    if (id !== 'lido') await press('Escape')
  }
  await click('#shotBook')
  assert.equal(await page.locator('.proofs img').count(), 12)
  await shot('trail')
  await click('#printRoll')
  await page.waitForSelector('#printTray img[src]')
  const sheet = await download('album')
  assert.equal(sheet.width < sheet.height, phone)
  await back()
  const widths = phone
    ? [
        [320, 568],
        [390, 844],
        [844, 390],
      ]
    : [
        [1366, 768],
        [1024, 620],
        [768, 826],
        [606, 583],
      ]
  for (const [width, height] of widths) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(320)
    await fits('#finder .cameraTools button,#photoValue')
    await shot('lens-' + width)
    await click('#shotBook')
    await fits('#photoAlbum .filmTop button,#photoAlbum .filmBase button')
    await shot('roll-' + width)
    await press('Escape')
  }
  await press('p')
  assert.equal((await stats()).paused, false)
  console.log('Waypoint, persistent album, composition, 12 frames, contact sheet and layouts passed')
  assert.equal(await page.evaluate(() => window.lostContext), false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
