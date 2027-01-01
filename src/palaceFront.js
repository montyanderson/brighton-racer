import * as T from 'three'
import { brandLabel } from './frontage.js'
import { canvas, tau } from './art.js'
import { mobile } from './device.js'
import { centre, head } from './palacePlan.js'
import {
  porcelain,
  gold,
  night,
  light,
  lamps,
  ring,
  disc,
  cap,
  lettering,
  fence,
  enclose,
} from './pierKit.js'
const chalk = 0xfff8ea,
  timber = 0xe7e4dd,
  soot = 0x302f34

// Two curved tiers of individually turned fairground letters. Paint
// the bulbs into the face so the mobile version retains the lit sign.
function marquee() {
  const map = canvas(2560, 844, (g, w) => {
    function text(str, y, size, spacing, curve) {
      for (let i = 0; i < str.length; i++) {
        if (str[i] === ' ') continue
        const x = (i - (str.length - 1) / 2) * spacing
        const angle = Math.atan(2 * curve * x)
        const scale = str[i] === 'I' ? 0.78 : 1
        g.save()
        g.translate(w / 2 + x, y + curve * x * x)
        g.rotate(angle)
        g.font = '900 ' + size + 'px Georgia, serif'
        g.textAlign = 'center'
        g.textBaseline = 'alphabetic'
        const limit = spacing * 0.903 * scale
        const glyph = (op, offset = 0) => g[op + 'Text'](str[i], 0, offset, limit)
        g.lineJoin = 'round'
        g.lineWidth = 24
        g.strokeStyle = '#411824'
        glyph('stroke', 19)
        g.strokeStyle = '#6e1525'
        glyph('stroke', 4)
        g.lineWidth = 19
        g.strokeStyle = '#ce4029'
        glyph('stroke')
        g.fillStyle = '#ea8d14'
        glyph('fill')
        g.lineWidth = 5
        g.strokeStyle = '#ffb31e'
        glyph('stroke')
        // Diamond terminals evoke the pressed metal rosettes.
        for (const t of [-1, 1]) {
          g.save()
          g.translate(t * limit * 0.375, -size * 0.288)
          g.rotate(0.785398)
          g.fillStyle = '#9d2726'
          g.fillRect(-11, -11, 22, 22)
          g.fillStyle = '#fff69d'
          g.fillRect(-6, -6, 12, 12)
          g.restore()
        }
        g.restore()
      }
    }
    text('BRIGHTON', 278, 343, 246, 0.000174)
    text('PALACE PIER', 688, 344, 226, 0.000063)
    g.globalCompositeOperation = 'source-atop'
    const scale = g.getTransform(),
      mask = g.getImageData(0, 0, g.canvas.width, g.canvas.height)
    for (let y = 10; y < 844; y += 19)
      for (let x = 12; x < w; x += 19) {
        const i = (Math.floor(x * scale.a) + Math.floor(y * scale.d) * mask.width) * 4
        if (mask.data[i + 1] < 96 || mask.data[i + 3] < 177) continue
        g.fillStyle = '#fffddc'
        g.beginPath()
        g.arc(x, y, 6.74, 0, tau)
        g.fill()
      }
  })
  return new T.MeshBasicMaterial({
    map,
    alphaTest: 0.54,
    color: new T.Color(1.426, 1.181, 1.081),
    side: T.DoubleSide,
  })
}

