import * as T from 'three'
import { canvas } from '../art.js'
import { paintMark, venueSign } from '../frontage.js'
import { safe } from '../device.js'

// These are details on glass, wood and card. They never include a street
// photograph, a reflection or anyone who happened to be passing the shop.
let atlas
function shopSigns() {
  if (atlas) return atlas
  const coords = {}
  const marks = []
  const map = canvas(1024, 1024, (g) => {
    const strip = (id, x, y, w, h, base, draw) => {
      g.save()
      g.translate(x, y)
      g.beginPath()
      g.rect(0, 0, w, h)
      g.clip()
      g.fillStyle = base
      g.fillRect(0, 0, w, h)
      draw(w, h, base, x, y)
      coords[id] = [
        (x + 1.25) / 1024,
        1 - (y + h - 1.25) / 1024,
        (x + w - 1.25) / 1024,
        1 - (y + 1.25) / 1024,
      ]
      g.restore()
    }
    const text = (str, x, y, size, ink, width, font = 'bold Arial') => {
      g.font = font.replace(' ', ' ' + size + 'px ')
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.fillStyle = ink
      g.fillText(str, x, y, width)
    }
    const label = (str, ink, font, size) => (w, h) => text(str, w / 2, h * 0.535, size, ink, w * 0.952, font)
    const logo = (name) => (w, h, b, x, y) => marks.push([name, b, x + w / 2, y + h / 2, w - 8, h - 8])
    const white = '#fffdf1',
      black = '#1f2221',
      yellow = '#ffcb20'
    strip('arch', 0, 0, 160, 128, black, logo("McDonald's"))
    strip('mac', 160, 0, 580, 128, black, label('McDonald’s', white, '900 Arial', 94))
    strip('date', 740, 0, 284, 128, '#d4c6ac', label('19   33', '#453e32', 'bold Georgia', 83))
    strip('pound', 0, 128, 640, 112, '#00818a', (w, h, b, x, y) => {
      marks.push(['Poundland', b, x + w * 0.398, y + h / 2, w * 0.57, h - 9])
    })
    strip('pep', 640, 128, 384, 112, '#191a1b', (w) => {
      text('PEP', 112, 43, 77, white, 146, '900 Arial')
      text('&', 212, 43, 75, '#d3cf42', 53, '900 Arial')
      text('CO', 296, 43, 77, white, 107, '900 Arial')
      text('FASHION FOR THE FAMILY', w / 2, 94, 19, '#d3cf42', 345)
    })
    strip('chicken', 0, 240, 416, 168, '#b71912', logo("Morley's"))
    strip('greek', 416, 240, 608, 168, '#0866b8', (w, h, b, x, y) => {
      text('SOUVLAKI GREEKERY', w / 2, h * 0.535, 102, '#ffffff', w * 0.95, 'bold Arial')
      marks.push(['Souvlaki Greekery', b, x + w / 2, y + h / 2, w - 5, h - 5, 3.95 / 0.662])
    })
    strip('prowler', 0, 408, 512, 103, '#f3f3ed', logo('Prowler'))
    strip('paw', 512, 408, 112, 103, '#2e4867', () => {
      g.fillStyle = white
      for (let j = 0; j < 4; j++) {
        g.beginPath()
        g.ellipse(17 + j * 26, 18 + Math.abs(j - 1.5) * 10, 9.8, 15.1, (j - 1.5) * 0.39, 0, Math.PI * 2)
        g.fill()
      }
      for (const [x, y] of [
        [36, 76],
        [76, 76],
        [56, 61],
        [56, 81],
      ]) {
        g.beginPath()
        g.arc(x, y, 17, 0, Math.PI * 2)
        g.fill()
      }
    })
    strip('ghost-arch', 624, 408, 141, 103, black, () => {
      g.strokeStyle = white
      g.lineWidth = 12
      for (const x of [41, 100]) {
        g.beginPath()
        g.ellipse(x, 97, 28, 85, 0, -Math.PI, 0)
        g.stroke()
      }
    })
    strip('kitchen', 765, 408, 259, 103, '#132735', (w) => {
      text('GYROS   •   GRILL   •   PITAS', w / 2, 26, 17, white, 239)
      for (let i = 0; i < 3; i++) {
        g.fillStyle = '#dbab61'
        g.fillRect(15 + 81 * i, 47, 67, 6)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = '#d1dcd9'
          g.fillRect(15 + 81 * i, 61 + 9 * j, 62 - j * 4, 3)
        }
      }
    })
    strip('dove', 0, 511, 790, 111, '#30241e', (w, h) => {
      const gold = '#ddbd78'
      g.strokeStyle = gold
      g.lineWidth = 2
      g.strokeRect(8, 7, w - 16, h - 14)
      g.strokeRect(13, 12, w - 26, h - 24)
      text('THE BLACK DOVE', w / 2, 58, 73, gold, w - 115, 'bold Georgia')
      for (const x of [38, w - 38]) text('✦', x, 57, 39, gold, 40)
    })
    strip('bird', 790, 511, 121, 111, '#cfb179', logo('The Black Dove'))
    strip('door', 911, 511, 113, 111, '#52221c', label('74', '#edcd9d', 'bold Georgia', 65))
    strip('price', 0, 622, 256, 234, '#d73213', (w) => {
      text('JUST', w / 2, 50, 46, white, 201, '900 Arial')
      text('£1', w / 2, 148, 160, yellow, 224, '900 Arial')
    })
    strip('offers', 256, 622, 244, 234, '#faa51e', (w, h) => {
      g.fillStyle = '#e73314'
      g.beginPath()
      g.arc(w / 2, h / 2, 109, 0, Math.PI * 2)
      g.fill()
      g.translate(w / 2, h / 2)
      g.rotate(-0.159)
      text('MEGA', 0, -37, 52, white, 176, '900 Arial')
      text('SALE', 0, 25, 73, yellow, 204, '900 Arial')
      text('IN STORE', 0, 71, 18, white, 130, '900 Arial')
    })
    for (let j = 0; j < 3; j++) {
      const base = ['#ffca38', '#f7ece3', '#256799'][j]
      strip('card' + j, 500 + 174 * j, 622, 174, 234, base, () => {
        const ink = ['#292329', '#c32f36', '#fff1be'][j]
        g.fillStyle = ink
        g.save()
        g.translate(85, 102)
        for (let i = 0; i <= 15; i++) {
          g.rotate(Math.PI * 0.125)
          g.fillRect(-4, 32, 8, 43)
        }
        g.restore()
        text(['NEW', 'HOT', 'SHOP'][j], 87, 203, 48, ink, 148, '900 Arial')
      })
    }
    strip('gym', 0, 856, 389, 168, '#191919', label('PUREGYM', white, '900 Arial', 71))
    strip('stripe', 389, 856, 481, 168, '#23221f', () => {
      for (let i = 0; i < 6; i++) {
        text(['COFFEE', 'BURGERS', 'CHICKEN', 'WRAPS', 'FRIES', 'DRINKS'][i], 41 + i * 80, 87, 14, white, 74)
        for (let j = 0; j < 4; j++) {
          g.fillStyle = j === 3 ? yellow : '#eee8d7'
          g.fillRect(i * 80 + 13, 106 + j * 11, 53 - j * 4, 3)
        }
        g.beginPath()
        g.arc(i * 80 + 41, 43, 25, 0, Math.PI * 2)
        g.fill()
      }
    })
    strip('roundel', 870, 856, 154, 168, '#b41612', () => {
      g.strokeStyle = white
      g.lineWidth = 3
      g.beginPath()
      g.arc(77, 84, 66, 0, Math.PI * 2)
      g.stroke()
      text('Morley’s', 77, 81, 36, white, 111, 'italic Georgia')
      text('CHICKEN', 77, 113, 11, white, 88)
    })
  })
  for (const [name, base, ...args] of marks) paintMark(name, map.image.getContext('2d'), map, base, ...args)
  venueSign(map, 'PureGym', { board: '#191919', ink: '#fffdf1', type: 'm' }, 0, 856, 389, 168, 3.3)
  const letters = new T.MeshBasicMaterial({ map, side: T.DoubleSide })
  letters.userData.floor = true
  return (atlas = { letters, coords })
}

