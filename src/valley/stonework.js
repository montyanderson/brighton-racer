import * as T from 'three'
import { canvas } from '../art.js'
import { illuminated } from '../illumination.js'
import { mobile, safe } from '../device.js'

// Courses run in metres across all the adjoining walls, even on a slope.
function ashlar() {
  const map = canvas(768, 768, (g, w, h) => {
    let next = 3427
    const random = () => (next = Math.imul(16807, next) >>> 0) / 4294967296
    g.fillStyle = '#b8b3aa'
    g.fillRect(0, 0, w, h)
    for (let r = 0; r < 14; r++) {
      let x = -(r % 2) * 64,
        y = (r * h) / 14,
        height = h / 14
      while (x < w) {
        const width = 64 + Math.floor(random() * 4) * 32
        const lum = 218 + Math.floor(random() * 31)
        g.fillStyle = 'rgb(' + lum + ',' + (lum - 2) + ',' + (lum - 6) + ')'
        g.fillRect(x + 0.8, y + 0.7, width - 1.45, height - 1.5)
        g.fillStyle = '#ffffff42'
        g.fillRect(x + 1, y + 1, width - 2, 1.6)
        g.fillStyle = '#48413012'
        g.fillRect(x, y + height - 1.3, width, 1.25)
        x += width
      }
    }
    // Mineral flecks. Stay in the local sequence so streaming the church
    // can't change the positions of cars or street furniture.
    if (!safe)
      for (let i = 0; i < (mobile ? 2800 : 11500); i++) {
        g.fillStyle = i % 2 ? '#5c4e3d12' : '#ffffff39'
        g.fillRect(random() * w, random() * h, random() * 4, 1 + random() * 1.3)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

function flood(x, y, z) {
  const tower = Math.min(1, Math.max(0, (z + 16) / 2))
  const edge = Math.max(Math.abs(x), Math.abs(z + 7.396))
  const shaft = tower * Math.max(0, 1 - Math.abs(edge - (y > 16 ? 4.14 : 7.86)) * 0.34)
  return (0.017 + 0.085 * shaft) * (1 - 0.71 * Math.min(1, Math.abs(y - (y > 16 ? 19 : 2)) * 0.049))
}
// Each surface type is one indexed draw, including the custom arch
// profiles. A streamed building owns its buffers and its texture.
export function panels(node, finish) {
  const positions = [],
    colors = [],
    coords = [],
    lights = [],
    indices = []
  const c = new T.Color()
  function patch(points, tint, uv, light, glow) {
    const i = positions.length / 3
    c.set(tint)
    for (let j = 0; j < points.length; j++) {
      positions.push(...points[j])
      lights.push(Math.round(255 * (glow ?? flood(...points[j]))))
      const k = light?.[j] ?? 1
      colors.push(c.r * k, c.g * k, c.b * k)
      coords.push(uv[j * 2], uv[j * 2 + 1])
      if (j >= 2) indices.push(i, i + j - 1, i + j)
    }
  }
  function finishMesh() {
    if (!indices.length) return
    const art = !!finish
    const mat = illuminated(
      new T.MeshLambertMaterial({
        map: art ? finish() : ashlar(),
        vertexColors: true,
        side: T.DoubleSide,
      }),
    )
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    geometry.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
    geometry.setAttribute('uplight', new T.Uint8BufferAttribute(lights, 1, true))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
    const mesh = new T.Mesh(geometry, mat)
    mesh.name = art ? 'Leaded lights and joinery' : 'Portland stone and sandstone'
    mat.userData.local = geometry.userData.local = true
    mesh.castShadow = !art
    mesh.receiveShadow = true
    // Store just a byte of local lighting per vertex. Keep the moving
    // headlights, street lights and dusk transition from the city shader.
    const base = mat.onBeforeCompile,
      key = mat.customProgramCacheKey()
    mat.customProgramCacheKey = () => key + '-uplights'
    mat.onBeforeCompile = function (shader, ...rest) {
      base.call(this, shader, ...rest)
      shader.vertexShader =
        'attribute float uplight; varying float localLight;\n' +
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalLight=uplight;')
      shader.fragmentShader =
        'varying float localLight;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=lamps*localLight*vec3(1.,.68,.36)*diffuseColor.rgb;',
        )
    }
    node.add(mesh)
    return mesh
  }
  return { patch, finish: finishMesh }
}

export function surface(node, kit, artwork) {
  const stone = panels(node),
    glass = panels(node, artwork)
  function face(x, z, a = 0) {
    const c = Math.cos(a),
      s = Math.sin(a)
    const at = (u, y, d = 0) => [x + c * u + s * d, y, z - s * u + c * d]
    function slab(tone, u, y, d, w, h, depth, roll = 0, tilt = 0) {
      kit.b(tone, ...at(u, y, d), w, h, depth, a, roll, tilt)
    }
    function mould(geo, tone, u, y, d, w, h, depth, roll = 0, tilt = 0) {
      kit.put(geo, tone, ...at(u, y, d), w, h, depth, a, roll, tilt)
    }
    function wall(tone, left, right, lo, hi, d = 0, shadow) {
      stone.patch(
        [at(left, lo, d), at(right, lo, d), at(right, hi, d), at(left, hi, d)],
        tone,
        [left / 5, lo / 5, right / 5, lo / 5, right / 5, hi / 5, left / 5, hi / 5],
        shadow,
      )
    }
    function diagonal(tone, x1, y1, x2, y2, d, width, depth) {
      slab(
        tone,
        (x1 + x2) / 2,
        (y1 + y2) / 2,
        d,
        Math.hypot(x2 - x1, y2 - y1) + width * 0.12,
        width,
        depth,
        Math.atan2(y2 - y1, x2 - x1),
      )
    }
    return { at, slab, mould, wall, diagonal, stone, glass }
  }
  function shell(tone, x, z, w, d, bottom, top, roof) {
    for (const sign of [-1, 1]) {
      face(x, z + (sign * d) / 2, sign < 0 ? Math.PI : 0).wall(tone, -w / 2, w / 2, bottom, top)
      face(x + (sign * w) / 2, z, (sign * Math.PI) / 2).wall(tone, -d / 2, d / 2, bottom, top)
    }
    if (roof) kit.b(roof, x, top - 0.065, z, w, 0.13, d)
  }
  return {
    face,
    shell,
    stone,
    glass,
    finish() {
      stone.finish()
      return glass.finish()
    },
  }
}

// A pointed section with a vertical tangent at the springing. Build the
// soffit, chamfers and rolled edge from paired profiles along this curve.
export function section(half, spring, rise, t) {
  const u = Math.abs(t)
  return [Math.sign(t) * half * (2 * u - u * u), spring + rise * (1 - u) * (1 - u * 0.41)]
}
export function strips(f, left, right, tone, count = mobile ? 5 : 9) {
  let a = left(-1),
    b = right(-1)
  for (let i = 1; i <= count * 2; i++) {
    const t = i / count - 1
    const c = left(t),
      d = right(t)
    const pts = [a, c, d, b]
    // Map a vertical course onto the reveals without stretching it across
    // a whole spandrel or mirroring the horizontal mortar lines.
    f.stone.patch(
      pts.map((p) => f.at(...p)),
      tone,
      pts.flatMap(([u, y, z]) => [(u + z) * 0.2, y * 0.2]),
    )
    a = c
    b = d
  }
}
export function arch(f, u, y, d, r, h, cap, tone, thickness, depth) {
  const base = y + h
  for (const side of [-1, 1])
    f.slab(tone, u + side * (r + thickness * 0.5), y + h / 2, d, thickness, h + 0.02, depth)
  const arc = (t, k, b) => {
    const [x, Y] = section(r + k, base, cap + k, t)
    return [u + x, Y, b]
  }
  const front = d + depth / 2,
    back = d - depth / 2
  strips(
    f,
    (t) => arc(t, 0, front),
    (t) => arc(t, thickness, front),
    tone,
  )
  strips(
    f,
    (t) => arc(t, 0, back),
    (t) => arc(t, 0, front),
    tone,
  )
  strips(
    f,
    (t) => arc(t, thickness, front),
    (t) => arc(t, thickness, back),
    tone,
  )
}
