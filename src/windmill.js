import * as T from 'three'
import { safe, mobile } from './device.js'
import { pole, cube, orb } from './art.js'
import { sides, iron } from './siteKit.js'
import { beam, board, shell, smoked, ink } from './esplanadeKit.js'
import { point } from './esplanadePlan.js'
import { frame, bond } from './masonry.js'
import { wall } from './streets.js'
import { relief } from './grade.js'
import { mill, hub } from './gapPlan.js'

const tar = 0x242328,
  slats = 0x312d2c,
  oak = 0x473f36,
  lace = 0x494645
const pi = Math.PI
const plinth = new T.CylinderGeometry(3.32, 3.876, 4.338, 8, 1, false, pi / 8)
const taper = new T.CylinderGeometry(2.017, 3.32, 7.71, 8, 1, false, pi / 8)
const weatherboard = new T.CylinderGeometry(0.481, 0.502, 1, 8, 1, false, pi / 8)
const bonnet = new T.Shape()
bonnet.moveTo(-2.361, 0)
bonnet.quadraticCurveTo(-1.867, 1.86, 0, 2.773)
bonnet.quadraticCurveTo(1.867, 1.86, 2.361, 0)
bonnet.closePath()
const cap = new T.ExtrudeGeometry(bonnet, {
  depth: 5.627,
  bevelEnabled: false,
  curveSegments: mobile ? 5 : 12,
})
cap.translate(0, 0, -2.824)
const facet = pi * 0.25
export function millWalls() {
  shell(hub, 1.69, -0.18, 14.32, 7.42, 3.14)
  const ring = (i) => point(mill, 3.65 * Math.sin(facet * (i + 0.5)), 3.65 * Math.cos(facet * (i + 0.5)))
  for (let i = 0; i < 8; i++) wall(ring(i), ring(i + 1), 13)
}

