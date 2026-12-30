import * as T from 'three'
import { mobile, safe } from './device.js'
import { canvas, pole, box, group, tau, orb } from './art.js'
import { sides, drum, cream, iron, brass } from './siteKit.js'
import { shell, board } from './esplanadeKit.js'
import { school, pavilion, entranceSteps } from './marinePlan.js'
import { frame, gable, bond, mullions, chimney, pediment } from './masonry.js'

const honey = 0xeeceab,
  bath = 0xf4ddb5,
  lead = 0x4b5152,
  cornice = 0xd8b07d
const octagon = new T.CylinderGeometry(0.5, 0.5, 1, 8)
const spire = new T.CylinderGeometry(0.071, 0.5, 1, 8)
const ring = new T.TorusGeometry(1, 0.041, 5, mobile ? 20 : 44)
const semi = new T.TorusGeometry(1, 0.107, 5, mobile ? 12 : 28, Math.PI)
const dial = new T.CircleGeometry(0.5, mobile ? 28 : 56)
const london = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: 'Europe/London',
})
let face
function clock(f, node) {
  if (!face) {
    const map = canvas(512, 512, (ctx) => {
      ctx.fillStyle = '#f7e2ba'
      ctx.fillRect(0, 0, 512, 512)
      ctx.translate(256, 256)
      ctx.fillStyle = '#3e3325'
      ctx.font = 'bold 65px Georgia'
      ctx.textAlign = 'center'
      for (let i = 0; i < 60; i++) {
        ctx.fillRect(-3, -251, 6, i % 5 ? 10 : 17)
        if (!(i % 5))
          ctx.fillText(
            ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'][i / 5],
            0,
            -169,
            92,
          )
        ctx.rotate(tau / 60)
      }
      for (const radius of [248, 230, 158, 142, 46]) {
        ctx.beginPath()
        ctx.arc(0, 0, radius, 0, tau)
        ctx.lineWidth = radius === 158 ? 8 : 4
        ctx.strokeStyle = '#513b2e'
        ctx.stroke()
      }
      for (let i = 0; i < 8; i++) {
        ctx.beginPath()
        ctx.ellipse(0, 87, 14, 41, 0, 0, tau)
        ctx.lineWidth = 3
        ctx.strokeStyle = '#bc8950'
        ctx.stroke()
        ctx.rotate(tau / 8)
      }
    })
    face = new T.MeshLambertMaterial({ map, emissive: 0x49220c })
  }
  const x = 1.31,
    y = 59.72,
    z = 3.984
  f.put(dial, face, x, y, z, 2.87, 2.87, 1)
  f.put(ring, 0x604c34, x, y, z + 0.036, 1.45, 1.45, 1)
  const hour = group(node, x, y - node.position.y, z + 0.085)
  const minute = group(node, x, y - node.position.y, z + 0.133)
  box(hour, iron, 0, 0.261, 0, 0.089, 1.034, 0.052)
  box(minute, iron, 0, 0.487, 0, 0.063, 1.421, 0.058)
  f.put(orb, brass, x, y, z + 0.203, 0.19, 0.19, 0.19)
  let tick
  node.userData.update = () => {
    const next = Math.floor(Date.now() / 60000)
    if (next === tick) return
    tick = next
    const [h, m] = london.format(new Date()).split(':').map(Number)
    hour.rotation.z = -tau * (h / 12 + m / 720)
    minute.rotation.z = (-tau * m) / 60
  }
  node.userData.update()
}

