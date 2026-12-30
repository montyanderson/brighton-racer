import { strip, entries } from './clutch.js'
import { lamp, reading, along } from './strip.js'
import { raceSignal } from './audio.js'
import './timingPanel.css'

function write(el, s) {
  if (el.textContent !== s) el.textContent = s
}
const number = (n) => String(n).padStart(2, '0')
const mph = (v) => Math.round(v * 2.23694) + ' mph'
const seconds = (v) => (v ? v.toFixed(3) : '—')
export function timingPanel(state) {
  const dash = document.createElement('div')
  dash.id = 'timing'
  dash.hidden = true
  dash.innerHTML = `
  <div class="meet">
    <div class="bill"><b></b><span></span><strong></strong></div>
    <ol aria-label="Heat results">${entries.map(() => '<li></li>').join('')}</ol>
    <div class="split"><em></em><b></b><time></time></div>
    <div class="raceLine"><i></i><i></i></div>
  </div>
  <div class="ticket" hidden>
    <small></small>
    <b></b>
    <span></span>
    <table>
      <thead><tr><th></th><th>You</th><th>Rival</th></tr></thead>
      <tbody>${['60 ft', '⅛ mile', '¼ mile', 'Trap'].map((s) => '<tr><th>' + s + '</th><td></td><td></td></tr>').join('')}</tbody>
    </table>
  </div>
  <div class="shifter">
    <div class="counter"><strong></strong><span></span><em></em></div>
    <div class="tach"><i></i><b></b></div>
    <div class="lift"><i></i><i></i><i></i></div>
    <button type="button" data-push="Space"><span></span><kbd>Space</kbd></button>
    <small></small>
  </div>
  <div class="pitKeys">
    <button data-push="KeyC" type="button">View <kbd>C</kbd></button>
    <button data-push="KeyR" type="button">Retry <kbd>R</kbd></button>
    <button data-push="KeyE" type="button">Exit <kbd>E</kbd></button>
  </div>`
  const [meet, ticket, lever] = dash.children
  const [bill, stamps, split, line] = meet.children
  const [round, area, goal] = bill.children
  const [title, trap, clock] = split.children
  const [result, cup, prize, table] = ticket.children
  const [counter, tach, lights, pedal, info] = lever.children
  const [gear, cue, speed] = counter.children
  const touch = matchMedia('(pointer: coarse)').matches
  let lastLamp = 0
  for (const b of dash.querySelectorAll('button')) {
    const go = () => {
      const code = b.dataset.push
      if (!state.paused && state.trial?.book) {
        state.action(code, true)
        state.action(code, false)
      }
      b.blur()
    }
    b.onpointerdown = (e) => {
      if (e.button !== 0) return
      e.preventDefault()
      e.stopPropagation()
      go()
    }
    b.onclick = (e) => {
      if (!e.detail) go()
    }
  }
  document.querySelector('#hud').append(dash)
  function ribbon(book) {
    const n = book.board.filter((q) => q.won).length
    write(goal, n + ' / ' + entries.length + ' wins')
    for (const [i, row] of book.board.entries()) {
      const li = stamps.children[i]
      li.className = (row.clean ? 'gold' : row.won ? 'won' : '') + (i === book.plan.i ? ' now' : '')
      li.title = entries[i].name + (row.clean ? ' · Gold' : row.won ? ' · Won' : '')
    }
    return n
  }
  function show(book, course) {
    dash.hidden = false
    document.body.classList.add('sprinting')
    write(round, 'Heat ' + number(book.plan.i + 1))
    write(area, 'Madeira Drive')
    write(title, course.name)
    write(trap, '402 m')
    write(clock, '0.000')
    write(cue, course.detail)
    ribbon(book)
    ticket.hidden = true
    lastLamp = 0
  }
  function hide() {
    document.body.classList.remove('sprinting')
    dash.hidden = true
  }
  function finish(book) {
    const { me, other, plan } = book
    if (ticket.hidden) {
      ticket.hidden = false
      const won = book.place === 1
      const season = ribbon(book)
      const pb = book.board[plan.i]
      const gold = won && me.perfect === plan.gears.length - 1 && me.launch >= 0
      write(
        result,
        book.stage === 'timeout'
          ? 'Run interrupted'
          : (gold ? 'Perfect run' : pb.improved ? 'New best' : 'Time slip') + '   /   ' + plan.name,
      )
      write(
        cup,
        book.stage === 'timeout'
          ? 'Try again'
          : won
            ? season === entries.length
              ? 'Champion'
              : 'Heat won'
            : 'Second place',
      )
      write(
        prize,
        (me.launch < 0 ? 'Jump start' : me.launch === null ? '' : me.launch.toFixed(3) + ' s reaction') +
          '   ·   ' +
          me.perfect +
          '/' +
          (plan.gears.length - 1) +
          ' perfect shifts',
      )
      table.hidden = book.stage === 'timeout'
    }
    for (const [j, run] of [me, other].entries()) {
      const rows = table.tBodies[0].rows
      write(rows[0].cells[j + 1], seconds(run.splits[0]))
      write(rows[1].cells[j + 1], seconds(run.splits[2]))
      write(rows[2].cells[j + 1], seconds(run.finish))
      write(rows[3].cells[j + 1], run.finish ? mph(run.speed) : '—')
    }
  }
  function draw(book, p, t) {
    const { stage, me, time, plan } = book
    const n = lamp(book)
    if (n !== lastLamp) {
      if (n) raceSignal(n === 4)
      lastLamp = n
    }
    const { rate, flat, green } = reading(book, p.speed)
    const ready = stage === 'ready',
      live = stage === 'go'
    const end = stage === 'result' || stage === 'timeout'
    const moving = live && me.launch !== null
    if (end) finish(book)
    dash.classList.toggle('judged', end)
    lever.classList.toggle('lit', green)
    counter.hidden = !moving
    tach.hidden = !moving || flat
    lights.hidden = moving || ready || end
    for (let i = 0; i < 3; i++) lights.children[i].className = n === 4 ? 'go' : i < n ? 'on' : ''
    const d = along(p),
      opp = along(t)
    for (const [i, m] of [d, opp].entries())
      line.children[i].style.transform = 'scaleX(' + Math.min(1, Math.max(0.018, m / strip)) + ')'
    if (moving) {
      write(gear, String(me.gear + 1))
      write(speed, mph(p.speed))
      write(
        cue,
        me.note > 0
          ? me.feedback
          : flat
            ? 'Flat out'
            : green
              ? 'Shift now'
              : me.limit > 0.118
                ? 'Late'
                : 'Hold',
      )
      tach.firstChild.style.transform = 'scaleX(' + Math.min(1, rate) + ')'
      tach.lastChild.style.left = 100 * Math.min(1, rate) + '%'
    }
    write(trap, ready ? '402 m' : end ? mph(me.speed || 0) : Math.max(0, Math.ceil(strip - d)) + ' m')
    write(clock, (me.finish || Math.max(0, time)).toFixed(3))
    const action = end
      ? book.place === 1
        ? plan.i === entries.length - 1
          ? 'Race again'
          : 'Next heat'
        : 'Retry'
      : ready
        ? 'Stage'
        : !live
          ? me.launch !== null
            ? 'Penalty'
            : 'Wait'
          : !moving
            ? 'Launch'
            : flat
              ? 'Full gas'
              : 'Shift up'
    write(pedal.firstChild, action)
    pedal.lastChild.hidden = touch || (flat && !end)
    let label =
      stage === 'lights'
        ? 'Launch on green'
        : !moving
          ? 'Go!'
          : flat
            ? 'Run to the stripe'
            : 'Shift in the green band'
    if (ready) label = state.trial.course.detail
    if (end)
      label =
        book.place === 1
          ? entries[(plan.i + 1) % entries.length].name
          : me.launch < 0
            ? 'Wait for the green light'
            : 'Shift as the bar enters green'
    write(info, label)
  }
  return { show, hide, draw }
}
