import * as T from 'three'
import { canvas } from './art.js'
import { illuminated } from './illumination.js'
import { paintMark } from './frontage.js'
import { archTenants, edgePoint } from './piazzaPlan.js'

const width = 2048,
  height = 1176
const field = ['#12151a', '#fffdf6', '#302b29', '#242730', '#213074']
const text = ['THE WEST TAP', 'Rampion', 'THE FLOUR POT', 'SALT SHED', 'WEST PIER']
const cream = '#fffcf2'
let sheet
function title(g, caption, x, y, ink, face, w) {
  g.fillStyle = ink
  g.font = face
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(caption, x, y, w)
}
function round(g, x, y, w, h, r, ink) {
  g.fillStyle = ink
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fill()
}
function crest(g, x, y, ink, r) {
  g.save()
  g.translate(x, y)
  g.scale(r, r)
  for (let j = 0; j < 6; j++) {
    g.rotate(Math.PI / 3)
    g.fillStyle = ink
    g.beginPath()
    g.moveTo(0, -0.032)
    g.quadraticCurveTo(-0.84, -0.27, -0.54, -0.866)
    g.quadraticCurveTo(-0.68, -0.37, 0, -0.032)
    g.fill()
  }
  g.restore()
}
function bakery(g, x, y, r) {
  g.save()
  g.translate(x, y)
  g.scale(r, r)
  g.strokeStyle = cream
  g.lineWidth = 3
  g.lineJoin = 'round'
  g.stroke(
    new Path2D(
      'M-28 -9 L-23 26 L22 26 L28 -9Z M-32 -19 H32 V-10 H-32Z M-4 -21 L-14 -39 Q-13 -52 -22 -51 Q-32 -47 -24 -37 L-14 -32 L-8 -21 M10 -20 L22 -37 Q36 -48 28 -54 Q20 -61 17 -43 L4 -20',
    ),
  )
  g.restore()
}

function blade(g, i, x, y) {
  const ink = i === 1 ? '#16458b' : cream
  const bg = field[i]
  round(g, x + 3, y + 3, 394, 198, 99, i === 4 ? '#e9c680' : '#e3ded0')
  round(g, x + 12, y + 12, 376, 180, 91, bg)
  if (i === 4) {
    title(g, 'WPT', x + 200, y + 40, '#dcc386', '24px Georgia', 93)
    title(g, text[i], x + 200, y + 88, ink, '49px Georgia', 304)
    title(g, 'CENTRE', x + 200, y + 137, ink, '49px Georgia', 263)
  } else if (i === 1) {
    crest(g, x + 104, y + 101, ink, 54)
    title(g, 'Rampion', x + 246, y + 84, ink, 'bold 47px Arial', 177)
    title(g, 'Visitor Centre', x + 246, y + 127, ink, '33px Arial', 195)
  } else if (i === 2) {
    bakery(g, x + 200, y + 80, 0.88)
    title(g, 'T H E   F L O U R   P O T', x + 200, y + 126, ink, 'bold 21px Arial', 284)
    title(g, 'B A K E R Y', x + 200, y + 153, '#d79867', 'bold 17px Arial', 144)
  } else title(g, text[i], x + 200, y + 103, ink, '900 56px Arial', 319)
}

