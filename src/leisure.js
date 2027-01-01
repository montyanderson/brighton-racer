import { boardwalk, quaySolids } from './boardwalk.js'
import { bankView, bankBarriers } from './westBank.js'
import { playGolf } from './crazyGolf.js'
import { pirates, pirateBounds } from './pirates.js'
import { windows } from './shopfront.js'
import { plazaView, plazaSolids, visitor } from './leisureArt.js'
import { streetFurniture } from './boulevard.js'
import * as T from 'three'
import { paintMark } from './frontage.js'
import { group, canvas, scenery, pole, label, orb, box } from './art.js'
import { fixedWall } from './streets.js'
import { mobile, safe } from './device.js'
import { angle, parkPoint, parkLocal } from './deckPlan.js'
import { leisureY, alleyLeft, alleyRight, north, lanePos, laneCount } from './leisurePlan.js'
import { bowlingInterior, rackView } from './laneArt.js'
import { playBowling } from './bowling.js'
const enamel = 0xc12336,
  jet = 0x1b2330,
  iron = 0x5b5f68,
  ivory = 0xeee0ce
const metal = 0x98a1a6
function border(a, b, c, d, height = 6.8, carsOnly = false) {
  fixedWall(parkPoint(a, b), parkPoint(c, d), leisureY - 1.82, leisureY + height, carsOnly)
}
function walls() {
  const x = alleyLeft,
    X = alleyRight
  border(x, north, x, 142.12)
  border(x, north, 98, north)
  border(103.5, north, 109.7, north)
  border(109.7, north, 109.7, 84.5)
  border(109.7, 84.5, X, 84.5)
  border(X, 84.5, X, 142.12)
  border(x, 142.12, X, 142.12)
  border(98, north, 103.5, north, 1.97, true)
  border(x, 113.57, X, 113.57, 0.67)
  border(x, 110.78, 74, 110.78, 1.3)
  border(126.9, 110.78, X, 110.78, 1.3)
  for (let i = 0; i < laneCount; i += 2) {
    const u = (lanePos(i) + lanePos(i + 1)) * 0.5
    border(u, 107.79, u, 110.14, 1.09)
    border(u - 1.27, 102.98, u + 1.27, 102.98, 1.23)
    border(u - 0.789, 104.37, u + 0.789, 104.37, 0.78)
  }
  border(79, 94.4, 92.6, 94.4, 1.18)
  border(112.7, 94.8, 125, 94.8, 1.23)
  border(79, 97.26, 92.6, 97.26, 2.4)
  border(112.7, 97.68, 125, 97.68, 2.7)
  border(72.62, 90.3, 72.62, 99.72, 2.21)
  border(128.32, 87.5, 128.32, 99.09, 2.21)
  border(89.09, 80.34, 89.5, 80.34, 4.33)
  border(111.87, 80.34, 112.28, 80.34, 4.33)
}
function bowlLogo() {
  const ring = new T.MeshBasicMaterial({ color: 0x8e1b44 })
  const disk = new T.MeshBasicMaterial({
    map: canvas(512, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      g.textAlign = 'center'
      g.fillStyle = '#fff3df'
      g.font = '900 71px Arial'
      g.fillText('hollywood', w / 2, 124, 438)
      g.font = 'bold 78px Arial'
      g.fillText('bowl', w / 2, 199)
    }),
    transparent: true,
    alphaTest: 0.18,
    toneMapped: false,
  })
  paintMark('Hollywood Bowl', disk.map.image.getContext('2d'), disk.map, '#8e1b44', 256, 128, 512, 256)
  return [ring, disk]
}
function frontage(parent) {
  const kit = scenery(parent, true)
  const { b, put, finish } = kit
  const left = alleyLeft,
    right = alleyRight,
    centre = (left + right) / 2
  const [ring, logo] = bowlLogo()
  const letters = label('Hollywood BAR & DINER', '#952143', '#fff1dc', 'italic bold 55px Arial', 720, 128)
  const title = label('★   hollywood bowl   ★', '#952143', '#fffdf8', 'bold 54px Arial', 720, 128)
  const bulb = new T.MeshBasicMaterial({ color: 0xffe5ac })
  const skin = 0xaaa79e
  // L-shaped hall, deep brick skirt and a light corrugated parapet.
  b(skin, centre, 6.557, 115.06, right - left, 0.354, 54.19)
  b(skin, 119.47, 6.56, 86.38, 19.58, 0.354, 4.2)
  b(skin, centre, 3.08, 142.12, right - left, 7.39, 0.42)
  b(0x8f7664, centre, 1.125, 142.213, right - left, 3.697, 0.37)
  for (let i = 0; i < 9; i++) {
    const u = left + 3.15 + i * 6.37
    b(0x83817d, u + 2.9, 3.18, 142.37, 0.269, 7.366, 0.271)
    if (i % 3 === 1) {
      b(jet, u, 1.582, 142.399, 3.916, 3.99, 0.248)
      for (let j = 0; j < 18; j++) b(0x66707b, u, j * 0.194, 142.512, 3.71, 0.171, 0.096)
      b(iron, u, 3.817, 143.167, 4.72, 0.218, 2.23)
      b(bulb, u, 3.63, 143.327, 1.36, 0.076, 0.169)
      for (const d of [-1, 1]) {
        put(pole, 0xf4b835, u + d * 2.069, 0.45, 143.363, 0.165, 1.079, 0.165)
        put(pole, jet, u + d * 2.069, 0.664, 143.363, 0.17, 0.147, 0.17)
      }
    } else {
      b(0x534f4a, u, 5.49, 142.312, 2.78, 0.928, 0.198)
      for (let j = 0; j < 5; j++) b(0x898985, u, 5.134 + j * 0.172, 142.439, 2.94, 0.097, 0.137)
      b(0x605a4d, u, 1.098, 142.52, 1.53, 2.639, 0.308)
      b(0x295938, u, 2.658, 142.54, 0.927, 0.361, 0.132)
      b(ivory, u, 2.65, 142.637, 0.57, 0.079, 0.087)
    }
  }
  for (const q of [left, right]) {
    const first = q === left ? north : 84.5
    b(skin, q, 2.98, (first + 142.12) * 0.5, 0.342, 7.39, 142.12 - first)
    b(0x775147, q, 1.26, (first + 142.12) * 0.5, 0.421, 3.57, 142.12 - first)
    b(metal, q, 6.78, (first + 142.12) * 0.5, 0.68, 0.21, 142.12 - first)
    if (!safe) for (let i = first; i < 142; i += 1.23) b(0x888780, q, 4.83, i, 0.42, 3.39, 0.076)
  }
  b(skin, 109.7, 3.03, 86.32, 0.35, 7.312, 4.6)
  for (const [a, d, v] of [
    [left, 98, north],
    [103.5, 109.7, north],
    [109.7, right, 84.5],
  ]) {
    const w = d - a,
      u = (a + d) * 0.5
    b(0x9b8371, u, 3.69, v, w, 1.49, 0.29)
    b(0x693e39, u, -0.139, v, w, 1.05, 0.381)
    b(skin, u, 5.483, v, w, 2.52, 0.39)
    b(jet, u, 3.72, v - 0.564, w, 0.39, 1.463)
    b(0x99244a, u, 3.539, v - 0.523, w, 0.859, 0.695)
    const signs = Math.ceil(w / 9.5)
    for (let i = 0; i < signs; i++)
      b(i % 2 ? letters : title, a + ((i + 0.5) * w) / signs, 3.545, v - 0.91, w / signs - 0.16, 0.806, 0.137)
    b(0x726055, u, 0.11, v - 0.081, w, 0.788, 0.45)
    for (let n = 0; n < w; n += 2.75) {
      const m = Math.min(w - n, 2.75)
      b(jet, a + n, 1.542, v - 0.219, 0.097, 3.327, 0.169)
      b(windows, a + n + m * 0.5, 1.69, v - 0.295, m, 2.817, 0.062, 0, 0, 0, false)
      b(metal, a + n + m * 0.5, 2.691, v - 0.358, m - 0.108, 0.059, 0.079)
    }
    for (let n = 0.15; n < w; n += safe ? 0.95 : 0.42)
      b(0x848482, a + n, 5.487, v - 0.22, 0.049, 2.57, 0.099, 0, 0, 0, false)
    b(ivory, u, 6.811, v, w, 0.226, 0.678)
    for (let i = 1; i < w; i += 4) b(bulb, a + i, 3.517, v - 0.957, 0.713, 0.074, 0.13)
  }
  const entry = 100.75
  b(skin, entry, 5.055, north, 6.41, 3.29, 0.47)
  b(0x931f42, entry, 3.512, north - 0.29, 6.279, 0.873, 0.93)
  b(title, entry, 3.538, north - 0.861, 6.329, 0.839, 0.118)
  // Folded canopy over the glazed bar and reception.
  b(0xd3c8ae, entry, 5.904, 84.11, 27.2, 0.29, 10.39, 0, 0, 0.156)
  b(0x9d917c, entry, 6.713, 78.993, 27.39, 0.312, 0.27)
  b(0x605950, entry, 6.557, 79.016, 27.31, 0.136, 0.284)
  for (let i = -18; i <= 18; i++)
    b(0xa79f93, entry + i * 0.749, 5.728, 84.127, 0.108, 0.069, 10.346, 0, 0, 0.156)
  put(pole, ring, entry, 5.033, 79.772, 5.717, 0.518, 2.943, 0, 0, Math.PI / 2)
  b(logo, entry, 5.023, 79.493, 5.892, 2.975, 0.011)
  for (const q of [-1, 1]) {
    const x = entry + q * 11.31
    b(jet, x, 3.211, 80.34, 0.367, 6.422, 0.44)
    b(iron, x, 0.563, 80.34, 0.573, 1.189, 0.622)
    b(jet, entry + q * 2.773, 1.834, north, 0.127, 3.785, 0.388)
    b(0x932141, entry + q * 4.95, 1.84, north - 0.341, 0.72, 3.8, 0.212)
    for (let k = 0; k < 3; k++)
      b(bulb, entry + q * (2.878 + 3.56 * k), 5.71, 82.864, 0.113, 0.142, 4.61, 0, 0, 0.155)
  }
  for (let j = 0; j < 6; j++) {
    const u = left + 5 + j * 9.46
    b(0x88847a, u, 7.05, 118 + (j % 2) * 4, 5, 0.721, 3.2)
    b(0x434b52, u, 7.412, 118 + (j % 2) * 4, 4.66, 0.09, 2.73)
  }
  finish()
}
// This layer sits just behind the glazed facade, separate from the shell
// so the busy crowd and arcade machines can drop out of distant views.
function reception(parent) {
  const kit = scenery(parent, true)
  const { b, put, finish } = kit,
    entry = 100.75
  const bulb = new T.MeshBasicMaterial({ color: 0xffe5ac })
  const pay = label('RECEPTION', '#b62233', '#ffffff')
  const diner = label('DINER', '#0c5c68', '#ffecb6')
  for (const [a, d, v, sign] of [
    [79, 92.6, 94.4, pay],
    [112.7, 125, 94.8, diner],
  ]) {
    const w = d - a,
      u = (a + d) * 0.5
    b(jet, u, 0.531, v, w, 1.048, 1.12)
    b(0xbe3c2e, u, 0.54, v, w + 0.02, 0.798, 1.15)
    b(ivory, u, 1.11, v, w + 0.129, 0.128, 1.306)
    b(sign, u, 3.21, v, 4.1, 0.945, 0.149)
    for (let i = 0; i < 3; i++) {
      b(jet, a + 1.72 + i * 3.88, 1.51, v, 0.71, 0.477, 0.132)
      put(pole, iron, a + 1.72 + i * 3.88, 1.26, v, 0.096, 0.27, 0.097)
    }
    for (const s of [-1, 1]) b(iron, u + s * 1.62, 4.29, v, 0.047, 2.12, 0.044)
    b(0x3d3031, u, 1.741, v + 2.979, w, 3.671, 0.28)
    for (let n = 0; n < w - 0.18; n += 0.486) {
      for (let k = 0; k < 3; k++)
        if ((k + Math.round(n / 0.486)) % 2 === 1)
          b(ivory, a + n + 0.209, 0.269 + k * 0.251, v - 0.592, 0.482, 0.251, 0.043, 0, 0, 0, false)
    }
    if (sign === pay) {
      for (let j = 0; j < 6; j++) {
        b(iron, u, 0.434 + j * 0.319, v + 2.663, w, 0.069, 0.491)
        for (let i = 0; i < 26; i++) {
          const x = a + 0.44 + i * 0.498
          b((i + j) % 3 ? 0xb55045 : 0x6f9caf, x, 0.562 + j * 0.319, v + 2.661, 0.344, 0.161, 0.366)
          if (!safe) b(ivory, x, 0.523 + j * 0.319, v + 2.464, 0.329, 0.072, 0.059)
        }
      }
    } else {
      for (let k = 0; k < 3; k++) {
        const m = u + (k - 1) * 3.334
        b(jet, m, 2.539, v + 2.775, 3.184, 1.645, 0.192)
        b(k === 1 ? enamel : 0x3a6062, m, 2.559, v + 2.663, 3.063, 1.437, 0.063)
        for (let j = 0; j < 7; j++)
          b(ivory, m, 1.977 + j * 0.179, v + 2.618, 1.376 + (j % 4) * 0.291, 0.033, 0.031)
        b(metal, m, 0.909, v + 2.621, 2.573, 1.613, 0.425)
      }
    }
    for (let k = 0; k < 2; k++) visitor(kit, a + 2.09 + 3.9 * k, 0.016, v + 1.032, -0.236, false, true)
    visitor(kit, a + 2.511, 0.017, v - 1.127, Math.PI + 0.33)
    if (!safe) visitor(kit, a + 3.206, 0.017, v - 1.414, Math.PI - 0.119)
  }
  const gameSign = label('ARCADE', '#342364', '#ffd89e')
  const neon = [0xb9475d, 0x654eb4, 0x1b9192]
  for (const s of [-1, 1]) {
    const x = entry + s * 27.691
    for (let i = 0; i < 6; i++) {
      const v = 90.93 + i * 1.483,
        fill = neon[i % 3]
      b(jet, x, 1.032, v, 1.207, 2.222, 1.33)
      b(fill, x, 1.225, v, 1.295, 0.57, 1.351)
      b(jet, x - s * 0.693, 1.583, v, 0.114, 0.923, 1.181)
      b(gameSign, x - s * 0.709, 2.19, v, 0.113, 0.295, 1.237)
      b(iron, x - s * 0.66, 0.984, v, 0.728, 0.168, 1.219)
      put(orb, fill, x - s * 0.881, 1.162, v + 0.213, 0.141, 0.145, 0.139)
      for (let j = -2; j < 3; j++)
        b(
          j % 2 ? bulb : fill,
          x - s * 0.761,
          1.552 + 0.12 * Math.cos(j + i),
          v + j * 0.18,
          0.049,
          0.148,
          0.147,
        )
    }
  }
  for (let j = 0; j < 13; j++) {
    if (j === 6 || j === 7 || (safe && j % 3 !== 0)) continue
    const x = lanePos(j * 2) - 0.992
    visitor(kit, x + 0.517, 0.019, 103.174, Math.PI - 0.02, true)
    if (j % 2 === 1 && !safe) visitor(kit, x - 0.63, 0.015, 103.158, Math.PI + 0.29, true)
    b(0xd5a45e, x + 0.177, 0.901, 104.427, 0.381, 0.169, 0.421)
    put(pole, 0xd73844, x - 0.201, 0.933, 104.411, 0.143, 0.211, 0.143)
    put(pole, ivory, x - 0.201, 1.054, 104.411, 0.158, 0.026, 0.158)
  }
  finish()
}
export function leisure(scene) {
  let outer, shell, pins, course, lobby, backing, shopDetail, quays
  walls()
  plazaSolids(border)
  bankBarriers()
  quaySolids(border)
  pirateBounds(border)
  function create() {
    if (outer) return
    outer = group(scene, 1995.3, leisureY, 1434.3)
    outer.rotation.y = -angle
    frontage(outer)
    streetFurniture(outer)
    bankView(outer)
    quays = boardwalk(outer)
    shopDetail = plazaView(outer)
    backing = box(outer, 0x2b232c, 100.7, 1.6, 89.03, 56.94, 4.91, 0.19, false)
  }
  function inside() {
    create()
    if (!shell) {
      shell = bowlingInterior(outer)
      pins = rackView(shell)
      // The lane camera never looks outside. Exclude the live city and
      // sunlight, and keep the hall lit even at midnight.
      shell.traverse((obj) => obj.layers.enable(6))
      const fill = new T.HemisphereLight(0xffe0d8, 0xd180d3, 1.84)
      const key = new T.DirectionalLight(0xfff0cf, 1.91)
      key.target.position.set(100, 0, 122)
      key.position.set(102, 7, 119)
      key.layers.set(6)
      fill.layers.set(6)
      shell.add(fill, key, key.target)
    }
  }
  return {
    update(p) {
      const distance = Math.hypot(p.x - 2061, p.z - 1572)
      if (distance > (mobile ? 389 : 670)) {
        if (outer) outer.visible = false
        return
      }
      create()
      outer.visible = true
      const [u, v] = parkLocal(p.x, p.z)
      const d = Math.hypot(Math.max(0, Math.abs(u - 100.45) - 25.6), v - 88)
      const near = d < (mobile ? 34 : 47) || (u > 70 && u < 130 && v > 81 && v < 142)
      const putting = Math.hypot(u - 100, v - 70) < (mobile ? 155 : 263)
      if (putting) course ??= pirates(outer)
      if (course) course.hull.visible = putting
      if (near) {
        inside()
        if (!lobby) {
          lobby = group(outer)
          reception(lobby)
        }
      }
      if (lobby) lobby.visible = near && d < (mobile ? 29 : 37)
      if (shell) shell.visible = near
      backing.visible = !near
      pins?.detail(u > 64 && u < 137 && v > 78 && v < 142)
      shopDetail(u, v)
      quays(u, v)
    },
    golf() {
      create()
      course ??= pirates(outer)
      return playGolf(course)
    },
    play(lane, driver) {
      inside()
      return playBowling(lane, pins, driver)
    },
  }
}
