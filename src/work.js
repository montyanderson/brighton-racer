import * as T from 'three'
import { intercepts } from './intercept.js'
import { transfer } from './transfer.js'
import { character } from './people.js'
import { towRig } from './towRig.js'
import { fireRig } from './fireRig.js'
import { fireField } from './fireControl.js'
import { nearest } from './streets.js'
import { drivingSurface, swell } from './surface.js'
import { bringHome, beginRescue, rescueHint } from './garageRuns.js'
import { advanceWork, bestKey, priorShift, newWork, pounds } from './workPlan.js'
import { group, mesh, cube, tau, clamp } from './art.js'

// A small reusable passenger rig. Its pose is independent of the ambient
// crowd so it can walk to the door while the car is parked at a stop.
function customer(parent, kit = null) {
  const person = character(false, kit),
    batches = new Map()
  const fabric = new T.MeshLambertMaterial()
  for (const part of person.parts) {
    if (!batches.has(part.geo)) batches.set(part.geo, [])
    batches.get(part.geo).push(part)
  }
  for (const [geo, parts] of batches) {
    const m = (parts.mesh = new T.InstancedMesh(geo, fabric, parts.length))
    m.castShadow = m.receiveShadow = true
    m.frustumCulled = false
    m.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parent.add(m)
    for (let i = 0; i < parts.length; i++) m.setColorAt(i, parts[i].color)
  }
  return (x, y, z, a, walk, swim, t, dt) => {
    person.g.position.set(x, y, z)
    person.g.rotation.y = -a
    person.animate(walk ? 1.63 * dt : 0, dt)
    person.reach(0)
    if (kit?.medic) {
      for (const arm of person.limbs) {
        arm.shoulder.rotation.x = 0.495
        arm.elbow.rotation.x = 1.064
      }
    } else if (!walk) {
      person.limbs[1].shoulder.rotation.x = 2.59 + 0.19 * Math.sin(t * 4)
      person.limbs[1].elbow.rotation.x = 0.52 * Math.sin(t * 6)
      if (swim) person.limbs[0].shoulder.rotation.x = 1.52 + 0.37 * Math.sin(t * 5.4)
    }
    person.g.updateMatrixWorld()
    for (const parts of batches.values()) {
      for (let i = 0; i < parts.length; i++) parts.mesh.setMatrixAt(i, parts[i].node.matrixWorld)
      parts.mesh.instanceMatrix.needsUpdate = true
    }
  }
}
function destination(scene) {
  const root = group(scene),
    flag = group(root),
    align = group(root),
    person = group(root),
    tube = group(root),
    parcel = group(root)
  const paint = new T.MeshBasicMaterial({ color: 0xffd345, side: T.DoubleSide })
  const edge = new T.MeshBasicMaterial({ color: 0x192639 })
  const shape = new T.ConeGeometry(0.915, 1.12, 4)
  for (const [m, b, h] of [
    [edge, 1.13, 0.138],
    [paint, 1, 0],
  ]) {
    const arrow = mesh(flag, shape, m, 0, h, 0, b, b, b, false)
    arrow.rotation.z = Math.PI
  }
  const n = 72,
    ring = new T.RingGeometry(0.971, 1, n).rotateX(-Math.PI * 0.5)
  const band = new T.Mesh(ring, paint)
  band.frustumCulled = false
  root.add(band)
  for (const [x, z, length, width, a] of [
    [0, 0, 2.42, 0.26, 0],
    [-0.36, -0.86, 1.26, 0.26, -0.74],
    [0.36, -0.86, 1.26, 0.26, 0.74],
  ]) {
    mesh(align, cube, paint, x, 0, z, width, 0.037, length, false).rotation.y = a
  }
  const waiting = customer(person)
  const buoy = new T.TorusGeometry(0.434, 0.097, 9, 32)
  mesh(tube, buoy, 0xf45320, 0, 0, 0, 1, 1, 1, false).rotation.x = Math.PI / 2
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI * 0.5
    const tab = mesh(
      tube,
      cube,
      0xfff7df,
      0.436 * Math.cos(a),
      0,
      0.436 * Math.sin(a),
      0.205,
      0.213,
      0.179,
      false,
    )
    tab.rotation.y = -a
  }
  for (let j = 0; j < 2; j++) {
    mesh(parcel, cube, 0xc69550, 0, 0.16 + j * 0.31, 0, 0.488 - j * 0.085, 0.298, 0.42)
    mesh(parcel, cube, 0xffdb90, 0, 0.16 + j * 0.31, 0, 0.097, 0.305, 0.431)
  }
  let customerX, customerZ, customerY, crew
  function move(leg, route) {
    const { x, z, angle } = leg
    if (route.medic) crew ??= transfer(scene, customer)
    const road = nearest(x, z, true)
    const offset = Math.max(
      1.93,
      Math.min(7.48, (road.width || 6) * 0.51 + 0.72 - Math.hypot(x - road.x, z - road.z)),
    )
    customerX = route.sea ? x : x - Math.cos(angle) * offset
    customerZ = route.sea ? z : z - Math.sin(angle) * offset
    if (route.supper) {
      const side = leg.title === 'Cineworld' ? 1 : -1
      customerX = x - side * Math.cos(angle) * 2.96
      customerZ = z - side * Math.sin(angle) * 2.96
    }
    align.visible = !!(route.tow && leg.pick)
    if (align.visible) {
      const h = (k) => drivingSurface(x + k * Math.sin(angle), z - k * Math.cos(angle), 0, false)
      align.position.set(x, h(2.6) + 0.223, z)
      align.rotation.set(Math.atan2(h(4) - h(1), 3), -angle, 0, 'YXZ')
      align.translateZ(-2.6)
      align.position.y = h(2.6) + 0.223
    }
    customerY = drivingSurface(customerX, customerZ, 0, false)
    const v = ring.attributes.position
    for (let j = 0; j <= n; j++) {
      const a = (tau * j) / n
      for (let k = 0; k < 2; k++) {
        const r = route.radius - 0.245 * (1 - k)
        const u = x + Math.cos(a) * r,
          w = z + Math.sin(a) * r
        const y = drivingSurface(u, w, 0, false) + 0.207
        v.setXYZ(j + k * (n + 1), u, route.sea ? Math.max(-8.81, y) : y, w)
      }
    }
    v.needsUpdate = true
  }
  function draw(run, p, time, dt, wet, car) {
    const route = run.route,
      l = route.legs[run.index]
    const gap = Math.hypot(l.x - p.x, l.z - p.z)
    if (route.medic) crew.draw(run, p, car, dt, time, customerX, customerZ)
    root.visible = gap < 175
    if (!root.visible) return
    const swim = route.sea && l.pick
    const y = swim ? swell(l.x, l.z, time, wet) : drivingSurface(l.x, l.z, time, wet)
    flag.position.set(l.x, y + 3.85 + 0.187 * Math.sin(time * 3.2), l.z)
    flag.rotation.y = time * 1.65
    flag.scale.setScalar(1 + Math.min(1.3, gap / 61))
    paint.color.set(run.progress > 0 ? 0x55ffc8 : 0xffd345)
    band.visible = !run.spray
    flag.visible = !(route.site && gap < 13) && band.visible && !(route.medic && run.progress > 0)
    align.visible = !!(route.tow && l.pick && !run.progress)
    person.visible =
      !route.site && !route.medic && !route.tow && !route.fire && gap < 66 && !(route.supper && run.index < 2)
    parcel.visible = tube.visible = false
    if (!person.visible) return
    const door = route.bus ? 1.45 : 1.284
    const forward = route.bus ? 3.862 : 0
    const u = clamp(run.progress * 1.24, 0, 1)
    const boarding = l.pick || route.bus
    const ease = boarding ? u : 1 - u
    const collect = boarding ? u < 1 : u > 0.021
    person.visible = collect
    const dx = p.x + Math.sin(p.angle) * forward - customerX,
      dz = p.z - Math.cos(p.angle) * forward - customerZ
    const side = route.bus ? -1 : Math.sign(-dx * Math.cos(p.angle) - dz * Math.sin(p.angle)) || -1
    const x = customerX + (dx + side * door * Math.cos(p.angle)) * ease
    const z = customerZ + (dz + side * door * Math.sin(p.angle)) * ease
    const a = Math.atan2(dx, -dz) + (boarding ? 0 : Math.PI)
    const level = swim ? y - 1.267 : customerY + ease * (p.y - customerY)
    waiting(x, level, z, a, u > 0, swim, time, dt)
    tube.visible = swim && collect
    if (tube.visible) tube.position.set(x, y + 0.047, z)
    parcel.visible = route.delivery || route.supper
    if (parcel.visible) parcel.position.set(customerX + 0.512, customerY, customerZ)
  }
  return {
    move,
    draw,
    hide() {
      crew?.hide()
      root.visible = false
    },
  }
}
export function drivingJobs(scene, state, announce, vehicle, camera, blocked) {
  let marker, rig, rescue
  const board = document.createElement('div')
  board.id = 'shift'
  board.hidden = true
  board.innerHTML = '<b></b><span></span><time></time><i></i>'
  const [amount, counter, clock, fill] = board.children
  document.querySelector('#hud').appendChild(board)
  const chases = intercepts(scene, state, announce, blocked, board)
  function clear() {
    state.freight.clear()
    if (state.work?.route.medic) {
      state.beacons = false
      delete board.dataset.medic
    }
    if (state.work?.chase) chases.clear(state.work.chase)
    if (state.work?.route.bus) vehicle(state.work.route.vehicle, false)
    document.body.classList.remove('pumping')
    state.tow?.dispose()
    state.tow = null
    marker?.hide()
    rig?.hide()
    board.hidden = true
    if (state.wp?.task) state.wp = null
    state.work = null
    rescue = null
  }
  function next() {
    const { route, index } = state.work
    const leg = route.legs[index]
    state.wp = { x: leg.x, z: leg.z, task: true, water: route.sea, label: leg.title, guide: leg.path }
    if (route.tow && leg.pick) state.tow = towRig(scene, leg, (x, z) => drivingSurface(x, z, 0, false))
    if (route.fire) state.work.field = fireField(leg.fire, (x, z) => drivingSurface(x, z, 0, false))
    marker.move(leg, route)
    counter.textContent = index + 1 + ' / ' + route.legs.length
  }
  function start(route) {
    if (state.job) return
    state.coast(['trial', route.name, ...route.start])
    const car = vehicle(route.vehicle, true)
    if (route.freight) {
      board.hidden = false
      return state.freight.start(route, car)
    }
    if (route.intercept) return chases.start((state.work = newWork(route)))
    marker ??= destination(scene)
    if (route.fire) rig ??= fireRig(scene, state, camera)
    state.work = newWork(route)
    if (route.site) {
      rescue = car
      beginRescue(state.work, state.P, rescue)
    }
    if (route.medic) {
      state.beacons = true
      board.dataset.medic = 'call'
    }
    next()
    board.hidden = false
    announce(
      route.name,
      route.site
        ? 'Ease off to cool down  ·  Park in the open bay'
        : route.medic
          ? 'Stop for the crew  ·  Take the patient to A&E'
          : route.tow
            ? 'Stop facing the road arrow  ·  Hold still to hook up'
            : route.fire
              ? 'Follow the route  ·  Stop to fight each fire'
              : route.vehicle === 'voyager'
                ? 'C twice for the top deck  ·  Stop in the circles'
                : 'Stop in each circle  ·  E to quit',
    )
  }
  function step(dt) {
    if (state.freight.step(dt)) return clear()
    const run = state.work
    if (!run || run.route.freight) return
    const { route } = run
    if (state.P.walk || state.shop || state.ride || !state.wp?.task) return clear()
    if (run.chase) return chases.step(run, dt)
    const spraying = !!run.spray
    const result = route.site
      ? bringHome(run, state.P, dt, rescue)
      : advanceWork(run, state.P, dt, state.keys)
    if (route.tow) {
      const t = state.tow
      if (!t.hooked) {
        t.winch = run.progress
        if (result) {
          t.hooked = t.snap = true
          t.winch = 1
        }
      } else t.release = run.progress
    }
    if (spraying !== !!run.spray) {
      for (const code of ['w', 's', 'a', 'd', 'brake', 'boost', 'rear']) state.keys[code] = false
      document.body.classList.toggle('pumping', !!run.spray)
    }
    if (!result) return
    if (result.done) {
      const best = run.total > priorShift(route)
      if (best)
        try {
          localStorage.setItem(bestKey(route), String(run.total))
        } catch {}
      state.lastShift = {
        id: route.id,
        total: run.total,
        time: run.elapsed,
        ...(route.medic ? { comfort: run.comfort } : {}),
        ...(route.site ? { overheat: run.overheat } : {}),
      }
      clear()
      announce(
        route.name + '  ·  ' + pounds(run.total),
        route.site
          ? 'Repairs complete' + (best ? '  ·  New best' : '')
          : route.medic
            ? 'Handover complete  ·  ' +
              Math.round(run.comfort * 100) +
              '% comfort' +
              (best ? '  ·  New best' : '')
            : best
              ? 'New best  ·  Shift complete'
              : 'Shift complete',
      )
    } else {
      next()
      if (route.medic) return announce('Patient on board', 'Keep the ride smooth  ·  Follow the line to A&E')
      announce('+' + pounds(result.pay), route.legs[run.index].action + '  ·  ' + state.wp.label)
    }
  }
  function draw(dt, wet, car) {
    const run = state.work
    state.freight.draw(run?.route.freight ? run : null, board)
    if (!run || run.route.freight) return
    if (run.chase) return chases.draw(run)
    marker.draw(run, state.P, state.time, dt, wet, car)
    state.tow?.draw(state.P, state.time)
    if (run.route.fire) rig.draw(run, state.P, state.time)
    const seconds = Math.floor(run.elapsed)
    amount.textContent = pounds(run.estimate ?? run.total)
    clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    fill.style.transform = 'scaleX(' + run.progress + ')'
    const l = run.route.legs[run.index]
    const metres = state.wp.remaining ?? Math.round(Math.hypot(state.P.x - l.x, state.P.z - l.z))
    if (run.route.site) {
      const f = rescue.wear.faults
      counter.textContent = f?.hot ? 'HOT' : Math.round((f?.heat || 0) * 100) + '% HEAT'
      run.hint = rescueHint(run, metres, f?.hot)
      return
    }
    if (run.route.medic) {
      const care = Math.round(run.comfort * 100)
      board.dataset.medic = run.warning ? 'rough' : l.pick ? 'call' : 'transfer'
      counter.textContent = l.pick ? 'CALL' : care + '% COMFORT'
      run.hint =
        run.progress > 0
          ? (l.pick ? 'Loading' : 'Handover') + '  ·  ' + Math.floor(run.progress * 100) + '%'
          : run.near
            ? 'Brake to a stop'
            : run.warning
              ? 'Steady  ·  Ease off the controls'
              : l.pick
                ? 'Respond  ·  ' + l.title + '  ·  ' + metres + ' m'
                : 'Royal Sussex A&E  ·  ' + metres + ' m'
      return
    }
    run.hint = run.misaligned
      ? 'Turn around  ·  Follow the arrow'
      : run.route.tow && run.progress
        ? (l.pick ? 'Winching' : 'Lowering') + '  ·  ' + Math.floor(run.progress * 100) + '%'
        : run.spray
          ? run.spray.finished
            ? 'Fire out'
            : matchMedia('(pointer:coarse)').matches
              ? 'Hold and drag to spray'
              : 'Hold mouse to spray  ·  WASD + Space'
          : run.near
            ? run.progress > 0
              ? 'Hold still  ·  ' + Math.floor(run.progress * 100) + '%'
              : 'Brake to a stop'
            : l.action + '  ·  ' + l.title + '  ·  ' + metres + ' m'
  }
  return { start, step, draw, clear, view: () => rig?.view(), point: (x, y, down) => rig?.point(x, y, down) }
}