// Four projecting houses and the two connecting ranges form three courts.
// Values use the local survey frame and the same height datum as the cliff.
const wings = [
  [-65.92, 11.19, -5.84, 31.08, 52.48, 57.18],
  [-24.95, 10.38, -7.94, 32.46, 54.23, 59.06],
  [25.23, 10.19, -8.12, 35.04, 54.51, 59.12],
  [67.09, 11.48, -6.14, 34.77, 52.57, 57.41],
]
const ranges = [
  // west, east, rear, front, eaves, ridge, ground-floor band
  [-102.84, -70.43, -18.61, 2.66, 48.33, 52.23, 42.07],
  [-60.76, -29.72, -7.93, 0.77, 48.64, 51.02, 44.57],
  [29.83, 62.32, -8.46, 0.74, 48.36, 51.21, 44.56],
  [32.89, 98.64, -25.81, -6.06, 51.73, 55.48, 45.04],
  [-61.01, -29.15, 18.82, 30.01, 49.49, 53.33, 43.18],
  [30.11, 62.09, 19.18, 30.75, 48.12, 51.37, 43.35],
  [-11.05, 19.82, -62.59, -45.65, 57.84, 62.61, 52.27],
  [-15.27, 23.57, -35.31, -24.69, 56.08, 59.28, 50.63],
  [33.78, 65.91, -60.39, -27.01, 56.28, 61.15, 52.41],
]
export function campusWalls() {
  for (const [x, w, z, Z] of wings) shell(school, x, (z + Z) / 2, w, Z - z, 19)
  for (const [x, X, z, Z] of ranges) shell(school, (x + X) / 2, (z + Z) / 2, X - x, Z - z, 16)
  shell(school, 0, -6.52, 41.82, 13.17, 18)
  shell(school, 3, -28.73, 12.94, 34.51, 17.8)
  shell(school, 1.31, 1.98, 7.89, 4.19, 22)
  shell(school, 1.31, 4.82, 4.65, 1.91, 4.48)
  for (const x of [-17.93, 20.99]) shell(school, x, -1.71, 5.14, 5.28, 25)
  shell(pavilion, 0, 0, 7.3, 12.26, 6.4)
}

function tower(f, x, plaster) {
  const front = 1.107
  f.b(plaster, x, 55.76, -1.69, 5.32, 21.19, 5.58)
  f.b(0x705f50, x, 65.76, -1.69, 5.4, 0.444, 5.75)
  for (const y of [55.54, 64.94, 65.49, 66.22])
    f.b(y === 65.49 ? cornice : bath, x, y, -1.69, 5.64, 0.214, 5.91)
  for (const side of sides) {
    for (let j = -2; j <= 2; j++) {
      f.b(bath, x + j * 1.12, 66.56, -1.69 + side * 2.611, 0.69, 0.681, 0.435)
      if (Math.abs(j) !== 2) f.b(bath, x + side * 2.49, 66.56, -1.69 + j * 1.18, 0.455, 0.681, 0.735)
    }
    f.b(bath, x + 2.39 * side, 60.03, front + 0.058, 0.353, 10.3, 0.343)
    for (const y of [57.73, 61.18]) {
      mullions(f, x + side * 0.889, y, front, 1.077, 2.04, 2, cornice)
      const u = frame(f, x + side * 2.662, -1.51, (side * Math.PI) / 2)
      mullions(u, 0, y, 0, 1.43, 2.11, 2, cornice)
    }
  }
  f.put(octagon, bath, x, 66.76, -1.64, 2.695, 1.089, 2.695)
  f.put(octagon, iron, x, 67.47, -1.64, 2.28, 1.31, 2.28)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    f.put(pole, bath, x + Math.sin(a) * 1.106, 67.64, -1.64 + Math.cos(a) * 1.106, 0.142, 1.545, 0.142)
  }
  f.put(octagon, lead, x, 68.211, -1.64, 2.946, 0.261, 2.946)
  f.put(spire, lead, x, 68.656, -1.64, 2.94, 0.778, 2.94)
  f.put(pole, brass, x, 69.381, -1.64, 0.083, 1.409, 0.083)
  f.put(orb, brass, x, 69.095, -1.64, 0.331, 0.331, 0.331)
}

