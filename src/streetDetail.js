import { doorway, lowerSash, upperSash, roofTrim } from './joinery.js'
import { upstairs } from './roofSurvey.js'
import { edging } from './paving.js'
import { sceneryLod } from './sceneryLod.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { fixedScenery, scenery, tile, pole, blob } from './art.js'
import { mobile, safe } from './device.js'
import { gardenName } from './park.js'
import { nearest } from './streets.js'
import { relief } from './grade.js'
import { frameAt, leanBike } from './gardnerRow.js'
import { graphics, dice, leafSprigs } from './gardnerArt.js'
import { signPage } from './frontage.js'
import { recordCrates, chemist, laundry, bookseller } from './windowStock.js'
import { barberPole, goldLeaf } from './shopEffects.js'
import { fittings, shopJoinery, streetNumber, suspendedSign } from './shopFittings.js'
import { shopLayout } from './shopPlan.js'

const ink = 0x222528,
  oak = 0x95603e,
  brass = 0xc79349,
  cream = 0xf4e9d1
const colors = [
  0x8c3531, 0xce7347, 0x314b53, 0xb89b67, 0xab3c52, 0xd9aa43, 0xe7ddbf, 0x577a68, 0x784b45, 0x313239,
]
const sides = [-1, 1]
const cushion = mobile ? null : new RoundedBoxGeometry(1, 1, 1, 1, 0.178)
const bud = new T.IcosahedronGeometry(0.5, 0)
const sprig = new T.PlaneGeometry()
const taper = new T.CylinderGeometry(0.5, 0.354, 1, 10)
const shade = new T.CylinderGeometry(0.19, 0.5, 1, 12)
const warm = new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.31, 0.47) })
const contact = blob.clone()
contact.opacity = 0.51
const bottle = new T.LatheGeometry(
  [
    [0, 0],
    [0.49, 0],
    [0.45, 0.6],
    [0.18, 0.78],
    [0.18, 1],
    [0, 1],
  ].map(([x, y]) => new T.Vector2(x, y)),
  7,
)

function foliage({ shape }, u, y, v, r, flowers = false) {
  const count = safe ? 4 : mobile ? 7 : 12
  for (let k = 0; k < count; k++) {
    const a = k * 2.4,
      t = Math.sqrt(k / count),
      x = u + Math.sin(a) * r * t,
      z = v + Math.cos(a) * r * t
    const h = y + r * (0.42 - t * t * 0.62 + Math.sin(k * 7) * 0.28)
    shape(bud, [0x345629, 0x536123, 0x87923a, 0x4a682b][k % 4], x, h, z, r * 0.75, r * 0.84, r * 0.71, a)
    if (!safe) shape(sprig, leafSprigs(), x, h, z, r * 1.47, r * 1.58, 1, a, k * 1.7, Math.cos(a) * 1.06)
    if (flowers && k % 2 === 0)
      shape(bud, [0xdc3e48, 0xf69f9b, 0xfbd780][k % 3], x, h + r * 0.35, z + r * 0.29, 0.091, 0.088, 0.088)
  }
}
function pot(f, u, y, v, r) {
  f.shape(taper, 0x995035, u, y + r * 0.74, v, r * 1.55, r * 1.48, r * 1.55)
  f.shape(pole, 0xbc6a47, u, y + r * 1.39, v, r * 1.65, r * 0.22, r * 1.65)
  foliage(f, u, y + 1.88 * r, v, r, true)
}
function groundShadow({ pt, shape, base }, u, v, w, d) {
  shape(tile, contact, u, relief(...pt(u, v)) - base + 0.117, v, w, 1, d, 0, 0, 0, false)
}
function print(surf, { pt }, i, u, y, v, w, h) {
  const x = i % 3,
    z = Math.floor(i / 3)
  surf.quad(
    graphics(),
    ...pt(u - w / 2, v),
    ...pt(u + w / 2, v),
    y,
    h,
    (x + 0.01) / 3,
    1 - (z + 0.99) / 4,
    (x + 0.99) / 3,
    1 - (z + 0.01) / 4,
  )
}

