import { data, survey, nearest } from './streets.js'
// The game permits travel in either direction. Endpoints on the same
// centreline are shared, including at the entrances to park footpaths.
let graph
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
function build() {
  const nodes = new Map(),
    edges = []
  function node(x, z) {
    const key = x.toFixed(1) + ',' + z.toFixed(1)
    if (!nodes.has(key))
      nodes.set(key, {
        x,
        z,
        links: [],
      })
    return nodes.get(key)
  }
  function link(a, b) {
    const d = distance(a, b)
    if (d < 0.01) return
    a.links.push([b, d])
    b.links.push([a, d])
    edges.push({
      a,
      b,
      d,
    })
  }
  function chain(points) {
    let prev
    for (let [x, z] of points) {
      const next = node(x, z)
      if (prev) link(prev, next)
      prev = next
    }
  }
  for (const [, , points] of data.roads) chain(points)
  const roads = [...nodes.values()]
  const cells = new Map(),
    key = (x, z) => Math.floor(x / 16) * 10000 + Math.floor(z / 16)
  for (const p of roads) {
    const k = key(p.x, p.z)
    if (!cells.has(k)) cells.set(k, [])
    cells.get(k).push(p)
  }
  for (const points of survey.walks) {
    chain(points)
    for (const [x, z] of [points[0], points.at(-1)]) {
      const endpoint = node(x, z),
        k = key(x, z)
      let road,
        best = 9
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++)
          for (const r of cells.get(k + i * 10000 + j) || []) {
            const d = distance(endpoint, r)
            if (d < best) {
              best = d
              road = r
            }
          }
      if (road) link(endpoint, road)
    }
  }
  let main = []
  for (let n of nodes.values()) {
    if (n.component) continue
    const component = [n]
    n.component = component
    for (let r of component)
      for (const [v] of r.links)
        if (!v.component) {
          component.push(v)
          v.component = component
        }
    if (component.length > main.length) main = component
  }
  return edges.filter((e) => e.a.component === main)
}
function snap(p) {
  let best = Infinity,
    point
  for (const e of graph) {
    const { a, b, d } = e
    const dx = b.x - a.x,
      dz = b.z - a.z
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (d * d)))
    const x = a.x + t * dx,
      z = a.z + t * dz,
      r = (p.x - x) ** 2 + (p.z - z) ** 2
    if (r < best) {
      point = {
        x,
        z,
        e,
      }
      best = r
    }
  }
  return point
}
export function route(from, to) {
  graph ??= build()
  const start = snap(from),
    end = snap(to)
  const costs = new Map(),
    previous = new Map(),
    open = new Set()
  function offer(n, cost, parent) {
    if (cost >= (costs.get(n) ?? Infinity)) return
    costs.set(n, cost)
    previous.set(n, parent)
    open.add(n)
  }
  if (start.e === end.e) return [start, end]
  for (let n of [start.e.a, start.e.b]) offer(n, distance(n, start), start)
  while (open.size) {
    let current,
      best = Infinity
    for (let n of open) {
      const estimate = costs.get(n) + distance(n, end)
      if (estimate < best) {
        best = estimate
        current = n
      }
    }
    if (current === end.e.a || current === end.e.b) {
      const path = [end]
      for (let n = current; n; n = previous.get(n)) path.push(n)
      return path.reverse()
    }
    open.delete(current)
    for (let [v, cost] of current.links) offer(v, costs.get(current) + cost, current)
  }
  return []
}
// Show the remaining street segments of a service route. Free driving can
// still take a shortcut or return to the route from another road.
function guidance(p, wp) {
  if (!wp.guide) return route(p, wp)
  if (wp.water) return [wp.guide.at(-1)]
  let closest = Infinity,
    segment = 0
  for (let i = 1; i < wp.guide.length; i++) {
    const a = wp.guide[i - 1],
      b = wp.guide[i]
    const dx = b.x - a.x,
      dz = b.z - a.z
    const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.z - a.z) * dz) / (dx * dx + dz * dz || 1)))
    const gap = Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t)
    if (gap < closest) {
      closest = gap
      segment = i
    }
  }
  if (closest > 39) return route(p, wp)
  return wp.guide.slice(segment)
}
export function navigation(p, wp) {
  const changed = !wp.path || distance(p, wp.origin) > 6 || distance(wp, wp.last) > 7
  if (changed) {
    wp.path = guidance(p, wp)
    wp.origin = {
      x: p.x,
      z: p.z,
    }
    wp.last = {
      x: wp.x,
      z: wp.z,
    }
  }
  let len = 0,
    prev = p
  for (let n of wp.path) {
    len += distance(n, prev)
    prev = n
  }
  wp.remaining = Math.round(len + distance(prev, wp))
  if (changed) {
    wp.turn = nextTurn(wp.path, p, wp.remaining)
  }
  return wp.path
}

// Pick the next distinct junction from the current route. Short segments
// around one intersection count as a single bend.
export function nextTurn(path, origin, total) {
  if (!path || path.length < 3) return
  let metres = distance(origin, path[0])
  for (let i = 1; i < path.length - 1 && metres < 260; i++) {
    const b = path[i]
    metres += distance(path[i - 1], b)
    if (metres > 260 || b.links?.length < 3) continue
    let j = i - 1,
      k = i + 1
    while (j > 0 && distance(b, path[j]) < 9) j--
    while (k < path.length - 1 && distance(b, path[k]) < 9) k++
    const a = path[j],
      c = path[k]
    if (distance(a, b) < 2 || distance(c, b) < 2) continue
    const ux = b.x - a.x,
      uz = b.z - a.z,
      vx = c.x - b.x,
      vz = c.z - b.z
    const angle = Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz)
    if (Math.abs(angle) < 0.69) continue
    return {
      remaining: total - metres,
      right: angle > 0,
      road: nearest(c.x * 0.75 + b.x * 0.25, c.z * 0.75 + b.z * 0.25, true).name,
    }
  }
}
