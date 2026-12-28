import * as T from 'three'
import { canvas, orb } from './art.js'
import greekMenu from './textures/references/greek.jpg?no-inline'
import chickenMenu from './textures/references/chicken.jpg?no-inline'
import gallery from './textures/references/dovimg3.jpg?no-inline'
import snug from './textures/references/snug.jpg?no-inline'
import mirror from './textures/references/interior.jpg?no-inline'

const oak = 0xc59b68,
  iron = 0x202426,
  white = 0xe8e7e1,
  teal = 0x007b82,
  brass = 0xb58748,
  walnut = 0x4e2b20
export const depth = 3.44
export const premises = {
  Poundland: [13.6, 16.1, 3.47, 5.6, { x: 0, width: 3.4, top: 12.8, end: 7.9 }],
  "McDonald's": [4.16, 11.4, 3.08, 0.22],
  'The Black Dove': [6.6, 4.98, 3.18, 0, { x: -2.02, width: 1.43, top: -3.37, end: 2.31 }],
  "Morley's": [2.94, 4.83, 2.92, 0],
  'Souvlaki Greekery': [2, 5.6, 2.94, -0.77],
  Prowler: [7.46, 3.54, 3.14, -2.26],
}
function picture(src, u = 0, v = 0, w = 1, h = 1, light = 1) {
  const map = new T.TextureLoader().load(src)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  map.offset.set(u, 1 - v - h)
  map.repeat.set(w, h)
  return new T.MeshBasicMaterial({ map, color: new T.Color(light, light, light) })
}
// The floor opening, balustrade, treads and walkable slope share a single footprint.
export function floors({ b, block, W, D, stair, floor, room, pub, point }) {
  if (!stair) {
    b(floor, 0, -0.07, 0, W * 2, 0.14, D * 2)
    return
  }
  const { x, width: w, top, end } = stair,
    len = Math.abs(end - top),
    mid = (top + end) / 2
  const outline = new T.Shape()
  outline.moveTo(-W, -D)
  outline.lineTo(W, -D)
  outline.lineTo(W, D)
  outline.lineTo(-W, D)
  outline.closePath()
  const hole = new T.Path()
  hole.moveTo(x - w / 2, -mid - len / 2)
  hole.lineTo(x - w / 2, -mid + len / 2)
  hole.lineTo(x + w / 2, -mid + len / 2)
  hole.lineTo(x + w / 2, -mid - len / 2)
  hole.closePath()
  outline.holes.push(hole)
  const g = new T.ExtrudeGeometry(outline, { depth: 0.16, bevelEnabled: false })
  const mat = floor.clone()
  mat.map = mat.bumpMap = floor.map.clone()
  mat.map.repeat.set(0.2, 0.2)
  const slab = new T.Mesh(g, mat)
  slab.rotation.x = -Math.PI / 2
  slab.position.y = -0.16
  slab.userData.ownedGeometry = true
  room.add(slab)
  b(floor, 0, -depth - 0.08, 0, W * 2, 0.16, D * 2)
  for (const d of [-1, 1]) {
    b(pub ? 0x183132 : white, d * W, -depth / 2, 0, 0.19, depth, 2 * D)
    b(pub ? walnut : white, 0, -depth / 2, d * D, 2 * W, depth, 0.17)
    const X = x + (d * w) / 2
    b(pub ? walnut : iron, X, 0.99, mid, 0.089, 0.092, len + 0.12)
    for (const level of [0, 1]) block(X, mid, 0.085, len, level)
    b(pub ? walnut : white, X, -depth / 2, mid, 0.089, depth, len)
  }
  b(pub ? walnut : iron, x, 0.49, end, w, 1, 0.11)
  block(x, end, w, 0.11)
  b(pub ? walnut : white, x, -depth / 2, top, w, depth, 0.092)
  block(x, top, w, 0.11, 1)
  if (!pub) for (const level of [0, 1]) block(x, mid, 0.067, len, level)
  for (let i = 0; i < 20; i++) {
    const t = (i + 0.5) / 20,
      z = top + (end - top) * t,
      y = (-depth * (i + 1)) / 20
    if (!pub) {
      b(iron, x, y + 0.48, z, 0.042, 0.963, 0.043)
      b(
        iron,
        x,
        y + 0.944,
        z,
        0.066,
        0.06,
        Math.hypot(len, depth) / 20 + 0.02,
        0,
        0,
        Math.atan(depth / (end - top)),
      )
    }
    b(pub ? walnut : 0x72767a, x, y - 0.095, z, w, 0.193, len / 20 + 0.005)
    b(pub ? brass : 0xf7d536, x, y, z + (Math.sign(top - end) * len) / 40, w, 0.014, 0.039)
    for (const d of [-1, 1]) {
      const X = x + (d * w) / 2
      b(pub ? walnut : iron, X, 0.48, z, 0.047, 0.97, 0.041)
      b(
        brass,
        X - d * 0.12,
        y + 0.94,
        z,
        0.048,
        0.054,
        Math.hypot(len, depth) / 20 + 0.02,
        0,
        0,
        Math.atan(depth / (end - top)),
      )
    }
  }
  point(x, -0.59, end, 4, pub ? 0x51c4c7 : 0xffffff, 5)
}
function clothes({ b, cylinder, block }, x, z, y, level) {
  block(x, z, 0.78, 2.86, level)
  b(iron, x, y + 0.1, z, 0.78, 0.125, 2.86)
  for (const d of [-1, 1]) cylinder(iron, x, y + 0.89, z + d * 1.35, 0.039, 1.66)
  b(brass, x, y + 1.71, z, 0.046, 0.046, 2.81)
  const colours = [0x322933, 0xece0d4, 0x123545, 0xa75846, 0x394c63, 0xae9c78]
  for (let j = 0; j < 24; j++) {
    const Z = z - 1.28 + j * 0.111,
      c = colours[(Math.floor(j / 4) + Math.round(Math.abs(x))) % 6]
    cylinder(iron, x, y + 1.64, Z, 0.018, 0.154)
    b(c, x, y + 1.13, Z, 0.44, 0.83, 0.082)
    for (const d of [-1, 1]) {
      b(c, x + 0.274 * d, y + 1.27, Z, 0.124, 0.51, 0.09, 0, d * 0.23)
      b(oak, x + d * 0.118, y + 1.54, Z, 0.26, 0.024, 0.02, 0, -d * 0.26)
    }
  }
}
export function poundland(ctx) {
  const { b, cylinder, block, neon, sign, staff, point } = ctx
  const goods = [0xbc3427, 0x1357a3, 0x34845b, 0xf1b729, 0xad306e, 0x704983, 0xefdbbb, 0xe77422]
  const names = [
    'Food & Drink',
    'Household',
    'Health & Beauty',
    'Biscuits',
    'Cleaning',
    'Home',
    'Stationery',
    'Toys',
  ]
  const ticket = sign('£1', '#ffdc22', '#043e4b', 'bold 97px Arial')
  const back = sign('Poundland', '#007780', '#ffffff', 'bold 90px Arial')
  function bay(x, z, len, k, level) {
    const y = -level * depth
    block(x, z, 1.03, len + 0.52, level)
    b(white, x, y + 0.94, z, 0.12, 1.88, len)
    for (let j = 0; j < 6; j++) {
      const Y = y + 0.141 + 0.301 * j
      b(white, x, Y, z, 1.019, 0.054, len)
      for (let s of [-1, 1]) {
        b(teal, x + s * 0.514, Y, z, 0.015, 0.046, len)
        for (let i = 0; i < Math.floor(len / 0.177); i++) {
          const Z = z - len / 2 + 0.099 + i * 0.177,
            id = (Math.floor(i / 5) + j * 3 + k) % 8,
            c = goods[id],
            X = x + s * 0.407
          const h = 0.17 + 0.024 * (id % 4)
          if ((k + j) % 3 === 1) {
            cylinder(c, X, Y + h / 2 + 0.026, Z, 0.146, h)
            cylinder(white, X, Y + h + 0.046, Z, 0.068, 0.049)
            cylinder(goods[(id + 2) % 8], X, Y + 0.13, Z, 0.149, 0.06)
          } else {
            b(c, X, Y + h / 2 + 0.026, Z, 0.204, h, 0.166)
            b(goods[(id + 2) % 8], X + s * 0.104, Y + 0.135, Z, 0.014, 0.071, 0.136)
            b(white, X + s * 0.114, Y + 0.142, Z, 0.009, 0.02, 0.086)
          }
          if (i % 5 === 1) b(0xfaf3be, x + s * 0.535, Y, Z, 0.014, 0.046, 0.134)
        }
      }
    }
    for (const d of [-1, 1]) {
      const Z = z + (d * len) / 2
      b(teal, x, y + 0.94, Z, 1.04, 1.88, 0.04)
      for (let j = 0; j < 5; j++) {
        b(white, x, y + 0.15 + j * 0.31, Z + d * 0.144, 1.04, 0.04, 0.29)
        for (let i = -2; i <= 2; i++) {
          const X = x + i * 0.187,
            Y = y + 0.283 + j * 0.31
          cylinder(goods[(k + j) % 8], X, Y, Z + d * 0.15, 0.168, 0.225)
          cylinder(white, X, Y, Z + d * 0.15, 0.17, 0.085)
          cylinder(goods[(k + j + 2) % 8], X, Y + 0.13, Z + d * 0.15, 0.102, 0.046)
        }
      }
      b(ticket, x, y + 1.741, Z + d * 0.045, 1.01, 0.306, 0.024, d < 0 ? Math.PI : 0)
    }
  }
  for (const level of [0, 1]) {
    const y = -level * depth,
      H = level ? 3.28 : 3.47
    function wall(x, z, w, d) {
      block(x, z, w, d, level)
      b(white, x, y + H / 2, z, w, H, d)
      b(teal, x, y + 2.68, z, w + 0.015, 0.56, d + 0.015)
      b(iron, x, y + 0.081, z, w + 0.022, 0.162, d + 0.022)
    }
    // Flude, drawing 8023. Plan origin at the centre of the ground floor.
    wall(-2.86, level ? -14.04 : -13.95, 21.5, level ? 4 : 4.4)
    wall(10.64, -10.66, 6, 11.02)
    wall(-12.55, -6.94, 2, 2.41)
    wall(12.65, level ? 6.16 : 7.32, 2.03, level ? 15 : 15.77)
    if (!level) wall(-10.83, 12.63, 5.54, 6.85)
    b(iron, -12.53, y + 1.05, -5.69, 1.69, 2.1, 0.08)
    for (const d of [-1, 1]) b(0xaaaaa9, -12.53 + d * 0.388, y + 1.01, -5.632, 0.761, 2.02, 0.058)
    for (const [z, row] of [
      [-8, [-7.56, -3.24, 3.35]],
      [-4, [-7.6, -3.24, 3.35]],
      [2.86, [-7.9, -3.33, 3.41, 9.1]],
      [9.34, [-7.94, -3.41, 3.46, 9.04]],
    ]) {
      for (const x of row) wall(x, z, 0.36, 0.36)
    }
    if (level) for (const x of [-7.94, -3.41, 3.46, 9.04]) wall(x, 15.13, 0.35, 0.35)
    b(level ? sign('PEP&CO', '#171c23') : back, 0, y + 2.68, level ? -12 : -11.68, 3.32, 0.53, 0.059)
    for (let x = -11.6; x < 13; x += 3.32) {
      for (let z = -10; z < 16; z += 3.16) {
        b(0x989e9c, x, y + H - 0.11, z, 0.34, 0.133, 2.81)
        b(neon, x, y + H - 0.19, z, 0.277, 0.042, 2.72)
      }
    }
    for (let z = -11; z < 16; z += 1.24) b(0xb8b8b4, 0, y + H - 0.035, z, 27.1, 0.064, 0.023)
    for (const x of [-6, 5]) point(x, y + 2.77, 0, 6, 0xfff7eb, 9)
  }
  // Preserve a through aisle from the offset A23 doors into the rear cross aisle.
  for (const [i, x] of [-11, -7.84, -3.28, 0.04, 3.4, 9.07].entries()) {
    bay(x, 3.41, 6.2, i, 0)
    if (x < 7.6) bay(x, -5.32, 4.7, (i + 3) % 8, 0)
    const z = 6.48
    b(sign(names[i], '#007880'), x, 2.55, z, 2.21, 0.453, 0.058)
    for (const s of [-1, 1]) cylinder(iron, x + s * 0.78, 2.99, z, 0.014, 0.95)
  }
  for (const x of [-10.48, -7.31, -3.96, -0.2, 3.6, 6.85]) {
    for (const z of [-8.32, -4.2, 0.4, 4.59]) {
      if (x === -0.2 && z > 2) continue
      clothes(ctx, x + 0.54, z, -depth, 1)
    }
  }
  for (const z of [2.66, 9.618]) {
    bay(10.979, z, 5.72, 6, 0)
  }
  for (const x of [4.868, 6.743]) {
    b(0x69838a, x, 1.073, -11.566, 1.824, 2.107, 0.134)
    b(sign('Staff only', '#14636b'), x, 1.62, -11.481, 0.749, 0.171, 0.04)
    b(0x969ea4, x + 0.674, 1.08, -11.445, 0.058, 0.305, 0.055)
  }
  for (const x of [-10.6, -6.37, 5.79, 9.54]) bay(x, 10.33, 5.84, 5, 1)
  b(sign('Downstairs   ↓   PEP&CO', '#00777c'), 0, 2.53, 12.65, 3.19, 0.52, 0.072)
  for (const d of [-1, 1]) {
    b(iron, d * 1.27, 2.947, 12.65, 0.012, 0.987, 0.012)
  }
  for (const x of [-6.39, -4.22]) {
    block(x, 12, 1.35, 3.23)
    b(teal, x, 0.484, 12, 1.27, 0.956, 3.2)
    b(iron, x, 1, 12, 1.33, 0.096, 3.23)
    b(white, x, 1.021, 12.86, 1.24, 0.11, 1.4)
    b(iron, x + 0.37, 1.265, 12, 0.47, 0.423, 0.176)
    b(sign('Checkout', '#00777c'), x, 2.535, 12, 1.99, 0.453, 0.067)
  }
  staff(-5.34, 12.52, teal)
  for (const x of [3.89, 6.86]) {
    b(iron, x, 0.947, 15.45, 0.072, 1.9, 0.126)
    b(0xb6bab9, x, 0.921, 15.03, 0.064, 1.84, 0.34)
  }
}

