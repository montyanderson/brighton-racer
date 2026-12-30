// Ovingdean as the veterans' centre. Elevations are metres on the same
// datum as Marine Drive. In this frame u runs south and v points west.
import * as T from 'three'
import { frame, bond } from './masonry.js'
import { mobile, safe } from './device.js'
import { canvas, pole, orb } from './art.js'
import { cream, iron, sides } from './siteKit.js'
import { shell, beam, smoked, board } from './esplanadeKit.js'
import { veterans as site, chapel as church } from './gapPlan.js'
import { point } from './esplanadePlan.js'
import { relief } from './grade.js'
import { illuminated } from './illumination.js'

const white = 0xf5f5ef,
  silver = 0xbec6c2,
  blue = 0x435763,
  pine = 0x334841,
  roof = 0x686661
const half = Math.PI * 0.5
const windows = new Map()
function skyGlass(kind) {
  if (!windows.has(kind)) {
    const pane = canvas(288, 240, (g, w, h) => {
      const sky = g.createLinearGradient(0, 0, 0, h)
      const colours = [
        ['#324759', '#7399b5', '#354655'],
        ['#272f3c', '#56768e', '#2d3d4b'],
        ['#384c5e', '#92b4c8', '#496880'],
        ['#5a818c', '#7eabbc', '#374e56'],
        ['#233741', '#284254', '#222a30'],
      ][kind]
      for (const [i, c] of colours.entries()) sky.addColorStop(i * 0.5, c)
      g.fillStyle = sky
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#101e267c'
      g.fillRect(0, 0, w, 21)
      if (kind !== 3) {
        g.fillStyle = '#d5e8ef47'
        g.fillRect(21, 0, 6, h)
        g.fillStyle = '#d6d3b04f'
        g.beginPath()
        g.moveTo(w * 0.88, 0)
        g.lineTo(w, 0)
        g.lineTo(w, h)
        g.lineTo(w * 0.719, h)
        g.closePath()
        g.fill()
        g.fillStyle = '#dedec6a6'
        g.fillRect(0, 0, w, kind === 4 ? 93 : kind === 2 ? 54 : 10)
      }
      g.fillStyle = '#bce2f255'
      for (let j = 0; j < 4; j++) g.fillRect(0, h * 0.65 + j * 9, w, 1.2)
    })
    windows.set(
      kind,
      illuminated(new T.MeshStandardMaterial({ map: pane, roughness: 0.238, metalness: 0.147 })),
    )
  }
  return windows.get(kind)
}
function ribbon(f, u, y, d, width, pairs, h = 1.46, posts = true) {
  const pitch = width / pairs
  f.b(blue, u, y, d + 0.028, width, h + 0.129, 0.076, 0, 0, 0, false)
  for (const s of sides)
    f.b(white, u, y + s * (h * 0.5 + 0.082), d + 0.091, width + 0.164, 0.146, s === 1 ? 0.303 : 0.227)
  for (let j = 0; j < pairs; j++) {
    const x = u + pitch * (j + 0.5 - pairs / 2)
    const kind = [0, 1, 2, 3, 0, 4, 2, 0, 1][Math.abs(Math.round(y * 3 + u * 5 + j * 7)) % 9]
    f.b(skyGlass(kind), x, y, d + 0.068, pitch - 0.064, h, 0.077, 0, 0, 0, false)
    if (!mobile) {
      f.b(silver, x, y, d + 0.12, 0.044, h, 0.043, 0, 0, 0, false)
      if (j % 4 === 1) f.b(cream, x, y + h * 0.5 - 0.041, d + 0.199, pitch - 0.198, 0.071, 0.347, 0, 0, 0.315)
    }
    if (j === 0) f.b(white, x - pitch / 2, y, d + 0.142, 0.09, h + 0.113, 0.134)
    f.b(white, x + pitch / 2, y, d + 0.15, posts && j % 3 === 2 ? 0.203 : 0.082, h + 0.19, 0.186)
  }
  if (posts && !safe) f.b(silver, u, y + 0.277 * h, d + 0.131, width, 0.042, 0.044, 0, 0, 0, false)
}
function roofEdge(f, u, y, v, w, d) {
  f.b(0x433f39, u, y - 0.117, v, w + 0.24, 0.181, d + 0.26)
  f.b(cream, u, y + 0.039, v, w + 0.416, 0.163, d + 0.548)
  f.b(roof, u, y + 0.138, v, w - 0.125, 0.074, d - 0.125)
}
function panorama(f) {
  // Ten blue-glazed facets on the projecting bow. The cap and sill follow
  // the glass and cast onto the mullions rather than a printed front.
  const n = mobile ? 8 : 16,
    r = 3.838,
    theta = 2.834 / n,
    length = 2 * r * Math.tan(theta / 2)
  const centre = 5.13
  for (let i = 0; i < n; i++) {
    const a = (i + 0.5 - n / 2) * theta
    const p = frame(f, r * Math.sin(a), centre + r * Math.cos(a), a)
    p.b(skyGlass(i % 5 === 3 ? 2 : 3), 0, 44.49, 0, length + 0.034, 9.826, 0.163, 0, 0, 0, false)
    p.b(white, -length * 0.5, 44.49, 0.106, 0.071, 9.92, 0.092)
    for (const s of sides) {
      p.b(white, 0, 44.49 + 5 * s, -1.14, length + 0.24, 0.216, 3.036)
      p.b(blue, 0, 44.49 + 4.862 * s, 0.136, length + 0.023, 0.079, 0.091)
    }
    for (let j = 1; j < 6; j++)
      p.b(silver, 0, 39.55 + j * 1.646, 0.11, length + 0.038, j % 2 ? 0.07 : 0.135, 0.108)
    if (!mobile && i % 3 === 1) p.b(iron, 0, 44.51, 0.126, length * 0.86, 0.752, 0.045)
  }
  f.put(pole, silver, 0, 53.93, 6.33, 0.113, 8.85, 0.113)
  f.put(orb, white, 0, 58.44, 6.33, 0.174, 0.185, 0.174)
}
function glazedWing(f) {
  const base = bond(0xb6855e)
  f.b(base, 51.112, 27.742, -24.03, 28.305, 5.43, 39.808)
  f.b(blue, 51.077, 33.669, -22.935, 28.473, 6.686, 41.826)
  roofEdge(f, 51.08, 37.148, -22.945, 28.476, 41.858)
  function curtain(g, w, count) {
    const dx = w / count
    for (let i = 0; i < count; i++) {
      const x = dx * (i + 0.5 - count * 0.5)
      g.b(skyGlass(i % 7 === 0 ? 0 : 3), x, 33.75, 0.047, dx - 0.021, 6.87, 0.111, 0, 0, 0, false)
      g.b(silver, x + dx * 0.5, 33.748, 0.098, 0.07, 7.009, 0.191)
      if (i % 5 === 0) g.b(blue, x, 33.69, 0.171, dx * 0.922, 1.061, 0.047)
    }
    for (let j = 0; j < 5; j++) g.b(silver, 0, 30.386 + 1.682 * j, 0.141, w + 0.138, 0.071, 0.159)
  }
  curtain(frame(f, 51.077, -1.979), 28.45, 18)
  curtain(frame(f, 65.314, -22.934, half), 41.84, 24)
  for (const u of [39.84, 44.49, 49.23, 53.99, 58.75, 63.49])
    f.put(pole, 0x4d4c49, u, 28.0, -2.32, 0.3, 5.218, 0.3)
  const side = frame(f, 65.374, -22.926, half)
  for (const u of [-18, -14, -10, -6, -2]) side.b(0x45515a, u, 29.87, 0.095, 2.311, 0.611, 0.184)
  const doors = frame(side, -5.71, 0.143, 0, 29.769)
  doors.b(white, 0, 1.292, 0, 3.566, 2.807, 0.131)
  for (const s of sides) {
    doors.b(smoked, 0.87 * s, 1.347, 0.087, 1.669, 2.669, 0.109)
    doors.b(silver, 0.249 * s, 1.138, 0.191, 0.064, 0.86, 0.056)
    doors.put(pole, silver, s * 1.936, 1.366, 1.69, 0.135, 2.911, 0.135)
  }
  doors.b(blue, 0, 2.839, 0.912, 4.721, 0.174, 2.593)
  doors.b(0x988472, 0, -0.028, 1.219, 4.474, 0.242, 2.629)
}