// Illustrated window wraps at the Rampion visitor centre. Original
// diagrams alternate turbine silhouettes, a survey vessel and sea life.
function mural(g, i) {
  g.save()
  g.translate(i * 394 + 4, 452)
  const sea = g.createLinearGradient(0, 0, 0, 505)
  sea.addColorStop(0, ['#436da5', '#785629', '#095555', '#4c70a0', '#183440'][i])
  sea.addColorStop(0.43, ['#c5eceb', '#d4dadd', '#69cba9', '#ffc9a1', '#b2dcde'][i])
  sea.addColorStop(0.45, '#258cac')
  sea.addColorStop(1, '#113e65')
  g.fillStyle = sea
  g.fillRect(0, 0, 382, 490)
  g.beginPath()
  g.rect(0, 0, 382, 490)
  g.clip()
  g.fillStyle = '#fee4a0'
  g.beginPath()
  g.arc(i % 2 ? 88 : 270, 158, 42, 0, Math.PI * 2)
  g.fill()
  for (let j = 0; j < 79; j++) {
    const x = (j * 127 + 4) % 382,
      y = ((j * 157) % 245) + 221
    g.fillStyle = j % 6 ? '#c6f6ff59' : '#ffedbfd0'
    g.fillRect(x, y, 5 + (j % 44), 2 + (j % 2))
  }
  for (const [x, y, s] of [
    [60, 162, 0.45],
    [330, 191, 0.284],
    [183, 98, 1.12],
  ]) {
    g.save()
    g.translate(x, 69 + y)
    g.scale(s, s)
    g.fillStyle = cream
    g.fillRect(-4, 0, 8, 108)
    for (let k = 0; k < 3; k++) {
      g.rotate((Math.PI * 2) / 3)
      g.fill(new Path2D('M0 0 Q-9 -42 4 -93 L6 -29Z'))
    }
    g.restore()
  }
  if (i % 2 === 0) {
    g.translate(i * 17, 0)
    g.fillStyle = '#e68b38'
    g.fill(new Path2D('M40 299 L250 299 L214 345 L71 345 Z'))
    g.fillStyle = cream
    g.fillRect(96, 256, 104, 43)
    g.fillRect(123, 244, 6, 15)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = '#23455e'
      g.fillRect(104 + j * 24, 263, 16, 18)
    }
  } else {
    for (let j = 0; j < 18; j++) {
      g.save()
      g.translate(30 + ((j * 57) % 330), 302 + ((j * 87) % 153))
      g.scale(0.53 + 0.46 * Math.sin(j) ** 2, 0.8)
      g.fillStyle = j % 2 ? '#ffebaf' : '#fffce6'
      g.fill(new Path2D('M-23 0 L-34 -10 L-34 10 L-23 0 Q0 -17 24 0 Q0 16 -23 0'))
      g.restore()
    }
  }
  g.restore()
  const x = i * 394 + 4
  g.fillStyle = i % 2 ? '#155198' : '#164080'
  g.fillRect(x, 942, 382, 117)
  if (i % 2 === 0) {
    crest(g, x + 87, 999, cream, 47)
    title(g, 'Rampion', x + 236, 982, cream, 'bold 41px Arial', 198)
    title(g, 'Visitor Centre', x + 238, 1020, cream, '29px Arial', 210)
  } else title(g, i === 1 ? 'DISCOVER' : 'LEARN', x + 193, 1001, cream, 'bold 55px Arial', 295)
}
function artwork() {
  if (sheet) return sheet
  let ctx
  const map = canvas(width, height, (g) => {
    ctx = g
    for (let i = 0; i < 5; i++) {
      blade(g, i, i * 408, 2)
      const x = i * 408
      g.fillStyle = i === 1 ? '#1c4b91' : field[i]
      g.fillRect(x + 3, 220, 394, 214)
      if (i === 1) {
        crest(g, x + 79, 306, cream, 52)
        title(g, 'Rampion', x + 241, 283, cream, 'bold 45px Arial', 207)
        title(g, 'Visitor Centre', x + 243, 330, cream, '33px Arial', 224)
        title(g, 'DISCOVER     LEARN     EXPLORE', x + 200, 391, cream, 'bold 18px Arial', 308)
      } else if (i === 2) blade(g, i, x, 227)
      else if (i === 4) title(g, 'WEST PIER CENTRE', x + 201, 328, cream, '37px Georgia', 327)
      else title(g, text[i], x + 201, 328, cream, '900 56px Arial', 334)
      mural(g, i)
    }
    for (let n = 73; n <= 105; n++) {
      const x = 4 + (n - 73) * 61
      g.fillStyle = '#171d22'
      g.fillRect(x, 1086, 57, 46)
      title(g, n, x + 28, 1111, cream, 'bold 26px Georgia', 44)
    }
  })
  paintMark(archTenants[0].shop, ctx, map, '#fcfaf4', 200, 326, 394, 214)
  paintMark(archTenants[3].shop, ctx, map, field[3], 1424, 326, 392, 212)
  sheet = illuminated(new T.MeshLambertMaterial({ map, alphaTest: 0.34 }))
  return sheet
}

export function archBoards(node) {
  const pos = [],
    idx = [],
    uv = []
  // Make all text outward-facing, including the two sides of each blade.
  function panel(u, d, U, D, y, h, x1, y1, w, H) {
    const a = edgePoint(u, d),
      b = edgePoint(U, D)
    const i = pos.length / 3
    pos.push(
      a[0],
      y - h * 0.5,
      a[1],
      b[0],
      y - h * 0.5,
      b[1],
      b[0],
      y + h * 0.5,
      b[1],
      a[0],
      y + h * 0.5,
      a[1],
    )
    const l = (x1 + 1) / width,
      r = (x1 + w - 1) / width,
      t = 1 - (y1 + 1) / height,
      bottom = 1 - (y1 + H - 1) / height
    uv.push(l, bottom, r, bottom, r, t, l, t)
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    g.userData.local = true
    const art = new T.Mesh(g, artwork())
    art.receiveShadow = true
    node.add(art)
  }
  return {
    number: (n, u, y) => panel(u - 0.088, 0.166, u + 0.088, 0.166, y, 0.137, 4 + (n - 73) * 61, 1086, 57, 46),
    blade: (i, u, y) => {
      panel(u - 0.021, 0.21, u - 0.021, 1.072, y, 0.441, i * 408, 2, 400, 204)
      panel(u + 0.021, 1.072, u + 0.021, 0.21, y, 0.441, i * 408, 2, 400, 204)
    },
    banner: (i, u, d, y, w, h, back = false) => {
      const m = back ? -w / 2 : w / 2
      panel(u - m, d, u + m, d, y, h, i * 408 + 4, 221, 391, 211)
    },
    poster: (i, u, y) => panel(u - 0.885, -0.148, u + 0.885, -0.148, y, 2.227, i * 394 + 5, 453, 379, 605),
    finish,
  }
}
