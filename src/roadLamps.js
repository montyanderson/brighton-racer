import * as T from 'three'
import { positionPods } from './movingTrim.js'
import { evening } from './daylight.js'
import { clearImages, image } from './puddleLights.js'
import { paintLight } from './bodyLight.js'
import { sockets } from './optics.js'
import { blink } from './switchgear.js'
import { bounds, roadVehicle, models, mainBeam, brakesOn, backingUp } from '../worker/vehicles.mjs'

const classics = new Set([
  'solent',
  'fenn',
  'sable',
  'lark',
  'duke',
  'monarch',
  'belmont',
  'crown',
  'rover',
  'halcyon',
  'bubble',
  'retro',
  'roadster',
  'selsey',
  'split',
  'southdown',
  'fin',
  'coombe',
])
const smooth = (x) => (x < 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x))
const sides = [-1, 1]
const centre = [0]

// Each vehicle contributes glints to one depth-tested point cloud. Only
// nearby lights need a projection. Use the actual rendered pose, including
// suspension, wheelies and roll, so lights stay on their housings.
export function roadLamps(field, glow, source, axis, across, up, style) {
  const pt = new T.Vector3(),
    direction = new T.Vector3(),
    observer = new T.Vector3()
  let eye,
    now,
    amp,
    lastTime = -1,
    long = 0,
    previous = -1
  function point(root, body, side, lens, move = 0, drop = 0) {
    pt.set(side * (lens.x + move), lens.y - drop, lens.z)
    if (body) pt.applyQuaternion(body.quaternion).add(body.position)
    pt.applyQuaternion(root.quaternion).add(root.position)
    return pt
  }
  function beams(p, car, on, bright, dt) {
    const { root, body, spec } = car
    const lamp = car.lamps?.front
    const warm = classics.has(root.userData.type)
    const mix = 1 - Math.exp(-dt * 23)
    long += (Number(bright) - long) * mix
    style.set(long, warm ? 1.21 : 0.874, warm ? 0.95 : 1, warm ? 0.624 : 1.193)
    source.w = 0
    const lost = (car.wear?.faults?.out || 0) & 3
    if ((spec.popups && body.openPods < 0.72) || !lamp || !on || lost === 3 || (p.afloat && !spec.amphibious))
      return
    if (lost) {
      style.y *= 0.57
      style.z *= 0.57
      style.w *= 0.57
    }
    const lean = p.steer * (0.118 - 0.0012 * Math.min(65, p.speed))
    axis
      .set(Math.sin(lean), 0, -Math.cos(lean))
      .applyQuaternion(body.quaternion)
      .applyQuaternion(root.quaternion)
    across
      .set(Math.cos(lean), 0, Math.sin(lean))
      .applyQuaternion(body.quaternion)
      .applyQuaternion(root.quaternion)
    up.crossVectors(across, axis)
    // With one lens intact, originate a single cone at that mounting.
    point(root, body, lost === 1 ? 1 : lost === 2 ? -1 : 0, lamp)
    source.set(pt.x, pt.y, pt.z, lost ? 0.024 : Math.max(0.024, lamp.x))
  }
  function flashes(root) {
    if (!root.flash) return
    for (const half of root.flash)
      if (half.visible) {
        pt.copy(half.children[0].position).applyQuaternion(root.quaternion).add(root.position)
        glow(pt.x, pt.y, pt.z, 0.016, 0.331 * amp, 2.94 * amp, 3.868)
      }
  }
  function lamps(o, root, body, spec, angle, flags, epoch, hero, out = 0) {
    const dipped = spec.popups && (body || root.children[0])?.openPods < 0.72 ? 3 : out & 3,
      failed = (out >> 2) & 3
    const high = !!(flags & mainBeam),
      stopping = !!(flags & brakesOn),
      reverse = !!(flags & backingUp)
    const signal = flags & 3 && blink(now, epoch) ? flags & 3 : 0
    if (!amp && !signal && !stopping && !reverse && !high) return
    const { front, rear, back, indicator } = sockets(spec)
    const p = root.position
    direction.set(0, 0, -1).applyQuaternion(root.quaternion)
    observer.subVectors(eye, p).normalize()
    const facing = observer.dot(direction)
    const full = amp > 0 && field.car(p.x, p.z)
    const s = Math.sin(angle),
      c = Math.cos(angle)
    const lamp = classics.has(root.userData.type)
    const glare = smooth((facing + 0.024) * 1.6)
    const white = (0.46 + 1.26 * glare ** 4) * (high ? 2.57 * Math.max(0.28, amp) : amp) * glare
    const rearGain = smooth((0.147 - facing) * 1.32)
    const red = (stopping ? 2.91 : 0.814 * amp) * rearGain
    const show = !body || body.visible
    const rain = evening.wetSky.value && full
    if (show && white > 0.003)
      for (const side of front.x < 0.045 ? centre : sides) {
        if (dipped & (side < 0 ? 1 : side > 0 ? 2 : 3)) continue
        point(root, body, side, front)
        if (rain) image(o, angle, pt, eye, lamp ? 1.16 : 0.913, 1, lamp ? 0.638 : 1.26, white * 0.782)
        glow(
          pt.x,
          pt.y,
          pt.z,
          white * (lamp ? 1.16 : 0.913),
          white,
          white * (lamp ? 0.638 : 1.26),
          high ? 3.14 : 2.29,
        )
      }
    if (show && red > 0.003)
      for (const side of rear.x < 0.045 ? centre : sides) {
        if (failed & (side < 0 ? 1 : side > 0 ? 2 : 3)) continue
        point(root, body, side, rear)
        if (rain) image(o, angle, pt, eye, 1, 0.019, 0.008, red * 0.883)
        glow(pt.x, pt.y, pt.z, red, red * 0.028, red * 0.016, stopping ? 1.97 : 1.425)
      }
    if (show && reverse && rearGain > 0) {
      for (const side of sides) {
        if (failed & (side < 0 ? 1 : 2)) continue
        point(root, body, side, back || rear, back ? 0 : rear.x > 0.25 ? -0.115 : 0.081, back ? 0 : 0.048)
        if (rain) image(o, angle, pt, eye, 0.91, 1, 1.23, rearGain)
        glow(pt.x, pt.y, pt.z, rearGain * 1.63, rearGain * 1.73, rearGain * 2.07, 1.268)
      }
    }
    const pitch = o.pitch || 0
    if (full) {
      if (!hero && dipped !== 3) {
        point(root, body, dipped === 1 ? 1 : dipped === 2 ? -1 : 0, front)
        const dx = source.x - pt.x,
          dz = source.z - pt.z,
          fwd = dx * s - dz * c
        if (fwd > 0 && fwd < 24 && Math.abs(dz * s + dx * c) < 1.8 + 0.42 * fwd)
          paintLight(
            pt.x,
            pt.y,
            pt.z,
            0.91,
            1,
            1.172,
            amp * (dipped ? 0.57 : 1) * (high ? 2.46 : 1.736),
            0.424,
          )
        field.cast(
          pt.x,
          pt.y,
          pt.z,
          s,
          c,
          pitch,
          (dipped ? 0 : front.x) + 0.88,
          high ? 26 : 18,
          0.305,
          (dipped ? 0.57 : 1) * (high ? 386 : 241),
          0,
        )
      }
      if (failed !== 3) {
        point(root, body, failed === 1 ? 1 : failed === 2 ? -1 : 0, rear)
        field.cast(
          pt.x,
          pt.y,
          pt.z,
          -s,
          -c,
          -pitch,
          (failed ? 0 : rear.x) + 1.146,
          stopping ? 5.6 : 3.4,
          0.343,
          (failed ? 0.61 : 1) * (stopping ? 172 : 58),
          1,
        )
        if (reverse) field.cast(pt.x, pt.y, pt.z, -s, -c, -pitch, 1.56, 7.89, 0.444, failed ? 138 : 248, 0)
      }
    }
    if (signal) {
      for (const side of sides) {
        if (!(signal & (side < 0 ? 1 : 2))) continue
        for (let end = -1; end <= 1; end += 2) {
          if ((end === -1 ? out & 3 : failed) & (side < 0 ? 1 : 2)) continue
          const lens = end === -1 ? (indicator ?? front) : rear
          if (lens === indicator) point(root, body, side, lens)
          else point(root, body, side, lens, lens.x < 0.18 ? 0.126 : 0.066, -0.029)
          const gain = smooth((0.47 - facing * end) * 1.25)
          if (rain) image(o, angle, pt, eye, 1, 0.329, 0.016, 1.583 * gain)
          if (show && gain > 0) glow(pt.x, pt.y, pt.z, 5.93 * gain, 1.933 * gain, 0.017, 1.726)
          if (full) field.cast(pt.x, pt.y, pt.z, side * c, -side * s, 0, 1.13, 3.19, 0.492, 237, 2)
        }
      }
    }
  }
  function npc(t) {
    const g = t.g
    if (!g?.visible || !Number.isFinite(t.y) || t.boat || t.train) return
    const spec = g.userData.spec ?? t.rig?.spec
    if (!spec) return
    if (spec.popups && g.children[0]) positionPods(g.children[0], 0, 1)
    const p = g.position
    if (amp) field.block(p.x, p.y, p.z, t.angle, bounds(spec))
    if (!(t.lane || t.police || t.rival || t.rig)) return
    const flags =
      t.hit > 0.32 ? 3 : (t.indicator || 0) | (t.stopLamp > 0 ? brakesOn : 0) | (t.back > 0 ? backingUp : 0)
    lamps(
      t,
      g,
      null,
      spec,
      t.angle,
      flags,
      (t.blinkAt ??= now - (Math.abs(p.x) % 1) * 0.48),
      false,
      t.rig?.wear?.faults?.out,
    )
    if (amp && t.police) flashes(g)
  }
  return (state, camera, car, eco) => {
    const { P, focus } = state
    now = state.time
    eye = camera.position
    clearImages(evening.wetSky.value)
    const on = !P.walk && !state.ride && !car.spec.boat
    const bright = on && !!(state.lights & mainBeam)
    amp = Math.max(evening.lamps.value, evening.wetSky.value * 0.352, bright ? 0.28 : 0)
    const dt = now > lastTime && state.epoch === previous ? Math.min(0.18, now - lastTime) : 0.65
    lastTime = now
    previous = state.epoch
    beams(P, car, on, bright, dt)
    field.start(focus, source, axis, amp, bright, eco)
    if (on) {
      lamps(
        P,
        car.root,
        car.body,
        car.spec,
        P.angle + (P.spinTurn || 0),
        state.lights,
        state.blinkAt || 0,
        true,
        car.wear?.faults?.out,
      )
      if (amp && state.beacons) flashes(car.root)
    }
    for (const peer of state.peers.values()) {
      const g = peer.root
      if (!g?.visible || !roadVehicle(peer.kind)) continue
      const spec = g.userData.spec || models.gt
      if (amp) field.block(peer.x, peer.y, peer.z, peer.a, bounds(spec))
      if ((peer.lights & 3) !== peer.signalNow) {
        peer.blinkAt = now
        peer.signalNow = peer.lights & 3
      }
      lamps(peer, g, null, spec, peer.a, peer.lights, peer.blinkAt, false, peer.failedLamps)
      if (amp && peer.beacons) flashes(g)
    }
    for (const t of state.patrol) npc(t)
    for (const t of state.trial?.cars || state.work?.chase?.cars || []) npc(t)
    for (const t of state.traffic) npc(t)
    field.end()
  }
}
