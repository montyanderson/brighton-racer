import { drivingSurface } from '../surface.js'
import { storageCeiling, bay, exit } from '../freshfield/plan.js'
import { storage } from '../centre/plan.js'
import { priorShift, pounds, bestKey, newWork } from '../workPlan.js'
import {
  freight,
  gauge,
  command,
  signal,
  deliveries,
  startHoist,
  operate,
  moveHoist,
  freshLoad,
  dock,
  point,
  reach,
} from './plan.js'
import { pallet, trestle, targetMarker, carry, loadView } from './cargo.js'
import './shift.css'

const ground = (x, z) => drivingSurface(x, z, 0, false)
const pad = deliveries[0].tasks[0].pick
function panel() {
  const rack = document.createElement('div')
  rack.id = 'loading'
  rack.hidden = true
  rack.innerHTML = `<i data-key="BracketLeft" aria-label="Lower forks" title="Hold [ to lower"><svg viewBox="0 0 24 24"><path d="M5 8l7 7 7-7"/></svg></i>
 <button type="button" data-key="KeyO" aria-label="Operate forks" title="O · Operate forks"><span></span><b></b><small></small></button>
 <i data-key="BracketRight" aria-label="Raise forks" title="Hold ] to raise"><svg viewBox="0 0 24 24"><path d="M5 16l7-7 7 7"/></svg></i>`
  document.querySelector('#hud').append(rack)
  const [a, b, c] = rack.querySelector('button').children
  const change = (el, s) => {
    if (el.textContent !== s) el.textContent = s
  }
  function update(h, p, spec) {
    const q = gauge(h, p, spec)
    const action = command(h, q)
    change(a, action)
    change(b, h.height.toFixed(2) + ' m')
    change(
      c,
      h.stress > 0.22
        ? 'Unstable'
        : h.carrying
          ? Math.round(freight[h.load.kind].mass * 1000) + ' kg'
          : 'Forks',
    )
    const mode = h.stress > 0.22 ? 'risk' : q?.ready ? 'ready' : h.carrying ? 'load' : ''
    if (rack.dataset.status !== mode) rack.dataset.status = mode
  }
  return { rack, update }
}
export function cargoWork(scene, state, vehicle, announce, resolveWorld) {
  const { P, keys } = state
  const { rack, update } = panel()
  let h, truck, load, marker, stand, lastGoal, lastLabel
  function hide() {
    marker?.dispose()
    load?.removeFromParent()
    stand?.removeFromParent()
    lastGoal = marker = load = stand = null
    if (truck) carry(truck.root, 0)
    P.cargoId = P.payload = P.hoist = 0
    state.forkHelp = ''
  }
  function clear() {
    hide()
    if (truck) truck.root.carriage.pose(0)
    truck = h = null
    rack.hidden = true
    keys.liftDown = keys.liftUp = false
  }
  function next(run) {
    hide()
    h = startHoist()
    const task = run.route.tasks[run.index]
    h.load = freshLoad(task.kind, task.pick, ground)
    h.destination = task.put
    if (task.put.level > 0) {
      stand = trestle(scene, task.put.level)
      stand.position.set(task.put.x, ground(task.put.x, task.put.z), task.put.z)
      stand.rotation.y = -task.put.a
    }
    run.seconds = 0
    run.damage = P.damage
    guide(run)
  }
  function guide(run) {
    const goal = h.carrying ? h.destination : h.load
    if (!goal || goal.loose || (lastGoal === goal && lastLabel === h.carrying)) return
    lastLabel = h.carrying
    lastGoal = goal
    const path = [{ x: P.x, z: P.z }]
    if (run.index === 1 && h.carrying) path.push(dock(bay, storage.local(goal.x, goal.z)[1]))
    if (run.index === 2 && !h.carrying) path.push(dock(exit, storage.local(P.x, P.z)[1]))
    path.push(goal)
    const label = h.carrying ? 'Unload' : 'Collect'
    state.wp = {
      x: goal.x,
      z: goal.z,
      task: true,
      guide: path,
      label: label + ' · ' + freight[h.load.kind].name,
    }
  }
  function start(route, car) {
    clear()
    truck = car
    state.work = newWork(route)
    next(state.work)
    announce(
      route.name,
      matchMedia('(pointer:coarse)').matches
        ? 'Tap Lift at the pallet · C for fork view'
        : 'O to lift · C for fork view · E to quit',
    )
  }
  function activate() {
    if (!h || P.walk || !truck) return
    operate(h, P, truck.spec)
  }
  function transfer(run, dt) {
    if (!h.delivery) return
    run.progress = h.hold = Math.min(1, h.hold + dt * 1.34)
    if (h.hold < 1) return
    const task = run.route.tasks[run.index]
    const damage = Math.max(0, P.damage - run.damage)
    const pay = Math.round(
      Math.max(
        500,
        (run.route.vehicle === 'longshore' ? 1850 : 1250) +
          250 * h.precision +
          9 * Math.max(0, task.time - run.seconds) -
          damage * 16 -
          225 * h.slips,
      ),
    )
    run.total += pay
    run.index++
    if (run.index < run.route.tasks.length) {
      next(run)
      announce('+' + pounds(pay), 'Next · ' + freight[h.load.kind].name)
      return
    }
    const best = run.total > priorShift(run.route)
    if (best)
      try {
        localStorage.setItem(bestKey(run.route), String(run.total))
      } catch {}
    state.lastShift = { id: run.route.id, total: run.total, time: run.elapsed }
    announce(
      run.route.name + ' · ' + pounds(run.total),
      best ? 'New best · Shift complete' : 'Shift complete',
    )
    return true
  }
  function step(dt) {
    const car = vehicle()
    const run = state.work?.route.freight ? state.work : null
    if (car !== truck && truck) {
      clear()
      if (run) return true
    }
    if (!car.spec.forks) return !!run
    if (car !== truck) {
      truck = car
      h = startHoist()
    }
    if (!run && !h.load && Math.hypot(P.x - pad.x, P.z - pad.z) < 80) h.load = freshLoad(1, pad, ground)
    const { spec } = truck
    let limit = spec.forks
    // The height at the front of the load matters before the tyres
    // reach a lintel, especially when reversing out of the loading bay.
    if (Math.abs(P.x - 903) < 75 && Math.abs(P.z - 323) < 85) {
      const head = h.carrying ? freight[h.load.kind].height + 0.19 : 1.16
      for (const d of [-spec.axle, spec.halfLength, spec.halfLength + 2 * reach]) {
        const p = point(P, d)
        const ceiling = storageCeiling(p.x, p.z, P.y)
        if (ceiling != null) limit = Math.min(limit, ceiling - P.y - head - 0.154)
      }
    }
    moveHoist(h, P, spec, keys, dt, ground, limit)
    if (h.load?.loose) resolveWorld(h.load, 0.58)
    if (!run) return
    if (state.ride || state.shop || !state.wp?.task) return true
    if (P.speed > 0.15 || h.carrying) run.rolling = true
    if (run.rolling) {
      run.elapsed += dt
      run.seconds += dt
    }
    run.progress = h.carrying ? 0.5 : 0
    guide(run)
    return transfer(run, dt)
  }
  function draw(run, board) {
    if (!truck || !h) return
    const { root, spec } = truck
    const item = h.load
    root.carriage.pose(h.height, h.tilt, truck.body)
    carry(root, h.carrying ? item.kind : 0)
    loadView(root, !P.walk && P.mode === 1 && !keys.rear && !state.airShow.fade && !state.photo)
    rack.hidden = !!(
      P.walk ||
      state.ride ||
      state.shop ||
      state.trial ||
      state.job ||
      state.garage ||
      state.paused
    )
    if (!rack.hidden) update(h, P, spec)
    if (item && !h.carrying) {
      load ??= pallet(scene, item.kind)
      load.visible = Math.hypot(P.x - item.x, P.z - item.z) < 174
      if (load.visible) {
        load.position.set(item.x, item.y + 0.012, item.z)
        load.rotation.y = -item.a
      }
    } else if (load) load.visible = false
    const a = gauge(h, P, spec)
    if (a && !h.delivery && (run || a.distance < 21)) {
      marker ??= targetMarker(scene)
      marker.group.visible = true
      const floor = a.spot.y ?? ground(a.spot.x, a.spot.z) + a.level
      marker.pose(
        a.spot,
        floor,
        h.carrying ? 0.37 : freight[item.kind].height,
        h.carrying,
        a.ready,
        state.time,
      )
    } else if (marker) marker.group.visible = false
    const hint =
      !run && !h.carrying && a?.distance > 15 ? 'O · Operate forks  /  C · Fork view' : signal(h, P, spec)
    state.forkHelp = !run && !rack.hidden ? hint : ''
    if (!run) return
    const [amount, counter, timer, fill] = board.children
    amount.textContent = pounds(run.total)
    counter.textContent = run.index + 1 + ' / ' + run.route.tasks.length
    timer.textContent =
      Math.floor(run.elapsed / 60) + ':' + String(Math.floor(run.elapsed % 60)).padStart(2, '0')
    fill.style.transform = 'scaleX(' + run.progress + ')'
    run.hint = P.walk ? 'F · Return to the cab' : hint
  }
  return {
    photo() {
      if (truck) loadView(truck.root, false)
    },
    start,
    step,
    draw,
    activate,
    clear,
    get status() {
      return h
    },
  }
}