function dressShop(f, surf, { unit, paint }) {
  const { box, shape, pt, base } = f
  const {
    id,
    shop: [x, z, , w, name, type],
  } = unit
  const layout = shopLayout(unit)
  const trim = fittings(unit, layout)
  const {
    room,
    door,
    width,
    side,
    center,
    span,
    windows: panes,
    double,
    canopy,
    overhang,
    cafe,
    pub,
    hotel,
    civic,
    flower,
    clothing,
    food,
  } = layout
  const rand = dice(2237 + id * 811)
  const pick = () => colors[Math.floor(rand() * colors.length)]
  const metal = pub || hotel || id % 3 === 1 ? brass : 0xbab9ad
  const wood = pub ? 0x583321 : oak
  const edge = w * 0.5 - 0.127
  const step = relief(...pt(door, 0.36)) - base
  box(0x887b6b, door, step * 0.5 + 0.088, 0.363, width + 0.1, 0.13 + Math.abs(step), 0.42)
  for (const u of double ? [door - 0.112, door + 0.112] : [door - side * width * 0.317]) {
    box(metal, u, 1.23, -0.029, 0.031, 0.48, 0.043)
    for (const k of sides) box(metal, u, 1.23 + k * 0.196, -0.072, 0.04, 0.043, 0.135)
  }
  for (const k of sides) {
    box(paint, door + k * (width * 0.5 - 0.037), 1.31, -0.162, 0.084, 2.34, 0.098)
    box(paint, edge * k, 0.345, 0.287, 0.25, 0.56, 0.17)
    box(paint, edge * k, 2.427, 0.303, 0.256, 0.206, 0.218)
    box(metal, edge * k, 0.622, 0.326, 0.229, 0.039, 0.124)
    box(ink, edge * k, 2.523, 0.352, 0.294, 0.045, 0.183)
  }
  box(0x17191a, 0, 3.264, 0.312, w + 0.022, 0.049, 0.203)
  box(metal, 0, 2.563, 0.343, w, 0.019, 0.095)
  shopJoinery(box, unit, layout, trim, paint, metal, mobile)
  if (!safe) goldLeaf(f, surf, door, width, streetNumber(unit.shop[7]), trim.classic)
  groundShadow(f, 0, 0.264, w * 1.36, 1.14)
  if (canopy) {
    box(cream, 0, 2.131, 0.331 + overhang, w, 0.022, 0.014)
    for (const k of sides)
      box(ink, edge * k, 2.144, 0.301 + overhang / 2, 0.027, 0.033, overhang, 0, 0, -0.13)
  }
  if (!safe && unit.style?.detail === 'bulbs') {
    for (let i = -5; i <= 5; i++) {
      const b = (w - 0.24) * i * 0.1
      box(ink, b, 3.293, 0.414, 0.075, 0.06, 0.12)
      shape(blob, warm, b, 3.256, 0.469, 0.064, 0.071, 0.064)
    }
  } else if (!safe && id % 3 === 2) {
    for (const k of sides) {
      box(ink, k * w * 0.281, 3.424, 0.49, 0.047, 0.034, 0.612)
      box(ink, k * w * 0.281, 3.375, 0.767, 0.39, 0.107, 0.129)
      box(warm, k * w * 0.281, 3.317, 0.76, 0.341, 0.014, 0.093)
    }
  }
  const electronics = /^(mobile_phone|electronics|computer|bookmaker)$/.test(type)
  const studio = /^(beauty|hairdresser|barber|tattoo|optician|massage)$/.test(type)
  const art = /^(art|antiques|gift|interior_decoration|photography|jewelry|furniture)$/.test(type)
  const shelf = food || type === 'newsagent'
  for (const { center, span, bays } of panes) {
    const section = span / bays
    for (let j = 0; j < bays; j++) {
      const u = center + section * (j + 0.5 - bays * 0.5)
      // A warm pendant or a recessed strip above each display.
      if ((pub || cafe || hotel) && section > 0.65) {
        const y = 1.84 + rand() * 0.29
        box(ink, u, (2.47 + y) * 0.5, -0.68, 0.017, 2.49 - y, 0.016)
        shape(shade, pub ? 0x57705b : metal, u, y, -0.68, 0.354, 0.177, 0.354)
        shape(pole, warm, u, y - 0.099, -0.68, 0.31, 0.026, 0.31)
      } else box(warm, u, 2.399, -0.396, section * 0.71, 0.039, 0.089)
      if (section < 0.5) continue
      const length = section * 0.87
      if (pub) {
        if (!trim.lead || mobile)
          for (let k = 1; k <= 3; k++)
            box(brass, u + section * (k * 0.25 - 0.5), 2.316, 0.216, 0.02, 0.298, 0.023)
        box(wood, u, 0.849, -0.412, section, 0.103, 0.59)
        const count = safe ? 2 : Math.min(7, Math.floor(length / 0.17))
        for (let i = 0; i < count; i++) {
          const b = u + length * ((i + 0.5) / count - 0.5),
            h = 0.239 + rand() * 0.119
          shape(bottle, [0x476232, 0x78412a, 0x362420][i % 3], b, 0.91, -0.35, 0.104, h, 0.104)
          if (!safe) box(i % 3 ? cream : 0xc48242, b, 1.025, -0.301, 0.074, 0.094, 0.013)
        }
      } else if (cafe) {
        box(wood, u, 0.798, -0.522, section * 0.986, 0.088, 0.617)
        if (type === 'bakery' || type === 'fast_food' || j % 2) {
          const tiers = safe ? 1 : 2
          for (let k = 0; k < tiers; k++) {
            const y = 0.85 + k * 0.309
            box(0x996c46, u, y, -0.405, length, 0.048, 0.452)
            for (let i = 0; i < Math.min(8, Math.floor(length / 0.224)); i++)
              shape(
                bud,
                i % 2 ? 0xc3844c : 0xe9b875,
                u - length * 0.5 + 0.145 + i * 0.22,
                y + 0.094,
                -0.354,
                0.209,
                0.144,
                0.278,
                0.43,
              )
          }
        } else {
          for (const k of sides) {
            shape(pole, cream, u + k * 0.164, 0.917, -0.39, 0.127, 0.146, 0.127)
            shape(pole, cream, u + k * 0.164, 0.85, -0.39, 0.197, 0.017, 0.197)
          }
          if (length > 1.08) pot(f, u + length * 0.33, 0.843, -0.571, 0.146)
        }
        if (j === 0 && !safe && length > 0.73 && (type === 'bakery' || type === 'cafe' || type === 'coffee'))
          print(surf, f, type === 'bakery' ? 6 : 7, u, 1.29, -0.259, 0.579, 0.424)
      } else if (type === 'music') {
        recordCrates(f, u, length, rand)
      } else if (type === 'pharmacy') {
        chemist(f, u, length, rand)
      } else if (type === 'laundry') {
        laundry(f, u, length)
      } else if (type === 'books') {
        bookseller(f, u, length, rand)
      } else if (clothing) {
        box(metal, u, 1.865, -0.568, length, 0.041, 0.039)
        const count = Math.min(safe ? 3 : 7, Math.floor(length / 0.205))
        for (let i = 0; i < count; i++) {
          const X = u + length * ((i + 0.5) / count - 0.5),
            color = pick(),
            h = 0.49 + rand() * 0.388
          box(wood, X, 1.783, -0.571, 0.025, 0.168, 0.04)
          box(color, X, 1.71 - h * 0.5, -0.576, 0.338, h, 0.166, 0.9)
          for (const k of sides)
            box(color, X + k * 0.115, 1.573, -0.576 - k * 0.171, 0.15, 0.259, 0.183, 0.9, k * 0.33)
        }
        box(wood, u, 0.614, -0.454, length, 0.064, 0.566)
      } else if (flower) {
        box(wood, u, 0.638, -0.413, length, 0.077, 0.611)
        pot(f, u, 0.677, -0.382, Math.min(0.354, section * 0.42))
      } else if (type === 'jewelry' || type === 'watches') {
        // Tiered cases, velvet necklace stands and spots in the Lanes.
        const velvet = id % 2 ? 0x292333 : 0xe5d3b3
        const gold = 0xf2c86e
        const count = safe ? 1 : Math.max(1, Math.min(5, Math.floor(length / 0.49)))
        box(wood, u, 0.7, -0.29, section, 0.386, 0.68)
        box(brass, u, 0.898, -0.255, section, 0.023, 0.618)
        box(warm, u, 1.912, -0.249, length, 0.038, 0.086)
        for (let k = 0; k < count; k++) {
          const b = u + length * ((k + 0.5) / count - 0.5)
          const rise = k % 2 ? 0.17 : 0.05
          box(velvet, b, 0.91 + rise / 2, -0.33, 0.337, rise, 0.308)
          shape(taper, velvet, b, 1.123 + rise, -0.388, 0.276, 0.336, 0.162)
          for (const k of sides)
            box(gold, b + k * 0.061, 1.174 + rise, -0.306, 0.013, 0.204, 0.015, 0, k * 0.48)
          shape(blob, gold, b, 1.078 + rise, -0.303, 0.044, 0.052, 0.028)
          if (!safe) {
            box(velvet, b, 0.94, -0.064, 0.278, 0.067, 0.123)
            for (const k of sides) shape(blob, gold, b + k * 0.061, 0.982, -0.064, 0.053, 0.049, 0.05)
          }
        }
      } else if (electronics) {
        const width = Math.min(length, 0.88)
        box(0x45403b, u, 1.33, -0.61, section, 2.24, 0.123)
        for (const k of sides) {
          const y = 1.356 + k * 0.34
          box(ink, u, y, -0.529, width, 0.539, 0.083)
          box(0x325267, u, y, -0.481, width * 0.94, 0.491, 0.024)
          for (let i = 0; i < 4; i++) {
            box(i % 2 ? 0x478469 : 0x315565, u, y + 0.147 - 0.093 * i, -0.462, width * 0.872, 0.082, 0.016)
            box(cream, u - width * 0.193, y + 0.147 - 0.093 * i, -0.449, width * 0.29, 0.019, 0.013)
            box(
              i % 2 ? 0xfab03a : cream,
              u + width * 0.271,
              y + 0.147 - 0.093 * i,
              -0.449,
              width * 0.106,
              0.022,
              0.013,
            )
          }
        }
      } else if (room === 3 || studio) {
        if (room !== 3) {
          box(wood, u, 1.503, -1.13, length * 0.74, 1.49, 0.092)
          box(0x8da4a6, u, 1.503, -1.065, length * 0.66, 1.391, 0.055)
        }
        const padded = mobile ? box : (...a) => shape(cushion, ...a)
        const leather = [0x292521, 0x904935, 0x223f41, 0x3b363a][id % 4]
        shape(pole, metal, u, 0.533, -0.494, 0.11, 0.591, 0.11)
        padded(leather, u, 0.799, -0.494, 0.59, 0.151, 0.519)
        padded(leather, u, 1.071, -0.686, 0.584, 0.489, 0.134, 0, 0, 0.131)
        if (!safe) {
          padded(leather, u, 1.352, -0.739, 0.315, 0.13, 0.131, 0, 0, 0.136)
          for (const k of sides) {
            box(metal, u + 0.279 * k, 0.978, -0.457, 0.059, 0.047, 0.418)
            box(metal, u + 0.274 * k, 0.902, -0.278, 0.038, 0.146, 0.046)
            if (!mobile) padded(leather, u + 0.282 * k, 1.013, -0.463, 0.076, 0.052, 0.377)
          }
          if (trim.barber && !mobile) {
            shape(pole, metal, u, 0.22, -0.48, 0.447, 0.044, 0.447)
            shape(pole, ink, u, 0.347, -0.48, 0.159, 0.233, 0.159)
            for (const k of sides) box(metal, u + 0.16 * k, 0.58, -0.174, 0.027, 0.36, 0.03, 0, 0, -0.521)
            box(metal, u, 0.421, -0.081, 0.442, 0.041, 0.167)
            box(ink, u, 0.449, -0.081, 0.409, 0.024, 0.14)
          }
        }
      } else if (hotel || civic || art) {
        const ww = Math.min(length * 0.88, 0.884)
        box(wood, u, 1.404, -0.564, ww, 1.13, 0.063)
        box(cream, u, 1.406, -0.511, ww * 0.91, 1.062, 0.045)
        if (hotel) print(surf, f, 11, u, 0.958, -0.477, ww * 0.86, 0.889)
        else {
          box(pick(), u, 1.506, -0.476, ww * 0.738, 0.578, 0.024)
          box(pick(), u, 1.291, -0.452, ww * 0.738, 0.295, 0.023)
          box(art ? brass : ink, u, 1.055, -0.457, ww * 0.54, 0.041, 0.014)
        }
      } else {
        const count = Math.max(2, Math.min(safe ? 4 : 10, Math.floor(length / 0.148)))
        for (let k = 0; k < (safe ? 1 : shelf ? 3 : 2); k++) {
          const y = 0.64 + k * 0.395
          box(wood, u, y, -0.389, length, 0.039, 0.402)
          for (let i = 0; i < count; i++) {
            const b = u + length * ((i + 0.5) / count - 0.5),
              h = 0.127 + rand() * 0.208
            box(pick(), b, y + 0.019 + h * 0.5, -0.384, (length / count) * 0.93, h, 0.207)
            if (!mobile && shelf) box(cream, b, y + 0.091, -0.276, (length / count) * 0.77, 0.028, 0.019)
          }
        }
      }
      if (!safe && (!trim.dress || mobile)) box(paint, u, 0.284, 0.278, section * 0.94, 0.238, 0.049)
    }
  }
  if (trim.barber) {
    const u = -side * edge
    for (const d of sides) {
      box(metal, u, 1.938 + d * 0.353, 0.409, 0.079, 0.088, 0.366)
      shape(pole, metal, u, 1.938 + d * 0.337, 0.529, 0.191, 0.123, 0.191)
    }
    barberPole(f, u)
    if (!mobile) {
      shape(bud, warm, u, 2.39, 0.529, 0.143, 0.161, 0.143)
      for (const k of sides) shape(pole, ink, u, 1.938 + k * 0.28, 0.529, 0.194, 0.019, 0.194)
    }
  }
  if (safe) return
  // Keep pavement objects out of carriageways and leave each entrance clear.
  const road = nearest(x, z, true)
  const clearance = road.distance - road.width / 2
  const u = -side * (w / 2 - 0.464)
  const outside = relief(...pt(u, 0.733)) - base
  if (w > 2.45 && (pub || flower || id % 5 === 1)) {
    box(ink, u, 2.168, 0.498, 0.032, 0.048, 0.666)
    shape(pole, ink, u, 1.976, 0.75, 0.019, 0.396, 0.019)
    shape(taper, 0x67422b, u, 1.795, 0.75, 0.346, 0.206, 0.346)
    foliage(f, u, 1.925, 0.75, 0.285, true)
  }
  if (clearance < 1.08 || !isFinite(clearance) || w < 2.83 || Math.abs(outside) > 0.39) return
  if ((cafe || pub) && span > 3.06 && clearance > 2.84 && Math.abs(outside) < 0.205 && !mobile) {
    // Compact bistro seating against the display, away from the door.
    const u = center - side * 0.41
    const h = relief(...pt(u, 0.914)) - base + 0.101
    shape(pole, ink, u, h + 0.36, 0.914, 0.071, 0.72, 0.071)
    shape(pole, wood, u, h + 0.732, 0.914, 0.762, 0.061, 0.762)
    shape(pole, ink, u, h + 0.035, 0.914, 0.362, 0.063, 0.362)
    for (const k of sides) {
      const pos = u + k * 0.652
      const y = relief(...pt(pos, 0.914)) - base + 0.092
      box(wood, pos, y + 0.448, 0.914, 0.399, 0.056, 0.403)
      box(wood, pos + k * 0.195, y + 0.768, 0.914, 0.05, 0.164, 0.416)
      for (const side of sides) {
        box(ink, pos + k * 0.173, y + 0.385, 0.914 + side * 0.161, 0.027, 0.801, 0.028)
        box(ink, pos - k * 0.166, y + 0.226, 0.914 + side * 0.161, 0.027, 0.459, 0.028)
      }
      shape(pole, cream, u + k * 0.191, h + 0.811, 0.89, 0.086, 0.093, 0.086)
      shape(pole, cream, u + k * 0.191, h + 0.774, 0.89, 0.151, 0.016, 0.151)
    }
    groundShadow(f, u, 0.919, 2.46, 1.28)
  }
  if (cafe && (type === 'bakery' || type === 'cafe')) {
    const y = outside + 0.102
    for (const k of sides) box(wood, u + k * 0.29, y + 0.482, 0.84, 0.049, 0.973, 0.065)
    box(wood, u, y + 0.591, 0.84, 0.64, 0.766, 0.064)
    print(surf, f, type === 'bakery' ? 6 : 2, u, y + 0.268, 0.879, 0.557, 0.658)
    groundShadow(f, u, 0.849, 1.119, 0.761)
  } else if (pub || hotel || id % 4 === 0 || flower) {
    pot(f, u, outside + 0.084, 0.733, 0.317)
    groundShadow(f, u, 0.733, 1.075, 1.045)
  }
}

