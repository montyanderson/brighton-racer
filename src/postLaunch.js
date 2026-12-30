import * as T from 'three'
import { mesh, group, box, pole, orb, tau, clamp } from './art.js'
import { beam, batch, loft } from './aircraftKit.js'
import { cargoPosition } from './airMail.js'
import { swell } from './surface.js'

const ivory = 0xfff7db,
  red = 0xe83b26,
  yellow = 0xffae17,
  navy = 0x102637,
  rubber = 0x192329

// The postal launch waits just to the side of the centre of each drop.
// A rounded gunwale protects a recessed aft well and its stack of cases.
function launch(g) {
  loft(
    g,
    [
      [-4.4, 0.06, 1.02, 1.09, 1],
      [-3.6, 0.97, -0.17, 0.94, 0.67],
      [-2.5, 1.42, -0.47, 0.89, 0.55],
      [-1.2, 1.6, -0.55, 0.88, 0.49],
      [2.7, 1.58, -0.56, 0.81, 0.39],
      [3.72, 1.49, -0.45, 0.74, 0.36],
      [3.74, 0, 0.2, 0.2, 0.36],
    ],
    red,
  )
  box(g, ivory, 0, 0.79, 0.39, 2.65, 0.14, 6.36)
  box(g, ivory, 0, 0.84, -3, 1.84, 0.09, 1.32)
  box(g, yellow, 0, 1.34, -0.65, 2.04, 1.12, 2.62)
  box(g, navy, 0, 2.13, -0.48, 1.94, 0.85, 2.22)
  box(g, 0x457282, 0, 2.19, -0.54, 1.96, 0.52, 2.18)
  box(g, ivory, 0, 2.64, -0.46, 2.28, 0.16, 2.55)
  for (const s of [-1, 1]) {
    const rim = [
      [3.74, 1.29, 0.74],
      [2.7, 1.43, 0.81],
      [-1.3, 1.43, 0.84],
      [-2.5, 1.21, 0.85],
      [-3.6, 0.72, 0.9],
      [-4.24, 0, 1.07],
    ]
    for (let i = 1; i < rim.length; i++) {
      const [z, x, y] = rim[i - 1],
        [Z, X, Y] = rim[i]
      beam(g, rubber, s * x, y, z, s * X, Y, Z, 0.43)
      mesh(g, orb, rubber, s * X, Y, Z, 0.43, 0.43, 0.43)
    }
    for (const z of [-1.58, -0.36, 0.61]) box(g, ivory, s * 0.98, 2.14, z, 0.1, 0.94, 0.103)
    for (let j = 0; j < 3; j++) {
      const z = 0.58 - j * 1.22
      beam(g, navy, s * 1.17, 0.83, z, s * 1.17, 1.46, z, 0.05)
    }
    beam(g, ivory, s * 1.17, 1.46, -1.86, s * 1.17, 1.46, 0.58, 0.074)
    mesh(g, orb, s < 0 ? red : 0x8bfebe, s * 0.92, 2.78, -0.72, 0.26, 0.19, 0.29)
    for (const j of [0, 1]) {
      box(g, j ? ivory : yellow, s * 0.61, 1.13, 1.26 + j, 0.92, 0.56, 0.84)
      box(g, navy, s * 0.61, 1.17, 1.26 + j, 0.94, 0.11, 0.85)
    }
    box(g, navy, 0.62 * s, 0.63, 3.98, 0.81, 1.45, 0.85)
    box(g, rubber, 0.62 * s, 1.3, 3.98, 0.83, 0.24, 0.89)
    beam(g, ivory, s * 0.88, 2.67, 0.12, 0, 3.58, 0.12, 0.083)
  }
  mesh(g, pole, ivory, 0, 3.86, 0.1, 0.084, 2.48, 0.084)
  mesh(g, pole, navy, 0, 3.47, 0.11, 0.68, 0.21, 0.68)
  box(g, red, 0, 4.54, 0.76, 0.068, 0.67, 1.27)
  box(g, ivory, 0, 4.54, 0.49, 0.07, 0.67, 0.18)
  box(g, ivory, 0, 4.54, 0.76, 0.07, 0.18, 1.27)
  return batch(g)
}

