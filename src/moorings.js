import * as T from 'three'
import { at, seaWalls, docks, gangways, quay, pontoonLevel, moorings } from './harbourPlan.js'
import { relief } from './grade.js'
import { cube, pole, orb, scenery, group, label } from './art.js'
import { wall } from './streets.js'
import { safe, mobile, far } from './device.js'
import { lantern } from './illumination.js'
import { yachtClub, clubBarriers } from './yachtClub.js'
import { vessel } from './shipwright.js'

const concrete = 0xb1aca1,
  stone = 0x7e807d,
  black = 0x27353a,
  white = 0xf3f0de,
  rail = 0x8e9594,
  teak = 0x998573
const bands = [0xab3031, 0x266953]
const light = [new T.MeshBasicMaterial({ color: 0xff3624 }), new T.MeshBasicMaterial({ color: 0x25ff92 })]
const warm = new T.MeshBasicMaterial({ color: 0xffda85 })
const glass = new T.MeshStandardMaterial({ color: 0x36647b, metalness: 0.39, roughness: 0.171 })
const fans = new T.CylinderGeometry(0.29, 0.5, 1, 12)
const sides = [-1, 1]
const local =
  (p, put) =>
  (geo, m, u, h, v, w, H, d, ry = 0, rz = 0, rx = 0, cast = true) => {
    put(geo, m, p.x + u * p.c - v * p.s, p.y + h, p.z + u * p.s + v * p.c, w, H, d, -p.a + ry, rz, rx, cast)
  }
