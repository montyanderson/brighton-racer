// In a dev build, walk the draw ranges and verify that returning reuses
// the same geometry, rebuilds the reflection and never adds duplicate walls.
import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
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
    const page = await browser.newPage(
      mobile
        ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
        : { viewport: { width: 1280, height: 720 } },
    )
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 150))
    })
    await page.goto(base + '?start=gardner' + (profile === 'safe' ? '&safe=1' : ''))
    await page.waitForFunction(() => window.playa?.scene.getObjectByName('Gardner Street · shop shells'))
    const sample = async (distance) =>
      page.evaluate(async (distance) => {
        const { scene, state, localWalls, renderer } = window.playa
        const { point, angle } = await import('/src/gardnerPlan.js')
        const [x, z] = point(0, 22 + distance)
        state.visitGarden(['Gardner Street', x, z, angle, -305.4, 208.1])
        state.P.eye = true
        for (let i = 0; i < 7; i++) await new Promise(requestAnimationFrame)
        const block = scene.getObjectByName('Gardner Street · shop shells')
        const props = scene.getObjectByName('Gardner Street · close detail')
        const pane = block.children.find((o) => o.material?.uniforms?.baked)
        const { street, damp, baked } = pane.material.uniforms
        return {
          shell: block.visible,
          props: props.visible,
          baked: baked.value,
          reflection: street.value?.uuid ?? null,
          wet: damp.value,
          id: block.uuid,
          wallCount: localWalls({ x: -296, z: 179 }).length,
          contextLost: renderer.getContext().isContextLost(),
        }
      }, distance)
    if (profile !== 'safe')
      await page.waitForFunction(() =>
        window.playa.scene
          .getObjectByName('Gardner Street · shop shells')
          .children.some((o) => o.material?.uniforms?.baked?.value),
      )
    const start = await sample(0)
    assert.equal(start.baked, profile === 'safe' ? 0 : 1)
    assert.ok(start.shell && start.props)
    const mid = await sample(mobile ? (profile === 'safe' ? 44 : 56) : 76)
    assert.ok(mid.shell && !mid.props)
    const far = await sample(168)
    assert.ok(!far.shell && !far.props)
    assert.equal(far.reflection, null)
    const back = await sample(0)
    assert.equal(start.id, back.id)
    assert.equal(start.wallCount, back.wallCount)
    assert.equal(start.baked, back.baked)
    if (profile !== 'safe') assert.notEqual(start.reflection, back.reflection)
    await page.keyboard.press('t')
    const wet = await sample(1)
    assert.equal(wet.wet, 1)
    assert.equal(wet.reflection, back.reflection)
    assert.ok(!wet.contextLost)
    await page.keyboard.press('t')
    assert.deepEqual(errors, [])
    console.log(profile, 'detail ranges, cache release, return, rain and stable collision count passed')
  } finally {
    await browser.close()
  }
}
