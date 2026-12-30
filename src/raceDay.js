import * as T from 'three'
import { group, clamp, shadow, cube, mat } from './art.js'
import { mobile, safe } from './device.js'
import { relief } from './grade.js'
import { turfAt } from './turfPlan.js'
import { thoroughbred } from './thoroughbred.js'
import { touchDown } from './stride.js'
import { raceSignal, hoofbeat } from './audio.js'
import { season, selection } from './horsePlan.js'
import { lineUp, advanceRide, changeSilks } from './horseRacing.js'
import { courseDay } from './stalls.js'
import { racecard } from './ridingHud.js'
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const approach = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k))
const ease = (a) => {
  a = clamp(a, 0, 1)
  return a * a * (3 - 2 * a)
}
const racingLine = (x, z) => relief(x, z) + (turfAt(x, z) ? 0.159 : 0.018)
function divots(parent) {
  const n = mobile ? 52 : 156
  const particles = Array.from({ length: n }, () => ({ life: 0 }))
  const geometry = new T.InstancedMesh(cube, mat(0xffffff), n)
  geometry.frustumCulled = false
  const dummy = new T.Object3D(),
    colour = new T.Color()
  parent.add(geometry)
  let next = 0
  const tints = [0x433222, 0x74512f, 0x6a7a37, 0x5a733c, 0x92724a]
  return {
    clear() {
      for (const b of particles) b.life = 0
    },
    kick(p, i) {
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle)
      for (let j = 0; j < (mobile ? 2 : 4); j++) {
        const b = particles[next++ % n]
        const side = i % 2 ? 0.19 : -0.19,
          u = i < 2 ? 1.16 : 0.019
        const v = -2.63 - 2.96 * Math.random(),
          dv = (Math.random() - 0.5) * 2.6
        Object.assign(b, {
          x: p.x - s * u + c * side,
          z: p.z + c * u + s * side,
          y: p.y + 0.122,
          vx: v * s + dv * c,
          vz: dv * s - v * c,
          vy: Math.random() * 2.57 + 1.15,
          size: 0.026 + 0.04 * Math.random(),
          life: 0.34 + 0.17 * Math.random(),
          tint: tints[next % tints.length],
        })
      }
    },
    draw(dt) {
      let count = 0
      for (const b of particles) {
        if (b.life <= 0) continue
        b.life -= dt
        b.x += dt * b.vx
        b.z += dt * b.vz
        b.y += dt * b.vy
        b.vy -= dt * 11.6
        dummy.position.set(b.x, b.y, b.z)
        dummy.rotation.set(b.vx + 17 * b.life, b.vz + 22 * b.life, b.y * 3)
        const size = b.size * clamp(b.life * 11, 0, 1)
        dummy.scale.set(size, size * 0.65, size * 1.741)
        dummy.updateMatrix()
        geometry.setMatrixAt(count, dummy.matrix)
        geometry.setColorAt(count++, colour.set(b.tint))
      }
      geometry.count = count
      if (count) {
        geometry.instanceMatrix.needsUpdate = true
        geometry.instanceColor.needsUpdate = true
      }
    },
  }
}
export function raceDay(scene, state, driver, plan, street, collide) {
  const ui = racecard(plan)
  const node = group(scene),
    pos = driver.g.position
  const floor = plan.length ? racingLine : street
  const course = plan.length ? courseDay(node, plan, floor) : null
  const turf = divots(node)
  const cast = []
  let run,
    spin = 0,
    tilt = 0,
    yaw = 0,
    follow = 0,
    drift = 0,
    clock = 0,
    look = 0
  function place(dt) {
    const { p, field } = run
    pos.set(p.x, p.y, p.z)
    driver.g.rotation.y = -p.angle
    for (const q of field) {
      const actor = (cast[q.box] ??= { shade: shadow(node, 1.858, 3.949) })
      // Switch to a riderless body under the helmet camera.
      const onboard = q.human && run.view === 1
      if (actor.style !== q.style || actor.bare !== onboard) {
        actor.horse?.removeFromParent()
        actor.horse?.release()
        actor.horse = thoroughbred(q.style, !onboard, safe || !q.human)
        actor.style = q.style
        actor.bare = onboard
        actor.last = q.phase
        node.add(actor.horse)
      }
      const { horse, shade } = actor
      const dist = Math.hypot(p.x - q.x, p.z - q.z)
      shade.visible = horse.visible = dist < (mobile ? 104 : 281)
      if (!horse.visible) continue
      horse.position.set(q.x, q.y, q.z)
      horse.rotation.set(q.pitch, -q.angle, q.bank, 'YXZ')
      shade.position.set(q.x, q.ground + 0.042, q.z)
      shade.rotation.set(q.slope, -q.angle, q.camber, 'YXZ')
      horse.stride(q.phase, q.speed, state.time, q.effort, q.lean, ease(q.lift / 0.974))
      if (q.speed > 0.45 && !q.arc && dist < 28) {
        const pace = Math.min(q.speed / 20, 1)
        for (let i = 0; i < 4; i++) {
          const phase = touchDown(q.speed, i >= 2, !!(i % 2)) % 1
          const d = (q.phase - actor.last + 1) % 1
          if ((q.phase - phase + 1) % 1 >= d || d > 0.48) continue
          if (q.human || (!mobile && i % 2 === 1) || (q.box % 3 === 0 && i === 0))
            hoofbeat(i, pace, q.human ? 1 : 0.4 / (1 + dist * 0.231))
          if (q.speed > 8 && (q.human || (!safe && i < 2)) && (run.race || turfAt(q.x, q.z))) turf.kick(q, i)
        }
      }
      actor.last = q.phase
    }
    course?.(run)
    turf.draw(dt)
  }
  function reset() {
    run = lineUp(plan, selection(), floor)
    spin = tilt = drift = look = clock = 0
    yaw = run.p.angle
    follow = 1
    turf.clear()
    place(0)
  }
  function choose(d) {
    selection(changeSilks(run, d))
  }
  reset()
  return {
    get riding() {
      return run
    },
    name: plan.name,
    pod: true,
    input(k) {
      if (k === 'Space') run.newJump = true
      if (run.stage === 'ready') {
        if (k === 'KeyA' || k === 'ArrowLeft') choose(-1)
        if (k === 'KeyD' || k === 'ArrowRight') choose(1)
      }
    },
    key(k) {
      if (k === 'KeyE') return true
      if (k === 'KeyF' && (!run.race || run.stage === 'ready')) choose(1)
      if (k === 'KeyR') {
        state.epoch++
        reset()
      }
      if (k === 'KeyC' || (k === 'KeyF' && run.race && run.stage !== 'ready')) {
        run.view = (run.view + 1) % 3
        tilt = spin = 0
        look = 2.24
      }
    },
    look(dx, dy) {
      spin = wrap(spin + dx * 0.00671)
      tilt = clamp(tilt + dy * 0.00413, -0.478, 1.139)
      look = 2.93
    },
    step(keys, dt) {
      const { p, stage } = run
      const next = p.next
      advanceRide(run, keys, dt, floor, collide)
      if (stage !== run.stage) {
        if (run.stage === 'finished') run.record = season(plan, p.finish, run.rank === 1)
        raceSignal(run.stage === 'racing' || run.rank === 1)
      } else if (next !== p.next) raceSignal(run.hintTime > 0 && run.notice.startsWith('Clear'))
      clock += dt
      look -= dt
      if (look < 0 && p.speed > 1.3) {
        spin = approach(spin, 0, 2.096, dt)
        tilt = approach(tilt, 0, 2.096, dt)
      }
      yaw = wrap(yaw + wrap(p.angle - yaw) * (1 - Math.exp(-dt * 8.138)))
      if (run.race) follow = 1 - ease((run.time - 1.053) / 1.184)
      else if (p.speed > 0.53 || look > 0) follow = approach(follow, 0, 3.4, dt)
      drift = approach(drift, p.slope, 5.63, dt)
      place(dt)
      return ui.draw(run)
    },
    camera(cam) {
      driver.g.visible = false
      const { p, order, view, race } = run
      const back = state.keys.rear ? Math.PI : 0
      const portrait = clamp(1 - cam.aspect, 0, 1)
      const a = yaw + spin + back,
        v = p.speed / 20
      if (view === 1) {
        const s = Math.sin(p.angle),
          c = Math.cos(p.angle)
        cam.position.set(
          p.x + 0.515 * s,
          p.y + 2.347 - 0.164 * v + 0.032 * v * Math.cos(p.phase * 2 * Math.PI),
          p.z - 0.515 * c,
        )
        cam.lookAt(
          cam.position.x + Math.sin(a),
          cam.position.y + drift - 0.129 - tilt,
          cam.position.z - Math.cos(a),
        )
        cam.rotation.z += p.bank * 0.518
        cam.fov = 76 + 12 * portrait
      } else {
        const side = view === 2
        // Start in front of the stalls, then sweep round to the chase camera.
        const intro = side ? 0 : follow
        const orbit = side
          ? 1.68
          : race
            ? Math.PI + 0.292 * Math.cos(clock * 0.551)
            : -1.416 + 0.254 * Math.sin(clock * 0.396)
        const turn = a + intro * orbit + (side ? orbit : 0)
        const t = race && side ? clamp((order[0].s - p.s) * 0.227, 0, 3.516) : 0
        const s = Math.sin(turn),
          c = Math.cos(turn)
        const d = side
          ? 8.142 + portrait * 3.1 + t
          : ((6.17 + v * 0.936) * (1 - intro) + intro * (race ? 10.98 : 4.09)) * (1 + 0.645 * portrait)
        const h = clamp(
          tilt + (side ? 0.119 : 0.266 - 0.118 * intro) - drift * Math.cos(turn - yaw),
          -0.221,
          1.339,
        )
        const x = p.x - d * Math.cos(h) * s,
          z = p.z + d * Math.cos(h) * c
        const y = Math.max(p.y + 1.461 + d * Math.sin(h), relief(x, z) + 0.671)
        cam.position.set(x, y, z)
        const reach = side ? 1.493 + t : (1 - intro) * (1.63 + v * 1.3) + 0.241 * intro
        const center = race ? 0.793 * intro : 0
        cam.lookAt(
          p.x + reach * Math.sin(a) + center * Math.cos(a),
          p.y + 1.309 + drift * reach + 0.113 * intro,
          p.z - reach * Math.cos(a) + center * Math.sin(a),
        )
        cam.fov = side ? 46.9 + 10 * portrait : 51.8 + 8.314 * v + 12.76 * portrait
        cam.rotation.z += p.bank * 0.12
      }
      cam.updateProjectionMatrix()
    },
    leave() {
      const { p } = run
      for (const actor of cast) actor.horse.release()
      node.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        if (o.material?.userData.local) {
          o.material.map?.dispose()
          o.material.dispose()
        }
      })
      node.removeFromParent()
      ui.remove()
      return [p.x, p.z, p.angle, p.ground]
    },
  }
}