// Preserve the main building's bay layout and threshold height. A pitched
// street can be a long way below the common datum at one end of a terrace.
function dressHouse(f, row) {
  const { box, shape, pt } = f
  const { L, H, levels, index, bays, width, cuts, period, domestic, depth, masonry, style, base } = row
  const reveal = masonry ? 0xc5ad8d : cream
  if (row.garden && !safe) {
    const r = nearest(row.x, row.z, true)
    const setback = Math.min(12, r.distance - r.width * 0.5 - 2.17)
    const n = Math.ceil(L / 1.12)
    // Leave a path to the real doorway and stop the hedge at side roads.
    for (let k = 0; k < n; k++) {
      const u = L * ((k + 0.5) / n - 0.5)
      if (Math.abs(u - row.gate) < 1.04) continue
      const [x, z] = pt(u, setback)
      const near = nearest(x, z, true)
      if (near.distance < near.width * 0.5 + 1.82) continue
      const y = relief(x, z) - base
      if (index % 3 === 1) {
        box(0x874e39, u, y + 0.284, setback, L / n + 0.011, 0.681, 0.215)
        box(0xb7a792, u, y + 0.645, setback, L / n + 0.025, 0.087, 0.285)
      } else {
        shape(bud, 0x425928, u, y + 0.337, setback, (L / n) * 1.48, 0.953, 0.72)
        if (!mobile) {
          for (const k of sides)
            shape(sprig, leafSprigs(), u + k * 0.247, y + 0.36, setback + 0.315, 1.06, 0.929, 1, 0, k * 0.48)
        }
        shape(sprig, leafSprigs(), u, y + 0.69, setback + 0.266, (L / n) * 1.61, 0.878, 1, 0, k * 0.33)
      }
    }
    if (!mobile && index % 3 !== 0) {
      const u = -row.gate,
        v = setback * 0.58
      foliage(f, u, relief(...pt(u, v)) - base + 0.38, v, 0.58, true)
    }
  }
  for (let k = 0; k < bays; k++) {
    const u = width * (k + 0.5) - L * 0.5
    const door = k === (index % 2 === 0 ? 0 : bays - 1)
    const vacant = !cuts?.some(({ from, to }) => width * (k + 1) > from && width * k < to)
    if (door && vacant) {
      const high = domestic && !period && depth > 4.4 && width > 1.85
      const foot = period ? 0.52 : high ? 0.43 : 0.14
      const y = relief(...pt(u, 0.52)) - base
      doorway(f, row, u, foot, high, y)
      const sill = foot - y
      if (sill > 0.25 && !high && !period) {
        const n = Math.min(5, Math.ceil((sill - 0.09) / 0.159))
        for (let j = 0; j < n; j++) {
          const h = (sill - 0.09) * (1 - j / n)
          box(0xa19684, u, y + 0.076 + h / 2, 0.264 + j * 0.245, 1.362, h, 0.311)
        }
      }
      const v = high || period ? 1.17 : 0.73
      if (!safe) groundShadow(f, u, v, 2.21, 0.92)
      if (width > 1.73 && !safe) {
        const sign = k === 0 ? 1 : -1
        const lamp = u + sign * 0.839
        box(ink, lamp, 2.055, 0.154, 0.069, 0.119, 0.307)
        box(ink, lamp, 1.858, 0.288, 0.211, 0.311, 0.168)
        box(index % 3 ? 0xd9bd8d : warm, lamp, 1.862, 0.306, 0.173, 0.226, 0.163)
        shape(shade, ink, lamp, 2.082, 0.295, 0.319, 0.173, 0.322)
        if (!high) box(brass, u + 0.381, 1.34, 0.084, 0.056, 0.119, 0.07)
        if (width > 2.26 && index % 3 !== 0 && Math.abs(y) < 0.5)
          pot(f, lamp + sign * 0.129, y + 0.099, 0.48, 0.214)
      }
    }
    if (safe) continue
    if (vacant && !door) lowerSash(f, row, u)
    if (vacant && !door && (domestic || period) && width > 1.92 && (index + k) % 3 === 0) {
      const y = relief(...pt(u, 0.335)) - base
      if (y < 0.16) {
        box(index % 2 ? ink : oak, u, 0.441, 0.284, 1.13, 0.232, 0.303)
        for (const d of sides) foliage(f, u + d * 0.25, 0.62, 0.33, 0.266, true)
      }
    }
    const regency = (period || style !== 4) && !masonry && width > 2.1
    const bay =
      k === Math.floor(bays / 2) &&
      ((regency && (period || index % 3 === 0)) || (domestic && width > 2.15 && bays >= 2 && index % 3 !== 1))
    const v = bay ? 0.45 : 0.023
    const w = Math.min(width * (style === 4 ? 0.92 : 0.645), style === 4 ? 3.21 : 1.68)
    for (let j = 1; j < Math.min(levels, mobile ? 2 : 4); j++) {
      const { y, h } = upstairs(H, levels, j, row.shopHead)
      upperSash(f, row, u, y, v, w, h, k, j, regency, bay)
      for (const d of sides) box(reveal, u + d * (w * 0.5 + 0.018), y + h * 0.5, v + 0.009, 0.068, h, 0.13)
      box(0x5b5047, u, y + h - 0.077, v + 0.016, w, 0.036, 0.065)
      if (j === 1 && w > 1.16 && (index + k) % 7 === 0 && !regency) {
        box(0x39413c, u, y + 0.089, v + 0.142, w * 0.86, 0.236, 0.311)
        for (const d of sides) foliage(f, u + d * w * 0.18, y + 0.28, v + 0.191, 0.263, true)
      }
    }
  }
  if (safe) return
  roofTrim(f, row)
  for (let y = 1.78; y < H - 0.41; y += 2.95) box(ink, L * 0.5 - 0.093, y, 0.102, 0.13, 0.082, 0.132)
  if (masonry && L > 3.25) box(0x313136, 0, H - 0.12, 0.201, L, 0.101, 0.158)
}

