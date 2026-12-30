import * as T from 'three'
import { showRider } from './motorbikes.js'
import { trafficCar } from './car.js'
import { dispatch, intercept } from './interceptPlan.js'
import { priorShift, bestKey, pounds } from './workPlan.js'

// One mesh per suspect model for this session. The body stays in the same
// contact solver as the driver, parked vehicles, moving traffic and trains.
export function intercepts(scene, state, announce, blocked, board) {
  const [amount, counter, clock, fill] = board.children
  const fleet = new Map()
  const arrow = new T.Mesh(new T.ConeGeometry(0.52, 0.806, 4), new T.MeshBasicMaterial({ color: 0xff9937 }))
  arrow.rotation.z = Math.PI
  arrow.visible = false
  scene.add(arrow)
  function start(job) {
    const { route } = job
    const c = (job.chase = dispatch(route))
    if (!fleet.has(route.slot)) fleet.set(route.slot, trafficCar(scene, route.slot))
    const t = c.car
    t.g = fleet.get(route.slot)
    t.occupied = true
    if (t.g.userData.spec.bike) showRider(t.g, true)
    t.g.visible = false
    state.beacons = true
    state.wp = { x: t.x, z: t.z, task: true, label: route.legs[0].title, guide: [route.legs[0].path[0], t] }
    board.dataset.call = 'standby'
    board.hidden = false
    announce(route.name, 'Follow the orange marker · Stay within 10 m')
  }
  function clear(c) {
    delete board.dataset.call
    c.car.g.visible = arrow.visible = state.beacons = false
  }
  function step(job, dt) {
    const { P } = state,
      { route, chase: c } = job
    const t = c.car
    if (c.outcome) {
      t.desired = t.turn = 0
      return
    }
    const before = t.index
    const seen = Math.hypot(P.x - t.x, P.z - t.z) < 17 && !blocked(P, t)
    const result = intercept(job, P, dt, state.keys, seen)
    const wp = state.wp
    wp.x = t.x
    wp.z = t.z
    if (t.index !== before) wp.guide = [...route.legs[0].path.slice(Math.max(0, t.index - 10), t.index), t]
    if (!result) return
    if (result === 'stop') {
      announce('Pulling over', 'Stay with the vehicle')
      return
    }
    c.outcome = result
    state.beacons = false
    if (result === 'lost') {
      announce('Target escaped', 'R  Try again  ·  E  Freeplay')
      return
    }
    const best = job.total > priorShift(route)
    if (best)
      try {
        localStorage.setItem(bestKey(route), String(job.total))
      } catch {}
    state.lastShift = { id: route.id, total: job.total, time: job.elapsed }
    announce(
      'Vehicle stopped  ·  ' + pounds(job.total),
      best ? 'New best  ·  R  Retry  ·  E  Leave' : 'R  Retry  ·  E  Leave',
    )
  }
  function draw(job) {
    const { chase: c, route } = job
    const p = c.car
    arrow.visible = !c.outcome && p.g.visible
    if (arrow.visible) {
      const dist = Math.hypot(p.x - state.P.x, p.z - state.P.z)
      const scale = Math.max(0.45, Math.min(2.85, dist * 0.034))
      arrow.position.set(
        p.x,
        p.y + p.g.userData.spec.height + 0.31 + scale * 0.68 + 0.135 * Math.sin(state.time * 4),
        p.z,
      )
      arrow.scale.setScalar(scale)
      arrow.rotation.y = state.time * 1.671
      arrow.material.color.set(c.visible ? 0x67f8c7 : 0xff9831)
    }
    const seconds = Math.floor(job.elapsed)
    clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    const caught = c.outcome === 'caught'
    const percent = Math.floor(job.progress * 100)
    fill.style.transform = 'scaleX(' + job.progress + ')'
    board.dataset.call = c.outcome || (c.closing ? 'close' : 'chase')
    amount.textContent = caught ? pounds(job.total) : c.outcome ? 'ESCAPED' : Math.round(c.metres) + ' m'
    counter.textContent = caught ? 'STOPPED' : c.coasting ? 'STOPPING' : percent + '%'
    job.hint = c.outcome
      ? 'R  Retry  ·  E  Leave'
      : c.coasting
        ? 'Vehicle pulling over'
        : !job.rolling
          ? 'Chase the ' + route.legs[0].title + '  ·  Stay within 10 m'
          : c.contact > 0.25
            ? 'Contact  ·  ' + percent + '%'
            : c.metres > 135
              ? 'Losing sight  ·  Catch up'
              : c.closing
                ? 'Stay close or make contact  ·  ' + percent + '%'
                : 'Intercept the ' + route.legs[0].title + '  ·  ' + Math.round(c.metres) + ' m'
  }
  return { start, step, draw, clear }
}
