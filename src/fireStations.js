import * as T from 'three'
import { venueSign } from './frontage.js'
import { canvas, cube, pole, orb, label } from './art.js'
import { mobile, safe } from './device.js'
import { sides, drum } from './siteKit.js'

const stone = 0xe3d6c0,
  sash = 0xece7da,
  weather = 0x77736e,
  blue = 0x354856,
  black = 0x21262a
const red = 0xb21529,
  steel = 0x8c9695,
  brown = 0x724734,
  lamp = 0xffecb4
const signs = new Map()
const sign = (name, bg, fg) => {
  if (!signs.has(name)) {
    const material = label(name, bg, fg, 'bold 81px Arial', 1024, 128)
    // The three buildings share one East Sussex Fire & Rescue Service crest.
    const aspect = name.startsWith('PRESTON') ? 19.51 : name.startsWith('HOVE') ? 11.02 : 12.2
    venueSign(material.map, 'Preston Circus Fire Station', {
      board: bg, ink: fg, title: name
    }, 0, 0, 1024, 128, aspect)
    signs.set(name, material)
  }
  return signs.get(name)
}
// Local façade axes along a wall. At the circus the front wraps around
// three different bearings before it reaches the round entrance.
function run(kit, x = 0, z = 0, a = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  function put(g, m, u, y, v, w, h, d, ry = 0, rz = 0, rx = 0) {
    kit.put(g, m, x + c * u - s * v, y, z + s * u + c * v, w, h, d, ry - a, rz, rx)
  }
  const b = (...p) => put(cube, ...p)
  return { put, b }
}

let glass
function panels() {
  if (glass) return glass
  // A streak of sky over a dark appliance hall. The truck behind the
  // panels is picked out in the bottom half of the glazing.
  const map = canvas(256, 256, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#33424b')
    grad.addColorStop(0.4, '#778692')
    grad.addColorStop(0.71, '#454d56')
    grad.addColorStop(1, '#1f272e')
    g.fillStyle = grad
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#21252f99'
    for (const x of [0, 235, 169, 81]) g.fillRect(x, 17, 12, 183)
    g.fillStyle = '#d9e1da98'
    for (const x of [19, 97, 173]) g.fillRect(x, 16, 58, 5)
    g.fillStyle = '#7d242c'
    g.fillRect(26, 93, 204, 166)
    g.fillStyle = '#253341'
    g.fillRect(32, 103, 192, 91)
    g.fillStyle = '#3167a2'
    g.fillRect(49, 85, 153, 8)
    g.fillStyle = '#d1ad5c'
    g.fillRect(36, 202, 182, 7)
    g.fillStyle = '#bacee238'
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(256, 0)
    g.lineTo(256, 117)
    g.lineTo(0, 190)
    g.fill()
  })
  glass = new T.MeshStandardMaterial({ map, metalness: 0.24, roughness: 0.28 })
  return glass
}

function door({ b }, u, w, h, frame = red, open = false, v = 0) {
  if (open) {
    b(frame, u, h - 0.075, v - 0.035, w, 0.17, 0.26)
    b(black, u, h - 0.173, v - 0.067, w - 0.085, 0.055, 0.168)
    return
  }
  const low = frame === red && h < 4.5 ? 1.52 : 0.73
  b(black, u, (h - 0.31) / 2, v + 0.042, w + 0.21, h + 0.31, 0.081)
  b(red, u, low / 2 - 0.12, v + 0.104, w, low + 0.24, 0.066)
  b(panels(), u, (h + low) * 0.5, v + 0.11, w, h - low, 0.067)
  for (const s of sides) b(frame, u + s * (w / 2 - 0.045), h * 0.5, v + 0.146, 0.092, h, 0.083)
  for (let i = 1; i < 4; i++)
    b(frame, u + w * (i / 4 - 0.5), (h + low) * 0.5, v + 0.17, 0.078, h - low, 0.087)
  for (let i = 0; i <= 5; i++) b(frame, u, low + (i * (h - low)) / 5, v + 0.17, w, 0.091, 0.088)
  if (safe) return
  for (let i = 0; i < 6; i++) b(0x871e26, u, (low * (i + 0.1)) / 6, v + 0.14, w, 0.023, 0.019)
  for (const s of sides) {
    b(0x581820, u + s * w * 0.28, 0.83, v + 0.166, 0.26, 0.054, 0.082)
    b(steel, u + s * w * 0.28, 0.853, v + 0.217, 0.182, 0.025, 0.041)
  }
}

