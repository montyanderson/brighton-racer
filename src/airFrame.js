import * as T from 'three'
import { cube, pole, orb, blob } from './art.js'

const cases = new Map(),
  fittings = new WeakMap()
const steel = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.46, roughness: 0.58 })
const temp = new T.Vector3(),
  pivot = new T.Vector3()
// The undertray is visible from the chase camera for the first time
// during a rotation. Build one indexed mesh per size, shared by peers.
function undertray(shape) {
  const w = shape.w,
    l = shape.l
  const key = w + ':' + l
  if (cases.has(key)) return cases.get(key)
  const positions = [],
    normals = [],
    colors = [],
    indices = []
  const node = new T.Object3D(),
    shade = new T.Color(),
    normal = new T.Matrix3()
  const part = (geo, c, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => {
    node.position.set(x, y, z)
    node.rotation.set(rx, ry, rz)
    node.scale.set(sx, sy, sz)
    node.updateMatrix()
    normal.getNormalMatrix(node.matrix)
    shade.set(c)
    const base = positions.length / 3
    for (let i = 0; i < geo.attributes.position.count; i++) {
      temp.fromBufferAttribute(geo.attributes.position, i).applyMatrix4(node.matrix)
      positions.push(temp.x, temp.y, temp.z)
      temp.fromBufferAttribute(geo.attributes.normal, i).applyNormalMatrix(normal)
      normals.push(temp.x, temp.y, temp.z)
      colors.push(shade.r, shade.g, shade.b)
    }
    for (const index of geo.index.array) indices.push(base + index)
  }
  const rubber = 0x181e26,
    black = 0x333c46,
    silver = 0x9da2a8
  const unit = Math.min(1, w, l / 1.84)
  const y = 0.166 * unit
  part(cube, rubber, 0, y + 0.068, 0, w * 1.42, 0.136, l * 1.824)
  part(cube, black, 0, y, 0, w * 1.45, 0.064, l * 0.886)
  for (let i = -3; i <= 3; i++)
    part(cube, i % 3 ? 0x4c525a : 0x656b72, i * w * 0.185, y - 0.038, 0, 0.044, 0.023, l * 0.831)
  for (const s of [-1, 1]) {
    part(cube, black, s * w * 0.667, y, 0, 0.072, 0.063, l * 1.764)
    part(cube, rubber, s * w * 0.77, y + 0.056, 0.024, w * 0.199, 0.142, l * 0.976)
    part(pole, silver, s * w * 0.396, y - 0.031, 0, 0.051 * unit, l * 1.499, 0.051 * unit, Math.PI / 2)
    part(
      pole,
      0x727b82,
      s * w * 0.396,
      y + 0.013,
      l * 0.517,
      0.154 * unit,
      l * 0.267,
      0.154 * unit,
      Math.PI / 2,
    )
    part(
      pole,
      0x99947f,
      s * w * 0.396,
      y + 0.011,
      -l * 0.433,
      0.117 * unit,
      l * 0.147,
      0.117 * unit,
      Math.PI / 2,
    )
    const z = l * s * 0.607
    part(pole, black, 0, y + 0.051, z, 0.093, w * 1.714, 0.093, 0, 0, Math.PI / 2)
    part(orb, 0x49515a, 0, y + 0.047, z, w * 0.494, 0.271 * unit, l * 0.231)
    for (const d of [-1, 1]) {
      part(cube, 0x656a6c, w * d * 0.52, y - 0.027, z, w * 0.643, 0.038, 0.068, 0, 0.487 * s * d)
      part(cube, 0x232629, w * d * 0.511, y - 0.029, z, w * 0.717, 0.045, 0.059, 0, -0.592 * s * d)
      for (const k of [-1, 1])
        part(pole, silver, d * w * 0.661, y - 0.035, z + k * 0.081, 0.049, 0.036, 0.049)
    }
  }
  for (let i = -3; i <= 3; i++)
    part(cube, 0x293039, i * w * 0.175, y + 0.011, l * 0.804, 0.026, 0.107, l * 0.192, -0.19)
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  mesh.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  mesh.setIndex(indices)
  cases.set(key, mesh)
  return mesh
}

function setUndertray(root, shape, visible, bike) {
  let extras = fittings.get(root)
  if (!extras && visible) {
    const pad = []
    root.traverse((n) => {
      if (n.material === blob) pad.push(n)
    })
    const piece = bike ? null : new T.Mesh(undertray(shape), steel)
    if (piece) root.add(piece)
    extras = { piece, pad }
    fittings.set(root, extras)
  }
  if (!extras) return
  if (extras.piece) extras.piece.visible = visible
  for (const item of extras.pad) item.visible = !visible
}
// Root origins are on the road beneath each vehicle. Rotate around the
// centre of the air box and carry the suspension and driver with it.
export function airPose(root, shape, pitch, angle, bank, flip, roll, bike = false) {
  const rotate = Math.abs(flip) + Math.abs(roll) > 0.0001
  setUndertray(root, shape, rotate, bike)
  if (!rotate) return
  const height = shape.h * 0.5
  pivot.set(0, height, 0).applyQuaternion(root.quaternion)
  root.rotation.set(pitch + flip, -angle, bank + roll, 'YXZ')
  temp.set(0, height, 0).applyQuaternion(root.quaternion)
  root.position.add(pivot).sub(temp)
}
