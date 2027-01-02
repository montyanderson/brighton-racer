import { bone, sides, paint as C, tau, clip } from './pattern.js'

// All dimensions are in metres around the head joint. The small shifts
// in the facial planes keep an eye socket and a jaw even in flat shade.
export function portrait(m, style) {
  const { at, form, oval, cord, near, mid, detail } = m
  at(bone.head)
  const { hair, beard, glasses, slim } = style
  const span = slim ? 0.952 : 1.021
  const skull = [
    [-0.124, 0.018, 0.026, -0.057, 0, 0.57],
    [-0.115, 0.046, 0.061, -0.033, 0, 0.7],
    [-0.093, slim ? 0.064 : 0.073, 0.077, -0.023, 0, 0.91],
    [-0.071, 0.079, 0.089, -0.015, 0, 1],
    [-0.052, 0.086, 0.096, -0.009],
    [-0.033, 0.092, 0.101, -0.003],
    [-0.014, 0.096, 0.107, 0],
    [0.003, 0.095, 0.108, 0.002],
    [0.018, 0.094, 0.106, 0.002],
    [0.036, 0.095, 0.112, 0.002],
    [0.06, 0.094, 0.111, 0.005],
    [0.091, 0.086, 0.102, 0.008],
    [0.117, 0.071, 0.084, 0.01],
    [0.137, 0.042, 0.049, 0.01],
    [0.145, 0.001, 0.001, 0.011],
  ]
  const rings = near
    ? skull
    : mid
      ? [0, 2, 3, 5, 6, 8, 9, 11, 13, 14].map((i) => skull[i])
      : [0, 3, 7, 11, 14].map((i) => skull[i])
  form(C.skin, rings, detail(36, 18, 8), (v, s, c, i) => {
    const t = Math.abs(s),
      front = Math.max(0, c)
    const eye = Math.exp(-((v.y - 0.01) ** 2 * 2400 + (t - 0.415) ** 2 * 29)) * front
    const cheek = Math.exp(-((v.y + 0.022) ** 2 * 1250 + (t - 0.59) ** 2 * 11)) * front
    v.x *= span
    v.z += 0.0083 * eye - 0.0039 * cheek
    if (v.y < -0.057 && c > 0.42) v.z -= 0.0023
    const dark = 1 - 0.31 * eye - 0.093 * t * t
    const weight = v.shade * dark
    v.shade = [weight * (1 + 0.087 * cheek), weight * (1 - 0.114 * cheek), weight * (1 - 0.1 * cheek)]
    if (
      v.y > 0.102 ||
      (c < 0.1 && v.y > -0.056) ||
      (beard && (v.y < -0.091 || (t > 0.69 && v.y < -0.054) || (v.y < 0.017 && c < 0.26)))
    ) {
      v.tint = C.hair
      v.shade = 0.96 + 0.098 * Math.sin(i * 4 + s * 28)
    }
  })
  if (mid) {
    // Profile of the bridge, ridges, nostrils and the shadow below the tip.
    form(
      C.skin,
      [
        [-0.048, 0.009, 0.012, -0.105, 0, 0.52],
        [-0.043, 0.018, 0.016, -0.107, 0, 0.72],
        [-0.033, 0.0165, 0.022, -0.112, 0, 1.07],
        [-0.025, 0.0129, 0.021, -0.111, 0, 1.06],
        [-0.007, 0.0115, 0.017, -0.1055],
        [0.024, 0.0108, 0.012, -0.099],
        [0.044, 0.0155, 0.013, -0.092],
      ],
      detail(14, 7),
    )
    if (near)
      for (const s of sides) {
        oval(C.skin, s * 0.0135, -0.039, -0.115, 0.0084, 0.0072, 0.0088, 0.86, 9)
        oval(C.brow, s * 0.01, -0.0446, -0.121, 0.0044, 0.0018, 0.003, 0.74, 7)
      }
    const lip = slim ? C.lip : C.flush
    cord(
      lip,
      [
        [-0.028, -0.069, -0.103, 0.1],
        [-0.015, -0.068, -0.107],
        [-0.006, -0.067, -0.108],
        [0, -0.068, -0.108],
        [0.006, -0.067, -0.108],
        [0.015, -0.068, -0.107],
        [0.028, -0.069, -0.103, 0.1],
      ],
      slim ? 0.0039 : 0.0032,
      0.94,
    )
    cord(
      C.lip,
      [
        [-0.026, -0.069, -0.104, 0.15],
        [0, -0.074, -0.107],
        [0.026, -0.069, -0.104, 0.15],
      ],
      0.004,
      0.949,
    )
    if (near)
      cord(
        C.brow,
        [
          [-0.025, -0.069, -0.104],
          [0, -0.0705, -0.1112],
          [0.025, -0.069, -0.104],
        ],
        0.00097,
        0.55,
      )
    if (beard) {
      for (const s of sides) {
        cord(
          C.hair,
          [
            [0, -0.057, -0.11, 0.52],
            [s * 0.016, -0.059, -0.108],
            [s * 0.029, -0.065, -0.103],
            [s * 0.04, -0.086, -0.087, 0.8],
          ],
          0.0053,
        )
        if (near)
          for (let j = 0; j < 9; j++) {
            const x = s * (0.0028 + j * 0.0069),
              z = -0.108 + 0.013 * (x / 0.054) ** 2
            cord(
              C.hair,
              [
                [x, -0.089 + 0.002 * Math.sin(j * 6), z, 0.08],
                [x * 0.895, -0.101, z + 0.004],
                [x * 0.77, -0.117, z + 0.012, 0.91],
                [x * 0.59, -0.126 + 0.005 * (j / 8) ** 2, z + 0.038, 0.61],
              ],
              0.0049,
              0.88 + 0.19 * Math.sin(2 + j),
              4,
            )
          }
      }
    }
  } else {
    oval(C.skin, 0, -0.024, -0.104, 0.017, 0.026, 0.027, 0.91, 6, 3)
    oval(C.lip, 0, -0.069, -0.104, 0.023, 0.004, 0.004, 0.78, 5, 3)
  }
  for (const s of sides) {
    // Outer ear, concha, lobe and cartilage.
    oval(C.skin, s * 0.094 * span, -0.015, -0.001, 0.015, 0.034, 0.018, 0.94, detail(10, 6, 4))
    if (near) {
      oval(C.flush, s * 0.105 * span, -0.012, -0.006, 0.005, 0.021, 0.011, 0.84, 8)
      cord(
        C.skin,
        [
          [s * 0.106, -0.03, -0.012],
          [s * 0.107, -0.016, -0.012],
          [s * 0.108, 0.008, -0.004],
          [s * 0.104, 0.009, 0.007],
        ],
        0.0032,
      )
      if (style.rings)
        cord(
          C.metal,
          [
            [s * 0.105, -0.042, -0.006],
            [s * 0.104, -0.058, -0.011],
            [s * 0.103, -0.068, 0.003],
            [s * 0.102, -0.052, 0.013],
            [s * 0.104, -0.041, 0.004],
          ],
          0.00255,
          1.38,
        )
    }
    const x = 0.0365 * s * span
    if (!glasses) {
      if (near) {
        m.eyelid(true)
        oval(C.ivory, x, 0.009, -0.0966, 0.0142, 0.0057, 0.0048, 0.474, 14, 6, -s * 0.19)
        oval(C.eye, x, 0.009, -0.101, 0.0058, 0.0056, 0.0018, 0.954, 10)
        oval(C.shadow, x, 0.009, -0.1024, 0.0027, 0.0032, 0.001, 1, 9)
        oval(C.white, x - 0.00158, 0.011, -0.1034, 0.00089, 0.00091, 0.00044, 1.22, 6)
        cord(
          C.brow,
          [
            [s * 0.02, 0.008, -0.103, 0.25],
            [s * 0.031, 0.014, -0.103, 0.92],
            [s * 0.043, 0.014, -0.098],
            [s * 0.055, 0.011, -0.092, 0.59],
          ],
          0.00185,
          0.6,
          4,
        )
        cord(
          C.skin,
          [
            [s * 0.022, 0.006, -0.101, 0.1],
            [s * 0.034, 0.0024, -0.101],
            [s * 0.047, 0.004, -0.097],
            [s * 0.056, 0.01, -0.091, 0.4],
          ],
          0.0022,
          0.79,
          5,
        )
        m.eyelid(false)
      } else oval(C.eye, x, 0.011, -0.102, 0.014, 0.0065, 0.0048, 0.73, 6, 3)
    }
    if (mid)
      cord(
        C.brow,
        [
          [s * 0.013, 0.029, -0.107, 0.5],
          [s * 0.027, 0.031, -0.108, 1],
          [s * 0.045, 0.035, -0.101, 0.98],
          [s * 0.065, 0.029, -0.085, 0.21],
        ],
        slim ? 0.0037 : 0.0053,
        1,
      )
    if (glasses) {
      oval(C.brow, s * 0.041, 0.01, -0.11, 0.0368, 0.024, 0.005, 0.92, detail(16, 9, 5), 5, -s * 0.239)
      oval(C.spec, s * 0.041, 0.01, -0.114, 0.0332, 0.0205, 0.004, 1.23, detail(14, 7, 5), 5, -s * 0.239)
      if (mid) {
        cord(
          C.brow,
          [
            [s * 0.074, 0.021, -0.104],
            [s * 0.092, 0.018, -0.062],
            [s * 0.103, 0.014, 0.001],
          ],
          0.00335,
        )
        oval(C.metal, s * 0.072, 0.018, -0.109, 0.0031, 0.0015, 0.0016, 1.2, 6)
        if (near)
          cord(
            C.metal,
            [
              [s * 0.026, 0.024, -0.121, 0.12],
              [s * 0.045, 0.026, -0.118],
              [s * 0.061, 0.024, -0.114, 0.27],
            ],
            0.00091,
            0.81,
            4,
          )
      }
    }
  }
  if (glasses)
    cord(
      C.brow,
      [
        [-0.011, 0.014, -0.113],
        [0, 0.017, -0.117],
        [0.011, 0.014, -0.113],
      ],
      0.0036,
      0.82,
    )
  haircut(m, hair, span)
}

