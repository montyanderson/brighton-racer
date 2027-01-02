import { Group, Vector3, Matrix4, Quaternion } from 'three'
import { patchTyre, tyreNames } from './tyrePressure.js'
import { box, group, mesh, pole, orb } from './art.js'

const clamp = (x) => Math.max(0, Math.min(x, 1))
function smooth(x) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))

// Pick the closest damaged tyre on this side. Check the whole approach
// outside this routine so it uses the same barriers as an ordinary exit.
export function tyreBeside(state, car, p) {
  const { P } = state,
    t = car.wear.tyres
  if (
    !t ||
    !P.walk ||
    state.job ||
    state.ride ||
    state.shop ||
    state.work ||
    state.trial ||
    state.drift ||
    P.speed > 0.4 ||
    P.afloat ||
    P.air ||
    Math.abs(p.y - P.y) > 1.39
  )
    return
  const c = Math.cos(P.angle),
    s = Math.sin(P.angle)
  const lateral = (p.x - P.x) * c + (p.z - P.z) * s
  if (Math.abs(lateral) > 3.6) return
  const side = lateral < 0 ? -1 : 1
  let nearest = car.spec.bus ? 3.01 : 2.39,
    job
  for (let i = side < 0 ? 0 : 2; i < (side < 0 ? 2 : 4); i++) {
    if (!t.cuts[i]) continue
    const hub = car.wheels[i].hub.position
    const offset = hub.x + side * 0.887
    const x = P.x + c * offset - s * hub.z,
      z = P.z + s * offset + c * hub.z
    const d = Math.hypot(x - p.x, z - p.z)
    if (d > nearest) continue
    nearest = d
    job = {
      tyre: true,
      i,
      car,
      spec: car.spec,
      x,
      y: P.y,
      z,
      side,
      hx: hub.x,
      hz: hub.z,
      px: P.x,
      pz: P.z,
      a: P.angle,
      elapsed: 0,
      approach: Math.max(0.16, nearest / 3.45),
      duration: 3.87,
      lift: 0,
      out: 0,
      label: tyreNames[i],
    }
  }
  return job
}

function wheelKit() {
  const base = new Group()
  const red = 0xc62919,
    steel = 0xadb2b8,
    black = 0x212328
  const jack = group(base)
  box(jack, black, 0, 0.024, 0, 0.263, 0.047, 0.458)
  const arms = []
  for (const sign of [-1, 1]) {
    for (const top of [0, 1]) {
      const beam = box(jack, red, 0, 0, 0, 0.14, 0.037, 0.215)
      const pin = mesh(jack, pole, steel, 0, 0, 0, 0.037, 0.167, 0.037)
      pin.rotation.z = Math.PI / 2
      arms.push({ sign, top, beam, pin })
    }
  }
  const rest = box(jack, black, 0, 0, 0, 0.161, 0.053, 0.155)
  const handle = group(base)
  mesh(handle, pole, steel, 0, 0, 0, 0.039, 0.154, 0.039).rotation.z = Math.PI / 2
  for (let i = 0; i < 4; i++) {
    const arm = group(handle)
    arm.rotation.x = (i * Math.PI) / 2
    mesh(arm, pole, steel, 0, 0.087, 0, 0.022, 0.186, 0.022)
    mesh(arm, pole, black, 0, 0.174, 0, 0.033, 0.065, 0.033)
    mesh(arm, orb, steel, 0, 0.207, 0, 0.037, 0.028, 0.037)
  }
  return { base, jack, arms, rest, handle }
}
function workPose(driver, level) {
  const { chest, head, limbs } = driver
  const drop = 0.433 * level
  chest.parent.position.y = 0.886 - drop
  chest.rotation.set(-0.706 * level, 0, 0)
  head.rotation.set(0.102 * level, 0, 0)
  for (const { hip, knee, foot } of limbs) {
    const bend = Math.acos((0.813 - drop) / 0.867)
    hip.rotation.x = bend
    knee.rotation.x = -2 * bend
    foot.rotation.x = bend
  }
}

// Solve each elbow in the driver's chest frame. The tailored hand is
// 32.3 cm down and 9.1 cm forward of its joint, including the cuff.
const hand = new Vector3(),
  lower = Math.hypot(0.323, 0.091),
  upper = 0.287