export function lettering(f) {
  const { letters, coords } = shopSigns()
  return (id, u, y, v, w, h) =>
    f.context.surf.quad(letters, ...f.p(u - w / 2, v), ...f.p(u + w / 2, v), y, h, ...coords[id])
}

let pavement
// Former Woolworths threshold. Lay out the five inset red rays in the
// smaller field of tesserae, then continue the larger tile spacing outside.
function thresholdTile() {
  if (pavement) return pavement
  const map = canvas(576, 336, (g) => {
    let state = 379
    const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
    const red = '#843930',
      cream = '#d4c9b8'
    g.fillStyle = '#807568'
    g.fillRect(0, 0, 576, 336)
    for (let row = 0; row < 14; row++)
      for (let col = 0; col < 24; col++) {
        const x = col * 24,
          y = row * 24,
          dx = Math.abs(col - 11.5),
          dy = Math.abs(row - 6.5)
        g.fillStyle =
          (dy === 4.5 && dx < 4) ||
          (dy === 3.5 && dx >= 4 && dx < 6) ||
          (dy === 2.5 && dx >= 6 && dx < 8) ||
          (dy < 2.5 && dx === 7.5)
            ? red
            : cream
        g.fillRect(x + 0.52, y + 0.52, 22.96, 22.96)
        g.fillStyle = 'rgba(51,24,19,' + rand() * 0.091 + ')'
        g.fillRect(x + 0.5, y + 0.51, 23, 23)
      }
    g.translate(288, 168)
    const poly = (...v) => {
      g.beginPath()
      for (let i = 0; i < v.length; i += 2) g.lineTo(v[i], v[i + 1])
      g.closePath()
    }
    poly(
      -96,
      -96,
      96,
      -96,
      96,
      -72,
      144,
      -72,
      144,
      -48,
      168,
      -48,
      168,
      48,
      144,
      48,
      144,
      72,
      96,
      72,
      96,
      96,
      -96,
      96,
      -96,
      72,
      -144,
      72,
      -144,
      48,
      -168,
      48,
      -168,
      -48,
      -144,
      -48,
      -144,
      -72,
      -96,
      -72,
    )
    g.fillStyle = '#e4ddcf'
    g.fill()
    g.clip()
    for (const j of [-1, 1]) {
      g.save()
      g.scale(j, 1)
      g.fillStyle = red
      poly(5, -73, 56, -44, 37, 47)
      g.fill()
      poly(66, -38, 136, 0, 45, 49)
      g.fill()
      g.fillStyle = '#c5bb9f'
      g.fillRect(31, -28, 10, 69)
      g.fillStyle = '#453e33'
      g.fillRect(34, -27, 4, 57)
      g.restore()
    }
    g.fillStyle = red
    poly(0, -57, 31, 54, 0, 76, -31, 54)
    g.fill()
    for (let row = -13; row < 13; row++)
      for (let col = -22; col < 22; col++) {
        g.fillStyle = 'rgba(44,35,26,' + rand() * 0.111 + ')'
        g.strokeStyle = '#43372b6f'
        g.lineWidth = 0.79
        const x = col * 8 + (row % 2) * 3.4,
          y = row * 8
        g.fillRect(x, y, 8, 8)
        g.strokeRect(x + rand() * 0.5, y + rand() * 0.5, 8, 8)
      }
  })
  map.anisotropy = safe ? 2 : 8
  pavement = new T.MeshLambertMaterial({
    map,
    side: T.DoubleSide,
    emissive: 0xffe6c9,
    emissiveMap: map,
    emissiveIntensity: 0.131,
  })
  pavement.name = 'Woolworths threshold'
  pavement.userData.floor = true
  return pavement
}

export function tilework(f, u, v) {
  const w = 2.24,
    d = 1.307
  const points = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, z]) => f.p(u + (x * w) / 2, v + (z * d) / 2))
  f.context.surf.flat(thresholdTile(), points, 0.106, 1, [], true, (x, z) => {
    const [U, V] = f.plan.local(x, z)
    return [(U - u) / w + 0.5, 0.5 - (V - v) / d]
  })
}
