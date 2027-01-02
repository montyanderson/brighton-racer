import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
import sharp from 'sharp'
import { muteTestPage } from './quiet.mjs'

const [base = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
assert.ok(['desktop', 'safe', 'phone'].includes(mode))
const mobile = mode !== 'desktop'
const browser = mobile
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const folder = 'checks/shore/'
await mkdir(folder, { recursive: true })
try {
  for (const id of ['cliff-jump', 'west-pier', 'seaplane', 'jet-ski']) {
    const p = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
        : { viewport: { width: 1280, height: 720 } },
    )
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await p.addInitScript(muteTestPage)
    await p.addInitScript(() => {
      localStorage.setItem('brighton.quality', 'high')
      document.addEventListener('webglcontextlost', () => (window.lost = true), true)
    })
    await p.goto(base + '?start=' + id + '&light=day' + (mode === 'safe' ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 40000,
    })
    await p.addStyleTag({ content: 'body > :not(canvas):not(script){visibility:hidden!important}' })
    await p.waitForTimeout(1250)
    const result = await p.evaluate(() => {
      const { renderer, scene, camera } = playa
      const water = scene.children.find((o) => o.material?.uniforms?.shore)
      const u = water.material.uniforms
      const wreck = scene.getObjectByName('West Pier')
      return {
        audioMuted: window.testAudioMuted,
        lost: !!window.lost || renderer.getContext().isContextLost(),
        errors: renderer.info.programs.filter((v) => v.diagnostics?.runnable === false).length,
        reflected: u.reflectDocks.value,
        target: !!u.dockImage.value,
        shape: u.outline.value.x,
        shown: wreck.visible && wreck.position.distanceTo(camera.position) < camera.far,
        beams: wreck.children[0].count,
        piles: wreck.children[1].count,
        dome: u.openWater.value,
        water: water.visible,
      }
    })
    assert.ok(result.audioMuted)
    assert.ok(result.water)
    assert.equal(result.lost, false)
    assert.equal(result.errors, 0)
    if (mobile || id === 'cliff-jump') {
      assert.equal(result.reflected, 0)
      assert.equal(result.target, false)
    } else assert.equal(result.reflected, 2)
    if (id === 'west-pier') {
      assert.ok(result.shown)
      assert.equal(result.piles, 94)
      assert.ok(result.beams > 500)
    }
    if (id === 'jet-ski') assert.equal(result.shape, 1)
    if (id === 'seaplane') assert.equal(result.shape, 3)
    const image = await p.screenshot({ path: folder + mode + '-' + id + '.png' })
    if (id === 'cliff-jump') {
      // The sea should reach the horizon even with the short phone
      // far plane. A row of sky between two bands of blue is a hole.
      const {
        data,
        info: { width, height },
      } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true })
      for (let y = Math.floor(height * 0.391); y < height * 0.427; y++) {
        let sea = 0,
          n = 0
        for (let x = Math.floor(width * 0.13); x < width * 0.87; x++) {
          const i = (x + y * width) * 3
          if (data[i + 2] - data[i] > 32) sea++
          n++
        }
        assert.ok(sea / n > 0.94, 'sea coverage ' + (sea / n).toFixed(2) + ' at row ' + y)
      }
    }
    if (id === 'jet-ski') {
      const impact = await p.evaluate(async () => {
        const { westHead, westPoint } = await import('/src/westPierPlan.js')
        const { frame, state } = playa
        const { P } = state
        // Ride between the rows of piles, then turn squarely into one.
        const c = Math.cos(westHead.angle),
          s = Math.sin(westHead.angle)
        function run(u, v, angle) {
          const [x, z] = westPoint(u, v)
          Object.assign(P, {
            x,
            z,
            angle,
            vx: 18 * Math.sin(angle),
            vz: -18 * Math.cos(angle),
            yaw: 0,
            steer: 0,
            speed: 18,
          })
          for (let i = 0; i < 83; i++) frame(1 / 120)
          return { x: P.x - x, z: P.z - z, speed: P.speed, shake: P.shake, afloat: P.afloat }
        }
        const clear = run(0, -69, Math.PI + westHead.angle)
        const hit = run(0, -55, Math.PI / 2 + westHead.angle)
        return {
          run: clear.z * c - clear.x * s,
          advance: hit.x * c + hit.z * s,
          stop: hit.speed,
          sea: clear.afloat && hit.afloat,
        }
      })
      assert.ok(
        impact.run > 8 && impact.advance > 2 && impact.advance < 6.6 && impact.stop < 5 && impact.sea,
        JSON.stringify(impact),
      )
    }
    assert.deepEqual(errors, [])
    console.log(mode, id, 'OK')
    await p.close()
  }
} finally {
  await browser.close()
}
