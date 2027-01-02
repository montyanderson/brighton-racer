import { Grids } from './grids.mjs'
import {
  airBody,
  loadingBody,
  freight,
  seaplaneRide,
  networkBody,
  lastVehicle,
  lightFlag,
  lampStep,
  lampCodes,
  roadVehicle,
  hasBeacons,
  hasHood,
  hasWing,
  collection,
  recoveryTruck,
  loadSlots,
  hingeStop,
  loadPosition,
} from './vehicles.mjs'
import { DurableObject } from 'cloudflare:workers'

// All players on this version of the Brighton map share one freeplay room.
// Only the socket attachment survives hibernation. No player histories.
export default {
  fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== '/live') return env.ASSETS.fetch(request)
    if (request.method !== 'GET' || request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')
      return new Response('WebSocket required', { status: 426 })
    if (request.headers.get('Origin') !== url.origin) return new Response(null, { status: 403 })
    return env.ROOMS.getByName('brighton-freeplay-1').fetch(request)
  },
}
function valid(p) {
  if (
    !Array.isArray(p) ||
    p.length < 7 ||
    (p.length > 9 && p.length !== 11 && p.length !== 12 && p.length !== 14) ||
    !p.every(Number.isFinite)
  )
    return false
  if (p.length >= 8 && (!Number.isSafeInteger(p[7]) || p[7] < -1)) return false
  // A road vehicle may report the relative rotation of one trick.
  // Its world trajectory and ordinary pitch/bank still use the same fields.
  if (
    p.length === 11 &&
    (p[6] < -1 ||
      p[6] === 41 ||
      p[6] === 42 ||
      Math.abs(p[9]) > 3.15 ||
      Math.abs(p[10]) > 3.15 ||
      (p[9] && p[10]))
  )
    return false
  // Fork height, back tilt and one of the three shared load meshes.
  if (p.length === 12) {
    const fork =
      p[6] === collection.pelican.slot
        ? collection.pelican
        : p[6] === collection.longshore.slot
          ? collection.longshore
          : null
    if (
      !fork ||
      p[9] < 0 ||
      p[9] > fork.forks ||
      p[10] < 0 ||
      p[10] > 0.13 ||
      !Number.isInteger(p[11]) ||
      p[11] < 0 ||
      p[11] >= freight.length
    )
      return false
  }
  // Optional finish, type-specific flag and nine road lighting bits. See src/finish.js.
  if (
    p.length === 14 &&
    (p[6] !== recoveryTruck ||
      !loadSlots.includes(p[9]) ||
      Math.abs(p[10]) > hingeStop ||
      Math.abs(p[11]) > 6 ||
      Math.abs(p[12]) > 0.83 ||
      Math.abs(p[13]) > 0.5)
  )
    return false
  if (
    p.length >= 9 &&
    // Earlier clients hide unknown ride variants.
    !(p.length === 9 && p[6] === -3 && Number.isInteger(p[8]) && p[8] >= 1 && p[8] <= seaplaneRide) &&
    (!Number.isSafeInteger(p[8]) ||
      p[8] < 0 ||
      p[8] % lampStep >= lightFlag * (hasWing(p[6]) ? 3 : hasBeacons(p[6]) || hasHood(p[6]) ? 2 : 1) ||
      p[8] >= lampCodes * lampStep ||
      (p[8] >= lampStep && !roadVehicle(p[6])) ||
      p[6] < -1)
  )
    return false
  const [x, y, z, a, pitch, bank, model] = p
  return (
    x >= -7750 &&
    x <= 8850 &&
    z >= -6920 &&
    z <= 3720 &&
    y >= -100 &&
    y <= 550 &&
    Math.abs(a) <= 3.15 &&
    Math.abs(pitch) <= 2 &&
    Math.abs(bank) <= (model === -3 && p[8] === seaplaneRide ? 3.15 : 2) &&
    Number.isInteger(model) &&
    model >= -3 &&
    model <= lastVehicle
  )
}

