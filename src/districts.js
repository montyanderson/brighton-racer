import { planting as mapPlots, growing } from './growingPlan.js'
import { allotments } from './growing.js'
import { lanesBusinesses } from './lanesPlan.js'
import { addLots, forecourts } from './parkingLanes.js'
import { boulevardPaving } from './boulevard.js'
import { plaza } from './leisurePlan.js'
import { tunnelPaving } from './marinaTunnels.js'
import { inTunnel } from './viaductPlan.js'
import { parkingHouse } from './parkingHouse.js'
import { flyovers } from './flyovers.js'
import { kerbIndex } from './kerbPlan.js'
import { ambulancePaving } from './hospitalPlan.js'
import { markStreet } from './roadPaint.js'
import { roofscape } from './roofDrive.js'
import { registerAirspace } from './airspace.js'
import { horizon } from './skyline.js'
import { lantern } from './illumination.js'
import { closeStreets, detailCells } from './streetDetail.js'
import { streetObjects, streetDetail } from './streetlife.js'
import { atStation } from './stationPlan.js'
import { mobile, far } from './device.js'
import gardens from './gardens.json'
import { gapFurniture } from './gapPlan.js'
import rawFeatures from './places.json?raw'
import { paintSquare } from './downland.js'
import { cricket, courtBanks } from './marinePlan.js'
import { paintField } from './playingField.js'
import { oldSeaCycle, seaCycleways } from './seaCyclePlan.js'
import { oldBasketball } from './beachCourt.js'
import { piazzaFloor } from './piazzaPlan.js'
import { cycleStrip } from './cycleStrip.js'
import { plant, woodland } from './grove.js'
import planting from './canopy.json'
import { outside, meadow } from './outdoors.js'
const features = JSON.parse(rawFeatures).concat(gardens.filter((r) => r[0] !== 'row'))
// Keep a continuous graph, but only build meshes for nearby blocks.
import * as T from 'three'
import { foreshore, shingle } from './channel.js'
import { fixedScenery, scenery, cube, pole, orb, canvas } from './art.js'
import { relief } from './grade.js'
import { districtParts } from './terrainCuts.js'
import { replacesShop } from './esplanadePlan.js'
import { brightonBuildings, siteBoard } from './brighton.js'
import { signPage } from './frontage.js'
import { districtSize as size, districtKey, districtDistance } from './cityGrid.js'
import { data, outer, shops, nearest, wallBatch, houseBlocks, unpack } from './streets.js'

