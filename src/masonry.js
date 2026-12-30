import * as T from 'three'
import { surface } from './architecture.js'
import { illuminated } from './illumination.js'
import { canvas, cube, pole } from './art.js'
import { mobile, safe } from './device.js'
import { sides, cream } from './siteKit.js'

const bonded = new Map()
// Reuse the street texture maps. Scale the UVs on each face of the
// instanced box so the bond stays the same size on a pier and a whole wing.
export function bond(colour, type = 'brick') {
  const key = type + colour
  if (!bonded.has(key)) {
    const m = new T.MeshLambertMaterial({
      map: surface(type).map,
      color: new T.Color(colour).multiplyScalar(type === 'roof' ? 5.6 : type === 'brick' ? 1.96 : 1.34),
    })
    m.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
     #include <uv_vertex>
     #ifdef USE_INSTANCING
      vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
      vMapUv=uv*vec2(abs(normal.x)>.5?span.z:span.x,abs(normal.y)>.5?span.z:span.y)/3.8;
     #endif`,
      )
    }
    bonded.set(key, illuminated(m))
  }
  return bonded.get(key)
}
// Define a local frame by its origin and the outward-facing normal. This
// lets a series of bays share the same kit, instancing and terrain datum.
export function frame(f, X, Z, a = 0, dy = 0) {
  const c = Math.cos(a),
    s = Math.sin(a)
  function put(geo, col, x, y, z, w, h, d, ry = 0, rz = 0, rx = 0, shadow = true) {
    f.put(geo, col, X + x * c + z * s, y + dy, Z + z * c - x * s, w, h, d, a + ry, rz, rx, shadow)
  }
  return { put, b: (...args) => put(cube, ...args) }
}

const tympanum = new T.BufferGeometry()
tympanum.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, 1, 0], 3))
tympanum.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2))
tympanum.computeVertexNormals()
const plane = new T.PlaneGeometry()
export function pediment(f, x, y, z, w, h, col, trim = cream) {
  f.put(tympanum, col, x, y, z, w, h, 1)
  const r = Math.atan2(2 * h, w)
  for (const s of sides)
    f.b(
      trim,
      x + s * w * 0.25,
      y + h * 0.5 + 0.046,
      z + 0.042,
      Math.hypot(w / 2, h) + 0.17,
      0.19,
      0.33,
      0,
      -s * r,
    )
}
export function gable(f, x, y, z, w, d, h, col, top, trim = cream) {
  const r = Math.atan2(2 * h, w)
  for (const s of sides) {
    const front = frame(f, x, z + (s * d) / 2, s > 0 ? 0 : Math.PI)
    pediment(front, 0, y, 0, w, h, col, trim)
    f.b(top, x + s * w * 0.252, y + h * 0.5, z, Math.hypot(w / 2, h) + 0.364, 0.193, d + 0.26, 0, -s * r)
    f.b(0x624f40, x + s * w * 0.5, y - 0.024, z, 0.29, 0.26, d + 0.4)
  }
  f.b(trim, x, y + h + 0.075, z, 0.215, 0.192, d + 0.422)
}
const lights = new Map()
function glazing(count) {
  if (lights.has(count)) return lights.get(count)
  const map = canvas(672, 512, (g, W, H) => {
    g.fillStyle = '#a6967d'
    g.fillRect(0, 0, W, H)
    const width = W / count
    for (let j = 0; j < count; j++) {
      for (const top of [true, false]) {
        const x = j * width + 9,
          y = top ? 8 : 179,
          w = width - 18,
          h = top ? 149 : 325
        const gradient = g.createLinearGradient(0, y, 0, y + h)
        gradient.addColorStop(0, '#1b1d1e')
        gradient.addColorStop(0.15, top ? '#606d72' : '#324755')
        gradient.addColorStop(0.54, top ? '#445560' : '#536775')
        gradient.addColorStop(1, '#222a2a')
        g.fillStyle = gradient
        g.fillRect(x, y, w, h)
        g.fillStyle = j === 1 ? '#cec7a438' : '#a7abab28'
        g.beginPath()
        g.moveTo(x, y + 11)
        g.lineTo(x + w * 0.46, y + 8)
        g.lineTo(x + w * 0.18, y + h * 0.75)
        g.lineTo(x + w * 0.14, y + h)
        g.lineTo(x, y + h)
        g.fill()
        g.fillStyle = '#191d24aa'
        for (let k = 1; k < 4; k++) g.fillRect(x + (k * w) / 4, y, 2.8, h)
        for (let k = 44; k < h; k += 44) g.fillRect(x, y + k, w, 2.5)
        g.strokeStyle = '#625c55'
        g.lineWidth = 3
        g.strokeRect(x, y, w, h)
        g.strokeStyle = '#f3e7cb'
        g.lineWidth = 5
        g.strokeRect(x - 5, y - 5, w + 10, h + 10)
      }
    }
  })
  const m = new T.MeshStandardMaterial({ map, metalness: 0.16, roughness: 0.31 })
  lights.set(count, m)
  return m
}
export function mullions(f, x, y, z, w, h, count = 4, trim = cream, depth = false) {
  f.b(0x786b59, x, y, z + 0.012, w + 0.284, h + 0.251, 0.11, 0, 0, 0, false)
  f.put(plane, glazing(count), x, y, z + 0.082, w, h, 1, 0, 0, 0, false)
  f.b(trim, x, y - h / 2 - 0.053, z + 0.103, w + 0.439, 0.156, 0.281)
  if (depth && !safe) {
    f.b(trim, x, y + h / 2 + 0.044, z + 0.059, w + 0.326, 0.133, 0.184)
    for (let i = 0; i <= count; i++)
      f.b(
        trim,
        x + (i / count - 0.5) * w,
        y,
        z + 0.101,
        i === 0 || i === count ? 0.124 : 0.077,
        h + 0.108,
        0.119,
      )
    f.b(trim, x, y + h * 0.167, z + 0.127, w, 0.082, 0.096)
  }
}
export function chimney(f, x, y, z, w = 1.25, h = 2.34) {
  const brick = bond(0x984e3a)
  f.b(brick, x, y + h * 0.5 - 0.87, z, w, h + 1.74, 0.954)
  f.b(0x6d392c, x, y + h - 0.279, z, w + 0.064, 0.186, 1.04)
  f.b(0xbf7049, x, y + h - 0.106, z, w + 0.241, 0.22, 1.16)
  if (!safe)
    for (let i = 0; i < (mobile ? 2 : 3); i++)
      f.put(
        pole,
        0x935039,
        x + w * ((i + 0.5) / (mobile ? 2 : 3) - 0.5),
        y + h + 0.235,
        z,
        0.268,
        0.526,
        0.275,
      )
}