function fretwork() {
  const map = canvas(564, 746, (g, w, h) => {
    g.fillStyle = '#fff9eb'
    g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'destination-out'
    for (let j = 0; j < 24; j++) for (let i = 0; i < 18; i++) g.fillRect(7 + i * 31, 7 + j * 31, 24, 24)
    g.beginPath()
    g.arc(w / 2, 349, 228, 0, tau)
    g.fill()
    g.fillRect(124, 349, w - 248, 405)
    g.fillRect(269, 114, 26, 54)
    g.globalCompositeOperation = 'source-over'
    g.strokeStyle = g.fillStyle = '#fff9eb'
    g.lineWidth = 12
    g.beginPath()
    g.arc(w / 2, 349, 230, 2.353, tau + 0.789)
    g.stroke()
    g.fillRect(114, 508, 12, 235)
    g.fillRect(w - 126, 508, 12, 235)
    g.fillRect(275, 24, 14, 100)
  })
  return new T.MeshLambertMaterial({ map, alphaTest: 0.52 })
}
function fascia(face, trim) {
  const screen = fretwork()
  const white = 0xf4efea
  const w = 2.944
  face.b(white, 0, 4.61, 0, 16.381, 3.632, 0.34)
  face.b(0xdadad7, 0, 6.249, 0.136, 16.628, 0.113, 0.345)
  face.b(porcelain, 0, 6.633, 0.119, 16.638, 0.532, 0.293)
  face.b(white, 0, 6.955, 0.139, 16.748, 0.122, 0.359)
  face.b(soot, 0, 2.832, 0.023, 15.064, 0.119, 0.61)
  for (let i = -2; i <= 2; i++) {
    const x = i * w
    const solid = Math.abs(i) === 2
    if (solid) {
      face.b(timber, x, 1.389, 0, w, 2.827, 0.269)
      face.sign(
        lettering(
          i === 2 ? 'TICKETS & PRIZES' : 'ARCADE',
          '#47295c',
          '#fffaca',
          658,
          88,
          'bold 77px Georgia',
        ),
        x,
        2.609,
        0.227,
        w - 0.143,
        0.361,
      )
      const msg = i === 2 ? 'REDEMPTION' : 'GAMES'
      face.b(0x173a4d, x, 1.535, 0.184, 1.535, 1.371, 0.072)
      face.sign(
        lettering(msg, '#186982', '#fff2ab', 484, 143, '900 119px "Barlow Condensed"'),
        x,
        1.915,
        0.227,
        1.449,
        0.481,
      )
      face.sign(
        lettering('AMUSEMENTS', '#9b3354', '#fff5d5', 484, 141, '900 111px "Barlow Condensed"'),
        x,
        1.457,
        0.227,
        1.39,
        0.368,
      )
      for (let j = -2; j <= 2; j++) trim.bulb(x + j * 0.239, 1.092, 0.27, 0.145)
      fence([centre - x - w * 0.5, head], [centre - x + w * 0.5, head], 7)
    } else {
      face.b(night, x, 2.957, 0.182, w - 0.033, 0.385, 0.306)
      face.sign(
        i === 0
          ? brandLabel('Palace of Fun', 'THE  PALACE  OF  FUN', '#087939', '#fff389',
              'bold 75px Georgia', 674, 86, (w - 0.16) / 0.325)
          : lettering(
              'THIS WAY TO THE END OF THE PIER',
              '#cb5916',
              '#fff2cf',
              848,
              88,
              '900 78px "Barlow Condensed"',
            ),
        x,
        2.962,
        0.338,
        w - 0.16,
        0.325,
      )
      for (let k = 0; k < 12; k++) trim.bulb(x + (k - 5.5) * 0.219, 2.757, 0.28, 0.053)
    }
    trim.sign(screen, x, 4.678, 0.334, w - 0.056, 3.628)
    trim.b(0xaaa59a, x, 3.396, 0.223, 0.139, 0.246, 0.158)
    trim.m(lamps, 0xfff6cd, x, 3.546, 0.261, 0.446, 0.326, 0.396)
    trim.m(lamps, light, x, 3.599, 0.276, 0.424, 0.221, 0.416)
    face.m(disc, 0x203e4e, x, 4.751, 0.209, 1.142, 1.142, 1)
    face.m(ring, chalk, x, 4.751, 0.226, 1.103, 1.103, 1.51)
    trim.m(ring, soot, x, 4.751, 0.231, 0.981, 0.981, 0.69)
    trim.b(0x486674, x, 4.751, 0.221, 0.014, 0.968, 0.012)
    trim.b(0x486674, x, 4.751, 0.221, 0.965, 0.014, 0.012)
    trim.b(0x6f8b9d, x - 0.229, 4.951, 0.232, 0.097, 0.241, 0.009, 0, -0.632)
    for (let k = 0; k < 8; k++) trim.b(0xd1ccc6, x + (k - 3.5) * 0.353, 6.581, 0.27, 0.034, 0.432, 0.048)
  }
  for (let i = -5; i <= 5; i += 2) {
    const x = (i * w) / 2
    face.b(porcelain, x, 3.446, 0.075, 0.158, 6.866, 0.788)
    face.b(0xcfcdc5, x, 1.331, 0.311, 0.257, 2.657, 0.229)
    trim.b(chalk, x, 1.365, 0.461, 0.088, 2.73, 0.105)
    trim.b(chalk, x, 4.566, 0.487, 0.083, 3.766, 0.058)
    enclose(centre - x, head, 0.209, 0.676, 6.723)
  }
}

