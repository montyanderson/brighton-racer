import * as T from 'three'
import { pole, blob, tile } from './art.js'
import { signPage } from './frontage.js'
import { mobile } from './device.js'
import { point, level } from './stationPlan.js'
import { fixedWall } from './streets.js'

const stucco = 0xeeeae1,
  stone = 0xc5bbab,
  cream = 0xfffaed,
  ink = 0x1e2e3b,
  timber = 0x925433,
  brass = 0xc8964a,
  glass = 0x35474f,
  glow = new T.MeshBasicMaterial({ color: 0xffebbb })
const pi = Math.PI
// One sheet for the permanent shop fascias and wayfinding. The brand
// artwork, when available, comes from the same atlas as the street.
function placards(root) {
  const page = signPage(22, true)
  const positions = [],
    uv = [],
    faces = []
  let material
  function print(x, y, z, a, w, h, name, base = '#162c43', ink = '#fffdf0', type = 'u', title) {
    const style = { board: base, ink, type, title }
    const s = page.paint({
      shop: [x, z, a, (w * 0.66) / h, name, 'shop'],
      style,
      direction: Boolean(title?.includes('←') || title?.includes('↑')),
    })
    const [u, v, U, V] = s.uv
    material = s.material
    const n = positions.length / 3
    const dx = (Math.cos(a) * w) / 2,
      dz = (Math.sin(a) * w) / 2
    positions.push(
      x - dx,
      y - h / 2,
      z - dz,
      x + dx,
      y - h / 2,
      z + dz,
      x + dx,
      y + h / 2,
      z + dz,
      x - dx,
      y + h / 2,
      z - dz,
    )
    uv.push(u, v, U, v, U, V, u, V)
    faces.push(n, n + 1, n + 2, n, n + 2, n + 3)
  }
  function finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(faces)
    material.userData.signs = 'station'
    const m = new T.Mesh(geo, material)
    m.name = 'Station shops and information'
    root.add(m)
  }
  return { print, finish }
}

