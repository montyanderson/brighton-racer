import { racers, silks, rank, watch } from './horsePlan.js'
import './riding.css'
const text = (el, t) => {
  if (el.textContent !== t) el.textContent = t
}
export function racecard(plan) {
  const touch = matchMedia('(pointer: coarse)').matches
  const root = document.createElement('div')
  const hud = document.querySelector('#hud')
  root.id = 'turfClock'
  root.innerHTML = `<div class="raceCard">
 <div class="jersey"><i></i><strong></strong></div>
 <div class="silks"><b></b><small></small></div>
 <div class="place"><b></b><small></small></div>
 <i class="post"></i></div>
 <div class="raceCue" hidden></div>
 <div class="condition"><b></b><small>mph</small><span></span><i></i></div>
 <div class="result" hidden><small></small><b></b><time></time><ol></ol></div>`
  const [banner, cue, reading, result] = root.children
  const [bib, names, position, progress] = banner.children
  const [speed, , label, energy] = reading.children
  names.firstChild.textContent = plan.name
  const buttons = ['Space', 'ShiftLeft', 'KeyF'].map((k) =>
    document.querySelector('#touch [data-key=' + k + ']'),
  )
  const original = buttons.map((b) => b.textContent)
  buttons.forEach((b, i) => (b.textContent = ['JUMP', 'KICK', 'SILK'][i]))
  hud.appendChild(root)
  document.body.classList.add('jockey')
  let skin = -1,
    rows = '',
    locked = false
  function showResults(run) {
    const p = run.p,
      r = run.record
    result.hidden = false
    const [top, title, time, list] = result.children
    text(top, plan.name + '   /   ' + (r?.pb ? 'Personal best' : racers[p.style]))
    text(title, run.rank === 1 ? 'Winner' : rank(run.rank) + ' place')
    text(
      time,
      watch(p.finish) +
        (plan.hurdles.length ? '  ·  ' + p.cleared + ' of ' + plan.hurdles.length + ' clear' : ''),
    )
    const finishes = run.order.filter((q) => q.finish).slice(0, 3)
    const key = finishes.map((p) => p.style).join()
    if (key === rows) return
    rows = key
    list.replaceChildren()
    for (const [i, q] of finishes.entries()) {
      const li = document.createElement('li')
      li.style.setProperty('--jacket', silks[q.style])
      li.classList.toggle('mine', q.human)
      const gap = q.finish - finishes[0].finish
      li.append(rank(i + 1), document.createElement('b'), i ? '+' + gap.toFixed(2) : watch(q.finish))
      li.children[0].textContent = racers[q.style]
      list.append(li)
    }
  }
  return {
    draw(run) {
      const { p, stage, race } = run
      const ready = stage === 'ready',
        over = stage === 'finished'
      if (locked !== (race && !ready)) {
        locked = race && !ready
        buttons[2].textContent = locked ? 'VIEW' : 'SILK'
      }
      if (p.style !== skin) {
        skin = p.style
        bib.lastChild.textContent = skin + 1
        root.style.setProperty('--silk', silks[skin])
      }
      const note =
        run.hintTime > 0
          ? run.notice
          : p.contact
            ? 'Find a gap'
            : p.tired
              ? 'Recovering'
              : p.kick
                ? 'Sprint'
                : p.draft
                  ? 'In cover'
                  : p.speed > 7
                    ? 'Gallop'
                    : p.speed > 3.4
                      ? 'Canter'
                      : p.speed > 0.45
                        ? 'Trot'
                        : 'Ready'
      const remaining = Math.ceil(Math.max(0, -p.s))
      text(
        names.lastChild,
        ready || !race
          ? racers[skin] + '   ·   ' + (race ? plan.length + ' m' : 'Free ride')
          : watch(p.finish || run.time),
      )
      text(position.firstChild, !race ? Math.floor(p.s) + ' m' : ready ? '8 runners' : rank(run.rank))
      text(
        position.lastChild,
        race ? (ready ? 'At the post' : over ? 'Finish' : remaining + ' m left') : 'Distance',
      )
      position.classList.toggle('leading', !ready && race && run.rank === 1)
      progress.style.transform = 'scaleX(' + (race ? Math.min(1, 1 + p.s / plan.length) : 1).toFixed(4) + ')'
      text(speed, String(Math.round(p.speed * 2.237)))
      energy.style.transform = 'scaleX(' + p.reserve.toFixed(3) + ')'
      energy.style.background = p.tired ? '#ff775d' : p.kick ? '#ffd55b' : '#6affc7'
      text(label, note)
      const ahead = plan.hurdles[p.next] - p.s
      const jump = ahead > 0 && ahead < 56 && p.speed > 2
      const now = jump && ahead < p.speed * 0.729 && ahead > p.speed * 0.123
      cue.hidden = over || (!ready && !jump && (!race || remaining > 200))
      cue.classList.toggle('hit', !!now && !p.arc)
      if (!cue.hidden)
        text(
          cue,
          ready
            ? plan.hurdles.length
              ? '6 hurdles'
              : 'Flat race'
            : jump
              ? now && !p.arc
                ? 'Jump now'
                : 'Fence  ·  ' + Math.ceil(ahead) + ' m'
              : 'Final furlong',
        )
      if (over) showResults(run)
      else if (!result.hidden) {
        result.hidden = true
        rows = ''
      }
      if (over) return touch ? 'R  Again   ·   E  Dismount' : 'R  Race again   ·   C  View   ·   E  Dismount'
      if (ready)
        return touch
          ? 'F  Silks   ·   ↑  Start   ·   Save your kick'
          : 'A / D  Choose silks   ·   W  Start   ·   Save your sprint'
      if (!race)
        return touch
          ? '↑  Ride   ·   F  Silks   ·   E  Dismount'
          : 'W  Ride   ·   Shift  Gallop   ·   Space  Jump   ·   F  Silks   ·   E  Dismount'
      if (touch)
        return plan.hurdles.length
          ? 'Jump on green   ·   Kick to sprint'
          : 'Use cover   ·   Kick to sprint   ·   C  View'
      return (
        'A / D  Pass   ·   Shift  Sprint   ·   ' +
        (plan.hurdles.length ? 'Space  Jump   ·   ' : '') +
        'C  View   ·   E  Dismount'
      )
    },
    remove() {
      document.body.classList.remove('jockey')
      root.remove()
      buttons.forEach((b, i) => (b.textContent = original[i]))
    },
  }
}
