import { bone, limbs, paint as C, tau, pattern } from './pattern.js'

// The handle and cup sit in the fixed grip posed by attend(). The bag
// and phone move with the forearm during the walking and reading cycles.
function umbrella({ at, form, cord, panel, oval, mid }) {
  at(bone.shirt)
  const hub = [-0.028, 1.243, -0.094]
  const handle = [-0.119, 0.39, -0.297]
  cord(
    C.shadow,
    [
      [-0.173, 0.322, -0.308],
      [-0.157, 0.308, -0.311],
      [-0.129, 0.317, -0.315],
      handle,
      [-0.108, 0.478, -0.277],
    ],
    0.012,
  )
  cord(C.metal, [handle, hub], 0.0056, 0.816, 6)
  const n = 8,
    span = mid ? 4 : 2
  const sections = mid ? [0, 0.285, 0.614, 0.842, 1] : [0, 0.544, 1]
  function arc(turn, v, u) {
    const a = (tau * turn) / n
    const sail = Math.sin(Math.PI * u)
    const r = 0.567 * v * (1 - 0.044 * sail * v)
    return [
      hub[0] + Math.sin(a) * r - 0.026 * v * v,
      hub[1] - 0.247 * v ** 1.8 + 0.031 * v * v * sail + Math.cos(a) * 0.061 * v,
      hub[2] - Math.cos(a) * r - 0.049 * v * v,
    ]
  }
  for (let i = 0; i < n; i++) {
    const cloth = i % 2 ? C.cap : C.hood
    for (let j = 0; j < span; j++) {
      const edge = (k, v) => [
        ...arc(i + k / span, v, k / span),
        0.793 + 0.285 * Math.sin((Math.PI * k) / span),
      ]
      const shape = sections.map((v) => [edge(j, v), edge(j + 1, v)])
      panel(cloth, shape)
    }
    const rib = sections.map((v) => arc(i, v, 0))
    if (mid) {
      cord(C.shadow, rib, 0.0036, 0.722, 4)
      cord(C.metal, [[-0.051, 1.041, -0.145], rib[2]], 0.0037, 0.717, 4)
      oval(C.metal, ...rib.at(-1), 0.0054, 0.008, 0.0054, 0.981, 6, 3)
      cord(
        C.cap,
        Array.from({ length: 5 }, (_, j) => arc(i + j / 4, 1, j / 4)),
        0.004,
        1.32,
        4,
      )
    }
  }
  form(
    C.shadow,
    [
      [1.226, 0.025, 0.024, -0.094, -0.028],
      [1.253, 0.023, 0.022, -0.094, -0.028],
      [1.264, 0.008, 0.008, -0.094, -0.028],
      [1.305, 0.006, 0.006, -0.094, -0.028],
    ],
    8,
  )
}

function shopping({ at, form, patch, cord, mid }) {
  at(limbs[0].elbow)
  form(
    C.ivory,
    [
      [-0.722, 0.002, 0.002, -0.03, 0, 0.642],
      [-0.719, 0.061, 0.147, -0.03, 0, 0.719],
      [-0.71, 0.062, 0.151, -0.03],
      [-0.528, 0.071, 0.156, -0.03],
      [-0.476, 0.05, 0.156, -0.03],
      [-0.47, 0.049, 0.156, -0.03, 0, 1.21],
      [-0.475, 0.041, 0.151, -0.03, 0, 0.603],
      [-0.691, 0.056, 0.144, -0.03, 0, 0.127],
    ],
    8,
    (v, s, c) => {
      if (Math.abs(s) > 0.5) v.x *= 1 / Math.abs(s)
      else v.x = 0
      v.z = -0.03 + (v.z + 0.03) * (Math.abs(c) < 0.95 ? 1.35 : 0.832)
      if (Math.abs(c) < 0.05) v.shade *= 0.886
    },
  )
  for (const sign of [-1, 1]) {
    cord(
      C.bag,
      [
        [0.044 * sign, -0.487, -0.122],
        [0.032 * sign, -0.408, -0.086],
        [0.003 * sign, -0.328, -0.055],
        [0.003 * sign, -0.328, -0.02],
        [0.033 * sign, -0.406, 0.037],
        [0.044 * sign, -0.49, 0.065],
      ],
      0.005,
      0.971,
      5,
    )
    if (mid) {
      patch(C.print, 0.071 * sign, -0.591, -0.032, 0.162, 0.097, 0.877, Math.PI / 2)
      patch(C.bag, 0.072 * sign, -0.609, -0.032, 0.103, 0.012, 0.858, Math.PI / 2)
      patch(C.bag, 0.072 * sign, -0.579, -0.032, 0.061, 0.029, 0.926, Math.PI / 2)
    }
  }
}

function cup({ at, form, patch }) {
  at(bone.shirt)
  const sleeve = (y, r, q = 1) => [y, r, r, -0.407, -0.162, q]
  form(C.white, [sleeve(0.219, 0.002, 0.5), sleeve(0.221, 0.032, 0.712), sleeve(0.355, 0.046)], 13)
  form(C.cap, [sleeve(0.249, 0.037), sleeve(0.317, 0.044)], 13)
  form(
    C.shadow,
    [
      sleeve(0.35, 0.048),
      sleeve(0.361, 0.048),
      sleeve(0.362, 0.042),
      sleeve(0.368, 0.039),
      sleeve(0.37, 0.002),
    ],
    13,
  )
  patch(C.ivory, -0.162, 0.294, -0.452, 0.029, 0.024)
}

function phone({ at, form, patch, oval, mid }) {
  at(limbs[0].elbow)
  // The luminous face points up towards the eyes in the raised pose.
  form(
    C.shadow,
    [
      [-0.464, 0.026, 0.004, -0.027, 0.017],
      [-0.462, 0.036, 0.006, -0.027, 0.017],
      [-0.316, 0.036, 0.006, -0.027, 0.017],
      [-0.312, 0.031, 0.004, -0.027, 0.017],
    ],
    8,
    (v, s, c) => {
      if (Math.abs(s) > 0.65) v.x = 0.017 + (v.x - 0.017) / Math.abs(s)
      if (Math.abs(c) > 0.65) v.z = -0.027 + (v.z + 0.027) / Math.abs(c)
    },
  )
  patch(C.spec, 0.017, -0.386, -0.034, 0.063, 0.131, 1.21)
  if (mid) {
    patch(C.ivory, 0.017, -0.414, -0.035, 0.051, 0.038, 0.925)
    for (let i = 0; i < 3; i++) patch(C.white, 0.017, -0.383 + 0.018 * i, -0.035, 0.045, 0.006, 0.936)
    oval(C.metal, -0.001, -0.438, -0.02, 0.009, 0.009, 0.003, 0.97, 7)
    oval(C.spec, -0.001, -0.438, -0.018, 0.006, 0.006, 0.002, 0.74, 7)
  }
}

const items = [null, umbrella, shopping, cup, phone]
export function accessory(id, lod) {
  const m = pattern(lod ? 2 : 1)
  items[id](m)
  const g = m.finish()
  g.name = ['', 'Umbrellas', 'Market bags', 'Takeaway coffees', 'Phones'][id]
  return g
}