// A lit walk-in bay. Keep the floor clear across the entire physical
// opening, including the turning space either side of a crew cab.
function workshop({ b, put }, { bay: { width: w, depth: d, lintel: h } }) {
  b(0x615d53, 0, h + 0.067, -d / 2, w + 0.22, 0.19, d)
  b(0x625a4d, 0, h / 2 - 0.4, -d - 0.038, w + 0.04, h + 0.8, 0.132)
  b(0x304452, 0, 1.04, -d + 0.063, w, 2.08, 0.136)
  b(red, 0, 2.08, -d + 0.149, w, 0.149, 0.079)
  for (const s of sides) {
    b(0x827866, (w / 2) * s, h / 2 - 0.4, -d / 2, 0.112, h + 0.8, d)
    b(0x343f49, (w / 2 - 0.058) * s, 0.79, -d / 2, 0.08, 2.46, d)
    b(red, (w / 2 - 0.125) * s, 2.086, -d / 2, 0.048, 0.146, d)
    b(steel, (w / 2 - 0.125) * s, h - 0.245, -2.15, 0.074, 0.176, 4.15)
    for (let z = 1; z < d; z += 2.14) {
      b(0x20282f, s * 0.83, h - 0.11, -z, 0.275, 0.18, 1.424)
      b(lamp, s * 0.83, h - 0.207, -z, 0.214, 0.061, 1.336)
      b(0x59616b, s * (w / 2 - 0.04), 2.45, -z, 0.105, h, 0.106)
    }
    if (safe) continue
    for (let j = 0; j < 3; j++) {
      const x = s * (0.75 + 0.356 * j)
      b(0x44545c, x, 1.45, -d + 0.295, 0.334, 2.282, 0.501)
      b(0x5a6a72, x, 1.445, -d + 0.56, 0.306, 2.155, 0.051)
      b(steel, x + s * 0.104, 1.324, -d + 0.613, 0.033, 0.215, 0.058)
      for (let k = 0; k < 5; k++) b(black, x, 2.431 - k * 0.036, -d + 0.591, 0.201, 0.014, 0.036)
      put(orb, 0xfccc36, x, 2.717, -d + 0.321, 0.283, 0.249, 0.316)
      b(0xefbd2d, x, 2.68, -d + 0.339, 0.276, 0.044, 0.392)
    }
    put(pole, red, s * (w / 2 - 0.18), 1.32, -2.416, 0.185, 0.632, 0.185)
    b(black, s * (w / 2 - 0.157), 1.693, -2.416, 0.09, 0.11, 0.137)
    for (let k = 0; k < 5; k++) b(steel, s * (w / 2 - 0.158), h - 0.59, -0.66 - k * 0.81, 0.085, 0.179, 0.197)
  }
  b(0xd79d2c, 0, 1.409, -d + 0.142, 0.74, 2.33, 0.043)
  b(black, 0, 1.72, -d + 0.18, 0.429, 0.533, 0.048)
  b(steel, 0.23, 1.203, -d + 0.19, 0.183, 0.039, 0.064)
  for (let i = 0; i < 7; i++) b(red, 0, h - 0.056, -0.43 - i * 0.483, w - 0.31, 0.121, 0.47)
}

