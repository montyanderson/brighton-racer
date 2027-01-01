import { windows } from './shopfront.js'
import * as T from 'three'
import { brandLabel, paintMark } from './frontage.js'
import { scenery, group, pole, tile, blob, canvas, label } from './art.js'
import { safe } from './device.js'
import { character } from './people.js'
import { parkPoint } from './deckPlan.js'
import { leisureY, gym, casino, chicken, burger } from './leisurePlan.js'
import { lantern } from './illumination.js'
const jet = 0x1e2630,
  ice = 0xece8d9,
  lead = 0x555c61,
  chrome = 0xa9b1b2,
  navy = 0x174e7a
const amber = 0xffb712,
  red = 0xbb1931
const glass = new T.MeshStandardMaterial({ color: 0x6a93a1, metalness: 0.45, roughness: 0.137 })
const lamp = new T.MeshBasicMaterial({ color: 0xffe3aa })
const ink = new T.MeshBasicMaterial({ color: 0x19252e })
const strip = new T.MeshBasicMaterial({ color: 0xb6efff })
const scarlet = new T.MeshBasicMaterial({ color: 0xef273a })
const gold = new T.MeshBasicMaterial({ color: 0xffbf10 })
export function plazaSolids(border) {
  for (const [pts, h] of [
    [gym, 9.36],
    [casino, 7.69],
  ]) {
    for (let i = 0; i < pts.length; i++) border(...pts[i], ...pts[(i + 1) % pts.length], h)
  }
  border(46, 47.86, 155, 47.86, 6.09)
  for (const [i, p] of burger.entries()) {
    const next = burger[(i + 1) % burger.length]
    if (i !== 12) border(...p, ...next, 4.54)
    else {
      border(...p, 226, 72.5, 4.54)
      border(223.1, 72.5, ...next, 4.54)
      border(223.1, 72.5, 226, 72.5, 3.12, true)
    }
  }
  for (const [i, p] of chicken.entries())
    if (i !== 2) border(...p, ...chicken[(i + 1) % chicken.length], 5.44)
  border(48.3, 60.6, 60.4, 60.64, 5.44)
  border(63.1, 60.64, 75.3, 60.69, 5.44)
  border(60.4, 60.64, 63.1, 60.64, 3.09, true)
  border(52, 70.17, 71.5, 70.17, 1.24)
  border(218.8, 79.91, 226.18, 79.91, 1.24)
  border(226.18, 79.91, 226.18, 95.64, 2.9)
  border(240.34, 72.51, 240.62, 72.51, 6.8)
  for (const [u, v] of tables) border(u - 0.72, v, u + 0.72, v, 1.03)
}

// Static customers share the same clothing and proportions as the street
// crowd. Bake their individual poses into the venue's instance batches.
const pos = new T.Vector3(),
  q = new T.Quaternion(),
  rot = new T.Euler(),
  scale = new T.Vector3()
