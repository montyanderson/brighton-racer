import * as T from 'three'
import { chain, driftStep, medal, makeRun, priorDrift, saveDrift, sessionStep } from './drift.js'
import { scenery, label, group, pole, canvas } from './art.js'
import { drivingSurface } from './surface.js'
import { safe } from './device.js'
import './drift.css'

const amber = 0xffbb2c,
  ink = 0x222935,
  white = 0xf7f4ea
const floor = (x, z) => drivingSurface(x, z, 0, false)
function buildCourse(parent, course, kit) {
  const { x, z, r } = course
  const root = group(parent)
  const { b, put, finish } = scenery(root, true)
  const n = safe ? 56 : 92
  for (let j = 0; j < n; j++) {
    const a = (2 * Math.PI * j) / n,
      s = Math.sin(a),
      c = Math.cos(a)
    const X = x + s * r,
      Z = z - c * r,
      y = floor(X, Z)
    const width = (Math.PI * r * 2) / n
    const h1 = floor(X - c * width * 0.5, Z - s * width * 0.5)
    const h2 = floor(X + c * width * 0.5, Z + s * width * 0.5)
    b(
      j % 2 === 0 ? white : amber,
      X,
      y + 0.03,
      Z,
      width * 0.92,
      0.017,
      0.231,
      -a,
      Math.atan2(h2 - h1, width),
      0,
      false,
    )
    if (j % 2 === 0) {
      b(ink, X, y + 0.061, Z, 0.547, 0.097, 0.547, -a)
      put(kit.pylon, 0xf45e21, X, y + 0.425, Z, 0.42, 0.71, 0.42)
      put(kit.reflector, white, X, y + 0.561, Z, 0.207, 0.134, 0.207)
    }
    if (j % Math.round(n / 4) === 0) {
      const u = X + s * 0.82,
        v = Z - c * 0.82,
        H = floor(u, v)
      put(pole, ink, u, H + 2.08, v, 0.082, 4.18, 0.082)
      b(kit.flag, u + c * 0.54, H + 2.811, v + s * 0.54, 1.079, 2.674, 0.056, -a)
    }
  }
  finish()
  return root
}

function kit(scene) {
  const flag = new T.MeshBasicMaterial({
    map: canvas(256, 640, (g) => {
      g.fillStyle = '#152238'
      g.fillRect(0, 0, 256, 640)
      g.fillStyle = '#ffc333'
      for (let i = 0; i < 3; i++) {
        g.beginPath()
        g.moveTo(0, 125 + i * 191)
        g.lineTo(128, 36 + i * 191)
        g.lineTo(256, 125 + i * 191)
        g.lineTo(256, 210 + i * 191)
        g.lineTo(128, 121 + i * 191)
        g.lineTo(0, 210 + i * 191)
        g.fill()
      }
    }),
  })
  const marker = group(scene)
  const posts = Array.from({ length: 2 }, () => group(marker))
  const stripe = label('D R I F T', '#ffbe28', '#171f28', '900 78px Arial')
  const bright = new T.MeshBasicMaterial({ color: amber })
  const glow = new T.MeshBasicMaterial({
    color: amber,
    transparent: true,
    opacity: 0.216,
    depthWrite: false,
    side: T.DoubleSide,
  })
  for (const post of posts) {
    const { put, b, finish } = scenery(post, true)
    put(pole, ink, 0, 1.831, 0, 0.098, 3.67, 0.098)
    put(pole, bright, 0, 1.17, 0, 0.163, 2.11, 0.163)
    for (let i = 0; i < 3; i++) b(i % 2 ? white : ink, 0, 0.174 + i * 0.19, 0, 0.593, 0.204, 0.593)
    b(stripe, 0, 2.899, 0, 2.198, 0.534, 0.122, 0, Math.PI * 0.5)
    b(flag, 0, 4.273, 0, 0.485, 0.906, 0.06)
    finish()
  }
  const ribbon = new T.Mesh(new T.PlaneGeometry(), glow)
  marker.add(ribbon)
  marker.visible = false
  return {
    flag,
    pylon: new T.CylinderGeometry(0.103, 0.5, 1, 7),
    reflector: new T.CylinderGeometry(0.309, 0.5, 1, 7),
    marker,
    posts,
    ribbon,
  }
}

