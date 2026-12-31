import * as T from 'three'
import { canvas, pole } from './art.js'
import { bend } from './stationPlan.js'
import { mobile } from './device.js'

const under = 0x273038,
  cream = 0xe6e5df,
  teal = 0x125c51,
  roof = 0x8b9594,
  yellow = 0xffbe25
// Passenger-side detail for the unboardable units shares one texture.
// Keep the Hove train's working doors, seats and aisle in railway.js.
function coachSide() {
  const map = canvas(2048, 352, (g, w, h) => {
    g.fillStyle = '#eeede7'
    g.fillRect(0, 0, w, h)
    g.fillStyle = '#c5cbc7'
    g.fillRect(0, 0, w, 52)
    g.fillStyle = '#f19132'
    g.fillRect(0, 23, w, 5)
    g.fillStyle = '#0c594e'
    g.fillRect(0, 66, w, 154)
    g.fillStyle = '#58a759'
    g.fillRect(0, 219, w, 7)
    g.fillStyle = '#859395'
    g.fillRect(0, h - 25, w, 25)
    g.fillStyle = '#454b4f'
    g.fillRect(0, h - 13, w, 10)
    function rect(x, y, width, height, r, color) {
      g.fillStyle = color
      g.beginPath()
      g.roundRect(x, y, width, height, r)
      g.fill()
    }
    for (const x of [43, 287, 624, 850, 1075, 1300, 1563, 1808]) {
      const compact = x === 287 || x === 1563
      const width = compact ? 139 : 198
      rect(x - 3, 76, width + 6, 135, 17, '#89999d')
      rect(x, 79, width, 129, 17, '#0f2024')
      g.save()
      rect(x + 6, 85, width - 12, 117, 12, '#20333b')
      g.clip()
      g.fillStyle = '#c3dfdf'
      g.fillRect(x + 7, 96, width - 14, 6)
      g.fillStyle = '#759192'
      g.fillRect(x + 12, 124, width - 24, 59)
      for (let i = 0; i < 3; i++) {
        rect(x + 7 + i * 67, 159, 44, 97, 16, '#29454d')
        rect(x + 9 + i * 67, 152, 40, 23, 12, '#557478')
      }
      g.fillStyle = '#273137'
      g.fillRect(x + width * 0.67, 98, 9, 113)
      const reflection = g.createLinearGradient(x, 150, x + width, 68)
      reflection.addColorStop(0, '#739da405')
      reflection.addColorStop(0.5, '#a4c5c461')
      reflection.addColorStop(0.52, '#aec9c380')
      reflection.addColorStop(1, '#ccdad715')
      g.fillStyle = reflection
      g.fillRect(x, 84, width, 119)
      g.restore()
      g.fillStyle = '#839795'
      g.fillRect(x, 111, width, 3)
    }
    for (const x of [518, 1530]) {
      rect(x - 90, 42, 180, 285, 14, '#425354')
      rect(x - 86, 46, 172, 277, 12, '#7ab955')
      for (const d of [-1, 1]) {
        const u = x + d * 42
        rect(u - 29, 85, 58, 129, 18, '#14242b')
        rect(u - 24, 91, 48, 115, 15, '#38535b')
        g.fillStyle = '#c8dcd6'
        g.fillRect(u - 22, 107, 44, 6)
        g.fillStyle = '#848e87'
        g.fillRect(u - 42, 284, 83, 13)
        g.fillStyle = '#cbdad0'
        g.fillRect(u - 24, 63, 50, 9)
        rect(u + 51 * d - 6, 233, 12, 21, 6, '#e9cc4a')
      }
      g.fillStyle = '#263236'
      g.fillRect(x - 3, 49, 6, 276)
    }
    g.fillStyle = '#125b51'
    g.fillRect(920, 247, 206, 38)
    g.font = 'bold 29px Arial'
    g.fillStyle = '#f6f6f0'
    g.textAlign = 'center'
    g.fillText('SOUTHERN', 1024, 277)
    for (const x of [49, 1778]) {
      g.fillStyle = '#4c5b5b'
      g.font = '17px monospace'
      g.fillText('377 205', x + 52, 303)
    }
    const grime = g.createLinearGradient(0, 0, 0, h)
    grime.addColorStop(0, '#1c1b1a56')
    grime.addColorStop(0.29, '#18202100')
    grime.addColorStop(0.7, '#18202104')
    grime.addColorStop(1, '#2f312f68')
    g.fillStyle = grime
    g.fillRect(0, 0, w, h)
  })
  return new T.MeshLambertMaterial({ map })
}

