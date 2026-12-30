import * as T from 'three'
import { meshPanel } from './wirework.js'
import { coordinates, courtBanks } from './marinePlan.js'
import { point } from './esplanadePlan.js'
import { barrier, beam, white } from './esplanadeKit.js'
import { canvas, cube, pole } from './art.js'
import { sides, iron } from './siteKit.js'
import { safe, mobile } from './device.js'
import { relief } from './grade.js'

// Four draped surfaces, each painted in the same metre grid as its nets.
// Keep a single copy of the canvas for repeat trips through the district.
const courts = new Map()
function surface(f) {
  if (courts.has(f)) return courts.get(f)
  const { w, d, kind } = f
  const width = Math.min(2048, Math.round(20 * w))
  const map = canvas(width, Math.floor((width * d) / w), (g, W, H) => {
    g.scale(W / w, H / d)
    g.translate(w / 2, d / 2)
    const tennis = kind === 'tennis'
    g.fillStyle = tennis ? '#628775' : kind === 'hockey' ? '#5b893c' : '#467340'
    g.fillRect(-w / 2, -d / 2, w, d)
    if (!tennis) {
      for (let i = 0; i < 16; i++) {
        g.fillStyle = i % 2 ? '#31605434' : '#b5cf5126'
        g.fillRect(-w / 2 + (i * w) / 16, -d / 2, w / 16, d)
      }
    }
    g.strokeStyle = '#f9f7dc'
    g.lineWidth = mobile ? 0.25 : 0.136
    function line(x, z, X, Z) {
      g.beginPath()
      g.moveTo(x, z)
      g.lineTo(X, Z)
      g.stroke()
    }
    function spot(x, z, r) {
      g.fillStyle = '#fffeed'
      g.beginPath()
      g.arc(x, z, r, 0, 2 * Math.PI)
      g.fill()
    }
    if (tennis) {
      for (const [x, z] of f.courts) {
        const [u, v] = coordinates(f, x, z)
        g.save()
        g.translate(u, v)
        g.fillStyle = '#3e6866'
        g.fillRect(-5.452, -11.74, 10.904, 23.48)
        g.lineWidth = mobile ? 0.18 : 0.099
        g.strokeRect(-5.452, -11.74, 10.904, 23.48)
        g.strokeRect(-4.09, -11.74, 8.18, 23.48)
        for (const s of sides) {
          line(-4.09, s * 6.38, 4.09, s * 6.38)
          line(0, s * 11.75, 0, s * 11.52)
        }
        line(0, -6.38, 0, 6.38)
        g.restore()
      }
    } else if (kind === 'hockey') {
      g.strokeRect(-45.7, -27.4, 91.4, 54.8)
      line(0, -27.4, 0, 27.4)
      for (const s of sides) {
        line(s * 22.85, -27.4, s * 22.85, 27.4)
        spot(s * 39.3, 0, 0.21)
        g.save()
        g.scale(s, 1)
        for (const r of [14.63, 19.63]) {
          g.beginPath()
          if (r > 15) g.setLineDash([0.5, 1.3])
          g.arc(45.7, 1.83, r, 0.5 * Math.PI, Math.PI)
          g.arc(45.7, -1.83, r, Math.PI, 1.5 * Math.PI)
          g.stroke()
        }
        g.restore()
      }
    } else {
      g.strokeRect(-28, -14, 56, 28)
      line(0, -14, 0, 14)
      g.beginPath()
      g.arc(0, 0, 5.5, 0, 2 * Math.PI)
      g.stroke()
      for (const s of sides) {
        g.strokeRect(s * 20, -8.2, s * 8, 16.4)
        spot(s * 22, 0, 0.2)
      }
    }
    for (let i = 0; i < (mobile ? 2200 : 38000); i++) {
      const k = Math.sin(i * 93.82) * 113.49
      g.fillStyle = i % 2 ? '#00232825' : '#feffb21e'
      g.fillRect((k % 1) * w * 0.505, ((Math.cos(i * 517.2) * 110) % 1) * d * 0.505, 0.05, 0.09)
    }
  })
  const m = new T.MeshLambertMaterial({ map })
  courts.set(f, m)
  return m
}

