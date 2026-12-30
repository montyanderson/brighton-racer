import * as T from 'three'
import { canvas } from './art.js'
import { mobile } from './device.js'
import { across, along } from './gardnerPlan.js'

// Keep the decorative random stream independent of traffic and pedestrians.
export function dice(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
}

// One sheet for the small painted pieces on both sides of the road.
let signs, leaves
export function graphics() {
  if (signs) return signs
  const map = canvas(1536, 1536, (g) => {
    function tile(col, row, bg, draw) {
      g.save()
      g.translate(col * 512, row * 384)
      g.beginPath()
      g.rect(0, 0, 512, 384)
      g.clip()
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, 512, 384)
      }
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      draw()
      g.restore()
    }
    function line(t, y, size, ink = '#fff8de', f = 'bold Georgia', x = 256, max = 450) {
      g.font = f.replace(' ', ' ' + size + 'px ')
      g.fillStyle = ink
      g.fillText(t, x, y, max)
    }
    function cup(x, y, r, colour) {
      g.save()
      g.translate(x, y)
      g.scale(r, r)
      g.fillStyle = '#eb3850'
      g.rotate(0.16)
      g.fillRect(4, -104, 9, 112)
      g.rotate(-0.16)
      const grad = g.createLinearGradient(-37, 0, 37, 0)
      ;['#ffffff', colour, colour, '#fff2d9'].forEach((c, i) => grad.addColorStop([0, 0.13, 0.71, 1][i], c))
      g.fillStyle = grad
      g.beginPath()
      g.moveTo(-38, -55)
      g.lineTo(-29, 52)
      g.lineTo(29, 52)
      g.lineTo(38, -55)
      g.fill()
      g.fillStyle = '#281020'
      for (let j = 0; j < 14; j++) {
        g.beginPath()
        g.arc(-23 + (j % 5) * 11, 45 - Math.floor(j / 5) * 10 + Math.sin(j * 21) * 4, 5, 0, 6.29)
        g.fill()
      }
      g.fillStyle = '#ffedd9'
      g.fillRect(-42, -58, 84, 7)
      g.fillStyle = '#d21231'
      g.beginPath()
      g.arc(0, -16, 21, 0, 6.29)
      g.fill()
      line('Pearls', -16, 13, 'white', 'bold Arial', 0, 41)
      g.restore()
    }
    tile(0, 0, '#faf1de', () => {
      g.fillStyle = '#bd1224'
      g.fillRect(0, 0, 512, 71)
      line('BUBBLE TEA', 39, 43, 'white', 'bold Arial')
      line('Find your flavour', 109, 33, '#b91932', 'italic Georgia')
      cup(137, 269, 1.37, '#ef8462')
      cup(374, 269, 1.37, '#b5be7a')
      cup(256, 249, 1.9, '#ffc14a')
    })
    tile(1, 0, '#fff4df', () => {
      line('M I L K   T E A', 47, 40, '#b61622', 'bold Arial')
      ;['CLASSIC', 'TARO', 'MANGO', 'MATCHA'].forEach((name, j) => {
        cup(75 + j * 121, 211, 1.24, ['#c28550', '#c3a6e3', '#ffb934', '#9bb450'][j])
        line(name, 320, 21, '#993443', 'bold Arial', 75 + j * 121, 105)
      })
    })
    tile(2, 0, '#22292b', () => {
      g.strokeStyle = '#d5b78c'
      g.lineWidth = 5
      g.strokeRect(17, 14, 478, 356)
      line('TODAY', 70, 54, '#ffdeab')
      line('Flat white      3.40', 157, 34)
      line('Fresh pastries    3', 219, 34)
      line('Lunch  12 — 3', 308, 42, '#ffd89b', 'italic Georgia')
    })
    tile(0, 1, '#c42232', () => {
      // Leave space between the two transom lights for the centre stile.
      line('Ice Tea', 200, 197, 'white', 'normal Arial', 108, 177)
      line('Bubble Tea', 200, 197, 'white', 'normal Arial', 365, 246)
    })
    tile(1, 1, null, () => {
      g.fillStyle = '#b81826'
      g.beginPath()
      g.ellipse(256, 192, 245, 184, 0, 0, Math.PI * 2)
      g.fill()
      line('5', 212, 304, 'white', 'bold Arial')
    })
    tile(2, 1, '#27332e', () => {
      line('Store hours', 92, 65, '#e8c599', 'italic Georgia')
      line('MON — SAT     10 — 6', 198, 35, 'white', 'bold Arial')
      line('SUNDAY          11 — 5', 273, 35, 'white', 'bold Arial')
    })
    tile(0, 2, '#f2e6d0', () => {
      line('Freshly baked', 89, 67, '#283b39', 'italic Georgia')
      line('SOURDOUGH', 202, 56, '#a23b25')
      line('BREAD  •  CAKES', 302, 39, '#283b39')
    })
    tile(1, 2, '#242629', () => {
      line('ESPRESSO', 56, 53)
      for (let i = 0; i < 5; i++)
        line(
          [
            'Long Black     3.20',
            'Macchiato       3.25',
            'Flat White      3.40',
            'Cappuccino    3.65',
            'Filter coffee    3.10',
          ][i],
          128 + i * 49,
          35,
        )
    })
    tile(2, 2, '#143a45', () => {
      line('NORTH', 91, 96, '#f7c364')
      line('LAINE', 190, 96, '#ffe8bc')
      line('B R I G H T O N', 318, 38)
    })
    for (let i = 0; i < 3; i++)
      tile(i, 3, '#222427', () => {
        const gradient = g.createLinearGradient(0, 0, 0, 384)
        gradient.addColorStop(0, '#080c11')
        gradient.addColorStop(1, ['#766958', '#383e4b', '#ab8065'][i])
        g.fillStyle = gradient
        g.fillRect(0, 0, 512, 384)
        for (let k = 0; k < 2; k++)
          for (let j = 0; j < 105; j++) {
            g.fillStyle = 'rgba(225,203,169,' + (0.27 + 0.13 * Math.sin(j * 0.16)) + ')'
            g.fillRect(k ? 512 - j : j, 0, 1, 384)
          }
        if (i === 1)
          for (let j = 0; j < 17; j++) {
            g.fillStyle = '#b8a182'
            g.fillRect(0, 18 * j, 512, 9)
            g.fillStyle = '#5f5041'
            g.fillRect(0, 18 * j + 9, 512, 4)
          }
        if (i === 2) {
          const glow = g.createRadialGradient(274, 152, 8, 274, 152, 160)
          glow.addColorStop(0, '#ffe1a6')
          glow.addColorStop(1, '#cf762000')
          g.fillStyle = glow
          g.fillRect(0, 0, 512, 384)
          g.fillStyle = '#171313'
          g.fillRect(266, 0, 5, 111)
          g.fillStyle = '#ffd38a'
          g.fillRect(214, 109, 108, 41)
        }
      })
  })
  return (signs = new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: 0.42 }))
}

