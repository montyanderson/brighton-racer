import { prepareOutput } from './audioOutput.js'
import { loadTrafficShells } from './trafficShells.js'
import { shoreline } from './shoreline.js'
import { badge } from './mark.js'
import { hold, mark, mobile, safe } from './device.js'
const panel = document.createElement('div')
panel.id = 'startup'
panel.setAttribute('role', 'status')
const text = document.createElement('p'),
  retry = document.createElement('button')
retry.type = 'button'
retry.textContent = 'Try safe mode'
retry.onclick = () => {
  mark(false)
  const url = new URL(location.href)
  url.searchParams.set('safe', '1')
  location.replace(url)
}
const intro = document.createElement('div')
panel.innerHTML = shoreline()
intro.className = 'titleArt'
intro.innerHTML = badge()
panel.append(intro, text, retry)
document.body.append(panel)
function show(message, action = false) {
  text.textContent = message
  panel.classList.toggle('interrupted', action)
  retry.hidden = !action
  panel.hidden = false
}
let watchdog = 0,
  lost = false
function ready() {
  if (lost) return
  panel.hidden = true
  clearTimeout(watchdog)
}
function failed() {
  clearTimeout(watchdog)
  show('Brighton Racer couldn’t start. Try again with lower graphics settings.', true)
}
if (hold) {
  show('Brighton Racer stopped unexpectedly. Safe mode uses less memory.', true)
} else {
  mark(true)
  loadTrafficShells()
  show(safe ? 'Loading Brighton in safe mode…' : 'Loading Brighton…')
  // Only an unclean exit should affect the next visit in this tab. Keep the
  // marker recent during long drives, even after the first frame succeeds.
  if (mobile) {
    window.addEventListener('pagehide', () => mark(false))
    window.addEventListener('pageshow', () => mark(true))
    setInterval(() => {
      if (!document.hidden) mark(true)
    }, 45000)
  }
  watchdog = setTimeout(() => {
    if (!lost && !panel.hidden) failed()
  }, 45000)
  window.addEventListener('brighton-frame', ready, { once: true })
  document.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      lost = true
      clearTimeout(watchdog)
      mark(true)
      show('Graphics paused. Waiting for the display to recover…', true)
    },
    true,
  )
  document.addEventListener(
    'webglcontextrestored',
    () => {
      lost = false
      ready()
    },
    true,
  )
  // Keep phone audio entirely behind the first gesture. Desktop can use
  // the network wait, after the startup screen has had a chance to paint.
  if (!mobile)
    requestAnimationFrame(() => {
      setTimeout(() => {
        if (!document.hidden && !panel.hidden) prepareOutput()
      }, 0)
    })
  import('./game.js').catch((error) => {
    if (
      /fetch.*module|importing.*module|load failed|preload CSS|networkerror|error loading.*module/i.test(
        error?.message,
      )
    ) {
      clearTimeout(watchdog)
      mark(false)
      window.dispatchEvent(new Event('brighton-bundle-error'))
      return
    }
    failed()
    console.error(error)
  })
}
