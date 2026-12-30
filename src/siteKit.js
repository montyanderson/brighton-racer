import * as T from 'three'
import { scenery, orb, pole, label, canvas, cube } from './art.js'
import { mobile, safe } from './device.js'

export const sides = [-1, 1]
export const cream = 0xfff6de,
  slate = 0x525760,
  iron = 0x2b3136,
  brass = 0xb58b49,
  sandstone = 0xd6bc91,
  lead = 0x869089
export const drum = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 18 : 36)
export const lantern = new T.CylinderGeometry(0.31, 0.5, 1, 8)
export const needle = new T.ConeGeometry(0.5, 1, mobile ? 8 : 14)
export const dome = new T.SphereGeometry(
  0.5,
  mobile ? 16 : 36,
  mobile ? 6 : 14,
  0,
  Math.PI * 2,
  0,
  Math.PI / 2,
)
const curve = new T.TorusGeometry(0.5, 0.043, 5, mobile ? 9 : 17, Math.PI)
const fan = new T.CircleGeometry(0.5, mobile ? 12 : 20, 0, Math.PI)
const names = new Map()
export function plaque(name, color = '#1d2d39', text = '#f7dda5') {
  if (!names.has(name)) names.set(name, label(name, color, text, 'bold 76px Georgia', 1024, 124))
  return names.get(name)
}
let panes
function glazing() {
  if (!panes) {
    const map = canvas(256, 512, (g, w, h) => {
      const grad = g.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#263944')
      grad.addColorStop(0.59, '#516779')
      grad.addColorStop(1, '#242f37')
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      for (const s of sides) {
        g.fillStyle = '#ddd2bb81'
        g.beginPath()
        g.moveTo(128 + 128 * s, 0)
        g.lineTo(128 + 52 * s, 0)
        g.bezierCurveTo(128 + 52 * s, 97, 128 + 117 * s, 350, 128 + 103 * s, 357)
        g.lineTo(128 + 67 * s, h)
        g.lineTo(128 + 128 * s, h)
        g.fill()
      }
      g.fillStyle = '#19222d7a'
      g.fillRect(0, 0, w, 37)
      g.fillStyle = '#65788699'
      g.fillRect(0, h * 0.76, w, 4)
    })
    panes = new T.MeshStandardMaterial({ map, roughness: 0.218, metalness: 0.45 })
  }
  return panes
}
export function kit(group) {
  const batch = scenery(group, true)
  const { put, b } = batch
  function column(c, x, y, z, d, h) {
    put(pole, c, x, y + h * 0.5, z, d, h, d)
    if (safe) return
    for (const a of [0.045, 0.959]) put(pole, c, x, y + a * h, z, d * 1.36, 0.094, d * 1.36)
    if (!mobile) for (const a of [0.014, 0.987]) put(pole, c, x, y + a * h, z, d * 1.61, 0.122, d * 1.61)
  }
  function window(x, y, z, w, h, c = cream, arch = false, face = 1) {
    const height = arch ? h - w * 0.5 : h
    const trim = Math.min(0.14, w * 0.106)
    b(glazing(), x, y + height * 0.5, z, w, height, 0.084)
    for (const s of sides)
      b(c, x + s * w * 0.5, y + height * 0.5, z + face * 0.065, trim, height + 0.05, 0.181)
    b(c, x, y + height, z + face * 0.06, w + trim, 0.111, 0.205)
    b(c, x, y - 0.045, z + face * 0.077, w + trim * 3, 0.145, 0.337)
    if (!safe) {
      b(c, x, y + height * 0.5, z + face * 0.094, 0.061, height, 0.081)
      b(c, x, y + height * 0.52, z + face * 0.094, w, 0.059, 0.081)
    }
    if (arch) {
      put(fan, 0x3b4750, x, y + height, z + face * 0.044, w, w, 1)
      put(curve, c, x, y + height, z + face * 0.078, w, w, 1.8)
      if (!mobile)
        for (const d of [-0.84, 0, 0.84])
          b(
            c,
            x + Math.sin(d) * w * 0.24,
            y + height + Math.cos(d) * w * 0.24,
            z + face * 0.082,
            0.061,
            w * 0.51,
            0.051,
            0,
            -d,
          )
    }
  }
  function balcony(u, y, z, length, tone = iron, scroll = false) {
    b(cream, u, y, z + 0.51, length, 0.197, 1.4)
    b(0xb7ab9b, u, y - 0.136, z + 0.562, length + 0.15, 0.076, 1.423)
    for (const h of [0.18, 0.84, 1.04]) b(tone, u, y + h, z + 1.18, length, 0.053, 0.071)
    for (const s of sides) b(tone, u + s * (length / 2 - 0.036), y + 1.02, z + 0.61, 0.071, 0.063, 1.19)
    const count = Math.floor(length / (safe ? 0.67 : mobile ? 0.36 : 0.204))
    for (let i = 0; i <= count; i++) {
      const x = u + length * (i / count - 0.5)
      b(tone, x, y + 0.561, z + 1.18, i % 5 ? 0.03 : 0.058, 0.936, 0.052)
      if (scroll && !mobile && i % 2 === 1) put(curve, brass, x, y + 0.453, z + 1.208, 0.385, 0.75, 0.6)
    }
  }
  return { ...batch, column, window, balcony }
}
