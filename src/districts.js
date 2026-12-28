import { streetObjects, streetDetail } from './streetlife.js'
import { atStation } from './stationPlan.js'
import { mobile, far } from './device.js'
import gardens from './gardens.json'
import rawFeatures from './places.json?raw'
import { outside, meadow, tree } from './outdoors.js'
const features = JSON.parse(rawFeatures).concat(gardens)
// Keep a continuous graph, but only build meshes for nearby blocks.
import * as T from 'three'
import { shingle } from './channel.js'
import { scenery, cube, pole, orb, canvas } from './art.js'
import { relief } from './grade.js'
import { brightonBuildings } from './brighton.js'
import { data, outer, wall, nearest, captureWalls, packedBlocks, unpack } from './streets.js'

export function cityBlocks(scene, panels, asphalt, paving, displays, drawShop) {
  const blocks = new Map(),
    active = new Map(),
    size = 192
  const cell = (x) => Math.floor(x / size)
  function block(i, j) {
    const key = i * 1000 + j
    if (!blocks.has(key))
      blocks.set(key, { key, i, j, features: [], houses: [], signs: [], trees: [], roads: [], land: [] })
    return blocks.get(key)
  }
  function at(x, z) {
    return block(cell(x), cell(z))
  }
  if (mobile) {
    for (let i = 6; i < data.shops.length; i++) {
      const [x, z] = data.shops[i]
      ;(at(x, z).shops ??= []).push(i)
    }
    for (const t of data.paving) {
      const [x, z] = t[0]
      ;(at(x, z).paving ??= []).push(t)
    }
  }
  for (const [i, j, text] of packedBlocks) block(i, j).packed = text
  for (const row of streetObjects)
    if (!atStation(row[1], row[2])) (at(row[1], row[2]).street ??= []).push(row)
  for (const row of features)
    if (!atStation(row[1], row[2]) && !(row[0] === 'bench' && Math.hypot(row[1] + 406, row[2] + 254) < 12))
      at(row[1], row[2]).features.push(row)
  for (const [i, b] of data.buildings.entries()) {
    const [x, z] = b[2][0]
    at(x, z).houses.push([i, b])
  }
  const fascia = new T.MeshBasicMaterial({
    map: canvas(4096, Math.ceil(outer.fronts.length / 16) * 40, (g) => {
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      outer.fronts.forEach(([index, x, z, a, w], j) => {
        const X = (j % 16) * 256,
          Y = Math.floor(j / 16) * 40
        const name = outer.shops[index][4]
        const color = ['#244443', '#712831', '#273448', '#28272a', '#255544', '#485e68'][index % 6]
        g.fillStyle = color
        g.fillRect(X, Y, 256, 40)
        g.font = index % 2 ? 'bold 26px Georgia' : 'bold 22px Arial'
        g.fillStyle = '#fff6dd'
        g.fillText(name, X + 128, Y + 21, 235)
        at(x, z).signs.push([j, x, z, a, w, Number.parseInt(color.slice(1), 16)])
      })
    }),
  })
  const shopGlass = new T.MeshStandardMaterial({ color: 0x374552, roughness: 0.23, metalness: 0.6 })
  for (const t of outer.trees) at(...t).trees.push(t)
  for (const [, w, pts] of outer.roads)
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [X, Z] = pts[i]
      const steps = Math.ceil(Math.hypot(X - x, Z - z) / 110)
      for (let n = 0; n < steps; n++) {
        const a = x + ((X - x) * n) / steps,
          b = z + ((Z - z) * n) / steps
        at(a, b).roads.push([a, b, a + (X - x) / steps, b + (Z - z) / steps, w])
      }
    }
  // Clip large fields to the terrain grid once. Then index the pieces by district.
  for (const [kind, pts] of outer.land) {
    if (pts.length < 3) continue
    const triangles = T.ShapeUtils.triangulateShape(
      pts.map((p) => new T.Vector2(...p)),
      [],
    )
    for (const tri of triangles) {
      const poly = tri.map((i) => pts[i])
      const x = poly.reduce((s, p) => s + p[0], 0) / 3,
        z = poly.reduce((s, p) => s + p[1], 0) / 3
      if (poly.some((p) => Math.abs(x - p[0]) > 120 || Math.abs(z - p[1]) > 120)) {
        for (const part of drape(poly)) at(...part[0]).land.push([kind, part, false])
      } else at(x, z).land.push([kind, poly, true])
    }
  }
  const colors = Object.fromEntries(
    Object.entries({ grass: 0x79905b, water: 0x44849a, beach: 0xbba181 }).map(([k, color]) => [
      k,
      new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
    ]),
  )
  const tarmac = new T.MeshStandardMaterial({ map: asphalt, color: 0xc4c5c6 })
  const line = new T.MeshLambertMaterial({ color: 0xeee3ca })
  for (const m of [...Object.values(colors), tarmac, line]) m.userData.floor = true
  // Small waves in the enclosed lagoon, kept separate from the sea swell.
  const ripples = canvas(512, 512, (g) => {
    g.fillStyle = '#57838b'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 9800; i++) {
      g.fillStyle = i % 4 ? '#23536455' : '#bce0db77'
      g.fillRect((i * 39.37) % 512, (i * 78.329) % 512, Math.abs(17 * Math.sin(i * 32)), 1.63)
    }
  })
  ripples.wrapS = ripples.wrapT = T.RepeatWrapping
  ripples.repeat.set(0.29, 0.29)
  colors.water = new T.MeshStandardMaterial({
    map: ripples,
    bumpMap: ripples,
    bumpScale: 0.04,
    roughness: 0.21,
    metalness: 0.22,
    side: T.DoubleSide,
  })
  colors.water.userData.floor = true
  colors.grass = meadow
  colors.beach = shingle()
  for (let i = 1; i < outer.shore.length; i++) {
    const a = outer.shore[i - 1],
      b = outer.shore[i]
    if (Math.max(a[0], b[0]) < -100 || Math.min(a[0], b[0]) > -45) wall(a, b, 1.3)
  }
  function make(block) {
    const group = new T.Group(),
      surf = panels(group),
      batch = scenery(group)
    const put = (geo, col, x, y, z, ...rest) =>
      batch.put(geo, col, x, y + (surf.datum ?? relief(x, z)), z, ...rest)
    function along(x, z, a) {
      const c = Math.cos(a),
        s = Math.sin(a)
      return (col, u, y, v, w, h, d, az = 0, rx = 0) =>
        put(cube, col, x + u * c - v * s, y, z + u * s + v * c, w, h, d, -a, az, rx)
    }
    for (const t of block.paving || []) surf.flat(paving, t, 0.095, 3.41)
    for (const i of block.shops || []) drawShop(i, surf, along)
    surf.datum = null
    brightonBuildings(
      surf,
      along,
      put,
      block.packed ? block.houses.concat(unpack(block.packed)) : block.houses,
      !block.registered,
    )
    for (const f of block.features) outside(f, surf, along, put, !block.registered)
    for (const row of block.street || []) streetDetail(row, surf, along, put)
    block.registered = true
    for (const [j, x, z, a, w, color] of block.signs) {
      const b = along(x, z, a),
        c = Math.cos(a),
        s = Math.sin(a)
      const pt = (u) => [x + c * u - s * 0.31, z + s * u + c * 0.31]
      const u = (j % 16) / 16,
        v = 1 - Math.floor(j / 16) / Math.ceil(outer.fronts.length / 16)
      surf.datum = relief(x, z)
      b(color, 0, 1.32, 0.087, w, 3.85, 0.28)
      const type = outer.shops[outer.fronts[j][0]][5]
      const display =
        type === 'bakery'
          ? 1
          : type === 'clothes'
            ? 0
            : type === 'florist'
              ? 4
              : type === 'supermarket'
                ? 5
                : type === 'cafe' || type === 'restaurant' || type === 'pub'
                  ? 3
                  : 2
      b(displays[display], 0, 1.379, 0.24, w - 0.32, 1.98, 0.076)
      b(color, 0, 0.38, 0.31, w, 0.14, 0.25)
      b(color, 0, 3.23, 0.24, w + 0.06, 0.095, 0.33)
      b(0x171e25, 0, 3.32, 0.21, w + 0.12, 0.074, 0.48)
      if (type === 'cafe' || type === 'bakery' || type === 'restaurant') {
        b(color, 0, 2.41, 0.78, w, 0.066, 1.14, 0, 0.21)
        b(color, 0, 2.19, 1.34, w, 0.22, 0.06)
        for (let k = -4; k <= 4; k++) b(0xffedcf, (k * w) / 9, 2.455, 0.78, w / 18, 0.021, 1.14, 0, 0.21)
      }
      b(shopGlass, w * 0.29, 1.51, 0.367, Math.min(w * 0.245, 1.05), 1.46, 0.043)
      b(0xbd9a6b, w * 0.29 - 0.39, 1.14, 0.407, 0.039, 0.434, 0.042)
      for (const side of [-1, 1]) b(color, side * w * 0.216, 1.39, 0.291, 0.096, 2.1, 0.113)
      b(0x171e25, w * 0.29, 1.234, 0.31, Math.min(w * 0.29, 1.27), 2.36, 0.083)
      surf.quad(
        fascia,
        ...pt(-w / 2),
        ...pt(w / 2),
        2.419,
        0.768,
        u + 0.0002,
        v - 0.97 / Math.ceil(outer.fronts.length / 16),
        u + 0.0621,
        v - 0.0002,
      )
    }
    surf.datum = null
    for (const [kind, pts, cut] of block.land)
      surf.flat(colors[kind], pts, kind === 'water' ? 0.061 : kind === 'beach' ? 0.054 : 0.042, 3, [], cut)
    for (const [x, z, X, Z, w] of block.roads) {
      const L = Math.hypot(X - x, Z - z),
        c = (X - x) / L,
        s = (Z - z) / L
      const band = (m, y, width, e, from = -e, to = L + e) => {
        const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
        surf.flat(m, [p(from, -width), p(to, -width), p(to, width), p(from, width)], y, 2300)
      }
      band(paving, 0.066, w / 2 + 1.75, 1.25)
      band(tarmac, 0.091, w / 2, 1)
      if (w >= 6 && L > 14) {
        const a = Math.atan2(s, c)
        for (let u = 8; u < L - 5; u += 33) {
          const side = Math.sin(x + u) > 0 ? 1 : -1,
            v = (w / 2 + 0.77) * side
          const X = x + c * u - s * v,
            Z = z + s * u + c * v
          if (nearest(X, Z, true).distance < w / 2 + 0.39) continue
          const h = w > 8 ? 7.52 : 5.95
          put(pole, 0x3a4548, X, h / 2, Z, 0.119, h, 0.119)
          put(pole, 0x333d42, X, 0.86, Z, 0.215, 1.72, 0.215)
          const add = along(X, Z, a)
          add(0x364348, 0, h - 0.04, -0.62 * side, 0.109, 0.092, 1.34)
          add(0x2c333c, 0, h, -1.41 * side, 0.337, 0.167, 0.82)
          add(0xf6f0de, 0, h - 0.096, -1.41 * side, 0.276, 0.048, 0.743)
        }
      }
      if (w >= 7) for (let u = 1; u < L - 2; u += 6) band(line, 0.104, 0.065, 0, u, u + 2.2)
    }
    for (const [x, z] of block.trees) {
      tree(put, x, z)
    }
    batch.finish()
    surf.finish()
    scene.add(group)
    active.set(block, group)
  }
  const loadRadius = mobile ? far + 168 : 620,
    unloadRadius = mobile ? loadRadius + 56 : 790
  let visible = []
  let lastX = Infinity,
    lastZ = Infinity
  return (_, p) => {
    for (const mesh of visible) {
      const { x, z, r } = mesh.userData.viewRange
      mesh.visible = (x - p.x) ** 2 + (z - p.z) ** 2 < (r + 48) ** 2
    }
    if (Math.hypot(lastX - p.x, lastZ - p.z) < 36) return
    lastX = p.x
    lastZ = p.z
    for (const [b, g] of active)
      if (Math.hypot((b.i + 0.5) * size - p.x, (b.j + 0.5) * size - p.z) > unloadRadius) {
        scene.remove(g)
        for (const o of g.children)
          if (o.isInstancedMesh) o.dispose()
          else o.geometry.dispose()
        if (b.release) {
          b.release()
          b.release = null
          b.registered = false
        }
        active.delete(b)
      }
    for (let i = cell(p.x) - 4; i <= cell(p.x) + 4; i++)
      for (let j = cell(p.z) - 4; j <= cell(p.z) + 4; j++) {
        const b = blocks.get(i * 1000 + j)
        if (b && !active.has(b) && Math.hypot((i + 0.5) * size - p.x, (j + 0.5) * size - p.z) < loadRadius) {
          if (mobile) b.release = captureWalls(() => make(b))
          else make(b)
        }
      }
    visible = Array.from(active.values()).flatMap((group) =>
      group.children.filter((m) => m.userData.viewRange),
    )
  }
}
import { drape } from './grade.js'
