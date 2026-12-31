import { jumps } from './jumps.js'
import { vaultJump } from './trainShedPlan.js'

// A roof-mounted ramp is a scored activity without any street-level
// geometry, tyre contact, or traffic exclusion beneath it.
export const stuntRamps = [...jumps, vaultJump]

// Stunt markings are fictional. Anchor them to footprint vertices, never
// the array positions that change when a survey is updated or unpacked.
const runs = [
  [
    'roofs',
    -374.9,
    -506.5,
    28,
    178,
    [
      [14, 56],
      [14, 80],
      [9, 156],
    ],
  ],
  [
    'lewes',
    869,
    -1374.6,
    33,
    166,
    [
      [-15, 49],
      [-11, 72],
      [12, 138],
    ],
  ],
  [
    'fonthill',
    -2670.8,
    -987.8,
    28,
    117,
    [
      [8, 51],
      [9, 94],
    ],
  ],
  [
    'freshfield',
    798.8,
    406.3,
    23,
    107,
    [
      [9, 34],
      [-11, 108],
    ],
  ],
  [
    'basin',
    -5573.4,
    -209.9,
    35,
    180,
    [
      [19, 51],
      [14, 77],
      [-13, 154],
    ],
  ],
]
export const landings = new Map(
  runs.map(([id, x, z, start, end, plant], index) => [
    x * 1e6 + z,
    { j: jumps.find((v) => v.roof === id), start, end, index, plant },
  ]),
)
// The second roofs aren't aligned with the kerb. Rotate the painted
// strip inside the far footprint while keeping the launch straight.
const crossings = [
  [
    'basin',
    166,
    2.11,
    -5639.3,
    -229.4,
    -1.4,
    212.4,
    -0.125,
    40,
    [
      [-10, 9],
      [10, 28],
    ],
  ],
  [
    'lewes',
    135,
    4.17,
    942,
    -1508.8,
    1.64,
    188,
    0.127,
    65,
    [
      [10, 16],
      [10, 40],
    ],
  ],
  [
    'freshfield',
    105.6,
    1.0,
    912.1,
    289,
    11.9,
    136,
    -0.255,
    39,
    [
      [12, 9],
      [19, 9],
      [26, 9],
    ],
  ],
]
// A full-boost run on Lewes Road can also reach the yellow hall beyond.
crossings.push([
  'lewes',
  135,
  4.17,
  988.9,
  -1639.1,
  -5.92,
  283,
  0.135,
  31,
  [
    [-6.28, 11],
    [-6.28, 22],
  ],
])
const routes = new Set()
for (const [row, [key, v, height, x, z, u, t, angle, end, plant]] of crossings.entries()) {
  routes.add(key)
  const route = [...landings.values()].find((r) => r.j.roof === key)
  const { j } = route
  const a = j.angle + angle
  route.ramp ??= {
    x: j.x + j.s * v,
    z: j.z - j.c * v,
    s: j.s,
    c: j.c,
    height,
    distance: v,
    route: key,
    index: jumps.indexOf(j),
  }
  const far = {
    x: j.x + j.c * u + j.s * t,
    z: j.z + j.s * u - j.c * t,
    angle: a,
    s: Math.sin(a),
    c: Math.cos(a),
    roof: key,
  }
  landings.set(x * 1e6 + z, { j: far, start: 0, end, plant, index: row + runs.length, finish: true })
}

export const doubleJump = (j) => routes.has(j.roof)
export const landingAt = ([x, z]) => landings.get(x * 1e6 + z)