function clockFront(f, node, plaster, brick) {
  const x = 1.31
  f.b(plaster, x, 52.29, 1.651, 7.083, 21.82, 4.59)
  f.b(brick, x, 42.59, 1.668, 7.134, 5.176, 4.67)
  f.b(bath, x, 53.69, 3.958, 7.284, 0.26, 0.451)
  for (const s of sides) {
    f.b(bath, x + s * 3.395, 56.214, 4.019, 0.411, 13.71, 0.478)
    f.put(octagon, bath, x + s * 3.399, 62.921, 4.018, 0.743, 1.737, 0.743)
    f.put(spire, lead, x + s * 3.399, 64.049, 4.018, 0.886, 0.683, 0.886)
    f.put(pole, brass, x + s * 3.399, 64.684, 4.018, 0.077, 1.01, 0.077)
    mullions(f, x + s * 2.907, 47.168, 4.015, 0.85, 2.17, 2)
  }
  f.b(bath, x, 54.518, 3.987, 6.975, 0.218, 0.39)
  for (const s of [-2, -1, 0, 1, 2]) {
    f.b(cornice, x + s * 1.332, 55.498, 3.979, 1.097, 1.401, 0.151)
    f.b(honey, x + s * 1.332, 55.498, 4.093, 0.906, 1.222, 0.104)
  }
  for (const y of [49.753, 56.776, 62.876]) f.b(bath, x, y, 1.778, 7.761, 0.31, 4.896)
  for (let j = -3; j <= 3; j++) f.b(bath, x + j * 1.047, 63.279, 3.873, 0.735, 0.784, 0.488)
  pediment(f, x, 63.32, 4.156, 2.834, 0.781, bath, cornice)
  clock(f, node)
  mullions(f, x, 52.53, 4.068, 5.64, 3.31, 6, bath, true)
  // Stone entrance arch, paired columns, projecting canopy and arms.
  for (const side of sides) {
    f.b(bath, x + 1.67 * side, 46.972, 4.832, 1.111, 4.39, 1.79)
    for (const a of [1.49, 1.979]) {
      f.put(drum, cream, x + side * a, 47.276, 5.826, 0.349, 3.962, 0.349)
      for (const y of [45.461, 49.055]) f.put(drum, bath, x + side * a, y, 5.826, 0.56, 0.342, 0.56)
    }
  }
  f.b(0x251f1d, x, 46.56, 4.159, 2.703, 3.226, 0.269)
  for (const side of sides) {
    f.b(0x603622, x + 0.564 * side, 46.221, 4.361, 1.039, 2.367, 0.17)
    f.b(0x26353a, x + 0.569 * side, 46.76, 4.458, 0.795, 1.078, 0.046)
    f.b(brass, x + 0.19 * side, 46.015, 4.505, 0.059, 0.325, 0.056)
  }
  f.put(semi, bath, x, 47.514, 5.526, 1.263, 1.226, 2.04)
  f.b(cream, x, 49.374, 5.009, 4.978, 0.266, 2.537)
  f.b(cornice, x, 49.594, 5.023, 5.18, 0.162, 2.717)
  pediment(f, x, 49.641, 6.199, 4.74, 1.52, bath)
  f.put(dial, 0xa98353, x, 50.031, 6.229, 0.69, 0.748, 1)
  for (const [i, { top, z, w }] of entranceSteps.entries()) {
    f.b(i % 2 ? 0xccb693 : 0xc3ad90, x, (41.608 + top) / 2, z, w, top - 41.608, 0.41)
  }
  for (const s of sides) f.b(bath, x + 2.619 * s, 43.342, 8.193, 0.412, 1.471, 6.336, 0, 0, 0.482)
}

function house(f, brick, plaster, x, z, w, d, strip, eave) {
  // Low brick plinths run deep enough to meet the terraces on the downhill side.
  f.b(brick, x, (strip + 32) * 0.5, z, w, strip - 32, d)
  f.b(plaster, x, (strip + eave) * 0.5, z, w - 0.07, eave - strip, d - 0.059)
  f.b(cornice, x, strip + 0.023, z, w + 0.068, 0.188, d + 0.12)
  f.b(bath, x, eave - 0.217, z, w + 0.157, 0.241, d + 0.15)
}

