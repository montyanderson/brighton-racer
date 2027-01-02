import { storage } from '../centre/plan.js'
import { bay, exit } from '../freshfield/plan.js'

import { freight, forkReach as reach } from '../../worker/vehicles.mjs'
export { freight, reach }
export function dock(u, v, turn = 0, level = 0) {
  const [x, z] = storage.point(u, v)
  return { x, z, a: storage.a + (turn * Math.PI) / 2, level }
}
function shift(id, name, vehicle, info, list) {
  const tasks = list.map(([kind, pick, put, time]) => ({
    kind,
    pick: dock(...pick),
    put: dock(...put),
    time,
  }))
  const start = dock(bay, 10.37)
  // Extra lane points guide the player around the central island of lockers.
  const path = [
    start,
    tasks[0].pick,
    tasks[0].put,
    tasks[1].pick,
    dock(bay, -31),
    tasks[1].put,
    dock(exit, -31),
    tasks[2].pick,
    tasks[2].put,
  ]
  return {
    id,
    name,
    vehicle,
    info,
    freight: true,
    tasks,
    start: [start.x, start.z, start.a],
    points: path.map((p) => [p.x, p.z]),
  }
}
export const deliveries = [
  shift('forklift', 'Goods In', 'pelican', 'Freshfield · Move three pallets through the storage bays', [
    [1, [bay, 4.12], [bay, -12.51], 34],
    [2, [bay, -18.1], [10.48, -31, -1, 0.69], 56],
    [3, [exit, -18.73, 2], [exit, 4.72, 2], 51],
  ]),
  shift('high-stack', 'High Stack', 'longshore', 'Telescopic handler · Lift three loads onto raised stands', [
    [2, [bay, 4.18], [bay, -13.42, 0, 1.14], 34],
    [3, [bay, -19.3], [10.84, -32, -1, 1.82], 65],
    [1, [exit, -18.32, 2], [exit, 4.061, 2, 2.16], 58],
  ]),
]
// Top face of the forks, relative to the underside of a wooden pallet,
// and the distance from the heel to the centre of its deck.
export const gap = 0.038
export function point(p, d) {
  return { x: p.x + Math.sin(p.angle) * d, z: p.z - Math.cos(p.angle) * d }
}
export function dropPosition(p, spec) {
  return point(p, spec.halfLength + reach)
}
export function alignment(p, spec, spot, put = false) {
  const { x, z } = dropPosition(p, spec)
  const dx = spot.x - x,
    dz = spot.z - z,
    c = Math.cos(p.angle),
    s = Math.sin(p.angle)
  const side = c * dx + s * dz
  const ahead = s * dx - c * dz
  const turn = Math.asin(Math.sin(p.angle - spot.a))
  const distance = Math.hypot(dx, dz)
  const ready =
    Math.abs(side) < (put ? 0.745 : 0.453) &&
    Math.abs(ahead) < (put ? 0.747 : 0.501) &&
    Math.abs(turn) < (put ? 0.671 : 0.435)
  return { side, ahead, distance, turn, ready }
}
export function freshLoad(kind, pad, ground) {
  return {
    kind,
    x: pad.x,
    z: pad.z,
    a: pad.a,
    y: ground(pad.x, pad.z) + pad.level,
    level: pad.level,
    loose: false,
    vx: 0,
    vz: 0,
    vy: 0,
    spin: 0,
  }
}
export function startHoist() {
  return {
    height: 0,
    tilt: 0,
    velocity: 0,
    target: 0,
    load: null,
    carrying: false,
    placing: false,
    delivery: false,
    hold: 0,
    manual: false,
    stress: 0,
    slips: 0,
    lock: 0,
    alert: '',
    dwell: 0,
  }
}
function say(h, text) {
  h.alert = text
  h.dwell = 1.63
}
function target(h) {
  if (h.carrying) return h.destination
  if (!h.load || h.load.loose) return null
  return h.load
}
export function gauge(h, p, spec) {
  const spot = target(h)
  if (!spot) return null
  const aim = alignment(p, spec, spot, h.carrying)
  return { ...aim, ready: aim.ready && !p.air, level: spot.level, spot }
}
const clamp = (n, l, r) => Math.max(l, Math.min(n, r))
export function nearStand(aim) {
  return (
    aim &&
    aim.level > 0 &&
    aim.ahead < 3.46 &&
    aim.ahead > -0.75 &&
    Math.abs(aim.turn) < 0.671 &&
    Math.abs(aim.side) < 0.98
  )
}
export function command(h, aim) {
  if (h.delivery) return 'Accepted'
  if (h.placing) return 'Lowering'
  if (h.carrying) {
    if (nearStand(aim)) {
      if (h.target > aim.level && h.height < aim.level + gap - 0.025) return 'Raising'
      if (h.height < aim.level + gap - 0.025) return 'Raise'
      if (!aim.ready) return 'Line up'
    }
    return 'Set down'
  }
  if (aim && aim.distance < 3.35 && h.height < aim.level + 0.131) return 'Lift'
  return h.target > 0.071 ? 'Lower' : 'Raise'
}
export function operate(h, p, spec) {
  if (h.lock > 0 || h.delivery || p.walk || p.air) return
  h.manual = false
  const aim = gauge(h, p, spec)
  if (h.carrying) {
    if (h.placing) {
      h.placing = false
      h.target = Math.max(h.height, 0.572)
      return
    }
    if (p.speed > 1.53) return say(h, 'Brake before unloading')
    if (nearStand(aim) && h.height < aim.level + gap - 0.025) {
      h.target = aim.level + 0.221
      return say(h, 'Raising to the stand')
    }
    if (nearStand(aim) && !aim.ready) return say(h, alignHint(aim))
    // Lowering outside the target lets the driver set down, turn and
    // pick the pallet up from the other side.
    h.placing = true
    h.target = aim?.ready ? aim.level : 0
    return
  }
  if (!aim || aim.distance > 3.35) {
    h.target = h.target > 0.071 ? 0 : spec.forks
    return
  }
  if (h.height > aim.level + 0.132) {
    h.target = aim.level
    return say(h, 'Lowering into the pockets')
  }
  if (!aim.ready) return say(h, alignHint(aim))
  if (p.speed > 1.58) return say(h, 'Brake before lifting')
  h.carrying = true
  h.placing = false
  h.hold = 0
  h.alert = ''
  h.dwell = 0
  h.target = Math.max(h.height + 0.38, 0.497)
  h.lock = 0.274
  h.damage = p.damage || 0
}
function alignHint(a) {
  if (a.distance > 2.85) return a.ahead < 0 ? 'Reverse towards the marker' : 'Approach the marker'
  if (Math.abs(a.turn) > 0.435) return 'Square up to the pallet'
  if (Math.abs(a.side) > 0.453) return a.side < 0 ? 'Line up to the left' : 'Line up to the right'
  return a.ahead < 0 ? 'Back up slightly' : 'Ease forwards'
}