export function cityBlocks(scene, panels, tarmac, paving, drawShop) {
  const blocks = new Map(),
    active = new Map()
  const cell = (x) => Math.floor(x / size)
  function block(i, j) {
    const key = districtKey(i, j)
    if (!blocks.has(key)) blocks.set(key, { key, i, j, features: [], houses: [], roads: [], land: [] })
    return blocks.get(key)
  }
  function at(x, z) {
    return block(cell(x), cell(z))
  }
  addLots(at)
  for (const site of data.sites) (at(site[1], site[2]).sites ??= []).push(site)
  for (const { id, shop, skip, fixture } of shops.units) {
    if (skip || id < 6 || lanesBusinesses.has(shop[4]) || shop[4] === 'Concorde 2' || replacesShop(shop))
      continue
    const [x, z, , , , type, , , X, Z] = shop
    if (fixture) {
      if (
        (type === 'motorcycle_parking' || type === 'bicycle_rental') &&
        Number.isFinite(X) &&
        Number.isFinite(Z)
      ) {
        const r = nearest(X, Z, true)
        if (r.distance > 15) continue
        const a = r.angle - Math.PI * 0.5
        const side = (X - r.x) * Math.sin(a) > (Z - r.z) * Math.cos(a) ? -1 : 1
        const offset = side * (r.width * 0.5 + (type === 'motorcycle_parking' ? 0.45 : 0.886))
        const sx = r.x - Math.sin(a) * offset,
          sz = r.z + Math.cos(a) * offset
        const block = at(sx, sz)
        if (type === 'motorcycle_parking') (block.parking ??= []).push([sx, sz, a])
        else (block.cycles ??= []).push({ kind: 'cycles', x: sx, z: sz, a })
      }
      continue
    }
    ;(at(x, z).shops ??= []).push(id)
  }
  if (mobile)
    for (const t of data.paving) {
      const [x, z] = t[0]
      ;(at(x, z).paving ??= []).push(t)
    }
  const parking = new T.MeshBasicMaterial({
    map: canvas(128, 168, (g) => {
      g.fillStyle = '#f9f9f6'
      g.fillRect(0, 0, 128, 168)
      g.fillStyle = '#174184'
      g.fillRect(5, 5, 118, 112)
      g.font = 'bold 108px Arial'
      g.fillStyle = 'white'
      g.fillText('P', 29, 101)
      g.fillStyle = '#202529'
      g.font = 'bold 26px Arial'
      g.fillText('Solo m/c', 9, 151, 112)
    }),
  })
  tunnelPaving(at)
  boulevardPaving(at)
  ambulancePaving(at)
  seaCycleways((row) => {
    const { left, right } = row
    ;(at((left.x + right.x) * 0.5, (left.z + right.z) * 0.5).seaCycle ??= []).push(row)
  })
  for (const row of streetObjects)
    if (!plaza(row[1], row[2]) && !inTunnel(row[1], row[2], 2.3) && !atStation(row[1], row[2]))
      (at(row[1], row[2]).street ??= []).push(row)
  for (const row of features)
    if (
      !oldBasketball(row) &&
      !(row[0] === 'cycle' && oldSeaCycle(row[1], row[2], row[3], row[4])) &&
      !gapFurniture(row) &&
      !(row[0] === 'waste_basket' && row[1] >= -84 && row[1] < -53 && row[2] > 766 && row[2] < 804) &&
      !plaza(row[1], row[2]) &&
      !inTunnel(row[1], row[2], 2.3) &&
      !atStation(row[1], row[2]) &&
      !(row[0] === 'bench' && Math.hypot(row[1] + 406, row[2] + 254) < 12)
    )
      at(row[1], row[2]).features.push(row)
  for (const { i, j, houses, packed, extent } of houseBlocks.values()) {
    const group = block(i, j)
    group.houses = houses
    group.packed = packed
    group.extent = extent
  }
  for (const [i, j, payload] of planting) block(i, j).grove = payload
  function kerbs(add, x, z, X, Z, w) {
    const len = Math.hypot(X - x, Z - z),
      n = Math.ceil(len / 32)
    if (len < 0.24 || w < 3.3) return
    const a = Math.atan2(Z - z, X - x)
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      const row = { kind: 'kerb', x: x + (X - x) * t, z: z + (Z - z) * t, len: len / n, w, a }
      if (!plaza(row.x, row.z)) add(row)
    }
  }
  const paint = kerbIndex(data.roads)
  paint.each((i, j, offset) => {
    const { x, z } = paint.frame(i, j, offset)
    ;(at(x, z).markings ??= []).push(i, j, offset)
  })
  const addKerb = (row) => (at(row.x, row.z).kerbs ??= []).push(row)
  for (const [name, w, pts] of data.coreRoads) {
    if (name === 'Gardner Street') continue
    for (let j = 1; j < pts.length; j++) kerbs(addKerb, ...pts[j - 1], ...pts[j], w)
  }
  at(cricket.x, cricket.z).square = cricket
  for (const f of courtBanks) (at(f.x, f.z).pitches ??= []).push(f)
  for (const [name, w, pts] of outer.roads)
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [X, Z] = pts[i]
      const steps = Math.ceil(Math.hypot(X - x, Z - z) / 110)
      for (let n = 0; n < steps; n++) {
        const a = x + ((X - x) * n) / steps,
          b = z + ((Z - z) * n) / steps
        at(a, b).roads.push([
          a,
          b,
          a + (X - x) / steps,
          b + (Z - z) / steps,
          w,
          name === 'Marine Drive' && x > 2970 && x < 7020,
        ])
      }
    }
  // Store large fields in district-sized pieces. Subdivide to the finer
  // terrain grid only while a piece is visible. This avoids keeping every
  // hillside triangle alive from Shoreham to Saltdean on phones.
  mapPlots(at)
  const extra = growing.fields.map(([p, ...holes]) => ['downs', p, holes])
  for (const [kind, pts, holes = []] of outer.land.concat(extra)) {
    if (pts.length < 3) continue
    const all = holes.length ? pts.concat(...holes) : pts
    const triangles = T.ShapeUtils.triangulateShape(
      pts.map((p) => new T.Vector2(...p)),
      holes.map((ring) => ring.map((p) => new T.Vector2(...p))),
    )
    for (const tri of triangles) {
      const poly = tri.map((i) => all[i])
      const x = poly.reduce((s, p) => s + p[0], 0) / 3,
        z = poly.reduce((s, p) => s + p[1], 0) / 3
      if (poly.some((p) => Math.abs(x - p[0]) > 120 || Math.abs(z - p[1]) > 120)) {
        districtParts(poly, size, (i, j, part) => block(i, j).land.push([kind, part]))
      } else at(x, z).land.push([kind, poly])
    }
  }
  const colors = Object.fromEntries(
    Object.entries({ grass: 0x79905b, water: 0x44849a, beach: 0xbba181 }).map(([k, color]) => [
      k,
      new T.MeshLambertMaterial({ color, side: T.DoubleSide }),
    ]),
  )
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
  colors.downs = colors.grass = meadow
  colors.beach = shingle()
  for (const polygon of foreshore()) (at(...polygon[0]).shore ??= []).push(polygon)
  // Yield between small groups of buildings, furniture and roads. All
  // buffers remain private until the district can be shown in one piece.
  function* make(block) {
    let n = 0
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
    surf.roofs = roofscape.district()
    group.userData.releaseRoofs = surf.roofs.release
    surf.paving = paving
    surf.close = detailCells(group)
    for (const row of block.kerbs || []) surf.close(row)
    for (const road of block.roads) kerbs(surf.close, ...road)
    for (const row of block.cycles || []) surf.close(row)
    yield
    plant(block, group, surf)
    allotments(block, batch)
    for (const t of block.paving || []) surf.flat(paving, t, 0.095, 3.41)
    yield
    const signs = signPage(block.shops?.length, false, true)
    group.userData.approachSigns = signs?.approach
    group.userData.disposeSigns = signs?.dispose
    for (const site of block.sites || []) {
      siteBoard(along, site)
      if (++n % 3 === 0) yield
    }
    for (const i of block.shops || []) {
      drawShop(i, surf, along, signs, !block.registered, put)
      if (++n % 3 === 0) yield
    }
    surf.datum = null
    const houses = block.packed ? block.houses.concat(unpack(block.packed)) : block.houses
    for (let i = 0; i < houses.length; i += 3) {
      brightonBuildings(surf, along, put, houses.slice(i, i + 3), !block.registered)
      yield
    }
    for (const f of block.features) {
      if (f[0] === 'bench' || f[0] === 'street_lamp') surf.datum = piazzaFloor(f[1], f[2])
      outside(f, surf, along, put, !block.registered)
      surf.datum = null
      if (++n % 8 === 0) yield
    }
    for (const row of block.seaCycle ?? []) {
      cycleStrip(surf, row)
      if (++n % 5 === 0) yield
    }
    for (const row of block.street || []) {
      streetDetail(row, surf, along, put)
      if (++n % 12 === 0) yield
    }
    for (const [x, z, a] of block.parking || []) {
      put(pole, 0x444a4d, x, 1.37, z, 0.064, 2.74, 0.064)
      along(x, z, a)(parking, 0, 2.55, 0, 0.31, 0.414, 0.039)
    }
    surf.datum = null
    forecourts(block, surf, put, along, [tarmac, colors.beach, paving], line, parking)
    for (const [polygon, paint] of block.bores || [])
      surf.flat(paint ? line : tarmac, polygon, paint ? 0.197 : 0.186, 2110)
    for (const [polygon, kind] of block.boulevard || [])
      surf.flat(
        kind === 0 ? paving : kind === 1 ? tarmac : line,
        polygon,
        kind === 0 ? 0.164 : kind === 1 ? 0.19 : 0.211,
        kind === 0 ? 3.41 : 2110,
      )
    for (const polygon of block.shore || []) surf.flat(colors.beach, polygon, 0.026, 3)
    yield
    for (const [kind, pts] of block.land) {
      surf.flat(
        colors[kind],
        pts,
        kind === 'downs' ? 0.111 : kind === 'water' ? 0.061 : kind === 'beach' ? 0.054 : 0.042,
        3,
      )
      if (++n % 12 === 0) yield
    }
    if (block.square) paintSquare(surf, block.square)
    for (const field of block.pitches || []) paintField(surf, field)
    for (const [x, z, X, Z, w, marine] of block.roads) {
      if (++n % 12 === 0) yield
      const L = Math.hypot(X - x, Z - z),
        c = (X - x) / L,
        s = (Z - z) / L
      const band = (m, y, width, e, from = -e, to = L + e) => {
        const p = (u, v) => [x + u * c - v * s, z + u * s + v * c]
        surf.flat(
          m,
          [p(from, -width), p(to, -width), p(to, width), p(from, width)],
          y,
          m === paving ? 3.41 : 2300,
        )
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
          if (plaza(X, Z) || inTunnel(X, Z, 1.8) || nearest(X, Z, true).distance < w / 2 + 0.39) continue
          const h = w > 8 ? 7.52 : 5.95
          put(pole, 0x3a4548, X, h / 2, Z, 0.119, h, 0.119)
          put(pole, 0x333d42, X, 0.86, Z, 0.215, 1.72, 0.215)
          const add = along(X, Z, a)
          add(0x364348, 0, h - 0.04, -0.62 * side, 0.109, 0.092, 1.34)
          add(0x2c333c, 0, h, -1.41 * side, 0.337, 0.167, 0.82)
          add(0xf6f0de, 0, h - 0.096, -1.41 * side, 0.276, 0.048, 0.743)
          if (!block.registered) {
            const u = X + s * 1.41 * side,
              v = Z - c * 1.41 * side
            lantern(u, v, relief(u, v), h - 0.096)
          }
        }
      }
      if (marine && w >= 7) {
        for (const side of [-1, 1]) {
          const v = side * (w * 0.5 - 0.313)
          const edge = (u, f) => [x + c * u - s * (v + f), z + s * u + c * (v + f)]
          surf.flat(line, [edge(0, -0.068), edge(L, -0.068), edge(L, 0.068), edge(0, 0.068)], 0.105, 1)
        }
      }
      if (w >= 7) for (let u = 1; u < L - 2; u += 6) band(line, 0.104, 0.065, 0, u, u + 2.2)
    }
    const lines = block.markings
    if (lines)
      for (let p = 0; p < lines.length; p += 3) {
        if (++n % 12 === 0) yield
        const road = lines[p]
        markStreet(surf, paint.frame(road, lines[p + 1], lines[p + 2]), road < data.coreRoads.length)
      }
    yield
    yield* batch.assemble()
    yield* surf.assemble()
    block.registered = true
    fixedScenery(group)
    signs?.approach({ x: lastX, z: lastZ })
    scene.add(group)
    active.set(block, group)
  }
  const loadRadius = mobile ? far + 168 : 620,
    unloadRadius = mobile ? loadRadius + 56 : 790
  const garage = parkingHouse(scene, tarmac)
  const updateBridges = flyovers(scene, tarmac)
  const skyline = horizon(scene, blocks, active)
  registerAirspace(blocks)
  const trees = woodland(scene, active)
  const close = closeStreets(scene, panels, active)
  let lastX = Infinity,
    lastZ = Infinity
  let job,
    queue = []
  const visible = []

  function begin(block) {
    const tasks = make(block)
    const walls = mobile ? wallBatch() : null
    const resume = () => tasks.next().done
    return {
      block,
      advance() {
        const done = walls ? walls.run(resume) : resume()
        if (done && walls) block.release = walls.release
        return done
      },
    }
  }
  // At most one unfinished district. Keep its skyline until the detailed
  // mesh is complete. Replan the rest in order of distance as we drive.
  function stream(p) {
    const d = Math.hypot(lastX - p.x, lastZ - p.z)
    const cut = d > 150
    let changed = false
    if (d >= 36) {
      if (cut && job) {
        // Finish registering this block before normal eviction on fast travel.
        while (!job.advance()) {}
        job = null
        changed = true
      }
      lastX = p.x
      lastZ = p.z
      for (const [b, g] of active)
        if (districtDistance(b, p) > unloadRadius) {
          scene.remove(g)
          g.userData.releaseRoofs()
          g.userData.disposeSigns?.()
          for (const o of g.children) {
            if (o.material.userData.signs === 'site') {
              o.material.map.image.width = o.material.map.image.height = 1
              o.material.map.dispose()
              o.material.dispose()
            }
            if (o.isInstancedMesh) o.dispose()
            else o.geometry.dispose()
          }
          if (b.release) {
            b.release()
            b.release = null
            b.registered = false
          }
          active.delete(b)
          changed = true
        } else g.userData.approachSigns?.(p)
      queue = []
      const x = cell(p.x),
        z = cell(p.z)
      for (let i = x - 4; i <= x + 4; i++)
        for (let j = z - 4; j <= z + 4; j++) {
          const b = blocks.get(i * 1000 + j)
          if (b && b !== job?.block && !active.has(b) && districtDistance(b, p) < loadRadius) queue.push(b)
        }
      queue.sort((a, b) => districtDistance(b, p) - districtDistance(a, p))
    }
    if (!job && !queue.length) return changed
    const deadline = performance.now() + (mobile ? 2.6 : 1.7)
    do {
      job ??= begin(queue.pop())
      if (job.advance()) {
        job = null
        changed = true
      }
      // Initial spawn and travel have no previous streets to fall back on.
      // During play, the outer ring is still hundreds of metres away.
    } while ((job || queue.length) && (cut || performance.now() < deadline))
    return changed
  }

  return (p) => {
    updateBridges(p)
    garage(p)
    // Distant scenery shares the street building budget. Close detail
    // still advances every frame, even on a long run through dense blocks.
    const horizonDeadline = performance.now() + (mobile ? 2.6 : 2.57)
    const changed = stream(p)
    if (changed) {
      visible.length = 0
      for (const g of active.values())
        for (const mesh of g.children) if (mesh.userData.viewRange) visible.push(mesh)
    }
    for (const mesh of visible) {
      const { x, z, r } = mesh.userData.viewRange
      mesh.visible = (x - p.x) ** 2 + (z - p.z) ** 2 < (r + 48) ** 2
    }
    skyline(p, changed, horizonDeadline)
    trees(p, changed)
    close(p, changed)
  }
}