const grate = new T.RingGeometry(0.292, 0.499, 32).rotateX(-Math.PI / 2)
const verge = new T.CylinderGeometry(0.5, 0.5, 1, 22)
function treeDetail(f, { x, z, w, d }) {
  groundShadow(f, 0, 0, Math.max(0.8, d * 5.4), Math.max(0.7, d * 4.7))
  if (w > 2) groundShadow(f, 0, 0, w * 0.82, w * 0.74)
  if (safe) return
  const garden = gardenName(x, z)
  const lane = nearest(x, z, true)
  if (!garden && lane.distance < lane.width * 0.5 + 3.4) {
    // Cast iron rings and the soil aperture follow the local pavement.
    const r = Math.max(1.04, d * 1.985)
    const slope = (x1, z1, x2, z2) => Math.atan(relief(...f.pt(x1, z1)) - relief(...f.pt(x2, z2)))
    const roll = slope(0.5, 0, -0.5, 0),
      tilt = -slope(0, 0.5, 0, -0.5)
    f.shape(verge, 0x493d2d, 0, 0.11, 0, r, 0.044, r, 0, roll, tilt, false)
    f.shape(grate, 0x384040, 0, 0.141, 0, r, 1, r, 0, roll, tilt, false)
    if (!mobile)
      for (let k = 0; k < 24; k++) {
        const angle = (k * Math.PI) / 12
        const u = r * 0.395 * Math.sin(angle),
          v = r * 0.395 * Math.cos(angle)
        const y = 0.147 + u * Math.sin(roll) - v * Math.sin(tilt)
        f.box(ink, u, y, v, 0.03, 0.008, r * 0.159, angle, 0, 0, false)
      }
  }
  if (!mobile && garden) {
    // A broken ring of ground cover at the drip line of park trees.
    const random = dice(Math.floor(z * 123 + x * 71))
    for (let j = 0; j < 11; j++) {
      const a = j * 2.4,
        r = 0.43 + random() * 0.55,
        u = Math.cos(a) * r,
        v = Math.sin(a) * r
      const y = relief(...f.pt(u, v)) - f.base + 0.105
      f.shape(sprig, leafSprigs(), u, y + 0.126, v, 0.67, 0.39, 1, a, j * 0.16, -0.44)
      if (j % 3 === 0) f.shape(bud, cream, u, y + 0.224, v, 0.084, 0.042, 0.079)
    }
  }
}

