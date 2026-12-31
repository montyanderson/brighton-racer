import * as T from 'three'
import { canvas } from './art.js'
import { sheds, stationDeck } from './trainShedPlan.js'

// The blind arches in the western screen wall and red-dressed
// windows on the east side share a sheet of yellow stock brick.
function brickwork() {
  const map = canvas(1280, 896, (g, w, h) => {
    let seed = 47
    const r = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    g.fillStyle = '#ddcdb0'
    g.fillRect(0, 0, w, h)
    for (let row = 0; row < 112; row++)
      for (let i = 0; i <= 64; i++) {
        const x = i * 20 - (row % 2) * 10,
          y = row * 8
        g.fillStyle = ['#be995f', '#c5a979', '#b89b71', '#ceae78', '#b29466', '#b49568', '#ac8c61'][
          Math.floor(r() * 7)
        ]
        g.fillRect(x, y, 19, 7.4)
        g.fillStyle = '#38210832'
        g.fillRect(x, y + 6.3, 19, 1.2)
      }
    for (let i = 0; i < 12000; i++) {
      g.fillStyle = i % 2 ? '#1c151317' : '#fff6ed24'
      g.fillRect(w * r(), h * r(), r() * 3 + 0.6, r() * 1.8 + 0.5)
    }
    for (const blind of [false, true]) {
      const ox = blind ? 640 : 0
      g.save()
      g.translate(ox + 320, 0)
      // Radial voussoirs. Keep the left-hand bay glazed.
      for (let j = 0; j < 47; j++) {
        const a = Math.PI + (j * Math.PI) / 47
        const p = (r, t) => [Math.cos(t) * r, 365 + Math.sin(t) * r]
        const b = a + Math.PI / 47 - 0.004
        g.fillStyle = blind
          ? ['#aa855d', '#ceb083', '#c09d6c'][j % 3]
          : ['#9b5338', '#a45c3d', '#904932'][j % 3]
        g.beginPath()
        g.moveTo(...p(221, a))
        g.lineTo(...p(268, a))
        g.lineTo(...p(268, b))
        g.lineTo(...p(221, b))
        g.fill()
      }
      for (const d of [-1, 1])
        for (let j = 0; j < 49; j++) {
          g.fillStyle = blind ? (j % 2 ? '#ae916b' : '#cda770') : j % 2 ? '#9b5036' : '#ac6549'
          g.fillRect(d * 221, 365 + j * 8, d * 46, 7)
        }
      g.beginPath()
      g.arc(0, 365, 222, Math.PI, 2 * Math.PI)
      g.lineTo(222, 752)
      g.lineTo(-222, 752)
      g.closePath()
      g.save()
      g.clip()
      const shade = g.createLinearGradient(0, 158, 0, 752)
      if (!blind) {
        shade.addColorStop(0, '#516776')
        shade.addColorStop(0.48, '#7194a0')
        shade.addColorStop(0.6, '#30434a')
        shade.addColorStop(1, '#252e32')
        g.fillStyle = shade
        g.fillRect(-226, 134, 452, 666)
        for (let i = -4; i <= 4; i++)
          for (let j = 0; j < 9; j++) {
            g.fillStyle = r() > 0.4 ? '#d8fcff22' : '#0b1a2e36'
            g.fillRect(i * 54, 128 + j * 79, 54, 79)
          }
        for (let i = -4; i <= 4; i++) {
          g.fillStyle = '#112433'
          g.fillRect(i * 54 - 3, 128, 6, 650)
          g.fillRect(-222, 128 + (i + 4) * 79, 444, 6)
          g.fillStyle = '#d1d8cb'
          g.fillRect(i * 54 + 3, 128, 2, 650)
        }
        for (let x = -1; x <= 1; x++) {
          g.fillStyle = '#192933'
          g.fillRect(x * 108 - 6, 129, 12, 655)
        }
        g.fillRect(-222, 360, 450, 18)
        g.fillRect(-222, 599, 450, 13)
      } else {
        shade.addColorStop(0, '#1b0e036e')
        shade.addColorStop(1, '#5229091e')
        g.fillStyle = shade
        g.fillRect(-230, 122, 460, 676)
      }
      g.strokeStyle = '#311f1480'
      g.lineWidth = 23
      g.stroke()
      g.restore()
      g.fillStyle = '#ebd9ba'
      g.fillRect(-21, 88, 42, 74)
      g.fillRect(-277, 740, 554, 17)
      g.fillStyle = '#4c311e77'
      g.fillRect(-277, 757, 554, 15)
      const shade2 = g.createLinearGradient(0, 0, 0, h)
      shade2.addColorStop(0, '#0d0e0fa1')
      shade2.addColorStop(0.105, '#11111200')
      shade2.addColorStop(0.77, '#1c100100')
      shade2.addColorStop(1, '#160e068a')
      g.fillStyle = shade2
      g.fillRect(-320, 0, 640, h)
      g.restore()
    }
  })
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide })
}