function navigationLight(e, put) {
  const L = e.length - 2.93,
    add = local(e, put),
    i = e.arm
  add(pole, stone, L, 0.16, 0, 3.4, 0.32, 3.4)
  for (let j = 0; j < 5; j++)
    add(pole, j % 2 ? white : bands[i], L, 0.93 + j * 1.14, 0, 1.85 - j * 0.106, 1.16, 1.85 - j * 0.106)
  add(pole, black, L, 6.16, 0, 2.61, 0.27, 2.61)
  add(pole, glass, L, 6.793, 0, 1.334, 1.09, 1.334)
  add(fans, bands[i], L, 7.533, 0, 1.78, 0.516, 1.78)
  add(pole, black, L, 8.104, 0, 0.103, 0.768, 0.103)
  add(orb, light[i], L, 8.565, 0, 0.451, 0.57, 0.451)
  for (let j = 0; j < 10; j++) {
    const a = j * Math.PI * 0.2,
      c = Math.cos(a),
      s = Math.sin(a)
    add(pole, white, L + c * 1.16, 6.597, s * 1.16, 0.048, 0.84, 0.048)
    add(cube, white, L + c * 1.16, 6.992, s * 1.16, 0.076, 0.063, 0.793, -a)
  }
  add(cube, black, L - 1.016, 1.463, 0, 0.095, 2.28, 0.86)
}
function seawall(e, put, fine) {
  const add = local(e, put),
    len = e.length,
    w = e.half,
    outer = e.outer
  const b = (...p) => add(cube, ...p)
  if (!fine) {
    b(stone, len / 2, -3.883, 0, len + 0.88, 7.64, w * 2)
    b(concrete, len / 2, -0.111, 0, len + 0.78, 0.213, w * 2)
    b(0xaaa59e, len / 2, 0.83, outer * (w - 0.38), len + 0.83, 1.662, 0.709)
    b(0xdfd8c6, len / 2, 1.69, outer * (w - 0.392), len + 0.87, 0.133, 0.778)
    b(black, len / 2, 0.13, -outer * (w - 0.216), len + 0.83, 0.291, 0.39)
    for (const h of [0.536, 1.101]) b(rail, len / 2, h, -outer * (w - 0.212), len + 0.83, 0.092, 0.077)
    for (let j = 0.54; j < len; j += 3) b(rail, j, 0.64, -outer * (w - 0.21), 0.073, 0.96, 0.074)
    if (e.end) navigationLight(e, put)
    return
  }
  const n = Math.ceil(len / 3.2)
  for (let j = 0; j < n; j++) {
    const u = (len * (j + 0.5)) / n
    b(j % 2 ? 0x898680 : 0xbbb4a5, u, 0.004, 0, 0.036, 0.014, 7.83)
    b(0x696b68, u, 1.162, outer * (w - 0.749), 0.055, 1.18, 0.051)
    if (j % 3 === 1) b(0x6d6d63, u, 0.828, outer * (w - 0.761), 0.23, 0.27, 0.052)
    b(0x57605e, u, -4.76, outer * (w + 0.033), len / n - 0.054, 1.21, 0.328)
    b(0x999485, u, -1.75, outer * (w + 0.066), len / n - 0.038, 3.995, 0.178)
    b(j % 2 ? 0x757772 : 0x676c6c, u, -0.866, -outer * (w + 0.045), len / n - 0.062, 1.586, 0.197)
    if (j % 5 === 0) {
      const v = -outer * 3.78
      b(0xe6752a, u, 0.838, v, 0.613, 0.731, 0.274)
      add(pole, white, u, 0.831, v + outer * 0.145, 0.437, 0.047, 0.443, 0, 0, Math.PI * 0.5)
    }
  }
}
const ends = new Map()
function boardwalk(e, add, fine) {
  const len = e.length,
    w = e.half
  const b = (...p) => add(cube, ...p)
  if (e.kind === 'ramp') {
    if (fine) return
    const slope = Math.atan((pontoonLevel - quay) / len)
    const mid = 0.5 * (pontoonLevel - quay)
    b(rail, len * 0.5, mid - 0.267, 0, len + 0.05, 0.51, w * 2, 0, slope)
    b(0xaf9d83, len * 0.5, mid - 0.05, 0, len + 0.12, 0.134, w * 2 - 0.24, 0, slope)
    for (const d of sides) {
      b(black, len * 0.5, mid + 0.133, d * (w - 0.139), len + 0.08, 0.213, 0.165, 0, slope)
      for (const h of [0.592, 1.126])
        b(white, len * 0.5, mid + h, d * (w - 0.139), len + 0.08, 0.068, 0.098, 0, slope)
      for (let i = 0; i < len / 2; i++)
        add(pole, rail, i * 2, 0.63 + i * 2 * Math.tan(slope), d * (w - 0.139), 0.074, 1.02, 0.074)
    }
    const west = e.x < 2600
    const text = west ? 'WEST JETTY' : 'EAST JETTY'
    if (!ends.has(text)) ends.set(text, label(text, '#0c3146', '#fff8e6', 'bold 68px Arial', 512, 126))
    for (const d of sides) add(pole, black, 0.871, 1.74, d * (w - 0.14), 0.129, 3.58, 0.129)
    b(ends.get(text), 0.865, 3.377, 0, 2 * w - 0.062, 0.569, 0.118, -Math.PI * 0.5)
    return
  }
  if (!fine) {
    b(0x666b65, len * 0.5, -1.478, 1.525, len + 0.42, 2.73, w * 2 - 3.05)
    b(0xbeb3a2, len * 0.5, -0.061, 1.525, len + 0.43, 0.13, w * 2 - 3.05)
    for (let i = 0; i < 7; i++) {
      const rise = (1.11 * (i + 1)) / 7
      b(
        i % 2 ? 0xbbb7ab : 0xcac7ba,
        len * 0.5,
        -1.68 + rise,
        -w + (3.05 * (i + 0.5)) / 7,
        len + 0.39,
        1.14,
        0.453,
      )
    }
    b(0x334248, len * 0.5, -0.231, w, len + 0.045, 0.226, 0.137)
  }
  for (let a = 0.02; a < len; a += 2.47) {
    const [x, z] = at(e, a + 1.235, w)
    if (gangways.some((g) => Math.hypot(g.x - x, g.z - z) < 3.438)) continue
    if (fine) {
      b(0x968f7f, a, 0.013, 1.525, 0.047, 0.015, 2 * w - 3.09)
      b(0xd1c8ab, a + 1.24, 0.018, w - 1.12, 2.46, 0.024, 0.635)
      for (let i = 0; i < 8; i++) b(rail, a + 0.31 * i, 0.615, w - 0.11, 0.035, 0.743, 0.044)
    } else {
      add(pole, black, a, 0.578, w - 0.11, 0.111, 1.15, 0.111)
      for (const h of [0.248, 0.98, 1.146]) b(h > 1 ? teak : black, a + 1.23, h, w - 0.11, 2.48, 0.068, 0.091)
      if (a % 24.7 < 2.44) {
        add(pole, black, a, 2.173, w - 0.496, 0.091, 4.26, 0.091)
        add(pole, warm, a, 4.413, w - 0.496, 0.277, 0.431, 0.277)
        add(fans, black, a, 4.713, w - 0.496, 0.484, 0.176, 0.484)
        lantern(x, z, quay + 4.37, 4.37)
      }
    }
  }
}
function walk(e, put, fine) {
  const add = local(e, put),
    w = e.half,
    len = e.length
  if (e.kind === 'club') return
  if (e.kind === 'quay' || e.kind === 'ramp') return boardwalk(e, add, fine)
  const b = (...p) => add(cube, ...p)
  if (!fine) {
    b(black, len * 0.5, -0.574, 0, len + 0.03, 0.813, w * 1.891)
    b(teak, len * 0.5, -0.129, 0, len + 0.12, 0.247, w * 2)
    for (const d of sides) b(0xced0c8, len * 0.5, -0.115, d * (w - 0.06), len + 0.113, 0.23, 0.139)
    if (e.kind !== 'dock') return
    for (let u = 4; u < len - 1; u += 17.2) {
      const x = -w + 0.132
      add(pole, black, u, 0.059, x, 0.293, 3.34, 0.293)
      add(fans, white, u, 1.776, x, 0.331, 0.238, 0.331)
      add(cube, rail, u, 0.72, -x, 0.242, 1.41, 0.223)
      add(cube, warm, u, 1.466, -x, 0.256, 0.157, 0.232)
      const [X, Z] = at(e, u, -x)
      lantern(X, Z, pontoonLevel + 1.49, 2.88)
    }
    return
  }
  for (let i = 1; i <= Math.floor(len / 0.29); i++) {
    b(i % 4 === 0 ? 0xa99a85 : 0xb5a289, i * 0.29, 0.002, 0, 0.262, 0.024, 2 * w - 0.25, 0, 0, 0, false)
  }
  for (let u = 2.5; u < len - 1; u += 5.88) {
    for (const d of sides) {
      b(black, u, 0.086, d * (w - 0.15), 0.108, 0.158, 0.089)
      b(rail, u, 0.169, d * (w - 0.15), 0.341, 0.067, 0.075)
    }
  }
}
// Each berth has a low, bow-shaped contact envelope. Access to the fingers
// is open. Full-height collision is reserved for the two breakwater walls.
function barriers(boats) {
  clubBarriers()
  for (const e of seaWalls) {
    for (const s of sides) {
      const v = s === e.outer ? s * (e.half - 0.689) : s * (e.half - 0.217)
      wall(at(e, -0.485, v), at(e, e.length + 0.485, v), 7.3).capY = e.y + (s === e.outer ? 1.67 : 1.066)
    }
    if (e.end) {
      wall(at(e, e.length - 3.84, -0.72), at(e, e.length - 3.84, 0.72), 8.1)
      wall(at(e, e.length, -e.half), at(e, e.length, e.half), 7.3).capY = e.y + 1
    }
  }
  for (const boat of boats) {
    const { x, z, s, c, width: w, length: l } = boat
    const point = (u, v) => [x + u * w * c - v * l * s, z + v * l * c + u * w * s]
    for (const d of sides) {
      for (const pair of [
        [point(0.347 * d, -0.485), point(0.435 * d, 0.113)],
        [point(0.435 * d, 0.113), point(0, 0.463)],
      ])
        wall(...pair, 5.31).capY = -8.18
    }
    wall(point(-0.347, -0.485), point(0.347, -0.485), 5.31).capY = -8.18
  }
}
const near = (p, x, z, d) =>
  Math.abs(p.x - x) < d && Math.abs(p.z - z) < d && (p.x - x) ** 2 + (p.z - z) ** 2 < d * d
