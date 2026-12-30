import * as T from 'three'
import { canvas } from '../art.js'
import { mobile, safe } from '../device.js'
import { tilework } from './shopArt.js'
import retail from '../textures/entrance6.jpg?no-inline'
import kitchen from '../textures/entrance7.jpg?no-inline'

const black = 0x202221,
  white = 0xf4f1e2,
  taupe = 0xbaad97,
  teal = 0x007c85
let stone
function limestone() {
  if (stone) return stone
  const map = canvas(512, 384, (g) => {
    let state = 113
    const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    g.fillStyle = '#ad9f8a'
    g.fillRect(0, 0, 512, 384)
    for (let row = 0; row < 8; row++)
      for (let i = -1; i < 4; i++) {
        const x = 128 * i + (row % 2) * 64,
          y = 48 * row
        g.fillStyle = ['#d2c6b2', '#cfc4b2', '#d0c6b4', '#cdc1ad', '#cabfae'][Math.floor(random() * 5)]
        g.fillRect(x + 0.5, y + 0.5, 127.25, 47.3)
      }
    const rain = g.createLinearGradient(0, 0, 0, 384)
    rain.addColorStop(0, '#372e19aa')
    rain.addColorStop(0.19, '#41371941')
    rain.addColorStop(0.39, '#59493406')
    rain.addColorStop(0.75, '#6454390b')
    rain.addColorStop(1, '#45382657')
    g.fillStyle = rain
    g.fillRect(0, 0, 512, 384)
    for (let i = 0; i < 18000; i++) {
      g.fillStyle = random() < 0.5 ? '#43362315' : '#fffbda28'
      g.fillRect(random() * 512, random() * 384, 0.5 + random() * 3, random() * 4)
    }
    for (let i = 0; i < 478; i++) {
      g.fillStyle = random() < 0.5 ? '#3b341819' : '#fffde911'
      g.fillRect(random() * 512, random() * 16, random() * 11, random() ** 3 * 121)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return (stone = new T.MeshLambertMaterial({ map, emissive: 0x302310, emissiveIntensity: 0.123 }))
}
function render(f, x, y, w, h, v = 0.085) {
  f.b(0xc3b397, x, y + h * 0.5, v - 0.134, w, h, 0.255)
  f.panel(limestone(), x, y, v, w, h, w / 5.441, 1)
}

function steel(f, x, y, w, h, n, rows = 3, v = 0.175) {
  const { b, glass } = f
  b(0x928576, x, y, v - 0.03, w + 0.145, h + 0.161, 0.178)
  b(0x404d54, x, y, v + 0.081, w, h, 0.079)
  const pane = w / n
  for (let i = 0; i < n; i++) {
    const u = x + pane * (i + 0.5) - w / 2
    b(i % 3 === 1 ? 0x718089 : 0x465358, u, y, v + 0.12, pane - 0.037, h, 0.027)
    glass(u, y - h / 2, v + 0.155, pane - 0.041, h)
  }
  for (let j = 0; j <= n; j++) b(white, x + w * (j / n - 0.5), y, v + 0.188, 0.054, h, 0.08)
  for (let j = 0; j <= rows; j++) b(white, x, y + h * (j / rows - 0.5), v + 0.189, w + 0.082, 0.047, 0.081)
  b(taupe, x, y - h / 2 - 0.066, v + 0.172, w + 0.262, 0.12, 0.331)
}

function counter(f, x, y, v, w) {
  f.b(0x59453a, x, y + 0.518, v, w, 1.015, 0.552)
  for (let i = 0; i < 5; i++)
    f.b(i % 2 ? 0xe8c98e : 0x8b7357, x, y + 0.192 + i * 0.167, v + 0.282, w - 0.108, 0.082, 0.047)
  f.b(0xe4d7c7, x, y + 1.045, v, w + 0.095, 0.102, 0.755)
}

export function burgers(f) {
  const { b, print, photo, plan, room, jamb, glass, upper, badge, guest } = f
  const { mid, left, right, width, door, gap } = plan
  room(black, 0x392b21, 2.51)
  photo(kitchen, mid, 0.1, -2.396, width, 2.464, 0.036, 0.046, 0.972, 0.925)
  // The upper rooms are visible from the pavement between the stone piers.
  render(f, mid, 3.425, width, 3.352)
  b(0xcabea8, mid, 6.752, 0.023, width + 0.063, 0.193, 0.421)
  for (let k = -1; k <= 1; k++) {
    const u = mid + k * 2.674
    upper(u, 4.871, 1.886, 1.895, 0x24201f, 0.207, 3, false)
    b(0x322e2a, u, 4.972, 0.425, 1.894, 0.059, 0.069)
    b(0x2e2720, u, 4.302, 0.433, 1.848, 0.127, 0.048)
    b(0xb8b8af, u + 0.366, 4.557, 0.381, 0.053, 0.234, 0.065)
    b(0x947148, u + 0.366, 4.692, 0.399, 0.352, 0.068, 0.059)
    b(0xe1d4bd, u, 3.816, 0.402, 2.155, 0.124, 0.359)
  }
  for (const k of [-1, 1]) {
    b(taupe, mid + k * 2.958, 6.825, 0.024, 2.96, 0.373, 0.42)
    b(0x988c79, mid + k * 2.958, 7.011, 0.041, 3.022, 0.076, 0.444)
  }
  render(f, mid, 6.258, 3.386, 1.38, 0.238)
  b(0xd3c3aa, mid, 7.672, 0.073, 3.023, 0.397, 0.437)
  b(0xe9ddc3, mid, 7.881, 0.11, 3.125, 0.101, 0.465)
  print('date', mid, 6.643, 0.252, 2.144, 0.744)
  f.rod(0x766554, mid, 7.038, 0.293, 0.422, 0.076, 0.43, 0, Math.PI / 2)
  f.rod(0xc6b895, mid, 7.038, 0.334, 0.368, 0.069, 0.368, 0, Math.PI / 2)
  for (let i = 0; i < 8; i++) b(0x685739, mid, 7.038, 0.373, 0.307, 0.013, 0.044, (i * Math.PI) / 8)
  // Deep timber sign, yellow arches and a projecting two-sided blade.
  b(black, mid, 3.058, 0.15, width, 1.065, 0.491)
  b(0x353331, mid, 3.56, 0.23, width + 0.06, 0.077, 0.514)
  print('mac', mid + 0.549, 2.691, 0.404, 3.623, 0.723)
  print('arch', left + 1.64, 2.663, 0.406, 1.172, 0.815)
  badge('arch', right - 0.104, 3.142, 0.873, 0.72)
  jamb(door, gap, black)
  for (const d of [-1, 1]) {
    const a = d < 0 ? left + 0.178 : door + gap / 2 + 0.159,
      end = d < 0 ? door - gap / 2 - 0.159 : right - 0.119
    const x = (a + end) / 2
    f.shopWindow(a, end, 2, 0x282425, 0.394, 2.431, 0.197)
    b(0x43372b, x, 0.412, 0.274, end - a, 0.193, 0.19)
    counter(f, x, 0.031, -1.27, end - a - 0.152)
    for (let j = 0; j < 2; j++) {
      const u = x + (j - 0.5) * (end - a) * 0.472
      b(0x282b28, u, 0.801, 0.224, (end - a) * 0.444, 0.691, 0.034)
      print('ghost-arch', u, 0.495, 0.249, (end - a) * 0.426, 0.657)
    }
    const u = door + d * (gap / 2 - 0.32)
    glass(u, 0.173, -0.627, 0.639, 2.184)
    b(black, u + d * 0.306, 1.282, -0.623, 0.061, 2.436, 0.086)
    b(0xb9ad94, u, 1.04, -0.596, 0.63, 0.061, 0.074)
    b(black, u - d * 0.306, 1.282, -0.623, 0.061, 2.436, 0.086)
  }
  print('stripe', mid + 2.69, 1.798, -1.629, 2.154, 0.584)
  print('card1', left + 0.864, 1.264, 0.146, 0.561, 0.806)
  guest(-2.491, -1.842, Math.PI, false, true)
}

export function discount(f) {
  const { b, plan, room, glass, photo, print, jamb } = f
  const { mid, width, left, right, door, gap } = plan
  room(teal, 0x3d342c, 2.286, 2.829)
  render(f, mid, 3.331, width, 6.238)
  for (const y of [3.579, 6.601, 9.472]) {
    b(0xab9e87, mid, y, 0.175, width + 0.052, 0.092, 0.339)
    b(0x93846e, mid, y - 0.049, 0.211, width, 0.035, 0.32)
  }
  const span = width * 0.5 - 3.478
  for (const k of [-1, 1]) {
    const u = mid + k * (span / 2 + 3.436)
    const section = span / 5
    for (const y of [4.655, 7.938]) {
      b(0x272e30, u, y, 0.178, span - 0.158, 1.562, 0.143)
      for (let i = -2; i <= 2; i++) {
        const x = u + section * i
        steel(f, x, y, section - 0.29, 1.471, 2, 3, 0.212)
      }
    }
    b(0xb7aa92, u, 9.564, 0.056, span, 0.253, 0.337)
  }
  render(f, mid, 3.465, 6.753, 6.461, 0.34)
  b(0xa49278, mid, 9.91, 0.163, 6.871, 0.148, 0.641)
  for (const j of [-1, 0, 1]) {
    const x = mid + 2.026 * j,
      w = j ? 1.282 : 1.676
    steel(f, x, 6.384, w, 4.982, j ? 2 : 3, 8, 0.418)
    b(0xe0cdb6, x, 6.33, 0.631, w + 0.084, 0.273, 0.147)
  }
  for (const j of [-1, 1]) {
    const x = mid + 1.089 * j
    b(0xb7a187, x, 6.632, 0.56, 0.379, 5.885, 0.248)
    b(0xd4c1a4, x, 6.51, 0.704, 0.176, 5.638, 0.074)
    f.rod(0xb39a72, x, 9.303, 0.706, 0.614, 0.135, 0.614, 0, Math.PI / 2)
    f.rod(0x7f6d56, x, 9.303, 0.784, 0.397, 0.059, 0.397, 0, Math.PI / 2)
    for (let i = 0; i < 8; i++) b(0xd1bc95, x, 9.303, 0.829, 0.377, 0.034, 0.055, (i * Math.PI) / 8)
  }
  b(0xb8a78f, mid, 10.038, 0.036, 3.96, 0.423, 0.786)
  b(0xd8cab1, mid, 10.284, 0.046, 4.211, 0.123, 0.862)
  b(0x181b19, mid, 3.126, 0.135, width, 0.893, 0.468)
  b(0x161916, mid, 2.665, 0.182, width, 0.123, 0.559)
  b(0x6f6b5d, mid, 3.541, 0.153, width, 0.083, 0.515)
  for (const [id, x, w] of [
    ['gym', left + 1.424, 2.663],
    ['pound', -5.314, 7.844],
    ['pep', 1.528, 4.661],
    ['pound', 8.079, 7.503],
    ['pep', 14.064, 3.743],
  ]) {
    print(id, x, 2.749, 0.383, id === 'pound' ? w : Math.min(w, 2.604), 0.707)
  }
  // Leave the opening broad enough for game cars. The glass doors slide
  // back in front of the side panes rather than obstructing the passage.
  const start = door - gap / 2,
    end = door + gap / 2
  for (const [a, z, sections] of [
    [left + 0.153, -9.353, 2],
    [-9.241, start - 0.17, 5],
    [end + 0.173, right - 0.17, 4],
  ]) {
    const offset = (a + z) / 2,
      size = z - a,
      step = size / sections
    f.shopWindow(a, z, sections, a < -10 ? black : teal, 0.538, 2.562, 0.149)
    for (let i = 0; i < sections; i++) {
      const x = a + (i + 0.5) * step
      photo(
        retail,
        x,
        0.251,
        -2.163,
        step + 0.013,
        2.306,
        0.06 + (i % 4) * 0.17,
        0.109,
        0.324 + (i % 4) * 0.17,
        0.894,
      )
      if (!safe) {
        for (let j = 0; j < 4; j++) {
          b(white, x, 0.554 + 0.408 * j, -1.163, step - 0.159, 0.053, 0.448)
          const goods = [0x8b4051, 0xe4be52, 0x395964, 0x66a86e, 0xbc8054]
          for (let m = -3; m <= 3; m++) {
            b(
              goods[(m + 3 + i + j) % 5],
              x + m * step * 0.112,
              0.723 + 0.408 * j,
              -1.166,
              step * 0.105,
              0.283,
              0.287,
            )
          }
        }
      }
      if ((i === 1 || i === 3) && sections > 2)
        print(i === 1 ? 'offers' : 'price', x - 0.034, 1.12, 0.103, 0.814, 0.858)
      b(0x2c2a24, a + step * i, 1.488, 0.164, 0.079, 2.263, 0.116)
    }
    if (a < -10) b(black, offset, 1.173, 0.258, size, 0.124, 0.11)
    for (const k of [-1, 1]) b(black, offset + (k * (size - 0.132)) / 2, 1.228, 0.143, 0.158, 2.851, 0.289)
  }
  jamb(door, gap, 0x1f2624, 2.55)
  photo(retail, door, 0.129, -2.063, gap + 1.375, 2.538, 0.128, 0.043, 0.886, 0.931)
  for (const k of [-1, 1]) {
    const u = door + k * (gap / 2 - 0.43)
    glass(u, 0.206, -0.498, 0.856, 2.187)
    b(teal, u, 0.249, -0.473, 0.856, 0.238, 0.072)
    for (const d of [-1, 1]) b(0x252a26, u + d * 0.421, 1.357, -0.472, 0.074, 2.345, 0.096)
    b(0xbdd2cd, u, 1.165, -0.435, 0.884, 0.072, 0.061)
  }
  b(0x2e3833, door, 2.464, -0.446, gap, 0.131, 0.221)
  b(0x244224, door, 2.379, -0.313, 0.43, 0.144, 0.083)
  if (!mobile) b(0xdddcc6, door, 2.379, -0.259, 0.133, 0.096, 0.025)
  tilework(f, door, 0.905)
}
