import * as T from 'three'
import { illuminated } from './illumination.js'
import { streetFinish, flagstones } from './streetFinish.js'
import { fixedWall } from './streets.js'
import { scenery, pole, canvas } from './art.js'
import { seaWalks, medina, promenadePoint } from './groynePlan.js'

// Flint laid in courses. The lower blocks spend part of the day in the
// water. Streaks along the joints mark how far the spray reaches.
function weathered() {
  return illuminated(
    streetFinish(
      'flint',
      1 / 2.357,
      1.018,
      { side: T.DoubleSide, vertexColors: true, roughness: 0.757 },
      (shader) => {
        // The wall turns through the round end. Convert the view vector
        // to the local tangent frame so the flints keep their relief.
        shader.fragmentShader = shader.fragmentShader
          .replace('texture2D(normalMap, vNormalMapUv).rgb', 'texture2D(normalMap,flintUv).rgb')
          .replace('roughnessFactor+(grain.b-.5)*.42', 'roughnessFactor+(.5-grain.b)*.258')
          .replace(
            '#include <map_fragment>',
            String.raw`
            vec2 flintUv=vMapUv;
            #ifdef USE_NORMALMAP_TANGENTSPACE
              mat3 flintFrame=getTangentFrame(-vViewPosition,normalize(vNormal),vMapUv);
              vec3 ray=normalize(vViewPosition)*flintFrame;
              float bump=texture2D(normalMap,vNormalMapUv).b-.531;
              float nearFlint=1.-smoothstep(3.,17.,length(vViewPosition));
              flintUv+=bump*nearFlint*.0127*ray.xy/max(.32,abs(ray.z));
            #endif
            diffuseColor.rgb*=texture2D(map,flintUv).rgb;
          `,
          )
          .replace(
            '#include <roughnessmap_fragment>',
            String.raw`
      #include <roughnessmap_fragment>
      vec2 stainUv=vMapUv*vec2(.227,.461);
      float salt=texture2D(map,stainUv).g;
      float h=litPosition.y+9.16;
      float spray=1.-smoothstep(.36,2.482,h-salt*1.22);
      float kelp=smoothstep(.12,.34,salt)*(1.-smoothstep(.22,1.7,h));
      vec3 moss=mix(vec3(.437,.453,.4),vec3(.368,.556,.146),kelp);
      diffuseColor.rgb*=mix(vec3(1.),moss,spray);
      diffuseColor.rgb*=1.055-.261*wetSky;
      roughnessFactor-=.3*spray+.146*wetSky;
      `,
          )
      },
    ),
  )
}

// Each section of the promenade is shaded as one continuous surface.
// Both faces of the raised edging share a strip of darker paving and
// the same rounded coping, getting thicker towards the exposed end.
function buffer() {
  const pos = [],
    uv = [],
    tone = [],
    index = []
  function face(...points) {
    const i = pos.length / 3
    for (const [x, y, z, du, dv, ao = 1] of points) {
      pos.push(x, y, z)
      uv.push(du, dv)
      tone.push(ao, ao, ao)
    }
    index.push(i, i + 1, i + 2)
    if (points.length === 4) index.push(i, i + 2, i + 3)
  }
  function build(root, material) {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setAttribute('color', new T.Float32BufferAttribute(tone, 3))
    geo.setIndex(index)
    geo.computeVertexNormals()
    geo.computeBoundingSphere()
    const mesh = new T.Mesh(geo, material)
    mesh.receiveShadow = true
    mesh.castShadow = true
    mesh.matrixAutoUpdate = false
    root.add(mesh)
  }
  return { face, build }
}