function sails(f) {
  // Preserved as bare lattice stocks. The cap is stationary.
  f.put(pole, iron, 0, 11.685, 3.207, 0.463, 1.459, 0.463, 0, 0, pi / 2)
  const arm = (theta, c, x, y, z, w, h, d) => {
    const s = Math.sin(theta),
      k = Math.cos(theta)
    f.b(c, x * k - y * s, 11.685 + y * k + x * s, z, w, h, d, 0, theta)
  }
  for (let i = 0; i < 4; i++) {
    const a = -0.546 + facet * 2 * i
    arm(a, tar, 0, 5.286, 3.379, 0.186, 10.568, 0.232)
    arm(a, oak, 0.019, 1.817, 3.506, 0.263, 3.757, 0.092)
    for (let j = 0; j < 4; j++) {
      if (mobile && j === 1) continue
      arm(a, iron, -0.654 + j * 0.542, 6.051, 3.414 - j * 0.051, 0.065, 8.941, 0.057)
    }
    for (let j = 0; j <= 14; j++) arm(a, lace, 0.161, 1.648 + j * 0.627, 3.293, 1.778, 0.065, 0.051)
    for (const y of [0.522, 1.189, 2.704, 3.312]) arm(a, iron, 0, y, 3.413, 0.332, 0.115, 0.381)
  }
  f.put(pole, 0x252931, 0, 11.685, 3.657, 0.826, 0.381, 0.826, 0, 0, pi / 2)
  f.put(orb, 0x413831, 0, 11.685, 3.908, 0.364, 0.361, 0.175)
}
export function windmill(f, node, site) {
  f.put(plinth, tar, 0, 0.431, 0, 1, 1, 1)
  f.put(taper, 0x292622, 0, 6.441, 0, 1, 1, 1)
  const N = mobile ? 24 : 57
  for (let j = 0; j < N; j++) {
    const r = 6.661 - (2.58 * j) / N
    f.put(
      weatherboard,
      [slats, 0x292826, 0x322e2c, 0x292927, 0x342e2b][j % 5],
      0,
      2.614 + (7.67 * (j + 0.5)) / N,
      0,
      r,
      7.68 / N + 0.039,
      r,
    )
  }
  for (let i = 0; i < 8; i++) {
    const a = facet * (i + 0.5)
    beam(
      f,
      tar,
      Math.sin(a) * 3.348,
      2.55,
      Math.cos(a) * 3.348,
      Math.sin(a) * 2.016,
      10.26,
      Math.cos(a) * 2.016,
      0.078,
      cube,
    )
    const side = frame(f, 0, 0, a - pi / 8)
    if (i === 0 || i === 4) {
      side.b(iron, 0, 1.013, 3.314, 1.207, 2.47, 0.194, 0, 0, -0.116)
      for (let k = -3; k <= 3; k++)
        side.b(k % 2 ? slats : tar, k * 0.151, 1.05, 3.424, 0.143, 2.329, 0.069, 0, 0, -0.116)
      side.b(board('ROTTINGDEAN MILL', '#34524d', '#fefcf4'), 0, 2.04, 3.345, 1.098, 0.197, 0.057)
      side.put(orb, lace, 0.394, 1.019, 3.495, 0.072, 0.072, 0.049)
      for (const k of [0.318, 1.754]) side.b(iron, -0.347, k, 3.495 - 0.109 * (k - 1.019), 0.54, 0.07, 0.034)
    }
    if (i === 1 || i === 6) {
      side.b(iron, 0, 1.634, 3.324, 0.697, 0.97, 0.024, 0, 0, -0.114)
      side.b(
        board('BEACON HILL', '#e7e6d3', '#283436', 'bold 86px Arial', 430),
        0,
        1.933,
        3.318,
        0.591,
        0.149,
        0.036,
        0,
        0,
        -0.114,
      )
      for (let k = 0; k < 14; k++)
        side.b(0xc1c1aa, 0, 1.263 + 0.038 * k, 3.401 - 0.0042 * k, 0.546, 0.021, 0.044)
    }
  }
  f.put(pole, 0x322f2e, 0, 10.392, 0, 4.148, 0.487, 4.148)
  for (let j = 0; j < (mobile ? 32 : 83); j++) {
    const a = (2 * pi * j) / (mobile ? 32 : 83)
    f.b(tar, 2.093 * Math.sin(a), 10.397, 2.093 * Math.cos(a), 0.035, 0.454, 0.033, a)
  }
  f.put(cap, tar, 0, 10.664, 0, 1, 1, 1)
  for (const s of sides) {
    const n = mobile ? 8 : 20
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      const x = 2.361 * (1 - t) ** 2 + 3.734 * (1 - t) * t
      const y = 3.72 * t * (1 - t) + 2.773 * t * t
      const u = -0.988 - 2.746 * t,
        v = 3.72 - 1.894 * t
      f.b(
        i % 3 ? 0x393637 : slats,
        s * x,
        10.664 + y,
        0,
        0.078,
        Math.hypot(u, v) / n + 0.026,
        5.725,
        0,
        Math.atan2(-u * s, v),
      )
    }
  }
  for (let k = -5; k <= 5; k++) f.put(pole, iron, 0, 13.583, k * 0.502, 0.044, 0.357, 0.044)
  f.b(lace, 0, 13.787, 0, 0.053, 0.052, 5.511)
  sails(f)
  flock(node, site)
}

