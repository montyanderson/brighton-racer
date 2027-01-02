import * as T from 'three'
import { mobile, safe } from './device.js'

// One folded, tapered chip. Flatten it into sharp flakes for the laminated
// screen or stretch it into longer strips for the bumper and door trims.
function chip() {
  const corners = [
    -0.48, -0.39, -0.59, 0.43, -0.28, -0.36, 0.37, -0.43, 0.56, -0.5, -0.41, 0.28, -0.5, 0.26, -0.61, 0.44,
    0.46, -0.35, 0.36, 0.34, 0.54, -0.48, 0.47, 0.31,
  ]
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(corners, 3))
  geometry.setIndex([
    3, 0, 1, 1, 2, 3, 4, 7, 6, 4, 6, 5, 0, 4, 1, 4, 5, 1, 1, 5, 2, 2, 5, 6, 2, 6, 3, 6, 7, 3, 3, 7, 0, 0, 7,
    4,
  ])
  const out = geometry.toNonIndexed()
  geometry.dispose()
  out.computeVertexNormals()
  return out
}
const palette = (colours) => colours.map((colour) => new T.Color(colour))
export const shards = palette([0x91babf, 0xd8f0ed, 0x78999e, 0x41545b, 0xd1eff8])
export const bits = palette([0x171920, 0x5a5c5b, 0xc0bdb6, 0x343438, 0x959089])
export const dust = palette([0xc3a27a, 0xb09069, 0xd7b889])
export const spray = palette([0xd1e2e8, 0xc2d7dc, 0xf7ffff])

// Integrate on the same support plane as the car. In particular a hit on
// an upper deck or sloping rooftop cannot fall through to the road beneath.
export function tumble(q, h) {
  q.life -= h
  if (q.rest || q.life <= 0) return
  const drag = Math.exp(-h * q.drag)
  const dx = q.vx * h,
    dz = q.vz * h
  q.x += dx
  q.z += dz
  q.floor += dx * q.slopeX + dz * q.slopeZ
  q.y += h * (q.vy - 4.905 * h)
  q.vx *= drag
  q.vz *= drag
  q.vy -= 9.81 * h
  q.tilt += h * q.spin
  q.yaw += h * q.turn
  if (q.y >= q.floor) return
  q.y = q.floor
  const a = q.slopeX,
    b = q.slopeZ
  const dot = q.vy - a * q.vx - b * q.vz
  if (dot >= 0) return
  const j = (dot * (1 + q.bounce)) / (1 + a * a + b * b)
  q.vx = (q.vx + j * a) * 0.64
  q.vz = (q.vz + j * b) * 0.64
  q.vy -= j
  q.spin *= 0.45
  q.turn *= 0.61
  if (q.vy - q.vx * a - q.vz * b < 0.57) {
    q.spin = q.turn = q.tilt = 0
    q.vy = q.vx * a + q.vz * b
    q.rest = q.vx * q.vx + q.vz * q.vz < 0.064
  }
}

export function fragments(scene, state) {
  const max = safe ? 50 : mobile ? 76 : 144
  const material = new T.MeshStandardMaterial({ roughness: 0.327, metalness: 0.288 })
  const mesh = new T.InstancedMesh(chip(), material, max)
  mesh.setColorAt(0, bits[0])
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  mesh.name = 'Impact fragments'
  mesh.userData.drivingEffect = true
  mesh.frustumCulled = mesh.visible = false
  mesh.count = 0
  scene.add(mesh)
  const body = new T.Object3D()
  const pieces = Array.from({ length: max }, () => ({ life: 0 }))
  let next = 0,
    remaining = 0,
    epoch = -1
  function clear() {
    for (const q of pieces) q.life = 0
    remaining = mesh.count = 0
    mesh.visible = false
    epoch = state.epoch
  }
  function burst(x, y, z, n, speed, colours, size = 0.14, floor = state.P.y, vehicle = null) {
    if (epoch !== state.epoch) clear()
    const glass = colours === shards
    const hard = glass || colours === bits
    const car = vehicle ? state.P : null
    const dx = car ? car.x - x : 0,
      dz = car ? car.z - z : 0
    const direction = Math.atan2(dz, dx)
    const side = Math.sin(car?.groundBank || 0),
      slope = Math.sin(car?.groundPitch || 0)
    const s = Math.sin(car?.angle || 0),
      c = Math.cos(car?.angle || 0)
    const a = side * c + slope * s,
      b = side * s - slope * c
    const count = Math.round(n * (safe ? 0.43 : mobile ? 0.67 : 1))
    const random = Math.random
    for (let i = 0; i < count; i++) {
      const q = pieces[next]
      next = (next + 1) % max
      const angle = direction + (random() - 0.5) * (car ? 2.99 : 6.283)
      const v = (0.15 + random() * 0.57) * speed
      q.vx = Math.cos(angle) * v + (car?.vx || 0) * 0.16
      q.vz = Math.sin(angle) * v + (car?.vz || 0) * 0.16
      q.vy = (hard ? 0.95 : 0.46) + random() * (0.69 + 0.31 * speed)
      q.x = x + (random() - 0.5) * 0.13
      q.y = y + (random() - 0.5) * 0.11
      q.z = z + (random() - 0.5) * 0.13
      q.tilt = random() * 6.28
      q.yaw = random() * 6.28
      q.spin = (random() - 0.5) * 36
      q.turn = (random() - 0.5) * 22
      q.slopeX = a
      q.slopeZ = b
      q.drag = glass ? 0.86 : 0.52
      q.bounce = hard ? (glass ? 0.24 : 0.32) + random() * 0.13 : 0.09
      q.rest = false
      q.size = size * (0.24 + random() ** 2 * (glass ? 1.05 : 1.49))
      q.thickness = glass ? 0.065 : hard ? 0.196 : 0.62
      q.floor = floor - dx * a - dz * b + 0.006 + q.thickness * q.size * 0.5
      q.length = 0.8 + random() * 1.28
      q.life = (hard ? (glass ? 2.14 : 3.05) : 0.46) * (0.72 + random() * 0.58)
      q.colour =
        vehicle && !glass && vehicle.paint?.color && i % 3 === 0
          ? vehicle.paint.color
          : colours[Math.floor(random() * colours.length)]
      remaining = Math.max(remaining, q.life)
    }
  }
  function draw(dt) {
    if (!mesh.visible && remaining <= 0) return
    if (epoch !== state.epoch) return clear()
    const steps = Math.max(1, Math.ceil(dt * 90))
    remaining -= dt
    let count = 0
    for (const q of pieces) {
      if (q.life <= 0) continue
      for (let i = 0; i < steps; i++) tumble(q, dt / steps)
      if (q.life <= 0) continue
      const w = q.size * Math.min(1, q.life * 4.6)
      body.position.set(q.x, q.y, q.z)
      body.rotation.set(q.tilt, q.yaw, 0.47 * q.tilt, 'YXZ')
      body.scale.set(w, w * q.thickness, w * q.length)
      body.updateMatrix()
      mesh.setMatrixAt(count, body.matrix)
      mesh.setColorAt(count++, q.colour)
    }
    mesh.count = count
    mesh.visible = count > 0
    if (count) mesh.instanceColor.needsUpdate = mesh.instanceMatrix.needsUpdate = true
  }
  return { draw, burst }
}
