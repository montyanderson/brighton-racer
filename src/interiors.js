import { archShop, terraceY, kioskShop } from './piazzaPlan.js'
import { openDoors } from './centre/plan.js'
import { outfitCafe } from './seaVillage.js'
import { lanesBusinesses } from './lanesPlan.js'
import { customBay } from './leisurePlan.js'
import { aquariumDoor, atAquarium } from './esplanadePlan.js'
import { mallDoor } from './coast.js'
import { shipStreet } from './trading.js'
import { glazing } from './shopwindow.js'
import * as T from 'three'
import { data, shops } from './streets.js'
import { canvas, clamp, mesh, scenery, pole, tau, orb, cube } from './art.js'
import { logoCard } from './frontage.js'
import { character } from './people.js'
const kinds = new Set([
  'cafe',
  'bakery',
  'fast_food',
  'restaurant',
  'pub',
  'bar',
  'clothes',
  'shoes',
  'books',
  'music',
  'houseware',
  'gift',
  'florist',
  'garden_centre',
  'convenience',
  'newsagent',
  'supermarket',
  'wine',
  'deli',
  'art',
  'antiques',
])
export const stores = data.shops
  .concat(shops.outer)
  .filter(
    (s) =>
      s[3] &&
      !customBay(s) &&
      !kioskShop(s) &&
      (archShop(s) ||
        (s[6] === 'Gardner Street' &&
          [
            'Pearls',
            'Daisy Daisy',
            'Whirligig',
            'The Spice Shop',
            'Bird & Blend Tea Co.',
            'Gelato Gusto',
          ].includes(s[4])) ||
        kinds.has(s[5]) ||
        openDoors(s).length ||
        ['erotic', 'variety_store'].includes(s[5])),
  )
