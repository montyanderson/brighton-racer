import * as T from 'three'

// A figure is a single indexed mesh. Each vertex has two optional joint
// influences and a fabric swatch. The same cut fits many walkers.
export const bone = { pelvis: 0, shirt: 1, head: 2 }
export const sides = [-1, 1]
export const bind = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0.671, 0],
]
export const limbs = sides.map((s, k) => {
  const hip = 3 + 5 * k
  bind.push(
    [s * 0.102, 0, 0],
    [s * 0.102, -0.435, 0],
    [s * 0.102, -0.867, 0],
    [s * 0.227, 0.439, 0],
    [s * 0.227, 0.152, 0],
  )
  return { s, hip, knee: hip + 1, foot: hip + 2, shoulder: hip + 3, elbow: hip + 4 }
})

export const paint = {
  ivory: 0,
  skin: 1,
  hair: 2,
  top: 3,
  pants: 4,
  accent: 5,
  shoe: 6,
  sole: 7,
  lip: 8,
  brow: 9,
  eye: 10,
  lining: 11,
  metal: 12,
  shadow: 13,
  stitch: 14,
  bag: 15,
  cap: 16,
  spec: 17,
  flush: 18,
  white: 19,
  denim: 20,
  leaf: 21,
  print: 22,
  hood: 23,
}
export const tau = 2 * Math.PI
export const clip = (x) => Math.min(1, Math.max(0, x))
const byte = (x) => Math.round(255 * clip(x))
const V = T.Vector3
const forward = new V(0, 0, -1)

