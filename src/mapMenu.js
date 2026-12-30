import { badge } from './mark.js'

// Original line icons, shared by the wide navigation strip and the
// stacked touch layout. Labels remain visible at every breakpoint.
const sections = {
  Streets: 'M3 21 7 3M21 21 17 3M12 3v4M12 11v3m0 4v3',
  Play: 'M4 21V4l5-1 6 2 5-1v10l-5 1-6-2-5 1M9 3v10m6-8v10M5 9l4-1 6 2 5-1',
  Places: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  Parks: 'M12 2 6 10h3l-5 7h16l-5-7h3ZM12 17v5',
  Cars: 'M3 17v-5l2-2 2-5h10l2 5 2 2v5H3ZM5 17v2m14-2v2M5 10h14M6 14h2m8 0h2',
  Players: 'M14 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-12 11c1-7 15-7 16 0M17 5a4 4 0 0 1 0 8m2 2c2 1 3 2 3 5',
  Controls: 'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h4m4 0h10M7 4h4v4H7zM14 10h4v4h-4zM7 16h4v4H7z',
}
export function mapMenu(change) {
  const nav = document.getElementById('modes')
  const wrap = document.getElementById('pause')
  const input = document.getElementById('findPlace')
  document.getElementById('mapBrand').innerHTML = badge()
  const buttons = Object.entries(sections).map(([name, path]) => {
    const button = document.createElement('button')
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>' + name
    button.onclick = () => change(name)
    nav.append(button)
    return button
  })
  // Don't let an arrow intended for menu navigation steer the car.
  wrap.addEventListener('keydown', (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.target.tagName === 'SELECT') return
    const typing = e.target === input
    if (typing && !['ArrowDown', 'Enter'].includes(e.key)) return
    const active = nav.querySelector('.hot')
    const direction = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const next = buttons[(buttons.indexOf(active) + direction + buttons.length) % buttons.length]
      next.click()
      next.focus()
    } else if (e.key === '/' && !e.repeat) {
      change('Places')
      input.focus()
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || (typing && e.key === 'Enter')) {
      const items = [
        ...wrap.querySelectorAll(
          '#directory > button,#directory .eventRow:not([hidden]) > button:first-child',
        ),
      ]
      const selected = items.indexOf(e.target)
      if (!items.length) return
      if (typing && e.key === 'Enter') items[0].click()
      else if (direction < 0 && selected <= 0) (typing ? input : active).focus()
      else items[Math.min(items.length - 1, selected + direction)].focus()
    } else if (e.key === ' ' && e.target.tagName === 'BUTTON') {
      if (!e.repeat) e.target.click()
    } else return
    e.preventDefault()
    e.stopPropagation()
  })
}
