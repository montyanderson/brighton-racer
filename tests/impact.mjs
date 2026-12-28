import assert from 'node:assert/strict'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, kind = 'desktop', mode = 'ride'] = process.argv.slice(2)
const portrait = kind === 'portrait'
const phone = portrait || kind === 'phone'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
const errors = []
try {
  const p = await browser.newPage(
    phone
      ? {
          ...devices['iPhone 13'],
          viewport: portrait ? { width: 390, height: 844 } : { width: 844, height: 390 },
          deviceScaleFactor: 1,
        }
      : { viewport: { width: 1240, height: 710 } },
  )
  p.on('pageerror', (e) => {
    console.log(e.stack?.slice(0, 280))
    errors.push(e.message)
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const go = async (start) => {
    await p.goto(base + '?start=' + start)
    await p.waitForSelector('#startup', { state: 'hidden' })
  }
  const key = async (k) =>
    phone ? await p.locator('i[data-key=Key' + k + ']').tap() : await p.keyboard.press(k.toLowerCase())
  const shot = async (name, re) => {
    await p.waitForTimeout(680)
    const help = await p.locator('#help').textContent()
    console.log(name, help)
    await p.screenshot({ path: 'checks/' + kind + '-' + name + '.jpg' })
    if (re) assert.match(help, re)
    assert.deepEqual(errors, [])
  }
  p.setDefaultTimeout(30000)
  p.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 200))
  })
  p.on('requestfailed', (r) => console.log(r.url().slice(0, 90), r.failure()))
  p.on('response', (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url().slice(0, 110))
  })
  assert.match(base, /^http:\/\/127\.0\.0\.1:/)
  await go('')
  await p.waitForFunction(() => !!window.playa)
  const result = await p.evaluate(() => {
    const { state, car, frame } = window.playa
    const { P } = state
    const panels = car.body.children
      .filter((m) => m.isMesh && !car.bags.includes(m))
      .map((m) => m.geometry.attributes.position.array)
    const ref = panels.map((a) => a.slice())
    function maxDiff() {
      let max = 0
      for (let j = 0; j < ref.length; j++)
        for (let i = 0; i < ref[j].length; i++) max = Math.max(max, Math.abs(panels[j][i] - ref[j][i]))
      return max
    }
    P.cam = P.angle += Math.PI / 2
    P.vx = 28 * Math.sin(P.angle)
    P.vz = -28 * Math.cos(P.angle)
    for (let i = 0; i < 80 && !P.damage; i++) frame(0.01)
    const r = {
      damage: P.damage,
      front: car.wear.front,
      rear: car.wear.rear,
      bag: P.bag,
      speed: P.speed,
      delta: maxDiff(),
      vertices: ref.reduce((sum, a) => sum + a.length / 3, 0),
    }
    for (let i = 0; i < 8; i++) car.deform(0.6, -2.24, 30)
    r.fold = maxDiff()
    state.action('KeyR', true)
    state.action('KeyR', false)
    r.reset = maxDiff()
    r.post = P.damage
    return r
  })
  console.log(result)
  assert(result.damage > 20 && result.front > 0 && result.rear === 0)
  assert(result.bag > 0 && result.speed < 10 && result.delta > 0.12 && result.fold < 0.45)
  assert.equal(result.reset, 0)
  assert.equal(result.post, 0)
  await p.evaluate(() => {
    const { state, frame } = window.playa
    const { P } = state
    P.vx = 23 * Math.sin(P.angle)
    P.vz = -23 * Math.cos(P.angle)
    state.keys.brake = true
    for (let i = 0; i < 34; i++) frame(0.012)
    state.keys.brake = false
  })
  await shot('drift')
  await p.keyboard.press('r')
  await p.keyboard.down('q')
  await shot('front')
  await p.keyboard.up('q')
  for (const start of ['churchill', 'pier', 'station', 'gardner']) {
    await go(start)
    await shot('street-' + start)
  }
} finally {
  await browser.close()
}
