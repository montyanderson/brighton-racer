// One public world. Invitations are short-lived and attached to the live
// sockets only. A room waking from hibernation takes the newest snapshot
// among the drivers on each grid, including results of drivers who left.
import { roadVehicle } from './vehicles.mjs'
import { races, passedGate, startBox, seats } from './courses.mjs'

const away = 45000
const waiting = 600000
const member = (g, id) => g.rows.find((r) => r.id === id)
const racing = (r) => !r.retired && !r.finish
const ready = (g) => g.rows.length > 1 && g.rows.every((r) => r.ready)
const metres = (g, r) => {
  if (!racing(r)) return 0
  const [x, z] = races[g.course].points[r.index]
  return Math.round(Math.hypot(x - r.lastX, z - r.lastZ) * 10) / 10
}
function packet(g, now) {
  return JSON.stringify([
    'grid',
    now,
    {
      code: g.code,
      course: g.course,
      go: g.go,
      expires: g.expires,
      rows: g.rows.map((r) => ({
        id: r.id,
        slot: r.slot,
        car: r.car,
        ready: r.ready,
        index: r.index,
        gap: metres(g, r),
        finish: r.finish,
        retired: r.retired,
      })),
    },
  ])
}
function gridRow(id, slot, course) {
  const [lastX, lastZ] = startBox(races[course], slot)
  return { id, slot, lastX, lastZ, stamp: 0, index: 1, car: null, ready: false, retired: false, finish: 0 }
}

export class Grids {
  constructor(players, send) {
    this.players = players
    this.send = send
    this.grids = new Map()
    for (const { grid: g } of players.values()) {
      if (g && (!this.grids.has(g.code) || g.revision > this.grids.get(g.code).revision))
        this.grids.set(g.code, g)
    }
    for (const p of players.values()) {
      if (p.grid) p.grid = this.grids.get(p.grid.code)
    }
  }
  racers(g) {
    return [...this.players].filter(([, p]) => p.grid === g)
  }
  publish(g, now) {
    const msg = packet(g, now)
    for (const [ws, p] of this.racers(g)) {
      ws.serializeAttachment(p)
      this.send(ws, msg)
    }
    g.last = now
  }
  list(ws, now) {
    const open = []
    for (const g of this.grids.values()) {
      if (!g.go && now < g.expires && g.rows.length < seats(races[g.course]))
        open.push([g.code, g.course, g.rows.length])
    }
    this.send(ws, JSON.stringify(['list', now, open]))
  }