function paving(g, rows, wall, path, apron) {
  // Face the open end of each strip towards the previous cross section.
  const last = rows.at(-1)[0]
  let before
  let distance = 0
  const point = (u, y, v, tint, du = u / 3.41, dv = v / 3.41) => [u, y, v, du, dv, tint]
  const lock = (a, b, top) =>
    fixedWall(promenadePoint(g, a[0], a[2]), promenadePoint(g, b[0], b[2]), -11.45, top)
  function section([v, l, r, y]) {
    const span = r - l
    const width = Math.min(span * 0.23, apron ? 0.185 : 0.529),
      lip = Math.min(0.49, span * 0.224)
    const end = Math.min(1, Math.max(0, (v - last + 7) / 4))
    const rise = apron ? 0.04 : 0.412 + end * 0.185
    const edge = (x, k) => {
      const level = y + rise
      const p = (inset, h, shade) => point(x + k * inset, h, v, shade, distance, h)
      return [
        p(-0.148, -10.69, 0.52),
        p(-0.081, y - 0.47, 0.81),
        p(-0.011, level - 0.144, 0.77),
        p(0.055, level - 0.032, 0.919),
        p(0.13, level, 1.249),
        p(0.67 * width, level, 1.191),
        p(0.945 * width, level - 0.047, 0.879),
        p(width, level - 0.117, 0.813),
        p(width, y - 0.064, 0.44),
      ]
    }
    return {
      v,
      l,
      r,
      y,
      rise,
      sides: [edge(l, 1), edge(r, -1)],
      top: [
        point(l, y, v, 0.315),
        point(l + width, y, v, 0.456),
        point(l + width + lip, y, v, 0.955),
        point(r - width - lip, y, v, 0.955),
        point(r - width, y, v, 0.456),
        point(r, y, v, 0.326),
      ],
    }
  }
  const connect = (side, geo, a, b) => {
    for (let i = 1; i < a.length; i++) {
      if (side) geo.face(b[i - 1], a[i - 1], a[i], b[i])
      else geo.face(a[i - 1], b[i - 1], b[i], a[i])
    }
  }
  for (const row of rows) {
    if (before) distance += row[0] - before.v
    const now = section(row)
    if (before) {
      connect(false, path, before.top, now.top)
      for (const k of [0, 1]) {
        const prev = before.sides[k],
          next = now.sides[k]
        connect(k, wall, prev, next)
        lock(prev[4], next[4], Math.max(before.y + before.rise, now.y + now.rise))
      }
    } else {
      // Close the sides at the shingle, leave the approach open.
      for (const k of [0, 1]) {
        const t = now.sides[k]
        const mid = point((t[2][0] + t[8][0]) * 0.5, now.y, now.v, 0.879, (t[2][0] + t[8][0]) * 0.5, now.y)
        for (let j = 2; j <= 8; j++) {
          const uv = (p) => point(p[0], p[1], p[2], p[5], p[0], p[1])
          wall.face(uv(t[j - 1]), uv(t[j]), mid)
        }
      }
    }
    before = now
  }
  const [a, b] = before.sides
  const end = (p) => point(p[0], p[1], p[2], p[5], p[0], p[1])
  connect(false, wall, a.slice(0, 6).map(end), b.slice(0, 6).map(end))
  lock(a[4], b[4], before.y + before.rise)
}

