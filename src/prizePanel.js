import './prizePanel.css'
import { collection, count, machines, souvenirs, keep } from './arcadePlan.js'
import { medals } from './arcadePhysics.js'

const shortcuts = ['Grab', 'Drop 2p', 'Hook']
const prompts = [
  'Centre the green ring on a toy',
  'Gold stars score three points',
  'Aim ahead of a moving duck',
]
const actions = ['Grabbing', 'Dropping', 'Fishing']
const badges = [
  '#f0f7ff',
  '#d7a3f6',
  '#da995a',
  '#f6b045',
  '#ffd9d5',
  '#77ddd3',
  '#ee6f78',
  '#4eda9e',
  '#ffcf3e',
]
function icon(i) {
  const beak = '<path fill="#ffa420" d="M40 22l12 4-12 4z"/>'
  const animal = i === 0 || i >= 6
  const model =
    i === 1
      ? '<path d="M11 30c0-16 6-24 17-24s17 8 17 24c11 8 4 19-4 9-2 10-8 8-13 0-4 9-12 9-14 0-8 10-15-1-3-9z"/><g fill="#162132"><circle cx="21" cy="22" r="3"/><circle cx="35" cy="22" r="3"/><ellipse cx="28" cy="27" rx="3" ry="2"/></g>'
      : animal
        ? `<path d="M8 25q10 7 14 3Q23 9 34 10c15 0 17 32-6 32C12 42 9 32 8 25z"/><circle cx="35" cy="20" r="2.7" fill="#182535"/>${beak}<path d="M12 28q12 18 21 2z" fill="#16213f" opacity=".22"/>`
        : i === 3
          ? '<circle cx="28" cy="27" r="20"/><circle cx="28" cy="27" r="16" stroke="#6a4622" stroke-width="2" fill="none"/><path fill="#fff" d="m28 14 3 8 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1z"/>'
          : i === 4
            ? '<path fill="#d48a44" d="M15 27h26L28 49z"/><path d="M15 30c-6 0-5-13 2-13q-2-8 7-9L29 3q3 7 10 9l-1 5c9 0 9 13 1 13z"/>'
            : i === 5
              ? '<path d="M5 14l11 8c7-13 34-9 36 6C44 42 23 42 16 32L5 40l3-13z"/><circle cx="40" cy="24" r="3" fill="#142339"/>'
              : '<circle cx="28" cy="25" r="16"/><circle cx="16" cy="12" r="6"/><circle cx="40" cy="12" r="6"/><circle cx="20" cy="37" r="7"/><circle cx="36" cy="37" r="7"/><g fill="#19223e"><circle cx="21" cy="24" r="2.4"/><circle cx="35" cy="24" r="2.4"/><circle cx="28" cy="29" r="2"/></g>'
  return `<svg aria-hidden="true" viewBox="0 0 56 52" style="fill:${badges[i]}">${model}${i === 0 ? '<path d="M28 11v-3h15v3z" fill="#4264a8"/><path d="M26 8q8-12 19 0z" fill="white"/>' : ''}</svg>`
}
export function prizePanel(m, events) {
  const el = document.createElement('div')
  el.id = 'playMachine'
  document.body.classList.add('arcade')
  const shelf = collection()
  el.innerHTML = `
  <div class="machineAim"></div>
  <div class="machineBar">
    <div><strong>${m.name}</strong><span class="playScore"></span></div>
    <button data-game="shelf" title="Dashboard prizes (I)"></button>
    <button data-game="exit" title="Exit (E)">Exit</button>
  </div>
  <div class="machineNotice" role="status" hidden><b></b><span></span></div>
  <div class="machineFooter">
    <span class="aimTip"></span>
    <div><button data-game="camera" title="Change view (C)">Top view</button>
    <button data-game="play"><span></span> <kbd>Space</kbd></button></div>
    <small><span>WASD or drag to aim</span><span>Drag to aim</span> · ${prompts[m.i]}</small>
  </div>
  <section class="prizeList" role="dialog" aria-label="Dashboard prizes" hidden>
    <div>
    <h2>Dashboard prizes</h2>
    <p>Pick a souvenir to display in cockpit view.</p>
    <div class="prizes"></div>
    <button data-game="back">Back to game</button>
    </div>
  </section>`
  document.querySelector('#hud').append(el)
  const $ = (s) => el.querySelector(s)
  const get = (name) => $(`[data-game="${name}"]`)
  const pop = $('.prizeList')
  const notice = $('.machineNotice')
  const board = $('.machineAim')
  const play = get('play')
  const hint = $('.aimTip')
  const score = $('.playScore')
  const items = $('.prizes')
  const set = (node, label) => {
    if (node.textContent !== label) node.textContent = label
  }
  function refresh() {
    items.replaceChildren()
    get('shelf').textContent = `Prizes  ${count(shelf.found)}/9`
    for (const [i, title] of souvenirs.entries()) {
      const button = document.createElement('button')
      const earned = !!(shelf.found & (1 << i))
      const mounted = i === shelf.pin
      button.disabled = !earned
      button.setAttribute('aria-pressed', String(mounted))
      button.innerHTML =
        icon(i) +
        `<b>${title}</b><small>${mounted ? 'On dashboard' : earned ? 'Use on dash' : machines[Math.floor(i / 3)].name}</small>`
      button.onclick = () => {
        shelf.pin = shelf.pin === i ? -1 : i
        keep(shelf)
        refresh()
      }
      items.append(button)
    }
  }
  refresh()
  let pointer = null,
    until = 0
  const aim = (e) => events.aim(e.clientX, e.clientY)
  board.onpointerdown = (e) => {
    pointer = e.pointerId
    board.setPointerCapture(pointer)
    aim(e)
  }
  board.onpointermove = (e) => {
    if (e.pointerId === pointer) aim(e)
  }
  board.onlostpointercapture = () => (pointer = null)
  play.onclick = () => {
    play.blur()
    events.press()
  }
  function camera() {
    set(get('camera'), events.view() ? 'Front view' : 'Top view')
  }
  get('camera').onclick = (e) => {
    e.currentTarget.blur()
    camera()
  }
  const toggle = () => {
    pop.hidden = !pop.hidden
  }
  get('shelf').onclick = (e) => {
    e.currentTarget.blur()
    toggle()
  }
  get('back').onclick = toggle
  get('exit').onclick = () => events.exit()
  function say(a, b, t = 2.32) {
    until = t
    notice.hidden = !a
    set($('.machineNotice b'), a)
    set($('.machineNotice span'), b)
  }
  return {
    get open() {
      return !pop.hidden
    },
    camera,
    toggle,
    say,
    refresh,
    step(q, dt) {
      if (!notice.hidden && until > 0 && (until -= dt) <= 0) notice.hidden = true
      const coin = m.i === 1
      set(
        score,
        coin
          ? `${q.score} pts  ·  ${q.left} left  ·  Best ${shelf.best}`
          : `${q.score} caught  ·  ${count(shelf.found, m.i)}/3 prizes`,
      )
      const goal = medals.find((n) => n > q.score)
      set(
        hint,
        coin
          ? q.done
            ? ''
            : goal
              ? `Next prize at ${goal} pts`
              : 'All prizes won'
          : q.active
            ? ''
            : q.tries === 0
              ? ''
              : shelf.pin < 0
                ? ''
                : souvenirs[shelf.pin] + ' on your dash',
      )
      hint.hidden = !hint.textContent
      const busy = !q.done && (q.active || q.wait > 0 || (coin && q.left === 0))
      const text = q.done
        ? 'Play again'
        : busy
          ? coin && !q.left
            ? 'Counting…'
            : actions[m.i]
          : shortcuts[m.i]
      set(play.children[0], text)
      play.disabled = !!busy
    },
    clear() {
      el.remove()
      document.body.classList.remove('arcade')
    },
  }
}