let letters
function entrance(f, brick) {
  f.b(brick, 0, 30.38, 6.469, 21.782, 13.039, 13.343)
  f.b(blue, 0, 27.73, 13.218, 6.49, 2.82, 0.218)
  for (const s of sides) {
    ribbon(f, s * 7.156, 28.14, 13.168, 6.342, 3, 1.671)
    for (const x of [1.152, 2.742]) f.b(smoked, s * x, 27.69, 13.355, 1.76, 2.563, 0.163)
    for (const x of [0.198, 2.088, 3.63]) f.b(silver, s * x, 27.782, 13.412, 0.134, 2.799, 0.167)
    f.b(white, s * 0.593, 27.762, 13.491, 0.062, 0.746, 0.066)
    f.put(pole, iron, s * 3.12, 27.88, 16.213, 0.157, 3.118, 0.157)
  }
  f.b(white, 0, 29.422, 14.985, 8.184, 0.243, 4.76)
  f.b(0xa2a19b, 0, 29.2, 15.162, 7.993, 0.233, 4.371)
  f.b(0xada18f, 0, 26.393, 15.571, 9.721, 0.362, 5.492)
  for (const h of [31.471, 35.383]) {
    ribbon(f, 0, h, 13.15, 21.481, 13, 1.448, false)
    for (const s of sides) ribbon(frame(f, s * 10.9, 6.598, half * s), 0, h, 0, 13.162, 7, 1.448, false)
  }
  letters ??= new T.MeshLambertMaterial({
    map: canvas(1536, 174, (g, w, h) => {
      g.fillStyle = '#0f4074'
      g.font = '900 142px Helvetica, Arial'
      g.textAlign = 'center'
      g.fillText('BLIND VETERANS UK', w / 2, h * 0.781, w - 45)
    }),
    alphaTest: 0.55,
  })
  f.b(letters, 0, 33.423, 13.267, 12.846, 1.395, 0.084)
  roofEdge(f, 0, 36.998, 6.435, 21.791, 13.515)
  for (const s of sides) {
    f.b(brick, s * 15.275, 26.421, 3.168, 8.913, 7.218, 6.764)
    ribbon(f, 15.269 * s, 27.892, 6.576, 8.25, 5, 1.255)
    roofEdge(f, s * 15.275, 30.091, 3.168, 9.119, 6.792)
  }
}
export function veteranWalls() {
  shell(site, 0, -6.756, 75.37, 13.531, 21)
  shell(site, 0, -26.318, 11.379, 29.51, 24)
  shell(site, 0, 6.542, 21.805, 13.308, 10)
  shell(site, 0, 3.124, 39.202, 6.419, 3.65)
  shell(site, 51.079, -22.935, 28.412, 41.828, 8.5)
  shell(church, 0, 0, 16.16, 10.096, 7.384)
}
export function veterans(batch, node) {
  const f = frame(batch, 0, 0, 0, -node.position.y)
  const brick = bond(0xd8a27e),
    dark = bond(0xb07959)
  f.b(brick, 0, 32.677, -6.639, 75.464, 20.89, 13.294)
  f.b(brick, 0, 46.005, -6.626, 52.732, 5.971, 13.238)
  roofEdge(f, 0, 49.013, -6.63, 52.95, 13.666)
  f.b(dark, 1.18, 38.527, -26.242, 11.407, 22.838, 29.483)
  roofEdge(f, 1.18, 49.909, -26.242, 11.534, 29.502)
  f.b(brick, 0, 39.293, -2.733, 11.18, 26.782, 15.85)
  roofEdge(f, 0, 52.682, -2.733, 11.207, 15.779)
  f.b(dark, -3.76, 52.315, -8.28, 1.174, 3.784, 1.283)
  for (const s of sides) {
    const x = 37.218 * s
    roofEdge(f, 31.964 * s, 43.155, -6.631, 11.198, 13.246)
    f.b(brick, x, 35.268, -10.434, 2.72, 19.425, 5.633)
    roofEdge(f, x, 44.981, -10.434, 2.836, 5.766)
    for (let i = 0; i < 2; i++) {
      const d = i === 0 ? 37.46 : 26.25,
        n = frame(f, d * s, -3.497, half * s)
      for (let h = i === 0 ? 0 : 4; h < (i === 0 ? 4 : 6); h++)
        ribbon(n, 0, 31.785 + h * 3.132, 0.093, 6.606, 3, 1.421)
    }
    // Rows of square hospital windows wrapping the ends of the two slabs.
    for (let i = 0; i < 6; i++) {
      const width = (i < 4 ? 37.081 : 25.92) - (i === 0 ? 11 : 5.624)
      const inner = i === 0 ? 11 : 5.624
      ribbon(
        f,
        s * (inner + width * 0.5),
        31.785 + 3.132 * i,
        0.061,
        width,
        Math.round(width / (i ? 1.752 : 3.582)),
        i ? 1.426 : 1.815,
      )
      if (!safe && i > 0)
        ribbon(
          frame(f, 0, -13.32, Math.PI),
          s * (inner + width * 0.5),
          31.765 + 3.135 * i,
          0.013,
          width - 0.171,
          Math.round(width / 2.742),
          1.461,
          false,
        )
    }
    for (let j = 0; j < 7; j++) {
      const u = s * (21.051 + j * 2.468)
      f.b(white, u, 28.115, 0.083, 0.526, 1.698, 0.232)
      f.b(blue, u, 28.117, 0.201, 0.342, 1.561, 0.032)
    }
    const rear = frame(f, 1.18 + s * 5.738, -27.173, half * s)
    for (let i = 0; i < 5; i++) ribbon(rear, 0, 35.492 + i * 3.087, 0, 26.167, mobile ? 7 : 12, 1.59)
    f.b(brick, s * 10.935, 32.168, -6.68, 0.674, 9.43, 13.829)
  }
  panorama(f)
  entrance(f, brick)
  glazedWing(f)
  grounds(f)
}