function quays(root) {
  const list = [],
    steps = [...seaWalls, ...docks]
  for (const e of steps) {
    const [x, z] = at(e, e.length / 2, 0)
    list.push({ e, x, z, size: e.length * 0.5 })
  }
  const ranges = [far + 37, safe ? 36 : mobile ? 63 : 104]
  const current = [new Map(), new Map()]
  let bar
  function forget(g) {
    g.traverse((m) => {
      if (m.isInstancedMesh) m.dispose()
    })
    root.remove(g)
  }
  return (x, z, active) => {
    if (active && near({ x, z }, 2381, 1650, far + 66)) {
      if (!bar) bar = yachtClub(root)
    } else if (bar) {
      forget(bar)
      bar = null
    }
    for (let j = 0; j < 2; j++) {
      const live = current[j],
        r = ranges[j]
      for (const [p, o] of live) {
        if (active && near(p, x, z, r + p.size + 28)) continue
        forget(o)
        live.delete(p)
      }
      if (!active) continue
      for (const p of list) {
        if (live.has(p) || !near(p, x, z, r + p.size)) continue
        const g = group(root)
        const { put, finish } = scenery(g, true)
        if (p.e.kind === 'wall') seawall(p.e, put, j)
        else walk(p.e, put, j)
        finish()
        live.set(p, g)
      }
    }
  }
}
const hullFinish = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.421,
  metalness: 0.104,
  side: T.DoubleSide,
})
function regatta(root, boats) {
  const store = new Map(),
    sets = new Map(),
    t = new T.Object3D()
  let active = []
  function create(key) {
    const fine = key >= 8
    const geo = vessel(key % 4, (key >>> 2) % 2, fine)
    // The berth count is a strict upper bound even when all arrive together.
    const pool = new T.InstancedMesh(geo, hullFinish, boats.filter((b) => b.key === key % 8).length)
    pool.instanceMatrix.setUsage(T.DynamicDrawUsage)
    pool.frustumCulled = false
    pool.receiveShadow = true
    pool.castShadow = fine && !safe
    pool.name = 'Berths · ' + key
    pool.count = 0
    root.add(pool)
    store.set(key, pool)
    return pool
  }
  function transform(p, time) {
    const phase = time * 1.527 + p.id * 0.637
    const bob = 0.021 * Math.sin(phase) + 0.018 * Math.cos(phase * 0.91)
    t.rotation.set(0.009 * Math.sin(phase * 0.97), -p.a, 0.018 * Math.cos(phase * 0.65), 'YXZ')
    t.position.set(p.x, -9.16 + bob, p.z)
    t.scale.set(p.width / 3.38, 0.96 + 0.037 * Math.sin(p.id), p.length / 10)
    t.updateMatrix()
    p.model.setMatrixAt(p.slot, t.matrix)
  }
  for (const p of boats) p.key = p.type + 4 * ((p.id >>> 2) % 2)
  function collect(x, z, live) {
    active = []
    sets.clear()
    for (const m of store.values()) m.count = 0
    if (!live) {
      for (const m of store.values()) {
        root.remove(m)
        m.geometry.dispose()
        m.dispose()
      }
      for (const p of boats) p.model = null
      store.clear()
      return
    }
    const radius = far + 18,
      close = safe ? 33 : mobile ? 47 : 85
    for (const p of boats) {
      if (!near(p, x, z, radius)) continue
      const fine = near(p, x, z, close)
      const key = p.key + (fine ? 8 : 0)
      const m = store.get(key) || create(key)
      p.model = m
      p.slot = m.count++
      if (fine) {
        active.push(p)
        sets.set(m, true)
      } else transform(p, 0)
    }
    for (const m of store.values()) {
      m.visible = !!m.count
      m.instanceMatrix.needsUpdate = true
    }
  }
  return {
    collect,
    update(time) {
      for (const p of active) transform(p, time)
      for (const m of sets.keys()) m.instanceMatrix.needsUpdate = true
    },
  }
}
export function marina(scene) {
  const boats = moorings(relief)
  const root = group(scene)
  root.name = 'Brighton Marina'
  root.userData.berthCount = boats.length
  root.visible = false
  const boardwalk = quays(root)
  const fleet = regatta(root, boats)
  barriers(boats)
  let loaded = false,
    u = Infinity,
    v = Infinity
  return (p, time, indoors = false) => {
    if (indoors) {
      root.visible = false
      u = Infinity
      return
    }
    if (Math.abs(p.x - u) + Math.abs(p.z - v) > 12) {
      u = p.x
      v = p.z
      const enter = u > 1900 - far && u < 3060 + far && v > 1370 - far && v < 2013 + far
      if (!enter && !loaded) return
      loaded = enter
      root.visible = enter
      boardwalk(u, v, enter)
      fleet.collect(u, v, enter)
      root.traverse((o) => o.layers.enable(7))
    }
    if (root.visible) fleet.update(time)
  }
}