function pavingMap() {
  const rand = dice(503)
  const map = canvas(1024, 1024, (g) => {
    g.fillStyle = '#746859'
    g.fillRect(0, 0, 1024, 1024)
    // Two header courses at the granite kerb, russet stretchers behind.
    for (let j = -1; j < 32; j++)
      for (let i = 0; i < 12; i++) {
        const kerb = i === 0,
          header = i < 3
        const x = kerb ? 0 : (i - 1) * 88 + 56,
          y = j * 32 + (i % 2) * 16
        const w = kerb ? 56 : 88,
          h = kerb ? 128 : 32
        if (kerb && j % 4) continue
        const u = rand() * 23 + rand() * 27
        g.fillStyle = kerb
          ? 'rgb(' + (150 + u) + ',' + (147 + u) + ',' + (141 + u) + ')'
          : 'rgb(' + (127 + u) + ',' + ((header ? 86 : 74) + u) + ',' + (60 + u) + ')'
        g.fillRect(x + 1, y + 1, w - 2, h - 2)
        g.fillStyle = '#33231955'
        g.fillRect(x + 1, y + 1, w - 2, 1.6)
        g.fillStyle = '#ffe9cc6b'
        g.fillRect(x + 2, y + h - 3, w - 4, 2)
      }
    const shade = g.createLinearGradient(0, 0, 1024, 0)
    ;[
      [0, '#26191544'],
      [0.03, '#ffffff0d'],
      [0.12, '#11081248'],
      [0.24, '#160e1305'],
      [0.58, '#1d091111'],
      [0.79, '#19091142'],
      [1, '#120911df'],
    ].forEach(([p, c]) => shade.addColorStop(p, c))
    g.fillStyle = shade
    g.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 1900; i++) {
      g.fillStyle = i % 2 ? '#22161509' : '#fff9dc0b'
      g.fillRect(rand() * 1024, rand() * 1024, rand() * 84, rand() * 48)
    }
    const { width, height } = g.canvas,
      img = g.getImageData(0, 0, width, height)
    for (let i = 0; i < img.data.length; i += 4) {
      const grit = (rand() + rand() - 1) * 37
      for (let k = 0; k < 3; k++) img.data[i + k] += grit
    }
    g.putImageData(img, 0, 0)
  })
  map.wrapT = T.RepeatWrapping
  const mat = new T.MeshStandardMaterial({
    map,
    roughness: 0.85,
    bumpMap: mobile ? null : map,
    bumpScale: 0.012,
  })
  mat.userData.floor = true
  mat.userData.groundUV = (x, z) => [(Math.abs(across(x, z)) - 2.67) / 3.32, along(x, z) / 3.58]
  return mat
}
export function paving(surf, pt) {
  const mat = pavingMap()
  for (const s of [-1, 1]) {
    const start = s * 2.67,
      end = s * 5.99
    surf.flat(mat, [pt(start, -4), pt(start, -145), pt(end, -145), pt(end, -4)], 0.126, 1)
  }
}

export function leafSprigs() {
  if (leaves) return leaves
  const rng = dice(33)
  const map = canvas(384, 384, (g) => {
    for (let i = 0; i < 110; i++) {
      const r = 155 * Math.sqrt(rng()),
        a = i * 2.4
      g.save()
      g.translate(192 + r * Math.cos(a), 192 + r * Math.sin(a))
      g.rotate(a + rng() * 0.8)
      const size = 0.52 + rng() * 0.59
      g.scale(size, size)
      const c = ['#58713a', '#9cad49', '#454f26', '#87933b', '#6f852f', '#a9b754', '#5f7834'][i % 7]
      g.fillStyle = c
      g.beginPath()
      g.moveTo(-22, 0)
      g.bezierCurveTo(-6, -21, 19, -9, 31, 0)
      g.bezierCurveTo(5, 15, -9, 12, -22, 0)
      g.fill()
      g.fillStyle = '#fffbaa50'
      g.fillRect(-21, -1, 42, 2)
      g.restore()
    }
  })
  return (leaves = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    alphaTest: 0.38,
    emissive: 0x172307,
    emissiveIntensity: 0.38,
  }))
}
