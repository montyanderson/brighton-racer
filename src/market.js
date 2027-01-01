import { mobile } from './device.js'
import smallTraders from './phone/traders.jpg?no-inline'
import * as T from 'three'
import { axis, world, units, traders, stairs, gallery, studioListings, listings } from './marketPlan.js'
import { venueSign, paintMark } from './frontage.js'
import { shopMark } from './signLibrary.js'
import { wall } from './streets.js'
import { canvas, scenery, cube, orb, pole, blob, tile, label, fixedScenery, prepareCanvases } from './art.js'
import { character } from './people.js'
import photoSheet from './textures/market/traders.jpg?no-inline'
import plan from './textures/market/bom-map_orig.png?no-inline'

const pine = 0x0a4c49,
  steel = 0xb6c0c2,
  iron = 0x27363b,
  oak = 0xc28f59,
  cream = 0xeee5cc,
  teal = 0x019995,
  brick = 0xa37651
const cloth = [0x137683, 0xc04e42, 0xd6a328, 0x477962, 0x893949, 0x33526f, 0xd68f61]
const flags = [0xf6a922, 0xf4504c, 0x28a891, 0x4798cd, 0xebdcad, 0xe34784]
function texture(src) {
  const map = new T.TextureLoader().load(src)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  return map
}
function pavers() {
  const map = canvas(1024, 1024, (ctx) => {
    ctx.fillStyle = '#5f605f'
    ctx.fillRect(0, 0, 1024, 1024)
    for (let i = -2; i < 33; i++)
      for (let j = -2; j < 33; j++) {
        const n = (i + j + 64) % 4
        if (n !== 0 && n !== 2) continue
        const l = 52 + Math.sin(23.17 * i + 176.83 * j) * 5
        ctx.fillStyle = 'hsl(31,8%,' + l + '%)'
        ctx.fillRect(i * 32 + 1, j * 32 + 1, n ? 30 : 62, n ? 62 : 30)
      }
    for (let k = 0; k < 72000; k++) {
      ctx.fillStyle = k % 2 ? '#18161924' : '#eee3ce25'
      ctx.fillRect((k * 16.853) % 1024, 512 + Math.sin(k * 2.416) * 511, 2, 1)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.center.set(0.5, 0.5)
  map.rotation = Math.PI / 4
  map.repeat.set(15.3, 15.3)
  return new T.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.013, roughness: 0.7 })
}
// The roof, two entrances and the indoor traders come into view together.
// Keep just the visibility anchor until we're approaching Marshalls Row.
export function openMarket(scene, panels, renderer) {
  const root = new T.Group()
  root.name = 'Brighton Open Market'
  const [x, z] = world(42, 1)
  root.userData.viewRange = { x, z, r: 226 }
  root.visible = false
  scene.add(root)
  let work, ready = false
  return (p) => {
    if (ready) return
    const d2 = (p.x - x) ** 2 + (p.z - z) ** 2
    if (d2 > 345 ** 2) return
    work ??= hall(root, panels(root), renderer)
    const deadline = performance.now() + 1.45
    do {
      if (work.next().done) {
        ready = true
        work = null
        return
      }
    } while (d2 <= root.userData.viewRange.r ** 2 || performance.now() < deadline)
  }
}

function* hall(root, surf, renderer) {
  const group = new T.Group()
  const [x, z] = world(0, 0)
  group.position.set(x, 0, z)
  group.rotation.y = -axis
  root.add(group)
  const { b, put, assemble } = scenery(group)
  const glow = new T.MeshBasicMaterial({ color: new T.Color(2.68, 2.37, 1.82) })
  const sky = new T.MeshBasicMaterial({ color: 0xeef6fb })
  const glass = new T.MeshStandardMaterial({ color: 0x485960, roughness: 0.19, metalness: 0.64 })
  const photo = new T.MeshBasicMaterial({
    map: texture(mobile ? smallTraders : photoSheet),
    side: T.DoubleSide,
  })
  const photos = traders.filter((t) => t.photo)
  const map = new T.MeshBasicMaterial({ map: texture(plan) })
  const poleAt = (m, u, y, v, w, h) => put(pole, m, u, y, v, w, h, w)
  const border = (u, v, U, V, h = 3.89, min = 0) => wall(world(u, v), world(U, V), h, false, min)
  function obstacle(u, v, w, d, h = 1.2, min = 0) {
    for (const sign of [-1, 1]) {
      border(u - w / 2, v + (sign * d) / 2, u + w / 2, v + (sign * d) / 2, h, min)
      border(u + (sign * w) / 2, v - d / 2, u + (sign * w) / 2, v + d / 2, h, min)
    }
  }
  const shade = (u, v, w, d) => put(tile, blob, u, 0.131, v, w, 1, d, 0, 0, 0, false)
  function fascia(str, bg = '#084743', ink = '#fff5de', font = 'bold 72px Arial') {
    return label(str, bg, ink, font, 768, 128)
  }
  function traderSign(t, bg, ink, font) {
    const shop = listings.find((row) => row[10] === t.n)
    const mark = shop && shopMark(shop)
    const width = t.west ? t.w - .132 : t.w - .763
    const h = t.west ? .591 : .68
    const material = fascia(t.name, bg, ink, font)
    if (mark) venueSign(material.map, shop, { board: mark.base, ink }, 0, 0, 768, 128, width / h)
    return material
  }
  function vendor(u, v, a, k) {
    const rig = character()
    rig.g.position.set(u, 0.112, v)
    rig.g.rotation.y = a
    rig.g.updateMatrixWorld(true)
    for (const { node, geo, color } of rig.parts) {
      const p = new T.Vector3(),
        q = new T.Quaternion(),
        s = new T.Vector3()
      node.matrixWorld.decompose(p, q, s)
      const e = new T.Euler().setFromQuaternion(q, 'YXZ')
      put(geo, node.parent === rig.chest ? cloth[k % 7] : color, p.x, p.y, p.z, s.x, s.y, s.z, e.y, e.z, e.x)
    }
    shade(u, v, 1.06, 0.91)
  }
  function pot(u, y, v, j) {
    poleAt(j % 2 ? 0xad593b : 0x78867c, u, y + 0.158, v, 0.318, 0.308)
    for (let i = 0; i < 10; i++) {
      const a = i * 2.399 + j
      put(
        orb,
        [0x225b43, 0x526e36, 0x7a9748][i % 3],
        u + 0.171 * Math.sin(a),
        y + 0.444 + 0.137 * Math.sin(i * 1.62),
        v + 0.171 * Math.cos(a),
        0.164,
        0.059,
        0.448,
        a,
        0,
        0.39 + 0.318 * Math.cos(j + i),
      )
    }
  }
  // Herringbone paving extends down both covered approaches.
  const ground = pavers()
  const slab = (u, v, w, d) => {
    const m = ground.clone()
    m.map = m.bumpMap = ground.map.clone()
    m.map.rotation = 0
    m.map.repeat.set(w / 4.2, d / 4.2)
    put(tile, m, u, 0.105, v, w, 1, d, 0, 0, 0, false)
  }
  slab(41.08, 1.65, 48.26, 21.77)
  slab(7.45, 0.72, 19.1, 7.7)
  slab(85.73, 1.91, 41.04, 8.06)
  slab(-2.18, 0.46, 1.4, 6.91)
  yield
  // Blocks follow the chamfered outline on Francis Street, framing the hall.
  function shell(u, v, w, d, h) {
    b(brick, u, h / 2, v, w, h, d)
    b(iron, u, h + 0.08, v, w + 0.18, 0.16, d + 0.16)
    for (const side of [-1, 1]) {
      for (let y = 5; y < h - 1; y += 2.91)
        for (let k = -w / 2 + 1.56; k < w / 2 - 0.72; k += 3.21) {
          const V = v + side * (d / 2 + 0.036)
          b(cream, u + k, y, V, 1.676, 1.93, 0.122)
          b(glass, u + k, y, V + side * 0.083, 1.535, 1.79, 0.06)
          b(steel, u + k, y, V + side * 0.133, 0.057, 1.796, 0.06)
          b(steel, u + k, y + 0.446, V + side * 0.133, 1.553, 0.049, 0.06)
        }
    }
    obstacle(u, v, w, d, h)
  }
  shell(8.53, -8.06, 17.36, 9.94, 10.49)
  shell(41.08, -11.16, 48.01, 5.54, 8.22)
  shell(80.04, -7.93, 30.19, 11.88, 11.12)
  shell(100.61, -13.24, 11, 1.21, 11.12)
  shell(105.52, -7.34, 1.22, 10.68, 11.12)
  b(brick, 100.51, 7.864, -7.39, 11.02, 6.514, 10.81)
  slab(100.12, -7.273, 10.338, 10.611)
  for (let i = 0; i < 4; i++) b(glow, 99.1, 4.576, -3.42 - i * 2.508, 5.052, 0.036, 0.171)
  b(fascia('23    24    25    ↑'), 99.986, 3.749, -2.131, 4.46, 0.612, 0.109)
  shell(7.6, 9.06, 19.14, 9.49, 11.46)
  shell(40.36, 21.51, 47.72, 10.99, 12.42)
  shell(71.01, 16.67, 12.15, 21.74, 12.45)
  shell(81.1, 7.87, 8.07, 4.14, 5.43)
  for (const [u, v, w] of [
    [-1.12, -7.22, 7.79],
    [106.04, -7.88, 11.72],
  ]) {
    for (let k = 0; k < 3; k++) {
      b(glass, u, 2.134, v + (k - 1) * w * 0.298, 0.174, 3.12, w * 0.261)
      b(cream, u, 3.871, v + (k - 1) * w * 0.298, 0.19, 0.166, w * 0.284)
    }
  }
  // Glazed doors and recessed windows facing the two approach streets.
  for (const [u, v, d] of [
    [-0.17, -8.18, -1],
    [106.163, -7.58, 1],
    [-1.992, 9.12, -1],
  ]) {
    for (let j = -1; j <= 1; j++) {
      const V = v + j * 2.672
      for (let y = 5.67; y < 10; y += 2.877) {
        b(cream, u, y, V, 0.165, 1.98, 1.823)
        b(glass, u + d * 0.126, y, V, 0.122, 1.801, 1.678)
        b(cream, u + d * 0.194, y, V, 0.045, 1.803, 0.049)
        b(cream, u + d * 0.194, y + 0.263, V, 0.045, 0.054, 1.719)
      }
      for (let k = -1; k <= 1; k++) b(steel, u + d * 0.18, 1.971, V + k * 1.078, 0.151, 3.057, 0.052)
      b(iron, u + d * 0.217, 0.424, V, 0.27, 0.398, 2.525)
    }
  }
  // Gallery underside runs above the south-facing stalls.
  b(0x41413a, 41.12, 1.998, 13.76, 47.97, 4.01, 4.56)
  border(20.11, 11.46, 62.11, 11.46, 3.97)
  for (const u of [17.16, 65]) border(u, 4.32, u, 16.11, 9)
  border(17.15, 16, 65, 16, 13)
  yield
  // Continuous white lattice and roof lights, with a daylight band above the units.
  for (const [u, v, w, d, h] of [
    [8.4, 0.61, 17.9, 7.6, 4.89],
    [85.59, 1.92, 41.2, 8.05, 5.19],
  ]) {
    b(steel, u, h, v, w, 0.26, d)
    for (let q = u - w / 2 + 0.58; q < u + w / 2; q += 3.79) {
      b(iron, q, h - 0.25, v, 0.153, 0.292, d)
      b(glow, q, h - 0.417, v, 0.145, 0.057, 2.337)
    }
  }
  for (const side of [-1, 1]) {
    const v = side > 0 ? 15.88 : -8.29
    for (let k = 0; k < 24; k++) {
      const u = 18.05 + k * 1.99
      b(sky, u, 7.054, v, 1.944, 2.114, 0.114)
      b(steel, u - 0.974, 7.11, v, 0.083, 2.47, 0.161)
    }
    for (const h of [5.96, 8.183]) b(steel, 41.05, h, v, 48.12, 0.13, 0.19)
  }
  for (let i = 0; i < 8; i++) {
    const u = 20.11 + i * 5.99
    for (let j = 0; j < 3; j++) {
      const v = -4.294 + j * 8.11
      put(cube, 0xe6e6de, u, 8.79, v, 5.968, 0.139, 8.13, 0, 0, 0.053, false)
      put(cube, steel, u, 8.915, v + 1.41, 5.98, 0.041, 3.85, 0, 0, 0.053, true)
      put(cube, sky, u, 8.612, v - 0.82, 5.795, 0.04, 1.169, 0, 0, 0, false)
      b(steel, u, 8.473, v - 3.96, 6.01, 0.394, 0.214)
      for (let k = -5; k <= 5; k++) b(0xb3b7b7, u + k * 0.496, 8.672, v, 0.036, 0.033, 7.69, 0, 0, 0.052)
    }
  }
  for (let i = 0; i <= 8; i++) {
    const u = 17.164 + i * 5.961
    b(steel, u, 8.31, 3.78, 0.236, 0.511, 24.44)
    b(iron, u, 8.064, 3.78, 0.292, 0.063, 24.47)
    b(steel, u, 6.56, 1.4, 0.123, 0.143, 19.79)
    for (let j = 0; j < 10; j++) {
      const v = -7.35 + j * 2.019
      b(steel, u, 7.331, v, 0.103, 0.101, 2.572, 0, 0, j % 2 ? 0.664 : -0.664)
    }
    for (const side of [-1, 1]) {
      const v = side > 0 ? 11.31 : -8.064
      b(steel, u, 4.129, v, 0.239, 8.183, 0.241)
      b(steel, u, 5.607, v - side * 1.713, 0.209, 0.208, 5.898, 0, 0, side * 0.929)
      poleAt(iron, u, 7.529, v - side * 4.911, 0.044, 1.082)
      poleAt(steel, u, 6.873, v - side * 4.911, 0.723, 0.291)
      poleAt(glow, u, 6.709, v - side * 4.911, 0.682, 0.052)
    }
  }
  yield
  // Triangular bunting passes right across the hall.
  const triangle = new T.BufferGeometry()
  triangle.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      [-0.5, 0.5, 0, 0, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, 0, -0.5, 0, -0.5, 0.5, 0],
      3,
    ),
  )
  triangle.computeVertexNormals()
  for (let row = 0; row < 6; row++) {
    const u = 21.45 + row * 7.75
    for (let j = 0; j < 44; j++) {
      const v = -7.97 + j * 0.449,
        y = 4.72 + 0.011 * (v - 1.63) ** 2
      b(iron, u, y, v, 0.018, 0.019, 0.467, 0, 0, -0.022 * (v - 1.63))
      put(
        triangle,
        flags[(j + row * 5) % 6],
        u,
        y - 0.239,
        v,
        0.381,
        0.49,
        1,
        Math.PI / 2,
        0.135 * Math.sin(j),
        0.129,
      )
    }
  }
  const kitchen = {
    2: ['Fresh bread', 'Pastries', 'Sandwiches'],
    3: ['Bánh mì', 'Noodles', 'Vietnamese coffee'],
    5: ['Breakfast', 'Toasties', 'Coffee & cake'],
    12: ['Local beers', 'Natural wine', 'Cider'],
    14: ['Breakfast', 'Hot lunches', 'Tea & coffee'],
    19: ['Curries', 'Rice', 'Spices'],
    22: ['Jazz Kissa', 'Filter coffee', 'Tea'],
    23: ['Cheese', 'Deli salads', 'Sandwiches'],
    26: ['Fresh bagels', 'Filled bagels', 'Coffee'],
    27: ['Loose leaf tea', 'Herbal teas', 'Chai'],
    32: ['Korean kitchen', 'Japanese kitchen', 'Rice bowls'],
    33: ['Margherita', 'Pepperoni', 'Vegetarian'],
    36: ['Sausage rolls', 'Pastry', 'Hot snacks'],
    39: ['Pita & dips', 'Greek salad', 'Souvlaki'],
    43: ['Hot sandwiches', 'Bacon rolls', 'Lunch'],
    45: ['Tacos', 'Salsa', 'Tortillas'],
  }
  function chalk(title, lines) {
    return new T.MeshBasicMaterial({
      map: canvas(448, 480, (g, w, h) => {
        g.fillStyle = '#1d2a29'
        g.fillRect(0, 0, w, h)
        g.strokeStyle = '#dcb473'
        g.lineWidth = 3
        g.strokeRect(13, 14, w - 26, h - 28)
        g.textAlign = 'center'
        g.fillStyle = '#f3d8a3'
        g.font = 'italic bold 50px Georgia'
        g.fillText(title, w / 2, 92, 380)
        g.fillRect(91, 133, 266, 2)
        g.fillStyle = '#f9f1e3'
        g.font = 'italic 37px Georgia'
        lines.forEach((line, j) => g.fillText(line, w / 2, 218 + j * 82, 385))
        g.fillStyle = '#fbbc65'
        g.fillText('✦', w / 2, 442)
      }),
    })
  }
  const platter = new T.CylinderGeometry(0.5, 0.39, 1, 24)
  const record = new T.CylinderGeometry(0.5, 0.5, 1, 28).rotateX(Math.PI / 2)
  const pastry = new T.TorusGeometry(0.099, 0.041, 8, 18).rotateX(Math.PI / 2)
  function meal(k, x, y, v, j) {
    const tea = [5, 12, 14, 22, 27].includes(k)
    if (tea) {
      for (let i = -1; i <= 1; i++) {
        const X = x + i * 0.173
        poleAt(cream, X, y + 0.016, v, 0.168, 0.027)
        poleAt(i === 1 ? teal : cream, X, y + 0.089, v, 0.115, 0.123)
        poleAt(0x422316, X, y + 0.153, v, 0.097, 0.008)
        put(pastry, cream, X + 0.062, y + 0.087, v, 0.337, 0.337, 0.337, 0, 0, Math.PI / 2)
      }
      return
    }
    put(platter, cream, x, y + 0.047, v, 0.49, 0.088, 0.49)
    if (k === 26) {
      for (let i = 0; i < 3; i++)
        put(pastry, i % 2 ? 0xb86e32 : 0xd5944a, x, y + 0.126 + i * 0.067, v, 1, 1, 1)
    } else if (k === 33) {
      poleAt(0xb75e26, x, y + 0.106, v, 0.468, 0.05)
      poleAt(0xf1c164, x, y + 0.135, v, 0.421, 0.016)
      for (let i = 0; i < 14; i++)
        poleAt(
          i % 3 ? 0xad3823 : 0x387137,
          x + 0.171 * Math.sin(i * 2.44),
          y + 0.15,
          v + 0.13 * Math.cos(i * 7),
          0.054,
          0.015,
        )
    } else if ([3, 2, 36, 43].includes(k)) {
      for (let i = -1; i <= 1; i++) {
        put(orb, i % 2 ? 0xbd7237 : 0xe7a855, x + i * 0.126, y + 0.147, v, 0.138, 0.137, 0.361)
        for (let n = -1; n <= 1; n++)
          b(cream, x + i * 0.126, y + 0.208, v + n * 0.067, 0.084, 0.008, 0.019, 0.16)
      }
    } else {
      for (let i = 0; i < 29; i++) {
        const a = i * 2.398 + j,
          r = 0.031 * Math.sqrt(i)
        const c = [0x798540, 0x538c3e, 0xc83e28, 0xd5be63, 0xe7e2c9, 0x612e25]
        b(
          c[(i + j) % c.length],
          x + r * Math.sin(a),
          y + 0.203 - r * 0.426,
          v + r * Math.cos(a),
          0.081,
          0.076,
          0.071,
          a,
          0.24 * Math.sin(a),
          0.19,
        )
      }
      if (j % 2)
        for (const d of [-1, 1]) {
          b(oak, x + 0.093 * d, y + 0.243, v, 0.012, 0.012, 0.47)
          for (let i = -2; i <= 2; i++)
            b(
              i % 3 ? 0x8c4528 : 0xc97337,
              x + d * 0.093,
              y + 0.242,
              v + i * 0.066,
              0.076,
              0.062,
              0.063,
              0.149,
            )
        }
    }
  }
  function stock(k, u, y, v, w, side) {
    const color = [0xbf3d35, 0xdaa62c, 0x487961, 0x673028, 0x436684, 0xd3cc95]
    const veg = [0xd75c21, 0x9ea93f, 0xbd3e2c, 0x6b923d, 0xf6cb51, 0x8e4059]
    const count = Math.max(2, Math.floor(w / 0.66))
    for (let j = 0; j < count; j++) {
      const x = u + ((j - (count - 1) / 2) * w) / count
      if (kitchen[k]) {
        meal(k, x, y, v, j)
        continue
      }
      if (k === 28) {
        b(oak, x, y + 0.124, v, w / count - 0.028, 0.247, 0.491)
        for (let l = 0; l < 8; l++) {
          const z = v + side * (0.167 - 0.04 * l)
          b(cloth[(j + l) % 7], x, y + 0.321 + l * 0.019, z, 0.426, 0.408, 0.034)
          put(record, iron, x, y + 0.383 + l * 0.019, z + side * 0.022, 0.352, 0.352, 0.017)
          put(record, flags[(j + l) % 6], x, y + 0.383 + l * 0.019, z + side * 0.034, 0.121, 0.121, 0.013)
        }
        continue
      }
      if (k === 4) {
        pot(x, y, v, j)
        continue
      }
      if ([16, 24, 25, 29, 10].includes(k)) {
        b(iron, x, y + 0.93, v, 0.712, 0.032, 0.036)
        for (let i = 0; i < 6; i++) {
          const X = x - 0.277 + i * 0.106
          b(oak, X, y + 0.832, v, 0.025, 0.214, 0.058)
          b(cloth[(i + j) % 7], X, y + 0.464, v, 0.092, 0.602, 0.42)
        }
        continue
      }
      b(oak, x, y + 0.068, v, w / count - 0.044, 0.129, 0.55)
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++) {
          const X = x + (i - 1.5) * 0.134,
            Z = v + (r - 1) * 0.146
          if ([1, 7, 8, 13, 17, 20, 28, 30, 41, 44].includes(k)) {
            b(color[(j + i + r) % 6], X, y + 0.236, Z, 0.117, 0.284 + 0.03 * Math.sin(i), 0.048)
            b(cream, X, y + 0.27, Z + side * 0.029, 0.088, 0.081, 0.018)
          } else if ([6, 9, 12, 18, 27, 31, 35].includes(k)) {
            poleAt(color[(j + r) % 6], X, y + 0.247, Z, 0.118, 0.26)
            poleAt(cream, X, y + 0.25, Z, 0.12, 0.096)
            poleAt(iron, X, y + 0.401, Z, 0.079, 0.049)
          } else {
            const egg = k === 42 || k === 37,
              fruit = k === 21 || k > 60
            put(
              orb,
              egg ? cream : fruit ? veg[(k + j) % 6] : [0xe2ab59, 0xbc713a, 0xf1d293][(i + j) % 3],
              X,
              y + 0.187 + 0.031 * Math.sin(i + 7 * j),
              Z,
              0.133,
              egg ? 0.166 : 0.128,
              0.152,
            )
          }
        }
      b(iron, x, y + 0.089, v + side * 0.284, 0.23, 0.129, 0.025)
      b(cream, x, y + 0.101, v + side * 0.301, 0.155, 0.023, 0.01)
    }
  }
  // Small court at the eastern exit, perpendicular to the main arcade.
  function court(t) {
    const { u, v, w, n, name } = t
    b(iron, u, 2.293, v, 0.22, 4.584, w)
    b(0x493627, u - 0.179, 1.622, v, 0.233, 2.521, w - 0.177)
    b(traderSign(t, '#084743', '#fff5de'), u - 0.252, 3.215, v, w - 0.132, 0.591, 0.066, -Math.PI / 2)
    b(label(String(n), '#008783', '#fff', 'bold 100px Arial', 128, 128), u - 0.3, 2.536, v - w / 2 + 0.33, 0.445, 0.46, 0.069, -Math.PI / 2)
    b(glow, u - 0.382, 3.722, v, 0.23, 0.058, w - 0.212)
    if (n === 23) {
      b(chalk(name, kitchen[n]), u - 0.434, 2.058, v - 0.726, 1.484, 1.441, 0.073, -Math.PI / 2)
      for (let j = 0; j < 3; j++) {
        b(oak, u - 0.408, 1.385 + j * 0.471, v + 0.796, 0.371, 0.041, 1.456)
        for (let k = -2; k <= 2; k++) {
          poleAt(
            j % 2 ? 0xa75936 : 0x6a893c,
            u - 0.456,
            1.567 + j * 0.471,
            v + 0.796 + k * 0.245,
            0.171,
            0.313,
          )
          poleAt(brick, u - 0.456, 1.732 + j * 0.471, v + 0.796 + k * 0.245, 0.183, 0.049)
          poleAt(cream, u - 0.456, 1.563 + j * 0.471, v + 0.796 + k * 0.245, 0.177, 0.114)
        }
      }
    }
    b(pine, u - 1.074, 0.568, v, 0.811, 0.94, w - 0.211)
    b(oak, u - 1.074, 1.067, v, 0.857, 0.079, w - 0.095)
    for (let i = -5; i <= 5; i++) {
      const z = v + i * 0.269
      if (n === 23) {
        for (let j = 0; j < 3; j++)
          put(orb, j % 2 ? 0xe3b46d : 0xc27933, u - 0.9 - j * 0.217, 1.189, z, 0.224, 0.159, 0.223)
      } else {
        b(iron, u - 0.841, 2.617, v, 0.04, 0.052, 3.122)
        b(oak, u - 0.841, 2.468, z, 0.028, 0.264, 0.021)
        b(cloth[(i + 6) % 7], u - 0.841, 2.038, z, 0.543, 0.831, 0.121)
      }
    }
    if (t.photo) {
      const i = photos.indexOf(t),
        j = Math.floor(i / 6)
      surf.quad(
        photo,
        ...world(u - 1.328, v - 0.612),
        ...world(u - 1.328, v + 0.612),
        1.429,
        1.223,
        ((i % 6) + 0.003) / 6,
        1 - (j + 0.997) / 5,
        ((i % 6) + 0.997) / 6,
        1 - (j + 0.003) / 5,
      )
    }
    obstacle(u - 0.784, v, 1.467, w, 3.8)
  }
  // Signs and actual trader photography face the public part of the market.
  for (const t of units) {
    yield
    if (t.west) {
      court(t)
      continue
    }
    const { u, v, w, side: d, name, n } = t,
      a = d === 1 ? 0 : Math.PI
    const box = (m, x, y, z, W, H, D) => b(m, u + x, y, v + d * z, W, H, D, a)
    const colour = [pine, iron, 0x85382c, 0x875326, 0x27647a, 0x254e44][n % 6]
    box(iron, 0, 1.946, 0.083, w - 0.036, 3.84, 0.165)
    if (!name) {
      for (let j = 0; j < 31; j++) box(0x737e80, 0, 0.185 + j * 0.115, 0.176, w - 0.177, 0.104, 0.057)
      continue
    }
    box(colour, 0, 1.741, 0.171, w - 0.123, 3.23, 0.107)
    box(0x342b22, 0, 1.694, 0.239, w - 0.41, 2.546, 0.094)
    for (const j of [-1, 1]) box(steel, j * (w / 2 - 0.07), 1.996, 0.263, 0.136, 3.775, 0.276)
    box(cream, 0, 3.689, 0.488, w, 0.159, 0.957)
    box(glow, 0, 3.578, 0.781, w - 0.4, 0.037, 0.064)
    // Fix boards in front of the north arcade's uprights. One of the
    // uprights otherwise runs through the first letter on Streets Café.
    const boardDepth = v === -8.4 ? 0.492 : 0.319
    const bg = ['#134941', '#252926', '#7f2925', '#684329', '#165362', '#263b35'][n % 6]
    box(
      traderSign(t, bg, '#fff1d5', n % 3 === 1 ? 'bold 84px Georgia' : 'bold 77px Arial'),
      d * 0.22,
      3.214,
      boardDepth,
      w - 0.763,
      0.68,
      0.069,
    )
    box(
      label(String(n), '#008783', '#fff', 'bold 100px Arial', 128, 128),
      -(w / 2 - 0.367) * d,
      3.21,
      boardDepth + 0.053,
      0.474,
      0.49,
      0.079,
    )
    if (kitchen[n]) {
      const X = (w / 2 - 0.956) * d
      box(oak, X, 2.119, 0.547, 1.522, 1.543, 0.096)
      box(chalk(name, kitchen[n]), X, 2.119, 0.619, 1.439, 1.452, 0.06)
      box(steel, 0, 1.173, 0.517, w - 0.624, 0.098, 0.399)
      if (w > 4.5) {
        box(0x877d69, 0, 2.671, 0.373, w - 3.34, 0.234, 0.389)
        for (let j = 0; j < 4; j++) box(iron, 0, 2.6 + j * 0.049, 0.574, w - 3.38, 0.019, 0.02)
        for (let i = -4; i <= 4; i++) {
          poleAt(cream, u + i * 0.096, 1.407, v + d * 0.432, 0.083, 0.351)
          poleAt(cloth[(i + 5) % 7], u + i * 0.096, 1.633, v + d * 0.432, 0.057, 0.124)
        }
      }
    } else
      for (let j = 0; j < 4; j++) {
        const Y = 0.978 + j * 0.444
        box(oak, 0, Y, 0.402, w - 0.438, 0.042, 0.328)
        for (let k = 0; k < Math.floor((w - 0.63) / 0.195); k++) {
          const X = -w / 2 + 0.41 + k * 0.195
          const h = 0.201 + 0.113 * Math.abs(Math.sin(n * k + j))
          box(cloth[(n + Math.floor(k / 4) + j) % 7], X, Y + h * 0.5 + 0.04, 0.399, 0.171, h, 0.193)
          box(cream, X, Y + 0.143, 0.504, 0.142, 0.067, 0.014)
        }
      }
    const counter = w - 0.481
    box(colour, 0, 0.547, 1.041, counter, 0.893, 0.641)
    box(oak, 0, 1.012, 1.041, counter + 0.082, 0.095, 0.749)
    for (let j = -counter / 2 + 0.11; j < counter / 2; j += 0.137)
      box(oak, j, 0.562, 1.374, 0.032, 0.803, 0.022)
    stock(n, u, 1.064, v + d * 1.066, counter - 0.268, d)
    obstacle(u, v + d * 0.776, w - 0.06, 1.489, 2.98)
    shade(u, v + d * 1.1, w * 1.38, 2.06)
    const id = photos.indexOf(t)
    if (id !== -1) {
      const X = u - d * (w / 2 - 0.949)
      box(iron, X - u, 2.167, 0.588, 1.36, 1.4, 0.118)
      const left = world(X - d * 0.639, v + d * 0.653),
        right = world(X + d * 0.639, v + d * 0.653)
      const i = id % 6,
        j = Math.floor(id / 6)
      surf.quad(
        photo,
        ...left,
        ...right,
        1.528,
        1.276,
        (i + 0.005) / 6,
        1 - (j + 0.995) / 5,
        (i + 0.995) / 6,
        1 - (j + 0.005) / 5,
      )
    }
    if (w > 4.41 || (!kitchen[n] && n % 3 !== 0))
      vendor(u + (kitchen[n] ? 0 : d * 0.417), v + d * 0.664, d > 0 ? Math.PI : 0, n)
  }
  // Removable pitched stalls. Leave a straight path between the two street entrances.
  for (const [r, v] of [-3.52, 5.46, 7.59].entries()) {
    for (let i = 0; i < 9; i++) {
      yield
      if (r === 2 && i % 4 === 2) continue
      const u = 23.147 + 4.348 * i,
        d = r === 1 ? -1 : 1,
        k = 61 + r * 9 + i
      const tint = cloth[(i * 3 + r * 2) % 7]
      const len = 3.24
      shade(u, v, 5.13, 3.24)
      b(tint, u, 0.596, v, len, 0.974, 1.21)
      b(oak, u, 1.091, v, len + 0.092, 0.081, 1.287)
      b(cream, u, 1.143, v, len + 0.093, 0.034, 1.289)
      for (const side of [-1, 1]) {
        for (const end of [-1, 1]) b(oak, u + side * 1.569, 1.339, v + end * 0.632, 0.084, 2.459, 0.084)
        b(oak, u + side * 1.569, 2.47, v, 0.084, 0.088, 1.629)
        b(oak, u + side * 1.569, 2.645, v, 0.084, 0.488, 0.084)
        b(tint, u, 2.662, v + side * 0.472, 3.63, 0.064, 1.058, 0, 0, side * 0.436)
        b(tint, u, 2.353, v + side * 0.932, 3.63, 0.202, 0.043)
        for (let j = -6; j <= 6; j++) b(cream, u + j * 0.277, 2.368, v + side * 0.954, 0.066, 0.176, 0.015)
      }
      const type = [k, 28, 4, 31, 41, 9, 24, k, 2][(i + r * 4) % 9]
      const caption = [
        'FRUIT & VEG',
        'RECORDS',
        'PLANTS',
        'HONEY',
        'PRINTS',
        'CANDLES',
        'VINTAGE',
        'PRODUCE',
        'BAKERY',
      ][(i + r * 4) % 9]
      const sign = fascia(caption, ['#265149', '#743a31', '#304459'][i % 3], '#fff3d7', 'bold 87px Georgia')
      b(sign, u, 0.699, v + d * 0.631, 2.257, 0.441, 0.055, d === 1 ? 0 : Math.PI)
      for (let k = -14; k <= 14; k++) b(tint, u + k * 0.106, 0.567, v + d * 0.611, 0.025, 0.916, 0.019)
      stock(type, u, 1.155, v, 3.18, d)
      if (r < 2) {
        for (let k = -5; k <= 5; k++) {
          const h = 2.256 + 0.114 * (k / 5) ** 2
          b(iron, u + k * 0.297, h, v + d * 0.698, 0.307, 0.013, 0.014, 0, 0.009 * k)
          put(orb, glow, u + k * 0.297, h - 0.059, v + d * 0.698, 0.051, 0.081, 0.051)
        }
        if (i % 3 === 0) {
          const x = u - d * 1.202,
            z = v + d * 1.366
          const foods =
            type > 60
              ? ['Apples', 'Tomatoes', 'Seasonal fruit']
              : type === 41
                ? ['Prints', 'Postcards', 'Originals']
                : ['Made locally', 'Browse', 'Today']
          b(oak, x, 0.674, z, 0.661, 1.121, 0.064, 0, 0, -d * 0.13)
          b(
            chalk(caption, foods),
            x,
            0.753,
            z + d * 0.066,
            0.594,
            0.884,
            0.04,
            d === 1 ? 0 : Math.PI,
            0,
            -0.13,
          )
          b(oak, x, 0.632, z - d * 0.243, 0.628, 1.063, 0.041, 0, 0, d * 0.29)
          obstacle(x, z, 0.691, 0.426, 1.249)
          shade(x, z, 1.121, 0.913)
        }
        if (i % 3 === 2) {
          const x = u + d * 1.099,
            z = v + d * 1.26
          b(oak, x, 0.249, z, 0.816, 0.273, 0.685)
          stock(type === 4 ? 4 : 65, x, 0.406, z, 0.815, d)
          obstacle(x, z, 0.816, 0.688, 1.063)
        }
      }
      if ([1, 4, 6].includes(i)) {
        for (let j = -2; j <= 2; j++) {
          const X = u + j * 0.568
          b(iron, X, 1.864, v - d * 0.452, 0.487, 0.615, 0.055)
          b(cream, X, 1.864, v - d * 0.407, 0.449, 0.572, 0.049)
          b(cloth[(i + r + 2 + j) % 7], X, 1.864, v - d * 0.369, 0.363, 0.473, 0.047)
          put(orb, flags[(r + 3 + j) % 6], X, 1.901, v - d * 0.33, 0.224, 0.224, 0.014)
        }
      }
      obstacle(u, v, 3.232, 1.41, 2.886)
      if (r === 0 || (r === 1 && i % 3 === 0)) vendor(u + 0.32, v - 0.96 * d, d > 0 ? Math.PI : 0, k)
    }
  }
  yield
  // Drinks tables at the wider end of the open arcade.
  for (const u of [88, 91.44, 94.88, 98.32, 101.76]) {
    poleAt(iron, u, 0.489, 4.439, 0.114, 0.777)
    poleAt(iron, u, 0.166, 4.439, 0.554, 0.066)
    poleAt(oak, u, 0.914, 4.439, 1.145, 0.099)
    meal(5, u, 0.969, 4.439, 0)
    for (const d of [-1, 1]) {
      b(pine, u + 0.827 * d, 0.574, 4.439, 0.459, 0.079, 0.446)
      b(pine, u + 1.031 * d, 0.816, 4.439, 0.071, 0.521, 0.468)
      for (const e of [-1, 1])
        for (const f of [-1, 1])
          b(iron, u + 0.827 * d + 0.168 * e, 0.332, 4.439 + f * 0.179, 0.041, 0.432, 0.041)
    }
    shade(u, 4.439, 3.22, 1.634)
    obstacle(u, 4.439, 2.113, 1.127, 1.14)
  }
  // Both flights reach the same balcony. Low walls stop cars at their foot.
  b(0x3c474a, 41.09, gallery - 0.137, 13.786, 47.863, 0.274, 4.63)
  b(cream, 41.09, gallery - 0.198, 11.43, 47.92, 0.327, 0.129)
  for (const u of stairs) {
    for (let k = 0; k < 24; k++) {
      const z = 3.45 + (k + 0.5) / 3,
        y = 0.105 + ((k + 1) * (gallery - 0.105)) / 24
      b(0x81603f, u, y - 0.111, z, 2.023, 0.222, 0.337)
      b(0xe9ba51, u, y, z - 0.134, 2.036, 0.03, 0.067)
      for (const d of [-1, 1]) {
        b(iron, u + d * 0.983, y + 0.476, z, 0.04, 1.079, 0.042)
        b(oak, u + d * 0.983, y + 0.995, z, 0.089, 0.093, 0.395, 0, 0, -0.465)
      }
    }
    for (const d of [-1, 1]) border(u + d * 1.012, 3.45, u + d * 1.012, 11.56, 5.3)
    wall(world(u - 1.016, 3.449), world(u + 1.016, 3.449), 1.2, false, 0, true)
    b(fascia('Studios    ↑'), u, 3.859, 3.491, 1.966, 0.352, 0.06, Math.PI)
  }
  for (const [a, bx] of [
    [17.12, 18.094],
    [20.11, 62.11],
    [64.13, 65.04],
  ]) {
    border(a, 11.47, bx, 11.47, 5.28, 3.81)
    b(oak, (a + bx) / 2, 5.153, 11.477, bx - a, 0.085, 0.115)
    for (let j = a; j < bx; j += 0.159) b(iron, j, 4.623, 11.477, 0.036, 1.047, 0.036)
  }
  for (let j = 0; j < 12; j++) {
    const u = 19.278 + j * 3.958
    b(0x314646, u, 5.754, 15.977, 3.879, 3.268, 0.191)
    b(glass, u - 0.686, 5.443, 15.821, 2.089, 1.827, 0.188)
    b(oak, u + 0.974, 5.326, 15.798, 1.017, 2.41, 0.214)
    b(glass, u + 0.974, 5.55, 15.648, 0.817, 1.518, 0.11)
    b(
      fascia('STUDIO   ' + String(j + 1).padStart(2, '0'), '#21353d'),
      u,
      6.906,
      15.736,
      3.55,
      0.493,
      0.082,
      Math.PI,
    )
    if (j % 2 === 0) pot(u - 1.516, gallery, 15.174, j)
  }
  yield
  // Studio directory is alphabetical. Published studio numbers aren't available.
  const list = new T.MeshBasicMaterial({
    map: canvas(768, 864, (g, W, H) => {
      g.fillStyle = '#123b3c'
      g.fillRect(0, 0, W, H)
      g.fillStyle = '#92e5d2'
      g.font = 'bold 54px Arial'
      g.fillText('THE STUDIOS', 56, 92)
      g.fillStyle = '#fff4d9'
      g.font = '41px Arial'
      studioListings.forEach((row, j) => g.fillText(row[4], 42, 172 + 59 * j, 494))
    }),
  })
  studioListings.forEach((shop, j) => {
    paintMark(shop, list.map.image.getContext('2d'), list.map, '#123b3c', 637, 158 + 59 * j, 166, 47)
  })
  for (const u of [18.99, 63.15]) b(list, u, 5.636, 15.516, 1.578, 1.774, 0.061, Math.PI)
  for (const u of [17.12, 65.089]) {
    const d = u < 30 ? 1 : -1
    b(0x344948, u, 4.466, -5.71, 0.267, 8.81, 5.389)
    border(u, -8.4, u, -3.031, 8.822)
    b(map, u + d * 0.178, 2.053, -5.727, 3.625, 1.823, 0.07, (d * Math.PI) / 2)
    b(fascia('MARKET DIRECTORY'), u + d * 0.178, 3.251, -5.727, 3.628, 0.51, 0.08, (d * Math.PI) / 2)
    for (const z of [1.38, 9.92]) {
      b(steel, u, 6.711, z, 0.431, 3.329, 8.58)
      for (let i = -3; i <= 3; i++) b(sky, u, 6.622, z + i * 1.156, 0.463, 2.77, 1.069)
    }
  }
  const entry = fascia('BRIGHTON OPEN MARKET', '#00585a', '#fff8e8', '900 68px Arial')
  venueSign(entry.map, listings[0], { board: '#fffdf6', ink: '#11141b' }, 0, 0, 768, 128, 7.04)
  for (const [u, v, d] of [
    [-1.65, 0.63, -1],
    [106.12, 1.92, 1],
  ]) {
    b(pine, u, 4.426, v, 0.39, 1.18, 7.83)
    b(entry, u + d * 0.223, 4.43, v, 7.415, 1.054, 0.102, (d * Math.PI) / 2)
    for (const side of [-1, 1]) {
      b(pine, u, 2.009, v + side * 3.576, 0.443, 3.988, 0.367)
      b(teal, u + d * 0.23, 2.009, v + side * 3.576, 0.046, 3.858, 0.212)
      pot(u - d * 0.5, 0.109, v + side * 3.117, side + 3)
    }
    b(
      fascia(d === 1 ? 'Ditchling Road   →   The Level' : 'A23    ↑'),
      u - d * 0.394,
      3.928,
      v,
      5.01,
      0.839,
      0.133,
      (-d * Math.PI) / 2,
    )
  }
  for (const [u, d] of [
    [17.334, -1],
    [64.75, 1],
  ]) {
    b(
      fascia(d < 0 ? 'A23   ↑' : 'Ditchling Road   ↑', '#114347'),
      u,
      4.048,
      1.13,
      5.99,
      0.839,
      0.082,
      (-d * Math.PI) / 2,
    )
  }
  yield
  yield* assemble()
  yield* surf.assemble()
  fixedScenery(root)
  yield* prepareCanvases(root, renderer)
}
