import { paint as C, bone, limbs, clip } from './pattern.js'

// Panel width narrows down the calf. Several cross-sections at the knee
// blend the two joint transforms so the fabric bends with the stride.
export function trousers(m, cut) {
  const { at, form, oval, cord, patch, detail, near, mid } = m
  const slim = cut.slim,
    shorts = mid && cut.shorts
  const fullness = slim ? 0.93 : cut.coat === 'hood' ? 1.078 : 1
  const crease = slim ? 0.56 : 1
  at(bone.pelvis)
  form(
    C.pants,
    [
      [-0.109, 0.08, 0.063, 0.01, 0, 0.62],
      [-0.065, 0.163, 0.105, 0.01, 0, 0.82],
      [0.017, 0.178, 0.109, 0.005],
      [0.089, 0.167, 0.105, 0.001],
    ],
    detail(19, 12, 6),
  )
  for (const { s, hip, knee, foot } of limbs) {
    const x = s * 0.006
    at(hip, [
      (y) => (y > -0.176 ? bone.pelvis : knee),
      (y) => (y > -0.176 ? clip((y + 0.176) / 0.181) : clip((-y - 0.382) / 0.112)),
    ])
    const leg = [
      [-0.387, 0.078, 0.084, -0.004, x, 0.8],
      [-0.316, 0.08, 0.09, -0.005, x * 0.8, 0.98],
      [-0.238, 0.089, 0.1, -0.002, x, 0.96],
      [-0.156, 0.093, 0.112, -0.006, x * 0.37, 1.08],
      [-0.07, 0.093, 0.106, 0.003, 0, 0.816],
      [0.018, 0.081, 0.093, 0.001, 0, 0.814],
      [0.061, 0.048, 0.072, 0.005, 0, 0.708],
    ]
    const cuff = cut.boots ? -0.754 : -0.81
    const shin = [
      [cuff - 0.012, 0.057, 0.062, 0.011, 0, 0.64],
      [cuff + 0.012, 0.071, 0.076, 0.007, 0, 1.08],
      [cuff + 0.038, 0.074, 0.081, 0.004, 0.002 * s, 0.83],
      [cuff + 0.059, 0.068, 0.074, 0.012, 0.003 * s, 1.06],
      [cuff + 0.13, 0.072, 0.076, 0.012, 0.005 * s],
      [-0.568, 0.078, 0.084, 0.017, 0.009 * s],
      [-0.492, 0.071, 0.077, 0.011, 0.007 * s, 0.82],
      [-0.468, 0.073, 0.078, 0.007, 0.006 * s, 1.01],
      [-0.454, 0.074, 0.074, 0.004, 0.004 * s, 0.84],
      [-0.438, 0.075, 0.081, -0.004, 0, 1.13],
      [-0.414, 0.077, 0.083, -0.006, 0.002 * s, 0.93],
    ]
    const detailLeg = (v, a, c, j) => {
      const f = Math.max(0, 1 - Math.abs(v.y + 0.442) * 10) + Math.max(0, 1 - Math.abs(v.y + 0.752) * 12)
      const taper = 1 + (fullness - 1) * clip(-v.y * 7)
      v.x *= taper
      v.z *= taper
      v.y += crease * f * (0.014 * a * s + 0.012 * Math.sin(j * 1.86 + c))
      v.shade *= 0.979 + 0.138 * s * a + 0.041 * Math.sin(j + 0.84 * c)
    }
    if (shorts) {
      form(
        C.skin,
        [
          [-0.824, 0.042, 0.049, 0.009],
          [-0.726, 0.043, 0.056, 0.015],
          [-0.634, 0.057, 0.067, 0.019],
          [-0.573, 0.066, 0.074, 0.022],
          [-0.513, 0.06, 0.069, 0.013],
          [-0.462, 0.058, 0.066, -0.003],
          [-0.423, 0.059, 0.071, -0.004],
          [-0.374, 0.067, 0.081, 0, 0, 0.86],
          [-0.31, 0.075, 0.086, 0, 0, 0.45],
        ],
        detail(14, 9),
      )
      form(
        C.pants,
        [[-0.35, 0.09, 0.097, -0.005, 0, 0.66], [-0.337, 0.092, 0.099, -0.005], ...leg.slice(1)],
        detail(16, 11),
        detailLeg,
      )
      if (near) {
        cord(
          C.stitch,
          [
            [s * 0.094, -0.334, 0.006],
            [s * 0.101, -0.215, 0.003],
            [s * 0.099, -0.059, 0],
          ],
          0.002,
        )
        if (cut.coat === 'track')
          for (const z of [0, 0.014])
            cord(
              C.ivory,
              [
                [s * 0.085, -0.33, z],
                [s * 0.092, -0.238, z],
                [s * 0.094, -0.083, z],
              ],
              0.0034,
            )
      }
    } else {
      const trouser = near
        ? [...shin, ...leg]
        : mid
          ? [shin[0], shin[2], shin[5], shin[6], shin[9], leg[0], leg[2], leg[4], leg[5]]
          : [shin[0], shin[5], shin[9], leg[2], leg[5]]
      form(C.pants, trouser, detail(16, 10, 6), detailLeg)
      if (near) {
        const seam = [...shin, ...leg.slice(0, 5)].map(([y, r, , z = 0, x = 0]) => [
          s * r * fullness + x,
          y,
          z,
        ])
        cord(C.pants, seam, 0.0022, 1.377, 4)
        if (cut.coat === 'chore' || cut.coat === 'hood') {
          patch(C.pants, s * 0.098, -0.246, 0.006, 0.144, 0.135, 0.845, Math.PI / 2, -0.009 * s)
          patch(C.pants, s * 0.107, -0.18, 0.006, 0.145, 0.038, 1.14, Math.PI / 2)
          oval(C.metal, s * 0.11, -0.182, 0.004, 0.0034, 0.005, 0.005)
        }
      }
    }
    at(knee)
    if (mid) {
      const y = shorts ? -0.263 : -0.327
      form(
        shorts ? C.white : C.pants,
        [
          [-0.444, 0.047, 0.051, 0.011],
          [y - 0.042, 0.052, 0.064, 0.012],
          [y, 0.055, 0.069, 0.011],
        ],
        detail(11, 7),
      )
      if (shorts)
        for (const d of [0, 0.014])
          form(
            C.accent,
            [
              [y - 0.024 - d, 0.056, 0.07, 0.011],
              [y - 0.017 - d, 0.056, 0.07, 0.011],
            ],
            detail(13, 8),
          )
    }
    at(foot)
    const high = cut.boots
    const base = high ? 0.04 : 0.02
    const profile = (v, t, f) => {
      // Broader at the toes, taper to the heel. Toe turns up off the ground.
      v.x *= 0.954 + 0.168 * f
      v.x -= 0.008 * s * f
      v.y += Math.max(0, f - 0.74) * 0.045
    }
    form(
      C.sole,
      [
        [-0.073, 0.002, 0.003, -0.065, 0, 0.592],
        [-0.074, 0.055, 0.135, -0.065, 0, 0.683],
        [-0.071, 0.058, 0.14, -0.066],
        [-0.042, 0.059, 0.141, -0.066],
      ],
      detail(18, 12, 7),
      profile,
    )
    form(
      C.shoe,
      [
        [-0.044, 0.059, 0.14, -0.065, 0, 0.81],
        [-0.021, 0.06, 0.139, -0.064],
        [-0.004, 0.059, 0.117, -0.045],
        [base, 0.053, 0.081, -0.019],
        [high ? 0.126 : 0.052, 0.057, 0.064, 0.004, 0, 0.88],
        [high ? 0.138 : 0.066, 0.054, 0.063, 0.006],
      ],
      detail(18, 11, 6),
      profile,
    )
    if (near) {
      if (high)
        form(
          C.shoe,
          [
            [0.086, 0.059, 0.07, 0.005],
            [0.119, 0.061, 0.068, 0.005, 0, 1.38],
            [0.135, 0.057, 0.065, 0.006],
          ],
          14,
        )
      for (let k = 0; k < (high ? 7 : 4); k++) {
        const y = -0.003 + k * (high ? 0.017 : 0.008),
          z = -0.155 + 0.028 * Math.min(3, k) + Math.max(0, k - 3) * 0.002
        const q = 0.025 + 0.003 * Math.sin(k * 1.46)
        cord(
          high ? C.accent : C.white,
          [
            [-q, y, z + 0.005],
            [q, y + 0.006, z - 0.003],
          ],
          0.0035,
          0.85,
          4,
        )
        cord(
          high ? C.accent : C.white,
          [
            [q, y, z + 0.003],
            [-q, y + 0.005, z - 0.003],
          ],
          0.0031,
          1.02,
          4,
        )
      }
      patch(C.accent, -0.003 * s, -0.006, 0.075, 0.056, 0.044)
      if (!high)
        for (const k of [0, 1])
          cord(
            C.accent,
            [
              [s * 0.051, 0.005, -0.081 - 0.018 * k],
              [s * 0.059, -0.037, -0.022 - 0.018 * k],
            ],
            0.0062,
            1,
            5,
          )
    }
  }
}