function sideRows(front, w, start, eave, step = 4.65) {
  const n = Math.max(1, Math.round((w - 1.11) / step))
  const floors = Math.max(1, Math.floor((eave - start) / 3.35))
  const interval = (eave - start) / floors
  for (let j = 0; j < floors; j++)
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) / n - 0.5) * w
      const h = Math.min(2.41, interval * 0.58)
      mullions(front, x, start + interval * (j + 0.46), 0, Math.min(2.94, (w / n) * 0.64), h, 4, bath)
    }
}

export function roedean(kit, node) {
  const f = frame(kit, 0, 0, 0, -node.position.y)
  const brick = bond(0x994934),
    plaster = bond(0xeee2c3, 'render'),
    roof = bond(0x7e4b3e, 'roof')
  house(f, brick, plaster, 0, -6.438, 41.64, 13.1, 45.187, 55.68)
  gable(frame(f, 0, -6.437, Math.PI / 2), 0, 55.68, 0, 13.12, 41.65, 4.32, honey, roof)
  for (const x of [-12.776, -5.67, 8.24, 15.41]) {
    const width = 6.91
    gable(f, x, 55.68, -3.347, width, 7.76, 4.812, honey, roof, bath)
    mullions(f, x, 57.138, 0.555, 1.712, 1.464, 2, cornice, true)
    mullions(f, x, 54.138, 0.13, 3.31, 1.431, 4, bath, true)
    for (const y of [46.846, 50.66]) mullions(f, x, y, 0.13, 5.51, 2.358, 6, bath, true)
    if (!mobile) f.b(bath, x - 3.32, 50.199, 0.245, 0.237, 10.226, 0.356)
  }
  for (const x of [-17.93, 20.99]) tower(f, x, plaster)
  clockFront(f, node, plaster, brick)
  for (const [x, w, z, Z, eave, peak] of wings) {
    const inner = Math.abs(x) < 50,
      mid = (z + Z) / 2,
      d = Z - z,
      strip = inner ? 44.52 : 43.18
    house(f, brick, plaster, x, mid, w, d, strip, eave)
    gable(f, x, eave, mid, w, d, peak - eave, honey, roof, bath)
    for (const side of sides) {
      const front = frame(f, x + w * 0.5 * side, (Z + 1) / 2, (side * Math.PI) / 2)
      sideRows(front, Z - 1, strip - 1.03, eave, 4.82)
      if (!mobile)
        for (let j = -1; j <= 1; j++) {
          const dx = side * w * 0.296
          const g = frame(f, x + dx, mid + j * d * 0.254, (side * Math.PI) / 2)
          g.b(lead, 0, eave + 2.233, 0.114, 1.677, 1.044, 1.594)
          g.b(0x484b4f, 0, eave + 2.816, 0.091, 1.916, 0.15, 1.928)
          mullions(g, 0, eave + 2.213, 0.917, 1.394, 0.939, 2)
        }
      for (const u of [-1, 1]) {
        const h = eave - 39.29
        f.b(
          cornice,
          x + side * (w * 0.5 - 0.12),
          eave - h * 0.5,
          mid + u * (d * 0.5 - 0.095),
          0.465,
          h,
          0.415,
        )
      }
      chimney(f, x + side * 2.97, peak - 2.6, mid + side * d * 0.264, 1.44, 2.97)
      if (!safe)
        for (const y of [strip + 1.219, strip + 5.382])
          mullions(f, x + side * 2.291, y, Z, 3.257, 2.367, 4, bath, !mobile)
    }
    if (safe) for (const y of [strip + 1.219, strip + 5.382]) mullions(f, x, y, Z, 6.051, 2.395, 6)
    mullions(f, x, eave + 1.374, Z + 0.039, 2.229, 1.628, 3, bath, true)
    f.b(0x5d3b2c, x, 41.973, Z + 0.076, 1.826, 3.77, 0.251)
    f.b(0x263438, x, 42.465, Z + 0.207, 1.472, 1.931, 0.044)
    f.b(bath, x, 43.847, Z + 0.296, 2.457, 0.224, 0.795)
    if (inner) {
      for (let j = -4; j <= 4; j++) {
        const q = 1 - Math.abs(j) / 5,
          h = 1.112 + q * 0.381
        f.b(bath, x + (j * w) / 9, eave + (peak - eave) * q - 0.418, Z + 0.129, w / 9 + 0.008, h, 0.301)
        f.b(
          cornice,
          x + (j * w) / 9,
          eave + (peak - eave) * q - 0.418 + h / 2,
          Z + 0.178,
          w / 9 + 0.131,
          0.142,
          0.393,
        )
      }
    }
  }
  for (const [x, X, z, Z, eave, peak, strip] of ranges) {
    const mid = (x + X) / 2,
      centre = (z + Z) / 2,
      w = X - x,
      d = Z - z
    house(f, brick, plaster, mid, centre, w, d, strip, eave)
    gable(frame(f, mid, centre, Math.PI / 2), 0, eave, 0, d, w, peak - eave, honey, roof)
    sideRows(frame(f, mid, Z), w, Math.max(39.7, strip - 2.11), eave)
    if (!safe && d > 9.6) sideRows(frame(f, mid, z, Math.PI), w, strip - 0.71, eave, 5)
    if (X > 90 || x < -90)
      sideRows(frame(f, X > 90 ? X : x, centre, X > 90 ? Math.PI / 2 : -Math.PI / 2), d, strip - 1, eave)
    if (Z > 20) {
      for (let j = -1; j <= 1; j++) {
        const u = mid + w * 0.33 * j
        f.b(bath, u, eave - 0.68, Z + 0.337, 3.995, 1.63, 1.041)
        pediment(f, u, eave + 0.035, Z + 0.861, 4.687, 2.81, honey)
        mullions(f, u, eave + 0.282, Z + 0.949, 2.06, 1.555, 3, bath)
      }
    }
    chimney(f, x + 3.86, peak - 0.771, centre, 1.299, 1.98)
  }
  house(f, brick, plaster, 3, -29, 12.27, 34, 49.91, 56.68)
  gable(f, 3, 56.68, -29, 12.32, 34.3, 4.67, honey, roof)
  for (const side of sides) {
    const q = frame(f, 3 + side * 6.179, -29, (side * Math.PI) / 2)
    for (let k = -2; k <= 2; k++) mullions(q, k * 5.575, 53, 0, 2.662, 4.318, 3, bath)
  }
  // Terracotta planters at the clock steps.
  for (const a of sides) {
    for (let i = 0; i < 4; i++) {
      const u = 1.31 + a * (4.36 + i * 2.61)
      f.b(brick, u, 43.15, 6.44, 2.49, 1.829, 2.04)
      f.b(bath, u, 44.094, 6.44, 2.6, 0.131, 2.114)
      f.put(orb, i % 2 ? 0x51672d : 0x3b5729, u, 44.392, 6.44, 2.526, 1.128, 1.914)
    }
  }
}

export function practice(kit) {
  const f = frame(kit, 0, 0, Math.PI / 2)
  const planks = bond(0xe6ddbe, 'render'),
    tile = bond(0x9e5c44, 'roof')
  f.b(planks, 0, 1.204, 0, 12.176, 4.98, 7.352)
  gable(frame(f, 0, 0, Math.PI / 2), 0, 3.649, 0, 7.642, 12.336, 2.054, honey, tile)
  f.b(lead, 0, 3.23, 4.227, 12.486, 0.181, 1.596, 0, 0, 0.158)
  f.b(0x38483a, 0, 1.371, 3.739, 1.493, 2.658, 0.15)
  for (let i = -3; i <= 3; i++) f.put(pole, cream, i * 1.97, 1.443, 4.879, 0.13, 3.557, 0.131)
  for (const s of sides) {
    mullions(f, s * 3.319, 1.674, 3.684, 3.873, 1.652, 4, cream, true)
    mullions(frame(f, 0, 0, Math.PI), s * 3.318, 1.667, 3.684, 3.876, 1.658, 4)
  }
  f.b(board('ROEDEAN', '#183337', '#f5ebd6', '68px Georgia'), 0, 3.295, 5.032, 3.55, 0.622, 0.098)
}