export function pattern(lod) {
  const near = lod === 0,
    mid = lod <= 1
  const vertices = [],
    indices = [],
    colours = [],
    cuts = []
  const detail = (high, normal = high * 0.567, low = normal * 0.607) =>
    Math.max(3, Math.round(near ? high : mid ? normal : low))
  let joint = 0,
    mix = null,
    lid = 0
  function eyelid(state) {
    lid = state ? 32 : 0
  }
  function at(index, blend = null) {
    joint = index
    mix = blend
  }
  function vertex(x, y, z, tint, shade = 1) {
    const center = bind[joint]
    const i = vertices.length / 3
    vertices.push(x + center[0], y + center[1], z + center[2])
    let influence = mix ? clip(mix[1](y, x, z)) : 0
    const hi = influence === 1
    const other = !influence ? joint : typeof mix[0] === 'function' ? mix[0](y) : mix[0]
    const a = hi ? other : joint,
      b = other
    cuts.push(a, b, hi ? 0 : byte(influence), tint + lid)
    // Extra headroom for highlights along seams, cheekbones and folds.
    if (Array.isArray(shade)) colours.push(byte(shade[0] * 0.5), byte(shade[1] * 0.5), byte(shade[2] * 0.5))
    else {
      const q = byte(shade * 0.5)
      colours.push(q, q, q)
    }
    return i
  }
  function join(start, n, reverse = false) {
    for (let j = 0; j < n; j++) {
      const a = start + j,
        b = start + ((j + 1) % n)
      if (reverse) indices.push(a, b, a + n, b, b + n, a + n)
      else indices.push(a, a + n, b, b, a + n, b + n)
    }
  }
  // Horizontal sections [height, half-width, half-depth, centre z, centre x, shade].
  // The front is negative Z, as it is on the walking and driving rigs.
  function form(tint, rows, n = detail(16, 10, 6), sculpt) {
    let m = 0
    for (const [y, w, d, z = 0, x = 0, shade = 1] of rows) {
      const start = vertices.length / 3
      for (let i = 0; i < n; i++) {
        const t = (tau * i) / n,
          s = Math.sin(t),
          c = Math.cos(t)
        const v = { x: x + w * s, y, z: z - d * c, tint, shade }
        sculpt?.(v, s, c, m, t)
        vertex(v.x, v.y, v.z, v.tint, v.shade)
      }
      if (m++) join(start - n, n)
    }
  }
  // Ellipsoids, with a slight crease under the lower edge.
  function oval(
    tint,
    x,
    y,
    z,
    w,
    h,
    d,
    shade = 1,
    n = detail(10, 7, 4),
    layers = Math.ceil(n * 0.49),
    turn = 0,
    roll = 0,
  ) {
    const a = Math.sin(turn),
      c = Math.cos(turn),
      b = Math.sin(roll),
      e = Math.cos(roll)
    for (let j = 0; j <= layers; j++) {
      const u = Math.PI * (j / layers - 0.5),
        q = Math.sin(u),
        r = Math.cos(u)
      const start = vertices.length / 3
      for (let i = 0; i < n; i++) {
        const t = (tau * i) / n
        const l = w * r * Math.sin(t),
          dy = h * q,
          dz = -d * r * Math.cos(t)
        const dx = l * e - b * dy
        vertex(
          x + c * dx + a * dz,
          y + e * dy + b * l,
          z + c * dz - a * dx,
          tint,
          shade * (1 - 0.31 * Math.max(0, -q)),
        )
      }
      if (j) join(start - n, n)
    }
  }
  // Sweep a cord, seam or tapered lock of hair along a spatial polyline.
  function cord(tint, path, radius, shade = 1, n = detail(6, 4, 3)) {
    const last = path.length - 1,
      dir = new V(),
      across = new V(),
      front = new V(),
      base = new V()
    const v = new V(),
      u = new V(),
      prev = new V()
    for (let i = 0; i <= last; i++) {
      const p = path[i]
      v.fromArray(path[Math.min(last, i + 1)])
      u.fromArray(path[Math.max(0, i - 1)])
      dir.subVectors(v, u).normalize()
      across.crossVectors(forward, dir)
      if (across.lengthSq() < 0.0001) across.set(1, 0, 0)
      else across.normalize()
      if (i && prev.dot(across) < 0) across.negate()
      prev.copy(across)
      front.crossVectors(dir, across).normalize()
      base.fromArray(p)
      const start = vertices.length / 3
      const r = radius * (p[3] ?? 1)
      for (let j = 0; j < n; j++) {
        const t = (tau * j) / n
        v.copy(base)
          .addScaledVector(across, Math.sin(t) * r)
          .addScaledVector(front, Math.cos(t) * r)
        vertex(v.x, v.y, v.z, tint, shade * (p[4] ?? 1))
      }
      if (i) join(start - n, n)
    }
  }
  // Panels have a front and back. Use opposite winding with separate
  // vertices so the averaged normal of a thin pocket doesn't cancel out.
  function panel(tint, rows, shade = 1) {
    for (let i = 0; i < 2; i++) {
      let a = vertices.length / 3
      for (const pair of rows) for (const [x, y, z, f = 1] of pair) vertex(x, y, z, tint, shade * f)
      for (let j = 1; j < rows.length; j++, a += 2) {
        if (i) indices.push(a, a + 1, a + 2, a + 2, a + 1, a + 3)
        else indices.push(a, a + 2, a + 1, a + 2, a + 3, a + 1)
      }
    }
  }
  function patch(tint, x, y, z, w, h, shade = 1, angle = 0, slope = 0) {
    const dx = (Math.cos(angle) * w) / 2,
      dz = (-Math.sin(angle) * w) / 2
    panel(
      tint,
      [-1, 1].map((s) => [
        [x - dx, y + (s * h) / 2, z - dz + s * slope],
        [x + dx, y + (s * h) / 2, z + dz + s * slope],
      ]),
      shade,
    )
  }
  function finish() {
    const geometry = new T.InstancedBufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new T.Uint8BufferAttribute(colours, 3, true))
    geometry.setAttribute('cut', new T.Uint8BufferAttribute(cuts, 4))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    // Local coordinates stay within 1.31 m of the pivot. Keep full
    // precision for world translations, but store the cut itself in
    // half floats and normals as signed bytes after smoothing.
    const p = geometry.attributes.position.array,
      n = geometry.attributes.normal.array
    const positions = new T.Float16BufferAttribute(p.length, 3)
    const normals = new T.Int8BufferAttribute(n.length, 3, true)
    for (let i = 0; i < p.length; i++) {
      positions.array[i] = T.DataUtils.toHalfFloat(p[i])
      normals.array[i] = Math.round(n[i] * 127)
    }
    geometry.setAttribute('position', positions)
    geometry.setAttribute('normal', normals)
    geometry.computeBoundingBox()
    geometry.computeBoundingSphere()
    geometry.instanceCount = 0
    return geometry
  }
  return { at, eyelid, form, oval, cord, panel, patch, finish, near, mid, detail }
}
