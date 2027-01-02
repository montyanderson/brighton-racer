// Brighton Palace Pier's Winter Garden. Two barrel vaults meet a domed
// rotunda. The ends of the longitudinal sheets are cut against the same
// ellipse as the ring girder to leave the inside open to the crown.
import * as T from 'three'
import { canvas, tau } from './art.js'
import { mobile, safe } from './device.js'
import { lantern, illuminated } from './illumination.js'
import { pierPoint } from './pierPlan.js'
import {
  pierKit,
  porcelain,
  ivory,
  navy,
  glass,
  teal,
  green,
  night,
  gold,
  light,
  disc,
  ring,
  lettering,
  fence,
} from './pierKit.js'
import { deckLevel, head, centre as cx, tail, drum, outline } from './palacePlan.js'
import { palaceFront } from './palaceFront.js'

const lead = 0x738087,
  stone = 0xe8ddc9,
  cream = 0xfff9ea,
  oxide = 0x508478,
  spruce = 0x306054
const radius = 10.917
const edge = 8.452
const spring = 6.51
const span = (u) => 7.686 - 2.989 * (u / edge) ** 2
const join = (u, side) => drum + side * Math.sqrt(radius ** 2 - u * u)
const rise = (t) => spring + 3.74 * (1 - t * t)
function sheet(kit, outer, inner, N, M, vertex, offset = 0.101) {
  const pos = [],
    index = []
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      pos.push(...vertex(i / N, j / M))
      if (i * j === 0) continue
      const a = i - 1 + (j - 1) * (N + 1),
        b = a + N + 1
      index.push(a, a + 1, b, b, b + 1, a + 1)
    }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  const colour = (c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide })
  if (inner === null) {
    const panels = geo.toNonIndexed()
    panels.computeVertexNormals()
    kit.form(panels, colour(outer), cx, 0, drum)
    geo.dispose()
    return
  }
  kit.form(geo, colour(outer), cx, 0, drum)
  kit.form(geo, colour(inner), cx, -offset, drum)
}
function deckCarpet(kit) {
  const shape = new T.Shape(outline.map(([u, v]) => new T.Vector2(u, -(v - drum))))
  const g = new T.ShapeGeometry(shape).rotateX(-Math.PI * 0.5)
  const map = canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#32404d'
    g.fillRect(0, 0, w, h)
    for (let i = -2; i <= 9; i++)
      for (let j = -1; j <= 9; j++) {
        g.save()
        g.translate(i * 64 + (j % 2) * 32, j * 64)
        g.rotate(0.785398)
        g.lineWidth = 2.3
        g.strokeStyle = '#b59862'
        g.strokeRect(-15, -15, 30, 30)
        g.fillStyle = '#102337'
        g.fillRect(-16, -16, 32, 32)
        g.fillStyle = '#aa9379'
        g.fillRect(-5, -5, 10, 10)
        g.fillRect(27, 27, 6, 6)
        g.fillStyle = '#246a70'
        for (let k = 0; k < 4; k++) {
          g.rotate(tau / 4)
          g.beginPath()
          g.arc(0, -16, 6, 0, tau)
          g.fill()
        }
        g.restore()
      }
    g.fillStyle = '#dce4f321'
    for (let j = 0; j < 36000; j++) g.fillRect((j * 127.93) % 512, (j * j * 17.4) % 512, 3, 1)
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(0.422, 0.422)
  const mat = illuminated(new T.MeshLambertMaterial({ map }))
  kit.form(g, mat, 0, 0.024, drum, 1, 1, 1, 0, 0, 0, false)
}
function pillar(k, u, v, h) {
  k.post(oxide, u, h / 2, v, 0.199, h)
  for (const [y, w, H, tone] of [
    [0.259, 0.355, 0.522, spruce],
    [0.576, 0.304, 0.097, gold],
    [h - 0.208, 0.3, 0.159, gold],
    [h - 0.049, 0.355, 0.129, spruce],
  ])
    k.post(tone, u, y, v, w, H)
}
function downlight(k, x, v, h, d = 0.291) {
  k.post(night, x, h + 0.139, v, 0.092, 0.187)
  k.globe(light, x, h, v, d)
  k.post(gold, x, h + d * 0.439, v, d * 0.663, 0.053)
}
function arch(kit, v) {
  const n = mobile ? 14 : 22
  const point = (i, H = 0) => {
    const x = ((i * 2) / n - 1) * edge
    return [cx + x, span(x) - 0.201 + H, v]
  }
  for (let j = 0; j < n; j++) {
    kit.beam(spruce, point(j), point(j + 1), 0.101, 0.19)
    kit.beam(oxide, point(j, -0.533), point(j + 1, -0.533), 0.104, 0.123)
    kit.beam(oxide, point(j, j % 2 ? -0.529 : 0), point(j + 1, j % 2 ? 0 : -0.529), 0.071, 0.08)
    if (!mobile) kit.beam(teal, point(j), point(j, -0.533), 0.056, 0.054)
    if (!safe) {
      const [x, y, z] = point(j + 0.5, -0.536)
      kit.globe(light, x, y, z - 0.065, 0.049)
    }
  }
  for (const t of [-1, 1]) {
    pillar(kit, cx + t * 7.951, v, 4.571)
    kit.beam(spruce, [cx + t * 7.932, 3.642, v], [cx + t * 6.1, 5.516, v], 0.121, 0.125)
    kit.b(oxide, cx + t * 7.966, 4.172, v, 0.386, 0.345, 0.356)
    downlight(kit, cx + t * 4.062, v, 5.994, 0.212)
  }
  downlight(kit, cx, v, 6.763, 0.216)
  lantern(...pierPoint(cx, v), deckLevel, 6.762, 1)
}
function vault(kit, fine, side) {
  const z = side < 0 ? head : 134.6
  const n = mobile ? 18 : 30
  sheet(kit, lead, stone, n, 1, (t, q) => {
    const u = (2 * t - 1) * edge
    return [u, span(u), z + (join(u, side) - z) * q - drum]
  })
  // Crescent-shaped walls between the drum and the roof.
  sheet(kit, 0x97a9b0, null, n, 1, (t, q) => {
    const u = (2 * t - 1) * edge
    return [u, span(u) + (spring - span(u)) * q, join(u, side) - drum]
  })
  for (let j = 0; j < n; j++) {
    const u = ((2 * j) / n - 1) * edge,
      U = ((2 * (j + 1)) / n - 1) * edge
    kit.beam(0xa5a9a5, [cx + u, span(u), z], [cx + U, span(U), z], 0.227, 0.228)
    const h = side < 0 ? 5.634 : 4.66
    if (span(u) > h)
      kit.b(porcelain, cx + (u + U) * 0.5, (span(u) + h) / 2, z, U - u + 0.005, span(u) - h, 0.191)
    if (j % 2 === 0) {
      const point = (y, v) => [cx + u, span(u) + y, v]
      kit.beam(0x879397, point(0.038, z), point(0.038, join(u, side)), 0.083)
      fine.beam(oxide, point(-0.168, z), point(-0.168, join(u, side)), 0.062)
    }
  }
  const bays = 5
  for (let j = 0; j <= bays; j++) arch(fine, z - side * (1.001 + j * 3.557))
  for (const s of [-1, 1]) {
    const to = join(edge, side)
    for (const h of [3.893, 4.559])
      fine.b(oxide, cx + s * 7.958, h, (z + to) / 2, 0.127, 0.155, Math.abs(to - z))
    for (let k = 0; k < 26; k++) {
      fine.b(
        spruce,
        cx + s * 7.958,
        4.226,
        z - (side * (k + 0.5) * Math.abs(to - z)) / 26,
        1.13,
        0.073,
        0.083,
        Math.PI / 2,
        k % 2 ? 0.631 : -0.631,
      )
    }
  }
}