const wool = new T.IcosahedronGeometry(0.5, 1)
const fleece = new T.MeshLambertMaterial()
function flock(node, site) {
  const n = safe ? 5 : mobile ? 9 : 15
  const herd = Array.from({ length: n }, (_, i) => {
    const r = 9 + 8 * Math.sin(6.64 * i) ** 2
    const x = site.x + r * Math.sin(i * 1.18 + 0.462),
      z = site.z + r * Math.cos(i * 1.18 + 0.462)
    return {
      x,
      z,
      bx: x,
      bz: z,
      a: i * 2.77,
      phase: i * 0.93,
      h: 0.81 + Math.sin(i * 0.713) * 0.144,
      body: [0xe0dac3, 0xe2d6b7, 0x564741, 0xebe2cc, 0xd7cba8][i % 5],
    }
  })
  const sheep = new T.InstancedMesh(wool, fleece, n * 23)
  sheep.boundingSphere = new T.Sphere(new T.Vector3(), 54)
  sheep.castShadow = true
  sheep.receiveShadow = true
  node.add(sheep)
  const obj = new T.Object3D(),
    col = new T.Color()
  const c = Math.cos(site.a),
    s = Math.sin(site.a)
  let last = performance.now() - 110
  node.userData.update = (p) => {
    const t = performance.now(),
      dt = Math.min(0.1, (t - last) * 0.001)
    if (dt < 0.031) return
    last = t
    sheep.visible = Math.hypot(p.x - site.x, p.z - site.z) < (mobile ? 92 : 183)
    if (!sheep.visible) return
    let k = 0
    for (const q of herd) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        run = dx * dx + dz * dz < 66
      const home = Math.hypot(q.x - q.bx, q.z - q.bz) > 2.65
      const speed = run ? 5.9 : home ? 1.3 : 0.039
      if (run || home) q.a = run ? Math.atan2(dx, dz) : Math.atan2(q.bx - q.x, q.bz - q.z)
      else q.a += 0.093 * Math.sin(t * 0.00074 + q.bz) * dt
      // When a returning animal reaches the tower, follow the nearer face.
      const radius = Math.hypot(q.x - site.x, q.z - site.z)
      if (home && radius < 5.36 && (q.x - site.x) * Math.sin(q.a) + (q.z - site.z) * Math.cos(q.a) < 0) {
        const side = Math.sign((q.bx - site.x) * (q.z - site.z) - (q.bz - site.z) * (q.x - site.x)) || 1
        q.a = Math.atan2(q.x - site.x, q.z - site.z) + side * 1.532
      }
      const X = q.x + Math.sin(q.a) * speed * dt,
        Z = q.z + Math.cos(q.a) * speed * dt
      if (Math.hypot(X - site.x, Z - site.z) > 5.14 && Math.hypot(X - q.bx, Z - q.bz) < 29) {
        q.x = X
        q.z = Z
      } else q.a += 2.394
      q.phase += speed * dt * 4.2
      const y = relief(q.x, q.z) - node.position.y
      const S = Math.sin(q.a + site.a),
        C = Math.cos(q.a + site.a)
      const x = (q.x - site.x) * c + (q.z - site.z) * s,
        z = (q.z - site.z) * c - (q.x - site.x) * s
      const hop = run ? 0.095 * Math.abs(Math.cos(q.phase)) : 0
      function ball(color, a, b, d, w, h, l, rx = 0) {
        const r = q.h
        obj.position.set(x + r * (a * C + d * S), y + r * b + hop, z + r * (d * C - a * S))
        obj.scale.set(w * r, h * r, l * r)
        obj.rotation.set(rx, q.a + site.a, 0, 'YXZ')
        obj.updateMatrix()
        sheep.setMatrixAt(k, obj.matrix)
        sheep.setColorAt(k++, col.set(color))
      }
      const hair = q.body,
        skin = 0x40372f
      const grazing = run ? 0 : 0.5 + 0.5 * Math.sin(t * 0.00149 + q.bx)
      const head = 1.129 - 0.862 * grazing
      ball(hair, 0, 0.789, 0, 0.843, 0.888, 1.481)
      ball(hair, 0, 0.667, -0.63, 0.278, 0.38, 0.339, 0.36)
      ball(hair, 0, (head + 0.72) / 2, 0.641, 0.437, 0.61, 0.45)
      ball(skin, 0, head, 0.836, 0.347, 0.442, 0.484, 0.44)
      ball(hair, 0, head + 0.174, 0.76, 0.429, 0.211, 0.403)
      for (const l of sides) {
        ball(skin, 0.217 * l, head + 0.106, 0.722, 0.284, 0.098, 0.151)
        ball(0x11100d, l * 0.147, head + 0.05, 0.948, 0.052, 0.048, 0.047)
        for (const m of sides) {
          const f = Math.sin(q.phase) * m * l * (run ? 0.201 : home ? 0.118 : 0.012)
          ball(hair, 0.22 * l, 0.609, 0.383 * m, 0.398, 0.594, 0.518)
          ball(skin, 0.207 * l, 0.276, 0.383 * m + f, 0.131, 0.604, 0.133, -f * 3)
          ball(hair, 0.203 * l, 0.944, 0.248 * m, 0.447, 0.539, 0.792)
        }
      }
    }
    sheep.count = k
    sheep.instanceMatrix.needsUpdate = sheep.instanceColor.needsUpdate = true
  }
  node.userData.update(site)
}

