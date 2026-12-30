// Use Vite's local test hooks for stable street-level and driving comparisons.
import { chromium, webkit, devices } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { stops } from '../src/coast.js'

const [url = 'http://127.0.0.1:5173/', version = 'after', profile = 'desktop', ...only] =
  process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const dir = 'checks/city/' + version
await mkdir(dir, { recursive: true })
const views = [
  ['james', 'St James’s Street', 0],
  ['souvlaki', 'St James’s Street · shops', 21.06, 589.42, 3.2905, 7, -5],
  ['steine', 'Old Steine', 1],
  ['north', 'North Street', 2],
  ['dove', 'The Black Dove', 358.79, 667.3, 3.4091, 9, 6],
  ['kemp', 'Kemp Town', 911.27, 800.82, 0.3906, 7, -5.5],
  ['freshfield', 'Freshfield Road', 'freshfield'],
  ['sussex', 'Sussex Square', 'sussex'],
  ['pier', 'Palace Pier', 'pier'],
  ['beach', 'Brighton Beach', 'beach'],
  ['marina', 'Brighton Marina', 'marina'],
  ['western', 'Western Road', -1048.75, 193.32, -2.8198, 8, -6],
  ['brunswick', 'Brunswick Square', 'brunswick'],
  ['hove', 'Hove · Church Road', -2914.6, -243.75, -2.8683, 8, -5],
  ['george', 'Hove · George Street', -2642.19, -464.64, 1.8797, 6, -4],
  ['boundary', 'Portslade · Boundary Road', -5065.05, -703.06, 1.7935, 8, -5],
  ['lagoon', 'Hove Lagoon', 'lagoon'],
  ['hangleton', 'Hangleton', 'hangleton'],
  ['park', 'Preston Park', 'preston-park'],
  ['church-road', 'New Church Road', -3064, -298, -1.29, 12, 0],
  ['grand', 'Grand Avenue', -2378, 145, 0.197, 13, 0],
  ['drive', 'The Drive', -2281, -373, 3.26, 16, 0],
  ['blakers', 'Blakers Park', -177.4, -1865.3, 2.4, 13, 0],
  ['hove-park', 'Hove Park', -2545, -1835, 1.2, 13, 0],
  ['queens', 'Queen’s Park', 716.2, 163.2, 1.94, 15, 0],
  ['stanmer', 'Stanmer Park', 2704, -4480.42, 1.18, 19, 0],
  ['elm', 'Preston Park elms', -809, -1566, 1.9, 14, 0],
  ['level', 'The Level', 154, -471.7, 1.3, 18, 0],
  ['patcham', 'Patcham', 'patcham'],
  ['falmer', 'Falmer', 'falmer'],
  ['station', 'Brighton Station', 'station'],
  ['a23', 'London Road', 3],
  ['gardner', 'Gardner Street', 'gardner'],
  ['kensington', 'Kensington Gardens', -235.79, 24.51, 4.9547, 4.4, -4],
  ['east', 'East Street', -254.84, 674.2, 1.4157, 5.6, -4],
  ['saltdean', 'Saltdean', 'saltdean'],
]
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
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }
      : { viewport: { width: 1280, height: 720 } },
  )
  const errors = []
  p.on('pageerror', (e) => {
    if (!errors.length) console.log(e.stack.slice(0, 450))
    errors.push(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      if (!errors.length) console.log(m.text().slice(-820))
      errors.push(m.text().slice(0, 130))
    }
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await p.goto(url + '?start=james' + (profile === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 60000,
  })
  await p.addStyleTag({ content: '#hud,#touch,#announce,#help{visibility:hidden!important}' })
  const samples = {}
  for (const [id, title, x, z, a, d, u] of views) {
    if (only.length && !only.includes(id)) continue
    if (
      mobile &&
      !only.length &&
      !['james', 'kemp', 'pier', 'western', 'hove', 'park', 'a23', 'kensington'].includes(id)
    )
      continue
    const destination = typeof x === 'string' ? stops.find((s) => s[0] === x) : null
    await p.evaluate(
      ([x, z, a, d, u, destination]) => {
        const { state, scene } = window.playa
        const camera = scene.children.find((o) => o.isPerspectiveCamera)
        if (destination) state.coast(destination)
        else if (z == null) state.travel(x)
        else {
          const X = x + Math.cos(a) * u - Math.sin(a) * d,
            Z = z + Math.sin(a) * u + Math.cos(a) * d
          state.visitGarden(['Gardner Street', X, Z, a - Math.atan2(u, d)])
          state.P.eye = true
          state.P.tilt = -0.16
        }
        Object.defineProperty(camera, 'fov', {
          configurable: true,
          get: () => (state.P.walk ? (state.P.eye ? 74 : 64) : 55),
          set: () => {},
        })
        camera.updateProjectionMatrix()
      },
      [x, z, a, d, u, destination],
    )
    await p.waitForTimeout(id === 'james' ? 1550 : 850)
    const stats = await p.evaluate(async () => {
      const { renderer, state } = window.playa,
        { info } = renderer
      const ts = []
      let last = -1
      while (ts.length < 21) {
        const t = await new Promise(requestAnimationFrame)
        if (info.render.frame !== last) {
          ts.push(t)
          last = info.render.frame
        }
        if (t - ts[0] > 7000) throw Error('Rendering stalled')
      }
      const times = ts
        .slice(1)
        .map((x, i) => x - ts[i])
        .sort((a, b) => a - b)
      return {
        fps: +(20000 / (ts.at(-1) - ts[0])).toFixed(1),
        p90: Math.round(times[17]),
        calls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        x: +state.focus.x.toFixed(2),
        z: +state.focus.z.toFixed(2),
        lost: renderer.getContext().isContextLost(),
      }
    })
    assert.equal(stats.lost, false)
    assert.ok(stats.triangles > 1000)
    assert.equal(errors.length, 0, errors[0])
    samples[id] = { title, ...stats }
    console.log(profile, id, stats.fps, stats.calls, stats.triangles, stats.geometries, stats.textures)
    await p.screenshot({ path: dir + '/' + profile + '-' + id + '.jpg', quality: 93 })
    await writeFile(dir + '/' + profile + '.json', JSON.stringify(samples, null, 2))
  }
} finally {
  await browser.close()
}
