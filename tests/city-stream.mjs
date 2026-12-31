// Exercise the whole cell lifetime, a wet reflection refresh, and entering
// a shop well beyond the original high-detail neighbourhood.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:5173/', ...profiles] = process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
for (const profile of profiles.length ? profiles : ['desktop', 'phone', 'safe']) {
  const mobile = profile !== 'desktop'
  const browser = mobile
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
      })
  try {
    const p = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }
        : { viewport: { width: 1280, height: 720 } },
    )
    await p.addInitScript(muteTestPage)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 320))
    })
    await p.goto(base + '?start=james' + (profile === 'safe' ? '&safe=1' : ''))
    await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
      timeout: 60000,
    })
    await p.keyboard.press('m')
    await p.locator('#modes').getByText('Places', { exact: true }).click()
    await p.locator('#findPlace').fill('Mamma Mi')
    const listing = p.locator('#directory button').filter({ hasText: 'George Street' }).first()
    assert.match(await listing.innerText(), /Walk in/i)
    await p.locator('#findPlace').blur()
    await p.keyboard.press('m')
    await p.waitForSelector('#pause', { state: 'hidden' })
    const visit = async (id) =>
      p.evaluate(async (id) => {
        const { scene, renderer, state, localWalls } = window.playa
        const { shops } = await import('/src/streets.js')
        const { stops } = await import('/src/coast.js')
        const { stores } = await import('/src/interiors.js')
        if (id === 'shop') {
          const [x, z, a] = shops.outer.find((s) => s[6] === 'George Street' && s[4] === 'Mamma Mi')
          state.visitGarden(['George Street', x - Math.sin(a) * 1.63, z + Math.cos(a) * 1.63, a])
          state.P.eye = true
        } else if (id === 'james') state.travel(0)
        else state.coast(stops.find((r) => r[0] === id))
        for (let i = 0; i < 21; i++) await new Promise(requestAnimationFrame)
        const cells = scene.children.filter((g) => g.name === 'Street detail')
        const ids = cells.map((g) => g.uuid)
        const previous = window.lastCells || []
        window.lastCells = ids
        const uniforms = scene.children.flatMap((g) => g.children).find((m) => m.material?.uniforms?.skyMap)
          .material.uniforms
        // A page lives exactly as long as its group. Observe actual dispose
        // events on the previous visit, including culled pages.
        const pages = new Set()
        scene.traverse((m) => {
          if (m.material?.userData?.signs) pages.add(m.material)
        })
        const stale = (window.oldSigns || []).filter(
          (m) => !pages.has(m) && (!m.released || !m.map.released || m.map.image.width > 1),
        ).length
        window.oldSigns = [...pages]
        for (const m of pages)
          for (const resource of [m, m.map]) {
            if (!resource.watched) {
              resource.watched = true
              resource.addEventListener('dispose', () => {
                resource.released = true
              })
            }
          }
        const images = [...pages].map((m) => m.map.image)
        const positions = new Set(shops.outer.map((s) => s.slice(0, 5).join()))
        return {
          stale,
          roofs: window.playa.roofscape.size,
          buckets: window.playa.roofscape.cells,
          pixels: images.reduce((n, c) => n + c.width * c.height, 0),
          longest: Math.max(...images.map((c) => Math.max(c.width, c.height))),
          count: ids.length,
          retained: ids.filter((id) => previous.includes(id)).length,
          walls: localWalls(state.focus).length,
          reflection: uniforms.ready.value,
          wet: uniforms.rain.value,
          lost: renderer.getContext().isContextLost(),
          door: state.door?.[4],
          entries: stores.filter((s) => positions.has(s.slice(0, 5).join())).length,
        }
      }, id)
    const first = await visit('james')
    console.log(profile, first)
    assert.ok(first.entries > 300)
    assert.equal(first.reflection, mobile ? 0 : 1)
    let max = 0
    await p.keyboard.press('t')
    for (const id of ['shop', 'patcham', 'marina', 'preston-park', 'portslade', 'shop', 'james']) {
      const sample = await visit(id)
      max = Math.max(max, sample.count)
      assert.ok(sample.roofs > 0 && sample.buckets > 0)
      assert.equal(sample.wet, 1)
      assert.equal(sample.lost, false)
      assert.equal(sample.stale, 0)
      assert.ok(sample.pixels > 0 && sample.pixels < (mobile ? 3 : 20) * 1024 * 1024)
      assert.ok(sample.longest <= (mobile ? 1024 : 2048))
      assert.equal(sample.retained, 0, id)
      assert.ok(sample.count > 0 && sample.count < 60, id + ' ' + sample.count)
      if (id === 'shop') {
        assert.equal(sample.door, 'Mamma Mi')
        await p.keyboard.press('e')
        await p.waitForFunction(() => window.playa.state.shop?.entrance[4] === 'Mamma Mi')
        await p.waitForTimeout(250)
        await p.keyboard.press('e')
        await p.waitForFunction(() => !window.playa.state.shop)
      }
      if (id === 'james') {
        assert.equal(sample.walls, first.walls)
        assert.equal(sample.roofs, first.roofs)
        assert.equal(sample.buckets, first.buckets)
        assert.equal(sample.count, first.count)
      }
      assert.deepEqual(errors, [])
    }
    console.log(profile, 'max detail groups', max, 'return and shop checks passed')
  } finally {
    await browser.close()
  }
}