function rotunda(kit, fine) {
  const n = mobile ? 20 : 32
  function at(t, l, dy = 0) {
    return [cx + radius * t * Math.cos(l), rise(t) + dy, drum + radius * t * Math.sin(l)]
  }
  const angularSteps = mobile ? 40 : 80
  sheet(kit, 0x698393, 0x506889, angularSteps, 12, (u, v) => {
    const [x, y, z] = at(v, tau * u)
    return [x - cx, y, z - drum]
  })
  const struts = mobile ? 8 : 12
  for (let j = 0; j < n; j++) {
    const angle = (j * tau) / n
    for (let k = 0; k < struts; k++) {
      const pt = (n, h) => at(n / struts, angle, h)
      kit.beam(0x9eb3b6, pt(k, 0.05), pt(k + 1, 0.05), 0.077)
      fine.beam(spruce, pt(k, -0.654), pt(k + 1, -0.654), 0.136, 0.137)
      if (!safe) {
        fine.beam(oxide, pt(k, -0.172), pt(k + 1, -0.172), 0.111, 0.103)
        fine.beam(teal, pt(k, k % 2 ? -0.64 : -0.164), pt(k + 1, k % 2 ? -0.164 : -0.64), 0.072)
        const [x, y, z] = pt(k + 0.5, -0.716)
        fine.globe(light, x, y, z, 0.064)
      }
    }
    for (const t of [0.261, 0.525, 0.739, 0.982]) {
      fine.beam(spruce, at(t, angle, -0.242), at(t, angle + tau / n, -0.242), 0.118, 0.128)
    }
    const limit = Math.abs(Math.cos(angle + tau / (n * 2)))
    if (limit > 0.775) {
      const point = (deg, h) => at(1, deg, h - spring)
      const [x, , z] = point(angle, 0)
      for (const h of [4.473, 5.682, 6.536])
        kit.beam(h > 6 ? 0x879693 : porcelain, point(angle, h), point(angle + tau / n, h), 0.234, 0.371)
      kit.beam(0x90a1a4, point(angle, 5.427), point(angle + tau / n, 5.427), 2.243, 0.101)
      pillar(fine, cx + (x - cx) * 0.92, drum + (z - drum) * 0.92, 5.989)
    }
  }
  for (const [d, y, h, c] of [
    [2.74, 9.473, 0.191, cream],
    [2.251, 9.339, 0.179, green],
    [1.89, 9.191, 0.164, gold],
    [1.51, 9.059, 0.117, cream],
    [0.341, 8.081, 2.02, teal],
    [1.661, 10.33, 0.262, lead],
    [1.247, 10.53, 0.169, gold],
  ]) {
    kit.post(c, cx, y, drum, d, h)
  }
  // The circular chandelier is high enough to pass underneath.
  kit.globe(light, cx, 7.029, drum, 0.574)
  for (let j = 0; j < 12; j++) {
    const l = (tau * j) / 12,
      L = l + tau / 12
    const point = (a, y) => [cx + 2.417 * Math.cos(a), y, drum + 2.417 * Math.sin(a)]
    const [x, y, z] = point(l, 7.391)
    fine.beam(gold, point(l, y), point(L, y), 0.095)
    if (j % 3 === 0) fine.beam(gold, [cx, 8.88, drum], point(l, y), 0.045)
    downlight(fine, x, z, 7.124)
  }
  // Paired columns and a fretted screen each side of the rotunda.
  for (const side of [-1, 1]) {
    const v = drum + side * 8.102
    for (const h of [4.696, 5.636]) fine.b(cream, cx, h, v, 13.611, 0.151, 0.272)
    for (let k = -10; k <= 10; k++) {
      fine.b(k % 2 ? spruce : oxide, cx + k * 0.638, 5.152, v, 1.077, 0.095, 0.104, 0, k % 2 ? 0.939 : -0.939)
    }
    for (const t of [-1, 1]) {
      const x = cx + 6.56 * t
      pillar(fine, x, v, 6.508)
      fine.beam(spruce, [x, 4.164, v], [x - 1.171 * t, 4.759, v], 0.14, 0.196)
      downlight(fine, x - t * 0.251, v, 4.305, 0.414)
    }
  }
  lantern(...pierPoint(cx, drum), deckLevel, 6.86, 3)
}