stores.unshift(mallDoor)
// Include every doorway in each nearby cell, retaining the original
// survey order for adjacent units with overlapping entrance radii.
const doors = new Map()
const cell = (x) => Math.floor(x / 24)
const through = new Map()
for (const s of stores) {
  if (archShop(s)) {
    const exit = s.slice()
    exit[2] += Math.PI
    through.set(s, false)
    through.set(exit, true)
    register(s)
    register(exit)
    continue
  }
  const rooms = openDoors(s)
  if (!rooms.length) register(s)
  for (const { point, door, a, gap } of rooms) {
    for (const exit of [false, true]) {
      const entry = [...point(door), a + (exit ? Math.PI : 0), gap, ...s.slice(4)]
      through.set(entry, exit)
      register(entry)
    }
  }
}
export const leavingShop = (s) => through.get(s) === true
export function crossDoor(s) {
  if (!through.has(s)) return
  const [x, z, a] = s
  const target = [x + Math.sin(a) * 1.33, z - Math.cos(a) * 1.33, a]
  if (archShop(s)) target.push(terraceY(80, 0))
  return target
}
function register(s) {
  const [x, z, , , name] = s
  if (!name) return
  for (let i = cell(x - 11); i <= cell(x + 11); i++)
    for (let j = cell(z - 11); j <= cell(z + 11); j++) {
      const key = i * 2000 + j
      if (!doors.has(key)) doors.set(key, [])
      doors.get(key).push(s)
    }
}
export function mallApproach(p) {
  const [x, z, a] = mallDoor,
    dx = p.x - x,
    dz = p.z - z
  const depth = dz * Math.cos(a) - dx * Math.sin(a)
  return depth >= -0.65 && depth <= 10 && Math.abs(dx * Math.cos(a) + dz * Math.sin(a)) <= 7.1
}
export function atDoor(p, facing) {
  if (atAquarium(p)) return aquariumDoor
  if (mallApproach(p)) return mallDoor
  let best = 3.22,
    found
  for (const s of doors.get(cell(p.x) * 2000 + cell(p.z)) || []) {
    const [x, z, a, w] = s
    const c = Math.cos(a),
      sn = Math.sin(a)
    const u = (p.x - x) * c + (p.z - z) * sn,
      depth = (p.z - z) * c - (p.x - x) * sn
    // The opposite pavement is often within reach on a narrow lane.
    // Select the side of the street the player is actually looking at.
    const look = facing == null ? 1 : Math.cos(a - facing)
    if (through.has(s)) {
      if (archShop(s) && p.y > -1.1) continue
      if (look > 0.33 && Math.abs(u) < w / 2 + 0.27 && depth >= 0 && depth < 2.27) return s
      continue
    }
    if (look < -0.27) continue
    if (lanesBusinesses.has(s[4]) && Math.abs(u) < w * 0.5 && depth >= 0 && depth < 5.954) return s
    if (shipStreet(s) && Math.abs(u) < 3.6 && depth >= 0 && depth < 5.65) return s
    if (depth < 0.02 || Math.abs(u) > w * 0.5 + 0.14) continue
    const d = Math.hypot(0.26 * u, depth - 0.4)
    if (d < best) {
      best = d
      found = s
    }
  }
  return found
}
const bagel = new T.TorusGeometry(0.079, 0.044, 12, 32)
const shade = new T.CylinderGeometry(0.18, 0.34, 0.24, 28, 1, true)
const bottle = new T.LatheGeometry(
  [
    [0, 0],
    [0.041, 0],
    [0.04, 0.16],
    [0.018, 0.202],
    [0.016, 0.279],
    [0.018, 0.281],
    [0.018, 0.29],
    [0, 0.29],
  ].map(([x, y]) => new T.Vector2(x, y)),
  12,
)
const table = new T.CylinderGeometry(0.54, 0.54, 0.063, 36)
const light = new T.MeshBasicMaterial({
  color: new T.Color(3, 2.36, 1.42),
})
const glass = new T.MeshPhysicalMaterial({
  color: 0xb6d7e1,
  roughness: 0.085,
  transparent: true,
  opacity: 0.18,
  metalness: 0.25,
  depthWrite: false,
})
const screen = new T.PlaneGeometry()
const shopFloor = canvas(1024, 1024, (g) => {
  for (let j = 0; j < 16; j++)
    for (let k = -1; k < 3; k++) {
      const x = k * 512 + (j % 2) * 256,
        y = j * 64
      g.fillStyle = ['#87583c', '#ac7553', '#97674a', '#926145', '#825c3d'][(j * 5 + k + 8) % 5]
      g.fillRect(x, y, 512, 64)
      for (let l = 0; l < 92; l++) {
        const v = y + ((l * 19) % 63)
        g.fillStyle = l % 2 ? '#ead2a521' : '#25141020'
        g.fillRect(x + ((l * 329) % 394), v, (l * 73) % 118, 1)
      }
      g.fillStyle = '#281414'
      g.fillRect(x, y, 512, 2)
      g.fillRect(x, y, 2, 64)
    }
})
shopFloor.wrapS = shopFloor.wrapT = T.RepeatWrapping
shopFloor.repeat.set(3, 3)
shopFloor.anisotropy = 8
const floorMaterial = new T.MeshStandardMaterial({
  map: shopFloor,
  bumpMap: shopFloor,
  bumpScale: 0.01,
  roughness: 0.45,
})
const ceramic = canvas(512, 512, (g) => {
  g.fillStyle = '#857f72'
  g.fillRect(0, 0, 512, 512)
  for (let j = 0; j < 8; j++)
    for (let k = -1; k < 4; k++) {
      const x = k * 128 + (j % 2) * 64
      g.fillStyle = ['#e1ded1', '#ccd4c7', '#e4e3d7'][(j + k + 4) % 3]
      g.fillRect(x, j * 64, 126, 62)
      g.fillStyle = '#fff9'
      g.fillRect(x, j * 64, 126, 2)
    }
})
ceramic.wrapS = ceramic.wrapT = T.RepeatWrapping
ceramic.repeat.set(6, 3)
const tileMat = new T.MeshStandardMaterial({
  map: ceramic,
  bumpMap: ceramic,
  bumpScale: 0.024,
  roughness: 0.24,
})
const ceiling = new T.MeshLambertMaterial({
  color: 0x4b4138,
})
const lightbox = new T.MeshBasicMaterial({
  color: new T.Color(1.4, 1.64, 1.9),
})
const forest = 0x18362c,
  wood = 0x744323,
  oak = 0xb88253,
  dark = 0x211e1d,
  cream = 0xe7debf,
  brass = 0xb98742
