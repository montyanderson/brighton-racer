import * as T from 'three'
import { bank, bankY, rampStart, rampEnd, rampFloor } from './bankPlan.js'
import { parkPoint } from './deckPlan.js'
import { leisureY } from './leisurePlan.js'
import { fixedWall } from './streets.js'
import { scenery, orb, pole, canvas, label, group, mesh } from './art.js'
import { illuminated, lantern } from './illumination.js'
import { safe } from './device.js'

const bollard = 0x30373a,
  concrete = 0xb7afa0,
  edge = 0x8a877f,
  rust = 0x844f37,
  rim = 0x563728,
  yellow = 0xebad28,
  teal = 0x2e737a,
  green = 0x667549,
  steel = 0xabb0b3

export function bankBarriers() {
  const wall = (a, b, c, d, top) => fixedWall(parkPoint(a, b), parkPoint(c, d), -13.08, top)
  for (let i = 0; i < bank.length; i++) {
    if (i === 2) continue
    const [x, z] = bank[i]
    const [u, v] = bank[(i + 1) % bank.length]
    // Hold back traffic at the wall and keep the coast reachable where the
    // crest opens out. A car above the lip is free to jump into the water.
    const land = i === 0 || i === 4
    const wet = i >= 7
    if (land) wall(x, z, u, v, bankY + 0.927)
    else if (wet) wall(x, z, u, v, bankY - 0.346)
  }
  for (const x of [67.11, 79.98]) wall(x, 150.17, x, 162.69, bankY + 0.465)
  // Coach shelter and low planters by the service road.
  wall(225.38, 122.38, 234.33, 122.44, -4.3)
  wall(197.61, 122.22, 216.74, 122.47, -6.23)
}