function joinery() {
  const map = canvas(384, 384, (g, w, h) => {
    g.fillStyle = '#ede8dc'
    g.fillRect(0, 0, w, h)
    for (let j = 0; j < 16; j++) {
      g.fillStyle = '#c5bfb7'
      g.fillRect(0, j * 24, w, 2)
      g.fillStyle = '#fffaf2'
      g.fillRect(0, j * 24 + 2, w, 2)
      g.fillStyle = '#836f4913'
      for (let k = 0; k < 56; k++)
        g.fillRect((k * 113 + 57 * j) % 384, j * 24 + 4 + ((11 * k + j * j) % 20), 55 + ((k * 37) % 97), 1)
    }
  })
  return illuminated(new T.MeshLambertMaterial({ map }))
}
function flank(kit, fine) {
  const planks = joinery()
  for (let i = 0; i < 31; i++) {
    if (i >= 13 && i <= 16) continue
    const [u, v] = outline[i],
      [x, z] = outline[i + 1]
    const d = Math.hypot(x - u, z - v)
    const theta = Math.atan2(z - v, x - u)
    const U = (u + x) / 2,
      V = (v + z) / 2
    const round = Math.abs(V - drum) < 7.53
    const high = V > 134.61 && V < 148.85
    const rear = V > 148.85
    const eaves = rear ? 3.376 : round ? 5.803 : high ? 5.408 : 4.738
    const sign = kit.front(U, V, theta),
      f = fine.front(U, V, theta)
    fence([u, v], [x, z], eaves + 0.67)
    sign.b(high ? cream : stone, 0, eaves * 0.5, -0.075, d + 0.138, eaves, 0.232)
    sign.b(navy, 0, 0.119, 0.026, d + 0.122, 0.233, 0.19)
    sign.b(porcelain, 0, eaves - 0.131, 0.082, d + 0.233, 0.269, 0.291)
    sign.b(lead, 0, eaves + 0.048, 0.108, d + 0.286, 0.101, 0.446)
    const n = Math.max(1, Math.round(d / 3.222)),
      w = d / n
    for (let j = 0; j < n; j++) {
      const p = (j - (n - 1) * 0.5) * w
      const y = eaves - 0.911
      const h = round ? y - 1.823 : high ? 2.977 : rear ? 1.491 : 2.381
      sign.b(planks, p, eaves * 0.5, 0.043, w, eaves - 0.24, 0.042)
      sign.b(ivory, p - w * 0.5, eaves * 0.497, 0.12, 0.129, eaves - 0.042, 0.341)
      if (w < 0.75) continue
      if (!rear) {
        f.m(disc, glass, p, y, 0.106, 0.799, 0.799, 1)
        f.m(ring, 0xf7f4e5, p, y, 0.136, 0.853, 0.853, 1.591)
        f.m(disc, 0xacc7c9, p, y, -0.219, 0.689, 0.689, 1, Math.PI)
        f.m(ring, cream, p, y, -0.246, 0.803, 0.803, 1.682, Math.PI)
        f.b(0x6c8690, p - 0.141, y + 0.13, 0.126, 0.093, 0.283, 0.027, 0, -0.59)
        f.b(0xabc7c6, p + 0.104, y + 0.202, 0.121, 0.088, 0.102, 0.034)
      }
      f.b(cream, p, h, 0.127, w + 0.023, 0.129, 0.216)
      f.b(porcelain, p, h * 0.554, 0.094, w - 0.399, h - 0.655, 0.041)
      f.b(0xd4cdc2, p, h - 0.169, 0.127, w - 0.325, 0.077, 0.112)
      f.b(ivory, p, eaves - 0.391, 0.169, w, 0.071, 0.116)
      f.bulb(p - w * 0.5, eaves + 0.283, 0.078, 0.251, porcelain)
      if (!rear) {
        f.b(0x958f87, p, 2.518, 0.394, w + 0.095, 0.104, 0.873, 0, 0, 0.224)
        f.b(cream, p, 2.431, 0.792, w + 0.061, 0.169, 0.089)
        f.b(cream, p - w * 0.47, 1.219, 0.731, 0.091, 2.441, 0.095)
        f.b(night, p - w * 0.47, 0.144, 0.731, 0.11, 0.288, 0.111)
        f.b(0x8c7972, p - w * 0.47, 2.206, 0.731, 0.103, 0.086, 0.104)
        f.bulb(p, 2.281, 0.678, 0.18)
      }
      if (!mobile) {
        for (let l = -4; l <= 4; l++) {
          f.bulb(p + (l * w) / 9, eaves - 0.138, 0.259, 0.065)
        }
      }
    }
  }
}
function annex(kit, fine) {
  const end1 = 134.571,
    end2 = 148.822
  // Lead hipped roof and the taper towards the end doors.
  sheet(kit, lead, stone, 2, 4, (t, s) => [
    (t - 0.5) * 15.9 - 0.128,
    5.449 + 1.185 * Math.min(1, 4 * s, 4 - 4 * s, 1 - Math.abs(2 * t - 1)),
    end1 - drum + s * (end2 - end1),
  ])
  sheet(kit, 0x919799, cream, 1, 1, (t, s) => [
    (t - 0.5) * (15.688 - 5.593 * s) - 0.237 - 0.112 * s,
    3.464,
    end2 - 0.05 - drum + s * (tail - end2 + 0.436),
  ])
  kit.b(porcelain, cx - 0.11, 4.497, end2, 15.504, 2.124, 0.224)
  kit.b(lead, cx - 0.324, 3.458, tail + 0.173, 10.16, 0.158, 0.398)
  kit.b(porcelain, cx - 0.351, 3.074, tail, 9.771, 0.716, 0.296)
  kit.b(navy, cx - 0.351, 3.044, tail + 0.11, 9.663, 0.632, 0.137)
  for (const t of [-1, 1]) {
    const post = cx - 0.323 + t * 4.669
    kit.b(cream, post, 1.544, tail, 0.292, 3.089, 0.43)
    // The flanking walls stop at the corners. Give the projecting jambs a
    // return so the chase camera clears the posts as well as the car.
    fence([post - t * 0.149, tail + 0.215], [post + t * 0.261, tail + 0.215], 3.47)
  }
  const end = kit.front(cx - 0.35, tail, 0)
  end.sign(
    lettering('THE   PALACE   OF   FUN', '#18314a', '#fff1ba', 1088, 101, 'bold 91px Georgia'),
    0,
    3.041,
    0.197,
    6.928,
    0.528,
  )
  for (let j = -18; j <= 18; j++) end.bulb(j * 0.25, 2.733, 0.191, 0.061)
  for (let j = 0; j <= 4; j++) {
    const v = 135.071 + 3.256 * j
    fine.b(oxide, cx, 5.296, v, 15.3, 0.111, 0.191)
    for (const s of [-1, 1]) {
      fine.beam(green, [cx, 6.466, v], [cx + s * 7.51, 5.254, v], 0.115)
      for (let l = 1; l < 6; l++) {
        const x = cx + 1.173 * l * s
        fine.b(spruce, x, 5.886 - 0.091 * l, v, 0.061, 1.198 - 0.186 * l, 0.133)
      }
      downlight(fine, cx + s * 3.184, v, 5.004)
    }
  }
  for (const v of [150.816, 154.044, 157.104]) {
    fine.b(light, cx, 3.288, v, 2.359, 0.052, 0.133, 0, 0, 0, false)
    fine.b(lead, cx, 3.327, v, 2.473, 0.048, 0.17)
    lantern(...pierPoint(cx, v), deckLevel, 3.2, 2)
  }
}
export function winterGarden(scene) {
  const kit = pierKit(scene, 399),
    fine = pierKit(scene, mobile ? 48 : 96)
  deckCarpet(kit)
  for (const side of [-1, 1]) vault(kit, fine, side)
  palaceFront(kit, fine)
  rotunda(kit, fine)
  flank(kit, fine)
  annex(kit, fine)
  kit.finish()
  fine.finish()
}
