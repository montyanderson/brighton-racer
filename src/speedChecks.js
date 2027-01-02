import { gates, speedClock, speedResult, speedRecord } from './speedPlan.js'
import { speedBoards } from './speedBoards.js'
import './speedChecks.css'

export function speedChecks(scene, state, model, level, impact) {
  const { P } = state,
    timer = speedClock()
  let chosen = null,
    near = null,
    report = null,
    dist = 0,
    across = 0

  function clear() {
    chosen = near = report = null
    timer.clear()
  }
  function select(gate) {
    clear()
    chosen = gate
    kit?.reset()
  }
  function retry(next = false) {
    if (!chosen || state.paused || busy() || (next && !report)) return false
    state.startSpeed(next ? gates[(gates.indexOf(chosen) + 1) % gates.length] : chosen)
    return true
  }
  function busy() {
    return (
      P.walk ||
      P.afloat ||
      P.spec?.boat ||
      state.trial ||
      state.drift ||
      state.work ||
      state.shop ||
      state.job ||
      state.ride ||
      state.live?.active
    )
  }
  function step(dt) {
    if (busy()) {
      if (near || chosen || report) clear()
      return
    }
    if (report && state.time > report.until) {
      chosen = report = null
    }
    let range = 230 * 230
    near = null
    for (let i = 0; i < gates.length; i++) {
      const gate = gates[i],
        dx = P.x - gate.x,
        dz = P.z - gate.z
      const r = dx * dx + dz * dz
      if (r < range) {
        near = gate
        dist = dx * gate.s - dz * gate.c
        across = dx * gate.c + dz * gate.s
        range = r
      }
    }
    if (chosen && !report) {
      if (chosen !== near || dist < -chosen.run - 17 || Math.abs(across) > 23) chosen = null
      else if (dist > 9) report = { gate: chosen, stats: null, until: state.time + 5 }
    }
    if (near) kit?.step(near, dt, range)
    // Timing sensors span up to 1.2 m above the carriageway. A suspension
    // hop at a crest is still within range, a rooftop or flyover isn't.
    const valid =
      near &&
      !P.roof &&
      (!P.air || P.y - P.ground < 1.2) &&
      (Math.abs(dist) > 28 || Math.abs(P.y - level(P.x, P.z)) < 1.5)
    const mph = timer.tick(valid ? near : null, P, dt, state.epoch)
    if (mph) {
      report = { gate: near, stats: speedResult(near, model(), mph), until: state.time + 5 }
      if (chosen !== near) chosen = null
    }
  }
  const root = document.createElement('div')
  root.id = 'speedCheck'
  root.hidden = true
  root.innerHTML = `
  <div class="speedText">
    <small></small>
    <strong></strong>
    <span></span>
  </div>
  <div class="speedReading"><b></b><i></i></div>
  <div class="speedRepeat">
   <button type="button" title="Retry speed run"><kbd>R</kbd>Retry</button>
   <button type="button" title="Next speed run"><kbd>↵</kbd>Next</button>
  </div>
  <div class="speedBar"></div>`
  const [copy, reading, again, bar] = root.children
  const [label, title, detail] = copy.children
  const [value, unit] = reading.children
  const [restart, next] = again.children
  restart.onclick = () => retry()
  next.onclick = () => retry(true)
  document.getElementById('hud').append(root)
  const text = (el, s) => {
    if (el.textContent !== s) el.textContent = s
  }
  let kit
  function draw() {
    if (!near && !report && !chosen && root.hidden && !kit) return
    const display = near && !busy() ? near : null
    if (display) kit ??= speedBoards(scene, level, state, impact)
    kit?.draw(display, display && report?.gate === display ? report.stats : null)
    const gate = report?.gate || chosen || near
    const approach =
      near &&
      Math.abs(dist) < 92 &&
      Math.abs(across) < near.width * 0.62 &&
      (P.vx * near.s - P.vz * near.c) * Math.sign(-dist) > 12 &&
      !P.roof
    const active = !busy() && gate && (chosen || report || approach)
    if (!active || (!chosen && !report && P.heat)) {
      if (!root.hidden) root.hidden = true
      return
    }
    root.hidden = false
    const result = report?.stats
    const won = !!result?.medal
    const missed = report && !result
    root.classList.toggle('result', !!report)
    root.classList.toggle('record', !!result?.newBest)
    again.hidden = !chosen || !(report || dist > 8 || Math.abs(across) > gate.width * 0.5)
    text(
      label,
      report
        ? missed
          ? 'Missed gate'
          : (won ? result.medal + ' · ' : '') +
            (result.newBest ? 'New best' : result.newCarBest ? 'Car best' : 'Speed run')
        : 'Speed run · ' + gate.goal + ' mph gold',
    )
    text(title, gate.name)
    const carBest = result?.carBest || speedRecord(gate, model())
    const line = carBest
      ? 'Car ' + carBest.toFixed(1) + ' · Best ' + speedRecord(gate).toFixed(1)
      : chosen
        ? 'Boost through both gates'
        : 'Beat the target'
    text(detail, missed ? 'Pass between both posts' : line)
    text(
      value,
      missed ? '—' : result ? result.mph.toFixed(1) : String(Math.max(0, Math.round(Math.abs(dist) - 6))),
    )
    text(unit, report ? 'mph' : 'm')
    bar.style.transform =
      'scaleX(' + Math.min(1, report ? (report.until - state.time) / 5 : P.speed / 0.44704 / gate.goal) + ')'
  }
  function corridor() {
    return chosen && !busy() && state.launch ? chosen.corridor : null
  }
  return { clear, select, retry, step, draw, corridor }
}
