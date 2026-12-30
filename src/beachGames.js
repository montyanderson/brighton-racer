import './beachGames.css'

export function scoreBoard(title, controls, onAction) {
  const board = document.createElement('div')
  board.id = 'beachGame'
  board.innerHTML = `
   <div class="raceStrip">
    <strong></strong><b></b><span></span><time></time>
    <div><i></i></div>
   </div>
   <div class="playResult" aria-live="polite" hidden><b></b><span></span><button data-act="again">Play again</button></div>
   <div class="beachKeys">
     <button data-act="view" aria-label="Switch view" title="Switch view (C)">View</button>
     ${controls}
     <button data-act="leave" aria-label="Leave game" title="Leave game (E)">Exit</button>
   </div>`
  document.getElementById('hud').append(board)
  document.body.classList.add('beachGame')
  const el = (selector) => board.querySelector(selector)
  const strip = el('.raceStrip'),
    [name, place, status, time] = strip.children
  name.textContent = title
  const meter = el('.raceStrip i'),
    result = el('.playResult')
  const opened = performance.now()
  for (const b of board.querySelectorAll('button')) {
    const go = () => {
      if (b.dataset.act !== 'leave' || performance.now() - opened > 420) onAction(b.dataset.act)
      b.blur()
    }
    b.onpointerdown = (e) => {
      e.preventDefault()
      e.stopPropagation()
      go()
    }
    b.onclick = (e) => {
      if (!e.detail) go()
    }
  }
  return {
    el,
    scores(a, b, c, progress) {
      if (place.textContent !== a) place.textContent = a
      if (status.textContent !== b) status.textContent = b
      if (time.textContent !== c) time.textContent = c
      meter.style.transform = 'scaleX(' + progress + ')'
    },
    message(label, detail, complete = false) {
      result.hidden = !label
      result.classList.toggle('complete', complete)
      if (result.children[0].textContent !== label) result.children[0].textContent = label
      if (result.children[1].textContent !== detail) result.children[1].textContent = detail
    },
    clear() {
      board.remove()
      document.body.classList.remove('beachGame')
    },
  }
}
export function bestTime(key) {
  try {
    return Number(localStorage.getItem('brighton.' + key)) || 0
  } catch {
    return 0
  }
}
export function remember(key, value) {
  try {
    localStorage.setItem('brighton.' + key, String(value))
  } catch {}
}