// A 192 m district owns its 48 m detail cells. Only the cells near the
// player allocate GPU buffers. A wider unload boundary prevents churn
// when the car reverses or the player walks back across a junction.
const size = 48
const radius = safe ? 21 : mobile ? 35 : 62
export function detailCells(group) {
  const cells = new Map()
  group.userData.cells = cells
  return (row) => {
    const i = Math.floor(row.x / size),
      j = Math.floor(row.z / size),
      key = i * 2000 + j
    if (!cells.has(key)) cells.set(key, { x: (i + 0.5) * size, z: (j + 0.5) * size, rows: [] })
    cells.get(key).rows.push(row)
  }
}
export function closeStreets(scene, panels, active) {
  let x = Infinity,
    z = Infinity,
    queue = []
  const built = new Map()
  let pending
  function* build(cell, signs) {
    const group = new T.Group()
    group.name = 'Street detail'
    const { put, assemble } = scenery(group, true)
    const surf = panels(group)
    let count = 0
    for (const row of cell.rows) {
      if (++count % 2 === 0) yield
      surf.datum = null
      if (row.kind === 'kerb') {
        edging(surf, row)
        continue
      }
      const f = frameAt(put, row.x, row.z, row.a || 0, row.base)
      if (row.kind === 'cycles' && !safe) {
        leanBike(f, 0x3685ad)
        groundShadow(f, 0, 0, 2.19, 0.69)
        for (const d of sides) f.shape(pole, ink, d * 0.42, 0.48, 0.143, 0.054, 0.821, 0.054)
        f.box(ink, 0, 0.896, 0.143, 0.878, 0.052, 0.054)
      }
      if (row.kind === 'shop') {
        // Near lettering and menus sit on the same level plane as the
        // shop shell, even where neighbouring units step down a hill.
        surf.datum = f.base
        dressShop(f, surf, row)
        const { material, uv, blade } = signs.paint(row.unit)
        if (row.board && !mobile) {
          const face =
            blade &&
            ((u, from, to, y, h) => surf.quad(material, ...f.pt(u, from), ...f.pt(u, to), y, h, ...blade.uv))
          suspendedSign(row.board, f.box, face, true, row.unit.shop[5] === 'pub' ? brass : 0x545352)
        }
        const half = row.unit.shop[3] * 0.49
        surf.quad(material, ...f.pt(-half, 0.378), ...f.pt(half, 0.378), 2.572, 0.659, ...uv)
      }
      if (row.kind === 'house') dressHouse(f, row)
      if (row.kind === 'tree') treeDetail(f, row)
    }
    // No mesh enters the scene before the whole cell is ready. If
    // the player travels away mid-build, only CPU data is discarded.
    yield
    yield* assemble()
    yield* surf.assemble()
    fixedScenery(group)
    group.userData.lod = sceneryLod(group, mobile)
    group.userData.lod?.(Math.max(0, Math.hypot(x - cell.x, z - cell.z) - size * 0.7072))
    scene.add(group)
    group.userData.disposeSigns = signs?.dispose
    built.set(cell, group)
  }
  function update(p, changed) {
    if (changed || Math.hypot(x - p.x, z - p.z) > 7) {
      x = p.x
      z = p.z
      const keep = new Set()
      queue = []
      for (const district of active.values()) {
        for (const cell of district.userData.cells.values()) {
          const d = Math.hypot(
            Math.max(0, Math.abs(x - cell.x) - size * 0.5),
            Math.max(0, Math.abs(z - cell.z) - size * 0.5),
          )
          if (d > radius + 18) continue
          keep.add(cell)
          built.get(cell)?.userData.lod?.(d)
          if (d <= radius && pending?.cell !== cell && !built.has(cell)) queue.push({ cell, d })
        }
      }
      if (pending && !keep.has(pending.cell)) {
        pending.signs?.dispose()
        pending = null
      }
      queue.sort((a, b) => b.d - a.d)
      for (const [cell, g] of built)
        if (!keep.has(cell)) {
          scene.remove(g)
          g.userData.disposeSigns?.()
          for (const m of g.children)
            if (m.isInstancedMesh) m.dispose()
            else m.geometry.dispose()
          built.delete(cell)
        }
    }
    if (!pending && !queue.length) return
    const deadline = performance.now() + (mobile ? 1.1 : 1.5)
    do {
      if (!pending) {
        const { cell } = queue.pop()
        const signs = signPage(cell.rows.filter((r) => r.kind === 'shop').length, true)
        pending = { cell, signs, steps: build(cell, signs) }
      }
      if (pending.steps.next().done) pending = null
    } while ((pending || queue.length) && performance.now() < deadline)
  }
  return update
}
