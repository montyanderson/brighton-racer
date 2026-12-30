import { footing } from './terrainDetail.js'
import { plaza } from './leisurePlan.js'
import { inTunnel } from './viaductPlan.js'
import { illuminated, lantern } from './illumination.js'
import { excavated } from './skatePlan.js'
import { groundCover, updateCover } from './landCover.js'
import { pavement } from './paving.js'
import { shell, windows } from './shopfront.js'
import { gardner } from './gardner.js'
import { mobile } from './device.js'
import smallFronts from './phone/fronts.jpg?no-inline'
import { cityBlocks } from './districts.js'
import { openMarket } from './market.js'
import { relief, drape } from './grade.js'
import { streetSigns } from './frontage.js'
import { shipStreet, roasteryFront } from './trading.js'
import * as T from 'three'
import { brightonBuildings, brightonLandmarks, featureFront } from './brighton.js'
import { data, wall, streets, polyline, shops } from './streets.js'
import { canvas, scenery, cube, pole, pick } from './art.js'
import { roadSurface } from './render.js'
const repeat = (map, n = 1) => {
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(n, n)
  return map
}
// Build contiguous surface buffers in city blocks, including the real footprints.
function panels(scene) {
  const batches = new Map()
  function batch(m, x, z) {
    let key = [m.id, Math.floor(x / 195), Math.floor(z / 195)].join()
    if (!batches.has(key))
      batches.set(key, {
        m,
        pos: [],
        uv: [],
        indices: [],
        tint: [],
      })
    return batches.get(key)
  }
  function quad(m, x, z, X, Z, y, h, u = 0, v = 0, U = 1, V = 1, color = 1, uv = null) {
    let a = batch(m, x, z),
      i = a.pos.length / 3
    const base = api.datum ?? relief((x + X) / 2, (z + Z) / 2)
    let depth = y === 0 ? 4 : 0
    if (depth && m.userData.courses && !uv) {
      depth = footing(x, z, X, Z, base, relief)
      v -= (depth - 4) / m.userData.courses
    }
    const top = base + y + h,
      bottom = base + y - depth
    a.pos.push(x, bottom, z, X, bottom, Z, X, top, Z, x, top, z)
    if (uv) a.uv.push(...uv)
    else a.uv.push(u, v, U, v, U, V, u, V)
    if (m.userData.rooms) {
      const seed = Math.floor(Math.sin(x * 3.11 + z * 11.8 + y * 7.126) * 11549) & 255
      ;(a.rooms ??= []).push(seed, seed, seed, seed)
    }
    a.indices.push(i, i + 1, i + 2, i, i + 2, i + 3)
    for (let j = 0; j < 4; j++) {
      const s = color * (j < 2 && y < 0.1 ? 0.58 : 1)
      if (color?.isColor) {
        const f = j < 2 && y < 0.1 ? 0.68 : 1
        a.tint.push(color.r * f, color.g * f, color.b * f)
      } else a.tint.push(s, s, s)
    }
  }
  function flat(m, outer, y, scale = 3, holes = [], cut = true, project = null) {
    const pts = holes.length ? outer.concat(...holes) : outer
    const ground = y < 0.3
    if (ground && cut) {
      const triangles =
        pts.length === 3
          ? [[0, 1, 2]]
          : T.ShapeUtils.triangulateShape(
              outer.map((p) => new T.Vector2(...p)),
              holes.map((r) => r.map((p) => new T.Vector2(...p))),
            )
      for (const tri of triangles)
        for (const part of drape(tri.map((i) => pts[i]))) flat(m, part, y, scale, [], false, project)
      return
    }
    if (ground && excavated(...pts[0]) && pts.every(([x, z]) => excavated(x, z))) return
    const a = batch(m, ...pts[0]),
      start = a.pos.length / 3
    for (let [x, z] of pts) {
      a.pos.push(x, y + (ground ? relief(x, z) : (api.datum ?? 0)), z)
      if (project) a.uv.push(...project(x, z))
      else if (m.userData.groundUV) a.uv.push(...m.userData.groundUV(x, z))
      else a.uv.push(x / scale, z / scale)
      a.tint.push(1, 1, 1)
    }
    const tris = !cut
      ? Array.from(
          {
            length: pts.length - 2,
          },
          (_, i) => [0, i + 1, i + 2],
        )
      : pts.length === 3
        ? [[0, 1, 2]]
        : T.ShapeUtils.triangulateShape(
            outer.map((p) => new T.Vector2(...p)),
            holes.map((r) => r.map((p) => new T.Vector2(...p))),
          )
    for (let [i, j, k] of tris) {
      let [x, z] = pts[i],
        [X, Z] = pts[j],
        [u, v] = pts[k]
      if ((X - x) * (v - z) > (Z - z) * (u - x)) a.indices.push(start + k, start + j, start + i)
      else a.indices.push(start + i, start + j, start + k)
    }
  }
  function finish() {
    for (const { pos, uv, indices, tint, m, rooms } of batches.values()) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      if (!mobile || m.vertexColors) g.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
      if (rooms) g.setAttribute('room', new T.Uint8BufferAttribute(rooms, 1, true))
      g.setIndex(indices)
      g.computeVertexNormals()
      const o = new T.Mesh(g, m)
      o.receiveShadow = true
      o.castShadow = !m.userData.floor
      scene.add(o)
    }
    batches.clear()
  }
  const api = {
    batch,
    quad,
    flat,
    finish,
    datum: null,
  }
  return api
}
export function makeCity(scene, preview = null, renderer) {
  const loader = new T.TextureLoader()
  const loaded = (tex) => {
    tex.userData.after?.()
    for (let m of tex.userData.slices || []) m.needsUpdate = true
  }
  const shopImage = loader.load(mobile ? smallFronts : './fronts.jpg', loaded)
  for (const map of [shopImage]) {
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 12
  }
  const atlas = (tex, cols, rows, index) => {
    const map = new T.Texture()
    map.source = tex.source
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 12
    map.repeat.set(0.983 / cols, 0.98 / rows)
    map.offset.set(((index % cols) + 0.0085) / cols, 1 - (Math.floor(index / cols) + 0.99) / rows)
    if (tex.image) map.needsUpdate = true
    tex.userData.slices ??= []
    tex.userData.slices.push(map)
    return map
  }
  const displays = Array.from(
    {
      length: 6,
    },
    (_, i) => {
      const map = atlas(shopImage, 2, 3, i)
      return new T.MeshStandardMaterial({
        map,
        emissiveMap: map,
        emissive: 0xffe0bc,
        emissiveIntensity: 0.76,
        roughness: 0.31,
        metalness: 0.08,
      })
    },
  )
  const backdrop = new T.MeshLambertMaterial({
    map: shopImage,
    emissiveMap: shopImage,
    emissive: 0xffdbaf,
    emissiveIntensity: 0.61,
  })
  const batcher = scenery(scene)
  const { finish } = batcher
  const put = (geo, c, x, y, z, ...rest) =>
    batcher.put(geo, c, x, y + (surf.datum ?? relief(x, z)), z, ...rest)
  const b = (...args) => put(cube, ...args)
  const surf = panels(scene)
  let updateRoad, blocks
  if (!preview) {
    const asphalt = repeat(
      new T.TextureLoader().load('./asphalt.jpg', (t) => t.userData.onLoad?.()),
      177,
    )
    asphalt.colorSpace = T.SRGBColorSpace
    asphalt.anisotropy = 12
    updateRoad = roadSurface(scene, asphalt, true, true)
    const pavingMat = groundCover(illuminated(pavement()), 0.951)
    surf.paving = pavingMat
    blocks = cityBlocks(scene, panels, asphalt, pavingMat, drawShop)
    if (!mobile) for (let t of data.paving) surf.flat(pavingMat, t, 0.095, 3.41)
  }
  const signs = streetSigns()
  const iron = 0x212530,
    cream = 0xe3d8c0,
    red = 0xb02521
  const windowMat = new T.MeshStandardMaterial({
    color: 0x34404a,
    roughness: 0.19,
    metalness: 0.59,
  })
  function along(x, z, a) {
    const c = Math.cos(a),
      s = Math.sin(a)
    return (col, u, y, v, w, h, d, az = 0, rx = 0) =>
      b(col, x + u * c - v * s, y, z + u * s + v * c, w, h, d, -a, az, rx)
  }
  if (preview) brightonBuildings(surf, along, put)
  for (let i = 0; i < (preview ? data.shops.length : 6); i++) drawShop(i, surf, along)
  function drawShop(id, surf, along, register = true) {
    const unit = shops.units[id]
    const [x, z, a, w, name, type, street] = unit.shop
    const core = id < data.shops.length
    const i = core ? id : id - data.shops.length
    const front = core ? signs : signs.outer
    if (unit.skip || unit.fixture) return
    surf.datum = name === 'BlackRock Subway Studios' ? 5.74 : relief(x, z)
    if (
      preview &&
      (!preview.shops.includes(name) || Math.hypot(preview.x - x, preview.z - z) > preview.radius + 5)
    )
      return
    if (!w) {
      // Shared shop units get an individual projecting directory sign.
      const c = Math.cos(a),
        s = Math.sin(a),
        col = i % front.cols,
        row = Math.floor(i / front.cols)
      const pt = (u, v) => [x + u * c - v * s, z + u * s + v * c]
      const height = 3.65 + (i % 3) * 0.415
      along(x, z, a)(iron, 0, height + 0.379, 0.868, 0.069, 0.072, 1.76)
      for (let t of [-1, 1])
        surf.quad(
          front.material,
          ...pt(t * 0.018, 0.96 + t * 0.76),
          ...pt(t * 0.018, 0.96 - t * 0.76),
          height,
          0.346,
          (col + 0.005) / front.cols,
          1 - (row + 0.986) / front.rows,
          (col + 0.995) / front.cols,
          1 - (row + 0.014) / front.rows,
        )
      return
    }
    const add = along(x, z, a),
      paint = front.colors[i],
      isPub = type === 'pub',
      accent = isPub ? 0xf0b964 : paint
    if (register)
      for (let k = 0, n = Math.min(8, Math.ceil(w / 5.5)); k < n; k++) {
        const u = w * ((k + 0.5) / n - 0.5)
        lantern(
          x + u * Math.cos(a) - 0.59 * Math.sin(a),
          z + u * Math.sin(a) + 0.59 * Math.cos(a),
          surf.datum,
          2.35,
          2,
        )
      }
    if (shipStreet(unit.shop)) return roasteryFront(add)
    if (id >= 6) shell(unit, paint, add, surf, backdrop)
    else {
      featureFront(i, add, w, front, surf, data.shops[i])
      add(paint, 0, -0.26, 0.074, w, 0.75, 0.194)
      add(paint, 0, 1.74, 0.075, w, 3.31, 0.195)
      add(windowMat, 0, 1.485, 0.188, w - 0.28, 2.31, 0.048)
      const left = x + (-w * 0.5 + 0.16) * Math.cos(a) - 0.219 * Math.sin(a),
        right = x + (w * 0.5 - 0.16) * Math.cos(a) - 0.219 * Math.sin(a)
      const zl = z + (-w * 0.5 + 0.16) * Math.sin(a) + 0.219 * Math.cos(a),
        zr = z + (w * 0.5 - 0.16) * Math.sin(a) + 0.219 * Math.cos(a)
      surf.quad(
        displays[
          type === 'clothes' || type === 'shoes'
            ? 0
            : type === 'bakery'
              ? 1
              : ['cafe', 'restaurant', 'fast_food', 'bar', 'pub'].includes(type)
                ? 3
                : ['garden_centre', 'florist'].includes(type) || name.includes('Bloom')
                  ? 4
                  : ['convenience', 'supermarket', 'newsagent', 'deli'].includes(type)
                    ? 5
                    : 2
        ],
        left,
        zl,
        right,
        zr,
        0.46,
        2.026,
      )

      add(iron, -w * 0.5 + 0.734, 1.206, 0.236, 0.974, 2.09, 0.046)
      add(windowMat, -w * 0.5 + 0.734, 1.337, 0.271, 0.829, 1.446, 0.036)
      add(paint, -w * 0.5 + 0.734, 0.385, 0.282, 0.814, 0.343, 0.041)
      add(0xb3a885, -w * 0.5 + 0.734, 0.148, 0.385, 1.15, 0.061, 0.467)
      add(paint, 0, 2.903, 0.227, w, 0.718, 0.245)
      add(iron, 0, 3.31, 0.216, w + 0.04, 0.104, 0.469)
      add(accent, 0, 2.521, 0.218, w, 0.089, 0.217)
      add(accent, 0, 0.383, 0.25, w, 0.172, 0.16)
      for (let k of [-1, 1]) add(paint, k * (w / 2 - 0.156), 1.39, 0.195, 0.229, 2.75, 0.234)
      const door = -w / 2 + 1.29
      for (const u of [door, door + (w - 1.46) * 0.53]) add(paint, u, 1.418, 0.234, 0.083, 2.23, 0.156)
      add(cream, door - 0.134, 1.164, 0.264, 0.022, 0.396, 0.044)
      add(iron, 0, 2.138, 0.248, w, 0.064, 0.07)
      add(0xe0bb82, w * 0.21, 2.318, 0.222, w * 0.3, 0.031, 0.034)
      if (streets.includes(street)) {
        for (let s of [-1, 1]) {
          add(paint, s * (w * 0.5 - 0.12), 0.313, 0.305, 0.267, 0.42, 0.195)
          add(paint, s * (w * 0.5 - 0.12), 2.405, 0.324, 0.274, 0.194, 0.205)
          add(iron, s * (w * 0.5 - 0.12), 2.515, 0.385, 0.315, 0.078, 0.205)
          add(0xad9d83, s * (w * 0.5 - 0.12), 0.554, 0.361, 0.264, 0.043, 0.137)
        }
        if (i % 3 === 1) {
          for (let s of [-1, 1]) {
            add(iron, s * w * 0.32, 3.45, 0.54, 0.032, 0.036, 0.429)
            add(iron, s * w * 0.32, 3.406, 0.78, 0.421, 0.128, 0.126)
            add(0xffe7bc, s * w * 0.32, 3.336, 0.78, 0.388, 0.02, 0.102)
          }
        }
      }
    }
    const c = Math.cos(a),
      s = Math.sin(a)
    const point = (u, v) => [x + u * c - v * s, z + u * s + v * c]
    if (register) wall(point(-w * 0.5, 0.33), point(w * 0.5, 0.33), 3.48)
    if (register) wall(point(-w * 0.5, 1.3), point(w * 0.5, 1.3), 4.08, true)
    const col = i % front.cols,
      row = Math.floor(i / front.cols)
    function sign(a, b, y, h) {
      surf.quad(
        front.material,
        ...a,
        ...b,
        y,
        h,
        (col + 0.005) / front.cols,
        1 - (row + 0.986) / front.rows,
        (col + 0.995) / front.cols,
        1 - (row + 0.014) / front.rows,
      )
    }
    sign(point(-w * 0.49, 0.36), point(w * 0.49, 0.36), 2.572, 0.659)
    if (isPub || front.blades[name] || i % 4 === 0) {
      add(iron, w * 0.396, 3.914, 0.636, 0.069, 0.079, 1.44)
      for (let side of [-1, 1]) {
        let u = w * 0.396 + 0.032 * side
        if (front.blades[name]) {
          const [i, j] = front.blades[name]
          surf.quad(
            front.badges,
            ...point(u, 0.99 + 0.438 * side),
            ...point(u, 0.99 - 0.438 * side),
            3.296,
            0.596,
            (i + 0.01) / 16,
            1 - (j + 0.99) / 16,
            (i + 0.99) / 16,
            1 - (j + 0.01) / 16,
          )
        } else sign(point(u, 0.868 + 0.588 * side), point(u, 0.868 - 0.588 * side), 3.478, 0.381)
      }
    }
  }
  surf.datum = null
  if (preview) {
    finish()
    surf.finish()
    return
  }
  if (mobile) {
    finish()
    surf.finish()
  }
  const roadPaint = new T.MeshLambertMaterial({
    color: 0xe4dfc9,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  })
  roadPaint.userData.floor = true
  const stripe = (x, z, a, len, offset, w, m) => {
    const c = Math.cos(a),
      s = Math.sin(a)
    const point = (u, v) => [x + c * u - s * (offset + v), z + s * u + c * (offset + v)]
    surf.flat(
      m,
      [point(-len / 2, -w / 2), point(len / 2, -w / 2), point(len / 2, w / 2), point(-len / 2, w / 2)],
      0.014,
    )
  }
  const lamp = new T.MeshBasicMaterial({
    color: new T.Color(2.4, 1.77, 0.91),
  })
  const labelPanels = []
  for (let [name, width, line] of data.coreRoads || data.roads) {
    const path = polyline(line),
      major = streets.includes(name)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [X, Z] = line[i],
        len = Math.hypot(X - x, Z - z),
        a = Math.atan2(Z - z, X - x)
      if (width > 8) {
        for (let j = 1.9; j < len; j += 5.5)
          stripe(
            x + j * Math.cos(a),
            z + j * Math.sin(a),
            a,
            Math.min(2.58, (len - j) * 2),
            0,
            0.118,
            roadPaint,
          )
      }
    }
    if (!major && width < 7.8) continue
    for (let d = 7; d < path.length; d += 29) {
      const p = path.at(d, {}),
        a = Math.atan2(p.dz, p.dx),
        s = d % 2 === 1 ? 1 : -1
      const add = along(p.x, p.z, a),
        edge = s * (width * 0.5 + 0.44)
      if (plaza(p.x - p.dz * edge, p.z + p.dx * edge) || inTunnel(p.x - p.dz * edge, p.z + p.dx * edge, 2.39))
        continue
      put(pole, iron, p.x - p.dz * edge, 3.47, p.z + p.dx * edge, 0.123, 6.94, 0.123)
      add(iron, 0, 6.89, edge - s * 0.642, 0.091, 0.09, 1.39)
      add(iron, 0, 6.88, edge - s * 1.491, 0.373, 0.151, 0.813)
      add(lamp, 0, 6.792, edge - s * 1.491, 0.306, 0.031, 0.642)
      const u = p.x - p.dz * (edge - s * 1.491),
        v = p.z + p.dx * (edge - s * 1.491)
      lantern(u, v, relief(u, v), 6.792)
      add(iron, 0, 0.69, edge, 0.214, 1.38, 0.212)
      if (d === 7 && major) labelPanels.push([p.x, p.z, a, edge, name])
    }
  }
  const placed = []
  const labels = Object.fromEntries(
    streets.map((name) => [
      name,
      new T.MeshBasicMaterial({
        map: canvas(512, 128, (g) => {
          g.fillStyle = '#faf5e9'
          g.fillRect(0, 0, 512, 128)
          g.strokeStyle = '#292930'
          g.lineWidth = 7
          g.strokeRect(3, 3, 506, 122)
          g.fillStyle = '#18191d'
          g.font = '900 59px Arial'
          g.textAlign = 'center'
          g.fillText(name.toUpperCase(), 255, 71, 474)
          g.fillStyle = '#ad2736'
          g.font = 'bold 29px Arial'
          g.fillText('BRIGHTON', 255, 108)
        }),
      }),
    ]),
  )
  for (let [x, z, a, v, name] of labelPanels) {
    if (placed.some(([X, Z]) => Math.hypot(X - x, Z - z) < 38)) continue
    placed.push([x, z])
    along(x, z, a)(labels[name], 0, 3.08, v, 1.632, 0.41, 0.034)
  }
  if (mobile) {
    finish()
    surf.finish()
  }
  landmarks(put, b, along, lamp, scene, surf)
  finish()
  surf.finish()
  const updateGardner = gardner(scene, panels, renderer)
  return blocks
    ? (wet, p) => {
        updateGardner(p, wet)
        windows.uniforms.rain.value = wet ? 1 : 0
        updateCover(p)
        blocks(wet, p)
        updateRoad(wet, p)
      }
    : updateRoad
}
function landmarks(put, b, along, lamp, scene, surf) {
  const green = 0x164a37
  const foliage = new T.IcosahedronGeometry(0.5, 1)
  brightonLandmarks(scene, surf, put, b, along)
  openMarket(scene, surf)

  // Flower stalls, bouquets and striped canopies, leaving a clear route through the market.
  const flower = [0xff514f, 0xff85bb, 0xffeffa, 0xffdb3f, 0xeb8aff, 0xed6645]
  const bloom = new T.IcosahedronGeometry(0.5, 0)
  for (let [x, z, a, w, name, type, street] of data.shops) {
    if (!w || name === 'Brighton Bandstand') continue
    const add = along(x, z, a)
    if (type === 'pub') {
      add(green, 0, 3.61, 0.241, w, 0.23, 0.326)
      for (let j = 0; j < 14; j++) {
        const u = (w * (j - 6.5)) / 15
        put(
          foliage,
          green,
          x + u * Math.cos(a) - 0.36 * Math.sin(a),
          3.808,
          z + u * Math.sin(a) + 0.36 * Math.cos(a),
          0.476,
          0.34,
          0.467,
        )
        put(
          bloom,
          pick(flower),
          x + u * Math.cos(a) - 0.51 * Math.sin(a),
          3.877,
          z + u * Math.sin(a) + 0.51 * Math.cos(a),
          0.21,
          0.19,
          0.163,
        )
      }
    }
  }
  // Victorian railway girders and moulded parapets.
  for (let line of data.bridges)
    for (let j = 1; j < line.length; j++) {
      const [x, z] = line[j - 1],
        [X, Z] = line[j],
        a = Math.atan2(Z - z, X - x)
      const add = along((x + X) / 2, (z + Z) / 2, a),
        len = Math.hypot(X - x, Z - z)
      add(0x493932, 0, 6.7, 0, len + 0.14, 1.59, 4.7)
      for (let s of [-1, 1]) add(0x5d605a, 0, 7.77, s * 2.36, len + 0.18, 0.74, 0.23)
    }
  // Mapped post boxes, signals and stops are streamed by district.
}
