import * as T from 'three'
import { combinePanels } from './bodyGeometry.js'
import { surface, moulding } from './bodywork.js'
import { tourers, windPoint } from './cabriolet.js'
import { mobile } from './device.js'

const styles = new Map()
const weatherstrip = new T.MeshPhongMaterial({
  color: 0x161821,
  specular: 0x484b52,
  shininess: 21,
  side: T.DoubleSide,
})
const windowpane = new T.MeshPhongMaterial({
  color: 0x708392,
  specular: 0xf1f3fa,
  shininess: 68,
  transparent: true,
  opacity: 0.37,
  side: T.DoubleSide,
  depthWrite: false,
})
windowpane.forceSinglePass = true
const clamp = (x) => Math.min(1, Math.max(0, x))
const stage = (x, start, end) => {
  const t = clamp((x - start) / (end - start))
  return t * t * (3 - 2 * t)
}
function build(type) {
  const d = tourers[type]
  const hard = type === 'adur'
  const material = new T.MeshStandardMaterial({
    color: d.hood,
    roughness: hard ? 0.205 : 0.736,
    metalness: hard ? 0.47 : 0,
    side: T.DoubleSide,
  })
  const span = (d.back - d.front) / 2
  function make(draw) {
    const kit = { body: new T.Group(), playable: !mobile }
    draw(kit)
    const result = new T.Group()
    for (const [m, g] of combinePanels(kit.body.children, true)) {
      const mesh = new T.Mesh(g, m)
      mesh.castShadow = m !== windowpane
      mesh.receiveShadow = true
      result.add(mesh)
    }
    return result
  }
  // Two independent links are pinned to a curved rear bow. Work in
  // the joint frame so the shell stays rigid at all points in the cycle.
  function section(head) {
    return make((k) => {
      function panel(x, t) {
        const p = (head ? 1 + t : t) * 0.5
        const crown = (hard ? 0.017 : 0.046) * Math.sin(p * Math.PI)
        const width = d.r + Math.sin(Math.PI * p) * 0.019
        return [width * x, crown - d.bow * x * x, -span * t + d.rake * x * x * (head ? t : 0)]
      }
      surface(k, material, 24, 9, (s, t) => panel(2 * s - 1, t))
      for (const side of [-1, 1]) {
        moulding(k, weatherstrip, 0.014, (t) => panel(side, t))
        if (!mobile) moulding(k, material, 0.006, (t) => panel(side * 0.94, t))
      }
      moulding(k, weatherstrip, 0.012, (t) => panel(2 * t - 1, 1))
      if (!hard) moulding(k, material, 0.013, (t) => panel(2 * t - 1, 0.587))
      if (hard && !mobile) {
        // Fine transverse seams on the two carbon roof leaves.
        for (const a of [0.047, 0.949]) moulding(k, weatherstrip, 0.0037, (t) => panel(2 * t - 1, a))
      }
    })
  }
  const rear = make((k) => {
    const point = (x, t) => [
      (d.w + (d.r - d.w) * t) * x,
      (d.top - d.belt) * t - d.bow * x * x * t + 0.026 * Math.sin(t * Math.PI),
      (d.back - d.end) * t + (1 - x * x) * 0.039 * Math.sin((1 - t) * Math.PI),
    ]
    const edge = hard ? 0.828 : 0.702
    for (const [u, v, y, z, m] of [
      [-1, -edge, 0, 1, material],
      [edge, 1, 0, 1, material],
      [-edge, edge, 0, 0.14, material],
      [-edge, edge, 0.842, 1, material],
      [-edge, edge, 0.14, 0.842, windowpane],
    ])
      surface(k, m, 14, 9, (a, b) => point(u + (v - u) * a, y + (z - y) * b))
    for (const s of [-1, 1]) {
      moulding(k, weatherstrip, 0.018, (t) => point(s, t))
      moulding(k, weatherstrip, 0.012, (t) => point(s * edge, 0.14 + 0.702 * t))
    }
    for (const t of [0.14, 0.842]) moulding(k, weatherstrip, 0.011, (u) => point((2 * u - 1) * edge, t))
    moulding(k, material, 0.025, (t) => point(2 * t - 1, 0))
  })
  const windows = make((k) => {
    for (const side of [-1, 1]) {
      surface(k, windowpane, 12, 6, (u, v) => {
        const z0 = d.start + d.rake + (d.front - d.start) * v
        const z1 = d.end + (d.back - d.end) * v
        return [
          side * (d.w + (d.r - d.w) * v),
          d.belt + v * (d.top - d.bow - d.belt) + 0.025 * v * Math.sin(u * Math.PI),
          z0 + u * (z1 - z0),
        ]
      })
    }
  })
  // Interior windscreen surround. The exterior paint and seat meshes
  // are hidden in driver view but this frame and all four moving parts
  // share the exact windscreen coordinates and links in both cameras.
  const surround = make((k) => {
    moulding(k, weatherstrip, 0.021, (t) => windPoint(d, 2 * t - 1, 1), 24)
    for (const side of [-1, 1]) moulding(k, weatherstrip, 0.029, (t) => windPoint(d, side, t), 12)
  })
  return { rear, mid: section(false), head: section(true), windows, surround }
}

export function foldingRoof(body, type, raised = false) {
  if (!styles.has(type)) styles.set(type, build(type))
  const parts = styles.get(type)
  const add = (key) => {
    const node = parts[key].clone()
    node.name = 'Cabriolet ' + key
    body.add(node)
    return node
  }
  const rear = add('rear'),
    mid = add('mid'),
    head = add('head'),
    windows = add('windows')
  const d = tourers[type]
  const rise = d.top - d.belt,
    run = d.back - d.end
  const span = (d.back - d.front) / 2
  const open = Math.atan2(-run, rise) + Math.acos(0.059 / Math.hypot(run, rise))
  let last = -1
  const cycle = type === 'adur' ? 2.91 : type === 'selsey' ? 2.43 : 3.264
  const roof = { raised, progress: raised ? 1 : 0, step, windows, rear, mid, head, inside }
  function inside(parent) {
    parent.add(parts.surround.clone())
    const links = [windows, rear, mid, head].map((source) => {
      const node = source.clone()
      parent.add(node)
      return { node, source }
    })
    return () => {
      for (const { node, source } of links) {
        node.visible = source.visible
        node.position.copy(source.position)
        node.quaternion.copy(source.quaternion)
        node.scale.copy(source.scale)
      }
    }
  }
  function step(dt) {
    const s = (roof.progress = clamp(roof.progress + ((roof.raised ? 1 : -1) * dt) / cycle))
    if (s === last) return
    last = s
    const fold = 1 - s
    windows.visible = fold < 0.21
    windows.scale.y = Math.max(0.001, 1 - stage(fold, 0, 0.21))
    windows.position.y = d.belt * (1 - windows.scale.y)
    // Retract the windows. Raise the header, rotate the rear stay and
    // concertina both panels into the well behind the rear seats.
    const back = stage(fold, 0.24, 0.98)
    const lift = stage(fold, 0.139, 0.844)
    rear.position.set(0, d.belt, d.end)
    const a = (rear.rotation.x = open * back)
    mid.position.set(
      0,
      d.belt + rise * Math.cos(a) - run * Math.sin(a),
      d.end + run * Math.cos(a) + rise * Math.sin(a),
    )
    const b = (mid.rotation.x = 0.182 * Math.sin(lift * Math.PI) + back * 0.093)
    head.position.set(0, mid.position.y + span * Math.sin(b), mid.position.z - span * Math.cos(b))
    head.rotation.x = (Math.PI - 0.073) * lift
  }
  step(0)
  return roof
}