const colors = [
  0x1b3034, 0x7b3023, 0xecd3a4, 0x233546, 0xa27035, 0xe6dbbc, 0x84201d, 0x383e28, 0x435c73, 0x99623d,
  0x363239, 0x155653,
]
export function visit(shop, sky, scene, renderer) {
  // Brighton shop widths are estimated from the mapped frontage. Move the
  // wall fixtures inwards without squeezing staff, products or chairs.
  const width = clamp(shop[3], 3.85, 7.9)
  const inset = (7.9 - width) / 2
  const span = width / 7.9
  const pane = glazing(shop, scene, renderer)
  const compact = width < 6
  const tiny = width < 4.86
  const [, , , , name, kind, street, num] = shop
  const room = new T.Scene()
  room.environment = sky
  room.environmentIntensity = 0.31
  const bake = kind === 'bakery',
    dining = ['cafe', 'pub', 'bar', 'restaurant', 'fast_food'].includes(kind) && !bake
  const books = ['books', 'music', 'art'].includes(kind),
    clothes = ['shoes', 'erotic', 'clothes'].includes(kind),
    plant = ['garden_centre', 'florist'].includes(kind)
  const seed = [...name].reduce((v, c) => v + c.charCodeAt(0), 0),
    pick = (i) => colors[(seed + i) % colors.length]
  const color = kind === 'pub' ? 0x53382a : bake ? 0xe1d5bd : pick(5)
  const batch = scenery(room)
  const { finish } = batch
  let side = 0
  const put = (geo, c, x, ...rest) => batch.put(geo, c, x - side * inset, ...rest)
  const b = (...args) => put(cube, ...args)
  const bulb = (x, y, z, r) => put(orb, light, x, y, z, r, r, r, 0, 0, 0, false)
  const bar = (c, x, y, z, r, h) => put(pole, c, x, y, z, r, h, r)
  const sideWall = dining || bake ? tileMat : 0xd3ccba
  b(floorMaterial, 0, -0.053, 0, width, 0.105, 10.2)
  b(ceiling, 0, 3.81, 0, width, 0.19, 10.2)
  b(sideWall, 0, 1.86, -5, width, 3.75, 0.161)
  for (let s of [-1, 1]) {
    b(sideWall, s * (3.88 - inset), 1.86, 0, 0.132, 3.75, 10)
    b(color, s * (3.756 - inset), 0.691, 0, 0.115, 1.37, 9.98)
    b(wood, s * (3.737 - inset), 1.436, 0, 0.146, 0.091, 10)
    for (let z = -4; z < 5; z += 2) b(wood, 0, 3.56, z, 7.64 * span, 0.28, 0.123)
    b(pane, s * 1.9 * span, 1.93, 4.89, 3.82 * span, 3.8, 0.1)
    for (let k = 0; k < 5; k++) b(color, s * span * (0.08 + k * 0.89), 1.86, 4.78, 0.104, 3.72, 0.18)
    b(color, 0, 0.431, 4.758, 7.73 * span, 0.862, 0.178)
    b(color, 0, 2.656, 4.758, 7.73 * span, 0.117, 0.178)
  }
  const beachCafe = lanesBusinesses.has(name) && dining
  if (beachCafe) outfitCafe({ b, put }, width, name)
  if (kind === 'pub' && width >= 7.8) {
    for (let side of [-1, 1]) {
      b(wood, side * 3.693, 2.37, 0, 0.074, 1.866, 9.986)
      for (let j = -4; j <= 4; j++) {
        b(0xa55d31, side * 3.64, 2.342, j * 1.097, 0.055, 1.704, 1.019)
        b(0xc78444, side * 3.603, 2.372, j * 1.097, 0.016, 0.719, 0.719, 0, 0, 0.785)
        b(0x78371d, side * 3.585, 2.372, j * 1.097, 0.015, 0.514, 0.514, 0, 0, 0.785)
        b(cream, side * 3.569, 2.372, j * 1.097, 0.015, 0.232, 0.232, 0, 0, 0.785)
      }
      for (let h of [1.452, 1.572, 3.209, 3.262]) b(brass, side * 3.569, h, 0, 0.106, 0.034, 9.98)
    }
  }
  if (kind === 'garden_centre' && width >= 7.8) {
    for (let j = -16; j <= 16; j++) b(forest, j * 0.229, 1.86, -4.851, 0.22, 3.696, 0.037)
  }
  for (let s of [-1, 1])
    for (let z of [-2.67, 0.1, 2.72]) {
      bar(dark, 1.68 * s * span, 3.265, z, 0.023, 0.85)
      put(shade, brass, 1.68 * s * span, 2.82, z, 1, 1, 1)
      bulb(1.68 * s * span, 2.694, z, 0.155)
      const point = new T.PointLight(0xffdaab, 8, 5.1, 1.75)
      point.position.set(s * 1.68 * span, 2.54, z)
      room.add(point)
    }
  room.add(new T.HemisphereLight(0xffead4, 0xe0c5b1, 0.76))
  const windowLight = new T.DirectionalLight(0xffe9ca, 1.64)
  windowLight.position.set(-2, 3.4, 5)
  windowLight.castShadow = true
  windowLight.shadow.mapSize.set(1024, 1024)
  windowLight.shadow.normalBias = 0.006
  Object.assign(windowLight.shadow.camera, {
    left: -6,
    right: 6,
    top: 6,
    bottom: -6,
    near: 0.1,
    far: 18,
  })
  windowLight.shadow.camera.updateProjectionMatrix()
  room.add(windowLight)
  let sign
  const mark = logoCard(shop, (card) => {
    if (!sign) return
    sign.image.getContext('2d').drawImage(card, 32, 58, 208, 134)
    sign.needsUpdate = true
  })
  sign = canvas(1024, 256, (g) => {
    g.fillStyle = bake ? '#fff5e0' : '#172624'
    g.fillRect(0, 0, 1024, 256)
    g.strokeStyle = '#c9a867'
    g.lineWidth = 3
    g.strokeRect(9, 9, 1006, 238)
    if (mark) g.drawImage(mark, 32, 58, 208, 134)
    g.textAlign = 'center'
    g.fillStyle = bake ? '#b12022' : '#efdba8'
    g.font = 'bold 86px Georgia'
    g.fillText(name.toUpperCase(), mark ? 615 : 512, 131, mark ? 707 : 958)
    g.font = 'bold 28px Arial'
    g.fillStyle = bake ? '#223571' : '#fff4d6'
    g.fillText([num, street].filter(Boolean).join(' ').toUpperCase(), mark ? 615 : 512, 193, 688)
  })
  const fascia = new T.MeshBasicMaterial({
    map: sign,
  })
  if (!beachCafe)
    mesh(
      room,
      screen,
      fascia,
      0,
      2.742,
      -4.778,
      4.79 * Math.min(1, span * 1.32),
      1.195 * Math.min(1, span * 1.32),
      1,
      false,
    )
  for (let j = 0; j < 4; j++) {
    b(wood, 0, 0.46 + j * 0.387, -4.559, 6.48 * span, 0.058, 0.52)
    for (let k = 0; k < 37; k++) {
      const x = (k - 18) * 0.164
      if (Math.abs(x) > 3.24 * span - 0.13) continue
      if (bake) {
        for (let l = 0; l < 3; l++)
          put(bagel, 0xd79746, x, 0.534 + j * 0.387 + l * 0.092, -4.47, 0.66, 1, 0.65, 0, 0, 1.571)
      } else if (books || clothes) b(pick(k * 2 + j), x, 0.652 + j * 0.387, -4.51, 0.153, 0.285, 0.295)
      else {
        put(bottle, pick(k * 2 + j), x, 0.495 + j * 0.387, -4.41, 1.1, 1, 1.1)
        bar(k % 3 ? cream : brass, x, 0.586 + j * 0.387, -4.41, 0.094, 0.088)
      }
    }
  }
  // Counter, brass edging, case, till and a member of staff.
  b(bake ? 0x95989b : color, 0, 0.469, -2.67, 5.645 * span, 0.938, 1.028)
  if (!bake)
    for (let k = -Math.floor(27 * span); k <= Math.floor(27 * span); k++)
      b(dark, k * 0.102, 0.452, -2.14, 0.014, 0.82, 0.033)
  b(oak, 0, 0.967, -2.67, 5.794 * span, 0.11, 1.101)
  b(brass, 0, 0.869, -2.12, 5.785 * span, 0.04, 0.066)
  b(dark, 1.996 * span, 1.072, -2.598, 0.397, 0.085, 0.275)
  b(dark, 1.996 * span, 1.243, -2.598, 0.46, 0.283, 0.049, 0, 0, 0.27)
  b(0x426373, 1.996 * span, 1.252, -2.57, 0.369, 0.198, 0.021, 0, 0, 0.27)
  const assistant = character()
  assistant.g.position.set(1.45 * span, 0, -3.6)
  assistant.g.rotation.y = Math.PI
  assistant.g.updateMatrixWorld(true)
  for (const part of assistant.parts) {
    const mat = new T.Matrix4().copy(part.node.matrixWorld),
      p = new T.Vector3(),
      q = new T.Quaternion(),
      s = new T.Vector3()
    mat.decompose(p, q, s)
    const e = new T.Euler().setFromQuaternion(q, 'YXZ')
    put(part.geo, part.color, p.x, p.y, p.z, s.x, s.y, s.z, e.y, e.z, e.x)
  }
  if (bake || (dining && !name.startsWith('Bison Beer Bar'))) {
    b(glass, -0.79 * span, 1.297, -2.144, 3.68 * span, 0.585, 0.026)
    b(glass, -0.79 * span, 1.61, -2.57, 3.68 * span, 0.023, 0.875)
    for (let x of [-2.62, -0.79, 1.04]) bar(brass, x * span, 1.315, -2.169, 0.029, 0.621)
    const trays = Math.max(2, Math.floor(6 * span))
    for (let i = 0; i < trays; i++) {
      const centre = -0.79 * span + (i - (trays - 1) / 2) * 0.594
      b(cream, centre, 1.053, -2.61, 0.541, 0.062, 0.74)
      for (let j = 0; j < 6; j++) {
        let x = centre - 0.12 + (j % 2) * 0.255,
          z = -2.39 - Math.floor(j / 2) * 0.222
        const c = [0xc47b38, 0xe9ad66, 0xbd7b41, 0xa8642c, 0x8e512a, 0xd99950][i]
        if (bake) put(bagel, c, x, 1.128, z, 0.912, 1, 0.88, 0, 0, 1.57)
        else put(orb, c, x, 1.15, z, 0.222, 0.137, 0.19)
      }
    }
  }
  function planter(x, y, z, k) {
    bar(k % 2 ? 0x974c2d : cream, x, y + 0.154, z, 0.388, 0.307)
    bar(k % 2 ? 0x974c2d : cream, x, y + 0.298, z, 0.448, 0.079)
    for (let j = 0; j < 11; j++) {
      const a = (j * tau) / 11
      put(
        orb,
        j % 2 ? 0x516c36 : 0x314723,
        x + 0.143 * Math.cos(a),
        y + 0.441 + 0.079 * (j % 3),
        z + 0.143 * Math.sin(a),
        0.124,
        0.551,
        0.122,
        -a,
        -0.87,
      )
      if (plant)
        put(
          orb,
          pick(k * 2 + 3),
          x + 0.146 * Math.cos(a),
          y + 0.736 + 0.083 * (j % 3),
          z + 0.146 * Math.sin(a),
          0.12,
          0.162,
          0.121,
        )
    }
  }
  for (let s of [-1, 1]) {
    side = s
    planter(s * 3.18, 0, 4, 2)
    if (bake) {
      for (let j = 0; j < 6; j++) {
        b(0x797779, s * 3.37, 0.303 + j * 0.378, 0.66, 0.712, 0.042, 4.51)
        for (let k = 0; k < 18; k++) {
          const c = k % 2 === 0 ? 0xc9833b : 0xe0ac64
          put(orb, c, s * 3.319, 0.416 + j * 0.378, -1.438 + k * 0.241, 0.533, 0.163, 0.203)
        }
      }
    } else if (dining && compact && (tiny || s < 0)) {
      if (s < 0) continue
      b(wood, s * 3.432, 1.025, 0.87, 0.49, 0.082, 4.98)
      for (const z of [-0.94, 0.82, 2.629]) {
        bar(wood, s * 2.899, 0.708, z, 0.377, 0.071)
        bar(dark, s * 2.899, 0.358, z, 0.076, 0.709)
        bar(dark, s * 2.899, 0.041, z, 0.391, 0.078)
      }
    } else if (dining) {
      b(color, s * 3.471, 0.573, 1, 0.635, 1.129, 5.495)
      b(wood, s * 3.09, 0.385, 1, 0.53, 0.374, 5.495)
      for (let i = 0; i < 3; i++) {
        const x = s * 2.447,
          z = i * 1.812 - 0.868
        put(table, oak, x, 0.76, z, 1, 1, 1)
        bar(dark, x, 0.36, z, 0.113, 0.747)
        bar(dark, x, 0.043, z, 0.594, 0.08)
        bar(cream, x, 0.841, z, 0.116, 0.125)
        bar(dark, x, 0.907, z, 0.094, 0.013)
        bar(wood, s * 1.767, 0.526, z, 0.502, 0.098)
        bar(dark, s * 1.767, 0.264, z, 0.072, 0.528)
        bar(dark, s * 1.767, 0.044, z, 0.441, 0.08)
      }
    } else if (clothes) {
      for (let z of [-1.46, 3.411]) bar(dark, s * 2.978, 1.031, z, 0.066, 2.052)
      b(brass, s * 2.978, 2, 1, 0.049, 0.052, 5.059)
      for (let j = 0; j < 33; j++) {
        let z = j * 0.141 - 1.322
        const c = pick(j * 5 + (s > 0 ? 4 : 1))
        bar(brass, s * 2.978, 1.891, z, 0.019, 0.224)
        b(c, s * 2.978, 1.351, z, 0.561, 0.847, 0.104)
        for (let k of [-1, 1]) b(c, s * 2.978 + 0.306 * k, 1.493, z, 0.168, 0.568, 0.116, 0, k * 0.28)
      }
      b(wood, s * 2.978, 0.304, 1, 0.841, 0.064, 5.1)
    } else {
      for (let k = 0; k < 4; k++) b(wood, s * 3.349, 1.247, -1.55 + k * 1.74, 0.711, 2.51, 0.075)
      for (let j = 0; j < 5; j++) {
        const y = 0.322 + j * 0.456
        b(oak, s * 3.352, y, 1, 0.724, 0.068, 5.225)
        if (plant) {
          for (let k = 0; k < 9; k++) planter(s * 3.287, y, -1.296 + k * 0.556, j + k)
        } else
          for (let k = 0; k < 50; k++) {
            if (kind === 'garden_centre' && width >= 7.8) {
              if (k % 3) continue
              const radius = j % 2 ? 0.26 : 0.176
              bar(k % 4 ? cream : forest, s * 3.159, y + 0.133, -1.47 + k * 0.101, radius, 0.18)
              bar(0x192437, s * 3.159, y + 0.223, -1.47 + k * 0.101, radius + 0.004, 0.019)
              continue
            }
            const z = -1.47 + k * 0.101
            const c = pick(k * 7 + j)
            if (books) {
              const height = 0.195 + ((k * 91 + j) % 13) * 0.014
              b(c, s * 3.148, y + 0.035 + height / 2, z, 0.297, height, 0.089)
              b(cream, s * 2.997, y + 0.152, z, 0.011, 0.039, 0.079)
            } else {
              bar(c, s * 3.139, y + 0.176, z, 0.094, 0.283)
              bar(0xe8dac0, s * 3.139, y + 0.197, z, 0.096, 0.096)
            }
          }
      }
    }
  }
  finish()
  let x = 0,
    z = 3.4,
    angle = 0,
    pitch = -0.07
  return {
    room,
    name,
    look(dx, dy) {
      angle += dx * 0.004
      pitch = clamp(pitch - dy * 0.003, -1, 0.89)
    },
    update(keys, dt, camera) {
      const f = +!!keys.w - !!keys.s,
        r = +!!keys.d - !!keys.a,
        step = (dt * 2.25) / Math.max(1, Math.hypot(f, r))
      const limit = Math.max(0.142, (dining ? (tiny ? 2.36 : 1.22) : clothes ? 2.18 : 2.57) - inset)
      const left = dining && compact ? 2.64 - inset : limit
      x = clamp(x + step * (Math.sin(angle) * f + Math.cos(angle) * r), -left, limit)
      z = clamp(z + step * (Math.sin(angle) * r - Math.cos(angle) * f), -1.62, 4.18)
      camera.position.set(x, 1.627, z)
      camera.rotation.set(pitch, -angle, 0, 'YXZ')
      camera.fov = 68
      camera.updateProjectionMatrix()
    },
    dispose() {
      room.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      pane.dispose()
      windowLight.shadow.dispose()
      sign.dispose()
      fascia.dispose()
    },
  }
}
