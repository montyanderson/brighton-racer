import { scoreBoard, bestTime, remember } from './beachGames.js'
import { mobile } from './device.js'
import { v, clamp } from './art.js'
import { pool, water, laneZ, swim } from './lanesPlan.js'
import { chest } from './swimmers.js'
import { heat, advance, stroke, swimmer, strokeSide, cadence } from './sprint.js'
import { splash } from './audio.js'
const recordKey = 'swim.50.best'
const place = ['', '1st', '2nd', '3rd', '4th', '5th', '6th']
const button = (side, key, arrow) =>
  '<button data-act="' + side + '" aria-label="' + side + ' stroke">' + (mobile ? arrow : key) + '</button>'
function controls() {
  return (
    '<div class="strokeMeter">' +
    button('left', 'A', '←') +
    '<div><b></b><i><em></em></i><small></small></div>' +
    button('right', 'D', '→') +
    '</div>'
  )
}
export function sprint(position) {
  const ui = scoreBoard('Sea Lanes', controls(), press)
  const label = ui.el('.strokeMeter b'),
    count = ui.el('.strokeMeter small'),
    dot = ui.el('.strokeMeter em')
  const L = ui.el('[data-act=left]'),
    R = ui.el('[data-act=right]')
  const c = Math.cos(pool.a),
    s = Math.sin(pool.a)
  const eye = v(),
    target = v(),
    d = laneZ(swimmer)
  const map = (p, x, y, z) => p.set(pool.x + x * c - z * s, water + y, pool.z + x * s + z * c)
  let record = bestTime(recordKey),
    result = '',
    view = 0,
    tilt = 0,
    yaw = 0
  const ride = { name: 'Sea Lanes', heat: heat(), done: false, step, key, camera, look, leave, input }
  function press(action) {
    if (action === 'leave') ride.done = true
    else if (action === 'view') {
      view = (view + 1) % 3
      yaw = tilt = 0
    } else if (action === 'again' && ride.heat.finish) {
      result = ''
      ride.heat = heat()
    } else if (action === 'left' || action === 'right') {
      if (stroke(ride.heat, action === 'left' ? -1 : 1)) splash(2.67)
    }
  }
  function input(code) {
    if (code === 'KeyA' || code === 'ArrowLeft') press('left')
    else if (code === 'KeyD' || code === 'ArrowRight') press('right')
    else if (code === 'Space' && ride.heat.finish) press('again')
  }
  function key(code) {
    if (code === 'KeyC') press('view')
    if (code === 'KeyR') press('again')
    return ['Escape', 'KeyE', 'KeyF'].includes(code)
  }
  function step(keys, dt) {
    const r = advance(ride.heat, dt)
    const you = r.lanes[swimmer]
    map(position, chest(you.x), 0.032, d)
    const t = r.finish || Math.max(0, r.time)
    ui.scores(place[r.place] + ' / 6', Math.floor(you.x) + ' / 50 m', t.toFixed(2) + ' s', you.x / 50)
    const next = r.beat + (r.attempt === r.beat ? 1 : 0)
    const left = strokeSide(next) < 0
    const active = !r.finish && r.time > -0.731
    L.classList.toggle('due', left && active)
    R.classList.toggle('due', !left && active)
    dot.style.left =
      50 * (1 - Math.cos(Math.max(-0.5, t === 0 ? r.time / cadence : t / cadence) * Math.PI)) + '%'
    const call =
      r.feedback > 0
        ? r.reaction
        : r.finish
          ? '50 m freestyle'
          : active
            ? left
              ? 'Left'
              : 'Right'
            : 'Match the beat'
    if (call !== label.textContent) label.textContent = call
    const detail = r.chain > 1 ? r.chain + ' in a row' : mobile ? 'Alternate taps' : 'Alternate A and D'
    if (count.textContent !== detail) count.textContent = detail
    if (r.finish) {
      if (!result) {
        const best = !record || r.finish < record
        if (best) {
          record = r.finish
          remember(recordKey, r.finish)
        }
        result =
          (best ? 'New best' : 'Best') +
          ' ' +
          record.toFixed(2) +
          ' s   ·   ' +
          r.perfect +
          ' perfect strokes'
      }
      ui.message(place[r.place] + '  ·  ' + r.finish.toFixed(2) + ' s', result, true)
    } else if (r.time < 0.416)
      ui.message(
        r.time >= 0 ? 'GO' : String(Math.ceil(-r.time)),
        mobile ? 'Tap each side as the dot arrives' : 'Press A and D as the dot arrives',
      )
    else ui.message('', '')
    return place[r.place] + ' · ' + t.toFixed(2) + ' s'
  }
  function look(dx, dy) {
    yaw = clamp(yaw - dx * 0.0036, -0.91, 0.91)
    tilt = clamp(tilt - dy * 0.0036, -0.43, 0.45)
  }
  function camera(cam) {
    cam.far = mobile ? 124 : 308
    const r = ride.heat
    const you = r.lanes[swimmer]
    const x = chest(you.x),
      t = clamp((r.time + 2.1) / 3.046, 0, 1)
    const margin = clamp((24 - x) / 6.89, 0, 1)
    const portrait = cam.aspect < 0.88
    if (view === 0) {
      // Track from the sea side at the clubhouse, swing behind after the
      // push-off, and keep lane 3 centred through the finish.
      const q = t * t * (3 - 2 * t) * margin
      map(
        eye,
        Math.min(24.418, x + 0.272 + q * 4.58),
        (portrait ? 3.986 : 2.729) + 2.268 * (1 - q),
        d + 5.273 * (1 - q) + 0.773,
      )
      map(target, x - 0.976, -0.147, d)
    } else if (view === 1) {
      map(eye, Math.min(20.141, x + 0.43), portrait ? 16.481 : 11.344, 0.477)
      map(target, x - 0.731, 0, -0.41)
    } else {
      map(eye, Math.min(24.006, x + 1.734), 0.475 + 0.064 * Math.sin(you.phase * 2), d + 0.838)
      map(target, x - 1.01, 0.01, d)
    }
    cam.position.copy(eye)
    cam.lookAt(target)
    cam.rotateY(yaw)
    cam.rotateX(tilt)
  }
  function leave() {
    ui.clear()
    return swim.slice(2, 5)
  }
  return ride
}
