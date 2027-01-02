import * as T from 'three'
import { canvas, cube, pole, orb } from './art.js'
import { beam, ink } from './esplanadeKit.js'
import { paintMark } from './frontage.js'
import { mobile, safe } from './device.js'
import { brass, cream, sides } from './siteKit.js'

// The roof has three different profiles. There is a pitched gable over
// the gates, a vaulted ridge running across it and two flared side wings.
const nose = -3.67,
  end = 2.17,
  half = 3.24,
  base = 3.59
const paint = 0xe1d7bf
const slate = new T.MeshLambertMaterial({ color: 0x344457, side: T.DoubleSide })
let panels
function patch(nx, nz, at) {
  const vertices = [],
    uv = [],
    indices = []
  for (let i = 0; i <= nx; i++) {
    for (let j = 0; j <= nz; j++) {
      const p = vertices.length / 3
      const [x, y, z, u, v] = at(i / nx, j / nz)
      vertices.push(x, y, z)
      uv.push(u ?? i / nx, v ?? j / nz)
      if (i && j) indices.push(p - nz - 2, p - 1, p, p - nz - 2, p, p - nz - 1)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

function roof(t, v) {
  // t runs under the irons from Old Steine to the court.
  const h = Math.abs(v)
  const eave = 3.963 + 2.029 * Math.pow(Math.sin(t * Math.PI), 2.44)
  const spire = 3.47 * Math.pow(1 - h, 1.93) * Math.pow(1 - t, 2.6)
  return [nose + (end - nose) * t, eave + spire, half * v]
}
function fabric(t, v, side) {
  const [x, y, z] = roof(t, side)
  return [x + 0.89 * v, y + 0.521 * v * v, z + side * v * 2.173]
}

function makeRoof() {
  const n = mobile ? 12 : 32
  const map = canvas(768, 456, (ctx, w, h) => {
    const sea = ctx.createLinearGradient(0, 0, 0, h)
    sea.addColorStop(0, '#10909b')
    sea.addColorStop(0.64, '#0d4f8d')
    sea.addColorStop(0.817, '#0d4f8d')
    sea.addColorStop(1, '#0a3675')
    ctx.fillStyle = sea
    ctx.fillRect(0, 0, w, h)
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fafdff'
    ctx.font = '900 66px Arial'
    ctx.fillText('SEA LIFE', 384, 355, 245)
    ctx.font = '25px Arial'
    ctx.fillText('BRIGHTON', 384, 404, 192)
  })
  paintMark('Sea Life Centre', map.image.getContext('2d'), map, '#0d4f8d', 384, 332, 248, 73)
  const face = new T.MeshLambertMaterial({ map, side: T.DoubleSide, emissive: 0x15212d, emissiveMap: map })
  const sign = patch(n, 1, (i, j) => {
    const [x, y, z] = roof(0, i * 2 - 1)
    const height = j * (y - base)
    return [x, base + height, z, i, height / 3.84]
  })
  return {
    face,
    sign,
    centre: patch(n, n, (i, j) => roof(i, j * 2 - 1)),
    wings: sides.map((s) => patch(n, 4, (i, j) => fabric(i, j, s))),
  }
}

export function entranceRoof(f, poster) {
  const { put, b } = f
  const { face, sign, centre, wings } = (panels ??= makeRoof())
  put(centre, slate, 0, 0, 0, 1, 1, 1)
  put(sign, face, 0, 0, 0, 1, 1, 1)
  function piping(n, at, d, col = paint) {
    let a = at(0)
    for (let i = 1; i <= n; i++) {
      const p = at(i / n)
      beam(f, col, ...a, ...p, d, cube)
      a = p
    }
  }
  const n = mobile ? 8 : 18
  for (let j = -3; j <= 3; j++) {
    if (safe && Math.abs(j) % 2 === 1) continue
    piping(n, (t) => roof(t, j / 3), j === 0 ? 0.084 : 0.054)
  }
  b(paint, nose, base, 0, 0.186, 0.124, half * 2 + 0.152)
  b(ink, nose + 0.21, base - 0.193, 0, 0.371, 0.254, 6.484)
  for (const s of sides) {
    put(wings[s === 1 ? 1 : 0], slate, 0, 0, 0, 1, 1, 1)
    piping(mobile ? 6 : 13, (t) => roof(0, t * s), 0.219)
    piping(n, (t) => fabric(t, 1, s), 0.119)
    piping(4, (t) => fabric(0, t, s), 0.148)
    if (!safe) piping(n, (t) => fabric(t, 0.49, s), 0.051)
    for (const x of [nose + 0.387, 1.68]) {
      const z = s * 2.657
      b(0xbda788, x, 1.589, z, 0.6, 4.156, 0.816)
      b(cream, x, 0.234, z, 0.746, 0.51, 0.958)
      b(cream, x, 3.254, z, 0.744, 0.308, 0.984)
      b(paint, x, 3.472, z, 0.867, 0.191, 1.142)
      if (x < 0) {
        b(ink, x - 0.31, 1.779, z, 0.091, 2.378, 0.794)
        put(poster, posterMaterial(s), x - 0.361, 1.78, z, 0.738, 2.287, 1, -Math.PI / 2)
      }
    }
    b(ink, -0.812, 3.614, 2.647 * s, 5.296, 0.295, 0.36)
    b(ink, -0.812, 3.71, 4.675 * s, 5.296, 0.201, 0.24)
    put(pole, paint, -0.18, 6.33, 3.853 * s, 0.092, 5.597, 0.092)
    put(orb, brass, -0.18, 9.23, 3.853 * s, 0.188, 0.188, 0.188)
  }
  b(ink, -0.78, 3.69, 0, 0.21, 0.165, 9.487)
  put(pole, cream, nose, 7.563, 0, 0.144, 0.512, 0.144)
  put(orb, brass, nose, 7.911, 0, 0.272, 0.257, 0.272)
}

const posters = new Map()
function posterMaterial(s) {
  if (posters.has(s)) return posters.get(s)
  const map = canvas(192, 536, (g, w, h) => {
    const gradient = g.createLinearGradient(0, 0, 0, h)
    gradient.addColorStop(0, '#112854')
    gradient.addColorStop(0.68, '#0056a5')
    gradient.addColorStop(0.86, '#14a9cb')
    gradient.addColorStop(1, '#00255e')
    g.fillStyle = gradient
    g.fillRect(0, 0, w, h)
    for (let i = 1; i < 34; i++) {
      const r = 3 + 5 * Math.sin(i * 6.83) ** 2
      g.beginPath()
      g.arc(w * 0.46 + 64 * Math.sin(3 + i * 1.13), 195 + 10 * i, r, 0, Math.PI * 2)
      g.strokeStyle = '#dbffff64'
      g.lineWidth = 1.5
      g.stroke()
    }
    g.textAlign = 'center'
    g.font = 'bold 32px Arial'
    g.fillStyle = '#ffffff'
    g.fillText(s < 0 ? 'TICKETS' : 'PRE-PAID', 96, 88, 169)
    g.font = 'bold 54px Arial'
    g.fillText(s < 0 ? '›' : '‹', 96, 147)
    g.font = 'bold 16px Arial'
    g.fillText('BRIGHTON', 96, 500)
  })
  paintMark('Sea Life Centre', map.image.getContext('2d'), map, '#106099', 96, 452, 167, 46)
  const material = new T.MeshLambertMaterial({ map })
  posters.set(s, material)
  return material
}