export function restaurant({
  b,
  cylinder,
  block,
  staff,
  point,
  kiosks,
  sign,
  bulbs,
  neon,
  arches,
  screen,
  board,
}) {
  const mustard = 0xfdbb15
  // Narrow dining room on A23. Keep the right side of the lobby open.
  for (const d of [-1, 1]) {
    for (let k = 0; k < 79; k++)
      b(k % 5 ? oak : 0xad7849, d * 4.011, 1.47, -2.82 + 0.177 * k, 0.109, 2.94, 0.146)
    for (const z of d < 0 ? [-0.71, 7.77] : [-0.7, 2.26, 5.22, 8.18]) {
      const x = d * 3.18
      block(x, z, 1.55, 2.87)
      b(0xe4d2b7, x, 0.749, z, 1.31, 0.074, 0.762)
      cylinder(iron, x, 0.37, z, 0.136, 0.74)
      cylinder(iron, x, 0.061, z, 0.533, 0.098)
      for (const side of [-1, 1]) {
        b(0x343232, x, 0.224, z + side * 0.991, 1.51, 0.448, 0.704)
        b(0xa0623e, x, 0.468, z + side * 0.991, 1.51, 0.123, 0.695)
        b(0x663d2f, x, 0.756, z + side * 1.315, 1.52, 1.16, 0.168)
        for (let i = -3; i <= 3; i++) b(0x864c30, x + 0.212 * i, 0.874, z + side * 1.217, 0.197, 0.732, 0.048)
      }
      cylinder(iron, x, 2.725, z, 0.022, 0.717)
      cylinder(iron, x, 2.334, z, 0.389, 0.268)
      cylinder(bulbs, x, 2.19, z, 0.341, 0.024)
    }
    b(arches, d * 3.936, 1.824, 4.28, 1.57, 1.57, 0.058, (-d * Math.PI) / 2)
  }
  for (const z of [2.36, 5.28]) {
    const x = -1.39
    block(x, z, 0.88, 0.615)
    kiosks.push({ x, z })
    b(iron, x, 0.051, z, 0.891, 0.101, 0.634)
    b(white, x, 1.03, z, 0.684, 2.03, 0.265)
    b(iron, x, 1.49, z, 0.798, 1.28, 0.321)
    for (const d of [-1, 1]) {
      b(screen, x, 1.49, z + 0.17 * d, 0.711, 1.178, 0.035, d < 0 ? Math.PI : 0)
      b(iron, x + 0.164, 0.831, z + 0.225 * d, 0.174, 0.179, 0.174)
      b(0x94c7bf, x + 0.164, 0.866, z + 0.316 * d, 0.139, 0.07, 0.019)
      b(iron, x - 0.113, 0.75, z + 0.14 * d, 0.19, 0.05, 0.036)
    }
    b(mustard, x, 2.146, z, 0.792, 0.038, 0.34)
  }
  for (const side of [-1, 1]) {
    for (const z of side < 0 ? [7.77] : [2.26, 8.18]) {
      const X = side * 3.217
      b(iron, X, 0.799, z, 0.413, 0.03, 0.277)
      b(white, X, 0.815, z, 0.368, 0.012, 0.233)
      cylinder(white, X + 0.071, 0.94, z, 0.098, 0.214)
      cylinder(iron, X + 0.071, 1.052, z, 0.105, 0.014)
      cylinder(mustard, X + 0.071, 0.949, z, 0.101, 0.051)
    }
  }
  // Pickup shelf and two till positions in front of the preparation area.
  block(0, -7.34, 8.31, 8.31)
  b(iron, 0, 0.532, -3.759, 7.56, 1.064, 1.018)
  b(0xebe8dd, 0, 1.08, -3.759, 7.691, 0.088, 1.173)
  for (let i = -43; i <= 43; i++) b(oak, i * 0.086, 0.539, -3.222, 0.063, 1, 0.054)
  b(iron, 0, 2.59, -4.356, 8.3, 0.959, 0.348)
  b(neon, 0, 2.115, -4.17, 7.91, 0.044, 0.115)
  for (let k = -1; k <= 1; k++) {
    const x = k * 2.52
    b(board[k + 1], x, 2.667, -4.154, 2.439, 0.736, 0.083)
    b(sign(['McCafé', 'Order Here', 'Collect'][k + 1], '#232827'), x, 1.989, -3.49, 1.536, 0.283, 0.077)
    if (k < 1) {
      b(iron, x + 0.366, 1.311, -3.563, 0.44, 0.338, 0.123)
      b(0x495f68, x + 0.366, 1.324, -3.494, 0.402, 0.24, 0.023)
    }
    staff(x - 0.26, -4.693, 0x2c3134, true)
    b(0xb9bec1, x, 1.27, -6.71, 2.5, 2.54, 1.201)
    for (let i = 0; i < 4; i++) {
      const X = x - 0.899 + 0.596 * i
      b(0x4f5151, X, 0.89, -6.08, 0.563, 1.68, 0.094)
      for (let j = 0; j < 4; j++) {
        b(iron, X, 1.23 + j * 0.233, -6.014, 0.559, 0.205, 0.061)
        b(0xf99923, X, 1.23 + j * 0.233, -5.973, 0.478, 0.034, 0.028)
      }
    }
  }
  for (const x of [1.89, 2.247, 2.914]) {
    b(0xbb9063, x, 1.305, -3.655, 0.301, 0.371, 0.221)
    b(arches, x, 1.311, -3.533, 0.165, 0.164, 0.021)
  }
  for (const x of [-2.5, 0.07, 2.5]) point(x, 2.69, -3.34, 5, 0xffe7cd, 5.8)
}
export function takeaways({ b, put, block, cylinder, point, staff, sign, W, neon, name }) {
  const gyros = name === 'Souvlaki Greekery'
  const red = 0xb71e17
  const steel = new T.MeshStandardMaterial({ color: 0xbfc3c6, metalness: 0.58, roughness: 0.27 })
  const glass = new T.MeshStandardMaterial({
    color: 0xbde4ed,
    transparent: true,
    opacity: 0.17,
    roughness: 0.12,
    depthWrite: false,
  })
  if (gyros) {
    // Counter runs down the side, with rotisseries by the front window.
    const menu = picture(greekMenu, 0.087, 0.24, 0.425, 0.184)
    const second = picture(greekMenu, 0.73, 0.242, 0.27, 0.19)
    block(1.13, 0, 1.76, 10.98)
    b(iron, 0.62, 0.486, 0.66, 0.72, 0.97, 8.89)
    for (let i = 0; i < 85; i++) b(oak, 0.237, 0.485, 5.027 - i * 0.104, 0.046, 0.953, 0.073)
    b(steel, 0.61, 1, 0.66, 0.816, 0.088, 8.93)
    b(glass, 0.264, 1.265, 1.746, 0.021, 0.53, 6.636)
    for (let z = -1.58; z < 5.1; z += 1.659) b(steel, 0.253, 1.264, z, 0.034, 0.54, 0.036)
    b(steel, 0.251, 1.527, 1.746, 0.045, 0.039, 6.67)
    b(steel, 1.7, 0.492, 0.57, 0.55, 0.99, 9.63)
    b(steel, 1.868, 1.61, 0.57, 0.08, 1.36, 9.63)
    b(steel, 1.443, 2.191, 0.57, 0.932, 0.318, 9.63)
    b(iron, 1.21, 2.62, 0.57, 0.89, 0.632, 9.63)
    for (let i = 0; i < 95; i++) {
      const z = 5.24 - i * 0.101
      b(oak, 0.732, 2.61, z, 0.098, 0.68, 0.074)
      b(iron, 1.39, 2.017, z, 0.704, 0.038, 0.045)
    }
    b(neon, 1.119, 1.986, 0.51, 0.045, 0.029, 9.29)
    for (const z of [3.769, 2.903]) {
      b(0x484445, 1.701, 1.475, z, 0.128, 0.952, 0.689)
      cylinder(steel, 1.401, 1.458, z, 0.036, 0.995)
      for (let k = 0; k < 37; k++)
        cylinder(
          [0xa95328, 0xce873a, 0x924223, 0xaa662e][k % 4],
          1.4,
          1.143 + 0.019 * k,
          z,
          0.236 + 0.005 * k + 0.03 * Math.sin(k * 13),
          0.023,
        )
      cylinder(steel, 1.401, 1.034, z, 0.555, 0.034)
    }
    for (let i = 0; i < 3; i++) {
      b(i === 1 ? second : menu, 0.676, 2.531, 2.75 - 1.51 * i, 1.379, 0.785, 0.06, -Math.PI / 2)
      b(steel, 1.613, 1.122, 0.47 - i * 0.846, 0.671, 0.246, 0.787)
      b(iron, 1.249, 1.128, 0.47 - i * 0.846, 0.065, 0.063, 0.326)
    }
    b(iron, 0.642, 1.22, -1.876, 0.315, 0.344, 0.449)
    for (let i = 0; i < 8; i++) {
      const z = 4.682 - i * 0.431
      b(steel, 0.62, 1.05, z, 0.451, 0.061, 0.409)
      b([0xafe47e, 0x9c4236, 0xe6e3c3, 0xad7e66][i % 4], 0.62, 1.088, z, 0.396, 0.047, 0.361)
    }
    staff(1.073, 0.672, iron)
    b(0x23272b, 0, 1.45, -4.38, 4, 2.9, 0.17)
    block(0, -4.94, 4, 1.36)
    b(sign('GYROS   CORNER', '#171e26', '#fff4d3'), -0.5, 2.23, -4.24, 2.31, 0.521, 0.093)
    b(oak, -1.733, 1.078, 0.015, 0.468, 0.064, 6.05)
    block(-1.548, 0, 0.879, 6.19)
    for (let z = -2.49; z < 3; z += 1.29) {
      cylinder(iron, -1.293, 0.391, z, 0.087, 0.762)
      cylinder(oak, -1.293, 0.781, z, 0.389, 0.071)
    }
    point(0, 2.02, 2.89, 4, 0xffeed7, 4)
  } else {
    const wall = picture(chickenMenu, 0.347, 0.079, 0.149, 0.566)
    const side = picture(chickenMenu, 0.838, 0.006, 0.161, 0.621)
    const menu = picture(chickenMenu, 0.001, 0.508, 0.225, 0.44)
    for (const d of [-1, 1]) {
      b(d < 0 ? wall : side, d * (W - 0.124), 1.464, 1.517, 5.95, 2.73, 0.044, (-d * Math.PI) / 2)
      b(red, d * (W - 0.15), 0.118, 1.509, 6.039, 0.187, 0.043, (-d * Math.PI) / 2)
    }
    block(0, -3.115, W * 2, 3.52)
    b(red, 0, 0.534, -1.916, W * 2, 1.069, 0.872)
    b(white, 0, 1.085, -1.92, W * 2, 0.079, 0.983)
    for (let i = -14; i <= 14; i++) b(i % 2 ? white : red, i * 0.191, 0.548, -1.463, 0.189, 0.99, 0.056)
    b(
      sign("Morley's", '#b61913', '#fffaf2', 'italic bold 99px Georgia'),
      0,
      0.559,
      -1.413,
      2.522,
      0.76,
      0.063,
    )
    b(iron, 0, 2.384, -2.72, W * 2, 1.09, 0.191)
    for (let i = -1; i <= 1; i++) b(menu, i * 1.824, 2.375, -2.6, 1.769, 0.985, 0.067)
    b(steel, 0, 1.03, -4.39, W * 2, 2.06, 0.656)
    b(steel, -1.76, 1.136, -1.869, 1.629, 0.102, 0.699)
    b(glass, -1.76, 1.404, -1.561, 1.601, 0.539, 0.025)
    b(steel, -1.76, 1.702, -1.869, 1.648, 0.093, 0.73)
    b(neon, -1.76, 1.648, -1.923, 1.536, 0.034, 0.344)
    for (let i = 0; i < 25; i++)
      put(
        orb,
        i % 3 ? 0xb75814 : 0xe4972e,
        -2.373 + (i % 7) * 0.208,
        1.26 + 0.041 * Math.sin(i),
        -1.687 - 0.112 * Math.floor(i / 7),
        0.21,
        0.154,
        0.156,
      )
    for (let x of [0.51, 1.855]) b(iron, x, 1.283, -1.78, 0.446, 0.32, 0.199)
    staff(0.067, -2.763, red, true)
    point(0, 2.08, -0.965, 5, 0xfff5ec, 5)
  }
}
export function boutique(ctx) {
  const { b, block, staff, sign, cylinder, point } = ctx
  const navy = 0x161828
  for (const x of [-5.94, -3.068, 0.912, 3.541, 5.95]) clothes(ctx, x, -0.36, 0, 0)
  for (let j = -3; j <= 3; j++) {
    const x = j * 2.027
    b(navy, x, 1.24, -3.142, 1.975, 2.48, 0.591)
    block(x, -3.142, 1.975, 0.591)
    for (let i = 0; i < 6; i++) {
      b(white, x, 0.26 + i * 0.361, -3, 1.929, 0.036, 0.491)
      for (let k = -5; k <= 5; k++) {
        const X = x + 0.17 * k
        b(
          [0x3a4149, 0xefd7bc, 0x962f26, 0x62749a][(j + 3 + i + Math.floor((k + 5) / 3)) % 4],
          X,
          0.424 + 0.361 * i,
          -2.862,
          0.156,
          0.277,
          0.194,
        )
        b(white, X, 0.439 + 0.361 * i, -2.76, 0.114, 0.041, 0.023)
      }
    }
  }
  b(navy, -0.963, 0.496, -1.184, 2.433, 0.991, 0.736)
  block(-0.963, -1.184, 2.433, 0.736)
  b(white, -0.963, 1.006, -1.184, 2.443, 0.076, 0.745)
  b(iron, -0.442, 1.214, -1.184, 0.462, 0.342, 0.103)
  b(sign('prowler  brighton', '#17172c', '#ffffff', '64px Arial'), -0.963, 0.584, -0.799, 2.213, 0.464, 0.05)
  staff(-1.25, -2.028, navy)
  for (const x of [-4.7, 0.45, 5.18]) {
    b(sign('prowler', '#17172c', '#ffffff', '80px Arial'), x, 2.679, -3.143, 2.56, 0.503, 0.047)
    point(x, 2.52, 0.66, 4, 0xfff2e5, 5)
  }
  for (let i = 0; i < 6; i++)
    b(
      [0xc12e30, 0xe98928, 0xf8d339, 0x3c9c5b, 0x4167ad, 0x722e89][i],
      0,
      2.93 + 0.026 * i,
      -3.257,
      14.58,
      0.026,
      0.028,
    )
}