function apron(parent) {
  const { b, put, finish } = scenery(parent, true)
  const Y = bankY - leisureY
  const plant = new T.DodecahedronGeometry(0.5, 0)
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#b7ac92'
    g.fillRect(0, 0, w, h)
    for (let i = 1; i <= 17573; i++) {
      g.fillStyle = i % 2 ? '#402f1e33' : '#efebe956'
      g.fillRect((i * 12.498) % 512, (i * 93.781) % 512, 3, 1.791)
    }
    g.fillStyle = '#55493c61'
    g.fillRect(0, 0, 1.7, h)
    g.fillRect(0, 0, w, 2)
    g.fillStyle = '#f3debf6b'
    g.fillRect(0, 2, w, 2)
    for (let i = 0; i < 45; i++) {
      g.fillStyle = '#63594a20'
      g.fillRect((i * 61.82) % 512, (i * 31.388) % 512, 12 + (i % 7), 2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(0.19, 0.19)
  const finishMat = illuminated(new T.MeshLambertMaterial({ map }))
  const waterEdge = new T.Shape(bank.map(([u, v]) => new T.Vector2(u, -v)))
  const terrain = new T.ShapeGeometry(waterEdge).rotateX(-Math.PI * 0.5)
  const walk = mesh(parent, terrain, finishMat, 0, Y, 0, 1, 1, 1, false)
  walk.name = 'West Quay · upper bank'
  const lift = bankY - rampFloor,
    d = rampEnd - rampStart,
    tilt = Math.atan2(lift, d)
  b(
    concrete,
    73.545,
    Y - lift * 0.5 - 0.115,
    (rampStart + rampEnd) * 0.5,
    12.892,
    0.236,
    Math.hypot(lift, d) + 0.04,
    0,
    0,
    -tilt,
  )
  for (const x of [67.19, 79.89]) {
    b(edge, x, Y - 0.39, 156.386, 0.37, 1.899, 12.91)
    b(concrete, x, Y + 0.614, 156.35, 0.427, 0.247, 12.997)
    for (let j = 0; j < 6; j++)
      b(j % 2 ? yellow : bollard, x, 0.398 + j * 0.211, 149.856, 0.372, 0.208, 0.239)
  }
  for (let i = 0; i < bank.length; i++) {
    if (i >= 1 && i <= 3) continue
    const [x, z] = bank[i],
      [u, v] = bank[(i + 1) % bank.length]
    const dx = u - x,
      dz = v - z,
      L = Math.hypot(dx, dz),
      c = dx / L,
      s = dz / L
    const face = (colour, at, r, y, w, h, depth, cast = false) =>
      b(colour, x + at * c - r * s, Y + y, z + at * s + r * c, w, h, depth, -Math.atan2(dz, dx), 0, 0, cast)
    const land = i === 0 || i === 4
    if (land) {
      face(edge, L * 0.5, 0.063, -1.047, L + 0.07, 3.61, 0.326)
      face(concrete, L * 0.5, 0.06, 0.792, L + 0.11, 0.247, 0.421)
      for (let m = 0; m < L; m += 3.89) {
        face(0x615f57, m, -0.109, -0.325, 0.041, 2.14, 0.044)
        face(0x999389, m + 0.686, -0.111, 0.237, 0.08, 0.11, 0.045)
      }
      for (let m = 3; m < L - 2; m += 16.81) {
        face(bollard, m, -0.134, -0.391, 1.74, 0.37, 0.061)
        face(yellow, m, -0.17, -0.391, 1.41, 0.13, 0.052)
      }
      continue
    }
    const sheet = i >= 11 && i < 21
    face(sheet ? rim : edge, L * 0.5, 0.14, -3.018, L + 0.27, 6.09, 0.296)
    face(sheet ? rust : concrete, L * 0.5, 0.11, 0.037, L + 0.15, 0.16, 0.542)
    if (sheet) {
      const pitch = safe ? 1.114 : 0.674
      for (let j = 0.296; j < L; j += pitch) {
        face(j % 6 < 3 ? 0x68412c : 0x7b4c38, j, -0.068, -2.411, pitch * 0.55, 4.77, 0.208)
      }
      for (let j = 4.1; j < L; j += 8.25) {
        face(0xeac887, j, 0.456, 0.034, 2.701, 0.023, 0.156)
        const u = x + j * c - 0.461 * s,
          v = z + j * s + 0.461 * c
        put(pole, bollard, u, Y + 0.154, v, 0.291, 0.296, 0.291)
        put(pole, yellow, u, Y + 0.31, v, 0.379, 0.091, 0.379)
      }
    } else {
      // Rough stone revetment between the outer harbour and concrete bank.
      for (let j = 0.39; j < L; j += safe ? 1.43 : 0.936) {
        const r = 0.417 * Math.cos(j * 6.67) + 0.75
        const pos = (offset, k) => {
          const u = x + j * c + s * offset,
            v = z + j * s - c * offset
          put(
            plant,
            k ? 0x918474 : 0xa69a84,
            u,
            Y - 0.74 - k * 0.993 - 0.243 * Math.sin(j * 2.03),
            v,
            1.51 + r,
            1.116 + r,
            2.152 + r,
            j,
            j * 0.61,
            j * 0.225,
            false,
          )
        }
        pos(0.131 + r * 0.47, 0)
        pos(1.362 + r * 0.93, 1)
        if (!safe) pos(2.72 + r * 0.972, 2)
      }
    }
  }
  const bulb = new T.MeshBasicMaterial({ color: 0xffe9bd })
  for (let i = 0; i < 10; i++) {
    const u = 12.91 + i * 26.03
    put(pole, steel, u, Y + 2.388, 152.227, 0.176, 4.78, 0.176)
    b(0x565856, u, Y + 4.813, 151.76, 0.459, 0.214, 1.294)
    b(bulb, u, Y + 4.684, 151.64, 0.396, 0.081, 0.956, 0, 0, 0, false)
    lantern(...parkPoint(u, 151.68), bankY, 4.71)
  }
  const life = label('LIFE RING', '#ae3027', '#feedd6')
  for (const u of [27.2, 119.4, 161.2, 219.34]) {
    b(bollard, u, Y + 0.814, 160.16, 0.126, 1.86, 0.121)
    put(pole, 0xe65634, u, Y + 1.27, 160.14, 0.988, 0.362, 0.989, 0, 0, Math.PI / 2)
    put(pole, 0xe9e8cd, u, Y + 1.27, 160.129, 0.614, 0.381, 0.616, 0, 0, Math.PI / 2)
    b(life, u, Y + 1.26, 159.929, 0.751, 0.216, 0.078)
  }
  for (let i = 0; i < 229; i++) {
    const u = 11 + ((i * 11.77) % 232)
    if (u > 63 && u < 85) continue
    const v = 152.91 + ((i * 6.21437) % 6.13)
    put(
      plant,
      i % 3 === 1 ? 0x66652d : green,
      u,
      Y + 0.057,
      v,
      0.174 + (i % 4) * 0.174,
      0.343,
      0.491,
      i,
      0.12,
      0.22,
      false,
    )
  }
  finish()
}
function coaches(parent) {
  const { b, put, finish } = scenery(parent, true)
  const sign = label('COACHES', '#154477', '#ffffff')
  const stop = label('BRIGHTON  MARINA', '#b3232b', '#f7eee1')
  const glass = new T.MeshStandardMaterial({
    color: 0x94bdc1,
    transparent: true,
    opacity: 0.447,
    roughness: 0.13,
    metalness: 0.33,
    depthWrite: false,
  })
  b(0xcdd4c8, 229.87, 2.811, 122.378, 9.671, 0.213, 2.076)
  b(stop, 229.87, 2.769, 121.342, 6.038, 0.67, 0.194)
  b(stop, 229.87, 2.769, 123.419, 6.038, 0.67, 0.194)
  for (let i = -2; i <= 2; i++) {
    const u = 229.87 + i * 2.177
    b(teal, u, 1.324, 121.76, 0.128, 2.845, 0.166)
    if (i < 2) b(glass, u + 1.09, 1.434, 121.75, 2.078, 2.543, 0.073, 0, 0, 0, false)
    b(teal, u, 0.262, 122.539, 0.129, 0.64, 0.556)
  }
  b(teal, 229.87, 0.556, 122.54, 8.763, 0.151, 0.644)
  for (const u of [206.28, 237.624]) {
    put(pole, steel, u, 1.536, 125.379, 0.131, 3.218, 0.131)
    b(sign, u, 2.687, 125.41, 2.681, 0.674, 0.152)
  }
  for (let j = 0; j < 3; j++) {
    const u = 200.834 + j * 6.39
    b(0xa29889, u, 0.23, 122.321, 6.329, 0.568, 2.763)
    b(0x716556, u, 0.541, 122.321, 6.14, 0.134, 2.546)
    for (let i = -3; i <= 3; i++)
      put(
        orb,
        i % 2 ? green : 0x56673b,
        u + i * 0.84,
        0.826,
        122.198,
        0.976,
        0.871,
        1.526,
        i * 0.71,
        0,
        0,
        false,
      )
  }
  finish()
}
export function bankView(parent) {
  const root = group(parent)
  apron(root)
  coaches(root)
}
