// Paired aisles, coin pushers, change booth and the wall of video
// games. Build the cabinet detail only when the pier is in reach.
import * as T from 'three'
import { canvas, tau, pole } from './art.js'
import { safe } from './device.js'
import {
  pierKit,
  light,
  lamps,
  ring,
  plane,
  disc,
  porcelain,
  gold,
  night,
  lettering,
  windowPane,
  shadow,
  enclose,
} from './pierKit.js'
import { drum, centre, deckLevel } from './palacePlan.js'
import { machines } from './arcadePlan.js'
import { lantern } from './illumination.js'
import { pierPoint } from './pierPlan.js'
const themes = [
  ['DOLPHIN DASH', 0x125d9b, 0x46f2ff],
  ['SEVEN SEAS', 0xbf2444, 0xffd446],
  ['BRIGHTON RACER', 0x134bb2, 0xffbd19],
  ['SHARK ATTACK', 0x246d68, 0x67f6bf],
  ['ROCK POOL', 0x8c36a4, 0xfb72bc],
  ['PALACE 2p', 0xbd2721, 0xffba16],
]
const lights = themes.map(
  ([, , accent]) => new T.MeshBasicMaterial({ color: new T.Color(accent).multiplyScalar(1.849) }),
)
const metal = 0xb1a79f,
  charcoal = 0x171e29,
  copper = 0xd48b4d
const css = (n) => '#' + n.toString(16).padStart(6, '0')
const fronts = [],
  screens = [],
  flares = []