export function signal(h, p, spec) {
  const aim = gauge(h, p, spec)
  if (h.delivery) return 'Load accepted'
  if (h.load?.loose) return 'Load dropped · Wait for it to settle'
  if (h.placing) return 'Lowering'
  if (h.dwell > 0) return h.alert
  if (h.carrying) {
    if (!aim) return 'Carrying · Set down anywhere'
    if (nearStand(aim) && h.height < aim.level + gap - 0.025)
      return 'Raise forks · ' + aim.level.toFixed(2) + ' m stand'
    if (aim.ready) return 'Set down here'
    if (aim.distance < 2.85) return alignHint(aim)
    if (aim.level > h.target) return 'Carry to the ' + aim.level.toFixed(2) + ' m stand'
    return 'Carry to the blue mark'
  }
  if (!aim) return 'Raise or lower forks'
  if (aim.distance > 3.35) return 'Collect ' + freight[h.load.kind].name.toLowerCase()
  if (aim.ready) return h.height > aim.level + 0.132 ? 'Lower into the pockets' : 'Lift pallet'
  return alignHint(aim)
}
function release(h, p, spec, ground, fallen) {
  const { x, z } = dropPosition(p, spec)
  const aim = gauge(h, p, spec)
  const hit = !fallen && aim?.ready && Math.abs(h.height - (aim.level + gap)) < 0.106 && p.speed < 1.672
  const item = h.load
  h.carrying = false
  h.placing = false
  h.stress = 0
  h.lock = 0.277
  h.target = 0
  h.dwell = 0
  h.damage = p.damage || 0
  if (hit) {
    item.x = aim.spot.x
    item.z = aim.spot.z
    item.a = aim.spot.a
    item.level = aim.level
    item.y = ground(item.x, item.z) + aim.level
    h.delivery = true
    h.precision = 1 - clamp(aim.distance * 0.81 + Math.abs(aim.turn) * 0.34, 0, 1)
  } else {
    Object.assign(item, { x, z, a: p.angle, level: 0, y: Math.max(ground(x, z), p.y + h.height - gap) })
    if (fallen || item.y > ground(x, z) + 0.09) {
      h.slips++
      Object.assign(item, {
        loose: true,
        vx: p.vx * 0.721,
        vz: p.vz * 0.721,
        vy: Math.max(0.31, (p.vy ?? 0) * 0.38),
        spin: clamp(p.yaw || 0.68, -2.2, 2.2),
      })
      say(h, 'Load slipped')
    } else {
      item.y = ground(x, z)
      say(h, 'Pallet down')
    }
  }
}
function looseStep(q, dt, ground) {
  q.x += q.vx * dt
  q.z += q.vz * dt
  q.vy -= 9.81 * dt
  q.y += q.vy * dt
  q.a += q.spin * dt
  const y = ground(q.x, q.z)
  if (q.y > y) return
  q.y = y
  q.vy = Math.abs(q.vy) * 0.178
  const drag = Math.exp(-dt * 11.13)
  q.vx *= drag
  q.vz *= drag
  q.spin *= drag
  if (q.vy < 0.291 && Math.hypot(q.vx, q.vz) < 0.121) {
    q.vx = q.vz = q.vy = q.spin = 0
    q.loose = false
  }
}
export function moveHoist(h, p, spec, keys, dt, ground, limit = spec.forks) {
  h.lock = Math.max(0, h.lock - dt)
  h.dwell = Math.max(0, h.dwell - dt)
  const manual = Number(!!keys.liftUp) - Number(!!keys.liftDown)
  if (manual && !p.walk && !h.delivery) {
    if (manual > 0 && !h.carrying && h.height < 0.133 && p.speed <= 1.58 && gauge(h, p, spec)?.ready)
      operate(h, p, spec)
    h.manual = true
    h.placing = manual < 0 && h.carrying
    h.target = h.height + manual * 1.8 * dt
    h.dwell = 0
  } else if (h.manual) {
    h.manual = false
    h.placing = false
    h.target = h.height
  }
  if (h.carrying) {
    const aim = gauge(h, p, spec)
    if (aim?.ready && h.height > aim.level) h.target = Math.max(aim.level, h.target)
    else if (nearStand(aim) && aim.ahead < 1.26 && h.height > aim.level)
      h.target = Math.max(aim.level + 0.101, h.target)
  }
  const max = Math.min(spec.forks, Math.max(0, limit))
  h.target = clamp(h.target, 0, max)
  const change = h.target - h.height
  const rate = (spec.boom ? 1.873 : 1.415) * (h.carrying ? 0.805 : 1)
  h.velocity += (clamp(change / dt, -rate, rate) - h.velocity) * (1 - Math.exp(-dt * 23))
  if (Math.abs(change) <= Math.abs(h.velocity * dt) + 0.00047) {
    h.height = h.target
    h.velocity = 0
  } else h.height = clamp(h.height + h.velocity * dt, 0, max)
  h.height = Math.min(h.height, max)
  const tilt = h.carrying && !h.placing ? Math.min(0.126, h.height * 0.233) : 0
  h.tilt += (tilt - h.tilt) * (1 - Math.exp(-dt * 6))
  const item = h.load
  if (h.carrying) {
    const shock = (p.damage || 0) - h.damage
    h.damage = p.damage || 0
    // A high load is top-heavy. Brief kerb contact is harmless. Holding
    // a tight high-speed turn raises the risk, as does a hard collision.
    const force = Math.abs(p.yaw || 0) * (p.speed || 0)
    const lateral = force * (0.47 + h.height * 0.69)
    h.stress = clamp(h.stress + (lateral > 10 ? (lateral - 10) * 0.249 : -1.43) * dt, 0, 1)
    if (shock > 10 || h.stress >= 1) release(h, p, spec, ground, true)
    else if (h.placing && h.height <= (gauge(h, p, spec)?.ready ? h.destination.level : 0) + gap + 0.003)
      release(h, p, spec, ground, false)
  }
  if (item?.loose) looseStep(item, dt, ground)
  if (!p.walk && !p.air && item && !h.delivery) {
    if (!h.carrying && !item.loose && Math.abs(item.y - p.y) < 2) contact(h, p, spec, item, false)
    if (h.destination?.level > 0) contact(h, p, spec, h.destination, true)
  }
  p.payload = h.carrying ? freight[item.kind].mass : 0
  p.hoist = h.height
  p.cargoId = h.carrying ? item.kind : 0
}

