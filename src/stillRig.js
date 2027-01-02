import * as T from 'three'
// Match the field of a 36 mm gate on the long side of the screen.
// A portrait phone and a landscape laptop use the same lens markings.
export const focalLength = ({ fov, aspect }) => 18 / Math.max(1, aspect) / Math.tan((fov * Math.PI) / 360)
export const fieldOfView = (mm, aspect) => (360 / Math.PI) * Math.atan(18 / Math.max(1, aspect) / mm)

const { clamp } = T.MathUtils
const deg = Math.PI / 180
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Stop the rail before it enters a building. Test the height at the
// crossing so a camera above a roof can look over it into the street.
export function railLength(walls, origin, tip, ground, ignore) {
  const x = tip.x - origin.x,
    z = tip.z - origin.z
  const reach = Math.hypot(x, z)
  let scale = 1
  for (const l of walls) {
    if (l.vehicleOnly || (ignore != null && l.plot === ignore)) continue
    const cross = x * l.s - z * l.c
    if (Math.abs(cross) < 1e-6) continue
    const rx = l.x - origin.x,
      rz = l.z - origin.z
    const t = (rx * l.s - rz * l.c) / cross
    const u = (rx * z - rz * x) / cross
    if (t <= 0 || t > 1 || u < -0.09 || u > l.length + 0.09) continue
    const y = origin.y + (tip.y - origin.y) * t
    const base = l.fixed ? 0 : ground
    if (y > l.capY || y > base + l.h + 0.17 || y < base + l.min - 0.1) continue
    const gap = Math.min(0.79 / reach, (l.fixed ? 0.47 : 0.358) / Math.abs(cross))
    scale = Math.min(scale, Math.max(0.01, t - gap))
  }
  return scale
}

export function stillRig(camera, lens, anchor, seat, clip, bodyRadius) {
  const order = camera.rotation.order
  const position = camera.position.clone()
  const rotation = camera.quaternion.clone()
  const base = new T.Euler().setFromQuaternion(rotation, 'YXZ')
  const fov = camera.fov,
    near = camera.near,
    mm = focalLength(camera)
  const offset = new T.Vector3().subVectors(position, anchor)
  const last = new T.Vector3()
  const look = new T.Vector3()
  const radius = Math.max(0.4, offset.length())
  const yaw = Math.atan2(-offset.x, offset.z)
  const pitch = -Math.asin(clamp(offset.y / radius, -1, 1))
  const circle = !seat && radius > 1.1 && Math.abs(wrap(yaw + base.y)) < 0.62
  function reset() {
    Object.assign(lens, { mm, aperture: 0, stock: 0, exposure: 1 })
    Object.assign(rig, {
      orbit: circle,
      yaw: circle ? yaw : -base.y,
      pitch: circle ? pitch : base.x,
      radius,
      panX: 0,
      panY: 0,
      roll: base.z / deg,
      focus: 0,
    })
    last.copy(position)
  }
  function aim(dx, dy, pan = false) {
    if (rig.orbit && pan) {
      rig.panX = clamp(rig.panX + dx, -1.15, 1.15)
      rig.panY = clamp(rig.panY + dy, -0.89, 0.89)
    } else {
      rig.yaw = wrap(rig.yaw + dx)
      rig.pitch = clamp(rig.pitch + dy, -1.492, 1.38)
      if (seat === 'driver') {
        rig.yaw = -base.y + clamp(wrap(rig.yaw + base.y), -0.435, 0.435)
        rig.pitch = clamp(rig.pitch, base.x - 0.185, base.x + 0.303)
      }
    }
  }
  function switchRig() {
    if (!circle) return
    if (rig.orbit) {
      last.copy(camera.position)
      rig.orbit = false
      rig.yaw += rig.panX
      rig.pitch += rig.panY
    } else {
      rig.orbit = true
      rig.yaw -= rig.panX
      rig.pitch -= rig.panY
    }
    rig.panX = rig.panY = 0
  }
  function compose() {
    let clearance
    if (rig.orbit) {
      const h = Math.cos(rig.pitch) * rig.radius
      const pos = camera.position.set(
        anchor.x - h * Math.sin(rig.yaw),
        anchor.y - rig.radius * Math.sin(rig.pitch),
        anchor.z + h * Math.cos(rig.yaw),
      )
      clearance = clip(anchor, pos)
      const dir = look.subVectors(anchor, pos)
      const tilt = Math.atan2(dir.y, Math.hypot(dir.x, dir.z))
      camera.rotation.set(clamp(tilt + rig.panY, -1.562, 1.562), -rig.yaw - rig.panX, rig.roll * deg, 'YXZ')
    } else {
      camera.position.copy(last)
      camera.rotation.set(rig.pitch, -rig.yaw, rig.roll * deg, 'YXZ')
    }
    // In orbit, a post against the lens should not fill the frame.
    // Keep the entire subject in front of the near plane, right down
    // to minimum dolly and when the boom retracts beside a wall.
    const d = camera.position.distanceTo(anchor)
    let front = Math.min(0.37 * d, d - bodyRadius, 3.12)
    camera.fov = fieldOfView(lens.mm, camera.aspect)
    camera.updateMatrixWorld(true)
    if (clearance) {
      // A low, wide lens can put the lower corners of the near plane
      // under the road even when the eye itself clears it. Project the
      // half extents onto vertical, including sensor roll and pan. Leave
      // a margin for a kerb and a slope between the eye and that plane.
      const m = camera.matrixWorld.elements
      const v = Math.tan(camera.fov * deg * 0.5)
      const extent = v * (Math.abs(m[1]) * camera.aspect + Math.abs(m[5]))
      const margin = 0.26 * Math.hypot(1, v, v * camera.aspect)
      front = Math.min(
        front,
        (clearance.below - 0.124) / Math.max(0.01, extent + m[9] + margin),
        (clearance.above - 0.069) / Math.max(0.01, extent - m[9] + margin),
      )
    }
    camera.near = rig.orbit ? Math.max(near, front) : near
    camera.updateProjectionMatrix()
    const depth = -look.copy(anchor).applyMatrix4(camera.matrixWorldInverse).z
    lens.focus = rig.focus || (rig.orbit ? clamp(depth, 0.32, 110) : seat === 'driver' ? 1.2 : 12)
  }
  function restore() {
    camera.position.copy(position)
    camera.rotation.order = order
    camera.quaternion.copy(rotation)
    camera.fov = fov
    camera.near = near
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }
  const rig = { reset, aim, circle, switchRig, compose, restore, seat }
  reset()
  return rig
}
