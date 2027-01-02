// Pointer capture keeps an orbit going as the finger passes over the
// shutter. The second finger turns the same gesture into a pinch.
export function finderInput(glass, rig, lens, settings, invalidate, clear) {
  const active = new Map()
  let span = 0
  function gap() {
    const [a, b] = active.values()
    return Math.max(10, Math.hypot(a.x - b.x, a.y - b.y))
  }
  glass.oncontextmenu = (e) => e.preventDefault()
  glass.onpointerdown = (e) => {
    if (clear(false) || active.size >= 2) return
    e.preventDefault()
    glass.setPointerCapture(e.pointerId)
    active.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (active.size === 2) span = gap()
  }
  glass.onpointermove = (e) => {
    const pt = active.get(e.pointerId)
    if (!pt) return
    const dx = e.clientX - pt.x,
      dy = e.clientY - pt.y
    pt.x = e.clientX
    pt.y = e.clientY
    if (active.size === 2) {
      const next = gap()
      settings.zoom((lens.mm * next) / span)
      span = next
    } else {
      const pan = !rig.orbit || e.shiftKey || e.buttons === 2
      const unit = pan ? 36 / lens.mm / Math.max(innerWidth, innerHeight) : 4.2 / innerWidth
      rig.aim(-dx * unit, dy * unit, pan)
      invalidate(true)
    }
  }
  glass.onpointercancel = glass.onpointerup = glass.onlostpointercapture = (e) => active.delete(e.pointerId)
  glass.onwheel = (e) => {
    e.preventDefault()
    const y = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? innerHeight : 1)
    settings.zoom(lens.mm * Math.exp(Math.min(0.285, Math.max(-0.285, -y * 0.0019))))
  }
  const dir = {
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    KeyA: [-1, 0],
    KeyD: [1, 0],
    KeyW: [0, 1],
    KeyS: [0, -1],
  }
  return (e) => {
    if (e.code === 'Equal' || e.code === 'Minus') {
      settings.zoom(lens.mm * (e.code === 'Equal' ? 1.053 : 1 / 1.053))
      return true
    }
    const d = dir[e.code]
    if (!d || (e.target.type === 'range' && e.code.startsWith('Arrow'))) return false
    const pan = e.shiftKey || !rig.orbit
    const fine = pan ? 0.607 / lens.mm : 0.054
    rig.aim(d[0] * fine, d[1] * fine, pan)
    invalidate(true)
    return true
  }
}