export function visitor({ put }, x, y, z, a, sit = false, work = false) {
  const p = character()
  p.g.position.set(x, y, z)
  p.g.rotation.y = -a
  if (sit) {
    p.chest.parent.position.y = 0.548
    p.chest.rotation.x = -0.179
    for (const { hip, knee, elbow, shoulder } of p.limbs) {
      hip.rotation.x = 1.52
      knee.rotation.x = -1.428
      shoulder.rotation.x = 0.397
      elbow.rotation.x = 0.727
    }
  } else {
    p.limbs[1].shoulder.rotation.x = work ? 0.327 : 0.05
    p.limbs[1].elbow.rotation.x = work ? 1.208 : 0.682
    p.chest.rotation.x = work ? -0.12 : -0.039
  }
  p.head.rotation.y = 0.188 * Math.sin(x * 3)
  p.g.updateMatrixWorld()
  for (const part of p.parts) {
    if (safe && part.range < 21) continue
    part.node.matrixWorld.decompose(pos, q, scale)
    rot.setFromQuaternion(q, 'YXZ')
    put(part.geo, part.color, pos.x, pos.y, pos.z, scale.x, scale.y, scale.z, rot.y, rot.z, rot.x, false)
  }
  put(tile, blob, x, y + 0.026, z, 1.21, 1, 1.12, 0, 0, 0, false)
}
function plate(w, h, paint) {
  return new T.MeshBasicMaterial({ map: canvas(w, h, paint), toneMapped: false })
}
function capRoof({ b }, a, d, v, V, base, rise, colour) {
  const w = d - a,
    centre = (a + d) / 2,
    z = (v + V) / 2,
    r = (V - v) / 2,
    step = r / 10
  b(colour, centre, base + 0.19, z, w, 0.5, r * 2)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const a = (10 - j) * 0.1,
        c = (9 - j) * 0.1
      const y = rise * Math.sqrt(1 - a * a),
        Y = rise * Math.sqrt(1 - c * c)
      const tilt = Math.atan2(Y - y, step)
      b(
        colour,
        centre,
        base + (y + Y) * 0.5,
        z + (j - 9.5) * step * s,
        w,
        0.17,
        Math.hypot(Y - y, step) + 0.029,
        0,
        0,
        -tilt * s,
      )
      for (const side of [-1, 1]) {
        b(
          0x979894,
          centre + side * (w * 0.5 - 0.16),
          base + (y + Y) * 0.245,
          z + (j - 9.5) * step * s,
          0.28,
          (y + Y) * 0.52,
          step + 0.02,
        )
        b(
          chrome,
          centre + side * w * 0.5,
          base + (y + Y) * 0.5,
          z + (j - 9.5) * step * s,
          0.19,
          0.244,
          Math.hypot(Y - y, step) + 0.06,
          0,
          0,
          -tilt * s,
        )
      }
    }
  }
}
function cinema({ b, put }) {
  const blue = 0x285693
  const c = 100.3
  // The cinema fills the blue lower storeys beneath the two open car decks.
  for (const [a, d] of [
    [46, c - 8],
    [c + 8, 155],
  ]) {
    const u = (a + d) / 2
    b(blue, u, 2.61, 47.411, d - a, 6.71, 0.53)
    b(0x233747, u, 0.049, 47.65, d - a, 1.26, 0.315)
    for (let x = a + 0.31; x < d; x += safe ? 4.31 : 2.17)
      b(0x22477e, x, 2.806, 47.695, 0.046, 6.17, 0.082, 0, 0, 0, false)
  }
  b(0xeee6cd, 100.5, 6.08, 47.49, 109.6, 0.276, 0.776)
  b(jet, c, 2.573, 47.302, 16.1, 6.67, 0.33)
  for (let i = -4; i <= 4; i++) {
    const u = c + i * 1.766
    b(0x2a4d67, u, 2.786, 47.53, 1.703, 5.07, 0.13)
    b(0x573146, u, 1.92, 47.649, 1.719, 3.053, 0.051)
    b(0xe06931, u, 1.879, 47.693, 1.15, 1.62, 0.079)
    b(ink, u, 1.988, 47.734, 0.882, 1.352, 0.026)
    b(0x111920, u + 0.852, 2.765, 47.837, 0.092, 5.47, 0.317)
    b(glass, u, 4.573, 47.657, 1.62, 1.465, 0.106)
    b(0x165792, u, 1.213, 47.785, 1.59, 2.862, 0.082)
    b(glass, u, 1.302, 47.842, 1.421, 2.396, 0.079)
    b(strip, u, 2.265, 47.894, 1.426, 0.034, 0.023)
    b(ice, u, 1.159, 47.91, 1.411, 0.057, 0.077)
    b(chrome, u + 0.467, 1.285, 47.91, 0.063, 0.479, 0.071)
  }
  b(0x143258, c, 3.42, 48.89, 20, 0.302, 2.74)
  b(0x1a3553, c, 3.91, 50.11, 19.98, 0.99, 0.22)
  b(scarlet, c, 3.236, 50.11, 19.96, 0.064, 0.115)
  b(strip, c, 4.499, 50.13, 20, 0.047, 0.091)
  for (const x of [c - 9.47, c + 9.47]) {
    put(pole, navy, x, 1.218, 49.77, 0.19, 4.27, 0.19)
    for (let y = 0.49; y < 2.79; y += 1.48) put(pole, chrome, x, y, 49.77, 0.218, 0.062, 0.218)
  }
  const title = plate(1024, 165, (g, w, h) => {
    g.fillStyle = '#142339'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#ec2632'
    for (let i = 0; i < 4; i++) {
      g.beginPath()
      for (let j = 0; j < 10; j++) {
        const a = j * Math.PI * 0.2 - Math.PI / 2,
          r = (j % 2 ? 18 : 42) + i * 5
        g.lineTo(90 + i * 16 + Math.cos(a) * r, 84 + Math.sin(a) * r)
      }
      g.fill()
    }
    g.fillStyle = 'white'
    g.textBaseline = 'middle'
    g.font = 'bold 147px Arial'
    g.fillText('cineworld', 222, 84, 764)
  })
  paintMark('Cineworld', title.map.image.getContext('2d'), title.map, '#142339', 512, 82.5, 1024, 165, 7.7 / 1.131)
  b(title, c, 3.931, 50.28, 7.7, 1.131, 0.213)
  for (const x of [65, 80, 122, 137]) {
    put(pole, 0x202739, x, 3.35, 47.748, 3.151, 0.21, 3.151, 0, 0, Math.PI / 2)
    b(title, x, 3.34, 47.924, 2.891, 0.446, 0.086)
  }
  for (const [x, bg, top, sub] of [
    [85, '#5e2137', 'MOON', 'AT SEA'],
    [88, '#1b4960', 'WEST', 'PIER'],
    [112, '#643418', 'HIGH', 'TIDE'],
    [115, '#164745', 'THE LAST', 'REEL'],
  ]) {
    b(jet, x, 1.915, 47.89, 1.69, 2.493, 0.19)
    b(
      plate(240, 360, (g, w, h) => {
        const gradient = g.createLinearGradient(0, 0, 0, h)
        gradient.addColorStop(0, bg)
        gradient.addColorStop(1, '#101229')
        g.fillStyle = gradient
        g.fillRect(0, 0, w, h)
        g.fillStyle = '#fbad67'
        g.beginPath()
        g.arc(115, 128, 62, 0, Math.PI * 2)
        g.fill()
        g.fillStyle = '#131e2e'
        for (let j = 0; j < 20; j++) g.fillRect(j * 13, 147 + 37 * Math.sin(j * 0.4), 13, 93)
        g.fillStyle = 'ivory'
        g.textAlign = 'center'
        g.font = 'bold 46px Georgia'
        g.fillText(top, w / 2, 264, 215)
        g.fillText(sub, w / 2, 318)
      }),
      x,
      1.916,
      48.019,
      1.49,
      2.278,
      0.035,
    )
  }
  for (let i = 0; i < 12; i++) b(lamp, c - 8.53 + i * 1.55, 3.231, 49.51, 0.717, 0.051, 0.057)
  lantern(...parkPoint(c, 49.3), leisureY, 3.33)
}
function club(kit) {
  const { b, put } = kit
  const grey = 0x9e9b91,
    ivory = 0xe6e0d2
  const sign = brandLabel('David Lloyd', 'David Lloyd', '#2a3845', '#fff4e0', 'italic 76px Georgia')
  b(grey, 40.21, 3.17, 112.7, 46.49, 7.56, 54.45)
  capRoof(kit, 16.73, 63.63, 85.02, 140.27, 6.86, 3.25, ivory)
  for (const v of [85.41, 140.02]) {
    const s = v < 100 ? -1 : 1
    b(0x796452, 40.22, 0.87, v, 46.47, 2.78, 0.52)
    b(0xc8c4b9, 40.22, 5.321, v, 46.59, 3.43, 0.41)
    for (let x = 17; x < 64; x += 5.78) {
      b(ivory, x, 3.29, v + 0.39 * s, 0.364, 7.31, 0.46)
      if (x > 60) continue
      for (const h of [0.118, 1.59, 3.17, 4.73, 6.24])
        b(0xdfdacc, x + 2.72, h, v + 0.23 * s, 5.68, 0.126, 0.087)
      if (v < 90 || x < 33)
        for (let i = 1; i <= 3; i++) {
          b(0x494c4c, x + i * 1.61, 2.417, v + 0.314 * s, 1.49, 2.633, 0.164)
          b(glass, x + i * 1.61, 2.424, v + 0.398 * s, 1.341, 2.451, 0.046)
          b(ice, x + i * 1.61, 2.864, v + 0.44 * s, 1.401, 0.071, 0.058)
        }
    }
  }
  for (const [x, s] of [
    [16.8, -1],
    [63.5, 1],
  ]) {
    for (let i = 0; i < 9; i++) {
      const v = 88.5 + i * 6.02
      b(0xe0dace, x, 3.13, v - 2.78, 0.45, 7.366, 0.367)
      for (let h = 0.46; h < 6.98; h += 1.46) b(ivory, x, h, v, 0.421, 0.114, 5.98)
      if (i % 2 === 1)
        for (let j = 0; j < 3; j++) b(glass, x + s * 0.24, 3.271, v + j * 1.491 - 1.53, 0.16, 2.47, 1.361)
    }
  }
  b(jet, 34, 2.06, 84.7, 10.61, 4.38, 0.98)
  b(glass, 34, 1.53, 84.13, 8.41, 3.061, 0.258)
  for (let x = 30; x <= 38; x += 1.96) b(ivory, x, 1.539, 83.93, 0.119, 3.186, 0.278)
  b(0xddddcf, 34, 3.693, 82.24, 13.31, 0.431, 6.15)
  for (const x of [28, 40]) put(pole, 0xd1cbba, x, 1.821, 79.807, 0.244, 3.84, 0.244)
  b(sign, 34, 5.181, 84.29, 8.83, 2.129, 0.494)
  b(sign, 16.39, 5.38, 98, 0.336, 1.93, 7.93)
}
function formerCasino(kit) {
  const { b, put } = kit
  b(0xa5948e, 166.27, 2.87, 113.91, 50.113, 6.956, 51.81)
  capRoof(kit, 140.85, 191.71, 87.23, 140.26, 6.071, 2.61, 0xaaa8a4)
  for (let x = 141.53; x < 191; x += 4.93) {
    b(0xd1cfc3, x, 2.933, 87.43, 0.433, 6.449, 0.621)
    b(0x696470, x + 2.43, 2.79, 87.96, 4.43, 5.71, 0.24)
    for (let j = 0; j < 3; j++) b(0x223546, x + 1.04 + j * 1.392, 2.575, 87.709, 1.274, 4.96, 0.134)
    for (let j = 0; j < 4; j++) b(0x7d8285, x + 2.46, 1.256 + j * 1.276, 87.614, 4.91, 0.067, 0.134)
    if (x > 159 && x < 170) continue
    b(0xa69685, x + 2.46, 1.396, 87.51, 4.43, 3.244, 0.124)
    for (let j = 0; j < 4; j++) b(0x897667, x + 0.586 + j * 1.201, 1.396, 87.436, 0.049, 3.244, 0.081)
  }
  for (let i = 0; i < 19; i++) b(0xbdb9b4, 166.51, 4.85, 85.29 + i * 0.171, 12.82, 0.113, 0.204, 0, 0, -0.167)
  for (const x of [160.33, 172.67]) {
    put(pole, chrome, x, 2.34, 85.47, 0.13, 4.91, 0.13)
    b(chrome, x, 4.673, 86.55, 0.154, 0.194, 2.626)
  }
  // The former Rendezvous space has closed. Leave the old backplate and
  // boarded bays in place without inventing an open venue or a tenant.
  b(0x504f5a, 166.5, 5.72, 87.15, 13.74, 1.851, 0.339)
  for (let i = -6; i <= 6; i++) b(0x67646a, 166.5 + i * 0.917, 5.745, 86.96, 0.617, 0.911, 0.041)
  for (const x of [141.2, 191.43])
    for (let v = 91; v < 141; v += 5.416) {
      b(0xccc5b7, x, 3.02, v - 2.54, 0.617, 6.83, 0.261)
      b(0x4e565c, x, 2.44, v, 0.438, 5.91, 4.929)
      b(0x797981, x, 1.59, v, 0.461, 4.1, 4.62)
    }
  for (let i = 0; i < 6; i++) {
    b(0xa7a2a0, 146 + i * 8.2, 3.08, 139.86, 7.361, 6.381, 0.281)
    b(0x696361, 146 + i * 8.2, 1.69, 140.052, 3.69, 3.91, 0.142)
  }
}
export function plazaView(parent) {
  const left = scenery(parent, true),
    middle = scenery(parent, true),
    right = scenery(parent, true)
  const courts = [group(parent), group(parent)]
  left.seats = scenery(courts[0], true)
  right.seats = scenery(courts[1], true)
  club(left)
  chickenShop(left)
  restaurant(right)
  right.finish()
  formerCasino(middle)
  cinema(middle)
  left.finish()
  middle.finish()
  left.seats.finish()
  right.seats.finish()
  return (u, v) => {
    courts[0].visible = Math.hypot(u - 62, v - 68) < 46
    courts[1].visible = Math.hypot(u - 224, v - 87) < 44
  }
}

