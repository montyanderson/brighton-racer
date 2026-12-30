import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit, devices } from 'playwright'
const [url = 'http://127.0.0.1:4179/', mode = 'desktop'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
const phone = mode !== 'desktop'
const browser = phone
  ? await webkit.launch()
  : await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH,
      args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
    })
try {
  const p = await browser.newPage(
    phone
      ? { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 }
      : { viewport: { width: 1390, height: 769 } },
  )
  const errors = []
  await mkdir('checks/gameplay', { recursive: true })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || m.text().includes('NaN')) errors.push(m.text().slice(0, 190))
  })
  await p.goto(url + '?start=marina' + (mode === 'safe' ? '&safe=1' : ''))
  await p.waitForFunction(() => window.playa && document.querySelector('#startup').hidden, null, {
    timeout: 50000,
  })
  const cluster = await p.evaluate(() => {
    const { bridges, tunnels } = playa.crossings
    const sites = []
    for (const p of bridges.concat(tunnels)) {
      const { x, z } = p.centre ?? p.nodes[0]
      let site = sites.find(([a, b]) => Math.hypot(x - a, z - b) < 215)
      if (!site) sites.push((site = [x, z, []]))
      site[2].push(p.id)
    }
    return sites
  })
  const checked = new Set()
  let metres = 0
  for (const [x, z, ids] of cluster) {
    await p.evaluate(([x, z]) => playa.state.coast(['trial', 'Clearance', x, z, 0]), [x, z])
    await p.waitForTimeout(190)
    const res = await p.evaluate((ids) => {
      const { bridges, tunnels, ceiling, terrain, drivingSurface } = playa.crossings
      const { localWalls } = playa
      const r = []
      for (const p of bridges.concat(tunnels)) {
        if (!ids.includes(p.id)) continue
        let hits = 0,
          off = 0,
          seam = 0,
          bad = [],
          ex = [],
          clearance = Infinity,
          dist = 0
        for (let reverse = 0; reverse < 2; reverse++) {
          let last = (reverse ? p.nodes.at(-1) : p.nodes[0])[p.cover ? 'base' : 'y']
          for (const segment of reverse ? [...p.segments].reverse() : p.segments) {
            const { a, b, length } = segment
            const surface = p.cover ? 'base' : 'y'
            const n = Math.ceil(length / 0.46)
            for (let j = 0; j < n; j++) {
              const u = reverse ? 1 - j / n : j / n,
                x = a.x + u * (b.x - a.x),
                z = a.z + u * (b.z - a.z),
                y = a[surface] + u * (b[surface] - a[surface])
              dist += length / n
              const h = drivingSurface(x, z, 0, false, false, last)
              const floor = terrain(x, z)
              if (p.cover) clearance = Math.min(clearance, (ceiling(x, z, h) ?? -100) - h)
              if (Math.abs(y - h) > 0.37) {
                off++
                if (ex.length < 2) ex.push([x, z, y, h, last].map((v) => v.toFixed(1)))
              }
              seam = Math.max(seam, Math.abs(last - h))
              last = h
              for (const w of localWalls({ x, z })) {
                if (
                  w.cameraOnly ||
                  h > w.capY ||
                  h < w.min + (w.fixed ? 0 : floor) - 0.05 ||
                  h > w.h + (w.fixed ? 0 : floor)
                )
                  continue
                const d = Math.min(w.length, Math.max(0, (x - w.x) * w.c + (z - w.z) * w.s))
                if (Math.hypot(x - w.x - d * w.c, z - w.z - d * w.s) > 1.15) continue
                hits++
                const id = [Math.round(w.x), Math.round(w.z), w.fixed ? 'R' : 'b', Math.round(w.h)].join()
                if (!bad.includes(id) && bad.length < 4) bad.push(id)
              }
            }
          }
        }
        r.push({ id: p.id, name: p.name || 'tunnel', dist, hits, off, seam, clearance, bad, ex })
      }
      return r
    }, ids)
    for (const row of res) {
      const msg = JSON.stringify(row)
      assert.ok(!checked.has(row.id), msg)
      assert.equal(row.hits, 0, msg)
      assert.equal(row.off, 0, msg)
      assert.ok(row.seam < 0.36, msg)
      assert.ok(row.clearance > 4.17, msg)
      checked.add(row.id)
      metres += row.dist
    }
  }
  assert.ok(checked.size >= 36 && metres > 14500, 'Incomplete survey')
  assert.deepEqual(errors, [])
  console.log(mode, checked.size, 'spans and covered roads checked both ways over', Math.round(metres), 'm')
} finally {
  await browser.close()
}