// Sweep the moving footprint along the segment between accepted samples. Use
// both bodies' axes so side swipes and narrow misses work on angled streets.
function body(pos, tip) {
  const [x, , z, angle, , , kind] = pos
  const s = Math.sin(angle),
    c = Math.cos(angle)
  const hull = networkBody(kind)
  const loaded = pos.length === 11 ? loadingBody(hull, pos[8], pos[10]) : hull
  const spec = tip ? loaded.tip : loaded
  const {
    w: width,
    l: length,
    h: height,
    mass,
    base = 0,
  } = pos.length === 10 ? airBody(spec, pos[8], pos[9]) : spec
  const ox = (spec.offset || 0) * s,
    oz = -(spec.offset || 0) * c
  return {
    x: x + ox,
    z: z + oz,
    ox,
    oz,
    mass,
    arm: hull.l,
    length,
    base,
    height,
    axes: [
      [c, s],
      [s, -c],
    ],
    extent(nx, nz) {
      return width * Math.abs(nx * c + nz * s) + length * Math.abs(nx * s - nz * c)
    },
  }
}
function contact(prev, a, b, now) {
  let first = sweep(prev, a, b, now)
  // Only a linked inertial mass and the projected face change. Always
  // send the correction to the truck centre, including for tip strikes.
  const front = a.pos.length === 11 && prev.length === 11
  const other = b.pos.length === 11
  if (!front && !other) return first
  function consider(tipA, tipB) {
    const hit = sweep(prev, a, b, now, tipA, tipB)
    if (hit && (!first || hit.t < first.t)) first = hit
  }
  if (front) consider(true, false)
  if (other) consider(false, true)
  if (front && other) consider(true, true)
  return first
}
function sweep(prev, a, b, now, tipA = false, tipB = false) {
  const A = body(a.pos, tipA),
    B = body(b.pos, tipB)
  const dx = a.pos[0] - prev[0],
    dz = a.pos[2] - prev[2]
  let enter = -Infinity,
    leave = 1,
    nx,
    nz,
    depth = Infinity,
    overlap
  for (const [x, z] of [...A.axes, ...B.axes]) {
    const r = A.extent(x, z) + B.extent(x, z)
    const gap = (prev[0] + A.ox - B.x) * x + (prev[2] + A.oz - B.z) * z
    const step = dx * x + dz * z
    if (r - Math.abs(gap) < depth) {
      depth = r - Math.abs(gap)
      const sign = Math.sign(gap) || 1
      overlap = [sign * x, sign * z]
    }
    if (Math.abs(step) < 1e-7) {
      if (Math.abs(gap) > r) return
      continue
    }
    const t = -gap / step,
      span = r / Math.abs(step)
    if (t - span > enter) {
      enter = t - span
      nx = -Math.sign(step) * x
      nz = -Math.sign(step) * z
    }
    leave = Math.min(leave, t + span)
    if (enter > leave) return
  }
  if (leave < 0 || depth > 0.85) return
  if (enter < 0) [nx, nz] = overlap
  const t = Math.max(0, enter)
  const y = prev[1] + (a.pos[1] - prev[1]) * t
  if (y + A.base + A.height < b.pos[1] + B.base || b.pos[1] + B.base + B.height < y + A.base) return
  const closing = (now - b.updated < 240 ? b.vx * nx + b.vz * nz : 0) - a.vx * nx - a.vz * nz
  if (closing < 0.55) return
  const rubber =
    (a.pos[6] === collection.dodger.slot || b.pos[6] === collection.dodger.slot) &&
    a.pos[6] !== -2 &&
    b.pos[6] !== -2
  const push = (Math.min(76, closing) * (rubber && closing > 1 ? 1.82 : 1.38)) / (1 / A.mass + 1 / B.mass)
  const gap = 0.045 + Math.max(0, depth) / 2
  A.x = prev[0] + dx * t + A.ox
  A.z = prev[2] + dz * t + A.oz
  // Offset from each centre to the middle of the contact patch, for yaw.
  const offset = (B.x - A.x) * nz - (B.z - A.z) * nx
  const w = A.extent(nz, -nx),
    v = B.extent(nz, -nx)
  const arm = (Math.max(-w, offset - v) + Math.min(w, offset + v)) / 2
  function event(p, shape, sign, lever) {
    const kick = Math.min(p.pos[6] === -2 ? 16 : 58, push / shape.mass)
    const torque = lever + sign * (shape.ox * nz - shape.oz * nx)
    const spin = Math.max(
      -3.6,
      Math.min(3.6, (kick * torque * 0.26) / (shape.ox || shape.oz ? shape.arm : shape.length)),
    )
    return [
      p.epoch,
      p.pos[6],
      shape.x - shape.ox + sign * nx * gap,
      shape.z - shape.oz + sign * nz * gap,
      sign * nx,
      sign * nz,
      kick,
      Math.min(42, closing),
      spin,
    ]
  }
  return { t, first: event(a, A, 1, arm), second: event(b, B, -1, offset - arm) }
}
// Load geometry is implicit. Only a known short-wheelbase car and a
// bounded hitch angle, elevation, pitch and bank can extend a truck.
function attached(pos) {
  const [x, y, z, a, rake, , , , slot, hinge, lift, pitch, bank] = pos
  const at = loadPosition(x, z, a, rake, slot, hinge, pitch)
  return [at.x, y + lift, at.z, a + hinge, pitch, bank, slot]
}
function rigContact(prev, a, b, now) {
  let best = contact(prev, a, b, now)
  // Never sweep between an empty cradle and a newly attached body.
  const carries = a.pos.length === 13 && prev[8] === a.pos[8]
  if (!carries && b.pos.length !== 13) return best
  const from = carries ? attached(prev) : null
  const A = carries ? { ...a, pos: attached(a.pos) } : null
  const B = b.pos.length === 13 ? { ...b, pos: attached(b.pos) } : null
  function transfer(hit, x, z) {
    const m = networkBody(hit[1]).mass
    const share = m / (m + networkBody(recoveryTruck).mass)
    hit[1] = recoveryTruck
    const lever = (hit[2] - x) * hit[5] - (hit[3] - z) * hit[4]
    hit[2] = x
    hit[3] = z
    hit[6] *= share
    hit[8] = Math.max(-3.6, Math.min(3.6, hit[8] * share + lever * hit[6] * 0.064))
  }
  function tryPair(first, second) {
    const step = first === A ? from : prev
    const hit = contact(step, first, second, now)
    if (!hit || (best && hit.t >= best.t)) return
    if (first === A) {
      // Convert the correction to the same point in the truck's sweep.
      const at = (i) => prev[i] + hit.t * (a.pos[i] - prev[i])
      const carAt = (i) => from[i] + hit.t * (A.pos[i] - from[i])
      transfer(hit.first, at(0) + (hit.first[2] - carAt(0)), at(2) + (hit.first[3] - carAt(2)))
    }
    if (second === B)
      transfer(hit.second, b.pos[0] + (hit.second[2] - B.pos[0]), b.pos[2] + (hit.second[3] - B.pos[2]))
    best = hit
  }
  if (A) tryPair(A, b)
  if (B) tryPair(a, B)
  if (A && B) tryPair(A, B)
  return best
}
export class Freeplay extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env)
    this.players = new Map()
    this.contacts = new Map()
    for (const ws of ctx.getWebSockets()) {
      const info = ws.deserializeAttachment()
      if (info) this.players.set(ws, info)
    }
    this.grids = new Grids(this.players, (ws, msg) => this.send(ws, msg))
  }
  send(ws, msg) {
    try {
      ws.send(msg)
    } catch {
      this.remove(ws)
    }
  }
  remove(ws) {
    const info = this.players.get(ws)
    if (!info) return
    this.players.delete(ws)
    this.grids.leave(ws, info, Date.now())
    const event = JSON.stringify(['left', info.id])
    for (const peer of this.players.keys()) this.send(peer, event)
  }
  prune(now) {
    for (const [key, until] of this.contacts) if (until <= now) this.contacts.delete(key)
    for (const [peer, p] of this.players)
      if (now - p.last > 45000) {
        this.remove(peer)
        try {
          peer.close(4001, 'Idle')
        } catch {}
      }
  }
  fetch() {
    const now = Date.now()
    this.prune(now)
    if (this.players.size >= 128) return new Response('Room full', { status: 503 })
    const [client, ws] = Object.values(new WebSocketPair())
    const id = crypto.randomUUID().slice(0, 8)
    const info = { id, last: now, updated: 0, pos: null }
    const snapshot = Array.from(this.players.values(), (p) =>
      p.lights ? [p.id, p.pos, p.lights] : [p.id, p.pos],
    )
    this.ctx.acceptWebSocket(ws)
    ws.serializeAttachment(info)
    const join = JSON.stringify(['join', id])
    for (const peer of this.players.keys()) this.send(peer, join)
    this.players.set(ws, info)
    this.send(ws, JSON.stringify(['hello', id, snapshot]))
    return new Response(null, { status: 101, webSocket: client })
  }
  collide(ws, info, prev, distance, now) {
    const pos = info.pos
    let nearest
    for (const [peer, p] of this.players) {
      if (peer === ws || !p.pos || !(p.epoch >= 0) || p.pos[6] === -3 || now - p.updated >= 14000) continue
      const range = distance + 10 + (pos.length === 13 ? 7 : 0) + (p.pos.length === 13 ? 7 : 0)
      if (Math.abs(pos[0] - p.pos[0]) > range || Math.abs(pos[2] - p.pos[2]) > range) continue
      // Give each race its own start boxes and collisions. Ordinary
      // drivers can watch without being knocked off the street.
      if ((p.grid || info.grid) && (p.grid !== info.grid || !info.grid.go || now < info.grid.go)) continue
      if (info.grid?.rows.some((r) => (r.id === p.id || r.id === info.id) && r.finish)) continue
      const key = info.id < p.id ? info.id + p.id : p.id + info.id
      if (this.contacts.get(key) > now) continue
      const hit = rigContact(prev, info, p, now)
      if (hit && (!nearest || hit.t < nearest.t)) nearest = { ...hit, peer, id: p.id, key }
    }
    if (!nearest) return
    const { first, second, peer, id, key } = nearest
    this.contacts.set(key, now + 260)
    this.send(ws, JSON.stringify(['hit', id, first]))
    this.send(peer, JSON.stringify(['hit', info.id, second]))
    // Show the impact point to spectators instead of a frame beyond the
    // bumper. The two players send fresh positions after applying the kick.
    pos[0] = first[2]
    pos[2] = first[3]
  }
  // A horn tap only carries the sender's room ID. Use the last accepted
  // position for range and the listener's local model for the sound.
  horn(ws, info, now) {
    if (
      !info.pos ||
      info.pos[6] < -1 ||
      info.epoch < 0 ||
      now - info.last > 15000 ||
      now - (info.lastHorn || 0) < 1100
    )
      return
    info.lastHorn = now
    const [x, y, z] = info.pos
    const sound = JSON.stringify(['horn', info.id])
    for (const [peer, p] of this.players) {
      if (peer === ws || !p.pos || p.epoch < 0) continue
      if ((x - p.pos[0]) ** 2 + (y - p.pos[1]) ** 2 + (z - p.pos[2]) ** 2 < 68 ** 2) this.send(peer, sound)
    }
  }
  webSocketMessage(ws, message) {
    const info = this.players.get(ws)
    if (!info) return
    const now = Date.now()
    if (typeof message !== 'string' || message.length > 140) return this.reject(ws)
    let pos
    try {
      pos = JSON.parse(message)
    } catch {}
    if (Array.isArray(pos) && pos.length === 1 && pos[0] === 'horn') return this.horn(ws, info, now)
    if (Array.isArray(pos) && pos[0] === 'race' && pos.length <= 3)
      return this.grids.command(ws, info, pos, now)
    if (now - info.updated < 70) return
    if (!valid(pos)) return this.reject(ws)
    // Seven-field clients can still spectate. Negative epochs indicate menu
    // or transition states. Never sweep across a respawn or a vehicle swap.
    const epoch = pos.length >= 8 ? pos.splice(7, 1)[0] : -1
    // Split off the lighting and damage bits before forwarding. Old clients still
    // see the exact same finish, roof and siren values in the position array.
    info.lights = Math.floor((pos[7] || 0) / lampStep)
    if (info.lights) pos[7] %= lampStep
    const last = info.last,
      prev = info.pos
    const dt = Math.min(0.16, (now - last) / 1000)
    const moving = epoch >= 0 && prev && epoch === info.epoch && pos[6] !== -3 && prev[6] === pos[6]
    const dx = moving ? pos[0] - prev[0] : 0,
      dz = moving ? pos[2] - prev[2] : 0
    const distance = Math.hypot(dx, dz)
    const sweep = distance > 0.025 && distance <= dt * (pos[6] === -2 ? 21 : 95)
    info.vx = sweep ? dx / dt : 0
    info.vz = sweep ? dz / dt : 0
    info.epoch = epoch
    info.last = info.updated = now
    info.pos = pos
    if (sweep) this.collide(ws, info, prev, distance, now)
    if (this.grids.grids.size) {
      this.grids.expire(now)
      this.grids.move(ws, info, now)
    }
    ws.serializeAttachment(info)
    const broadcast = JSON.stringify(
      info.lights ? ['move', info.id, pos, info.lights] : ['move', info.id, pos],
    )
    if (now - last > 3000 || !this.nextPrune || now > this.nextPrune) {
      this.nextPrune = now + 15000
      this.prune(now)
    }
    // An acknowledgement also detects half-open connections when playing solo.
    this.send(ws, '[]')
    for (const [peer, p] of this.players) {
      if (peer === ws) continue
      if (this.players.size > 16 && p.pos && Math.hypot(pos[0] - p.pos[0], pos[2] - p.pos[2]) > 420) {
        if (now - (info.far || 0) < 900) continue
      }
      this.send(peer, broadcast)
    }
    if (now - (info.far || 0) >= 900) info.far = now
  }
  reject(ws) {
    this.remove(ws)
    ws.close(1008, 'Invalid movement')
  }
  webSocketClose(ws, code, reason) {
    this.remove(ws)
    try {
      ws.close(1000)
    } catch {}
  }
  webSocketError(ws) {
    this.remove(ws)
    try {
      ws.close(1011)
    } catch {}
  }
}
