import { chromium, webkit, devices } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { muteTestPage } from './quiet.mjs'
const [base = 'http://127.0.0.1:4179/', folder = 'current', mode = 'desktop', ...which] =
  process.argv.slice(2)
assert.equal(new URL(base).hostname, '127.0.0.1')
const targets = [
  ['presuming', -58.72, -532.26, -40.32, -531.7, -0.221],
  ['coffee', -38.95, -528.87, -35.18, -533.77, 0.036],
  ['grand', -875, 578, -830, 540, -0.31],
  ['metropole', -951, 552, -941, 518, -0.32],
  ['centre', -727, 610, -778, 566, -0.23],
  ['pavilion', -99, 456, -148, 426, -0.18],
  ['dome', -208, 252.8, -194, 267, -0.36],
  ['peters', 35.91, -164, 38, -212, -0.34],
  ['peters-door', 37, -192, 38, -210, -0.32],
  ['peters-side', 63, -229, 36, -237, -0.2],
  ['peters-hall', 2, -243, 24, -242, -0.284],
  ['amex', 3597.56, -3841.75, 3652, -3935, -0.27],
  ['pitch', 3652, -3935, 3680, -3989, -0.12],
  ['viaduct', -397, -984, -438, -1028, -0.23],
  ['saltdean-lido', 6570, 2789, 6579, 2740, -0.093],
  ['regency', -1093, 471, -1161, 411, -0.238],
  ['brunswick', -1693, 236, -1675, 168, -0.139],
  ['arches', 623, 919, 568, 891, -0.09],
  ['parade', 871, 995, 930, 994, -0.09],
  ['north', -506, 304, -573, 275, -0.063],
  ['pier', -103.6, 1177, -115, 1241, -0.094],
  ['hove', -2914.6, -243.75, -2943, -146, -0.078],
  ['huts', -3295, 143, -3226, 136, -0.12],
  ['marina', 2420, 1588, 2393, 1658, 0.052],
  ['cliffs', 4316, 2124.4, 4410, 2148, -0.132],
  ['chalk', 6012, 2735.83, 6080, 2729, -0.204],
  ['skate', 142, -523, 161, -516, 0.041],
  ['bowl', 161, -529, 162, -517, 0.223],
  ['lagoon', -4267, -30, -4233, -38, 0.104],
  ['level', 150, -467, 159, -550, -0.037],
]
const phone = mode !== 'desktop'
const dir = 'checks/landmarks/' + folder
await mkdir(dir, { recursive: true })
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--mute-audio', '--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const page = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1366, height: 768 } },
  )
  await page.addInitScript(muteTestPage)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 220))
  })
  await page.goto(base + '?start=james' + (mode === 'safe' ? '&safe=1' : ''))
  await page.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 60000,
  })
  for (const t of targets) {
    if (which.length && !which.includes(t[0])) continue
    const r = await page.evaluate(async ([name, x, z, X, Z, tilt]) => {
      const { state, renderer } = playa
      const a = Math.atan2(X - x, z - Z)
      state.visitGarden([name, x, z, a])
      state.P.eye = true
      state.P.tilt = tilt
      document.querySelector('#announce').style.opacity = 0
      document.body.classList.add('cinematic')
      for (let i = 0; i < 32; i++) await new Promise(requestAnimationFrame)
      const frames = []
      let last = performance.now()
      for (let i = 0; i < 12; i++) {
        await new Promise(requestAnimationFrame)
        const now = performance.now()
        frames.push(now - last)
        last = now
      }
      if (name.startsWith('peters')) {
        const group = playa.scene.getObjectByName('Landmark · peters')
        const art = group?.getObjectByName('St Peter’s · Valley Gardens')
        if (!art?.visible || group.children[0].visible) throw Error('Unexpected church detail level')
        const stone = art.getObjectByName('Portland stone and sandstone')
        const glass = art.getObjectByName('Leaded lights and joinery')
        if (!stone?.geometry.userData.local || !glass?.material.userData.local)
          throw Error('Missing local disposal flags')
        if (
          !art.children.every((n) => Number.isFinite((n.boundingSphere || n.geometry.boundingSphere)?.radius))
        )
          throw Error('Non-finite landmark bounds')
        let triangles = 0
        art.traverse((o) => {
          if (o.geometry)
            triangles +=
              ((o.geometry.index?.count || o.geometry.getAttribute('position').count) / 3) * (o.count ?? 1)
        })
        if (triangles > 125000 || art.children.length > 16)
          throw Error('Church budget exceeded: ' + triangles + ' faces in ' + art.children.length + ' draws')
      }
      const { triangles, calls } = renderer.info.render
      return {
        triangles,
        calls,
        ms: Math.round(frames.sort((a, b) => a - b)[6]),
        lost: renderer.getContext().isContextLost(),
        cars: state.traffic.filter((t) => t.g.visible).length,
      }
    }, t)
    await page.screenshot({ path: dir + '/' + mode + '-' + t[0] + '.jpg', quality: 91 })
    console.log(t[0], r)
    assert.equal(r.lost, false)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