export function railArcades({ root, b, bar, strip, spot, block }) {
  const ivory = 0xe0d3bc,
    red = 0x9b5b41,
    slate = 0x636260
  const face = strip(root, brickwork())
  const detail = strip(root, new T.MeshLambertMaterial({ color: slate, side: T.DoubleSide }))
  function wall(a, c, y, plot, blind = false) {
    const raised = (a, h) => [a[0], h, a[2]]
    const A = raised(a, y),
      C = raised(c, y)
    face.panel(a, c, C, A, blind ? 0.502 : 0.002, 0, blind ? 0.998 : 0.498, 1)
    bar(0x675345, raised(a, -6.4), raised(c, -6.4), 13, 0.38)
    block(a, c, -12.5, y, plot)
    for (const [Y, h, d, col] of [
      [0.33, 0.63, 0.41, slate],
      [0.74, 0.133, 0.43, ivory],
      [y - 0.48, 0.2, 0.39, red],
      [y - 0.108, 0.214, 0.54, ivory],
    ])
      bar(col, raised(a, Y), raised(c, Y), h, d)
    b(blind ? 0xbb9d76 : red, a[0], y * 0.5, a[2], 0.44, y - 0.05, 0.43)
    b(ivory, a[0], y * 0.41, a[2], 0.52, 0.237, 0.52)
  }
  function extension(start, end, outer, inner, h, id) {
    for (let i = start; i < end; i++) {
      wall(spot(i, outer, 0), spot(i + 1, outer, 0), h, id)
      detail.panel(
        spot(i, outer, h),
        spot(i, inner, h),
        spot(i + 1, inner, h),
        spot(i + 1, outer, h),
        0,
        0,
        1,
        1,
      )
      bar(0x3b464b, spot(i, outer, h), spot(i, inner, h), 0.079, 0.11)
      // The low roof meets a solid upstand below the outer gutter.
      const high = sheds[0].eave
      detail.panel(
        spot(i, inner, h),
        spot(i + 1, inner, h),
        spot(i + 1, inner, high),
        spot(i, inner, high),
        0,
        0,
        1,
        1,
      )
      block(spot(i, inner, 0), spot(i + 1, inner, 0), h - 0.23, high, stationDeck)
    }
    for (const i of [start, end]) wall(spot(i, inner, 0), spot(i, outer, 0), h, id, true)
  }
  const [west, east, half] = sheds
  extension(0, 9, -40.62, west.left, 9.63, stationDeck - 7)
  extension(0, half.from, half.right, east.right, 8.28, stationDeck - 8)
  for (let i = 9; i < 19; i++)
    wall(spot(i, west.left, 0), spot(i + 1, west.left, 0), west.eave, stationDeck, true)
  for (let i = half.from; i < half.to; i++)
    wall(spot(i, half.right, 0), spot(i + 1, half.right, 0), half.eave, stationDeck - 1)
  // Connect the station offices with the concourse, leaving the
  // doorways on Queen's Road open at street level.
  for (const d of [-1, 1]) {
    const x = d < 0 ? -36.08 : 46.08
    for (let i = 0; i < 2; i++) wall([x, 0, -9 - i * 7.5], [x, 0, -16.5 - i * 7.5], 10.77, stationDeck - 2)
  }
  face.finish()
  detail.finish()
}