export function driftGames(scene, state, announce) {
  const { P } = state
  const pane = document.getElementById('slide')
  const [title, timer, score, points, arrow, bar] = pane.children
  let arena,
    markers,
    active = -1,
    epoch = -1,
    previousDamage = 0,
    previousHeat = 0
  let flash = '',
    expiry = 0,
    cache = '',
    until = 0
  state.combo = chain()
  const combo = state.combo
  function clear() {
    if (arena) {
      arena.removeFromParent()
      for (const m of arena.children) m.dispose()
      arena = null
    }
    if (markers) markers.marker.visible = false
    active = -1
    state.drift = null
    pane.hidden = true
    expiry = 0
    Object.assign(combo, chain())
  }
  function start(course) {
    if (state.job) return
    state.coast(['trial', course.name, ...course.start])
    if (P.spec?.bus) {
      announce('Choose a car', 'G  Garage  ·  Select a car and try again')
      return
    }
    markers ??= kit(scene)
    arena = buildCourse(scene, course, markers)
    state.drift = makeRun(course)
    state.lastDrift = null
    state.drift.best = priorDrift(course)
    state.epoch++
    document.getElementById('announce').style.opacity = 0
  }
  function leave() {
    clear()
    announce('Drift ended', 'Free roam')
  }
  function step(dt, touch = false) {
    if (
      state.drift &&
      (P.afloat ||
        P.walk ||
        Math.hypot(P.x - state.drift.course.x, P.z - state.drift.course.z) > state.drift.course.r + 45)
    )
      return leave()
    if (
      epoch !== state.epoch ||
      P.walk ||
      P.afloat ||
      P.spec?.boat ||
      state.job ||
      state.trial ||
      state.work ||
      state.garage ||
      state.ride
    ) {
      epoch = state.epoch
      previousDamage = P.damage
      previousHeat = P.heat
      if (combo.points || combo.hold || combo.locked) Object.assign(combo, chain())
      expiry = 0
      if (!state.drift || P.walk || P.afloat) return
    }
    const hit = touch || P.damage > previousDamage + 0.01 || P.heat > previousHeat
    previousDamage = P.damage
    previousHeat = P.heat
    const run = state.drift
    const result = run ? sessionStep(run, combo, P, dt, hit) : driftStep(combo, P, dt, true, hit)
    if (!result) return
    if (result.complete) {
      const mark = medal(run.score, run.course.target)
      const record = saveDrift(run.score, run.course)
      state.lastDrift = { name: run.course.name, score: run.score, record, gates: run.gates, mark }
      clear()
      announce(
        mark + '  ·  ' + run.score.toLocaleString('en-GB') + ' pts',
        run.gates +
          ' gates  ·  ' +
          (record ? 'Personal best' : 'Best ' + run.best) +
          '  ·  ' +
          run.course.name,
      )
      return
    }
    const record = !run && !result.hit && saveDrift(result.points)
    flash = result.hit ? 'Slide lost' : (record ? 'New best  ' : 'Banked  ') + result.points + ' pts'
    expiry = state.time + 1.52
  }
  function draw() {
    const run = state.drift
    const now = state.time
    if (!run && combo.points < 7 && expiry <= now) {
      pane.hidden = true
      return
    }
    let direction = 0
    if (run) {
      const [u, v, a] = run.course.flags[run.index]
      direction = Math.atan2(u - P.x, P.z - v) - P.cam - P.look
      if (active !== run.index) {
        active = run.index
        const { marker, ribbon, posts } = markers
        marker.visible = true
        for (let j = 0; j < 2; j++) {
          const x = u + Math.sin(a) * (j ? 5.35 : -5.35),
            z = v - Math.cos(a) * (j ? 5.35 : -5.35)
          posts[j].position.set(x, floor(x, z), z)
          posts[j].rotation.y = Math.PI * 0.5 - a
        }
        const dy = posts[1].position.y - posts[0].position.y
        ribbon.scale.set(Math.hypot(10.7, dy), 0.714, 1)
        ribbon.position.set(u, floor(u, v) + 0.386, v)
        ribbon.rotation.set(0, Math.PI * 0.5 - a, Math.atan2(dy, 10.7), 'YXZ')
      }
      markers.ribbon.material.opacity = 0.159 + 0.057 * Math.sin(now * 7.1)
      arrow.style.transform = 'rotate(' + direction + 'rad)'
    }
    if (now < until && !pane.hidden) return
    until = now + 0.041
    const pointsNow = Math.floor(combo.points)
    const label = run ? run.course.name : 'Drift'
    const time = run ? Math.ceil(run.time) + 's' : ''
    const total = run ? Math.round(run.score + pointsNow) : pointsNow
    const badge =
      run?.flash > 0
        ? 'Gate  +' + run.bonus
        : run?.outside > 0
          ? 'Back inside the cones'
          : combo.swing >= Math.PI * 3 || combo.locked
            ? 'Switch direction'
            : combo.transition > 0
              ? 'Switch  ×' + combo.multiple
              : pointsNow > 4
                ? (combo.angle ? Math.round(57.296 * combo.angle) + '°' : 'Link') + '   ×' + combo.multiple
                : expiry > now
                  ? flash
                  : run
                    ? run.best && !run.started
                      ? 'Best  ' + run.best
                      : 'Gold  ' + run.course.target
                    : ''
    const stamp = [label, total, time, badge].join()
    if (stamp !== cache) {
      cache = stamp
      title.textContent = label
      timer.textContent = time
      score.textContent = total ? total.toLocaleString('en-GB') + ' pts' : ''
      points.textContent = badge
      arrow.hidden = !run
    }
    bar.style.transform = 'scaleX(' + Math.min(1, combo.grace / 1.94) + ')'
    pane.hidden = false
  }
  return { step, draw, start, leave, clear }
}
