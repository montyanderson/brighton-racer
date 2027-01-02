// Fictional speed trials positioned on straight sections of the mapped
// roads. Centre X/Z, heading in radians, carriageway width, run-up in
// metres and the gold speed in mph. Both directions use the same clocks.
export const beamGap = 12
// Clearances and weight relative to a Kestrel. The clock sits on a
// weighted plinth and the smaller optical receiver uses a rubber foot.
export const timingBoard = {
  radius: 0.292,
  length: 1.989,
  mass: 0.041,
  anchor: 0.257,
  base: 0.321,
  head: 0.494,
}
export const beamPost = { radius: 0.161, length: 0.945, mass: 0.014, anchor: 0.207, base: 0.241, head: 0.186 }
export const gates = [
  ['james', 'Kemp Town climb', "St James's Street", 151.48, 610.45, 1.781, 6.35, 113, 114],
  ['madeira', 'Madeira straights', 'Madeira Drive', 594.32, 906.44, 1.8793, 6.5, 181, 132],
  ['hospital', 'Sussex Square', 'Eastern Road', 1873.38, 1055.48, 1.91, 7.1, 130, 124],
  ['cliff', 'Cliff edge', 'Marine Drive', 4202.89, 2028.23, 1.9732, 10.6, 186, 135],
  ['elm', 'Elm Grove hill', 'Elm Grove', 703.69, -609.51, 1.7101, 7.6, 143, 121],
  ['preston', 'Park railings', 'Preston Park Avenue', -634.73, -1707.83, 2.8525, 6.5, 172, 133],
  ['western', 'Western Road', 'Western Road', -1593.54, 68.15, -1.3659, 7.1, 105, 115],
  ['kingsway', 'Kingsway west', 'Kingsway', -3594.31, 0.7, 1.6682, 6.6, 181, 136],
  ['portland', 'Aldrington', 'Portland Road', -3961.18, -877.2, 1.757, 7.6, 131, 122],
  ['basin', 'Shoreham Harbour', 'Basin Road South', -5683.16, -189.26, -1.3834, 6.5, 189, 130],
  ['dyke', 'Downs ridge', "Devil's Dyke Road", -4435.03, -5274.65, -0.8617, 6.5, 175, 128],
  ['falmer', 'Woodingdean', 'Falmer Road', 4336.02, -1817.77, -2.6599, 7.1, 148, 126],
  ['coast', 'Saltdean coast', 'South Coast Road', 8669.14, 3619.99, 1.8411, 10.6, 169, 130],
].map(([key, name, road, x, z, a, width, run, goal]) => {
  const id = 'speed-' + key,
    s = Math.sin(a),
    c = Math.cos(a)
  const start = [id, name, x - s * run, z + c * run, a]
  const points = [
    [start[2], start[3]],
    [x + (s * beamGap) / 2, z - (c * beamGap) / 2],
  ]
  // Reserve some braking distance after the clock for a selected sprint.
  const corridor = { id, stewards: true, r: width * 0.5, points: [points[0], [x + s * 80, z - c * 80]] }
  return { id, name, road, x, z, a, s, c, width, run, goal, start, points, corridor }
})

export function gateMedal(score, goal) {
  return score >= goal
    ? 'Gold'
    : score >= Math.ceil(goal * 0.84)
      ? 'Silver'
      : score >= Math.ceil(goal * 0.63)
        ? 'Bronze'
        : ''
}

const half = beamGap / 2
// Swept positions across a pair of transverse beams. Interpolate each
// crossing within its physics tick so the refresh rate can't add a frame
// to the measured time. Reversing, leaving the lane or a position reset
// between the beams discards the attempt. Keep the hot path allocation free.
export function speedClock() {
  let stamp = 0,
    last = null,
    previous = 0,
    side = 0,
    direction = 0,
    elapsed = 0
  function clear() {
    last = null
    direction = 0
  }
  function tick(gate, p, dt, epoch) {
    if (!gate || dt <= 0 || !Number.isFinite(dt) || dt > 0.2) {
      clear()
      return 0
    }
    const dx = p.x - gate.x,
      dz = p.z - gate.z
    const u = dx * gate.s - dz * gate.c,
      v = dx * gate.c + dz * gate.s
    const from = previous,
      v0 = side
    previous = u
    side = v
    const change = last !== gate || stamp !== epoch
    stamp = epoch
    last = gate
    const du = u - from,
      dv = v - v0
    const radius = gate.width * 0.5 + 0.08
    if (
      change ||
      !Number.isFinite(du + dv) ||
      Math.max(Math.abs(v), Math.abs(v0)) > radius ||
      du * du + dv * dv > (dt * 110 + 0.025) ** 2
    ) {
      direction = 0
      return 0
    }
    if (direction && du * direction <= 0) direction = 0
    if (!direction) {
      if (from <= -half && u > -half) direction = 1
      else if (from >= half && u < half) direction = -1
      else return 0
      elapsed = (-dt * (-half * direction - from)) / du
    }
    if (direction * u >= half) {
      elapsed += (dt * (half * direction - from)) / du
      direction = 0
      if (!(elapsed > 0)) return 0
      const mph = Math.round((beamGap / elapsed / 0.44704) * 10) / 10
      return mph >= 10 && mph < 245 ? mph : 0
    }
    elapsed += dt
    if (elapsed > 3) direction = 0
    return 0
  }
  return { clear, tick }
}

const keyFor = (gate, type) => 'brighton.speed.v1.' + gate.id + '.' + type
const memory = new Map()
function prior(key) {
  if (!memory.has(key)) {
    let score = 0
    try {
      score = Number(localStorage.getItem(key))
    } catch {}
    memory.set(key, score >= 10 && score < 245 ? score : 0)
  }
  return memory.get(key)
}
function save(key, value) {
  memory.set(key, value)
  try {
    localStorage.setItem(key, String(value))
  } catch {}
}
export function speedRecord(gate, type = 'all') {
  return prior(keyFor(gate, type))
}

export function speedResult(gate, type, mph) {
  if (!(Number.isFinite(mph) && mph >= 10 && mph < 245)) return null
  const best = speedRecord(gate)
  const carBest = speedRecord(gate, type)
  if (mph > best) save(keyFor(gate, 'all'), mph)
  if (mph > carBest) save(keyFor(gate, type), mph)
  return {
    mph,
    medal: gateMedal(mph, gate.goal),
    best: Math.max(best, mph),
    carBest: Math.max(carBest, mph),
    newBest: mph > best,
    newCarBest: mph > carBest,
  }
}
