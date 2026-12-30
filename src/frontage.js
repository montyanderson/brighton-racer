import { mobile } from './device.js'
import smallLogos from './phone/brighton.png?no-inline'
function sourceRect(x, y, w, h) {
  const sx = image.naturalWidth / 2640,
    sy = image.naturalHeight / 2808
  return [x * sx, y * sy, w * sx, h * sy]
}
import * as T from 'three'
import { data, shops } from './streets.js'
import beachMarks from './brightonMarks.json'
const marks = beachMarks
import { canvas } from './art.js'

// Fascia, frame, lettering.
const finishes = {
  ...{
    "Morley's": ['#700815', '#5e0c12', '#ffffff'],
    Prowler: ['#fffefa', '#093b54', '#143448'],
    'The Black Dove': ['#151814', '#151716', '#f9e9be'],
    'Souvlaki Greekery': ['#102d43', '#0e2639', '#f5eeda'],
    Poundland: ['#007783', '#00727f', '#ffffff'],
    "McDonald's": ['#1b332a', '#303332', '#ffffff'],
  },
}
const paints = [
  '#102e28',
  '#30353b',
  '#6a2630',
  '#202224',
  '#153046',
  '#144744',
  '#e4dbc9',
  '#442d26',
  '#29252a',
  '#314341',
  '#384350',
  '#684137',
  '#9d432b',
]
const image = new Image()
export function logoCard(name, c) {
  const src = marks[name]
  if (!src) return
  c ??= document.createElement('canvas')
  const [x, y, w, h, dark] = src
  c.width = 152
  c.height = 98
  c.className = 'shopmark'
  const ctx = c.getContext('2d')
  ctx.fillStyle = dark ? '#1d2a3b' : '#fcf9f0'
  ctx.fillRect(0, 0, 152, 98)
  const scale = Math.min(135 / w, 80 / h)
  const draw = () =>
    ctx.drawImage(
      image,
      ...sourceRect(x, y, w, h),
      76 - (w * scale) / 2,
      49 - (h * scale) / 2,
      w * scale,
      h * scale,
    )
  if (image.naturalWidth) draw()
  else
    image.addEventListener('load', draw, {
      once: true,
    })
  return c
}
function signSheet(entries, scale) {
  const cols = 16,
    rows = Math.ceil(entries.length / cols),
    colors = [],
    tasks = []
  const map = canvas(cols * 512 * scale, rows * 64 * scale, (g) => {
    g.scale(scale, scale)
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    entries.forEach(([, , a, width, name, kind, street, num], i) => {
      const logo = marks[name]
      const tile = finishes[name]
      let base =
        tile?.[0] ||
        (logo ? (logo[4] ? '#22292c' : '#f6f1e4') : paints[(i * 31 + name.length) % paints.length])
      let ink =
        tile?.[2] ||
        (base === '#e4dbc9' || base === '#f6f1e4' ? '#282222' : kind === 'pub' ? '#fad18f' : '#fff8e9')
      const frame = tile?.[1] || base
      colors.push(parseInt(frame.slice(1), 16))
      const x = (i % cols) * 512,
        y = Math.floor(i / cols) * 64
      g.save()
      g.translate(x, y)
      g.fillStyle = base
      g.fillRect(0, 0, 512, 64)
      g.fillStyle = ink
      const write = (txt, font, cy, max = 480, cx = 256) => {
        g.font = font
        g.fillText(txt, cx, cy, max)
      }
      if (name === 'Souvlaki Greekery') {
        write('S O U V L A K I', 'bold 36px Georgia', 23)
        g.fillStyle = '#ffc767'
        write('G R E E K E R Y', 'bold 18px Arial', 51)
      } else if (name === 'Tesco Express') {
        g.fillStyle = '#c82e34'
        write('TESCO', 'bold 38px Georgia', 26, 209, 152)
        g.fillStyle = '#1961a4'
        write('express', 'italic 37px Arial', 36, 209, 376)
        for (let j = 0; j < 5; j++) g.fillRect(79 + j * 30, 48, 24, 4)
      } else {
        const small = logo && logo[2] / logo[3] < 2.76 && name !== "Morley's"
        if (logo)
          tasks.push({
            x,
            y,
            logo,
            small,
            width,
          })
        if (!logo || small) {
          const title = name
          const style = kind === 'pub' || i % 3 === 0 ? 'Georgia' : 'Arial'
          write(
            i % 3 === 0 && kind !== 'pub' ? title : title.toUpperCase(),
            (i % 4 === 0 ? '' : 'bold ') + (title.length > 21 ? 27 : 36) + 'px ' + style,
            34,
            small ? 337 : 458,
            small ? 309 : 256,
          )
          if (kind === 'pub' || i % 6 === 0) {
            g.fillRect(8, 4, 496, 1)
            g.fillRect(8, 59, 496, 1)
          }
        }
      }
      g.restore()
    })
  })
  map.anisotropy = mobile ? 2 : 12
  return { material: new T.MeshBasicMaterial({ map }), cols, rows, colors, tasks }
}
export function streetSigns() {
  const core = signSheet(data.shops, 1),
    outer = signSheet(shops.outer, 0.5)
  const blades = {}
  const decals = canvas(2048, 2048, () => {})
  const badges = new T.MeshBasicMaterial({
    map: decals,
  })
  Object.keys(marks).forEach((name, i) => {
    blades[name] = [i % 16, Math.floor(i / 16)]
  })
  image.onload = () => {
    const ctx = decals.image.getContext('2d')
    const scratch = document.createElement('canvas')
    for (const [name, [i, j]] of Object.entries(blades))
      ctx.drawImage(logoCard(name, scratch), 128 * i, 128 * j, 128, 128)
    decals.needsUpdate = true
    for (const {
      material: { map },
      tasks,
    } of [core, outer]) {
      const g = map.image.getContext('2d')
      g.imageSmoothingQuality = 'high'
      for (const {
        x,
        y,
        logo: [X, Y, w, h],
        small,
        width,
      } of tasks) {
        const ratio = ((((w / h) * 512 * 0.659) / Math.max(3.5, width)) * 0.98) / 64
        let W = Math.min(small ? 96 : 460, ratio * 52),
          H = W / ratio
        g.drawImage(image, ...sourceRect(X, Y, w, h), x + (small ? 67 : 256) - W / 2, y + 32 - H / 2, W, H)
      }
      map.needsUpdate = true
      tasks.length = 0
    }
  }
  image.src = mobile ? smallLogos : './brighton.png'
  return { ...core, outer: { ...outer, badges, blades }, badges, blades }
}