const tables = [
  [51.2, 63.22],
  [55.1, 63.22],
  [56.14, 66.53],
  [67.94, 63.2],
  [71.42, 63.2],
  [70.62, 66.56],
  [221.07, 75.25],
  [227.88, 75.25],
  [229.28, 85.97],
  [229.28, 89.93],
  [229.28, 93.69],
]
function booths(kit, start, end) {
  const { b, put } = kit
  for (let i = start; i < end; i++) {
    const [x, z] = tables[i]
    b(0xd89e5d, x, 0.782, z, 0.827, 0.091, 1.131)
    put(pole, jet, x, 0.388, z, 0.101, 0.761, 0.101)
    for (const s of [-1, 1]) {
      b(0x423537, x + s * 0.91, 0.196, z, 0.582, 0.491, 1.21)
      b(0xa63631, x + s * 0.91, 0.494, z, 0.604, 0.142, 1.19)
      b(0x70322a, x + s * 1.238, 0.795, z, 0.186, 0.721, 1.204, 0, s * 0.088)
      if ((i + s + 4) % 3 === 1 && !safe)
        visitor(kit.seats, x + s * 0.922, 0.016, z + 0.055, -Math.PI * 0.5 * s, true)
    }
    if (i % 2 === 1) {
      b(0x943525, x, 0.838, z, 0.388, 0.038, 0.471)
      put(pole, red, x + 0.114, 0.939, z + 0.163, 0.117, 0.184, 0.117)
      put(pole, ice, x + 0.114, 1.034, z + 0.163, 0.139, 0.02, 0.139)
      b(0xe6b97a, x - 0.062, 0.889, z - 0.036, 0.197, 0.069, 0.188)
    }
    b(0xb59865, x, 2.88, z, 0.661, 0.221, 0.67)
    b(lamp, x, 2.747, z, 0.568, 0.052, 0.571)
    b(jet, x, 3.277, z, 0.033, 0.771, 0.033)
  }
}
function menu(cola) {
  return plate(832, 320, (g, w, h) => {
    g.fillStyle = cola ? '#292823' : '#faf4eb'
    g.fillRect(0, 0, w, h)
    g.textAlign = 'center'
    const names = cola ? ['Big Mac', 'Fries', 'Cold drinks'] : ['Zinger', 'Bargain Bucket', 'Hot Wings']
    for (let i = 0; i < 3; i++) {
      const x = ((i + 0.5) * w) / 3
      g.fillStyle = cola ? '#ffc530' : '#b11224'
      g.font = 'bold 36px Arial'
      g.fillText(names[i], x, 57, 255)
      if (i === 0) {
        g.fillStyle = '#e9a540'
        g.beginPath()
        g.arc(x, 163, 79, Math.PI, 2 * Math.PI)
        g.fill()
        for (const [k, c] of ['#347545', '#6b3419', '#f7e160', '#884323', '#dfa13e'].entries()) {
          g.fillStyle = c
          g.fillRect(x - 79 - (k % 2) * 6, 160 + k * 17, 159 + 12 * (k % 2), 17)
        }
      } else {
        for (let k = 0; k < 15; k++) {
          g.fillStyle = cola ? '#ffbd3d' : '#b57238'
          g.fillRect(x - 59 + k * 7, 115 + Math.sin(k * 5.6) * 23, 12, 92)
        }
        g.fillStyle = '#b6212c'
        g.fillRect(x - 64, 160, 128, 81)
        g.fillStyle = '#fcf5e8'
        g.font = 'bold 47px Georgia'
        g.fillText(cola ? 'M' : 'KFC', x, 219)
      }
      g.fillStyle = cola ? 'white' : '#21222a'
      g.fillRect(x - 84, 281, 168, 6)
      g.fillRect(x - 62, 294, 124, 5)
    }
  })
}
function counter(kit, u, v, w, food) {
  const { b, put } = kit
  b(0x2a2726, u, 0.441, v, w, 1.172, 1.241)
  b(0xdfceb5, u, 1.048, v, w + 0.179, 0.134, 1.37)
  b(food ? 0xceac76 : red, u, 0.548, v - 0.633, w - 0.153, 0.811, 0.056)
  const n = Math.round(w / 2.7)
  for (let i = 0; i < n; i++) {
    const x = u - w * 0.5 + ((i + 0.5) * w) / n
    b(jet, x, 1.41, v, 0.738, 0.469, 0.112, 0, 0, -0.24)
    b(lead, x, 1.256, v, 0.111, 0.323, 0.131)
    b(food ? 0xe6ac26 : ice, x + 0.537, 1.382, v - 0.533, 0.243, 0.517, 0.076)
    if (i % 2 === 0) visitor(kit.seats, x + 0.17, 0.019, v + 1.09, 0, false, true)
  }
  const chart = menu(food)
  for (let d = -1; d <= 1; d += 2) {
    b(jet, u + d * w * 0.241, 2.616, v + 2.19, w * 0.45, 1.439, 0.22)
    b(chart, u + d * w * 0.241, 2.625, v + 2.062, w * 0.43, 1.321, 0.059)
  }
  b(0x725a4a, u, 1.71, v + 2.636, w, 3.763, 0.367)
  for (let j = -1; j <= 1; j++) {
    const x = u + j * 1.96
    b(0xb2b9bd, x, 0.886, v + 2.148, 1.57, 1.63, 0.521)
    b(0x1a2427, x, 1.297, v + 1.841, 1.439, 0.628, 0.096)
    b(lamp, x, 1.594, v + 1.81, 1.191, 0.049, 0.188)
    for (let k = -2; k <= 2; k++) put(pole, amber, x + k * 0.232, 1.143, v + 1.776, 0.173, 0.129, 0.161)
  }
}
function chickenShop(kit) {
  const { b } = kit
  const burgundy = 0xa21323
  b(0xb19d88, 61.73, -0.142, 67.9, 27.04, 0.284, 14.55)
  b(jet, 61.73, 3.772, 67.93, 27.19, 0.262, 14.77)
  b(0x847e71, 61.73, 4.94, 67.93, 27.12, 0.371, 14.74)
  b(0x7b4739, 61.73, 1.987, 75.12, 27.19, 5.768, 0.241)
  for (const x of [48.26, 75.26]) {
    b(0x895044, x, 2.091, 67.904, 0.283, 5.797, 14.53)
    b(0xcfbfaf, x, 4.271, 67.91, 0.441, 1.597, 14.61)
    const s = x < 60 ? -1 : 1
    for (let i = 0; i < 4; i++) {
      b(jet, x + s * 0.163, 1.912, 61.62 + i * 2.56, 0.163, 2.802, 2.255)
      b(glass, x + s * 0.26, 1.901, 61.62 + i * 2.56, 0.081, 2.578, 2.022)
      b(windows, x + s * 0.33, 1.901, 61.62 + i * 2.56, 0.039, 2.578, 2.022, 0, 0, 0, false)
    }
  }
  for (const [x, d] of [
    [48.3, 60.4],
    [63.1, 75.3],
  ]) {
    const w = d - x,
      m = x + w * 0.5
    b(0x794639, m, -0.009, 60.66, w, 1.278, 0.312)
    b(windows, m, 1.994, 60.69, w, 2.869, 0.068, 0, 0, 0, false)
    b(jet, m, 2.792, 60.66, w, 0.093, 0.168)
    for (let n = 0; n <= 5; n++) {
      b(0x242931, x + (n * w) / 5, 1.857, 60.66, 0.138, 3.81, 0.169)
    }
    b(0x252624, m, 3.32, 60.05, w, 0.169, 1.479)
    b(burgundy, m, 3.242, 59.376, w, 0.278, 0.17)
    for (let n = 1; n < 8; n++) {
      b(ice, m, 4.07, 60.691 + n * 0.149, w + 0.074, 0.21, 0.257, 0, 0, -0.52)
    }
  }
  b(red, 61.75, 4.231, 60.562, 27.27, 1.758, 0.478)
  b(ice, 61.75, 5.118, 60.52, 27.41, 0.192, 0.644)
  b(burgundy, 61.75, 3.981, 60.131, 6.69, 2.41, 1.192)
  const sign = brandLabel([0, 0, 0, 0, 'KFC', 'fast_food', 'The Waterfront', '49'], 'KFC', '#fcfaf5', '#bd1223', 'italic 900 116px Georgia', 320, 150)
  b(sign, 61.75, 4.118, 59.47, 4.116, 1.971, 0.289)
  b(ice, 61.75, 2.987, 59.722, 6.85, 0.103, 1.936)
  for (const u of [50.144, 73.356]) {
    for (let i = -3; i <= 3; i++) b(i % 2 ? ice : red, u + i * 0.57, 4.26, 60.197, 0.567, 1.618, 0.248)
  }
  for (let i = 0; i < 5; i++) b(lamp, 51.554 + i * 5.05, 3.471, 66.58, 0.117, 0.087, 9.11)
  booths(kit, 0, 6)
  counter(kit, 61.75, 70.17, 19.51, false)
  for (const x of [58.77, 64.77]) {
    b(0xefebe2, x, 0.998, 65.51, 0.88, 2.18, 0.383)
    b(jet, x, 1.439, 65.291, 0.755, 1.147, 0.152)
    b(menu(false), x, 1.438, 65.191, 0.618, 0.839, 0.071)
  }
  lantern(...parkPoint(61.76, 59.6), leisureY, 3.19)
}
function arches({ b }, u, y, v, w, yaw = 0) {
  const c = Math.cos(yaw),
    s = -Math.sin(yaw)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const a = (Math.PI * (i + 0.5)) / 16
      const x = w * (side * 0.247 + Math.cos(a) * 0.226)
      const h = 0.673 * w
      b(
        gold,
        u + x * c,
        y + Math.sin(a) * h,
        v + x * s,
        0.084 * w,
        Math.hypot(0.226 * w * Math.sin(a), h * Math.cos(a)) * 0.214,
        0.078 * w,
        yaw,
        Math.atan2(0.226 * w * Math.sin(a), h * Math.cos(a)),
      )
    }
  }
}
function restaurant(kit) {
  const { b, put } = kit,
    edge = 0x333632,
    brick = 0x6c503f
  // The asymmetric plan of the drive-through leaves a recessed serving bay
  // and a clipped south-east corner at the turn.
  for (const [i, [a, v]] of burger.entries()) {
    const [u, z] = burger[(i + 1) % burger.length],
      x = (a + u) * 0.5,
      m = (v + z) * 0.5
    const w = Math.hypot(u - a, z - v) + 0.091,
      ry = -Math.atan2(z - v, u - a)
    if (i !== 12) {
      b(0x554838, x, 0.146, m, w, 1.292, 0.249, ry)
      if (i < 2 || i === 4 || i === 6 || i === 13) {
        b(brick, x, 1.99, m, w, 2.702, 0.178, ry)
        if (!safe)
          for (let j = -1.2; j < w * 0.5; j += 0.352)
            b(0x997759, x + j * Math.cos(ry), 1.99, m - j * Math.sin(ry), 0.037, 2.703, 0.218, ry)
      } else b(windows, x, 1.923, m, w, 2.609, 0.058, ry, 0, 0, false)
      for (let j = 0; j < Math.ceil(w / 2.39); j++) {
        const r = w * (j / Math.ceil(w / 2.39) - 0.5)
        b(edge, x + r * Math.cos(ry), 1.837, m - r * Math.sin(ry), 0.138, 3.579, 0.229, ry)
      }
      b(edge, x, 2.653, m, w, 0.119, 0.174, ry)
    }
    b(0x2a302e, x, 3.316, m, w + 0.331, 0.371, 0.821, ry)
    b(0x474b43, x, 3.969, m, w + 0.427, 1.267, 0.492, ry)
    b(chrome, x, 4.611, m, w + 0.471, 0.117, 0.574, ry)
  }
  for (const [x, z, w, d] of [
    [224.5, 76.86, 12, 8.8],
    [223.42, 82.73, 14, 2.992],
    [224.44, 89.57, 16.17, 10.758],
    [224.24, 96.68, 12.051, 3.631],
    [221.37, 100.394, 3.535, 4.076],
    [226, 98.472, 5.3, 4.24],
  ]) {
    b(0xbdb19a, x, -0.143, z, w, 0.306, d)
    b(0x313632, x, 3.79, z, w + 0.102, 1.27, d + 0.06)
  }
  b(0x302f29, 222.47, 1.479, 90.02, 7.432, 3.398, 15.921)
  b(0x675446, 226.18, 1.502, 89.04, 0.272, 3.742, 15.716)
  for (const x of [220.78, 228.21]) {
    b(0x8a6746, x, 0.192, 72.55, 4.668, 1.127, 0.213)
    b(windows, x, 1.981, 72.55, 4.621, 2.59, 0.078, 0, 0, 0, false)
    for (let i = -1; i <= 1; i++) b(jet, x + i * 2.233, 1.687, 72.521, 0.138, 3.337, 0.221)
    b(edge, x, 2.716, 72.55, 4.711, 0.101, 0.149)
  }
  const sign = label('McDonald’s', '#2a302e', '#fffceb', 'bold 92px Arial', 612, 134)
  b(sign, 224.536, 3.957, 72.139, 7.224, 1.419, 0.181)
  b(sign, 232.889, 3.957, 89.517, 0.181, 1.312, 6.421)
  b(sign, 216.021, 3.957, 88.093, 0.181, 1.312, 6.421)
  arches(kit, 230.654, 3.461, 76, 1.876, Math.PI / 2)
  for (const x of [220.3, 224.5, 228.7]) b(lamp, x, 3.117, 76.48, 0.093, 0.076, 6.49)
  booths(kit, 6, 11)
  counter(kit, 222.525, 79.91, 7.177, true)
  // Double sided totem, a menu and intercom on the driver's right, and an
  // open serving window on the other side of the building.
  put(pole, jet, 240.47, 3.634, 72.51, 0.36, 7.94, 0.36)
  b(0x242c26, 240.47, 7.146, 72.51, 3.067, 2.88, 0.527)
  for (let s of [-1, 1]) arches(kit, 240.47, 6.414, 72.51 + 0.272 * s, 2.452)
  b(label('DRIVE THRU', '#a4131a', '#fff9ed'), 240.47, 5.729, 72.51, 3.151, 0.731, 0.71)
  for (const [x, v, d, title] of [
    [232.739, 85.53, 1, 'ORDER'],
    [216.324, 88.63, -1, 'COLLECT'],
  ]) {
    const sign = label(title, '#28332c', '#fffdef')
    b(amber, x + d * 0.514, 2.971, v, 1.819, 0.239, 4.292)
    b(sign, x + d * 1.394, 2.566, v, 0.121, 0.671, 2.836)
    b(edge, x + d * 0.179, 1.481, v, 0.368, 2.97, 3.699)
    b(jet, x + d * 0.378, 1.546, v, 0.111, 1.65, 3.301)
    if (d === 1) {
      b(menu(true), x + 0.467, 1.515, v, 0.128, 1.487, 3.071)
      put(pole, lead, x + 0.72, 0.722, v + 1.894, 0.192, 1.5, 0.192)
      b(edge, x + 0.772, 1.243, v + 1.899, 0.278, 0.694, 0.419)
      b(gold, x + 0.922, 1.462, v + 1.899, 0.025, 0.074, 0.372)
    } else {
      b(0x473227, x + 0.676, 1.481, v, 0.619, 2.492, 4.321)
      b(0x3c3025, x - 0.544, 0.269, v, 1.133, 1.384, 3.363)
      b(0x865741, x - 0.663, 1.013, v, 1.226, 0.141, 3.373)
      b(0xdbb276, x - 0.992, 1.271, v + 0.412, 0.238, 0.443, 0.31)
      b(0xf2dc9c, x - 0.991, 1.52, v + 0.412, 0.194, 0.07, 0.333)
      visitor(kit.seats, x - 0.617, 0.001, v - 0.25, -Math.PI / 2, false, true)
    }
    lantern(...parkPoint(x + 0.85 * d, v), leisureY, 2.89)
  }
}
