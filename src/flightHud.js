import './flight.css'
import { Vector3 } from 'three'
import { clamp } from './art.js'
import { bearingError, distanceTo } from './rotor.js'
import { rotationSpeed, approachDistance } from './floatplane.js'
import { clock } from './flightPlan.js'
const text = (el, t) => {
  if (el.textContent !== t) el.textContent = t
}
const range = (d) => (d > 999 ? (d / 1000).toFixed(2) + ' km' : Math.round(d) + ' m')
export function instruments() {
  const hud = document.querySelector('#hud'),
    panel = document.createElement('div')
  const lift = document.querySelector('#touch [data-key=ShiftLeft]'),
    down = document.querySelector('#touch [data-key=Space]')
  const touch = matchMedia('(pointer: coarse)').matches
  const action = document.querySelector('#touch [data-key=KeyF]')
  const labels = [lift.textContent, down.textContent, action.getAttribute('aria-label')]
  lift.textContent = 'UP'
  down.textContent = 'DOWN'
  document.body.classList.add('flying')
  panel.id = 'flight'
  panel.innerHTML =
    '<div class="fPlate"><i></i><b></b><span></span><time></time><em></em></div>' +
    '<div class="fRead"><span></span><b></b><b></b><small>MPH</small><small>AGL · m</small></div>' +
    '<div class="reticle" hidden><b></b><i></i></div>' +
    '<div class="fWin" hidden><b></b><small></small></div>'
  hud.appendChild(panel)
  const [plate, meter, pin, win] = panel.children
  const [pointer, title, detail, time, bar] = plate.children
  const [direction, speed, altitude] = meter.children
  const v = new Vector3()
  function aim(cam, run) {
    const { p, stage, current: q } = run
    if (!q || run.tracking || run.drop) {
      pin.hidden = true
      return
    }
    const gate = stage === 'gates',
      dist = distanceTo(p, q)
    cam.updateMatrixWorld()
    v.set(q.x, q.y + (gate ? q.r + 7 : stage === 'return' ? 7 : 4), q.z).project(cam)
    if (
      v.z >= 1 ||
      v.z < -1 ||
      !Number.isFinite(v.x + v.y) ||
      dist < (gate ? 47 : 28) ||
      (run.progress > 0 && stage === 'rescue')
    ) {
      pin.hidden = true
      return
    }
    pin.hidden = false
    const x = clamp(50 + v.x * 50, 11, 89)
    let y = clamp(44 - v.y * 50, innerWidth < 640 ? 23 : 19, 68)
    if (run.view === 0 && Math.abs(x - 50) < (innerWidth < 520 ? 29 : 13) && y > 31 && y < 64)
      y = innerWidth < 640 ? 30 : 27
    pin.style.left = x.toFixed(2) + '%'
    pin.style.top = y.toFixed(2) + '%'
    const off = gate ? q.y - p.y : 0
    text(
      pin.firstChild,
      Math.abs(off) > q.r * 0.72 ? (off > 0 ? '↑ ' : '↓ ') + Math.round(Math.abs(off)) + ' m' : range(dist),
    )
  }
  function draw(run, age = 0) {
    const { p, stage, current: q, plan } = run
    const dir = (Math.round((180 / Math.PI) * p.angle) + 360) % 360
    const heading = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(dir / 45) % 8]
    text(speed, Math.round(p.speed * 2.23694) + '')
    text(altitude, Math.round(p.radar) + '')
    text(direction, heading + ' ' + String(dir).padStart(3, '0') + '°')
    pointer.style.transform = 'rotate(' + (q ? bearingError(p, q) : -p.angle).toFixed(4) + 'rad)'
    text(
      time,
      run.won
        ? clock(run.time)
        : stage === 'free'
          ? Math.max(0, Math.round(p.y + 9.16)) + ' m'
          : clock(run.elapsed),
    )
    let label = plan.name,
      sub,
      progress = 0,
      hint = ''
    const view = touch ? 'C  View  ·  E  Exit' : 'C  View  ·  Drag to look  ·  E  Exit'
    const lift = touch ? 'UP / DOWN' : 'Shift / Space'
    const ready = stage === 'mail' && run.window === 'ready'
    panel.classList.toggle('dropReady', ready)
    const actionLabel =
      stage === 'mail'
        ? run.drop
          ? 'Hold to follow parcel'
          : 'Drop parcel'
        : p.plane
          ? p.landed && plan.mode === 'free'
            ? 'Next seaplane destination'
            : 'Aileron roll'
          : 'Hover assist'
    if (action.getAttribute('aria-label') !== actionLabel) action.setAttribute('aria-label', actionLabel)
    const near = !p.plane && q && stage !== 'gates' && distanceTo(p, q) <= 115
    panel.classList.toggle('canLock', !!near || ready)
    win.hidden = !run.won || age > 5.83
    if (run.won) {
      text(
        win.firstChild,
        plan.mode === 'rescue'
          ? 'Rescue complete'
          : plan.mode === 'mail'
            ? 'Air Mail delivered'
            : 'Course complete',
      )
      text(
        win.lastChild,
        (run.record ? 'New best  ·  ' : '') + clock(run.time) + '  ·  R  Replay  ·  E  Leave',
      )
    }
    if (stage === 'free') {
      sub = run.won ? (run.record ? 'Personal best' : 'Finish time') : 'Altitude above sea'
      hint = run.won ? 'Continue flying  ·  R  Restart  ·  E  Exit' : lift + '  Altitude  ·  ' + view
    } else if (stage === 'gates') {
      sub = 'Gate ' + (run.index + 1) + ' / ' + plan.route.length + ' · ' + range(distanceTo(p, q))
      progress = run.index / plan.route.length
      hint = run.flash
        ? 'Gate cleared  ·  ' + run.index + ' / ' + plan.route.length
        : lift + '  Altitude  ·  Fly through the rings'
    } else if (stage === 'mail') {
      const n = run.index + 1
      const zone = n + ' / ' + plan.route.length + ' · '
      label = q.title
      progress = run.index / plan.route.length
      sub = zone + range(run.reach)
      if (run.drop) {
        label = run.tracking ? 'Parcel cam' : 'Chute open'
        sub = zone + 'Splash in ' + Math.max(0, run.drop.time - run.drop.age).toFixed(1) + ' s'
        progress += run.drop.age / run.drop.time / plan.route.length
        hint = run.tracking ? 'Release F to follow plane' : 'Hold F to follow parcel'
      } else if (ready) {
        label = 'F   Drop parcel'
        sub = zone + Math.round(run.aim.error) + ' m from centre'
        hint = 'Press F now · Hold to follow'
        progress += (1 - run.aim.error / q.r) / plan.route.length
      } else if (run.flash) {
        hint = 'Delivered · ' + Math.round(run.precision.at(-1)) + ' m from centre'
      } else if (run.window === 'high') hint = (touch ? 'DOWN' : 'Space') + '  Descend below 90 m'
      else if (run.window === 'low') hint = (touch ? 'UP' : 'Shift') + '  Climb above 10 m'
      else if (run.window === 'miss') hint = 'Circle back · Aim for the buoys'
      else if (run.cue) hint = 'Wait for the green drop cue'
      else hint = run.reach < 480 ? 'F when green · Aim for the circle' : 'Fly at 10–90 m · F when green'
    } else if (stage === 'landing') {
      label = 'Splashdown'
      const d = distanceTo(p, q)
      const land = touch ? '↓' : 'S'
      const aligned = Math.abs(bearingError(p, q)) < 0.54 || d < q.r
      const begin = approachDistance(p)
      sub = 'Land in the ring · ' + range(d)
      if (p.landed) hint = (touch ? '↑' : 'W') + '  Taxi to the buoys'
      else if (!aligned) hint = 'Turn towards the buoys'
      else if (d < begin + q.r * 0.7) {
        label = 'Hold ' + land + ' to land'
        hint = 'Keep the wings level'
      } else hint = 'Slow down with ' + land + ' near the buoys'
      if (run.flash && run.precision.length)
        hint = 'Delivered · ' + Math.round(run.precision.at(-1)) + ' m from centre'
      progress = 1
    } else {
      const returning = stage === 'return'
      label = returning ? 'Royal Sussex' : q.title
      sub = (returning ? 'Helipad' : 'Rescue') + '  ·  ' + range(distanceTo(p, q))
      progress = returning ? Math.min(1, 1 - distanceTo(p, q) / (plan.distance * 0.5)) : run.progress
      if (near)
        hint = run.assisted
          ? returning
            ? 'Landing  ·  F  Cancel'
            : run.progress
              ? 'Winching  ·  ' + Math.round(100 * run.progress) + '%'
              : 'Finding hover  ·  F  Cancel'
          : returning
            ? 'F  Land on the pad'
            : 'F  Hold hover and winch'
      else
        hint = run.flash
          ? returning
            ? 'Survivor aboard  ·  Fly back to the helipad'
            : 'Fly to within 115 m'
          : (touch ? '↑  Fly' : 'W  Fly') + '  ·  ' + lift + '  Altitude  ·  E  Exit'
    }
    if (p.plane) {
      const throttle = touch ? '↑' : 'W',
        slow = touch ? '↓' : 'S',
        bank = touch ? '‹  ›' : 'A / D'
      if (stage === 'free' && !run.won) {
        label = 'Kestrel 07'
        sub = p.landed
          ? p.speed < 1
            ? 'On the water'
            : p.speed < 15
              ? 'Taxi'
              : 'Takeoff run'
          : p.guard
            ? 'Terrain ahead'
            : p.rollDir
              ? 'Aileron roll'
              : p.vy > 2
                ? 'Climbing'
                : p.vy < -2
                  ? 'Descending'
                  : 'Cruise'
        progress = p.landed ? p.speed / rotationSpeed : p.collective
        hint = lift + '  Pitch  ·  ' + slow + '  Land  ·  F  Roll  ·  C  View  ·  E  Exit'
      }
      if (stage === 'gates' && !run.flash) hint = bank + '  Bank  ·  ' + lift + '  Pitch  ·  C  View'
      if (p.landed && stage !== 'landing' && !run.won)
        hint = throttle + '  Take off  ·  ' + bank + '  Steer  ·  C  View  ·  E  Exit'
      if (p.touchdown > 0.1 && !run.won) hint = 'Touchdown  ·  ' + throttle + '  Take off  ·  E  Exit'
      if (stage === 'free' && !run.won) {
        const local = run.near
        if (p.landed) {
          label = q?.title || run.ashore?.title || 'Kestrel 07'
          sub = q ? 'Fly · ' + range(run.reach) : p.speed > 1 ? 'Taxi' : 'On the water'
          hint = throttle + '  Take off  ·  F  Destination  ·  E  ' + (run.ashore ? 'Ashore' : 'Exit')
        } else if (q || (local && !p.climbOut && p.vy < -1)) {
          const port = q || local
          const d = distanceTo(p, port)
          const ahead = Math.abs(bearingError(p, port)) < 0.7
          label = port.title
          sub = 'Water stop · ' + range(d)
          hint =
            ahead && d < approachDistance(p) + port.r * 0.72
              ? 'Hold ' + slow + ' to land inside the buoys'
              : lift + '  Pitch  ·  ' + slow + '  Land  ·  F  Roll'
        }
      }
      if (p.guard && p.landed) hint = bank + '  Turn towards open water'
      if (run.rollHint) hint = 'Roll above 24 m at 72 mph or faster'
    }
    text(title, label)
    text(detail, sub)
    bar.style.transform = 'scaleX(' + clamp(progress, 0, 1) + ')'
    if (p.limit) return 'Map edge  ·  Turn back'
    if (p.plane) return hint
    if (!p.rolling)
      return !p.started
        ? touch
          ? '↑  Take off  ·  ‹ ›  Turn  ·  C  View'
          : 'W  Take off  ·  A / D  Turn  ·  Shift / Space  Altitude'
        : 'Hold ' + (touch ? '↑' : 'W') + ' to lift off'
    return hint
  }
  function remove() {
    panel.remove()
    document.body.classList.remove('flying')
    if (labels[2] === null) action.removeAttribute('aria-label')
    else action.setAttribute('aria-label', labels[2])
    down.textContent = labels[1]
    lift.textContent = labels[0]
  }
  return { draw, aim, remove }
}