  leave(ws, p, now, why) {
    const g = p.grid
    if (!g) return
    delete p.grid
    if (why) {
      ws.serializeAttachment(p)
      this.send(ws, JSON.stringify(['out', now, why]))
    }
    const r = member(g, p.id)
    if (!g.go) g.rows.splice(g.rows.indexOf(r), 1)
    else if (!r.finish) r.retired = true
    if (!this.racers(g).length) {
      this.grids.delete(g.code)
      return
    }
    g.revision++
    this.publish(g, now)
  }
  expire(now) {
    if (now < this.nextExpiry) return
    this.nextExpiry = now + 1000
    for (const g of this.grids.values()) {
      if (now < g.expires) continue
      this.grids.delete(g.code)
      for (const [ws, p] of this.racers(g)) {
        delete p.grid
        ws.serializeAttachment(p)
        this.send(ws, JSON.stringify(['out', now, 'expired']))
      }
    }
  }
  command(ws, p, [, op, arg], now) {
    const fail = (why) => this.send(ws, JSON.stringify(['grid-error', now, why]))
    if (op === 'leave') return this.leave(ws, p, now, 'left')
    if (!p.actions || now - p.actions.since >= 4000) p.actions = { since: now, n: 0 }
    if (++p.actions.n > 18) return fail('slow')
    this.expire(now)
    if (op === 'sync' && Number.isSafeInteger(arg)) return this.send(ws, JSON.stringify(['sync', now, arg]))
    if (op === 'list') return this.list(ws, now)
    if (op === 'start') {
      const g = p.grid
      if (!g || g.rows[0]?.id !== p.id || g.go || !ready(g)) return fail('wait')
      g.go = now + 4200
      g.expires = g.go + Math.max(180000, races[g.course].length * 134)
      g.revision++
      return this.publish(g, now)
    }

    // Keep the finish table available to a slower player after the
    // winner asks for a rematch. Everyone who opts in gets the same grid.
    let previous
    if (op === 'again') {
      previous = p.grid
      if (!previous || !member(previous, p.id).finish) return fail('wait')
      const next = this.grids.get(previous.rematch)
      if (next && !next.go && next.rows.length < seats(races[next.course]) && now < next.expires) {
        op = 'join'
        arg = next.code
      } else {
        op = 'create'
        arg = previous.course
      }
    }
    if (p.grid && !previous) return fail('busy')
    if (op === 'create' && Number.isInteger(arg) && races[arg]) {
      const code = crypto.randomUUID().slice(0, 8)
      if (this.grids.has(code)) return fail('busy')
      const g = {
        code,
        course: arg,
        expires: now + waiting,
        go: 0,
        rows: [gridRow(p.id, 0, arg)],
        revision: 0,
      }
      if (previous) {
        previous.rematch = code
        this.leave(ws, p, now)
      }
      this.grids.set(code, g)
      p.grid = g
      return this.publish(g, now)
    }
    if (op === 'join' && typeof arg === 'string') {
      const g = this.grids.get(arg)
      if (!g || g.go || g.expires <= now) return fail('gone')
      if (g.rows.length >= seats(races[g.course])) return fail('full')
      if (previous) this.leave(ws, p, now)
      let slot = 0
      while (g.rows.some((r) => r.slot === slot)) slot++
      g.rows.push(gridRow(p.id, slot, g.course))
      p.grid = g
      g.revision++
      return this.publish(g, now)
    }
    fail('unknown')
  }

  // Positions come from the normal movement stream. A client can't directly
  // submit a place, clock or a checkpoint number.
  move(ws, p, now) {
    const g = p.grid
    if (!g) return
    const r = member(g, p.id)
    if (!racing(r)) return
    const [x, , z, , , , car] = p.pos
    const course = races[g.course]
    const valid = course.boat ? car === course.boat : roadVehicle(car)
    if (!g.go || now < g.go) {
      const [X, Z] = startBox(course, r.slot)
      const ok = valid && Math.hypot(x - X, z - Z) < 1.6
      if (!g.go && r.ready === ok && (!ok || car === r.car)) return
      if (g.go) {
        if (!ok || r.car !== car) return this.leave(ws, p, now, 'false-start')
        return
      }
      r.ready = ok
      r.car = ok ? car : null
      g.revision++
      return this.publish(g, now)
    }
    if (!valid || car !== r.car) return this.leave(ws, p, now, 'changed')
    const elapsed = now - (r.stamp || g.go)
    const d = Math.hypot(x - r.lastX, z - r.lastZ)
    if (elapsed > away || d > Math.min(elapsed, 1200) * 0.105 + 14) return this.leave(ws, p, now, 'reset')
    const fromX = r.lastX,
      fromZ = r.lastZ
    const advance = passedGate(r, { x, z }, course)
    r.stamp = now
    if (advance && r.index === course.points.length) {
      // Interpolate first contact with the last gate on the server.
      // Using packet arrival alone rounds close finishes to a full tick.
      const [X, Z] = course.points.at(-1)
      const dx = x - fromX,
        dz = z - fromZ
      const u = X - fromX,
        v = Z - fromZ
      const end = Math.min(1, Math.max(0, (u * dx + v * dz) / (d * d || 1)))
      const miss = Math.hypot(u - dx * end, v - dz * end)
      const mid = (u * dx + v * dz) / (d * d || 1)
      const across = Math.hypot(u - dx * mid, v - dz * mid)
      const first =
        miss > course.r
          ? 1
          : Math.max(0, Math.min(1, mid - Math.sqrt(Math.max(0, course.r ** 2 - across ** 2)) / (d || 1)))
      r.finish = Math.max(1, Math.round(now - g.go - (1 - first) * Math.min(250, elapsed)))
      g.expires = Math.min(g.expires, now + 60000)
    }
    g.revision++
    if (advance || now - g.last >= 333) this.publish(g, now)
  }
}