export function dove({ pane, b, put, cylinder, block, point, staff, metal, bulbs, sign }) {
  const pine = 0x153637,
    chestnut = 0x73412b

  const prints = [
    picture(gallery, 0.58, 0.354, 0.1, 0.166, 0.66),
    picture(mirror, 0.606, 0.125, 0.08, 0.366, 0.6),
    picture(snug, 0, 0, 0.489, 0.775, 0.58),
    picture(gallery, 0.912, 0.289, 0.084, 0.265, 0.74),
    picture(mirror, 0.014, 0.022, 0.522, 0.611, 0.65),
  ]
  const ring = new T.TorusGeometry(0.323, 0.033, 10, 38)
  ring.userData.ownedGeometry = true
  const carpet = 0x732324
  // Close-set, mismatched frames and mirrors against painted walls.
  function art(x, z, y, rot, n) {
    const w = [0.58, 0.37, 0.82, 0.46, 0.96][n],
      h = [0.71, 0.54, 0.95, 0.68, 0.756][n]
    const frame = (m, d, W, H) => b(m, x + Math.sin(rot) * d, y, z + Math.cos(rot) * d, W, H, 0.039, rot)
    frame(walnut, 0, w + 0.157, h + 0.159)
    frame(n % 2 ? chestnut : brass, 0.03, w + 0.11, h + 0.11)
    frame(iron, 0.06, w + 0.055, h + 0.055)
    frame(prints[n], 0.083, w, h)
  }
  function chair(x, y, z, angle) {
    const s = Math.sin(angle),
      c = Math.cos(angle)
    const box = (m, u, h, v, w, H, d) => b(m, x + c * u + s * v, y + h, z - s * u + c * v, w, H, d, angle)
    cylinder(walnut, x, y + 0.484, z, 0.443, 0.072)
    for (const u of [-0.157, 0.157])
      for (const v of [-0.157, 0.157]) box(walnut, u, 0.24, v, 0.036, 0.482, 0.039)
    for (let i = -2; i <= 2; i++) box(chestnut, i * 0.088, 0.717, 0.181 - 0.011 * i * i, 0.027, 0.46, 0.036)
    box(walnut, 0, 0.955, 0.162, 0.473, 0.098, 0.053)
  }
  function table(x, y, z, r = 0.52) {
    cylinder(walnut, x, y + 0.37, z, 0.18, 0.741)
    cylinder(walnut, x, y + 0.047, z, 0.539, 0.083)
    cylinder(chestnut, x, y + 0.755, z, r * 2, 0.068)
    cylinder(brass, x, y + 0.788, z, r * 2, 0.012)
    cylinder(0x6c3b26, x, y + 0.794, z, r * 1.944, 0.013)
    cylinder(0xe6c78d, x, y + 0.851, z, 0.094, 0.105)
    cylinder(bulbs, x, y + 0.921, z, 0.055, 0.054)
    for (const d of [-1, 1]) {
      cylinder(0xe3ca9a, x + d * r * 0.542, y + 0.805, z + 0.106, 0.128, 0.011)
      cylinder(0x94541b, x + d * r * 0.542, y + 0.891, z + 0.106, 0.074, 0.172)
      cylinder(white, x + d * r * 0.542, y + 0.976, z + 0.106, 0.075, 0.017)
    }
  }
  function fern(x, z, y) {
    cylinder(0x977058, x, y + 0.207, z, 0.382, 0.402)
    for (let i = 0; i < 23; i++) {
      const a = i * 2.401,
        r = 0.16 + 0.15 * Math.cos(i * 9.51)
      put(
        orb,
        [0x305137, 0x587345, 0x224027][i % 3],
        x + r * Math.sin(a),
        y + 0.693 + 0.142 * Math.sin(i),
        z + r * Math.cos(a),
        0.158,
        0.044,
        0.652,
        a,
        0,
        0.47 * Math.sin(i * 5),
      )
    }
  }
  function chandelier(x, z, y) {
    point(x, y + 2.12, z, 8.5, 0xffbf7d, 5.64)
    cylinder(brass, x, y + 2.78, z, 0.03, 0.791)
    for (let j = 0; j < 9; j++) {
      const a = (j * Math.PI * 2) / 9,
        X = x + 0.373 * Math.sin(a),
        Z = z + 0.373 * Math.cos(a)
      b(metal, (x + X) / 2, y + 2.34, (z + Z) / 2, 0.033, 0.037, 0.392, a)
      cylinder(metal, X, y + 2.43, Z, 0.059, 0.221)
      put(orb, bulbs, X, y + 2.585, Z, 0.08, 0.136, 0.08)
      for (let i = 0; i < 4; i++)
        put(orb, i % 3 ? metal : bulbs, X, y + 2.306 - 0.054 * i, Z, 0.036, 0.063, 0.036)
    }
  }
  for (let level = 0; level < 2; level++) {
    const y = -level * depth
    for (let j = -29; j <= 29; j++) {
      const x = j * 0.222
      if (level && Math.abs(x + 2.02) < 0.79) continue
      b(level ? walnut : 0xb2a28c, x, y + 3.161, 0, 0.217, 0.047, 9.91)
    }
    for (const d of [-1, 1]) {
      b(walnut, d * 6.45, y + 0.463, 0, 0.169, 0.926, 9.83)
      b(chestnut, d * 6.342, y + 0.947, 0, 0.13, 0.098, 9.83)
      for (let j = -11; j <= 11; j++) b(chestnut, d * 6.358, y + 0.47, j * 0.413, 0.074, 0.891, 0.042)
      for (let j = 0; j < 8; j++) {
        const z = -4.24 + 1.177 * j
        if (!level && d > 0 && z < 1.78) continue
        art(d * 6.449, z, y + 1.586 + 0.086 * Math.sin(j), (-d * Math.PI) / 2, (j + level) % 5)
        if (j % 3 !== 2) art(d * 6.449, z + 0.23, y + 2.559, (-d * Math.PI) / 2, (j + 1) % 5)
        else put(ring, metal, d * 6.324, y + 2.516, z, 1, 1.197, 1, Math.PI / 2)
      }
    }
    for (let i = -5; i <= 5; i++)
      art(i * 1.142, -4.805, y + 1.937 + 0.438 * Math.cos(7 * i), 0, (i + 5 + level) % 5)
    if (level) continue
    chandelier(0.26, -1.362, y)
    chandelier(-4.54, 0.387, y)
    chandelier(3.41, 2.713, y)
  }
  // Painted entrance door, glazed upper panels and brass handles.
  b(walnut, -0.208, 1.34, 4.814, 1.45, 2.68, 0.13)
  b(pane, -0.208, 1.81, 4.719, 1.244, 1.419, 0.05)
  for (const d of [-1, 1]) {
    b(chestnut, -0.208 + d * 0.337, 0.55, 4.725, 0.523, 0.817, 0.048)
    b(walnut, -0.208 + d * 0.57, 1.323, 4.627, 0.058, 2.591, 0.087)
  }
  b(brass, 0.224, 1.122, 4.583, 0.051, 0.393, 0.056)
  b(sign('EXIT', '#1d543c', '#faf4d8'), -0.208, 2.777, 4.729, 0.473, 0.184, 0.083, Math.PI)
  // Bow windows, hanging lamps, folded velvet curtains and wraparound benches.
  for (const x of [-4.09, 3.56]) {
    b(pane, x, 1.811, 4.829, 4.268, 2.43, 0.059, Math.PI)
    for (let j = -2; j <= 2; j++) b(walnut, x + j * 1.035, 1.71, 4.751, 0.089, 2.66, 0.101)
    for (const h of [0.696, 2.159, 2.966]) b(walnut, x, h, 4.733, 4.231, 0.082, 0.098)
    for (let i = -12; i <= 12; i++)
      put(orb, 0x201e21, x + i * 0.173, 3.106, 4.55, 0.306, 0.634 + 0.346 * Math.cos(i * 0.538), 0.263)
    cylinder(brass, x, 2.809, 3.743, 0.019, 0.741)
    put(orb, bulbs, x, 2.396, 3.743, 0.25, 0.293, 0.25)
    point(x, 1.984, 4.162, 6.78, 0xffdead, 5.2)
    b(pine, x, 0.273, 4.208, 4.17, 0.472, 0.743)
    b(pine, x, 0.684, 4.542, 4.17, 0.878, 0.215)
    block(x, 4.208, 4.17, 0.85)
    for (const d of [-1, 1]) {
      b(pine, x + d * 1.798, 0.303, 3.479, 0.577, 0.435, 1.358)
      b(pine, x + d * 2.029, 0.677, 3.479, 0.159, 0.849, 1.358)
      b(0xad936d, x + d * 1.333, 0.761, 4.143, 0.47, 0.456, 0.193, 0, d * 0.19, -0.29)
      block(x + d * 1.798, 3.479, 0.577, 1.358)
    }
    table(x, 0, 3.149, 0.587)
    chair(x, 0, 2.434, Math.PI)
    block(x, 2.949, 1.19, 1.74)
    fern(x + Math.sign(x) * 1.862, 2.138, 0)
  }
  // Gilt mirror, lamps and bottles on the ledge by the stairwell.
  b(walnut, -1.296, 1.035, -0.479, 0.264, 0.109, 5.68)
  for (const z of [-2.74, -0.25, 1.803]) {
    cylinder(brass, -1.287, 1.38, z, 0.039, 0.592)
    cylinder(walnut, -1.287, 1.114, z, 0.217, 0.068)
    cylinder(0xaa672e, -1.287, 1.703, z, 0.413, 0.343)
    cylinder(bulbs, -1.287, 1.529, z, 0.388, 0.027)
    point(-1.196, 1.465, z, 1.26, 0xffb666, 2.5)
  }
  for (let i = 0; i < 3; i++) {
    art(-2.938, -2.697 + 1.51 * i, 2.558, Math.PI / 2, (i + 1) % 5)
    b(walnut, 1.438, 1.233 + i * 0.582, -4.599, 2.91, 0.074, 0.359)
    for (let k = 0; k < 26; k++) {
      const x = 0.089 + k * 0.108,
        h = 0.187 + 0.141 * Math.abs(Math.sin(i + k * 6.76))
      b(
        [0x362825, 0x68311f, 0x4a503a, 0x795631][(k + i) % 4],
        x,
        1.277 + i * 0.582 + h / 2,
        -4.597,
        0.097,
        h,
        0.198,
      )
      b(brass, x, 1.344 + i * 0.582, -4.486, 0.087, 0.017, 0.018)
    }
  }
  b(walnut, 1.44, 1.323, -4.813, 3.073, 2.645, 0.148)
  b(walnut, 1.454, 0.611, -4.56, 2.985, 1.222, 0.538)
  block(1.454, -4.56, 2.985, 0.538)
  fern(3.127, -4.26, 1.173)
  // Separate the narrow front parlour from the main bar with a gallery partition.
  b(0x162b2c, -3.073, 1.58, -0.61, 0.189, 3.162, 5.8)
  block(-3.073, -0.61, 0.189, 5.8)
  for (let j = 0; j < 5; j++) {
    art(-2.948, -2.847 + j * 1.071, 1.68, Math.PI / 2, j)
    art(-3.196, -2.847 + j * 1.071, 2.5, -Math.PI / 2, (j + 2) % 5)
  }
  for (const z of [-2.631, -0.519, 1.466]) {
    table(-5.473, 0, z, 0.486)
    chair(-4.758, 0, z, Math.PI / 2)
    block(-5.219, z, 1.692, 0.971)
  }
  for (const z of [-1.912, 0.367]) {
    table(-0.658, 0, z, 0.48)
    for (const d of [-1, 1]) chair(-0.658, 0, z + d * 0.676, d < 0 ? Math.PI : 0)
    block(-0.658, z, 1.019, 1.813)
  }
  // Ornate gilt back bar, rows of bottles, beer engines, stools and brass foot rail.
  block(4.524, -1.644, 3.986, 6.21)
  b(walnut, 3.058, 0.545, -1.644, 1, 1.09, 6.21)
  b(chestnut, 3.047, 1.13, -1.644, 1.194, 0.102, 6.34)
  b(metal, 2.311, 0.253, -1.644, 0.053, 0.053, 6.282)
  for (let j = 0; j < 15; j++) b(chestnut, 2.542, 0.548, -4.59 + j * 0.418, 0.082, 1.049, 0.048)
  for (let j = 0; j < 3; j++) {
    const z = -3.681 + j * 2.032
    b(metal, 6.176, 1.886, z, 0.266, 2.214, 2.01)
    b(prints[4], 5.989, 1.908, z, 1.884, 1.991, 0.054, -Math.PI / 2)
    point(5.294, 2.691, z, 3.53, 0xffcf7e, 3.72)
  }
  for (let k = 0; k < 4; k++) {
    const y = 0.86 + k * 0.481
    b(walnut, 5.849, y, -1.644, 0.632, 0.077, 6.14)
    b(brass, 5.512, y, -1.644, 0.024, 0.068, 6.12)
    for (let j = 0; j < 42; j++) {
      const z = -4.604 + j * 0.143,
        h = 0.215 + 0.051 * Math.cos(j * 7 + k)
      const colour = [0x324633, 0x753613, 0x526050, 0x835a39, 0x9c6325, 0x321917][(j * 7 + k) % 6]
      cylinder(colour, 5.717, y + 0.045 + h / 2, z, 0.106, h)
      cylinder(colour, 5.717, y + 0.079 + h, z, 0.044, 0.129)
      cylinder(j % 4 ? white : carpet, 5.717, y + 0.156, z, 0.109, 0.091)
      cylinder(metal, 5.717, y + 0.156 + h, z, 0.054, 0.033)
    }
  }
  for (let i = 0; i < 7; i++) {
    const z = -2.934 + i * 0.214
    cylinder(iron, 2.973, 1.409, z, 0.114, 0.469)
    put(orb, metal, 2.973, 1.68, z, 0.153, 0.19, 0.153)
    b(brass, 3.087, 1.554, z, 0.279, 0.045, 0.046)
  }
  staff(4.168, -1.633, iron)
  for (const z of [-3.848, -2.726, -0.362, 0.948]) {
    cylinder(iron, 2.042, 0.38, z, 0.094, 0.758)
    cylinder(chestnut, 2.042, 0.793, z, 0.473, 0.13)
    block(2.042, z, 0.475, 0.475)
  }
  fern(5.814, 1.782, 0)
  for (let j = 0; j < 23; j++) {
    const z = -4.364 + j * 0.237
    cylinder(0xb6a692, 5.694, 2.939, z, 0.027, 0.334)
    cylinder(metal, 5.694, 2.791, z, 0.124, 0.126)
    if (j % 4 === 0) {
      cylinder(iron, 2.956, 1.255, z, 0.126, 0.133)
      cylinder(metal, 2.956, 1.336, z, 0.14, 0.035)
    }
  }
  // Lower lounge, with space at both landings.
  for (const x of [-5.371, 5.371]) {
    b(carpet, x + Math.sign(x) * 0.518, -depth + 0.328, 0, 0.884, 0.654, 8.89)
    b(carpet, x + Math.sign(x) * 0.916, -depth + 0.706, 0, 0.217, 1.19, 8.89)
    block(x + Math.sign(x) * 0.518, 0, 1, 8.89, 1)
    for (const z of [-3.242, -1.071, 1.081, 3.265]) {
      const X = x - Math.sign(x) * 0.602
      table(X, -depth, z)
      chair(X - Math.sign(x) * 0.709, -depth, z, (-Math.sign(x) * Math.PI) / 2)
      block(X - Math.sign(x) * 0.284, z, 1.61, 1.1, 1)
    }
  }
  for (let j = 0; j < 13; j++)
    b(j % 2 ? 0x651d25 : 0x7e1e24, 1.294, -depth + 0.013, -4.059 + j * 0.658, 2.514, 0.018, 0.656)
  b(
    sign('THE SNUG   ↓', '#322013', '#edcb8a', 'bold 62px Georgia'),
    -2.02,
    2.285,
    -3.264,
    1.337,
    0.29,
    0.05,
    Math.PI,
  )
  // Brass record player and the vintage sleeve from the pub's own photographs.
  const flare = new T.LatheGeometry(
    [
      [0.022, 0],
      [0.031, 0.087],
      [0.053, 0.172],
      [0.097, 0.257],
      [0.179, 0.322],
      [0.338, 0.394],
      [0.352, 0.405],
      [0.356, 0.426],
      [0.32, 0.413],
      [0.165, 0.338],
      [0.083, 0.271],
      [0.038, 0.18],
      [0.019, 0.091],
    ].map(([r, y]) => new T.Vector2(r, y)),
    48,
  )
  flare.userData.ownedGeometry = true
  const brassBell = new T.MeshStandardMaterial({
    color: 0xd49e49,
    roughness: 0.29,
    metalness: 0.58,
    side: T.DoubleSide,
  })
  const lacquer = new T.MeshStandardMaterial({ color: 0x1c1919, roughness: 0.14, metalness: 0.39 })
  b(walnut, 2.19, 1.338, -4.031, 1.158, 0.245, 0.751)
  b(brass, 2.19, 1.471, -4.031, 1.202, 0.028, 0.784)
  for (const x of [1.73, 2.65]) for (const z of [-4.33, -3.765]) cylinder(brass, x, 0.604, z, 0.076, 1.235)
  block(2.19, -4.04, 1.18, 0.747)
  cylinder(lacquer, 2.035, 1.508, -4.011, 0.57, 0.047)
  cylinder(0xbcaa86, 2.035, 1.535, -4.011, 0.142, 0.014)
  cylinder(metal, 2.54, 1.683, -4.153, 0.069, 0.416)
  b(metal, 2.361, 1.665, -4.116, 0.417, 0.03, 0.042, -0.29)
  put(flare, brassBell, 2.54, 1.846, -4.153, 1.1, 1.2, 1.1, -0.57, 0, 1.03)
  b(picture(snug, 0.016, 0.085, 0.565, 0.82, 0.95), 1.238, 1.835, -4.298, 0.63, 0.67, 0.041, 0.24, 0, -0.1)
  point(1.69, 2.493, -3.471, 3.8, 0xffbb75, 3.7)
  // Carved shop fittings, pressed tin ceiling fans and leather buttoning.
  for (const x of [0.58, -4.79]) {
    const z = x < 0 ? -2.25 : 1.323
    cylinder(brass, x, 2.974, z, 0.049, 0.36)
    cylinder(metal, x, 2.79, z, 0.315, 0.119)
    for (let j = 0; j < 5; j++) {
      const a = (j * 2 * Math.PI) / 5
      b(brass, x + 0.442 * Math.cos(a), 2.812, z - 0.442 * Math.sin(a), 0.76, 0.043, 0.175, a, 0, 0.091)
    }
  }
  for (const x of [-4.09, 3.56]) {
    for (let i = -7; i <= 7; i++)
      for (let j = 0; j < 3; j++)
        put(orb, 0x917045, x + i * 0.241 + (j % 2) * 0.112, 0.567 + j * 0.179, 4.427, 0.045, 0.044, 0.035)
    for (let j = 0; j < 12; j++)
      b(
        0x111a1c,
        x - 2.016 + 0.184 * j,
        3.006 - 0.264 * Math.sin(j * 0.278),
        4.326,
        0.253,
        0.38,
        0.188,
        0,
        -0.36 * Math.cos(j * 0.278),
      )
  }
  for (let i = 0; i < 28; i++) {
    const z = -4.598 + i * 0.215
    b(metal, 3.232, 2.841, z, 0.168, 0.054, 0.019)
    cylinder(brass, 3.226, 2.729, z, 0.019, 0.193)
    cylinder(0xb5b4a6, 3.226, 2.607, z, 0.091, 0.116)
  }
  b(walnut, 3.2, 2.902, -1.646, 0.49, 0.143, 6.384)
  b(brass, 2.946, 2.869, -1.646, 0.043, 0.046, 6.41)
  // Low ship-cabin ceiling with curved ribs and timber lining, clear of the stair void.
  const oxblood = 0x60252a
  for (let j = 0; j < 43; j++) {
    const z = -4.781 + j * 0.227
    for (const [x, w] of [
      [-4.62, 3.72],
      [2.556, 7.65],
    ]) {
      b(j % 3 ? 0x583322 : 0x684231, x, -depth + 2.561, z, w, 0.098, 0.222)
    }
    if (z > 2.39 || z < -3.48) b(walnut, -2.02, -depth + 2.561, z, 1.54, 0.098, 0.222)
  }
  for (let j = -3; j <= 3; j++) {
    const z = j * 1.418
    b(chestnut, 2.55, -depth + 2.422, z, 7.638, 0.183, 0.148)
    b(chestnut, -4.624, -depth + 2.422, z, 3.74, 0.183, 0.148)
    for (const side of [-1, 1]) {
      b(chestnut, side * 6.092, -depth + 1.255, z, 0.16, 2.41, 0.196)
      b(chestnut, side * 5.705, -depth + 2.193, z, 0.19, 1.076, 0.188, 0, side * 0.88)
    }
  }
  // A patterned woven carpet, a clock, a wheel and a collection of round brass frames.
  const woven = canvas(768, 1024, (g) => {
    g.fillStyle = '#702927'
    g.fillRect(0, 0, 768, 1024)
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = ['#c88352', '#292931', '#d1ad79', '#122f37'][i]
      g.lineWidth = 9
      g.strokeRect(9 + i * 11, 9 + i * 11, 750 - i * 22, 1006 - i * 22)
    }
    for (let i = 0; i < 11; i++)
      for (let j = 0; j < 15; j++) {
        g.save()
        g.translate(84 + i * 60, 92 + j * 60)
        g.rotate(0.785)
        g.fillStyle = (i + j) % 2 ? '#ac7447' : '#263337'
        g.fillRect(-17, -17, 34, 34)
        g.fillStyle = '#e7c681'
        g.fillRect(-7, -7, 14, 14)
        g.restore()
      }
    for (let j = 0; j < 1024; j += 3) {
      g.fillStyle = '#1a0c1136'
      g.fillRect(0, j, 768, 1)
    }
  })
  const fabric = new T.MeshStandardMaterial({ map: woven, bumpMap: woven, bumpScale: 0.008 })
  for (const side of [-1, 1]) {
    const X = side < 0 ? -2.837 : -1.201
    for (let j = 0; j < 3; j++) {
      const z = -2.254 + 1.636 * j
      b(fabric, X, -depth + 1.363, z, 1.44, 1.955, 0.043, (side * Math.PI) / 2)
      cylinder(brass, X, -depth + 1.477, z - 0.727, 0.037, 1.87)
      art(X + side * 0.067, z, -depth + 1.628, (side * Math.PI) / 2, [4, 2, 0][j])
    }
  }
  b(fabric, 1.43, -depth + 0.041, -0.091, 2.7, 0.018, 7.3)
  b(fabric, 0.432, -depth + 1.318, -4.637, 3.051, 2.272, 0.04)
  for (const x of [0.432, 3.321, -4.491]) {
    const Y = -depth + 1.422
    put(ring, brassBell, x, Y, -4.492, 1.83, 1.83, 1)
    for (let j = 0; j < 10; j++) {
      const a = j * 0.628319
      b(chestnut, x + 0.407 * Math.sin(a), Y + 0.407 * Math.cos(a), -4.463, 0.062, 0.847, 0.067, 0, -a)
      put(
        orb,
        brassBell,
        x + 0.796 * Math.sin(a),
        Y + 0.796 * Math.cos(a),
        -4.463,
        0.071,
        0.144,
        0.062,
        0,
        -a,
      )
    }
    put(orb, metal, x, Y, -4.371, 0.278, 0.271, 0.152)
    point(x, -depth + 1.979, -3.764, 2.62, 0xffb062, 3.91)
  }
  for (let j = -5; j <= 5; j++) {
    const x = j * 1.112
    if (j === -2) continue
    art(x, 4.747, -depth + 1.515 + 0.26 * Math.sin(j), Math.PI, (j + 6) % 5)
    b(walnut, x, -depth + 0.515, 4.778, 1.099, 0.979, 0.156)
  }
  for (const d of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      const z = j * 0.961
      put(orb, oxblood, d * 6.119, -depth + 0.903, z, 0.271, 0.39, 0.948)
      for (let k = 0; k < 4; k++)
        put(orb, metal, d * 5.984, -depth + 0.908, z + (k - 1.5) * 0.208, 0.042, 0.056, 0.056)
    }
  for (const [x, z] of [
    [1, 2.41],
    [2.32, -1.34],
    [-4.15, -0.33],
  ]) {
    cylinder(brass, x, -depth + 2.235, z, 0.04, 0.432)
    cylinder(oxblood, x, -depth + 2.114, z, 0.485, 0.239)
    put(orb, bulbs, x, -depth + 1.984, z, 0.244, 0.155, 0.244)
    point(x, -depth + 1.797, z, 4.96, 0xffb168, 4.45)
  }
}