function mailbag(g) {
  box(g, yellow, 0, 0, 0, 1.04, 0.74, 0.78)
  box(g, red, 0, 0.32, 0, 1.11, 0.17, 0.86)
  box(g, ivory, 0, 0, -0.397, 0.57, 0.346, 0.022)
  box(g, ivory, 0, 0, 0.397, 0.57, 0.346, 0.022)
  for (const i of [-1, 1]) box(g, navy, i * 0.357, 0, 0, 0.085, 0.858, 0.89)
  return batch(g)
}

// Curved silk panels with a slight scallop between suspension lines.
// Leave an opening at the crown, with a reinforced band around the rim.
function canopy(g) {
  for (let j = 0; j < 12; j++) {
    const pos = [],
      indices = []
    for (let r = 0; r <= 6; r++) {
      const v = 0.112 + r * 0.219
      for (let i = 0; i <= 4; i++) {
        const a = (tau * (j + i / 4)) / 12
        const billow = 0.119 * Math.sin((i * Math.PI) / 4)
        const radius = (2.55 + billow) * Math.sin(v)
        const y = 2.85 + (1.98 + billow) * Math.cos(v) + 0.53 * billow
        const k = pos.length / 3
        pos.push(Math.sin(a) * radius, y, Math.cos(a) * radius)
        if (i < 4 && r < 6) indices.push(k, k + 5, k + 1, k + 1, k + 5, k + 6)
      }
    }
    const part = new T.BufferGeometry()
    part.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    part.setIndex(indices)
    part.computeVertexNormals()
    mesh(g, part, j % 2 ? ivory : red, 0, 0, 0)
    const u = Math.sin((tau * j) / 12),
      v = Math.cos((tau * j) / 12)
    beam(g, navy, 0.36 * Math.sign(u), 0.14, v * 0.29, u * 2.525, 3.14, v * 2.525, 0.021)
    beam(g, yellow, pos[90], pos[91], pos[92], pos[102], pos[103], pos[104], 0.061)
  }
  return batch(g)
}

export function postalLaunch(holder) {
  const boat = group(holder),
    bag = group(holder),
    chute = group(holder)
  const models = [launch(boat), mailbag(bag), canopy(chute)]
  return {
    draw(run, t, wet) {
      const { current: q, drop } = run
      boat.visible = run.stage === 'mail' && run.reach < 860
      if (boat.visible) {
        const x = q.x + 12,
          z = q.z - 24
        boat.position.set(x, swell(x, z, t, wet), z)
        boat.rotation.set(
          0.041 * Math.sin(t * 1.27),
          -0.8 + 0.072 * Math.sin(t * 0.54),
          0.069 * Math.sin(t * 1.7),
          'YXZ',
        )
      }
      chute.visible = bag.visible = !!drop
      if (!drop) return
      cargoPosition(drop, bag.position)
      const a = drop.age
      const open = clamp((a - 0.33) * 2.06, 0, 1)
      const inflate = open * open * (3 - 2 * open)
      bag.rotation.set(0.12 * Math.sin(a * 4.5), -drop.angle + 0.25 * a, 0.16 * Math.sin(a * 2.7), 'YXZ')
      chute.position.copy(bag.position)
      chute.rotation.set(-0.81 * (1 - inflate), -drop.angle, 0.15 * Math.sin(a * 2.6), 'YXZ')
      chute.scale.set(0.04 + inflate * 0.96, 0.13 + 0.87 * open, 0.04 + inflate * 0.96)
    },
    dispose() {
      for (const m of models) m.geometry.dispose()
    },
  }
}

const centre = new T.Vector3()
export function dropCamera(camera, drop) {
  cargoPosition(drop, centre)
  const orbit = drop.angle + 0.42 + Math.min(drop.age * 0.17, 1.9)
  const distance = Math.max(11.6, 8.9 / camera.aspect)
  camera.position.set(
    centre.x - Math.sin(orbit) * distance,
    centre.y + 5.35,
    centre.z + Math.cos(orbit) * distance,
  )
  centre.y += 2.08
  camera.lookAt(centre)
  camera.fov = 44
}