function haircut(m, hair, span) {
  const { form, oval, cord, near, mid, detail } = m
  const crop = hair === 'crop' || hair === 'cap'
  const long = hair === 'bob'
  const curl = hair === 'curl'
  const bun = hair === 'bun'
  const peak = hair === 'beanie' ? 0.122 : hair === 'cap' ? 0.137 : crop ? 0.155 : curl ? 0.166 : 0.163
  const size = (crop ? 0.103 : 0.109) * span
  const back = long ? 0.181 : 0.125
  // The hairline recedes at the temples. It ends below the temples
  // at the sides and continues down to the nape at the back.
  const rows = [
    [0, size, 0.115],
    [0.02, size * 1.04, 0.121],
    [0.06, size * 1.042, 0.121],
    [0.1, size * 0.93, 0.109],
    [0.13, size * 0.72, 0.086],
    [0.15, size * 0.53, 0.065],
    [peak, 0.001, 0.001],
  ]
  form(C.hair, rows, detail(27, 13, 7), (v, s, c, i) => {
    const line = 0.084 * Math.max(0, c) ** 0.7 - 0.01 - 0.069 * Math.max(0, -c)
    const temple = 0.032 * Math.exp(-((c - 0.4) ** 2) * 62)
    const f = [0, 0.054, 0.345, 0.604, 0.814, 0.939, 1][i]
    v.y = (line - temple + 0.005 * Math.sin(s * 11 + c)) * (1 - f) + peak * f
    // At the back the hairline starts lower. Follow the skull around the
    // crown instead of narrowing the same distance from the nape.
    const h = Math.max(0, v.y - 0.04)
    const surface = Math.sqrt(Math.max(0, 1 - (h / 0.113) ** 2))
    if (i < 6) {
      v.x = Math.sign(s) * Math.max(Math.abs(v.x), Math.abs(s) * 0.101 * span * surface)
      v.z = -Math.sign(c) * Math.max(Math.abs(v.z), Math.abs(c) * 0.117 * surface)
    }
    v.z += 0.011
    if (hair === 'beanie' || hair === 'cap') {
      const inset = 1 - clip((v.y - 0.018) * 13) * 0.29
      v.x *= inset
      v.z *= inset
    } else v.x -= 0.011 * f * f * (long || crop ? 0 : 1)
    v.shade = 0.712 + 0.34 * f + 0.154 * Math.cos(s * 31 + c * 22)
  })
  if (!mid) return
  if (long || bun) {
    for (const s of sides) {
      for (let j = 0; j < (near ? 8 : 3); j++) {
        const t = (j / (near ? 7 : 2)) * 1.679 - 0.37
        const x = s * Math.cos(t),
          z = Math.sin(t)
        cord(
          C.hair,
          [
            [s * 0.011, 0.149, -0.019, 0.49],
            [x * 0.078, 0.11, z * 0.08 - 0.007, 1.18],
            [x * 0.092, 0.043, z * 0.103, 1.42],
            [x * 0.097, -0.039, z * 0.103 + 0.017, 1.23],
            [x * 0.099, -0.078, 0.025 + z * 0.091, 1],
            [
              x * (bun ? 0.036 : 0.108),
              bun ? -0.081 : -back - 0.029 * Math.sin(j),
              bun ? 0.119 : 0.029 + z * 0.079,
              bun ? 1 : 0.51,
            ],
            [
              x * (bun ? 0.017 : 0.121),
              bun ? -0.06 : -back - 0.039 * Math.sin(j),
              bun ? 0.159 : 0.018 + z * 0.069,
              bun ? 0.93 : 0.25,
            ],
          ],
          near ? 0.018 : 0.032,
          0.785 + 0.038 * j,
          detail(6, 4),
        )
      }
    }
    if (bun) {
      oval(C.hair, 0, -0.032, 0.129, 0.075, 0.071, 0.076, 0.96, detail(14, 8))
      oval(C.accent, 0, -0.042, 0.118, 0.064, 0.071, 0.029, 0.84, detail(12, 8))
    }
  }
  if (hair === 'wave' || curl) {
    const count = near ? 23 : 9
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count,
        x = Math.sin(a),
        z = -Math.cos(a)
      const r = curl ? 0.045 : 0.026,
        y = 0.09 - 0.012 * z + 0.021 * Math.sin(a * 1.74)
      if (curl)
        oval(C.hair, x * 0.082, y, z * 0.091, r, r * 0.88, r, 1.05 + 0.181 * Math.cos(a * 8), detail(8, 5), 4)
      else
        cord(
          C.hair,
          [
            [x * 0.089, 0.063, z * 0.099, 0.18],
            [x * 0.083, 0.109, z * 0.098],
            [x * 0.054 - 0.012, 0.15, z * 0.062],
            [-0.039, 0.151, z * 0.02, 0.45],
          ],
          r,
          0.83 + 0.18 * Math.sin(i * 7),
          detail(7, 5),
        )
    }
  }
  if (hair === 'cap') {
    form(
      C.cap,
      [
        [0.049, 0.111, 0.122],
        [0.054, 0.114, 0.125, 0, 0, 0.76],
        [0.089, 0.115, 0.127],
        [0.138, 0.102, 0.11],
        [0.164, 0.061, 0.077],
        [0.176, 0.001, 0.001],
      ],
      detail(22, 12),
    )
    oval(C.cap, 0, 0.052, -0.114, 0.101, 0.009, 0.091, 0.94, detail(18, 11), 5)
    if (near) {
      oval(C.cap, 0, 0.178, 0, 0.009, 0.006, 0.009, 1.26)
      for (let j = 0; j < 6; j++) {
        const x = Math.sin((j * tau) / 6),
          z = Math.cos((j * tau) / 6)
        cord(
          C.stitch,
          [
            [x * 0.115, 0.059, z * 0.126],
            [x * 0.117, 0.09, z * 0.128],
            [x * 0.104, 0.138, z * 0.112],
            [x * 0.063, 0.164, z * 0.079],
            [0, 0.176, 0],
          ],
          0.00149,
          0.886,
          4,
        )
      }
      oval(C.print, 0, 0.101, -0.126, 0.019, 0.019, 0.003)
      oval(C.cap, 0, 0.102, -0.129, 0.012, 0.012, 0.003)
    }
  }
  if (hair === 'beanie') {
    form(
      C.cap,
      [
        [0.027, 0.117, 0.128],
        [0.033, 0.121, 0.135],
        [0.079, 0.121, 0.136],
        [0.085, 0.115, 0.126, 0, 0, 0.71],
        [0.094, 0.115, 0.128],
        [0.145, 0.103, 0.103, 0.02],
        [0.18, 0.076, 0.065, 0.041],
        [0.192, 0.001, 0.001, 0.056],
      ],
      detail(32, 14),
      (v, s, c, i, t) => {
        v.shade *= i <= 3 ? 1 + 0.19 * Math.cos(t * 15) : 1 + 0.081 * Math.sin(t * 9)
      },
    )
    if (near)
      for (let i = 0; i < 42; i++) {
        const x = Math.sin((i * tau) / 42) * 0.119,
          z = Math.cos((i * tau) / 42) * 0.134
        cord(
          C.cap,
          [
            [x, 0.034, z],
            [x, 0.079, z],
          ],
          0.00321,
          1.16,
          4,
        )
      }
    m.patch(C.ivory, 0, 0.059, -0.137, 0.039, 0.024)
    m.patch(C.brow, 0, 0.058, -0.138, 0.025, 0.006)
  }
}
