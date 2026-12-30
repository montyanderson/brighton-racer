import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
const [url = 'http://127.0.0.1:4179/', id = 'sightseeing'] = process.argv.slice(2)
assert.equal(new URL(url).hostname, '127.0.0.1')
await mkdir('checks/gameplay', { recursive: true })
const errors = []
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const p = await b.newPage({ viewport: { width: 1220, height: 722 } })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url + '?start=' + encodeURIComponent(id))
  await p.waitForFunction(() => window.playa?.state.work && document.querySelector('#startup').hidden, null, {
    timeout: 49000,
  })
  await p.waitForTimeout(605)
  // Replay the complete navigation line under engine power. Keep pedestrians,
  // kerbs, grade changes and police. Clear ambient vehicles to isolate the
  // path itself from congestion, which is tested in traffic.mjs.
  const count = await p.evaluate(() => {
    const { state } = playa
    state.traffic.length = 0
    state.epoch++
    return state.work.route.legs.length
  })
  for (let i = 0; i < count; i++) {
    const progress = await p.evaluate((i) => {
      const { state, frame } = playa,
        { P, keys, work } = state
      if (!work || work.index !== i) throw Error('wrong leg ' + i)
      const stop = work.route.legs[i],
        path = stop.path
      let contacts = [],
        passed = 0,
        des = 1,
        k = 0,
        ix = 0,
        hold = 0,
        last = 0,
        furthest = 0
      const sub = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
      const ds = (a, b) => Math.hypot(b.x - a.x, b.z - a.z)
      const heading = (a, b) => Math.atan2(b.x - a.x, a.z - b.z)
      const span = path.map((v, i) => (i ? ds(v, path[i - 1]) : 0))
      const at = path.map((v, i) => span.slice(0, i + 1).reduce((a, b) => a + b, 0))
      function target(s) {
        let l = ix
        while (l < path.length - 2 && at[l + 1] < s) l++
        const a = path[l],
          b = path[l + 1],
          u = Math.min(1, (s - at[l]) / span[l + 1])
        return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u }
      }
      // Project onto the next few segments to avoid skipping a hairpin.
      function project() {
        let best = Infinity,
          bx = ix
        for (let j = Math.max(0, ix - 1); j < Math.min(ix + 9, path.length - 1); j++) {
          const a = path[j],
            b = path[j + 1],
            x = b.x - a.x,
            z = b.z - a.z
          const t = Math.max(0, Math.min(1, ((P.x - a.x) * x + (P.z - a.z) * z) / (x * x + z * z)))
          const d = (P.x - a.x - t * x) ** 2 + (P.z - a.z - t * z) ** 2
          if (d < best) {
            best = d
            bx = j
            passed = at[j] + t * span[j + 1]
          }
        }
        furthest = Math.max(furthest, Math.sqrt(best))
        ix = bx
      }
      for (; k < stop.metres * 15 + 900 && state.work && i === work.index; k++) {
        project()
        // Slow before tight corners and brake through the approach to each stop.
        const distance = ds(P, stop)
        const a = target(passed + 3.37 + P.speed * 0.346)
        const turn = sub(heading(P, a), P.angle + P.yaw * 0.167)
        const now = target(passed),
          b = target(passed + 10),
          c = target(passed + 22)
        const p = heading(now, a)
        const bend = Math.max(
          Math.abs(turn),
          ds(a, b) > 1.1 ? Math.abs(sub(heading(a, b), p)) * 0.94 : 0,
          ds(b, c) > 1 ? Math.abs(sub(heading(b, c), p)) * 0.46 : 0,
        )
        const stopping = Math.min(2.45, work.route.radius * 0.4)
        des = Math.min(14 / (1 + bend * 1.94), Math.sqrt(Math.max(0, distance - stopping * 0.7) * 11))
        keys.brake = distance < stopping
        keys.w = distance >= stopping && P.speed < des
        keys.s = distance >= stopping && P.speed > des + 0.72
        keys.d = turn > 0.018 && distance > stopping
        keys.a = turn < -0.018 && distance > stopping
        if (work.spray) {
          // Sweep all three fires using the same directional inputs
          // as the player. No position writes or synthetic scoring.
          const spot = work.field.spots.find((s) => s.heat > 0)
          const dx = spot ? spot.u - work.spray.u : 0,
            dy = spot ? spot.v - work.spray.v : 0
          keys.a = dx < -0.18
          keys.d = dx > 0.18
          keys.w = dy > 0.18
          keys.s = dy < -0.18
          keys.brake = !!spot && Math.hypot(dx, dy) < 0.48
          hold = k
        }
        const heat = P.heat
        frame(0.025)
        if (heat < P.heat)
          contacts.push([
            +P.x.toFixed(2),
            +P.z.toFixed(2),
            +P.angle.toFixed(2),
            +P.speed.toFixed(1),
            +P.yaw.toFixed(2),
            +passed.toFixed(2),
            playa.people.filter((p) => p.fall?.t < 0.05).map((p) => [p.x, p.z]),
          ])
        if (passed > last + 0.25) {
          hold = k
          last = passed
        }
        if (k - hold > 207) break
      }
      keys.s = keys.d = keys.a = keys.w = false
      keys.brake = true
      return {
        n: stop.title,
        contacts,
        pass: work.index > i,
        ix,
        elapsed: k * 0.025,
        metres: Math.round(passed),
        deviation: +furthest.toFixed(2),
        heat: P.heat,
        damage: Math.round(P.damage),
        x: +P.x.toFixed(1),
        z: +P.z.toFixed(1),
        y: +P.y.toFixed(1),
        angle: +P.angle.toFixed(2),
        speed: +P.speed.toFixed(1),
        next: path[ix + 1],
        total: state.lastShift?.total,
      }
    }, i)
    console.log(i + 1, JSON.stringify(progress))
    await p.waitForTimeout(370)
    await p.screenshot({ path: 'checks/gameplay/drive-' + id + '-' + (i + 1) + '.jpg', quality: 92 })
    assert.deepEqual(errors, [])
    assert.ok(progress.pass, progress.n)
    assert.equal(progress.damage, 0, progress.n)
    assert.deepEqual(progress.contacts, [], progress.n)
    if (i === count - 1) assert.ok(progress.total > 0)
  }
} finally {
  await b.close()
}