export function boardArt(label, col, accent, width = 560) {
  const map = canvas(width, 185, (g, w, h) => {
    g.fillStyle = css(col)
    g.fillRect(0, 0, w, h)
    g.save()
    g.translate(w / 2, h / 2)
    g.fillStyle = '#fff7b552'
    for (let i = 0; i < 29; i++) {
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(w, 0)
      g.lineTo(w, w * 0.098)
      g.fill()
      g.rotate(tau / 29)
    }
    g.restore()
    g.fillStyle = g.strokeStyle = css(accent)
    g.lineWidth = 6
    g.strokeRect(5, 5, w - 10, h - 10)
    for (let j = 17; j < w; j += 26)
      for (const y of [17, 168]) {
        g.fillStyle = '#fff6b1'
        g.beginPath()
        g.arc(j, y, 4.51, 0, tau)
        g.fill()
      }
    g.lineJoin = 'round'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = 'italic 900 127px "Barlow Condensed",sans-serif'
    g.strokeStyle = '#140c2b'
    g.lineWidth = 17
    g.strokeText(label, w * 0.5, h * 0.524, w * 0.916)
    g.fillStyle = css(accent)
    g.fillText(label, w * 0.5, h * 0.524, w * 0.916)
    g.fillStyle = '#fff7c9'
    g.fillText(label, w * 0.5, h * 0.481, w * 0.916)
  })
  return new T.MeshBasicMaterial({ map, color: new T.Color(1.414, 1.287, 1.109) })
}
function screen(i) {
  const [title, col, accent] = themes[i]
  return new T.MeshBasicMaterial({
    map: canvas(420, 352, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#181b47')
      sky.addColorStop(0.45, css(col))
      sky.addColorStop(1, '#081024')
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      for (let n = 0; n < 60; n++) {
        g.fillStyle = n % 2 ? '#fffacc' : '#ffffff88'
        g.fillRect((n * 127 + 11) % 421, (17 * n * n) % 290, 4, 4)
      }
      if (i === 2) {
        g.fillStyle = '#122338'
        g.beginPath()
        g.moveTo(200, 116)
        g.lineTo(369, h)
        g.lineTo(51, h)
        g.fill()
        for (let j = 0; j < 5; j++)
          for (const t of [-1, 1]) {
            const u = 210 + t * (39 + 34 * j)
            g.fillStyle = j % 2 ? '#ffdbbc' : '#df324f'
            g.fillRect(u, 157 + j * 43, 17, 36)
            g.fillStyle = '#f55f22'
            g.fillRect(u + 16, 143 + j * 44, 5, 34)
            g.fillStyle = '#fbd23a'
            g.fillRect(u + 9, 140 + j * 44, 19, 6)
          }
        g.fillStyle = '#ff3434'
        g.fillRect(141, 232, 133, 54)
        g.fillRect(158, 211, 99, 22)
        g.fillStyle = '#5b7093'
        g.fillRect(167, 214, 81, 19)
        g.fillStyle = '#fff298'
        g.fillRect(188, 259, 45, 16)
        g.fillStyle = '#f98b8e'
        g.fillRect(149, 243, 34, 12)
        g.fillRect(231, 243, 34, 12)
      } else {
        for (let j = 0; j < 4; j++)
          for (let k = 0; k < 7; k++) {
            g.fillStyle = ['#ffd63c', '#eb3473', '#6cf2e0', '#dec6f9'][(j + i) % 4]
            const x = 29 + 53 * k,
              y = 147 + 28 * j
            g.fillRect(x, y, 34, 17)
            g.fillRect(x + 4, y - 5, 26, 27)
            g.fillStyle = '#12182e'
            g.fillRect(x + 6, y + 4, 7, 7)
            g.fillRect(x + 20, y + 4, 7, 7)
          }
        g.fillStyle = '#ffffbd'
        g.fillRect(176, 283, 68, 10)
        g.fillRect(238, 256, 9, 9)
      }
      g.textAlign = 'center'
      g.fillStyle = '#fff4db'
      g.font = 'bold 22px Arial'
      g.fillText('01     092 300                   02    012 100', w / 2, 29)
      g.font = 'italic 900 68px "Barlow Condensed"'
      g.strokeStyle = '#172036'
      g.lineWidth = 8
      g.strokeText(title, w / 2, 106, w * 0.867)
      g.fillStyle = css(accent)
      g.fillText(title, w / 2, 106, w * 0.869)
      g.font = 'bold 24px Arial'
      g.fillStyle = '#fff7c0'
      g.fillText('PRESS START', w / 2, 337)
      g.fillStyle = '#02043132'
      for (let j = 0; j < h; j += 5) g.fillRect(0, j, w, 2)
    }),
  })
}
function floorGlow(i) {
  if (!flares[i])
    flares[i] = new T.MeshBasicMaterial({
      color: themes[i][2],
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      map: canvas(112, 112, (g) => {
        const fade = g.createRadialGradient(56, 56, 1, 56, 56, 55)
        fade.addColorStop(0, '#ffffff79')
        fade.addColorStop(0.46, '#fff9e431')
        fade.addColorStop(1, '#ffffff00')
        g.fillStyle = fade
        g.fillRect(0, 0, 112, 112)
      }),
    })
  return flares[i]
}
function video(f, w, i) {
  const [, col] = themes[i]
  const neon = lights[i]
  f.b(col, 0, 0.526, -0.49, w, 1.017, 0.895)
  f.b(night, 0, 1.523, -0.591, w - 0.086, 1.088, 0.671)
  f.b(charcoal, 0, 0.524, -0.019, w - 0.14, 0.874, 0.092)
  f.b(0x282534, 0, 1.019, -0.007, w + 0.021, 0.121, 0.55, 0, 0, 0.128)
  f.b(neon, 0, 1.003, 0.268, w + 0.019, 0.038, 0.049)
  f.b(night, 0, 2.049, -0.33, w + 0.061, 0.396, 0.671)
  f.sign((fronts[i] ??= boardArt(...themes[i])), 0, 2.059, 0.013, w, 0.341)
  f.m(plane, (screens[i] ??= screen(i)), 0, 1.474, -0.152, w - 0.168, 0.735, 1, 0, 0, -0.128, false)
  for (const s of [-1, 1]) {
    f.b(col, (w - 0.066) * s * 0.5, 1.487, -0.426, 0.087, 0.843, 0.748)
    f.b(neon, (w - 0.066) * s * 0.5, 1.471, -0.049, 0.032, 0.822, 0.026)
    f.b(metal, s * 0.147, 0.703, 0.045, 0.152, 0.214, 0.062)
    f.b(night, s * 0.147, 0.734, 0.081, 0.049, 0.123, 0.016)
    f.b(neon, s * 0.147, 0.63, 0.081, 0.116, 0.034, 0.021)
    f.bulb(s * 0.237, 1.123, 0.183, 0.082, neon)
  }
  f.m(pole, metal, -w * 0.259, 1.131, 0.057, 0.036, 0.137, 0.036)
  f.bulb(-w * 0.259, 1.194, 0.054, 0.102, 0xee2341)
  if (!safe) f.m(plane, floorGlow(i), 0, 0.035, 0.135, w * 1.031, 1.271, 1, 0, 0, -Math.PI * 0.5, false)
}
function tokens(f, w, i, withSign) {
  const [, col] = themes[i],
    accent = lights[i]
  f.b(col, 0, 0.394, -0.476, w, 0.789, 0.918)
  f.b(night, 0, 0.821, -0.482, w, 0.189, 0.971)
  f.b(0xf2ba80, 0, 0.913, -0.384, w - 0.127, 0.041, 0.68)
  f.b(col, 0, 1.39, -0.908, w, 0.941, 0.136)
  f.b(metal, 0, 0.811, 0.013, w + 0.044, 0.106, 0.216)
  f.sign((fronts[i] ??= boardArt(...themes[i])), 0, 0.371, 0.016, w - 0.166, 0.482)
  f.b(night, 0, 0.616, 0.044, 0.526, 0.121, 0.02)
  f.b(accent, 0, 0.542, 0.061, 0.552, 0.021, 0.015)
  f.b(col, 0, 1.791, -0.47, w + 0.083, 0.24, 1.064)
  f.sign(fronts[i], 0, 1.791, 0.077, w, 0.236)
  f.b(light, 0, 1.656, -0.28, w - 0.048, 0.047, 0.122, 0, 0, 0, false)
  f.b(windowPane, 0, 1.286, -0.037, w - 0.102, 0.753, 0.037, 0, 0, 0, false)
  for (const s of [-1, 1]) {
    f.b(metal, s * (w - 0.051) * 0.5, 1.28, -0.038, 0.052, 0.829, 0.054)
    f.b(accent, s * (w - 0.05) * 0.5, 1.28, 0.013, 0.029, 0.833, 0.019)
    f.m(pole, copper, w * s * 0.213, 1.005, -0.29, 0.156, 0.149, 0.156)
    f.m(pole, gold, w * s * 0.151, 0.955, -0.119, 0.168, 0.048, 0.168)
    f.bulb(w * s * 0.273, 1.087, -0.488, 0.199, accent)
  }
  if (withSign) {
    f.b(night, 0, 2.201, -0.466, 0.08, 0.743, 0.079)
    f.m(disc, accent, 0, 2.368, -0.378, 0.758, 0.758, 1)
    f.m(ring, light, 0, 2.374, -0.314, 0.731, 0.732, 1.3)
    f.sign(
      lettering('2p', '#922e25', '#ffe480', 265, 183, 'italic bold 157px Georgia'),
      0,
      2.361,
      -0.27,
      0.536,
      0.369,
    )
  }
  if (!safe) f.m(plane, floorGlow(i), 0, 0.036, 0.194, w, 1.919, 1, 0, 0, -Math.PI * 0.5, false)
}