// The Hove walk is much narrower. Its metal posts step down with the
// concrete and continue across the exposed end of the pier.
function railingWalk(g, root, path) {
  const { put, b, finish } = scenery(root, true)
  const iron = 0x455350,
    silver = 0x948f7f
  const pt = (u, h, v, t = 1) => [u, h, v, u / 3.41, v / 3.41, t]
  const rail = (a, h, c, end = false) => {
    const [u, y, v] = a,
      [x, Y, z] = c
    const dx = x - u,
      dz = z - v,
      dy = Y - y,
      run = Math.hypot(dx, dz)
    const n = Math.ceil(run / 2.29)
    for (let i = 0; i < n + Number(end); i++) {
      const f = i / n,
        p = u + dx * f,
        q = v + dz * f,
        r = y + dy * f
      put(pole, iron, p, r + h / 2, q, 0.075, h, 0.075)
      put(pole, iron, p, r + 0.064, q, 0.126, 0.128, 0.126)
      for (const k of [0.475, 1]) put(pole, silver, p, r + h * k, q, 0.095, 0.098, 0.095)
    }
    const len = Math.hypot(run, dy)
    for (const k of [0.475, 1]) {
      const d = k === 1 ? 0.057 : 0.032
      put(
        pole,
        k === 1 ? silver : iron,
        (u + x) / 2,
        (y + Y) / 2 + h * k,
        (v + z) / 2,
        d,
        len + 0.05,
        d,
        -Math.atan2(dz, dx),
        Math.atan2(dy, run) - Math.PI / 2,
      )
    }
    fixedWall(promenadePoint(g, u, v), promenadePoint(g, x, z), -11.84, Math.max(y, Y) + h)
  }
  const rows = g.sections
  let before
  for (const [v, l, r, y] of rows) {
    const face = (x, k) => [
      [x - k * 0.267, -11.28, v, v / 3.41, -11.28 / 3.41, 0.256],
      [x - k * 0.086, y - 0.355, v, v / 3.41, (y - 0.355) / 3.41, 0.552],
      [x, y - 0.069, v, v / 3.41, (y - 0.069) / 3.41, 0.82],
      pt(x + k * 0.052, y, v, 0.78),
      pt(x + k * 0.247, y, v, 1.11),
    ]
    const edge = [face(l, 1), face(r, -1)]
    if (before) {
      for (const i of [0, 1]) {
        const a = before[i],
          c = edge[i]
        for (let j = 1; j < a.length; j++) {
          if (i === 0) path.face(a[j - 1], c[j - 1], c[j], a[j])
          else path.face(c[j - 1], a[j - 1], a[j], c[j])
        }
        rail(a[4], 1.047, c[4])
      }
      path.face(before[0][4], edge[0][4], edge[1][4], before[1][4])
    }
    before = edge
  }
  const [left, right] = before
  rail(left[4], 1.047, right[4], true)
  path.face(left[0], right[0], right[3], left[3])
  const y = rows[0][3]
  // Circular lifering cabinet with white release handle and a prohibition sign.
  put(pole, iron, -1.165, y + 1.18, 0.279, 0.067, 2.36, 0.067)
  put(pole, 0x9d261b, -1.165, y + 1.178, 0.21, 0.758, 0.169, 0.758, 0, 0, Math.PI / 2)
  put(pole, 0xed3f1c, -1.165, y + 1.179, 0.105, 0.73, 0.077, 0.73, 0, 0, Math.PI / 2)
  b(0xdbd3b6, -1.165, y + 0.945, 0.045, 0.139, 0.048, 0.046)
  const warning = canvas(256, 172, (c, w, h) => {
    c.fillStyle = '#eee9df'
    c.fillRect(0, 0, w, h)
    c.fillStyle = '#143649'
    c.fillRect(0, h - 42, w, 42)
    c.font = '900 26px Arial'
    c.fillText('NO DIVING', 89, 52)
    c.font = 'bold 19px Arial'
    c.fillText('Shallow water', 88, 83)
    c.fillText('Hidden rocks', 88, 107)
    c.fillStyle = '#f3e9cd'
    c.fillText('BRIGHTON & HOVE', 29, 158)
    c.strokeStyle = '#c12921'
    c.lineWidth = 7
    c.beginPath()
    c.arc(44, 64, 34, 0, 2 * Math.PI)
    c.moveTo(19, 39)
    c.lineTo(69, 89)
    c.stroke()
  })
  const sign = new T.Mesh(
    new T.PlaneGeometry(0.58, 0.39).rotateY(Math.PI),
    new T.MeshLambertMaterial({ map: warning }),
  )
  sign.position.set(-1.165, y + 2.074, 0.211)
  root.add(sign)
  b(0xaaa89d, -1.165, y + 2.074, 0.242, 0.592, 0.4, 0.047)
  finish()
}

export function stonePromenades(scene) {
  const cap = weathered(),
    flags = illuminated(flagstones())
  flags.vertexColors = true
  flags.color.set(0xe9dfcc)
  const mirrors = []
  for (const g of seaWalks) {
    const root = new T.Group()
    root.name = g.name
    root.position.set(g.x, 0, g.z)
    root.rotation.y = -g.angle
    root.updateMatrix()
    root.matrixAutoUpdate = false
    const wall = buffer(),
      path = buffer()
    if (g === medina) railingWalk(g, root, path)
    else {
      paving(g, g.sections, wall, path, false)
      paving(g, g.apron, wall, path, true)
      wall.build(root, cap)
    }
    path.build(root, flags)
    scene.add(root)
    root.updateMatrixWorld(true)
    mirrors.push(root)
  }
  return mirrors
}