function lights({ b }, u, y, v, w, h, count = 2, rows = 3, surround = 0xb6a58e) {
  b(surround, u, y, v + 0.063, w + 0.264, h + 0.26, 0.17)
  b(blue, u, y, v + 0.141, w, h, 0.079)
  for (let j = 0; j <= count; j++) b(sash, u + (j / count - 0.5) * w, y, v + 0.191, 0.059, h + 0.041, 0.066)
  for (let j = 0; j <= rows; j++) b(sash, u, y + (j / rows - 0.5) * h, v + 0.2, w + 0.05, 0.063, 0.075)
  b(surround, u, y - h / 2 - 0.106, v + 0.107, w + 0.361, 0.159, 0.41)
  if (!safe)
    for (let i = 0; i < count; i++)
      b(
        i % 2 ? 0x516573 : 0x344051,
        u + w * ((i + 0.5) / count - 0.5),
        y + 0.08,
        v + 0.18,
        w / count - 0.061,
        h - 0.28,
        0.013,
      )
}

function drillTower({ b, put }, x, z, w, h, floors, dark = false) {
  const tint = dark ? 0x574235 : 0x884b34
  b(tint, x, h * 0.5 - 0.53, z, w, h + 1.06, w)
  b(weather, x, h + 0.033, z, w + 0.341, 0.264, w + 0.321)
  for (let i = 1; i <= floors; i++) {
    const y = (h * i) / floors
    b(dark ? sash : 0xab8263, x, y - 0.15, z, w + 0.094, 0.198, w + 0.093)
    for (const s of sides) {
      b(black, x, y - 1.81, z + (s * w) / 2, 1.373, 2.131, 0.096)
      b(weather, x, y - 2.86, z + s * (w / 2 + 0.095), 1.528, 0.12, 0.25)
      b(black, x + (s * w) / 2, y - 1.966, z, 0.089, 1.476, 0.913)
    }
    if (!mobile)
      for (let j = -1; j <= 1; j++) b(steel, x, y - 2.53 + j * 0.206, z + w / 2 + 0.104, 1.43, 0.042, 0.059)
  }
  for (const s of sides) {
    b(steel, x + s * w * 0.48, h + 0.975, z, 0.056, 0.052, w)
    b(steel, x, h + 0.975, z + s * w * 0.48, w, 0.052, 0.056)
    for (let j = -1; j <= 1; j++) b(steel, x + s * w * 0.48, h + 0.501, z + j * w * 0.48, 0.066, 1.02, 0.066)
  }
  put(pole, steel, x + w * 0.37, h + 1.782, z, 0.067, 3.81, 0.067)
}
function circusBay(row, u, span, open) {
  const { b, put } = row
  door(row, u, span - 0.886, 4.22, red, open)
  for (const s of sides) {
    const x = u + s * (span / 2 - 0.236)
    b(stone, x, 2.08, 0.181, 0.466, 4.947, 0.394)
    b(0x796e64, x, 0.11, 0.18, 0.478, 0.446, 0.414)
    if (!safe) for (let k = 1; k <= 6; k++) b(0xb9a78e, x, 0.333 + k * 0.607, 0.375, 0.463, 0.019, 0.018)
    b(weather, x + s * 0.076, 1.907, 0.391, 0.156, 0.45, 0.095)
    b(0xfbdf88, x + s * 0.076, 1.903, 0.449, 0.126, 0.243, 0.034)
  }
  lights(row, u, 7.023, 0, 1.436, 2.176, 2, 4, stone)
  b(0xb0997f, u, 8.287, 0.103, 1.83, 0.223, 0.236)
  b(weather, u, 8.419, 0.156, 1.971, 0.101, 0.419)
  lights(row, u, 10.89, 0, 1.974, 1.24, 3, 3, 0xa18873)
  if (mobile) return
  put(orb, stone, u, 4.727, 0.255, 0.516, 0.487, 0.185)
  for (const s of sides) b(0xb9a78f, u, 4.747, 0.353, 0.076, 0.414, 0.068, 0, s * 0.77)
  for (let j = -1; j <= 1; j++) b(sash, u + j * 0.51, 7.023, 0.245, 0.042, 2.169, 0.079)
}
function cornice({ b }, lo, hi, doors = true) {
  const span = hi - lo + 0.1,
    u = (lo + hi) / 2
  if (doors) {
    b(stone, u, 4.635, 0.093, span, 0.78, 0.346)
    b(0xcabfa9, u, 4.257, 0.164, span, 0.125, 0.373)
    b(weather, u, 5.043, 0.19, span, 0.165, 0.616)
    b(stone, u, 5.143, 0.128, span, 0.107, 0.391)
  }
  b(0x60584f, u, 12.34, 0.04, span, 0.117, 0.221)
  b(stone, u, 12.448, 0.062, span, 0.127, 0.36)
  b(steel, u, 12.988, -0.18, span, 0.044, 0.058)
  for (let j = lo; j < hi; j += 2.613) b(steel, j, 12.733, -0.18, 0.053, 0.61, 0.053)
}
export function firePreston(kit, node, site) {
  workshop(kit, site)
  const west = run(kit)
  for (let i = -2; i <= 1; i++) circusBay(west, i * 4.63, 4.63, !i)
  cornice(west, -11.575, 6.953)
  cornice(west, -15.46, -11.575, false)
  for (const y of [1.404, 3.467, 7.023, 10.89])
    lights(west, -13.248, y, 0, 1.989, y === 7.023 ? 2.059 : 1.176, 3, 2)
  const turn1 = run(kit, 6.95, 0, -0.3212)
  const turn2 = run(kit, 11.98, -1.67, -0.7142)
  const south = run(kit, 15, -4.29, -0.9968)
  for (const [row, span] of [
    [turn1, 5.3],
    [turn2, 3.994],
  ]) {
    cornice(row, 0, span)
    circusBay(row, span * 0.5, span, false)
  }
  cornice(south, 0, 14.217)
  for (let j = 0; j < 3; j++) circusBay(south, (j + 0.5) * 4.739, 4.739, false)
  const { b, put } = south
  // The round stair, engraved stone course, flagpole and roof access.
  put(drum, 0xa7886f, 15.53, 6.14, -0.15, 2.622, 13.532, 2.621)
  for (let j = 0; j < 3; j++) {
    const y = 2.421 + j * 3.626
    for (let i = -2; i <= 2; i++) {
      const t = i * 0.332
      b(blue, 15.53 + 1.332 * Math.sin(t), y, -0.15 + 1.332 * Math.cos(t), 0.36, 2.035, 0.121, t)
    }
    put(drum, stone, 15.53, y + 1.287, -0.15, 2.781, 0.147, 2.777)
  }
  put(drum, weather, 15.53, 12.964, -0.15, 2.85, 0.161, 2.846)
  put(pole, steel, 15.53, 14.843, -0.15, 0.081, 5.58, 0.081)
  b(0x8b6a50, 12.8, 13.428, -4.63, 7.61, 2.389, 5.761)
  b(0x605443, 12.8, 14.651, -4.63, 7.864, 0.182, 6.021)
  b(sign('PRESTON CIRCUS FIRE STATION', '#ded0b7', '#372f29'), 7.104, 4.705, 0.397, 10.633, 0.545, 0.042)
  const front = run(kit, 23.83, -19.76, -0.983)
  cornice(front, 0, 6.75, false)
  for (const x of [1.72, 4.978]) {
    lights(front, x, 10.8, 0, 1.889, 1.292, 3, 3)
    lights(front, x, 7.15, 0, 1.361, 2.22)
    lights(front, x, 1.841, 0, 1.471, 2.977, 2, 3, stone)
  }
  front.b(steel, 3.363, 3.914, 0.425, 6.72, 0.176, 1.15)
  front.b(stone, 3.363, 3.684, 0.183, 6.72, 0.384, 0.44)
  // In the drill yard behind the forecourt.
  drillTower(kit, -6.064, -28.41, 3.416, 16.26, 4)
  const rear = run(kit, -6.09, -9.53, Math.PI)
  for (const x of [-9.775, -6.381, -2.816])
    for (const y of [2.336, 6.87, 10.82]) lights(rear, x, y, 0, 1.453, 1.698)
}