// Resolve a horizontal oriented box on the four face normals. The forks
// can enter the pallet only along its pockets, or pass over a stand when
// the load clears the top. The mast still has to stop at the front face.
function contact(h, p, spec, spot, stand) {
  const { halfLength: l, halfWidth: w } = spec
  const r = l + 2.81
  if (Math.abs(spot.x - p.x) > r || Math.abs(spot.z - p.z) > r) return
  const s = Math.sin(p.angle),
    c = Math.cos(p.angle)
  const a = Math.cos(spot.a),
    b = Math.sin(spot.a)
  const depth = stand ? 0.641 : 0.542,
    width = stand ? 0.748 : 0.594
  const aim = alignment(p, spec, spot, stand)
  let nx = 0,
    nz = 0
  function hit(offset, hw, hl) {
    const dx = p.x + s * offset - spot.x,
      dz = p.z - c * offset - spot.z
    let depthMin = Infinity
    function overlap(x, z) {
      const d = x * dx + z * dz
      const penetration =
        hw * Math.abs(x * c + z * s) +
        hl * Math.abs(x * s - z * c) +
        width * Math.abs(x * a + z * b) +
        depth * Math.abs(x * b - z * a) -
        Math.abs(d)
      if (penetration <= 0) return false
      if (penetration < depthMin) {
        depthMin = penetration
        nx = d < 0 ? -x : x
        nz = d < 0 ? -z : z
      }
      return true
    }
    if (!overlap(a, b) || !overlap(b, -a) || !overlap(c, s) || !overlap(s, -c)) return
    p.x += nx * depthMin
    p.z += nz * depthMin
    const approach = p.vx * nx + p.vz * nz
    if (approach < 0) {
      p.vx -= nx * approach
      p.vz -= nz * approach
      p.speed = Math.hypot(p.vx, p.vz)
    }
  }
  const through = stand
    ? h.height >= spot.level + gap - 0.03
    : h.height > freight[spot.kind].height + 0.09 ||
      (h.height < 0.134 && Math.abs(aim.turn) < 0.435 && Math.abs(aim.side) < 0.453)
  if (!through) hit(l + reach, h.carrying ? 0.6 : 0.372, 0.56)
  hit(0, w, l)
}
