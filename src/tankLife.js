import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { orb, tau } from './art.js'
import { safe, mobile } from './device.js'

// Local +X is the nose, Y the back and Z the port/starboard axis. Each
// species has a single shared mesh. Only the fin and tail vertices flex.
function model(kind) {
  const pieces = []
  const small = ['clownfish', 'tang', 'butterflyfish'].includes(kind)
  const shape = small ? new T.SphereGeometry(0.5, mobile ? 6 : 8, mobile ? 4 : 5) : orb
  const sides = [-1, 1],
    shark = kind === 'shark',
    clown = kind === 'clownfish'
  const ivory = 0xfff1ce,
    black = 0x122438,
    gold = 0xffb932,
    orange = 0xff7016
  function add(g, color) {
    const a = g.attributes.position
    const values = new Float32Array(a.count * 3)
    const c = new T.Color(color)
    for (let i = 0; i < a.count; i++) c.toArray(values, 3 * i)
    if (g.index) g = g.toNonIndexed()
    if (values.length !== g.attributes.position.count * 3) {
      const flat = new Float32Array(g.attributes.position.count * 3)
      for (let i = 0; i < flat.length; i += 3) c.toArray(flat, i)
      g.setAttribute('color', new T.BufferAttribute(flat, 3))
    } else g.setAttribute('color', new T.BufferAttribute(values, 3))
    g.deleteAttribute('uv')
    if (!g.attributes.normal) g.computeVertexNormals()
    pieces.push(g)
  }
  function oval(c, x, y, z, l, h, d, p = 0, r = 0) {
    add(shape.clone().scale(l, h, d).rotateX(p).rotateZ(r).translate(x, y, z), c)
  }
  function fin(c, ...points) {
    const tri = []
    for (let i = 2; i < points.length; i++) tri.push(...points[0], ...points[i - 1], ...points[i])
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(tri, 3))
    add(g, c)
  }
  function eye(s, x, y, z, d) {
    oval(0xc8be83, x, y, s * z, d * 1.49, d * 1.4, d * 0.67)
    oval(black, x + 0.002, y + 0.002, s * (z + d * 0.21), d, d, d * 0.58)
    if (!mobile)
      oval(0xffffff, x + d * 0.124, y + d * 0.16, s * (z + d * 0.505), d * 0.188, d * 0.205, d * 0.122)
  }
  if (kind === 'turtle') {
    const olive = 0x88a256
    oval(0xe5d086, 0, -0.044, 0, 0.821, 0.248, 0.62)
    oval(0x596d38, -0.011, 0.052, 0, 0.811, 0.335, 0.639)
    for (let j = -2; j <= 2; j++) {
      const a = j * 0.139,
        H = 0.223 - 0.763 * a * a
      oval(0x889c51, a, H, 0, 0.126, 0.052, 0.177)
      for (const s of sides) {
        oval(0x7f904b, a, H - 0.043, s * 0.158, 0.138, 0.037, 0.15, -s * 0.618)
        if (!mobile) oval(0x938451, a * 0.88, H - 0.119, s * 0.257, 0.11, 0.024, 0.099, -s * 1.119)
      }
    }
    oval(0x9bba63, 0.362, -0.026, 0, 0.317, 0.15, 0.176)
    oval(0xc9cb80, 0.507, 0.005, 0, 0.206, 0.174, 0.174)
    oval(0xf3dd9c, 0.524, -0.051, 0, 0.154, 0.091, 0.166)
    for (const s of sides) {
      eye(s, 0.548, 0.023, 0.068, 0.044)
      for (let j = 0; j < 9; j++) {
        const d = 0.221 + j * 0.051
        oval(
          j % 2 ? 0xc8ca78 : olive,
          0.328 - j * 0.034,
          -0.023 - j * 0.015,
          s * d,
          0.231 - j * 0.018,
          0.062,
          0.161,
          s * 0.112,
          -0.016,
        )
      }
      oval(olive, -0.322, -0.096, s * 0.237, 0.262, 0.072, 0.161)
      oval(0xd2d589, -0.405, -0.097, s * 0.238, 0.177, 0.071, 0.121)
    }
  } else if (kind === 'ray') {
    oval(0x788a99, 0.076, 0, 0, 0.626, 0.14, 0.437)
    for (const s of sides) {
      for (let k = 0; k < 11; k++) {
        const a = k / 11,
          b = (k + 1) / 11
        const p = (t, f) => [
          0.074 - 0.139 * t + f * (1 - t) * 0.357,
          0.055 * Math.sin(t * Math.PI),
          s * t * 0.588,
        ]
        fin(k % 2 ? 0x7793a5 : 0x738698, p(a, -1), p(a, 1), p(b, 1), p(b, -1))
      }
      oval(0x7691ac, 0.22, 0.062, s * 0.086, 0.097, 0.096, 0.098)
      oval(black, 0.25, 0.097, s * 0.099, 0.043, 0.022, 0.042)
    }
    oval(0x5c6a76, -0.54, 0.001, 0, 0.783, 0.033, 0.021, 0, 0.071)
  } else if (kind === 'jellyfish') {
    oval(0xe9c6ff, 0, 0.082, 0, 0.521, 0.379, 0.523)
    oval(0xc475f3, 0, -0.018, 0, 0.56, 0.153, 0.563)
    for (let k = 0; k < 7; k++) {
      const a = (tau * k) / 7
      const points = Array.from(
        { length: 6 },
        (_, i) =>
          new T.Vector3(
            0.174 * Math.cos(a) + 0.048 * Math.cos(i * 1.132 + a),
            -0.072 - i * 0.116,
            0.179 * Math.sin(a),
          ),
      )
      add(
        new T.TubeGeometry(new T.CatmullRomCurve3(points), mobile ? 5 : 8, 0.018, mobile ? 4 : 6),
        k % 2 ? 0xe7c3ff : 0xcfa2ed,
      )
    }
  } else {
    const color = shark ? 0x78939e : clown ? orange : kind === 'tang' ? 0x2b72ea : 0xfec433
    const stripe = kind === 'tang' ? black : clown ? ivory : 0xec8122
    const h = shark ? 0.103 : clown ? 0.207 : 0.252,
      w = shark ? 0.091 : 0.117
    const n = small ? (mobile ? 7 : 11) : mobile ? 12 : 22
    const stations = [
      [-0.387, 0.121],
      [-0.304, 0.271],
      [-0.268, 0.395],
      [-0.221, 0.587],
      [-0.162, 0.737],
      [-0.131, 0.847],
      [-0.02, 0.984],
      [0.051, 1],
      [0.104, 1],
      [0.174, 0.963],
      [0.234, 0.823],
      [0.321, 0.617],
      [0.411, 0.222],
      [0.431, 0.021],
    ]
    const pos = (i, j) => {
      const [x, r] = stations[i]
      const a = (tau * j) / n
      return [x, h * r * Math.sin(a), w * r * Math.cos(a)]
    }
    for (let i = 1; i < stations.length; i++) {
      for (let j = 0; j < n; j++) {
        const y = Math.sin((tau * (j + 0.5)) / n)
        let tone = shark && y < -0.26 ? ivory : color
        if (clown || kind === 'tang') {
          if ([2, 6, 10].includes(i)) tone = stripe
          else if ([3, 7, 11].includes(i) && clown) tone = 0x352a23
        }
        fin(tone, pos(i - 1, j), pos(i - 1, j + 1), pos(i, j + 1), pos(i, j))
      }
    }
    const tail = kind === 'tang' ? gold : color
    fin(
      tail,
      [-0.286, 0.019, 0],
      [-0.541, h * (shark ? 1.95 : 0.89), 0],
      [-0.491, 0.013, 0],
      [-0.418, -0.042, 0],
    )
    fin(tail, [-0.278, -0.019, 0], [-0.429, 0.027, 0], [-0.496, -h * (shark ? 1.093 : 0.761), 0])
    fin(color, [-0.158, h * 0.63, 0], [-0.119, h * (shark ? 2.421 : 1.228), 0], [0.038, h * 0.879, 0])
    for (const s of sides) {
      eye(s, 0.285, h * 0.203, w * 0.687, shark ? 0.017 : 0.047)
      fin(
        color,
        [0.119, -0.014, w * 0.627 * s],
        [-0.033, -0.024, w * 0.71 * s],
        [-0.133, -0.072, w * (shark ? 3.97 : 1.839) * s],
      )
      if (shark) {
        for (let i = 0; i < 4; i++)
          oval(0x384e5a, 0.101 + i * 0.014, 0.007, s * (0.091 - i * 0.00139), 0.006, 0.064, 0.008, 0, -0.173)
        oval(0x40313c, 0.332, -0.047, s * 0.026, 0.103, 0.011, 0.028, 0, 0.217)
      }
    }
  }
  if (small) shape.dispose()
  const merged = mergeGeometries(pieces)
  for (const g of pieces) g.dispose()
  return merged
}