export function fireHove(kit, node, site) {
  workshop(kit, site)
  const { b, put } = kit
  const row = run(kit)
  // Three aluminium shutters and the narrower, recessed service entrance.
  for (const [u, v] of [
    [-4.291, 0],
    [0, 0],
    [4.632, 0.753],
    [9.413, 0.712],
  ]) {
    if (u < 8) door(row, u, 3.654, 4.31, 0x9caaa9, !u, v)
    else {
      b(0x3c4140, u, 2, v, 4.255, 4.53, 0.092)
      for (let j = 0; j < 12; j++) b(weather, u, 0.41 + j * 0.316, v + 0.062, 4.124, 0.05, 0.029)
    }
    b(0xd3b08a, u, 4.922, v + 0.192, 4.72, 1.164, 0.394)
    b(0x443930, u, 5.58, v + 0.196, 4.779, 0.149, 0.471)
    for (const s of sides) {
      const x = u + s * 2.155
      b(0x53453a, x, 2.631, v + 0.342, 0.643, 6.13, 0.552)
      b(0x3a3833, x, 5.71, v + 0.314, 0.71, 0.118, 0.761)
      if (!mobile) for (let i = 0; i < 26; i++) b(0x736356, x, i * 0.208, v + 0.631, 0.635, 0.021, 0.036)
    }
  }
  b(0x544338, 2.258, 2.69, 0.434, 0.797, 6.05, 0.821)
  b(0x544338, 6.961, 2.67, 0.983, 1.113, 6.05, 0.592)
  b(black, 7, 4.908, 1.341, 0.415, 0.431, 0.21)
  b(lamp, 7, 4.883, 1.541, 0.282, 0.315, 0.227)
  const office = run(kit, 12.25, 0.03, 1.573)
  office.b(0x674f41, 13.35, 6.126, -5.16, 26.853, 1.211, 10.485)
  office.b(weather, 13.35, 6.75, -5.16, 27.113, 0.119, 10.764)
  for (let i = 0; i < 10; i++) {
    const x = 1.338 + 2.68 * i
    office.b(0xc6a17b, x, 5.951, 0.082, 1.716, 1.134, 0.284)
    office.b(sash, x, 3.117, 0.091, 1.706, 1.514, 0.286)
    office.b(0x473e34, x + 1.341, 3.369, 0.193, 0.981, 6.789, 0.442)
    lights(office, x, 4.648, 0.07, 1.478, 1.526, 1, 2, 0xb7bcb3)
    if (i === 4 || i === 5) lights(office, x, 1.348, 0.035, 1.442, 2.354, 2, 2, black)
    else lights(office, x, 1.78, 0.041, 1.48, 1.485, 1, 2, 0xb7bcb3)
  }
  office.b(sash, 17.08, 2.954, 1.044, 19.336, 0.242, 2.353)
  office.b(black, 17.08, 2.779, 1.038, 19.295, 0.11, 2.3)
  office.b(sign('HOVE FIRE STATION', '#eae6db', '#322d2a'), 13.451, 3.156, 2.264, 5.501, 0.499, 0.105)
  for (let i = 0; i < 4; i++) office.put(pole, black, 8.295 + i * 5.897, 1.436, 2.013, 0.137, 3.025, 0.137)
  office.put(pole, steel, 25.779, 8.95, -0.68, 0.069, 4.987, 0.069)
  const south = run(kit, -6.48, 0, Math.PI / 2)
  for (let j = 0; j < 6; j++) lights(south, -1.8 - j * 3.449, 4.414, 0, 1.85, 1.127, 3, 2)
  const back = run(kit, 24.176, 25.545, -Math.PI / 2)
  for (let i = 0; i < 11; i++) lights(back, 1.764 + i * 3.956, 4.22, 0, 1.37, 1.569, 2, 2)
  // Keep the service entrance clear, with the boom raised.
  b(red, -6.43, 2.063, 24, 0.141, 4.73, 0.133)
  b(black, -6.43, 0.426, 24, 0.351, 1.02, 0.354)
  for (let j = 1; j < 5; j++) b(sash, -6.43, 0.481 + j * 0.863, 24, 0.145, 0.441, 0.138)
  put(pole, black, -6.84, 1.109, 3.42, 0.078, 2.45, 0.078)
  put(drum, red, -6.84, 2.144, 3.42, 0.681, 0.066, 0.681, 0, 0, Math.PI / 2)
  b(sash, -6.84, 2.144, 3.478, 0.49, 0.119, 0.066)
  for (const t of [-3.721, 10.231]) {
    put(pole, black, t, 0.577, 23.4, 0.163, 1.337, 0.163)
    put(pole, sash, t, 0.97, 23.4, 0.172, 0.173, 0.172)
    put(pole, red, t, 1.008, 23.4, 0.183, 0.102, 0.183)
  }
}

