import { moulding, surface } from './bodywork.js'

// The body and the moving roof meet at the same curved windscreen header.
// Dimensions are local to the axle midpoint. The rear pair of pivots sit
// on the scuttle immediately behind the seatbacks.
export const tourers = {
  fenn: {
    start: -0.673,
    front: -0.224,
    back: 0.563,
    end: 0.876,
    belt: 0.738,
    top: 1.291,
    w: 0.731,
    r: 0.643,
    rake: 0.092,
    bow: 0.045,
    hood: 0x243439,
  },
  adur: {
    start: -0.931,
    front: -0.276,
    back: 0.493,
    end: 0.864,
    belt: 0.81,
    top: 1.368,
    w: 0.833,
    r: 0.726,
    rake: 0.094,
    bow: 0.037,
    hood: 0x182029,
  },
  duke: {
    start: -0.426,
    front: -0.216,
    back: 0.651,
    end: 1.017,
    belt: 0.766,
    top: 1.388,
    w: 0.711,
    r: 0.694,
    rake: 0.042,
    bow: 0.053,
    hood: 0x292627,
  },
  monarch: {
    start: -0.921,
    front: -0.404,
    back: 1.021,
    end: 1.474,
    belt: 0.927,
    top: 1.481,
    w: 0.932,
    r: 0.849,
    rake: 0.158,
    bow: 0.069,
    hood: 0xe8d9bd,
  },
  selsey: {
    start: -0.855,
    front: -0.393,
    back: 0.832,
    end: 1.149,
    belt: 0.859,
    top: 1.501,
    w: 0.792,
    r: 0.687,
    rake: 0.064,
    bow: 0.046,
    hood: 0x222633,
  },
  skipper: {
    start: -0.713,
    front: -0.343,
    back: 0.63,
    end: 1.067,
    belt: 0.99,
    top: 1.522,
    w: 0.864,
    r: 0.791,
    rake: 0.125,
    bow: 0.04,
    hood: 0xebe3dc,
  },
}
const mix = (a, b, t) => a + (b - a) * t
export function windPoint(s, x, t) {
  const w = mix(s.w, s.r, t),
    h = mix(s.belt, s.top, t)
  return [x * w, h - s.bow * x * x * t, mix(s.start, s.front, t) + s.rake * x * x]
}
export function touringCab(k, upholstery, frame = k.chrome, rear = false) {
  const params = tourers[k.type]
  const { belt, start, end, w } = params
  const {
    ball,
    black,
    part,
    stick,
    chrome,
    playable,
    sides,
    spec: {
      seat: [x, y, z],
    },
  } = k
  const wind = (u, t) => windPoint(params, 2 * u - 1, t)
  surface(k, k.tint, 26, 9, wind, true)
  for (const edge of [0, 1]) {
    moulding(k, frame, edge ? 0.021 : 0.032, (t) => wind(t, edge), 26)
    moulding(k, frame, 0.03, (t) => wind(edge, t))
  }
  const len = end - start
  part(black, 0, y - 0.164, (start + end) / 2, w * 1.745, 0.137, len)
  part(black, 0, belt - 0.185, start + 0.096, w * 1.86, 0.33, 0.213)
  part(upholstery, 0, (belt + y) / 2, end - 0.052, w * 1.89, belt - y + 0.108, 0.095)
  k.cockpit({ x, y, z, mat: upholstery, dash: w * 1.68 })
  if (rear) {
    const sz = w * 1.635
    part(upholstery, 0, y - 0.027, end - 0.368, sz, 0.135, 0.453)
    part(upholstery, 0, y + 0.127, end - 0.165, sz, 0.432, 0.146).rotation.x = 0.166
    for (const s of sides) {
      part(upholstery, s * 0.39, y + 0.35, end - 0.12, 0.26, 0.133, 0.122)
      if (playable)
        for (let i = -2; i <= 2; i++)
          part(upholstery, s * 0.39 + 0.061 * i, y + 0.151, end - 0.241, 0.048, 0.301, 0.036).rotation.x =
            0.166
    }
  }
  const floor = y - 0.112
  for (const s of sides) {
    const edge = w * 0.89 * s
    part(black, edge, (belt + floor) * 0.5, (start + end) / 2, 0.07, belt - floor, len)
    if (!playable) continue
    part(upholstery, edge - s * 0.036, (belt + floor) / 2, start + 0.51, 0.029, (belt - floor) * 0.66, 0.79)
    part(chrome, edge - s * 0.058, belt - 0.104, start + 0.41, 0.012, 0.027, 0.117)
    const pivot = windPoint(params, s * 0.612, 0.043)
    stick(black, pivot, windPoint(params, s * 0.153, 0.136), 0.014)
    stick(black, windPoint(params, s * 0.392, 0.105), windPoint(params, s * 0.073, 0.129), 0.021)
    for (let i = -2; i <= 2; i++) part(upholstery, s * x + 0.067 * i, y - 0.011, z, 0.059, 0.046, 0.314)
    stick(chrome, [s * (x + 0.236), y - 0.072, z + 0.028], [s * (x + 0.234), y + 0.279, z + 0.251], 0.023)
  }
  if (!playable) return
  const mirror = wind(0.5, 0.923)
  stick(black, mirror, [0, mirror[1] - 0.035, mirror[2] + 0.117], 0.014)
  part(black, 0, mirror[1] - 0.039, mirror[2] + 0.116, 0.193, 0.065, 0.031)
  part(chrome, 0, mirror[1] - 0.039, mirror[2] + 0.133, 0.17, 0.046, 0.01)
  part(black, 0, y - 0.018, z - 0.109, 0.161, 0.247, 0.712)
  stick(chrome, [0, y + 0.021, z - 0.268], [0, y + 0.174, z - 0.247], 0.023)
  ball(upholstery, 0, y + 0.187, z - 0.24, 0.057, 0.076, 0.057)
  for (let i = -1; i <= 1; i++) {
    const xx = x + i * 0.132
    k.disc(chrome, xx, y + 0.247, z - 0.57, 0.094)
    k.disc(black, xx, y + 0.247, z - 0.551, 0.085, 0.017)
    part(k.ivory, xx, y + 0.264, z - 0.541, 0.005, 0.041, 0.008).rotation.z = 0.746 + i * 0.46
  }
}
