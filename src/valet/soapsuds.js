import film from './suds.png'

// Use the existing rain canvas and its projected windscreen mask. No
// full-size offscreen buffers. Both passes share one small tiled sheet.
let suds
const ramp = (x) => Math.max(0, Math.min(1, x))
export function lather(g, drops, n, cycle, w, h, focal, bottom, home, arcs) {
  if (!suds) {
    suds = new Image()
    suds.src = film
  }
  const { soap, rinse, elapsed: t } = cycle
  const begin = ramp((soap - 0.021) * 4.622)
  const end = ramp((rinse - 0.556) * 2.573)
  if (begin <= 0 || end >= 1 || !suds.naturalWidth) return
  const pattern = g.createPattern(suds, 'repeat')
  if (!pattern) return
  const time = Math.max(0, t - 1.816)
  const height = Math.min(h, bottom)
  g.save()
  // Sweep a sector out of the remaining foam under each blade. Keep
  // the first chip of the other wiper from punching the film back in.
  const wiped = Math.min(1, Math.max(0, rinse - 0.65) / 0.175)
  if (wiped > 0) {
    const progress = 0.5 - 0.5 * Math.cos(wiped * Math.PI)
    for (const [x, park, stop] of arcs) {
      const X = w * 0.5 + x * focal,
        Y = bottom + focal * 0.037
      const a = park - Math.PI / 2,
        b = a + (stop - park) * progress
      const len = focal * 0.892 * home
      g.beginPath()
      g.rect(0, 0, w, h)
      g.moveTo(X + len * Math.cos(a), Y + len * Math.sin(a))
      g.arc(X, Y, len, a, b)
      g.arc(X, Y, len * 0.277, b, a, true)
      g.closePath()
      g.clip('evenodd')
    }
  }
  // Drift slightly faster at the surface. Let the rinse eat away at
  // the sheet in irregular vertical channels before the last sweep.
  g.beginPath()
  g.moveTo(0, height)
  for (let i = 0; i <= 90; i++) {
    const [, v] = drops[i]
    const line = height * ((end - 0.115) * 1.261 + (v - 0.5) * 0.031 + Math.sin((14 * i) / 90 + time) * 0.043)
    g.lineTo((w * i) / 90, line)
  }
  g.lineTo(w, height)
  g.closePath()
  g.clip()
  for (let j = 0; j < 2; j++) {
    const scale = focal * (j ? 0.00117 : 0.00193)
    g.save()
    g.translate(j ? 0 : w * 0.37, height * time * (j ? 0.114 : 0.072))
    g.scale(scale, scale)
    g.fillStyle = pattern
    g.globalAlpha = ramp(begin * (j ? 1.17 : 1.634)) * (j ? 0.96 : 0.737) * (1 - end * 0.27)
    g.fillRect(-w / scale, -h / scale, (2 * w) / scale, (2 * h) / scale)
    g.restore()
  }
  // Rivulets hanging from denser patches.
  g.lineCap = 'round'
  for (let i = 0; i < n; i += 4) {
    const [u, v, r] = drops[i]
    const x = u * w,
      y = ((v + 0.061 * time * r) % 1) * height
    const size = focal * (0.0018 + 0.0085 * r * r)
    const drop = focal * (v * 0.24 + 0.013) * Math.min(1, time * 0.391)
    g.strokeStyle = i % 3 ? '#eff6ff' : '#f8fcff'
    g.lineWidth = size * 0.79
    g.globalAlpha = begin * (1 - end) * (0.23 + 0.592 * r)
    g.beginPath()
    g.moveTo(x, y)
    g.bezierCurveTo(x + size * 0.5, y + drop * 0.31, x - size * 0.37, y + drop * 0.8, x, y + drop)
    g.stroke()
    g.fillStyle = '#f2f8fe'
    g.beginPath()
    g.ellipse(x, y + drop, size * 0.64, size * 1.28, 0, 0, 6.29)
    g.fill()
  }
  g.restore()
}
