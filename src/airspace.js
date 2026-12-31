import { aboveStation } from './trainShedPlan.js'
import { isStorage } from './freshfield/plan.js'
import { mainShop, storage } from './centre/plan.js'
import { peters, roofs, onSite, towerLength } from './valley/plan.js'
import { relief } from './grade.js'
import { readTrees } from './canopyData.js'
import { rooflines, unpack } from './streets.js'
import { measurement, dimensions } from './roofSurvey.js'
import { inStand, transmitter } from './turfPlan.js'
import { gardenShed } from './growingPlan.js'
import { hospitalFootprint } from './hospitalPlan.js'
import { deck } from './rotor.js'
import { falmer } from './falmerPlan.js'
import finishes from './finishes.json'

// The street collider is a set of *edges*. Flying over the middle of a
// large roof needs filled shapes, even when the façade is out of sight.
// Reuse the district records, including the lazily decoded phone tiles.
let blocks
export function registerAirspace(index) {
  blocks = index
}
const interval = 26
const key = (x, z) => Math.floor(x / interval) * 1000 + Math.floor(z / interval)
function spans(table, obstacle) {
  for (let i = Math.floor(obstacle.left / interval); i <= Math.floor(obstacle.right / interval); i++)
    for (let j = Math.floor(obstacle.top / interval); j <= Math.floor(obstacle.bottom / interval); j++) {
      const k = i * 1000 + j
      let bin = table.get(k)
      if (!bin) table.set(k, (bin = []))
      bin.push(obstacle)
    }
}
function covers(pts, x, z) {
  let inside = false
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [u, v] = pts[j],
      [X, Z] = pts[i]
    if (v > z !== Z > z && x < ((X - u) * (z - v)) / (Z - v) + u) inside = !inside
    const dx = X - u,
      dz = Z - v
    const a = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1)))
    if ((x - u - a * dx) ** 2 + (z - v - a * dz) ** 2 < 80) return true
  }
  return inside
}
function prepare(block, ground) {
  const table = new Map()
  for (const [id, house] of block.packed ? block.houses.concat(unpack(block.packed)) : block.houses) {
    const [floors, , pts, venue, finish] = house
    if (pts.length < 3 || gardenShed(pts[0]) || hospitalFootprint(pts[0])) continue
    let left = Infinity,
      top = Infinity,
      right = -Infinity,
      bottom = -Infinity
    for (const [x, z] of pts) {
      left = Math.min(left, x)
      right = Math.max(right, x)
      top = Math.min(top, z)
      bottom = Math.max(bottom, z)
    }
    const x = (left + right) * 0.5,
      z = (top + bottom) * 0.5
    const sample = measurement(rooflines[id])
    const [, , kind, , , stored, height] = finishes[finish] || []
    const { H } = dimensions({
      n: parseInt(floors, 10) || 2,
      metres: height,
      floors: stored,
      venue,
      garage: kind === 'garage' || kind === 'garages',
      sample,
      profile: sample,
      domestic: /^(house|residential|terrace|semidetached_house|bungalow|detached|apartments)$/.test(kind),
    })
    const site = isStorage(pts[0]) ? storage : mainShop(pts[0])
    const peak = site
      ? ground(...site.point(site.door)) + site.h + 2.65
      : ground(x, z) + H + Math.max(2.65, (sample?.rise || 0) + 0.69)
    if (!Number.isFinite(peak)) continue
    spans(table, {
      left: left - 8.95,
      top: top - 8.95,
      right: right + 8.95,
      bottom: bottom + 8.95,
      peak,
      pts: right - left + bottom - top > 40 ? pts : null,
    })
  }
  for (const [x, z] of block.fruit || [])
    spans(table, { left: x - 9, right: x + 9, top: z - 9, bottom: z + 9, peak: ground(x, z) + 5 })
  for (const [x, z, , , d] of block.sheds || []) {
    const r = 9 + d * 0.64
    spans(table, { left: x - r, right: x + r, top: z - r, bottom: z + r, peak: ground(x, z) + 4 })
  }
  if (block.grove)
    readTrees(block.i, block.j, block.grove, (x, z, h, w) => {
      const r = w * 0.47 + 6.8
      spans(table, {
        left: x - r,
        right: x + r,
        top: z - r,
        bottom: z + r,
        x,
        z,
        r2: r * r,
        peak: ground(x, z) + h,
      })
    })
  return table
}
// Tall landmarks, fairground rides and the new hospital wings have their
// own roof levels. A short radius reserves space for the rotor tips.
const specials = [
  [-1085.3, 539.6, 18.7, 162],
  [-167, 424, 74, 41],
  [-190, 294, 55, 39],
  [...onSite(0, -towerLength / 2), 21, relief(peters.x, peters.z) + roofs.finial + 1.98],
  [...onSite(-0.5, -39), 34, relief(peters.x, peters.z) + roofs.chancel + 2.74],
  [-99, 1133, 104, 49],
  [-74, 889, 70, 22],
  [-87, 1018, 64, 33],
  [falmer.x, falmer.z, 131, 107],
  [transmitter.x, transmitter.z, 14, 169],
  [1549, 149, 31, 121],
  [3525, 1508, 99, 61],
  [1342, 722, 39, 102],
  [1281, 692, 62, 81],
  [1378, 737, 54, 69],
  [1442, 778, 33, 61],
  [1361, 793, 35, 54],
  [1318, 786, 46, 83],
  [1248, 766, 47, 85],
  [1225, 716, 38, 78],
  [1322, 676, 51, 78],
  [1258, 821, 33, 47],
]
export function altimeter(ground = relief) {
  const loaded = new Map(),
    index = new Map()
  let I = Infinity,
    J = Infinity
  function refresh(i, j) {
    I = i
    J = j
    for (const [tile] of loaded) if (Math.abs(tile.i - i) > 1 || Math.abs(tile.j - j) > 1) loaded.delete(tile)
    for (let a = i - 1; a <= i + 1; a++)
      for (let b = j - 1; b <= j + 1; b++) {
        const tile = blocks.get(a * 1000 + b)
        if (tile && !loaded.has(tile)) loaded.set(tile, prepare(tile, ground))
      }
    index.clear()
    for (const table of loaded.values())
      for (const [k, list] of table) {
        index.set(k, index.has(k) ? index.get(k).concat(list) : list)
      }
  }
  return function obstacle(x, z) {
    if ((x - deck.x) ** 2 + (z - deck.z) ** 2 <= 22 ** 2) return deck.y
    // Keep a 192m apron around the current and look-ahead samples. Rebuild
    // only near its edge to avoid swapping tiles back and forth every frame.
    if (Math.abs(x - (I + 0.5) * 192) > 202 || Math.abs(z - (J + 0.5) * 192) > 202)
      refresh(Math.floor(x / 192), Math.floor(z / 192))
    let h = Math.max(-8.91, ground(x, z))
    if (x > 1550 && x < 1690 && z > -440 && z < -258) {
      const [u, v] = inStand(x, z)
      if (u > -60 && u < 57 && v > -37 && v < 13) h = u < -16 ? 138 : 135
    }
    const cap = aboveStation(x, z)
    if (cap > h) h = cap
    for (const [u, v, r, y] of specials) if (h < y && (u - x) ** 2 + (v - z) ** 2 < r * r) h = y
    const rows = index.get(key(x, z))
    if (rows)
      for (const t of rows) {
        if (t.peak <= h || x < t.left || x > t.right || z < t.top || z > t.bottom) continue
        if (t.r2 && (x - t.x) ** 2 + (z - t.z) ** 2 > t.r2) continue
        if (!t.pts || covers(t.pts, x, z)) h = t.peak
      }
    return h
  }
}