// The ladder-like open turrets flank the main screen. An inner post
// makes the galleries look dark through the narrow upper lights.
function gallery(kit, trim, x, z) {
  const { b, post, form, globe } = kit
  b(porcelain, x, 2.737, z, 1.125, 5.528, 1.147)
  enclose(x, z, 1.104, 1.11, 8.86)
  b(night, x, 6.937, z, 0.744, 3.025, 0.753)
  for (let i = 0; i < 4; i++) {
    const f = trim.front(x, z, tau * i * 0.25)
    for (const j of [-1, 0, 1]) {
      f.b(chalk, 0.513 * j, 4.42, 0.531, 0.121, 8.853, 0.116)
      f.m(lamps, porcelain, j * 0.451, 8.571, 0.585, 0.181, 0.192, 0.181)
      if (!j) continue
      f.b(0x695554, j * 0.24, 7.82, 0.521, 0.319, 0.072, 0.083)
      f.b(porcelain, j * 0.24, 8.175, 0.572, 0.056, 0.584, 0.084)
      f.b(porcelain, j * 0.24, 7.785, 0.58, 0.289, 0.055, 0.051)
      if (mobile) continue
      for (let k = 0; k < 6; k++) {
        const r = (Math.PI * (k + 0.5)) / 6
        f.b(
          chalk,
          j * 0.25 + Math.cos(r) * 0.201,
          7.24 + Math.sin(r) * 0.278,
          0.525,
          0.061,
          0.162,
          0.063,
          0,
          r,
        )
      }
    }
    f.b(chalk, 0, 7.717, 0.519, 1.055, 0.162, 0.101)
    for (let k = 0; k < 25; k += mobile ? 2 : 1)
      f.b(0xe5e2db, 0, 0.162 + 0.213 * k, 0.579, 1.123, 0.051, 0.031)
  }
  for (const [y, w, h, tone] of [
    [8.72, 1.31, 0.129, porcelain],
    [8.62, 1.166, 0.087, night],
    [5.498, 1.182, 0.097, chalk],
    [8.79, 1.382, 0.049, 0x989291],
  ]) {
    b(tone, x, y, z, w, h, w)
  }
  form(cap, porcelain, x, 8.811, z, 0.983, 0.788, 0.983)
  post(0x9f9690, x, 9.974, z, 0.048, 1.674)
  globe(gold, x, 10.87, z, 0.111)
}

export function palaceFront(kit, trim) {
  const face = kit.front(centre, head, Math.PI)
  fascia(face, trim.front(centre, head, Math.PI))
  for (const t of [-1, 1]) gallery(kit, trim, centre + t * 7.921, head + 0.083)
  for (let i = -5; i <= 5; i++) {
    const x = centre + i * 1.029,
      h = 9.91 - 0.029 * i * i
    kit.post(0x726b5e, x, (h + 6.832) / 2, head + 0.088, 0.039, h - 6.832)
    kit.beam(0xb2a599, [x, 8.599, head + 0.093], [x, 5.539, head + 1.722], 0.042)
  }
  kit.b(0x999080, centre, 8.166, head + 0.093, 10.459, 0.052, 0.062)
  face.sign(marquee(), 0, 8.294, 0.584, 12.423, 3.829)
}