// Both faces of a bank share collision geometry. Keep a walkable
// corridor to the wall cabinets, and the wide centre aisle for cars.
export function banks(kit) {
  const { front } = kit
  const rows = (side, x, l, r, step, back = 0, only = false) => {
    const angle = ((side * Math.PI) / 2) * (back ? -1 : 1)
    const z = (l + r) / 2
    const u = centre + side * (x + back)
    const n = Math.max(1, Math.round((r - l) / step)),
      w = (r - l) / n
    for (let i = 0; i < n; i++) {
      const v = l + (i + 0.5) * w
      const f = front(u, v, angle)
      const j = (i + Math.abs(Math.round(l) + side * 4)) % 6
      if (j === 5 || only) tokens(f, w - 0.07, j, (i + Math.round(x)) % 3 === 0)
      else video(f, w - 0.073, j)
    }
    if (!back) {
      kit.b(shadow, u, 0.032, z, 1.34, 0.009, r - l + 0.343, 0, 0, 0, false)
      for (let t = l + 2; t < r; t += 5.264) lantern(...pierPoint(u, t), deckLevel, 1.751, 2)
    }
  }
  for (const side of [-1, 1]) {
    for (const [lo, hi] of [
      [74.417, 94.571],
      [113.636, 132.225],
      [135.117, 147.361],
    ]) {
      const x = lo > 134 ? 6.325 : 6.997
      rows(side, x, lo, hi, 1.284)
      enclose(centre + side * (x + 0.494), (lo + hi) / 2, 1.304, hi - lo, 2.327)
    }
    for (const [lo, hi] of [
      [77.306, 85.489],
      [87.719, 94.52],
      [114.557, 121.105],
      [123.541, 131.028],
      [135.104, 141.544],
    ]) {
      const target = machines.find((m) => Math.sign(m.u - centre) === side && m.v > lo && m.v < hi)
      const x = 3.611,
        X = centre + side * (x + 0.946)
      if (target) {
        const w = target.width / 2
        rows(side, x, lo, target.v - w, 1.358, 0, true)
        rows(side, x, target.v + w, hi, 1.358, 0, true)
      } else rows(side, x, lo, hi, 1.358, 0, lo < 87 || lo > 123)
      if (target) {
        rows(side, x, lo, target.v - target.width / 2, 1.297, 1.874, true)
        rows(side, x, target.v + target.width / 2, hi, 1.297, 1.874, true)
      } else if (lo < 134) rows(side, x, lo, hi, 1.297, 1.874, true)
      for (const t of [-1, 1]) {
        const v = t < 0 ? lo : hi
        const f = front(X, v, t < 0 ? Math.PI : 0)
        const i = lo < 120 ? 1 : 2
        f.b(themes[i][1], 0, 0.871, 0, 1.831, 1.726, 0.069)
        f.sign((fronts[i] ??= boardArt(...themes[i])), 0, 1.253, 0.039, 1.717, 0.783)
        f.b(charcoal, 0, 0.494, 0.044, 1.658, 0.552, 0.064)
        for (let j = -2; j <= 2; j++) f.bulb(j * 0.292, 0.487, 0.096, 0.118, lights[(j + i + 6) % 6])
        f.b(lights[i], 0, 1.748, 0.041, 1.791, 0.074, 0.094)
      }
      enclose(X, (lo + hi) / 2, 2.067, hi - lo + 0.058, 2.404)
    }
  }
}
export function changeOffice(k) {
  const { front } = k
  for (const side of [-1, 1]) {
    const x = centre + side * 7.9
    const f = front(x, drum, side * Math.PI * 0.5)
    if (side < 0) {
      f.b(0x792335, 0, 1.581, -0.833, 5.848, 3.156, 1.612)
      for (const s of [-1, 1]) {
        f.b(0x371b2b, s * 1.296, 1.687, 0.061, 2.393, 1.243, 0.211)
        f.b(metal, s * 1.269, 1.091, 0.313, 2.521, 0.121, 0.574)
        f.b(windowPane, s * 1.296, 1.747, 0.304, 2.301, 1.122, 0.043)
        for (let j = -3; j <= 3; j++) f.b(gold, s * 1.296 + j * 0.298, 1.74, 0.328, 0.027, 1.167, 0.018)
        f.b(light, s * 1.296, 2.296, 0.294, 2.127, 0.121, 0.141)
      }
      f.b(0x913d49, 0, 3.119, 0.113, 5.991, 1.013, 0.721)
      f.sign(boardArt('C H A N G E', 0xae324e, 0xffbd4c, 1024), 0, 3.129, 0.49, 5.937, 0.998)
      for (let j = -11; j <= 11; j++) f.bulb(j * 0.249, 3.721 - Math.abs(j) * 0.008, 0.299, 0.12, lights[4])
      f.m(disc, lights[4], 0, 3.421, 0.37, 1.26, 1.26, 1)
      enclose(x - 0.47, drum, 2.01, 5.941, 3.928)
    } else {
      f.b(0x125570, 0, 1.124, -0.796, 6.271, 2.234, 1.617)
      f.b(gold, 0, 2.621, -0.522, 6.569, 0.858, 1.82)
      f.sign(boardArt('PRIZES', 0x154c7b, 0xffb920), 0, 2.633, 0.398, 4.828, 0.844)
      f.b(night, 0, 1.581, 0.041, 5.957, 1.289, 0.104)
      for (let i = 0; i < 2; i++) {
        for (let j = -7; j <= 7; j++) {
          const col = themes[(j + 9 + i) % 6][2],
            y = 1.3 + i * 0.539
          f.m(lamps, col, j * 0.362, y, 0.161, 0.348, 0.413, 0.347)
          f.bulb(j * 0.362, y - 0.026, 0.329, 0.19, porcelain)
          for (const t of [-1, 1]) {
            f.bulb(j * 0.362 + t * 0.076, y + 0.036, 0.334, 0.035, night)
            f.bulb(j * 0.362 + t * 0.127, y + 0.144, 0.198, 0.116, col)
          }
        }
        f.b(metal, 0, 1.044 + 0.538 * i, 0.197, 5.979, 0.058, 0.529)
      }
      f.b(0xde9128, 0, 0.499, 0.228, 6.32, 0.997, 0.707)
      f.b(0x246781, 0, 0.934, 0.27, 6.372, 0.146, 0.801)
      enclose(x + 0.419, drum, 2.349, 6.438, 3.186)
    }
    for (const z of [drum - 2.314, drum + 2.314]) lantern(...pierPoint(x, z), deckLevel, 2.936, 2)
  }
  // Circular back-to-back token games fill the two bays under the dome.
  for (const t of [-1, 1]) {
    const x = centre + t * 4.589
    enclose(x, drum, 2.418, 2.376, 3.065)
    for (let j = 0; j < 6; j++) {
      const a = (tau * j) / 6
      const f = front(x - Math.sin(a) * 1.141, drum + Math.cos(a) * 1.141, a)
      tokens(f, 1.287, j, false)
      f.b(0xb62736, 0, 2.114, -0.352, 1.392, 0.486, 0.892)
      f.sign((fronts[5] ??= boardArt(...themes[5])), 0, 2.12, 0.107, 1.352, 0.406)
    }
    k.post(0xe2ac49, x, 2.768, drum, 0.192, 1.456)
    k.post(0xae3831, x, 2.623, drum, 1.516, 0.381)
    k.post(light, x, 2.854, drum, 1.583, 0.095)
    k.globe(lights[t > 0 ? 3 : 1], x, 3.358, drum, 0.836)
  }
}

// A view from the beach only needs the outside. Keep the compact batches
// for repeat visits, and skip every cabinet draw beyond the doorways.
export function arcadeFloor(scene) {
  const group = new T.Group()
  group.name = 'Palace of Fun'
  let built = false
  scene.add(group)
  return (focus) => {
    const near = focus.x > -135 && focus.x < -28 && focus.z > 796 && focus.z < 995 && !focus.flying
    if (near && !built) {
      const kit = pierKit(group, 108)
      banks(kit)
      changeOffice(kit)
      kit.finish()
      built = true
    }
    group.visible = near
  }
}