export function stabledTrains(b, put) {
  const side = coachSide(),
    plane = new T.PlaneGeometry()
  const lamp = new T.MeshBasicMaterial({ color: 0xffeeca })
  return (x) => {
    for (let j = 0; j < 4; j++) {
      const v = -56 - 19 * j
      const a = Math.atan((bend(v + 9) - bend(v - 9)) / 18)
      const u = x + bend(v),
        s = Math.sin(a),
        c = Math.cos(a)
      const at = (dx, z) => [u + z * s + dx * c, v + z * c - dx * s]
      const box = (col, dx, y, z, w, h, d, roll = 0) => {
        const [X, Z] = at(dx, z)
        b(col, X, y, Z, w, h, d, a, roll)
      }
      box(under, 0, -0.158, 0, 2.748, 0.42, 18.427)
      box(cream, 0, 1.45, 0, 2.896, 3.035, 18.659)
      box(roof, 0, 3.023, 0, 2.528, 0.308, 18.673)
      box(0x6a7376, 0, 3.181, 0, 1.89, 0.126, 17.82)
      box(under, 0, 1.458, -9.4, 1.427, 2.74, 0.272)
      for (const d of [-1, 1]) {
        const [X, Z] = at(d * 1.467, 0)
        put(plane, side, X, 1.432, Z, 18.635, 2.913, 1, a + (Math.PI * d) / 2, 0, 0, false)
        box(roof, d * 1.286, 2.97, 0, 0.462, 0.22, 18.667, -d * 0.47)
        box(under, d * 1.38, 0.037, 0, 0.18, 0.164, 18.758)
        for (const k of [-1, 1]) {
          const z = k * 6.77
          box(under, d * 1.121, -0.274, z, 0.36, 0.431, 2.93)
          box(0x445054, d * 1.313, -0.302, z, 0.092, 0.127, 1.842)
          if (!mobile)
            for (const wheel of [-0.896, 0.896]) {
              const [x, z0] = at(d * 1.343, z + wheel)
              put(pole, under, x, -0.26, z0, 0.498, 0.182, 0.498, a, Math.PI * 0.5)
              put(pole, 0x7a8689, x, -0.26, z0, 0.248, 0.214, 0.248, a, Math.PI * 0.5)
            }
        }
      }
      for (const k of [-1, 1]) {
        const z = k * 4.52
        box(0xb7bcb9, 0, 3.328, z, 1.786, 0.262, 2.784)
        for (let i = 0; i < (mobile ? 2 : 6); i++)
          box(0x546064, 0, 3.469, z - 1.043 + i * (mobile ? 2 : 0.42), 1.597, 0.035, 0.179)
      }
      if (j !== 0) continue
      box(teal, 0, 1.542, 9.233, 2.912, 3.063, 0.49)
      box(under, 0, 1.515, 9.534, 1.246, 2.983, 0.382)
      box(yellow, 0, 1.553, 9.751, 0.868, 2.742, 0.177)
      box(0x354b50, 0, 2.281, 9.847, 0.652, 0.851, 0.047)
      box(under, 0, 0.096, 9.793, 0.927, 0.251, 0.484)
      box(0x39414a, 0, -0.014, 10.036, 0.581, 0.18, 0.267)
      for (const d of [-1, 1]) {
        box(yellow, d * 0.968, 1.548, 9.544, 0.784, 2.69, 0.361)
        box(under, d * 0.966, 2.063, 9.746, 0.801, 1.36, 0.13)
        box(0x2e474d, d * 0.959, 2.134, 9.821, 0.63, 1.052, 0.064)
        box(0x61797b, d * 0.96, 2.537, 9.861, 0.601, 0.167, 0.021)
        box(under, d * 0.953, 1.91, 9.861, 0.63, 0.028, 0.032, 0.311 * d)
        box(teal, d * 1.116, 0.503, 9.633, 0.542, 0.403, 0.269)
        box(under, d * 0.964, 0.868, 9.763, 0.646, 0.312, 0.158)
        box(lamp, d * 1.071, 0.889, 9.849, 0.214, 0.182, 0.05)
        box(0xc34626, d * 0.821, 0.88, 9.85, 0.136, 0.131, 0.05)
      }
    }
  }
}