function reach(driver, j, wheel, angle, level) {
  const { limbs, chest } = driver
  if (!level) return
  const grip = 0.194 + j.out * 0.18
  const handle = j.hx + j.side * (0.221 * wheel.hub.scale.x + 0.041 + j.out)
  for (const { s, shoulder, elbow } of limbs) {
    const direction = j.side * s
    hand.set(
      handle,
      wheel.hub.position.y - direction * Math.sin(angle) * grip,
      j.hz + direction * Math.cos(angle) * grip,
    )
    j.car.root.localToWorld(hand)
    chest.worldToLocal(hand)
    hand.sub(shoulder.position)
    const d = Math.min(upper + lower - 0.001, Math.max(0.116, hand.length()))
    hand.setLength(d)
    const beta = Math.acos((d * d - upper ** 2 - lower ** 2) / (2 * upper * lower))
    const y = upper + lower * Math.cos(beta)
    const x = s * 0.029
    const zRot = Math.asin(Math.max(-0.95, Math.min(0.95, hand.x / Math.hypot(y, x)))) - Math.atan2(x, y)
    const pitch =
      Math.atan2(-hand.z, -hand.y) -
      Math.atan2(lower * Math.sin(beta), y * Math.cos(zRot) - x * Math.sin(zRot))
    shoulder.rotation.z += (zRot - shoulder.rotation.z) * level
    shoulder.rotation.x += (pitch - shoulder.rotation.x) * level
    elbow.rotation.x += (beta - Math.atan2(0.091, 0.323) - elbow.rotation.x) * level
  }
}
export function serviceTools(state, driver, announce) {
  let kit
  const { P } = state,
    p = driver.g.position
  function end(cancel = false) {
    const j = state.job
    kit?.base.removeFromParent()
    if (!j?.tyre) return
    driver.animate(0, 0.3)
    for (const { s, shoulder } of driver.limbs) shoulder.rotation.z = s * 0.093
    P.eye = j.eye
    state.job = null
    if (!cancel || j.fitted) announce(j.label + ' tyre replaced', 'F  Get in')
  }
  function start(j) {
    state.job = j
    j.eye = P.eye
    P.steer = 0
    P.eye = false
  }
  function move(car, dt, ground, blocked) {
    const j = state.job
    if (!j?.tyre) return false
    if (
      P.speed > 0.6 ||
      P.air ||
      !P.walk ||
      Math.hypot(P.x - j.px, P.z - j.pz) > 0.185 ||
      Math.abs(turn(P.angle, j.a)) > 0.081 ||
      blocked(j)
    ) {
      end(true)
      return true
    }
    j.elapsed += dt
    const k = j.elapsed - j.approach
    const dx = j.x - p.x,
      dz = j.z - p.z
    const alpha = Math.min(1, dt / Math.max(0.001, dt - k))
    p.x += dx * alpha
    p.z += dz * alpha
    p.y = ground(p)
    const dir = k < -0.093 ? Math.atan2(dx, -dz) : P.angle - (j.side * Math.PI) / 2
    driver.g.rotation.y += turn(-dir, driver.g.rotation.y) * (1 - Math.exp(-17 * dt))
    driver.animate(Math.hypot(dx, dz) * alpha, dt)
    if (k < 0) return true
    const t = k / j.duration
    if (t >= 1) {
      end()
      return true
    }
    const down = smooth(t / 0.141) * smooth((1 - t) / 0.135)
    const raise = smooth((t - 0.125) / 0.151) * smooth((0.883 - t) / 0.133)
    j.lift = 0.152 * raise
    j.out = 0.218 * smooth((t - 0.373) / 0.104) * smooth((0.637 - t) / 0.11)
    if (t >= 0.51 && !j.fitted) {
      patchTyre(car.wear, j.i)
      j.fitted = true
    }
    const torque = Math.sin(t * 67)
    workPose(driver, down)
    kit ??= wheelKit()
    const { base, jack, arms, rest, handle } = kit
    if (base.parent !== car.root) car.root.add(base)
    base.position.set(j.hx, 0, j.hz)
    jack.position.set(-0.089 * j.side, 0, -Math.sign(j.hz) * ((j.spec.radius ?? 0.35) + 0.258))
    const h = 0.067 + raise * Math.min(0.305, 0.157 + Math.max(0, (j.spec.radius ?? 0.354) - 0.375) * 0.91),
      span = Math.sqrt(0.215 ** 2 - (h / 2) ** 2)
    for (const { sign, top, beam, pin } of arms) {
      beam.position.set(0, 0.053 + h * (top ? 0.75 : 0.25), (sign * span) / 2)
      beam.rotation.x = (top ? 1 : -1) * sign * Math.asin(h / 0.43)
      pin.position.set(0, 0.053 + h * (top ? 1 : 0.5), top ? 0 : sign * span)
    }
    rest.position.y = h + 0.061
    jack.scale.setScalar(Math.max(0.001, down))
    handle.visible = (t > 0.209 && t < 0.4) || (t > 0.621 && t < 0.771)
    j.down = down
    j.turn = handle.rotation.x = j.side * 0.408 * torque * (handle.visible ? 1 : 0.134)
    const w = car.wheels[j.i]
    handle.position.set(j.side * (0.221 * w.hub.scale.x + 0.041), w.hub.position.y, 0)
    return true
  }
  const pos = new Vector3(),
    aim = new Vector3(),
    m = new Matrix4(),
    q = new Quaternion()
  function watch(camera, blocked) {
    const j = state.job
    if (!j?.tyre) return
    const k = j.elapsed - j.approach
    const mix = smooth((k + 0.145) / 0.596) * smooth((j.duration - k) / 0.51)
    if (!mix) return
    if (j.down) {
      const wheel = j.car.wheels[j.i]
      kit.handle.position.y = wheel.hub.position.y
      reach(driver, j, wheel, j.turn, j.down)
    }
    const { root } = j.car
    pos
      .set(j.hx + j.side * 1.573, 0.796, j.hz - Math.sign(j.hz) * 1.955)
      .applyQuaternion(root.quaternion)
      .add(root.position)
    aim
      .set(j.hx + j.side * 0.524, 0.591, j.hz)
      .applyQuaternion(root.quaternion)
      .add(root.position)
    if (blocked(aim, pos)) return
    q.setFromRotationMatrix(m.lookAt(pos, aim, camera.up))
    camera.position.lerp(pos, mix)
    camera.quaternion.slerp(q, mix)
  }
  return { start, end, move, watch }
}