const kinds = ['clownfish', 'tang', 'butterflyfish', 'jellyfish']
export function tankLife(room, pitch, n, clock) {
  const work = new T.Object3D(),
    batches = new Map()
  function spawn(kind, length, path, centre = null) {
    if (!batches.has(kind)) batches.set(kind, { group: [] })
    const row = { length, path, centre, position: new T.Vector3() }
    batches.get(kind).group.push(row)
    return row
  }
  const features = []
  for (let j = 0; j < n; j++)
    for (const s of [-1, 1]) {
      const species = kinds[(j + (s < 0 ? 0 : 1)) % 4]
      const jellies = species === 'jellyfish'
      const count = jellies ? (mobile ? 3 : 7) : safe ? 5 : mobile ? 8 : 14
      const z = -(j + 0.5) * pitch
      for (let k = 0; k < count; k++) {
        const t = j * 0.441 + k * 2.399 + s * 1.17,
          r = 1.32 - (k % 4) * 0.111
        spawn(
          species,
          jellies ? 0.68 + k * 0.036 : 0.26 + (k % 3) * 0.062,
          (g, now) => {
            const iPhase = k * 1.326
            const u = t + now * (jellies ? 0.234 : 0.485 + 0.037 * (k % 3))
            const x = (7.36 + 0.562 * Math.sin(u)) * s
            g.position.set(x, 1.719 + 0.489 * Math.sin(t * 7.43 + now * 0.577 + iPhase), z + r * Math.cos(u))
            g.rotation.set(
              0,
              jellies ? u : Math.atan2(r * Math.sin(u), s * 0.562 * Math.cos(u)),
              jellies ? 0 : 0.144 * Math.cos(3 * u),
              'YXZ',
            )
          },
          z,
        )
      }
    }
  const end = -pitch * n
  function circuit(kind, length, offset, speed, y, a, b, height, centre, title) {
    const row = spawn(kind, length, (g, t) => {
      const u = t * speed + offset
      const x = a * Math.sin(u),
        z = b * Math.cos(u)
      g.position.set(x, y + Math.sin(u * 2) * height, end + centre + z)
      g.rotation.set(
        0.058 * Math.cos(u),
        Math.atan2(b * Math.sin(u), a * Math.cos(u)),
        0.103 * Math.cos(u * 2),
        'YXZ',
      )
    })
    features.push({ title, row })
  }
  circuit('shark', 2.921, 0.724, 0.235, 4.689, 5.334, 5.174, 0.398, -10.184, 'Shark')
  circuit('turtle', 1.466, 4.196, 0.166, 4.371, 3.821, 4.426, 0.451, -6.225, 'Green turtle')
  circuit('ray', 1.949, 5.54, 0.262, 4.869, 3.884, 4.53, 0.541, -15.41, 'Ray')
  // The side circuits stay fully outside the clear acrylic tunnel.
  for (const s of [-1, 1]) {
    spawn(s === 1 ? 'shark' : 'turtle', s === 1 ? 2.606 : 1.67, (g, t) => {
      const a = 0.21 * t + s * 1.013
      g.position.set(
        s * (4.75 + 1.315 * Math.cos(a)),
        2.137 + 0.794 * Math.sin(a * 2),
        end - 10.015 + 6.776 * Math.sin(a),
      )
      g.rotation.set(
        0.063,
        Math.atan2(-6.776 * Math.cos(a), -s * 1.315 * Math.sin(a)),
        0.108 * Math.cos(a * 2),
        'YXZ',
      )
    })
    for (let i = 0; i < (safe ? 15 : mobile ? 26 : 64); i++) {
      const k = i * 2.417
      spawn(kinds[i % 3], 0.238 + (0.5 + 0.5 * Math.sin(k * 4.713)) * 0.245, (g, t) => {
        const a = t * (0.187 + 0.032 * (i % 4)) + k
        g.position.set(
          s * (4.51 + 1.46 * Math.cos(a)),
          2.976 + 1.734 * Math.sin(k) + 0.395 * Math.cos(a * 3),
          end - 9.988 + 7.751 * Math.sin(a),
        )
        g.rotation.set(
          0.008,
          Math.atan2(-7.751 * Math.cos(a), -s * 1.46 * Math.sin(a)),
          0.059 * Math.cos(a * 2),
          'YXZ',
        )
      })
    }
  }
  for (const [kind, batch] of batches) {
    const def =
      kind === 'jellyfish' ? 'bell' : kind === 'turtle' ? 'flippers' : kind === 'ray' ? 'wings' : 'fin'
    const m = new T.MeshPhongMaterial({
      vertexColors: true,
      side: T.DoubleSide,
      shininess: 29,
      emissive: kind === 'jellyfish' ? 0x572578 : 0x0c121d,
    })
    m.customProgramCacheKey = () => 'reef.' + def
    m.onBeforeCompile = (shader) => {
      shader.uniforms.tick = clock
      shader.vertexShader =
        'uniform float tick;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
      #include <begin_vertex>
      float phase = instanceMatrix[3].z*0.34+instanceMatrix[3].x*0.217;
      float wing = max(0.,abs(position.z)-0.14);
      ` +
            {
              bell: 'transformed.x += 0.048 * sin(tick*3.1+phase+position.y*9.)*smoothstep(.0,.4,-position.y); transformed.y*=1.+.14*sin(phase+tick*3.);',
              wings: 'transformed.y+=wing*sin(tick*2.54+phase-wing*1.9)*.76;',
              flippers: 'transformed.y+=wing*sin(tick*2.147+phase)*.862;',
              fin: 'float w=max(.0,-position.x+.049);transformed.z+=w*w*.74*sin(phase+tick*5.71-w*4.1);',
            }[def],
        )
    }
    const g = new T.InstancedMesh(model(kind), m, batch.group.length)
    g.frustumCulled = false
    g.instanceMatrix.setUsage(T.DynamicDrawUsage)
    room.add(g)
    batch.mesh = g
  }
  return {
    features,
    step(t, z) {
      // The tall end wall hides the ocean tank. In the arcade, draw just the
      // exhibits the visitor can see through the deep window reveals.
      const reach = safe ? 13.2 : mobile ? 16 : 22
      for (const { mesh, group } of batches.values()) {
        let count = 0
        for (let i = 0; i < group.length; i++) {
          const e = group[i]
          const distance = e.centre == null ? Math.max(0, z - end) : Math.abs(z - e.centre)
          if (distance >= reach + 3) continue
          e.path(work, t)
          e.position.copy(work.position)
          work.scale.setScalar(e.length * Math.min(1, (reach + 3 - distance) / 3))
          work.updateMatrix()
          mesh.setMatrixAt(count++, work.matrix)
        }
        mesh.visible = count > 0
        mesh.count = count
        mesh.instanceMatrix.needsUpdate = true
      }
    },
    dispose() {
      for (const { mesh } of batches.values()) {
        mesh.dispose()
        mesh.geometry.dispose()
        mesh.material.dispose()
        mesh.removeFromParent()
      }
    },
  }
}
