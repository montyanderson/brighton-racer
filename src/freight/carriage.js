import * as T from 'three'
import { weld, amber, black, iron, zinc, rim } from './fabricate.js'
const sides = [-1, 1]

// The fork heel is fixed in longitudinal coordinates. As the bracket rises
// the telescopic arm extends to keep the pallet over the same point.
function ram(parent, x, y, z, Y, Z, diameter, color, fixed) {
  const piston = weld(parent, 'Lift ram ' + color, ({ round }) => round(color, 0, 0.5, 0, 1, 1))
  piston.position.set(x, y, z)
  return (h) => {
    const length = Math.hypot(Y + h - y, Z - z)
    piston.rotation.x = Math.atan2(Z - z, Y + h - y)
    piston.scale.set(diameter, fixed ?? length, diameter)
  }
}
function handler(parent, L) {
  const base = 0.94
  const outer = weld(parent, 'Boom housing', ({ b, round }) => {
    b(iron, 0, 0, -1.26, 0.411, 0.408, 2.521)
    b(rim, 0, 0.19, -1.14, 0.309, 0.047, 2.26)
    b(black, 0, -0.176, -1.139, 0.286, 0.086, 2.36)
    for (let i = 0; i < 6; i++) b(amber, 0, 0.209, -2.476 + i * 0.076, 0.349, 0.013, 0.033).rotation.y = -0.2
    for (const s of sides) {
      b(rim, s * 0.2, 0, -0.077, 0.082, 0.51, 0.546)
      round(zinc, s * 0.245, 0, 0, 0.184, 0.042).rotation.z = Math.PI / 2
      b(zinc, s * 0.21, 0.069, -1.479, 0.024, 0.031, 1.665)
      b(amber, s * 0.21, 0.116, -1.479, 0.021, 0.041, 1.654)
    }
  })
  const tube = weld(parent, 'Telescopic arm', ({ b, round }) => {
    b(rim, 0, 0, 1.254, 0.318, 0.302, 2.506)
    b(iron, 0, 0.015, 0.114, 0.366, 0.362, 0.343)
    b(zinc, 0, 0.139, 1.151, 0.206, 0.029, 1.921)
    for (const s of sides) {
      b(black, 0.153 * s, -0.086, 1.199, 0.038, 0.047, 2.256)
      round(zinc, 0.198 * s, 0, 0, 0.13, 0.046).rotation.z = Math.PI / 2
    }
  })
  outer.position.set(0.327, 1.562, 1.247)
  const lift = ram(parent, 0.327, 0.765, 0.474, base, -L + 0.247, 0.095, zinc)
  const casing = ram(parent, 0.327, 0.764, 0.474, base, -L + 0.247, 0.171, black, 1.346)
  return (h) => {
    tube.position.set(0.327, base + h, -L + 0.247)
    const theta = Math.atan2(tube.position.y - outer.position.y, outer.position.z - tube.position.z)
    outer.rotation.x = tube.rotation.x = theta
    lift(h)
    casing(h)
  }
}
function upright(parent, L) {
  const base = -L + 0.198
  const post = weld(parent, 'Mast guides', ({ b, post, round }) => {
    for (const d of sides) {
      b(iron, d * 0.397, 1.093, 0, 0.106, 2.116, 0.145)
      for (const s of sides) b(rim, d * 0.397, 1.093, s * 0.063, 0.153, 2.123, 0.036)
      b(zinc, d * 0.353, 1.107, 0.082, 0.016, 2.052, 0.014)
      post(black, d * 0.489, 0.751, 0.033, 0.086, 1.307)
      post(amber, d * 0.489, 1.37, 0.033, 0.093, 0.058)
      post(iron, d * 0.283, 0.688, 0.057, 0.046, 1.117)
      round(zinc, d * 0.482, 0.309, 0, 0.121, 0.078).rotation.z = Math.PI / 2
    }
    for (const y of [0.201, 2.086]) b(iron, 0, y, 0, 0.728, 0.125, 0.143)
  })
  post.position.z = base
  const moving = weld(parent, 'Inner mast', ({ b, round }) => {
    for (const s of sides) {
      b(iron, 0.302 * s, 1.118, -0.056, 0.082, 1.975, 0.128)
      b(rim, 0.302 * s, 1.118, 0.013, 0.094, 1.975, 0.018)
      b(iron, 0.386 * s, 2.025, 0.024, 0.285, 0.099, 0.083)
      round(iron, 0.229 * s, 1.993, -0.016, 0.168, 0.071).rotation.z = Math.PI / 2
      round(amber, 0.19 * s, 1.993, -0.016, 0.076, 0.014).rotation.z = Math.PI / 2
      b(black, 0.236 * s, 1.131, -0.09, 0.031, 1.806, 0.037)
      for (let i = 0; i < 36; i++) b(rim, 0.237 * s, 0.271 + i * 0.048, -0.094, 0.039, 0.019, 0.053)
    }
    b(iron, 0, 2.056, -0.053, 0.698, 0.107, 0.094)
  })
  moving.position.z = base
  const pistons = weld(parent, 'Mast cylinders', ({ post }) => {
    for (const d of sides) post(zinc, 0.489 * d, 0.5, 0.033, 0.055, 1)
  })
  pistons.position.set(0, 1.356, base)
  return (h) => {
    moving.position.y = Math.max(0, h - 1.083)
    pistons.scale.y = 0.674 + moving.position.y
  }
}
export function fitCarriage(root, spec) {
  const group = new T.Group()
  group.name = spec.boom ? 'Telescopic handler' : 'Electric mast'
  root.add(group)
  const L = spec.halfLength
  const lift = spec.boom ? handler(group, L) : upright(group, L)
  const bracket = weld(group, spec.boom ? 'Longshore head' : 'Pelican head', ({ b, round }) => {
    for (const h of [0.249, 0.556]) b(iron, 0, h, 0.019, 1.154, 0.117, 0.085)
    for (const d of sides) {
      b(iron, 0.532 * d, 0.603, 0.019, 0.063, 0.916, 0.078)
      b(rim, 0.32 * d, 0.317, -0.05, 0.081, 0.572, 0.071)
      b(zinc, 0.32 * d, 0.618, -0.042, 0.102, 0.043, 0.115)
      // The tapered toe slides between the stringers and the deck boards.
      b(rim, 0.32 * d, 0.055, -0.569, 0.101, 0.052, 1.071)
      b(zinc, 0.32 * d, 0.051, -1.125, 0.102, 0.035, 0.101).rotation.x = -0.163
      b(zinc, 0.32 * d, 0.081, -0.581, 0.098, 0.004, 0.989)
      if (spec.boom) {
        b(iron, d * 0.168 + 0.332, 0.654, 0.157, 0.066, 0.706, 0.318)
        round(zinc, d * 0.168 + 0.332, 0.94, 0.216, 0.12, 0.074).rotation.z = Math.PI / 2
      }
    }
    b(rim, 0, 1.046, 0.018, 1.103, 0.053, 0.059)
    for (let j = -3; j <= 3; j++) b(rim, j * 0.135, 0.813, 0.023, 0.023, 0.456, 0.046)
  })
  // All pallet offsets and tilt angles use this common pivot.
  const loadPoint = new T.Group()
  loadPoint.name = 'Fork pockets'
  loadPoint.position.set(0, -0.038, -0.619)
  bracket.add(loadPoint)
  function pose(height, tilt = 0, body) {
    if (body) {
      group.position.copy(body.position)
      group.quaternion.copy(body.quaternion)
    }
    lift(height)
    bracket.position.set(0, height, -L)
    bracket.rotation.x = tilt
  }
  pose(0)
  root.carriage = { group, loadPoint, pose }
}