export function* stationHall(root, b, put) {
  const signs = placards(root)
  function room(x, z, a = 0) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const at = (u, v) => [x + u * c - v * s, z + u * s + v * c]
    const add = (col, u, y, v, w, h, d, r = 0) => {
      const [X, Z] = at(u, v)
      b(col, X, y, Z, w, h, d, -a, r)
    }
    const sign = (u, y, v, w, h, ...text) => {
      const [X, Z] = at(u, v)
      signs.print(X, y, Z, a, w, h, ...text)
      add(ink, u, y, v - 0.077, w + 0.039, h + 0.039, 0.146)
    }
    const block = (u, v, w, d, h) => {
      const [X, Z] = at(u, v)
      put(tile, blob, X, 0.017, Z, w * 1.88 + 0.53, 1, d * 1.71 + 1.32, -a, 0, 0, false)
      const corners = [
        at(u - w / 2, v - d / 2),
        at(u + w / 2, v - d / 2),
        at(u + w / 2, v + d / 2),
        at(u - w / 2, v + d / 2),
      ]
      for (let i = 0; i < 4; i++)
        fixedWall(point(...corners[i]), point(...corners[(i + 1) % 4]), level - 0.35, level + h)
    }
    return { add, at, sign, block, a }
  }
  function fanlight(add, x, z, width, y) {
    const r = width * 0.5
    const pieces = mobile ? 7 : 13
    for (let k = 0; k < pieces; k++) {
      const a = ((k + 0.5) * pi) / pieces
      const c = Math.cos(a),
        s = Math.sin(a)
      add(cream, x + r * c, y + r * s, z, 2.035 * r * Math.tan((pi * 0.5) / pieces), 0.087, 0.128, a + pi / 2)
      if (!mobile && k % 3 === 0) add(stucco, x + r * 0.5 * c, y + r * 0.5 * s, z, r, 0.041, 0.034, a)
    }
  }
  function shop(frame, u, w, name, palette, kind) {
    const { add, at, sign } = frame
    const arch = kind === 'pastry' || kind === 'books'
    const h = arch ? 3.24 : 3.5
    const count = arch ? 3 : kind === 'wine' ? 1 : 2
    const dw = Math.min(3.72, (w - 0.51) / count)
    const stock =
      kind === 'wine' ? [0xb59761, 0x324928, 0x7b3727, 0x4a5632] : [0xa34c26, 0xc39954, 0xd2b485, 0xb57439]
    add(stone, u, 0.098, 0.21, w, 0.2, 0.53)
    for (let k = 0; k < count; k++) {
      const x = u + (k - (count - 1) * 0.5) * dw
      const width = dw * (arch ? 0.71 : 0.865)
      const shopFront = kind === 'wine' || kind === 'books' || kind === 'travel'
      add(shopFront ? 0x39342a : 0x5f4b3e, x, h * 0.5, 0.072, width, h, 0.12)
      if (arch) {
        const [X, Z] = at(x, 0.105)
        put(pole, glass, X, h, Z, width, 0.118, width, -frame.a, 0, pi / 2)
        fanlight(add, x, 0.183, width, h)
      }
      for (const side of [-1, 1]) {
        add(cream, x + side * width * 0.51, h * 0.5, 0.211, 0.113, h, 0.258)
        add(stone, x + side * width * 0.51, 0.285, 0.226, 0.169, 0.57, 0.312)
        add(ink, x + side * width * 0.465, h * 0.5, 0.192, 0.039, h, 0.024)
      }
      add(stucco, x, h, 0.202, width + 0.07, 0.126, 0.207)
      add(glow, x, h - 0.235, 0.19, width * 0.9, 0.057, 0.068)
      if (k === 0 && kind !== 'wine' && count > 1) {
        add(glass, x, 1.49, 0.148, width - 0.172, 2.834, 0.069)
        for (const d of [-1, 1]) {
          add(brass, x + d * 0.114, 1.18, 0.274, 0.052, 0.672, 0.056)
          add(0x809295, x + d * 0.213 * width, 2.14, 0.221, width * 0.394, 0.038, 0.037)
        }
        add(ink, x, 1.51, 0.236, 0.039, 2.851, 0.04)
        add(ink, x, 0.258, 0.21, width - 0.16, 0.241, 0.032)
      } else {
        const amount = mobile ? 4 : 7
        const levels = kind === 'wine' ? 5 : kind === 'books' ? 4 : 3
        for (let j = 0; j < levels; j++) {
          const y = 0.48 + j * (2.21 / levels)
          add(timber, x, y, 0.242, width * 0.88, 0.08, 0.221)
          add(glow, x, y - 0.058, 0.277, width * 0.87, 0.022, 0.038)
          for (let l = 0; l < amount; l++) {
            const U = x + ((l + 0.5) / amount - 0.5) * width * 0.83
            const H = 0.163 + ((j + l + k) % 3) * 0.059
            const W = (width * 0.66) / amount
            const color = stock[(j + 3 * l) % 4]
            add(color, U, y + H * 0.5 + 0.04, 0.214, W, H, 0.111)
            if (kind === 'wine') {
              add(color, U, y + H + 0.087, 0.214, W * 0.4, 0.102, 0.098)
              add(0xeddcb4, U, y + H * 0.51 + 0.043, 0.28, W * 0.8, 0.099, 0.029)
            }
          }
        }
        add(0x3d3731, x, 0.277, 0.321, width * 0.85, 0.41, 0.123)
        add(ink, x, h * 0.51, 0.368, 0.031, h * 0.94, 0.05)
      }
    }
    const signWidth = Math.min(5.68, w * 0.815)
    sign(u, 4.69, 0.213, signWidth, kind === 'wine' ? 0.946 : 0.782, name, ...palette)
  }
  // The inner face returns either side of the three passages to the
  // forecourt. The main passage aligns with the gates and boarding walk.
  const office = room(0, -16.88, pi)
  for (const [l, r] of [
    [-36, -24],
    [-18, -11.1],
    [-2, 20],
    [26, 46],
  ]) {
    const u = -(l + r) / 2,
      w = r - l
    office.add(stucco, u, 3.205, -3.915, w, 6.41, 7.83)
    office.add(0x38363b, u, 0.186, 0.011, w, 0.372, 0.087)
    office.block(u, -3.951, w, 7.994, 6.41)
    for (const x of [-l - 0.18, -r + 0.18]) {
      office.add(stucco, x, 3.11, 0.077, 0.36, 6.24, 0.283)
      for (const y of [0.44, 5.83, 6.01]) office.add(stone, x, y, 0.097, 0.51, 0.132, 0.339)
    }
  }
  {
    const l = -36,
      r = 46
    const u = -(l + r) / 2,
      w = r - l
    office.add(stucco, u, 8.218, -3.836, w, 4.035, 7.672)
    for (const y of [6.04, 6.24, 9.97, 10.277]) office.add(cream, u, y, 0.145, w + 0.29, 0.149, 0.465)
    if (!mobile)
      for (let k = 0; k < 106; k++)
        office.add(stone, u - w / 2 + (k * w) / 106, 9.813, 0.125, 0.271, 0.144, 0.225)
  }
  // Redressed shop units facing the platforms.
  yield
  shop(office, 14.6, 6.43, 'WHSmith', ['#15355d', '#fff8ec'], 'books')
  shop(office, -1.27, 6.12, "Auntie Anne's", ['#f9f8f3', '#213968'], 'bakery')
  shop(
    office,
    -7.74,
    6.11,
    'Seven Cellars',
    ['#f7f4ec', '#966323', 'f', 'Seven Cellars|CRAFT BEERS · FINE WINES · SPIRITS'],
    'wine',
  )
  shop(
    office,
    -15.38,
    7.93,
    'West Cornwall Pasty Co.',
    ['#202433', '#edbf4d', 'u', 'WEST CORNWALL|PASTY CO.'],
    'pastry',
  )
  yield
  shop(office, -37.88, 6.68, 'FCB Coffee', ['#f0ece4', '#332922', 't', 'F C B COFFEE'], 'coffee')
  shop(office, -29.84, 6.88, 'Tickets', ['#17435d', '#ffffff', 'n', 'Tickets • Information'], 'travel')
  const west = room(-32, -22.62, -pi / 2)
  west.add(stucco, 0, 3.057, -2.09, 11.48, 6.114, 4.18)
  west.block(0, -2.09, 11.48, 4.18, 6.1)
  shop(west, 0, 10.93, 'M&S Simply Food', ['#222e2c', '#ffffff', 't', 'M&S  SIMPLY FOOD'], 'books')
  const east = room(36.8, -24.12, pi / 2)
  east.add(stucco, 0, 2.94, -4.55, 14.5, 5.88, 9.1)
  east.block(0, -4.55, 14.5, 9.1, 5.88)
  yield
  shop(east, -3.55, 6.94, 'Pret A Manger', ['#792336', '#ffffff', 's'], 'coffee')
  shop(east, 3.55, 6.84, 'Waiting room', ['#1c3548', '#fdf0d3', 'n'], 'travel')
  shop(
    office,
    29.94,
    9.828,
    'Wolfox Orient Express',
    ['#e9e4da', '#34312f', 't', 'WOLFØX|ORGANIC COFFEE'],
    'coffee',
  )

  // The upper rooms have alternating segmental and pedimented heads.
  const front = room(0, 0.07)
  for (const [face, d] of [
    [front, 1],
    [office, -1],
  ]) {
    for (let i = 0; i < 22; i++) {
      const u = (-34.16 + i * 3.73) * d
      if (face === front && Math.abs(u + 7) < 5.81) continue
      face.add(stone, u, 8.102, 0.024, 1.76, 2.23, 0.186)
      face.add(glass, u, 8.11, 0.126, 1.463, 2.056, 0.113)
      face.add(cream, u, 8.11, 0.202, 0.071, 2.03, 0.088)
      for (const y of [7.8, 8.52]) face.add(stucco, u, y, 0.198, 1.47, 0.064, 0.061)
      for (const side of [-1, 1]) {
        face.add(cream, u + side * 0.799, 8.105, 0.176, 0.135, 2.248, 0.238)
        if (i % 2 === 0) face.add(cream, u + side * 0.515, 9.498, 0.171, 1.129, 0.167, 0.307, -side * 0.327)
      }
      if (i % 2)
        for (let k = -2; k <= 2; k++) {
          const a = k * 0.194
          face.add(
            stucco,
            u + Math.sin(a) * 2.032,
            7.584 + Math.cos(a) * 2.032,
            0.171,
            0.443,
            0.173,
            0.267,
            -a,
          )
        }
      for (const h of [6.972, 9.259]) face.add(cream, u, h, 0.164, 1.977, 0.165, 0.323)
    }
  }
  yield
  for (const x of [-22, 8, 35]) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 9; k++)
        front.add(
          k % 2 ? stone : cream,
          x + side * 6.12,
          10.83 + 0.31 * k,
          0.145,
          k % 2 ? 0.51 : 0.744,
          0.297,
          0.315,
        )
    }
  }
  for (let j = 0; j < 4; j++) {
    const x = [-23.98, -11.84, -2.04, 20.04][j]
    for (let i = 0; i < 6; i++) {
      b(cream, x, 2.92, -1.32 - 2.872 * i, 0.355, 5.875, 0.652)
      b(stone, x, 0.245, -1.32 - 2.872 * i, 0.445, 0.49, 0.745)
      b(stone, x, 5.64, -1.32 - 2.872 * i, 0.451, 0.246, 0.761)
    }
  }
  // Ceiling beams, lamps and the blade signs inside the walk-in passages.
  for (const x of [-21, -7.24, 23]) {
    b(stucco, x, 6.066, -12.78, x === -7.24 ? 10.128 : 6.273, 0.48, 7.629)
    for (let i = 0; i < 5; i++) {
      const z = -1.697 - i * 3.381
      b(cream, x, 5.766, z, x === -7.24 ? 10.028 : 6.079, 0.199, 0.243)
      b(ink, x, 5.596, z, 0.595, 0.156, 0.59)
      b(glow, x, 5.458, z, 0.444, 0.137, 0.445)
    }
  }
  office.sign(
    6.72,
    4.771,
    0.226,
    7.247,
    1.038,
    'Way out',
    '#172f42',
    '#ffcf4b',
    'n',
    '↑  Way out   •   Queen’s Road',
  )
  office.sign(-23, 4.68, 0.172, 5.361, 0.826, 'Taxis', '#163449', '#f8f6ee', 'n', '↑  Trafalgar Street')
  front.sign(
    -27.2,
    4.98,
    0.19,
    4.77,
    0.792,
    'Real Patisserie',
    '#242628',
    '#efe8df',
    'w',
    'Real | PÂTISSERIE',
  )
  front.sign(-15.2, 5.05, 0.19, 5.38, 0.702, 'Gourmet Bangers', '#39251f', '#ffffff', 'u')
  // Light kiosk with espresso machine, grinders and takeaway cups.
  yield
  const coffee = room(-1.96, -23.49)
  coffee.block(0, 0, 4.448, 2.257, 2.917)
  coffee.add(cream, 0, 0.491, 0, 4.515, 0.982, 2.212)
  coffee.add(timber, 0, 1.024, 0, 4.699, 0.088, 2.29)
  coffee.add(stucco, 0, 2.676, 0, 4.637, 0.363, 2.271)
  for (const side of [-1, 1]) {
    for (const z of [-1.05, 1.05]) coffee.add(0x677580, side * 2.129, 1.76, z, 0.087, 1.525, 0.097)
    coffee.add(ink, side * 1.53, 1.338, 0.262, 0.83, 0.572, 0.552)
    coffee.add(0xa3a3a1, side * 1.53, 1.459, 0.547, 0.798, 0.178, 0.068)
    for (let n = 0; n < 6; n++)
      put(
        pole,
        n % 3 === 1 ? 0xba5931 : cream,
        n * 0.188 - 0.47,
        1.224,
        -23.49 + side * 0.81,
        0.147,
        0.261,
        0.147,
      )
  }
  coffee.sign(0, 0.546, 1.185, 3.384, 0.62, 'FCB Coffee', '#faf6e8', '#994529', 't', '←  COFFEE THIS WAY')
  coffee.sign(
    0,
    2.706,
    1.206,
    4.553,
    0.398,
    'FCB Coffee',
    '#faf6e8',
    '#4b423b',
    'u',
    'FILTER   •   BREAKFAST   •   LUNCH',
  )
  room(-1.96, -23.49, pi).sign(0, 2.872, 1.171, 4.074, 0.647, 'FCB Coffee', '#e98936', '#fff4e8', 't')
  // Ticket vending machines stand together facing the concourse.
  yield
  const ticket = room(19.47, -30.9)
  ticket.block(0, 0, 5.33, 0.978, 2.368)
  for (let i = 0; i < 4; i++) {
    const u = (i - 1.5) * 1.34
    ticket.add(0x384650, u, 1.023, 0, 1.31, 2.054, 0.873)
    ticket.add(0xbfc4c4, u, 1.137, 0.466, 1.232, 1.696, 0.156)
    ticket.add(ink, u, 1.403, 0.554, 0.84, 0.549, 0.063)
    ticket.add(0x4698b0, u, 1.403, 0.593, 0.726, 0.442, 0.016)
    ticket.add(ink, u, 0.617, 0.561, 0.634, 0.136, 0.117)
    ticket.add(0xf3b937, u + 0.424, 0.963, 0.564, 0.157, 0.175, 0.109)
  }
  ticket.sign(
    0,
    2.23,
    0.515,
    5.331,
    0.388,
    'Tickets',
    '#253f51',
    '#ffffff',
    'n',
    'Buy tickets   •   Collect tickets',
  )
  const help = room(27.94, -33.22)
  help.add(0x852f2a, 0, 1.686, 0, 5.324, 3.313, 1.72)
  help.add(glass, 0, 1.799, 0.896, 4.22, 1.49, 0.074)
  help.add(stone, 0, 1.018, 1.226, 4.379, 0.126, 0.788)
  help.sign(0, 2.902, 0.974, 5.319, 0.742, 'Customer information', '#952f26', '#fffaf3', 'n')
  help.block(0, 0.215, 5.348, 2.177, 3.353)
  // Benches, luggage, the public upright piano and its stool.
  for (const x of [-19.12, 10.62]) {
    const bench = room(x, -24.433)
    bench.block(0, 0, 6.073, 1.522, 1.03)
    for (const a of [-2.78, -1.37, 0, 1.37, 2.78]) bench.add(ink, a, 0.248, 0, 0.123, 0.492, 1.382)
    for (let row = 0; row < 2; row++) {
      const d = row === 0 ? 1 : -1
      for (let k = 0; k < 5; k++) {
        bench.add(timber, 0, 0.511, (0.21 + k * 0.132) * d, 6.083, 0.078, 0.115)
        bench.add(timber, 0, 0.621 + k * 0.115, (0.179 - k * 0.022) * d, 6.077, 0.089, 0.051)
      }
      for (let i = -3; i <= 3; i++) bench.add(ink, i * 0.954, 0.597, 0.552 * d, 0.048, 0.233, 0.493)
    }
    bench.add(0x804733, 2.72, 0.381, 0.952, 0.495, 0.763, 0.334)
    bench.add(ink, 2.72, 0.81, 0.952, 0.241, 0.074, 0.063)
  }
  const piano = room(3.99, -22.72, -pi * 0.7)
  piano.block(0, 0.473, 1.56, 1.332, 1.436)
  const stripes = [0xc34c45, 0xf09b45, 0xf3d049, 0x74ad6b, 0x518ab9, 0x963f83]
  piano.add(timber, 0, 0.591, 0, 1.53, 1.172, 0.429)
  for (let j = 0; j < 6; j++) piano.add(stripes[j], 0, 1.384 - 0.096 * j, 0, 1.559, 0.096, 0.451)
  piano.add(timber, 0, 0.772, 0.279, 1.572, 0.114, 0.451)
  piano.add(cream, 0, 0.86, 0.32, 1.427, 0.069, 0.334)
  for (let k = 0; k < 51; k++)
    if (![2, 6].includes(k % 7)) piano.add(ink, 0.0275 * k - 0.692, 0.916, 0.289, 0.019, 0.043, 0.211)
  for (const u of [-0.689, 0.689]) {
    piano.add(timber, u, 0.378, 0.395, 0.086, 0.791, 0.091)
    piano.add(brass, u, 0.085, 0.395, 0.103, 0.064, 0.113)
  }
  piano.add(stone, 0, 0.514, 0.93, 0.716, 0.115, 0.38)
  for (const u of [-0.266, 0.266]) piano.add(timber, u, 0.241, 0.93, 0.059, 0.478, 0.217)
  signs.finish()
}