export function paintField(surf, f) {
  const { w, d } = f
  const poly = [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([x, z]) => point(f, x / 2, z / 2))
  surf.flat(surface(f), poly, 0.123, 1, [], true, (x, z) => {
    const [u, v] = coordinates(f, x, z)
    return [u / w + 0.5, 0.5 - v / d]
  })
}
function fences(f, visit) {
  const { kind, w, d } = f
  const x = w / 2,
    z = d / 2
  for (const side of sides) {
    visit(side * x, -z, side * x, z)
    if (side === 1) {
      const gap = kind === 'tennis' ? 2 : 4.6
      visit(-x, z, -x + 5, z)
      visit(-x + 5 + gap * 2, z, x, z)
    } else visit(-x, -z, x, -z)
  }
}
export function fieldWalls() {
  for (const f of courtBanks) {
    if (f.kind === 'football') continue
    fences(f, (x, z, X, Z) => barrier(f, x, z, X, Z, 3.28))
    for (const p of f.courts || []) {
      const [u, v] = coordinates(f, ...p)
      barrier(f, u - 6.1, v, u + 6.1, v, 1.07)
    }
  }
}

let playing = false
export function useStadium(on) {
  playing = on
}
export function playingField(f, node, field) {
  const { kind, w, d } = field
  const green = 0x214d40
  const base = (x, z) => relief(...point(field, x, z)) - node.position.y + 0.118
  const tennis = kind === 'tennis',
    hockey = kind === 'hockey'
  if (hockey) {
    node.userData.update = () => {
      node.visible = !playing
    }
    node.userData.update()
  }
  if (tennis || hockey)
    fences(field, (x, z, X, Z) => {
      const count = Math.ceil(Math.hypot(X - x, Z - z) / (safe ? 6.08 : 3.68))
      let prev
      for (let j = 0; j <= count; j++) {
        const a = x + ((X - x) * j) / count,
          b = z + ((Z - z) * j) / count,
          y = base(a, b)
        f.b(green, a, y + 1.55, b, 0.08, 3.44, 0.08)
        if (prev) {
          const [p, q, r] = prev
          if (!safe) beam(f, green, p, q + 3.164, r, a, y + 3.164, b, 0.058, cube)
          beam(f, hockey ? 0x35482b : green, p, q + 0.075, r, a, y + 0.075, b, hockey ? 0.183 : 0.105, cube)
          meshPanel(f, p, q, r, a, y, b, 3.19)
        }
        prev = [a, y, b]
      }
    })
  if (tennis) {
    for (const p of field.courts) {
      const [x, z] = coordinates(field, ...p)
      for (const s of sides) {
        const X = x + 6.05 * s,
          y = base(X, z),
          h = base(x, z)
        f.put(pole, iron, X, y + 0.534, z, 0.112, 1.064, 0.112)
        beam(f, white, X, y + 1.054, z, x, h + 0.92, z, 0.068, cube)
        meshPanel(f, X, y, z, x, h, z, 0.97, 1)
      }
    }
    return
  }
  const post = hockey ? 1.83 : 2.54
  const depth = hockey ? 1.67 : 1.44
  const goalLine = hockey ? 45.7 : 28
  for (const a of sides) {
    const x = goalLine * a,
      X = x + a * depth
    const y = base(x, 0)
    for (const s of sides) {
      const z = s * post
      f.b(white, x, y + 1.03, z, 0.113, 2.17, 0.113)
      beam(f, white, x, y + 2.055, z, X, y + 1.72, z, 0.084, cube)
      beam(f, white, X, y + 1.72, z, X, y, z, 0.072, cube)
      meshPanel(f, x, y, z, X, y, z, 1.81, 2)
      if (hockey) {
        f.b(green, (x + X) / 2, y + 0.217, z, depth, 0.437, 0.06)
        f.put(pole, white, x, base(x, s * 27.4) + 0.77, s * 27.4, 0.045, 1.56, 0.045)
        f.b(0xfbb32b, x + 0.181, base(x, s * 27.4) + 1.43, s * 27.4, 0.36, 0.22, 0.028)
      }
    }
    f.b(white, x, y + 2.08, 0, 0.117, 0.111, post * 2 + 0.107)
    if (hockey) f.b(green, X, y + 0.218, 0, 0.108, 0.452, post * 2 + 0.059)
    meshPanel(f, X, y, -post, X, y, post, 1.72, 2)
    if (hockey)
      for (const side of sides) {
        for (const u of [-1, 0, 1]) {
          if (a < 0 && u === 0) continue
          const z = side * (d / 2 + 0.26),
            v = u * (w / 2 - 0.89)
          const h = base(v, z)
          f.put(pole, 0x546259, v, h + 7, z, 0.177, 14.1, 0.177)
          f.b(iron, v, h + 13.81, z, 2.024, 0.313, 0.3)
          for (const b of sides)
            f.b(white, v + b * 0.49, h + 13.757, z - 0.143 * side, 0.862, 0.529, 0.27, 0, 0, -side * 0.5)
        }
      }
  }
}