function grounds(f) {
  const y = (u, v) => relief(...point(site, u, v))
  const terrace = bond(0xb78965)
  f.b(terrace, 1.551, 24.407, 31.129, 18.88, 5.396, 1.613)
  f.b(cream, 1.551, 27.184, 31.136, 19.34, 0.164, 1.816)
  for (const s of sides) {
    f.b(terrace, 1.56 + s * 9.091, 24.32, 27.682, 0.766, 5.482, 7.28)
    f.b(cream, 1.576 + s * 9.091, 27.174, 27.625, 0.888, 0.192, 7.389)
  }
  // Delineate the lawn using the actual changes in grade, including the
  // footway turning away from the south end of the drop-off.
  for (const [u, v, U, V] of [
    [-32, 23, -8, 24],
    [13, 16, 43, 16],
    [43, 16, 50, 18],
    [50, 18, 116, 71],
    [53, 9, 152, 38],
    [70, -13, 114, -13],
  ]) {
    const n = Math.ceil(Math.hypot(U - u, V - v) / 2.72)
    for (let j = 0; j < n; j++) {
      const a = u + ((U - u) * j) / n,
        b = v + ((V - v) * j) / n,
        c = a + (U - u) / n,
        d = b + (V - v) / n
      const h = y(a, b),
        H = y(c, d)
      f.put(pole, silver, a, h + 0.53, b, 0.061, 1.33, 0.061)
      for (const r of safe ? [1.03] : [0.354, 0.708, 1.056]) beam(f, silver, a, h + r, b, c, H + r, d, 0.033)
    }
  }
  for (let j = 0; j < (safe ? 15 : 59); j++) {
    const x = -13 + (29 * j) / (safe ? 15 : 59),
      z = 33.05 + 1.42 * Math.sin(1.73 * j)
    const d = 1.76 + 0.637 * Math.cos(j)
    f.put(
      orb,
      [0x41521e, 0x536b31, 0x6d8935, 0x405329][j % 4],
      x,
      y(x, z) + d * 0.427,
      z,
      d * 1.32,
      d,
      d,
      0.63 * j,
      0.15,
    )
  }
  const sign = frame(f, 38.722, 95.128, 0.193, y(38.722, 95.128))
  for (const s of sides) sign.put(pole, 0x848381, 1.286 * s, 1.154, 0, 0.081, 2.552, 0.085)
  sign.b(white, 0, 1.866, 0, 3.236, 1.228, 0.16)
  sign.b(board('ST DUNSTAN’S', '#f6f7ef', '#253f62'), 0, 2.131, 0.086, 3.116, 0.389, 0.062)
  sign.b(board('OVINGDEAN', '#f6f7ef', '#334f72', 'bold 74px Georgia'), 0, 1.627, 0.087, 2.099, 0.284, 0.042)
}

