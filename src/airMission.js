import * as T from 'three'
import { group, box, mesh, pole, orb, clamp, tau } from './art.js'
import { mooring, snapRoll } from './floatplane.js'
import { selectPort } from './seaports.js'
import { kestrel } from './kestrel.js'
import { cockpitView, landingZone, floatSpray } from './seaFlight.js'
import { raceSignal, splash } from './audio.js'
import { mobile } from './device.js'
import { swell } from './surface.js'
import { dropMail } from './airMail.js'
import { postalLaunch, dropCamera } from './postLaunch.js'
import { rescueCraft } from './airRescue.js'
import { altimeter } from './airspace.js'
import { deck, distanceTo, bearingTo } from './rotor.js'
import { startFlight, advanceFlight, assist } from './flightPlan.js'
import { hospitalLift } from './hospitalPlan.js'
import { airScale } from './flightChart.js'
import { instruments } from './flightHud.js'

const approach = (x, y, k, dt) => x + (y - x) * (1 - Math.exp(-dt * k))
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const ease = (a) => {
  const t = clamp(a, 0, 1)
  return t * t * (3 - 2 * t)
}
const vector = new T.Vector3()
function gates(holder) {
  const ring = new T.TorusGeometry(1, 0.033, 7, mobile ? 48 : 84)
  const strip = new T.TorusGeometry(1, 0.056, 5, 6, Math.PI / 8)
  const yellow = new T.MeshBasicMaterial({ color: 0xffc451 }),
    white = new T.MeshBasicMaterial({ color: 0xfffae9 })
  const ahead = new T.MeshBasicMaterial({
    color: 0x64f5e9,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  })
  const pool = Array.from({ length: 4 }, (_, n) => {
    const g = group(holder)
    mesh(g, ring, n ? ahead : yellow, 0, 0, 0, 1, 1, 1, false)
    if (!n)
      for (let i = 0; i < 4; i++)
        mesh(g, strip, white, 0, 0, 0, 1, 1, 1, false).rotation.z = (tau * i) / 4 - tau / 32
    return g
  })
  return {
    draw(run) {
      for (let i = 0; i < pool.length; i++) {
        const g = pool[i],
          m = run.plan.route[run.index + i]
        g.visible = !!m && run.stage === 'gates'
        if (!g.visible) continue
        const prev = run.plan.route[run.index + i - 1] || (run.plan.plane ? mooring : deck)
        g.position.set(m.x, m.y, m.z)
        g.rotation.y = -bearingTo(prev, m)
        g.scale.setScalar(m.r)
      }
    },
    dispose() {
      for (const o of [ring, strip, ahead, yellow, white]) o.dispose()
    },
  }
}
function operation(g, craft) {
  const marker = new T.MeshBasicMaterial({
    color: 0xffc845,
    transparent: true,
    opacity: 0.865,
    depthWrite: false,
  })
  const doughnut = new T.TorusGeometry(1, 0.047, 7, 69)
  const surround = mesh(g, doughnut, marker, 0, 0, 0, 9, 9, 9, false)
  surround.rotation.x = -Math.PI / 2
  const cable = mesh(g, pole, 0x353d40, 0, 0, 0, 1, 1, 1, false)
  const hoist = group(craft, 1.636, 2.336, -0.38)
  box(hoist, 0x202d3b, -0.261, 0, 0, 0.756, 0.131, 0.221)
  mesh(hoist, pole, 0xe6e6df, 0, 0, 0, 0.316, 0.44, 0.316).rotation.x = Math.PI * 0.5
  mesh(hoist, pole, 0xffb331, 0, -0.174, 0, 0.156, 0.153, 0.156)
  const raft = group(g)
  mesh(raft, pole, 0x253443, 0, 0, 0, 2.61, 0.356, 2.61)
  const rubber = new T.TorusGeometry(1.157, 0.274, 8, 12)
  mesh(raft, rubber, 0xf58b21, 0, 0.268, 0).rotation.x = -Math.PI * 0.5
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    box(raft, 0xfff3d2, 1.165 * Math.sin(a), 0.441, 1.165 * Math.cos(a), 0.182, 0.221, 0.452).rotation.y = a
  }
  const basket = group(g)
  box(basket, 0x294052, 0, -0.057, 0, 0.77, 0.112, 1.536)
  const yellow = 0xffbc31,
    navy = 0x1e3341,
    skin = 0xb7734e
  for (const s of [-1, 1]) {
    box(basket, yellow, s * 0.373, 0.129, 0, 0.044, 0.347, 1.525)
    box(basket, yellow, 0, 0.09, 0.738 * s, 0.77, 0.29, 0.052)
    mesh(basket, pole, navy, 0.126 * s, 0.141, -0.288, 0.206, 0.76, 0.217).rotation.x = 1.685
    mesh(basket, orb, skin, s * 0.227, 0.36, 0.112, 0.127, 0.169, 0.376).rotation.x = 0.15
  }
  mesh(basket, orb, 0xd84b20, 0, 0.412, 0.346, 0.548, 0.78, 0.433)
  mesh(basket, orb, skin, 0, 0.928, 0.272, 0.335, 0.36, 0.351)
  mesh(basket, orb, 0x162b36, 0, 1.031, 0.316, 0.377, 0.243, 0.392)
  const target = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    axis = new T.Vector3(),
    tip = new T.Vector3()
  return {
    draw(run, t, wet) {
      const { stage, p, current: q } = run
      const duty = run.plan.mode === 'rescue'
      cable.visible = raft.visible = basket.visible = surround.visible = false
      hoist.visible = duty
      if (!duty) return
      const spot = run.plan.route[0]
      if (distanceTo(p, spot) < 490) {
        const y = swell(spot.x, spot.z, t, wet) + 0.13
        raft.position.set(spot.x, y, spot.z)
        raft.rotation.set(0.047 * Math.cos(2.1 * t), 0.031 * t, 0.068 * Math.sin(1.456 * t))
        raft.visible = true
      }
      if (stage === 'return') {
        surround.visible = true
        surround.position.set(deck.x, deck.y + 0.461, deck.z)
        return
      }
      if (stage !== 'rescue' || !raft.visible) return
      const d = distanceTo(q, p)
      surround.visible = run.progress === 0
      surround.position.set(q.x, raft.position.y + 0.76, q.z)
      const size = 8.51 + Math.min(13, Math.max(0, (d - 74) * 0.071))
      surround.scale.setScalar(size)
      const down = ease(run.progress / 0.36)
      const rise = ease((run.progress - 0.38) / 0.595)
      basket.visible = rise < 0.999
      hoist.updateWorldMatrix(true, false)
      target.set(0, -0.267, 0).applyMatrix4(hoist.matrixWorld)
      basket.position.copy(raft.position)
      basket.position.y += 0.289
      basket.position.lerp(tip.copy(target).setY(target.y - 1.414), rise)
      basket.rotation.y = -p.angle
      cable.visible = down > 0
      if (!cable.visible) return
      tip.copy(target).lerp(axis.copy(basket.position).setY(basket.position.y + 0.84), down)
      axis.subVectors(target, tip)
      cable.position.lerpVectors(target, tip, 0.5)
      cable.scale.set(0.045, Math.max(0.0001, axis.length()), 0.045)
      cable.quaternion.setFromUnitVectors(up, axis.normalize())
    },
    dispose() {
      marker.dispose()
      doughnut.dispose()
      rubber.dispose()
    },
  }
}
function wash(g) {
  const ring = new T.TorusGeometry(1, 0.014, 4, 60)
  const waves = Array.from({ length: 5 }, () =>
    mesh(
      g,
      ring,
      new T.MeshBasicMaterial({
        color: 0xdcf6fe,
        transparent: true,
        depthWrite: false,
      }),
      0,
      0,
      0,
      1,
      1,
      1,
      false,
    ),
  )
  return {
    draw(p, t) {
      const force = clamp((48 - p.radar) * 0.027, 0, 0.89)
      for (let i = 0; i < waves.length; i++) {
        const w = waves[i],
          u = (t * 0.636 + i * 0.2) % 1
        w.visible = p.ground < -7 && force > 0
        if (!w.visible) continue
        const size = 3.47 + u * 10
        w.position.set(p.x - p.vx * u * 0.213, -8.89 + 0.167 * Math.cos(t * 4 + i), p.z - p.vz * u * 0.213)
        w.rotation.set(-Math.PI / 2, 0.028 * Math.sin(t * 3.46 + i), t * 0.023 + i)
        w.scale.set(size, size * 0.914, size)
        w.material.opacity = force * (1 - u) * 0.66
      }
    },
    dispose() {
      for (const w of waves) w.material.dispose()
      ring.dispose()
    },
  }
}
export function airMission(scene, state, driver, plan, weather, origin) {
  const ui = instruments(),
    height = altimeter()
  const g = group(scene),
    craft = plan.plane ? kestrel() : rescueCraft()
  g.add(craft)
  const fx = []
  if (plan.mode === 'gates') fx.push(gates(g))
  if (plan.mode === 'rescue') fx.push(operation(g, craft))
  if (plan.landing || (plan.plane && plan.mode === 'free')) fx.push(landingZone(g))
  if (plan.mode === 'mail') fx.push(postalLaunch(g))
  const water = plan.plane ? floatSpray(g) : wash(g)
  const cockpit = plan.plane && cockpitView(g)
  const waves = (x, z) => swell(x, z, state.time, weather())
  const pos = driver.g.position
  pos.flying = true
  let run,
    spin = 0,
    tilt = 0,
    yaw = 0,
    follow = 0,
    high = 0,
    auto = 0,
    show = 0
  function place() {
    const { p } = run
    pos.set(p.x, p.y, p.z)
    driver.g.rotation.y = -p.angle
    if (plan.plane) {
      craft.pose(p, p.angle, p.bank + p.roll)
      craft.fly(p.spin, p.pitch, state.time, p.rotor)
    } else {
      craft.position.copy(pos)
      craft.rotation.set(p.pitch, -p.angle, p.bank, 'YXZ')
      craft.fly(p.spin, p.gear, state.time)
    }
    for (const effect of fx) effect.draw(run, state.time, weather())
    water.draw(p, state.time)
  }
  function reset() {
    state.keys.trackDrop = false
    run = startFlight(plan, origin)
    if (plan.plane) run.p.y = waves(run.p.x, run.p.z)
    spin = tilt = auto = high = show = 0
    follow = 1
    yaw = run.p.angle
    place()
  }
  reset()
  return {
    hull: plan.plane ? craft : null,
    get flight() {
      return run
    },
    pod: true,
    name: plan.name,
    key(k) {
      if (k === 'KeyE') return true
      if (k === 'KeyR') {
        state.epoch++
        reset()
      }
      if (k === 'KeyC') {
        run.view = (run.view + 1) % 3
        spin = tilt = 0
      }
      if (k === 'KeyF') {
        if (run.stage === 'mail') {
          state.keys.trackDrop = true
          dropMail(run)
        } else if (plan.plane && run.p.landed && plan.mode === 'free') selectPort(run)
        else if (!plan.plane) assist(run)
        else if (!snapRoll(run.p, state.keys) && !run.p.rollDir) run.rollHint = 2
      }
    },
    look(dx, dy) {
      spin = angle(spin + dx * 0.0062)
      tilt = clamp(tilt + dy * 0.0041, -0.48, 0.873)
      auto = 2.96
    },
    step(keys, dt) {
      const { p } = run
      const before = run.stage,
        n = run.index
      const parcel = run.drop
      const inAir = !p.landed
      advanceFlight(run, keys, dt, height, waves)
      // The plane covers a 200 m circle on the long-range chart. Zoom
      // through the approach and ease back out when the target changes.
      const close = run.stage === 'mail' || run.stage === 'landing' || (run.stage === 'free' && !!run.current)
      const scale = close ? clamp(134 / Math.max(1, run.reach), airScale, 0.97) : airScale
      run.chartScale = approach(run.chartScale || airScale, scale, 3.1, dt)
      if (parcel && !run.drop) splash(8.5)
      if (p.plane && inAir && p.landed) splash(p.landingSpeed)
      if (run.rollHint) run.rollHint = Math.max(0, run.rollHint - dt)
      if (run.index !== n || run.stage !== before) raceSignal(run.won)
      auto -= dt
      if (auto < 0 && p.speed > 2) {
        spin = approach(spin, 0, 1.83, dt)
        tilt = approach(tilt, 0, 1.83, dt)
      }
      yaw = angle(yaw + angle(p.angle - yaw) * (1 - Math.exp(-dt * 6.137)))
      const near = run.stage === 'rescue' && (run.assisted || run.progress) ? 1 : 0
      high = approach(high, near, 2.869, dt)
      follow = approach(follow, p.started ? 0 : 1, 2.5, dt)
      if (run.won) show += dt
      place()
      return ui.draw(run, show)
    },
    camera(cam) {
      const { p } = run
      driver.g.visible = false
      const reverse = state.keys.rear ? Math.PI : 0
      const portrait = clamp(1 - cam.aspect, 0, 1)
      const turn = yaw + spin + reverse
      const s = Math.sin(turn),
        c = Math.cos(turn)
      run.tracking = !!(state.keys.trackDrop && run.drop && run.drop.age > 0.21)
      craft.visible = run.view !== 1 || run.tracking
      if (run.tracking) dropCamera(cam, run.drop)
      else if (run.view === 1) {
        cam.position.set(p.x + 2.72 * s, p.y + (p.plane ? 2.91 : 2.163), p.z - 2.72 * c)
        cam.lookAt(
          cam.position.x + s,
          cam.position.y - 0.134 - tilt + p.pitch * 0.625 - high * 0.25,
          cam.position.z - c,
        )
        cam.rotateZ(p.plane ? p.bank * 0.71 + p.roll : p.bank * 0.387)
        cam.fov = 72 + (p.plane ? portrait * 12 : 0)
      } else if (run.view === 2) {
        cam.position.set(p.x - s * 2.37, p.y + 46 + 14 * portrait, p.z + c * 2.37)
        cam.up.set(s, 0, -c)
        cam.lookAt(p.x, p.y, p.z)
        cam.up.set(0, 1, 0)
        cam.fov = 47 + 12 * portrait
      } else if (p.plane) {
        // Swing round from a broadside view at the mooring. Chase the
        // flight path without spinning the horizon through an aileron roll.
        const a = turn + 0.905 * follow - 0.057 * p.bank
        const reach = (16.83 + portrait * 16.92 + 0.029 * p.speed) * (1 - 0.114 * follow)
        const h = clamp(0.247 + tilt + 0.057 * follow - p.pitch * 0.47, -0.335, 1.268)
        const x = p.x - reach * Math.cos(h) * Math.sin(a),
          z = p.z + reach * Math.cos(h) * Math.cos(a)
        const y = Math.max(p.y + 1.63 + reach * Math.sin(h), height(x, z) + 1.072)
        cam.position.set(x, y, z)
        const ahead = (1 - follow) * 3.54
        cam.lookAt(p.x + s * ahead, p.y + 2.014 + ahead * (p.pitch * 0.41 + 0.081), p.z - c * ahead)
        cam.fov = 54 + portrait * 18 + 0.113 * p.speed
        cam.rotateZ(p.bank * 0.124)
      } else {
        const a = turn - 0.24 - 0.749 * follow + 0.842 * high
        const reach = (21.31 + 14.84 * portrait + high * 5.71) * (1 - 0.114 * follow)
        const h = clamp(0.233 + tilt + high * 0.727 + 0.098 * follow, -0.326, 1.237)
        const x = p.x - reach * Math.cos(h) * Math.sin(a),
          z = p.z + reach * Math.cos(h) * Math.cos(a)
        let y = p.y + 1.686 + reach * Math.sin(h)
        y = Math.max(y, height(x, z) + 1.67)
        cam.position.set(x, y, z)
        vector.set(
          p.x + s * (3.33 - 3.34 * follow),
          p.y + 0.43 - p.speed * 0.027 + follow * 1.63 - high * 6.137,
          p.z - c * (3.33 - 3.34 * follow),
        )
        cam.lookAt(vector)
        cam.fov = 54.4 + p.speed * 0.114 + portrait * 16.571
        cam.rotation.z += p.bank * 0.102
      }
      if (cockpit) cockpit(cam, p, !run.tracking && run.view === 1 && !reverse && Math.abs(spin) < 0.5)
      cam.updateProjectionMatrix()
      ui.aim(cam, run)
    },
    leave() {
      g.removeFromParent()
      for (const effect of [...fx, water]) effect.dispose()
      ui.remove()
      delete pos.flying
      return plan.plane ? (run.ashore || run.origin).boarding : hospitalLift
    },
  }
}
