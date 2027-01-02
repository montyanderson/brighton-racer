import { inStand } from './turfPlan.js'
import { inBay } from './hospitalPlan.js'
import { parkingArea } from './lotPlan.js'
import { plaza } from './leisurePlan.js'
import * as T from 'three'
import { insideDeck } from './deckPlan.js'
import { bridgeHeight, inTunnel } from './viaductPlan.js'
import { readTrees } from './canopyData.js'
import { treeForm, trunk, family, palette, wind, bark, sprays, canopy } from './treeModel.js'
import { mobile, safe } from './device.js'
import { relief } from './grade.js'
import { nearest, wall } from './streets.js'

// Stream records with the same lifetime as the district. The only trees
// that stop vehicles are surveyed stems with clearance from a road.
export function plant(block, group, surf) {
  if (!block.grove && !block.fruit) return
  const plants = (group.userData.grove = [])
  function add(x, z, h, w, type, d, source) {
    if (x > 1532 && x < 1568 && z > 118 && z < 172) return
    if (x > 1560 && x < 1668 && z > -411 && z < -271) {
      const [u, v] = inStand(x, z)
      if (u > -52 && u < 48 && v > -31 && v < 3.6) return
    }
    const a = x * 2.21 - z * 3.07,
      variation = Math.sin(x * 4.69 + z * 1.67)
    if (x > 5098 && x < 5117 && Math.hypot(x - 5107.8, z - 2259.7) < 7.6) return
    const y = relief(x, z)
    if (inBay(x, z)) return
    if (source === 2 && parkingArea(x, z)) return
    // LiDAR picked up a roof edge beside the upper terrace on Madeira Drive.
    if (source === 2 && Math.abs(x - 147.2) < 0.1 && Math.abs(z - 769.2) < 0.1) return
    // A 2022 roof return alongside the scaffolded St Peter’s tower.
    if (source === 2 && Math.abs(x - 27.8) < 0.1 && Math.abs(z + 207.4) < 0.1) return
    if (plaza(x, z) || insideDeck(x, z, 1.55) || inTunnel(x, z, 3.55)) return
    const top = bridgeHeight(x, z)
    if (top != null && top > y + 0.31 && y + h > top - 0.63) return
    const shade = new T.Color(palette[type])
    shade.offsetHSL(0.025 * variation, 0.029 * Math.cos(z), 0.05 * Math.cos(x * 7.3))
    const wood = type === 7 ? 0xd6d0c0 : type === 1 ? 0x93816e : 0x84705c
    const row = { kind: 'tree', x, y, z, h, w, d, a, shade, wood, form: family[type], source }
    if (source === 0 && d > 0.14 && h > 4.15 && !block.registered) {
      const lane = nearest(x, z, true)
      if (lane.distance > lane.width * 0.5 + 0.91) {
        const radius = d * 0.46
        wall([x - radius, z], [x + radius, z], h * 0.48)
      }
    }
    plants.push(row)
    surf.close(row)
  }
  if (block.grove) readTrees(block.i, block.j, block.grove, add)
  for (const [x, z] of block.fruit || []) {
    const h = 4.153 + 0.647 * Math.sin(x * 13 + z * 24.05)
    add(x, z, h, h * 1.045, Math.cos(z) > 0.2 ? 2 : 0, 0.217, 3)
  }
}

// Bounded buckets from near to far. Only a few models are kept on the GPU,
// even in the continuous stands of trees at Stanmer Park and Hollingbury.
export function woodland(scene, active) {
  const edges = safe ? [24, 63, 156] : mobile ? [36, 91, 212] : [73, 181, 532]
  const limits = safe ? [26, 137, 539] : mobile ? [58, 305, 1260] : [167, 760, 4870]
  const stem = [trunk(true), trunk(false)]
  const rings = Array.from({ length: Math.ceil(edges[2] / 8) + 2 }, () => [])
  const layouts = new Map(),
    holders = new Map()
  const mat = new T.Matrix4(),
    scale = new T.Vector3(),
    color = new T.Color()
  let X = Infinity,
    Z = Infinity

  function fill(key, rows, geo, material, wood, cast, isStem = false) {
    if (!geo || !rows.length) return
    let mesh = holders.get(key)
    const n = rows.length
    if (!mesh || mesh.instanceMatrix.count < n) {
      if (mesh) {
        mesh.removeFromParent()
        mesh.dispose()
      }
      mesh = new T.InstancedMesh(geo, material, Math.max(32, 2 ** Math.ceil(Math.log2(n))))
      mesh.name = 'Brighton trees'
      mesh.count = n
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.castShadow = cast
      mesh.receiveShadow = true
      scene.add(mesh)
      holders.set(key, mesh)
    }
    mesh.visible = true
    mesh.count = n
    for (let i = 0; i < n; i++) {
      const q = rows[i],
        r = isStem ? q.d : q.w
      mat
        .makeRotationY(q.a)
        .scale(scale.set(r, q.h, r))
        .setPosition(q.x, q.y + 0.065, q.z)
      mesh.setMatrixAt(i, mat)
      mesh.setColorAt(i, wood ? color.set(q.wood) : q.shade)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }

  return (p, changed = false) => {
    wind(performance.now() * 0.001)
    if (!changed && (p.x - X) ** 2 + (p.z - Z) ** 2 < (mobile ? 5.5 : 9) ** 2) return
    X = p.x
    Z = p.z
    for (const ring of rings) ring.length = 0
    for (const [block, group] of active) {
      if (!group.userData.grove) continue
      const x = (block.i + 0.5) * 192 - X,
        z = (block.j + 0.5) * 192 - Z
      if (x * x + z * z > (edges[2] + 137) ** 2) continue
      for (const t of group.userData.grove) {
        const d = (t.x - X) ** 2 + (t.z - Z) ** 2
        if (d >= edges[2] ** 2) continue
        rings[Math.floor(Math.sqrt(d) * 0.125)].push(t)
      }
    }
    for (const row of layouts.values()) row.list.length = 0
    for (const m of holders.values()) m.visible = false
    const stems = [[], []]
    let used = 0,
      level = 0
    for (let k = 0; k < rings.length && level < 3; k++) {
      for (const t of rings[k]) {
        while (level < 3 && (used >= limits[level] || k * 8 >= edges[level])) {
          used = 0
          level++
        }
        if (level === 3) break
        used++
        const type = level === 2 && t.form !== 4 ? 0 : t.form
        const key = level * 10 + type
        if (!layouts.has(key)) layouts.set(key, { model: treeForm(type, level), level, list: [] })
        layouts.get(key).list.push(t)
        if (level < 2 || k * 8 < (safe ? 95 : mobile ? 152 : 330)) stems[level === 0 ? 0 : 1].push(t)
      }
    }
    for (const [id, { model, level, list }] of layouts) {
      fill(id * 3, list, model[0], canopy, false, !level)
      fill(id * 3 + 1, list, model[1], bark, true, !level)
      fill(id * 3 + 2, list, model[2], sprays, false, false)
    }
    fill(-1, stems[0], stem[0], bark, true, true, true)
    fill(-2, stems[1], stem[1], bark, true, false, true)
  }
}