const hipRoof = new T.BufferGeometry()
const eave = [
  [-9.51, 0, -4.59],
  [-9.51, 0, 4.59],
  [9.51, 0, 4.59],
  [9.51, 0, -4.59],
  [-5.41, 2.36, 0],
  [5.41, 2.36, 0],
]
hipRoof.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    [0, 1, 4, 1, 2, 4, 4, 2, 5, 5, 2, 3, 5, 3, 4, 4, 3, 0].flatMap((k) => eave[k]),
    3,
  ),
)
hipRoof.computeVertexNormals()
export function beaconHub(f) {
  const green = 0x303931,
    beamWood = 0x34342f,
    brick = bond(0x785940)
  f.b(brick, 0, 0.021, 0, 17.97, 0.807, 8.07)
  f.b(green, 1.69, 1.514, -0.18, 14.32, 2.36, 7.42)
  f.b(0x504636, 0, 2.741, 0, 19.04, 0.312, 9.187)
  f.put(hipRoof, 0x645940, 0, 2.839, 0, 1, 1, 1)
  for (const s of sides) {
    const side = frame(f, 1.692, 3.54 * s, s > 0 ? 0 : pi)
    for (let j = -6; j <= 6; j++) {
      const x = j * 1.074
      side.b(beamWood, x + 0.538, 1.526, 0.011, 0.08, 2.25, 0.115)
      if (j > 3 || j === -2) continue
      if (s === 1 && j === 0) {
        side.b(ink, x, 1.416, 0.114, 0.913, 2.083, 0.081)
        side.b(smoked, x, 1.813, 0.183, 0.808, 1.084, 0.118)
        side.b(0xa79868, x + 0.324, 1.311, 0.238, 0.076, 0.242, 0.176)
      } else {
        side.b(smoked, x, 1.901, 0.044, 0.955, 1.042, 0.057)
        side.b(iron, x, 1.897, 0.078, 0.059, 1.04, 0.042)
      }
    }
    for (let j = 0; j < 4; j++) side.b(0x262f27, 0, 0.472 + 0.208 * j, 0.039, 14.25, 0.032, 0.047)
    side.b(beamWood, 0, 1.344, 0.069, 14.39, 0.087, 0.157)
    for (const x of [-8.735, -5.399, 7.851]) f.b(beamWood, x, 1.373, s * 3.785, 0.173, 2.788, 0.173)
    for (const x of [-5.41, 5.41]) beam(f, 0x776753, x, 5.213, 0, x * 1.758, 2.841, s * 4.568, 0.119, cube)
    if (!mobile)
      for (let i = 1; i < 12; i++) {
        const t = i / 12
        f.b(0x5b5035, 0, 5.202 - 2.36 * t, 4.59 * s * t, 10.8 + 8.2 * t, 0.045, 0.085)
      }
  }
  f.b(0x8b7551, 0, 5.211, 0, 10.995, 0.126, 0.163)
  f.b(
    board('BEACON HUB', '#203a37', '#e1ebc5', 'bold 92px Arial', 785),
    1.695,
    2.67,
    4.622,
    3.489,
    0.499,
    0.096,
  )
  // Open porch at the western end, looking out towards the old pitch and putt.
  for (const s of sides) {
    for (let j = 0; j < 13; j++) f.b(green, -8.63 + j * 0.251, 0.837, 3.779 * s, 0.041, 0.94, 0.046)
    f.b(green, -7.134, 1.296, 3.784 * s, 3.573, 0.11, 0.12)
  }
  f.b(beamWood, -5.61, 1.32, -0.654, 0.113, 1.972, 1.269)
  f.b(0x527044, -5.689, 1.44, -0.654, 0.038, 0.971, 0.944)
  f.b(0xb9aea0, -5.661, 2.423, -0.654, 0.147, 0.053, 1.416)
}