export function fireRoedean(kit, node, site) {
  workshop(kit, site)
  const { b, put } = kit
  // A triple wave roof with folded eaves over the forecourt. Each span
  // has the same section at the front and at the back of the hall.
  const n = safe ? 8 : mobile ? 12 : 26
  const w = 14.945 / 3
  const rib = (f) => 5.756 + 0.741 * Math.sin(Math.PI * f) ** 2
  for (let i = -1; i <= 1; i++) {
    const x = i * w
    door(kit, x, 3.99, 4.87, red, !i)
    b(0xe4e1db, x, 5.251, 0.001, w, 0.742, 0.277)
    for (let k = 0; k < n; k++) {
      const y = rib(k / n),
        h = rib((k + 1) / n),
        u = x + w * ((k + 0.5) / n - 0.5)
      const len = Math.hypot(w / n, h - y)
      const angle = Math.atan2(h - y, w / n)
      b(0x514e48, u, (y + h) / 2, -7.036, len + 0.032, 0.172, 15.421, 0, angle)
      for (const z of [0.51, -14.493]) {
        b(0x403e38, u, (y + h) / 2, z, len + 0.058, 0.27, 0.434, 0, angle)
        const H = (y + h) / 2 - 5.129
        b(k % 2 ? 0xc6c4be : 0xe5e4dd, u, 5.096 + H / 2, z - 0.366, w / n + 0.022, H, 0.139)
      }
    }
    for (const s of sides) {
      const u = x + s * (w / 2 - 0.246)
      b(brown, u, 2.263, 0.229, 0.508, 5.299, 0.592)
      b(0x493c33, u, 0.235, 0.324, 0.523, 0.538, 0.441)
      if (!mobile) for (let j = 0; j < 43; j++) b(0x8a6650, u, 0.53 + 0.102 * j, 0.531, 0.498, 0.014, 0.018)
    }
  }
  for (const s of sides) {
    b(brown, s * 7.39, 4.371, -7.054, 0.211, 2.865, 14.556)
    put(pole, weather, s * 7.58, 2.814, 0.214, 0.106, 5.809, 0.106)
    b(weather, s * 7.58, 5.741, 0.083, 0.382, 0.119, 0.265)
  }
  const office = run(kit, -18.18, 2.32, -0.01)
  lights(office, 1.664, 1.763, 0.011, 1.908, 1.671, 2, 2)
  lights(office, 4.488, 1.58, 0.03, 1.736, 2.767, 2, 2, black)
  lights(office, 8.135, 1.878, 0.129, 4.057, 2.226, 4, 2, sash)
  office.b(0x575451, 5.374, 3.232, 0.403, 10.873, 0.396, 1.118)
  office.b(0x35312c, 5.374, 3.064, 0.407, 10.837, 0.121, 1.015)
  office.b(sign('ROEDEAN FIRE STATION', '#efeee9', '#55362e'), 7.624, 3.23, 0.98, 4.478, 0.367, 0.047)
  for (const [x, z, count, a] of [
    [-18.16, 2.25, 7, Math.PI / 2],
    [15.84, -2.46, 2, 0],
    [15.984, -2.53, 4, -Math.PI / 2],
  ]) {
    const wing = run(kit, x, z, a)
    for (let i = 0; i < count; i++)
      lights(wing, (i + 0.46) * 3.867 * (x > 13 ? 1 : -1), 1.863, 0, 1.949, 1.146, 3, 2)
  }
  drillTower(kit, -12.242, -32.209, 3.579, 23.83, 6)
  put(pole, steel, -5.56, 6.995, -13.089, 0.068, 3.047, 0.068)
  b(steel, -5.56, 8.387, -13.089, 1.816, 0.036, 0.063)
}
