import * as T from 'three'
import { paintMark } from './frontage.js'
import { pole, orb } from './art.js'
import { safe } from './device.js'

const cream = 0xf8e7c2,
  teal = 0x008994,
  gold = 0xffb62b,
  wine = 0xa72834,
  navy = 0x172944,
  ash = 0x271f29
const sides = [-1, 1]
const pane = new T.MeshStandardMaterial({ color: 0x21415a, roughness: 0.145, metalness: 0.487 })
const lamp = new T.MeshBasicMaterial({ color: new T.Color(2.6, 1.514, 0.63) })
const tip = new T.ConeGeometry(0.5, 1, 9)
const star = new T.SphereGeometry(0.5, 7, 4)

// Long faces turn toward the midway. Measure from the shop window
// outwards, so the opposite rows can share furniture and trim.
export function midway(art, { marquee, passenger }, enclose) {
  function front(X, Z, side) {
    const yaw = (Math.PI * side) / 2
    const b = (c, u, y, d, w, h, l) => art.b(c, X + side * d, y, Z - side * u, w, h, l, yaw)
    const m = (geo, c, u, y, d, w, h, l) => art.put(geo, c, X + side * d, y, Z - side * u, w, h, l, yaw)
    function lit(text, tone, y, w, h, venue) {
      const material = marquee(text, tone)
      if (venue) {
        const map = material.map
        const { width, height } = map.image
        paintMark(venue, map.image.getContext('2d'), map, tone, width / 2, height / 2,
          width - 64, height - 52, (w * (1 - 64 / width)) / (h * (1 - 52 / height)))
      }
      b(material, 0, y, 0.35, w, h, 0.101)
      for (const s of sides)
        for (let i = -10; i <= 10; i++)
          m(star, lamp, i * w * 0.047, y + s * (h * 0.5 + 0.071), 0.431, 0.092, 0.092, 0.092)
    }
    return { b, m, lit }
  }
  // Horatio's, on the east edge beside the flume.
  {
    enclose(33.06, 420.68, 21.42, 37.76, 9)
    const { b, m, lit } = front(22.35, 420.68, -1)
    b(cream, 0, 3.22, -10.71, 37.68, 6.44, 21.42)
    b(navy, 0, 6.42, -10.64, 38.28, 0.46, 22.23)
    b(teal, 0, 6.87, -10.41, 37.8, 0.64, 21.72)
    b(wine, 0, 0.51, 0.204, 37.64, 0.96, 0.444)
    b(navy, 0, 4.42, 0.063, 37.7, 1.44, 0.443)
    lit('HORATIO’S', '#1a4054', 4.48, 9.6, 1.657, 'Horatio’s')
    for (let j = -6; j <= 6; j++) {
      const u = j * 2.813
      b(pane, u, 2.33, 0.083, 2.54, 2.64, 0.188)
      b(gold, u, 2.83, 0.179, 2.65, 0.077, 0.088)
      for (const s of sides) {
        b(cream, u + s * 0.61, 2.29, 0.192, 0.078, 2.61, 0.11)
        m(pole, cream, u + s * 1.316, 2.19, 0.319, 0.144, 3.189, 0.144)
      }
      b(navy, u, 5.74, 0.051, 2.31, 0.739, 0.266)
      if (j === 0) continue
      if (j % 3 === 0) {
        m(pole, cream, u, 1.446, 2.87, 0.056, 2.94, 0.056)
        m(tip, j < 0 ? wine : teal, u, 3.19, 2.87, 3.522, 0.925, 3.522)
      }
      if (j % 2) {
        m(pole, ash, u, 0.393, 2.489, 0.136, 0.798, 0.136)
        m(pole, 0xa8673f, u, 0.874, 2.489, 1.13, 0.095, 1.13)
        for (const s of sides) {
          b(navy, u + s * 0.903, 0.481, 2.489, 0.483, 0.123, 0.512)
          b(teal, u + s * 1.174, 0.717, 2.489, 0.115, 0.666, 0.598)
          for (const k of sides) m(pole, ash, u + s * 0.921, 0.23, 2.489 + k * 0.186, 0.058, 0.462, 0.062)
        }
        if (!safe) passenger(art, 19.87, 0.561, 420.68 + u + 0.87, 0, 6 + j)
      }
    }
  }
  // Tall false front and corner spires of Horror Hotel.
  {
    enclose(-42.68, 421.86, 11.99, 25.88, 12)
    const { b, m, lit } = front(-36.67, 421.86, 1)
    b(0x46304a, 0, 4.64, -5.99, 25.82, 9.31, 11.99)
    for (const s of sides) {
      b(ash, s * 10.36, 5.55, -2.63, 4.39, 11.1, 5.8)
      m(tip, 0x472254, s * 10.36, 13.87, -2.63, 6.08, 5.75, 6.08)
      for (let j = 0; j < 6; j++) b(0x793245, s * 10.36, 1.19 + j * 1.82, 0.428, 4.49, 0.224, 0.387)
    }
    for (let j = -4; j <= 4; j++) {
      const u = j * 2.62
      b(ash, u, 2.23, 0.086, 2.22, 4.46, 0.163)
      b(0x59394c, u, 6.99, 0.09, 1.927, 3.36, 0.251)
      for (const k of sides) b(j % 2 ? lamp : wine, u + k * 0.43, 7.17, 0.29, 0.618, 1.73, 0.119)
      b(0x8c5533, u, 6.11, 0.293, 1.995, 0.222, 0.404)
      m(orb, 0xdcb78c, u, 3.91, 0.356, 0.666, 0.795, 0.653)
      for (const k of sides) m(star, ash, u + k * 0.154, 3.994, 0.646, 0.166, 0.198, 0.129)
      b(wine, u, 4.49, 0.337, 2.561, 0.189, 0.192)
    }
    b(ash, 0, 5.05, 0.146, 17.53, 1.152, 0.345)
    lit('HORROR HOTEL', '#461533', 9.64, 15.9, 2.469)
    b(marquee('GHOST TRAIN STATION', '#603e33'), 0, 5.041, 0.345, 10, 1.063, 0.13)
  }
  const kiosks = [
    [11.95, 405.4, 'DOLPHIN DERBY', teal, '#165471'],
    [11.95, 418.51, 'TICKETS', wine, '#8e2637'],
    [-9.38, 421.45, 'DONUT FACTORY', wine, '#a42d36'],
    [-9.64, 447.11, 'ROCK SHOP', teal, '#0b7168'],
    [11.71, 427.92, 'BELGIAN WAFFLES', navy, '#173352'],
  ]
  for (const [x, z, title, tone, bg] of kiosks) {
    const d = -Math.sign(x)
    enclose(x, z, 3.82, 6.43, 4)
    const { b, m, lit } = front(x + d * 1.91, z, d)
    b(cream, 0, 1.93, -1.91, 6.43, 3.86, 3.82)
    b(navy, 0, 1.971, 0.06, 5.98, 1.915, 0.069)
    b(tone, 0, 3.88, -1.69, 6.68, 0.436, 4.54)
    b(0x724124, 0, 1.075, 0.299, 6.15, 0.144, 0.86)
    for (let i = -8; i <= 8; i++) {
      const u = i * 0.383
      b(i % 2 ? tone : cream, u, 3.014, 0.613, 0.382, 0.176, 1.229)
      b(i % 2 ? tone : cream, u, 2.819, 1.217, 0.377, 0.319, 0.189)
      b(i % 2 ? tone : cream, u, 0.491, 0.088, 0.383, 0.962, 0.162)
      m(star, lamp, u, 2.563, 0.352, 0.119, 0.119, 0.119)
      if (Math.abs(i) < 7) {
        m(orb, [gold, teal, wine, cream][(i + 8) % 4], u, 1.351, 0.318, 0.39, 0.41, 0.34)
        b(gold, u, 2.07, 0.229, 0.213, 0.52, 0.15)
      }
    }
    lit(title, bg, 3.657, 6.381, 0.933)
  }
}