export function chapel(batch, node) {
  const f = frame(batch, 0, 0, 0, -node.position.y),
    brick = bond(0xc89a6f)
  f.b(brick, 0, 20.51, 0, 16.139, 6.52, 10.234)
  f.b(0x806847, 0, 23.949, 0, 16.914, 0.444, 10.961)
  f.b(pine, 0, 24.247, 0, 17.01, 0.254, 10.983)
  for (const s of sides) {
    const end = frame(f, s * 8.093, 0, half * s)
    for (const x of [-3.83, -1.86, 0.104, 2.084, 4.046]) ribbon(end, x, 21.561, 0, 0.602, 1, 2.883, false)
    if (s === 1)
      for (let i = 0; i < 8; i++) {
        const w = 16.754 - (8.185 * i) / 8
        f.b(i % 2 ? 0x737c6c : 0x6f7361, 0, 24.467 + i * 0.197, 0, w, 0.217, 10.547 - (9.319 * i) / 8)
      }
    const side = frame(f, 0, s * 5.147, s > 0 ? 0 : Math.PI)
    for (let j = 0; j < 6; j++) ribbon(side, j * 1.946 - 6.569, 21.308, 0.021, 0.546, 1, 2.89, false)
    side.b(0x52412b, 5.666, 21.433, 0.063, 2.447, 2.972, 0.187)
    side.b(roof, 5.666, 22.953, 1.088, 3.81, 0.245, 2.354)
    for (const u of [-1, 1]) side.put(pole, iron, 5.666 + 1.49 * u, 20.995, 1.896, 0.138, 4.039, 0.138)
  }
  f.b(brick, 5.441, 25.398, -1.684, 0.985, 4.799, 0.871)
  f.b(cream, 5.441, 27.786, -1.684, 1.26, 0.229, 1.056)
  f.b(0x453a33, 5.441, 27.076, -1.198, 0.615, 0.882, 0.143)
}
