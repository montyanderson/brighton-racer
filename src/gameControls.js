import './bowling.css'

// Both tabletop controls use real range inputs, keyboard aiming and an
// accessible charge button. Avoid routing the same tap that opened an
// activity to an Exit button that appears under it in portrait layout.
export function gameControls({ score, action, modifier, instructions, aimLabel, range, step = 2, leave }) {
  const board = document.createElement('div')
  board.id = 'bowl'
  board.innerHTML =
    score +
    `
 <div id="pinResult" role="status" hidden><b></b><span></span></div>
 <div id="delivery">
 <div id="pinLine"><b></b><span></span></div>
 <div id="bowlControls">
 <button data-action="hook" title="${modifier} with C">${modifier}</button>
 <label id="aim"><span>Aim</span><input type="range" min="${-range}" max="${range}" step="${step}" value="0" aria-label="${aimLabel}"></label>
 <button data-action="throw"><i></i><span>${action}</span></button>
 <button data-action="leave" title="Leave with E">Exit</button>
 </div>
 <div id="instructions">A / D &nbsp; Aim &nbsp; · &nbsp; C &nbsp; ${instructions} &nbsp; · &nbsp; Hold Space and release &nbsp; · &nbsp; E &nbsp; Leave</div>
 </div>`
  document.getElementById('hud').append(board)
  document.body.classList.add('bowling')
  const one = (s) => board.querySelector(s)
  const hook = one('[data-action=hook]'),
    throwButton = one('[data-action=throw]'),
    aim = one('input')
  hook.title = instructions + ' with C'
  const opened = performance.now()
  one('[data-action=leave]').onclick = () => {
    if (performance.now() - opened > 438) leave()
  }
  for (const b of board.querySelectorAll('button')) b.addEventListener('click', () => b.blur())
  function banner(text, detail) {
    one('#pinResult b').textContent = text
    one('#pinResult span').textContent = detail
    one('#pinResult').hidden = !text
  }
  function clear() {
    board.remove()
    document.body.classList.remove('bowling')
  }
  return { board, one, aim, throwButton, hook, banner, clear }
}
