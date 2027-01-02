import { lather } from './valet/soapsuds.js'
import { rand } from './art.js'
import { mobile, safe } from './device.js'

// Pivot, blade length and travel are in the same projected units as the
// dashboard. Each arm clears its own sweep and leaves beads at the edge.
const arcs = [
  [-0.431, -1.435, 0.107],
  [0.291, -1.417, 0.349],
]
function blades(g, phase, scale, top, bottom, home, width) {
  g.save()
  g.translate(width * 0.5, bottom)
  g.scale(scale, scale)
  g.beginPath()
  g.moveTo(-1.385, 0)
  g.lineTo(-1.249, top)
  g.lineTo(0.531, top)
  g.lineTo(0.727, 0)
  g.closePath()
  g.clip()
  g.lineCap = 'round'
  for (const [x, park, end] of arcs) {
    const theta = park + (end - park) * phase
    const len = home * 0.892
    g.save()
    g.translate(x, 0.037)
    g.rotate(theta)
    const line = (a, b, c, d, r, ink) => {
      g.beginPath()
      g.moveTo(a, b)
      g.lineTo(c, d)
      g.lineWidth = r
      g.strokeStyle = ink
      g.stroke()
    }
    line(0, 0, -0.022, -len * 0.541, 0.014, '#1b1f26')
    line(-0.022, -len * 0.541, 0.014, -len * 0.687, 0.011, '#22252e')
    line(0, -0.01, -0.022, -len * 0.541, 0.003, '#59606b')
    line(0.014, -len * 0.283, 0.014, -len, 0.024, '#13171d')
    line(0.014, -len * 0.292, 0.014, -len * 0.993, 0.004, '#5a616b')
    line(0.006, -len * 0.671, 0.022, -len * 0.672, 0.025, '#242832')
    g.restore()
  }
  g.restore()
}

export function weather(renderer) {
  const layer = document.createElement('canvas')
  layer.className = 'rain'
  document.querySelector('#hud').prepend(layer)
  const g = layer.getContext('2d')
  const drops = Array.from({ length: 680 }, () => [rand(), rand(), rand()])
  const cleaned = new Float32Array(drops.length).fill(-1)
  let wet = false
  function change() {
    wet = !wet
    layer.hidden = !wet
    renderer.domElement.classList.toggle('wet', wet)
    return wet
  }
  function draw(t, cockpit, speed, camera, screen = false, wash) {
    if (!wet && !wash) return
    const w = innerWidth,
      h = innerHeight
    if (w !== layer.width || h !== layer.height) {
      layer.width = w
      layer.height = h
    }
    const focal = h * 0.5 * camera.projectionMatrix.elements[5]
    const bottom = h * 0.5 + 0.209 * focal
    const low = screen === 'low'
    const top = low ? -0.448 : -0.801
    const home = low ? 0.509 : 0.882
    g.clearRect(0, 0, w, h)
    if (cockpit) {
      g.save()
      g.beginPath()
      // Match the scuttle and instrument cowling. Keep the interior dry.
      const x = (u) => w * 0.5 + u * focal
      const y = (v) => bottom + v * focal
      const upper = screen ? y(top) : 0
      g.moveTo(0, upper)
      g.lineTo(w, upper)
      g.lineTo(w, y(wash ? -0.037 : -0.114))
      g.lineTo(x(0.706), bottom)
      g.lineTo(x(0.41), bottom)
      g.lineTo(x(0.278), y(-0.067))
      g.lineTo(x(-0.278), y(-0.067))
      g.lineTo(x(-0.313), bottom)
      g.lineTo(x(-0.383), bottom)
      g.lineTo(x(-0.392), y(-0.027))
      g.lineTo(x(-0.808), y(-0.027))
      g.lineTo(x(-0.817), bottom)
      g.lineTo(x(-1.22), bottom)
      g.lineTo(0, y(-0.096))
      g.closePath()
      if (screen) {
        const right = low ? 0.656 : 0.692
        const edge = low ? 0.641 : 0.49
        g.moveTo(x(right), bottom)
        g.lineTo(x(right + 0.106), bottom)
        g.lineTo(x(edge + 0.111), upper)
        g.lineTo(x(edge), upper)
        g.closePath()
      }
      g.clip('evenodd')
    }
    g.lineWidth = cockpit ? 0.956 : 1.24
    g.strokeStyle = cockpit ? '#e2f3ff39' : '#e2f3ff61'
    g.beginPath()
    const phase = wash
      ? (1 - Math.cos(Math.max(0, wash.rinse - 0.65) * ((Math.PI * 2) / 0.35))) * 0.5
      : (1 - Math.cos(t * 4.64)) * 0.5
    const count = mobile ? (safe ? 298 : 474) : drops.length
    if (wash) {
      g.globalAlpha = Math.min(1, Math.max(0, (wash.wet - 0.48) * 2.05)) * (1 - wash.dry)
      if (screen) lather(g, drops, count, wash, w, h, focal, bottom, home, arcs)
    }
    if (!wash)
      for (let j = 0; j < count; j++) {
        const [u, v, r] = drops[j]
        const x = ((u + t * 0.172 * r) % 1) * w,
          y = ((v + t * (1.31 + r)) % 1) * h
        g.moveTo(x, y)
        g.lineTo(x + 3 + (x - w * 0.5) * speed * 0.00054, y + 8 + r * 17)
      }
    g.stroke()
    if (!cockpit) return
    if (screen) {
      const length = home * 0.892
      bead: for (let i = 0; i < count; i++) {
        const [u, v, r] = drops[i]
        const x = u * w,
          y = ((v + t * r * 0.047) % 1) * h
        if (y > bottom || y < bottom + top * focal) continue
        const px = (x - w * 0.5) / focal
        const py = 0.037 + (bottom - y) / focal
        for (const [pivot, park, end] of arcs) {
          const theta = park + (end - park) * phase
          const dx = px - pivot
          const along = dx * Math.sin(theta) + py * Math.cos(theta)
          if (along < length * 0.264 || along > length * 1.026) continue
          const across = dx * Math.cos(theta) - py * Math.sin(theta)
          if (Math.abs(across - 0.014) < 0.096) {
            cleaned[i] = t
            continue bead
          }
        }
        const grow = Math.min(1, Math.max(0, (t - cleaned[i] - 0.383 - r * 0.413) * 2.7))
        if (!grow) continue
        const swell = (0.74 + r * 2.61) * grow
        g.fillStyle = '#18233252'
        g.beginPath()
        g.ellipse(x, y, swell, swell * (1.027 + r * 0.73), -0.056, 0, 6.29)
        g.fill()
        g.fillStyle = '#b9e3ff82'
        g.beginPath()
        g.ellipse(x - 0.23 * swell, y - 0.25 * swell, swell * 0.74, swell * 1.018, 0, 0, 6.29)
        g.fill()
        if (swell > 1.25) {
          g.fillStyle = '#eff9ffe3'
          g.fillRect(x - 0.474 * swell, y + 0.254 * swell, 1.337, 1.143)
        }
      }
      g.globalAlpha = 1
      blades(g, phase, focal, top, bottom, home, w)
    }
    g.restore()
  }
  return { change, draw, layer }
}
