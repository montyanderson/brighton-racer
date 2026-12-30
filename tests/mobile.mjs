import { muteTestPage } from './quiet.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
await mkdir('checks/mobile', { recursive: true })
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_PATH || 'playwright')
const [base, tag, engine = 'chromium'] = process.argv.slice(2)
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch({
        executablePath: process.env.CHROMIUM_PATH,
        args: ['--use-angle=metal', '--enable-unsafe-swiftshader', '--enable-precise-memory-info'],
      })
const p = await browser.newPage({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } })
await p.addInitScript(muteTestPage)
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e.stack?.slice(0, 300))
})
p.on('console', (m) => {
  if (m.type() === 'error') {
    errors.push(m.text().slice(0, 160))
    console.log(errors.at(-1))
  }
})
p.on('response', (r) => {
  if (
    tag !== 'before' &&
    /\/(sky.jpg|brighton.png|fronts.jpg|views-[^/]+.jpg|traders-[^/]+.jpg)$/.test(r.url()) &&
    Number(r.headers()['content-length']) > 1000000
  )
    errors.push('Desktop texture: ' + r.url())
  if (r.status() >= 400) errors.push(r.url())
})
await p.addInitScript((tag) => {
  if (tag.includes('retry') && !location.search.includes('safe'))
    sessionStorage.setItem('brighton.boot', JSON.stringify([Date.now(), 2]))
  if (tag.includes('recover')) sessionStorage.setItem('brighton.boot', JSON.stringify([Date.now(), 1]))
  const stats = (window.stats = { canvases: [], lost: 0, restored: 0 })
  const old = HTMLCanvasElement.prototype.getContext,
    seen = new WeakSet()
  HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
    const g = old.call(this, kind, ...args)
    if (g && !seen.has(this)) {
      seen.add(this)
      if (kind === '2d') {
        stats.canvases.push([this.width, this.height])
        if (location.search.includes('limited') && this.width * this.height > 4194304)
          throw Error('Canvas exceeds test budget')
      }
      if (kind === 'webgl2') {
        this.addEventListener('webglcontextlost', () => stats.lost++)
        this.addEventListener('webglcontextrestored', () => stats.restored++)
      }
    }
    return g
  }
}, tag)
let client
if (engine === 'chromium') client = await p.context().newCDPSession(p)
const tick = () =>
  p.evaluate(
    () =>
      new Promise((d) =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => d()))),
      ),
  )
async function measure(step) {
  const m = await p.evaluate(() => {
    let a = stats.canvases.slice().sort((a, b) => b[0] * b[1] - a[0] * a[1])
    const c = document.querySelector('body>canvas')
    return {
      count: a.length,
      largest: a.slice(0, 4),
      requestedMiB: Math.round(a.reduce((s, [w, h]) => s + w * h * 4, 0) / 1048576),
      screen: [c.width, c.height],
      lost: stats.lost,
      restored: stats.restored,
      location: document.querySelector('#location').textContent,
    }
  })
  if (client) {
    await client.send('HeapProfiler.collectGarbage')
    const mem = await client.send('Runtime.getHeapUsage')
    m.heapMiB = Math.round(mem.usedSize / 1048576)
    m.externalMiB = Math.round(mem.backingStorageSize / 1048576)
  }
  console.log(step, m)
  return m
}
const key = (k) => p.keyboard.press(k)
try {
  const start = Date.now()
  await p.goto(base + (tag === 'before' ? '' : '?limited=1' + (tag.includes('safe') ? '&safe=1' : '')), {
    waitUntil: 'domcontentloaded',
    timeout: 75000,
  })
  if (tag.includes('retry')) {
    await p.waitForSelector('#startup button')
    assert.equal(await p.locator('body>canvas').count(), 0)
    await p.locator('#startup button').tap()
    await p.waitForURL(/safe=1/)
  }
  await p.waitForSelector('#startup', { state: 'hidden', timeout: 45000 })
  await p.waitForSelector('#vehicle:not(:empty)', { state: 'attached', timeout: 35000 })
  await tick()
  console.log('First frames (ms)', Date.now() - start)
  const m = await measure('start')
  await p.screenshot({ path: 'checks/mobile/' + tag + '.jpg' })
  if (tag !== 'before') {
    const safe = /safe|retry|recover/.test(tag)
    assert(m.requestedMiB <= (safe ? 48 : 80))
    if (client) assert(m.heapMiB < 220 && m.externalMiB < 100)
    assert(m.largest[0][0] * m.largest[0][1] <= (safe ? 1024 : 1536) ** 2)
    assert(m.screen[0] * m.screen[1] <= (safe ? 300000 : 520000))
    await p.locator('i[data-key="KeyW"]').hover()
    await p.mouse.down()
    await p.waitForFunction(() => Number(document.getElementById('speed').textContent) > 4, null, {
      timeout: 8000,
    })
    await p.mouse.up()
    await p.locator('button[aria-label=Map]').tap()
    await p.waitForSelector('#directory button', { state: 'attached' })
    await p.screenshot({ path: 'checks/mobile/' + tag + '-map.jpg' })
    await key('m')
    await p.setViewportSize({ width: 844, height: 390 })
    await p.waitForFunction(() => {
      const c = document.querySelector('body>canvas')
      return c.width > c.height
    })
    await tick()
    await p.screenshot({ path: 'checks/mobile/' + tag + '-wide.jpg' })
    for (const keyName of ['6', 'e', 'Escape', '8', '1', '9', 'e', 'Escape', '0', '1']) {
      await key(keyName)
      await tick()
      if (keyName === 'e') assert(await p.locator('body.shopping').count())
      if (errors.length) throw Error(errors[0])
    }
    if (tag.includes('tour')) {
      for (let round = 0; round < 2; round++) {
        await key('m')
        await p.waitForSelector('#directory button')
        const n = await p.locator('#directory button').count()
        for (let i = 0; i < n; i++) {
          if (i > 0) await key('m')
          await p
            .locator('#directory button')
            .nth(i)
            .evaluate((b) => b.click())
          await p.waitForSelector('#pause', { state: 'hidden' })
          await tick()
          if (errors.length) throw Error(errors[0])
        }
        console.log('Visited', n)
        const end = await measure('loop ' + round)
        if (client) assert(end.heapMiB < m.heapMiB + 32)
      }
    }
    const travel = await measure('travel')
    assert.equal(travel.lost, 0)
    if (engine === 'chromium') {
      await p.evaluate(() => {
        const gl = document.querySelector('body>canvas').getContext('webgl2')
        const ext = gl.getExtension('WEBGL_lose_context')
        ext.loseContext()
        setTimeout(() => ext.restoreContext(), 600)
      })
      await p.waitForFunction(() => stats.restored > 0, null, { timeout: 9000 })
      await tick()
      await key('f')
      await tick()
      assert(await p.locator('#gauges').isHidden())
      await measure('restored')
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
