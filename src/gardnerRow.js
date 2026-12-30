import { shopStyle } from './signPlan.js'
import * as T from 'three'
import { scenery, cube, pole, orb, tile, blob, label } from './art.js'
import { relief } from './grade.js'
import { mobile, safe } from './device.js'
import { surface } from './architecture.js'
import { row, point, angle, planters, bicycle } from './gardnerPlan.js'
import { graphics, dice, leafSprigs } from './gardnerArt.js'
import { shopGlass } from './gardnerGlass.js'

const bone = 0xf6edd9,
  ink = 0x25262b,
  brass = 0xbe9251,
  wood = 0x98613b,
  scarlet = 0xc81c2c
const range = [0xec9933, 0x993f41, 0xe1ccb1, 0x598769, 0x714441, 0xeaad5c, 0xcbd3c3, 0x59717e]
const choose = (i) => range[Math.abs(i) % range.length]
const sides = [-1, 1]
const facades = {
  2: [0xe3dac7, 1],
  3: [0xb88068, 1],
  4: [0xc4c7bb, 1],
  5: [0xffefc7, 1],
  6: [0xc5d4d5, 2],
  7: [0xf7e4cd, 2],
  8: [0xc7bdae, 1],
  9: [0xe9e6d7, 2],
  10: [0xe9aa25, 2],
  50: [0xe4dac0, 2],
  51: [0xd7c8b4, 2],
  52: [0xb88465, 2],
  53: [0xffffef, 2],
  55: [0xc4c4bb, 1],
  56: [0xe2dccb, 2],
}

export function frameAt(put, x, z, a, base = relief(x, z)) {
  const c = Math.cos(a),
    s = Math.sin(a)
  const pt = (u, v) => [x + u * c - v * s, z + u * s + v * c]
  const shape = (geo, col, u, y, v, w, h, d, spin = 0, roll = 0, tilt = 0, cast = true) => {
    const [X, Z] = pt(u, v)
    put(geo, col, X, base + y, Z, w, h, d, -a + spin, roll, tilt, cast)
  }
  const box = (...args) => shape(cube, ...args)
  return { shape, box, pt, base }
}

// The detailed stretch is baked into two reusable sets of instance buffers.
// Small products and street props disappear before the structural shells do.
export function buildRow(parent, panels, shops, styles, fascia, logo) {
  const block = new T.Group(),
    props = new T.Group()
  block.name = 'Gardner Street · shop shells'
  props.name = 'Gardner Street · close detail'
  parent.add(block)
  block.add(props)
  const shell = scenery(block),
    detail = scenery(props)
  const surf = panels(block),
    fine = panels(props)
  const art = graphics(),
    glass = shopGlass(),
    random = dice(193)
  const lamp = new T.MeshBasicMaterial({ color: 0xffd593 })
  const sprig = new T.PlaneGeometry(),
    foliage = safe ? null : leafSprigs()
  const loaf = new T.IcosahedronGeometry(0.5, 1)
  const rib = new T.CylinderGeometry(0.5, 0.39, 1, 12)
  const mug = new T.CylinderGeometry(0.5, 0.39, 1, 8)
  const leaves = new T.IcosahedronGeometry(0.5, 0)
  const awningCloth = new T.MeshLambertMaterial({ color: 0xf1e7cf, side: T.DoubleSide })
  const redPanel = new T.MeshBasicMaterial({ color: 0x991000 })
  const blackboard = label('GARDNER STREET', '#f9f2df', '#272623', 'bold 68px Arial', 696, 152)

  function contact(x, z, a, w, d) {
    detail.put(tile, blob, x, relief(x, z) + 0.138, z, w, 1, d, -a, 0, 0, false)
  }
  function spray(frame, u, y, v, r, h, flowers = false) {
    const count = safe ? 8 : mobile ? 18 : 34
    for (let k = 0; k < count; k++) {
      const a = k * 2.4,
        t = Math.sqrt((k + 0.5) / count)
      const X = u + Math.cos(a) * r * t,
        Z = v + Math.sin(a) * r * t
      const Y = y + h * (1 - t * t) * random() - 0.17 * h * t
      if (safe || k % 5 === 0)
        frame.shape(
          leaves,
          [0x293c23, 0x455c27, 0x677d34, 0x859d46, 0x3c5d2c][k % 5],
          X,
          Y,
          Z,
          r * 0.48,
          r * 0.62,
          r * 0.51,
          a,
          a * 0.34,
        )
      if (!safe)
        frame.shape(
          sprig,
          foliage,
          X,
          Y + 0.035,
          Z,
          r * 0.98,
          r * 0.91,
          1,
          a,
          a * 0.34,
          Math.sin(a * 4) * 1.43,
        )
      if (flowers && k % 2 === 0)
        frame.shape(
          loaf,
          [0xf34f6c, 0xffb39c, 0xffeca9, 0xd03166][(k / 2) % 4],
          u + (X - u) * 1.13,
          Y + 0.081,
          v + (Z - v) * 1.13,
          0.119,
          0.114,
          0.119,
        )
    }
  }
  function planter(frame, u, v, r, tree) {
    const [x, z] = frame.pt(u, v),
      y = relief(x, z) - frame.base + 0.13
    contact(x, z, 0, r * 4.6, r * 3.8)
    frame.shape(rib, 0x9e5439, u, y + 0.31, v, 2 * r, 0.62, 2 * r)
    frame.shape(pole, 0xc17953, u, y + 0.56, v, 2.12 * r, 0.11, 2.12 * r)
    frame.shape(pole, 0x32231f, u, y + 0.62, v, 1.94 * r, 0.015, 1.94 * r)
    spray(frame, u, y + 0.74, v, r, 0.35, !tree)
    if (!tree) return
    frame.shape(pole, 0x765839, u, y + 1.53, v, 0.09, 2.1, 0.09)
    for (const k of sides)
      frame.shape(pole, 0x6b4a30, u + k * 0.15, y + 2.01, v, 0.052, 0.97, 0.056, 0, -k * 0.37)
    for (let i = 0; i < (mobile ? 3 : 6); i++) {
      const a = i * 2.41
      spray(frame, u + 0.45 * Math.sin(a), y + 2.49 + i * 0.15, v + 0.41 * Math.cos(a), 0.64, 0.9)
    }
  }

  for (const shop of row) {
    const [x, z, a, w, name, kind, , num] = shop
    const n = +num,
      pearl = n === 5,
      toys = n === 6 || n === 9
    const profile = shopStyle(shop)
    const [paint] = styles[name],
      trim = pearl ? 0xfbf4e6 : (profile?.paint ?? paint)
    const [plaster, floors] = facades[n]
    const f = frameAt(shell.put, x, z, a),
      { box, shape, pt, base } = f
    const small = frameAt(detail.put, x, z, a),
      b = small.box,
      add = small.shape
    surf.datum = fine.datum = base
    const half = w * 0.5,
      dir =
        profile?.door === 'r' ? 1 : profile?.door === 'l' ? -1 : [2, 3, 6, 9, 50, 53, 56].includes(n) ? -1 : 1
    const door = dir * (half - 0.762),
      mid = -dir * 0.604,
      span = w - 1.605
    const pic = (sheet, mat, u, y, v, width, h, uv = []) =>
      sheet.quad(mat, ...pt(u - width / 2, v), ...pt(u + width / 2, v), y - h / 2, h, ...uv)
    const image = (idx, u, y, v, width, h, sheet = fine) => {
      const c = idx % 3,
        r = Math.floor(idx / 3)
      pic(sheet, art, u, y, v, width, h, [
        (c + 0.008) / 3,
        1 - (r + 0.99) / 4,
        (c + 0.992) / 3,
        1 - (r + 0.01) / 4,
      ])
    }
    const pane = (u, y, v, width, h) => pic(surf, glass.material, u, y, v, width, h)
    const index = shops.indexOf(shop),
      col = index % 4,
      r = Math.floor(index / 4)
    const sign = (u, y, v, width, h) =>
      pic(surf, fascia, u, y, v, width, h, [
        (col + 0.005) / 4,
        1 - (r + 0.99) / 13,
        (col + 0.995) / 4,
        1 - (r + 0.01) / 13,
      ])
    const timber = [3, 4, 52, 56, 50].includes(n),
      bright = pearl || toys || n === 2
    const lining = timber ? 0x71462b : bright ? 0xdac9aa : 0x786856
    const back = bright ? 0x86725c : 0x392d26
    // True recess, with a tiled entry, deep reveals and continuous party walls.
    box(back, 0, 1.32, -3.52, w + 0.18, 3.46, 0.15)
    box(0x6d5a48, 0, 2.77, -1.624, w, 0.2, 3.925)
    box(bright ? 0xb59b7c : 0x5a4237, 0, 0.04, -1.607, w, 0.23, 3.905)
    box(0xb9aa92, door, 0.131, 0.178, 1.23, 0.096, 1.17)
    box(0x302d2b, door, 0.185, 0.088, 0.91, 0.01, 0.54)
    for (const side of sides) {
      box(lining, side * (half - 0.035), 1.46, -1.48, 0.16, 3.26, 4.06)
      box(trim, side * (half - 0.05), 1.44, 0.28, 0.31, 3.86, 0.47)
      box(trim, side * (half - 0.125), 1.33, 0.531, 0.118, 2.2, 0.065)
      box(ink, side * (half - 0.024), 0.156, 0.346, 0.395, 0.27, 0.51)
      for (const [Y, W, H, D] of [
        [0.389, 0.362, 0.27, 0.575],
        [2.49, 0.372, 0.22, 0.61],
        [2.592, 0.43, 0.066, 0.666],
        [3.266, 0.387, 0.197, 0.55],
      ])
        box(trim, side * (half - 0.036), Y, 0.304, W, H, D)
      box(trim, door + side * 0.55, 1.45, 0.061, 0.093, 2.53, 0.86)
      box(trim, door + side * 0.456, 1.4, -0.211, 0.051, 2.45, 0.085)
    }
    box(trim, door, 2.144, -0.211, 1, 0.079, 0.085)
    box(trim, door, 0.308, -0.217, 1, 0.239, 0.073)
    pane(door, 1.292, -0.201, 0.922, 1.766)
    box(trim, door, 1.083, -0.186, 0.896, 0.052, 0.06)
    pane(door, 2.37, -0.201, 0.92, 0.39)
    add(pole, brass, door - dir * 0.358, 1.223, -0.138, 0.035, 0.46, 0.035)
    for (const s of sides) b(brass, door - dir * 0.358, 1.223 + s * 0.194, -0.181, 0.04, 0.04, 0.106)
    image(pearl ? 4 : 5, door, pearl ? 2.348 : 1.57, -0.185, pearl ? 0.307 : 0.49, pearl ? 0.31 : 0.336)
    const [cx, cz] = pt(door, 0.664)
    contact(cx, cz, a, 1.85, 0.882)
    box(trim, mid, 0.178, 0.224, span + 0.13, 0.561, 0.545)
    box(ink, mid, 0.112, 0.434, span + 0.08, 0.131, 0.143)
    box(trim, mid, 0.494, 0.308, span + 0.144, 0.121, 0.608)
    box(lining, mid, 0.46, -0.11, span + 0.04, 0.141, 0.99)
    box(trim, 0, 2.544, 0.379, w, 0.143, 0.34)
    for (const side of sides) box(trim, mid + side * span * 0.5, 1.49, 0.424, 0.067, 2.07, 0.141)
    const pieces = span > 3 ? 3 : 2
    for (let j = 1; j < pieces; j++)
      box(trim, mid + span * (pearl ? -0.07 : j / pieces - 0.5), 1.504, 0.435, 0.052, 1.99, 0.117)
    pane(mid, 1.515, 0.411, span, 1.94)
    box(trim, mid, 2.109, 0.442, span, 0.058, 0.109)
    box(paint, 0, 2.968, 0.304, w + 0.156, 0.806, 0.412)
    box(ink, 0, 3.355, 0.346, w + 0.244, 0.16, 0.68)
    box(trim, 0, 3.409, 0.348, w + 0.29, 0.06, 0.72)
    box(trim, 0, 2.583, 0.5, w + 0.138, 0.044, 0.114)
    if (pearl) {
      box(redPanel, 0, 2.95, 0.515, w + 0.15, 0.717, 0.018)
      pic(surf, logo, 0, 2.956, 0.534, 1.586, 0.635, [0.109, 0.386, 0.891, 0.729])
      image(3, mid, 2.309, 0.417, span, 0.327, surf)
      // Circular projecting sign, gantry and suspension pins.
      const U = -half + 0.044
      box(ink, U, 3.634, 0.94, 0.046, 0.069, 1.69)
      box(ink, U, 3.791, 0.605, 0.043, 0.043, 0.796, 0, 0, 0.51)
      for (const side of sides) {
        box(ink, U, 3.456, 1.244 + side * 0.26, 0.038, 0.366, 0.036)
        surf.quad(
          logo,
          ...pt(U + side * 0.061, 1.244 + side * 0.475),
          ...pt(U + side * 0.061, 1.244 - side * 0.475),
          2.53,
          0.95,
        )
      }
      shape(pole, bone, U, 3.005, 1.244, 0.948, 0.106, 0.948, 0, Math.PI / 2)
    } else sign(0, 2.953, 0.524, w - 0.07, 0.704)

    // Pendant lamps, shadowed stock shelves and a separated service counter.
    for (const s of sides) {
      const U = mid + s * span * 0.266
      b(ink, U, 2.436, -1.38, 0.019, 0.451, 0.019)
      add(rib, brass, U, 2.21, -1.38, 0.263, 0.172, 0.264, 0, Math.PI)
      add(loaf, lamp, U, 2.108, -1.38, 0.128, 0.128, 0.128)
    }
    box(wood, 0, 0.621, -2.163, w - 0.46, 0.99, 0.62)
    box(bright ? bone : 0xb47f4f, 0, 1.155, -2.163, w - 0.36, 0.092, 0.757)
    box(lamp, 0, 2.625, -2.466, w - 0.43, 0.062, 0.121)
    for (let j = 0; j < 2; j++) {
      box(wood, mid, 1.307 + j * 0.408, -3.224, span, 0.069, 0.384)
      for (let k = 0; k < (mobile ? 6 : 11); k++) {
        const u = mid + span * (0.07 + (0.86 * k) / (mobile ? 5 : 10))
        const h = 0.183 + 0.112 * random()
        add(pole, choose(k + n + j * 4), u, 1.34 + j * 0.408 + h / 2, -3.142, 0.134, h, 0.134)
        b(bone, u, 1.452 + j * 0.408, -3.065, 0.1, 0.05, 0.02)
      }
    }
    if (pearl) {
      // Backlit menu boards and a server behind the counter.
      for (const side of sides) {
        image(1, side * 0.793, 2.218, -3.368, 1.484, 0.599)
        b(0x4c352a, side * 0.793, 2.218, -3.393, 1.53, 0.642, 0.033)
      }
      const U = 0.064,
        z = -2.769
      add(loaf, scarlet, U, 1.248, z, 0.489, 0.662, 0.293)
      add(orb, 0xae7354, U, 1.665, z, 0.264, 0.337, 0.26)
      add(orb, 0x231918, U, 1.764, z - 0.037, 0.283, 0.217, 0.273)
      add(orb, ink, U, 1.828, z, 0.319, 0.176, 0.314)
      b(ink, U, 1.793, z + 0.145, 0.255, 0.026, 0.178)
      b(bone, U - 0.119, 1.439, z + 0.128, 0.08, 0.041, 0.018)
      for (const s of sides) {
        b(ink, U + s * 0.054, 1.683, z + 0.13, 0.019, 0.026, 0.019)
        add(loaf, scarlet, U + s * 0.222, 1.34, z + 0.039, 0.153, 0.33, 0.172, 0, s * 0.214)
        add(loaf, 0xae7354, U + s * 0.211, 1.192, z + 0.212, 0.13, 0.139, 0.336)
      }
    } else image(timber ? 6 : 7, 0, 2.088, -3.368, 1.68, 0.78)
    if (pearl) {
      for (let k = 0; k < 4; k++) {
        const u = mid + span * (k - 1.5) * 0.238,
          h = 1.818 + 0.084 * Math.sin(k * 4)
        b(ink, u, 2.247, -0.32, 0.014, 0.86, 0.014)
        add(orb, [0xef671e, 0xfaca2f, 0xb71334, 0x90cb29][k], u, h, -0.32, 0.286, 0.25, 0.286)
        add(pole, lamp, u, h - 0.111, -0.32, 0.171, 0.041, 0.171)
      }
      b(wood, mid, 0.786, -0.064, span, 0.079, 0.701)
      for (let i = 0; i < 6; i++) {
        const u = mid + (i - 2.5) * 0.323
        add(
          mug,
          [0xe2a248, 0xbe9bd1, 0xa9c950, 0xdd6661, 0xfebb38, 0xc19c76][i],
          u,
          0.943,
          0.07,
          0.165,
          0.239,
          0.165,
        )
        add(pole, bone, u, 1.069, 0.07, 0.177, 0.029, 0.177)
        add(pole, scarlet, u + 0.023, 1.14, 0.07, 0.019, 0.166, 0.019, 0, -0.14)
        for (let k = -2; k <= 2; k++)
          add(leaves, ink, u + k * 0.023, 0.854 + 0.006 * (k % 2), 0.137, 0.024, 0.026, 0.025)
      }
      image(0, mid - 0.71, 1.368, 0.386, 0.45, 0.568)
      image(1, mid + 0.621, 1.37, 0.386, 0.682, 0.457)
      b(ink, 0.828, 1.32, -2.012, 0.4, 0.31, 0.113)
      b(0x555455, 0.828, 1.525, -2.012, 0.482, 0.32, 0.064, 0, 0, -0.172)
    } else if (toys || n === 4 || n === 55 || n === 10 || n === 51 || n === 8) {
      for (let j = 0; j < 3; j++) {
        const h = 0.57 + 0.48 * j,
          count = toys ? 6 : mobile ? 7 : 10
        b(wood, mid, h, -0.077, span, 0.063, 0.55)
        b(lamp, mid, h - 0.047, 0.093, span, 0.018, 0.024)
        for (let i = 0; i < count; i++) {
          const U = mid + span * ((i + 0.5) / count - 0.5),
            tone = choose(i * 3 + j * 7 + n)
          if (toys) {
            add(loaf, tone, U, h + 0.152, 0.03, 0.252, 0.277, 0.22)
            for (const s of sides) {
              add(loaf, tone, U + s * 0.092, h + 0.281, 0.034, 0.089, 0.104, 0.093)
              b(ink, U + s * 0.052, h + 0.19, 0.126, 0.026, 0.025, 0.018)
            }
            add(loaf, bone, U, h + 0.123, 0.132, 0.104, 0.084, 0.041)
          } else if (n === 4 || n === 10) {
            const H = 0.187 + 0.113 * random()
            add(pole, tone, U, h + 0.047 + H / 2, 0.038, 0.186, H, 0.184)
            add(pole, brass, U, h + 0.053 + H, 0.038, 0.192, 0.04, 0.19)
            b(bone, U, h + 0.144, 0.129, 0.123, 0.085, 0.012)
          } else {
            const H = 0.187 + 0.213 * random()
            b(tone, U, h + 0.034 + H / 2, -0.013, (span / count) * 0.81, H, 0.265)
            b(bone, U, h + 0.093, 0.126, 0.106, 0.053, 0.013)
          }
        }
      }
    } else if (n === 3) {
      box(brass, mid, 2.031, -0.065, span, 0.041, 0.04)
      for (let i = 0; i < 6; i++) {
        const U = mid + (i - 2.5) * 0.485,
          tone = choose(i + 1)
        b(tone, U, 1.37, -0.025, 0.41, 0.81, 0.128)
        for (const side of sides)
          b(tone, U + side * 0.215, 1.596, -0.025, 0.128, 0.379, 0.149, 0, side * 0.43)
        b(bone, U, 1.937, -0.025, 0.021, 0.218, 0.023)
        b(ink, U, 1.77, 0.048, 0.159, 0.077, 0.024)
        b(brass, U, 1.34, 0.044, 0.016, 0.677, 0.018)
      }
    } else {
      b(wood, mid, 0.816, -0.006, span, 0.091, 0.633)
      for (const s of sides) {
        const u = mid + s * span * 0.315
        add(pole, bone, u, 0.952, 0.049, 0.166, 0.186, 0.166)
        add(pole, 0x442b20, u, 1.044, 0.049, 0.14, 0.011, 0.14)
        b(ink, u, 0.503, -0.631, 0.068, 0.75, 0.067)
        add(pole, wood, u, 0.74, -0.631, 0.401, 0.078, 0.401)
      }
      image(n === 2 ? 6 : 7, mid, 1.294, 0.245, 0.74, 0.81)
    }

    // Individually glazed sash windows with separate reveals, curtains,
    // side cheeks and cornices. Bay profiles vary between adjoining terraces.
    const height = 3.42 + 3 * floors,
      W = w + (n === 4 ? 0.095 : 0.34)
    box(plaster, 0, (3.39 + height) / 2, 0.032, W, height - 3.36, 0.385)
    // Keep brick coursing at the same scale as the neighbouring buildings.
    const brick = n === 3 || n === 52
    const masonry = surface(brick ? 'brick' : 'render')
    surf.quad(
      masonry,
      ...pt(-W / 2, 0.23),
      ...pt(W / 2, 0.23),
      3.4,
      height - 3.4,
      0,
      0,
      W / 3.8,
      (height - 3.4) / 3.8,
      new T.Color(plaster).multiplyScalar(brick ? 1.68 : 1.27),
    )
    box(0x8e816d, 0, 3.49, 0.249, W, 0.121, 0.177)
    box(bone, 0, height, 0.235, W + 0.078, 0.221, 0.441)
    box(ink, 0, height + 0.142, 0.295, W + 0.115, 0.062, 0.526)
    box(plaster, 0, height + 0.313, 0.077, W, 0.332, 0.294)
    box(bone, 0, height + 0.482, 0.105, W + 0.042, 0.072, 0.371)
    const bay = ![2, 3, 7, 9, 52, 56].includes(n)
    const width = bay ? Math.min(1.76, w * 0.43) : 1.134
    const frame = timber ? 0xe8dfcf : 0xfffbf1
    for (let j = 0; j < floors; j++) {
      const Y = 4.945 + j * 2.94,
        H = j ? 1.702 : 1.936
      const V = bay ? 0.763 : 0.344
      for (const U of bay ? [0] : [-w * 0.235, w * 0.235]) {
        box(ink, U, Y, V - 0.102, width + 0.102, H + 0.044, 0.126)
        image(9 + ((n + j + (U > 0 ? 1 : 0)) % 3), U, Y, V - 0.034, width, H, surf)
        pane(U, Y, V, width, H)
        for (const side of sides) {
          box(frame, U + side * (width / 2 + 0.037), Y, V + 0.025, 0.1, H + 0.23, 0.155)
          box(frame, U, Y + side * (H / 2 + 0.041), V + 0.015, width + 0.218, 0.119, 0.202)
          if (bay) {
            const u = side * (width / 2 + 0.316)
            box(0x604f45, u, Y, 0.476, 0.721, H, 0.086, side * 0.747)
            const x0 = side * (width / 2 + 0.08),
              x1 = side * (width / 2 + 0.585)
            const A = pt(x0, V + 0.013),
              B = pt(x1, 0.293)
            surf.quad(glass.material, ...(side < 0 ? B : A), ...(side < 0 ? A : B), Y - H / 2, H)
            box(frame, u, Y + 0.076, 0.552, 0.696, 0.068, 0.078, side * 0.747)
            box(frame, x1, Y, 0.29, 0.079, H + 0.24, 0.123)
            for (const t of sides)
              box(frame, u, Y + t * (H / 2 + 0.105), 0.566, 0.761, 0.223, 0.202, side * 0.747)
          }
        }
        box(frame, U, Y + 0.08, V + 0.054, width, 0.073, 0.108)
        box(frame, U, Y, V + 0.035, 0.049, H, 0.091)
        b(frame, U, Y + 0.481, V + 0.057, width, 0.025, 0.027)
        for (const s of sides)
          b(frame, U + width * 0.251 * s, Y + H * 0.27, V + 0.061, 0.023, H * 0.47, 0.037)
        box(bone, U, Y - H / 2 - 0.127, V + 0.04, width + 0.354, 0.119, 0.285)
        if (bay) {
          for (const side of sides) {
            const h = 1.48 - H * 0.5
            box(plaster, U, Y + side * (H * 0.5 + h * 0.5), 0.516, width + 0.202, h, 0.64)
            for (const k of sides)
              box(
                plaster,
                k * (width / 2 + 0.27),
                Y + side * (H * 0.5 + h * 0.5),
                0.334,
                0.646,
                h,
                0.473,
                k * 0.73,
              )
          }
          box(frame, 0, Y + 1.361, 0.55, width + 0.361, 0.164, 0.767)
          box(ink, 0, Y + 1.486, 0.528, width + 0.421, 0.083, 0.88)
        } else box(frame, U, Y + H / 2 + 0.156, 0.387, width + 0.39, 0.135, 0.233)
      }
    }
    const pipe = half - 0.041
    shape(pole, 0x3f3c36, pipe, (3.48 + height) * 0.5, 0.325, 0.099, height - 3.37, 0.099)
    for (let y = 3.788; y < height; y += 1.246) add(pole, ink, pipe, y, 0.325, 0.137, 0.096, 0.137)
    if (n === 2) box(blackboard, -1.315, 3.835, 0.471, 1.89, 0.394, 0.068)

    if ([2, 4, 7, 10, 50, 52, 56].includes(n)) {
      const shade = n === 2 ? 0xe7d5b4 : n === 4 ? 0x26322e : paint
      box(shade, 0, 2.412, 1.14, w - 0.15, 0.044, 1.361, 0, 0, 0.302)
      box(shade, 0, 2.124, 1.779, w - 0.152, 0.18, 0.048)
      for (const side of sides) {
        b(ink, side * (half - 0.164), 2.015, 1.081, 0.037, 0.052, 1.518, 0, 0, -0.284)
        b(brass, side * (half - 0.164), 2.386, 1.104, 0.037, 0.042, 1.364, 0, 0, 0.302)
      }
      if ([2, 4, 52].includes(n)) {
        const count = 12
        for (let i = 0; i < count; i++) {
          const u = (w - 0.15) * ((i + 0.5) / count - 0.5),
            width = ((w - 0.15) / count) * 0.41
          box(n === 2 ? 0x693e39 : awningCloth, u, 2.418, 1.14, width, 0.049, 1.361, 0, 0, 0.302)
          box(n === 2 ? 0x693e39 : awningCloth, u, 2.124, 1.79, width, 0.181, 0.047)
        }
      }
      box(brass, 0, 2.034, 1.784, w - 0.12, 0.024, 0.061)
    }
    if ([6, 9, 52, 56].includes(n)) {
      const u = half - 0.328,
        h = 4.054
      b(ink, u, 4.72, 0.848, 0.054, 0.061, 1.264)
      b(ink, u, 4.517, 0.576, 0.035, 0.046, 0.772, 0, 0, -0.624)
      for (const side of sides)
        add(pole, ink, u + 0.128 * side, 4.435, 1.33, 0.02, 0.65, 0.02, 0, side * 0.441)
      add(rib, 0x473429, u, h, 1.33, 0.677, 0.294, 0.663)
      spray(small, u, h + 0.132, 1.33, 0.49, 0.34, true)
    }
    if (pearl || n === 53 || n === 10) {
      const u = -half + 0.275,
        v = 1.192,
        y = relief(...pt(u, v)) - base
      const [X, Z] = pt(u, v)
      contact(X, Z, a, 1.435, 1.211)
      for (const side of sides) {
        for (const t of sides)
          b(wood, u + t * 0.355, 0.72 + y, v + side * 0.127, 0.048, 1.21, 0.06, 0, 0, -side * 0.199)
        b(wood, u, 0.861 + y, v + side * 0.113, 0.751, 0.944, 0.068, 0, 0, -side * 0.199)
      }
      b(brass, u, 1.356 + y, v, 0.805, 0.052, 0.066)
      // Poster follows the rake of the front face.
      const poster = surf.batch(art, X, Z)
      const offset = poster.pos.length
      image(pearl ? 0 : 2, u, 0.873 + y, v + 0.167, 0.674, 0.875, surf)
      for (let i = offset; i < poster.pos.length; i += 3) {
        const dv = (0.873 + y + base - poster.pos[i + 1]) * 0.202
        poster.pos[i] -= dv * Math.sin(a)
        poster.pos[i + 2] += dv * Math.cos(a)
      }
    }
    if ([3, 4, 6, 7, 10, 50, 52, 53, 56].includes(n))
      planter(small, dir * (half - 0.157), 1.004, 0.281, false)
    if (!safe && [3, 4, 7, 52, 53].includes(n)) {
      const U = bay ? 0 : -w * 0.235,
        Z = bay ? 1.001 : 0.566
      b(0x424839, U, 3.859, Z, 1.084, 0.199, 0.242)
      for (let j = 0; j < 3; j++) spray(small, U + 0.362 * (j - 1), 3.972, Z, 0.175, 0.201, true)
    }
    if ([4, 7, 53, 50].includes(n)) {
      const u = dir * (half - 0.49),
        h = 3.725
      b(ink, u, h + 0.498, 0.973, 0.056, 0.056, 1.438)
      for (const side of sides) {
        b(ink, u, h + 0.282, 1.248 + side * 0.212, 0.032, 0.417, 0.031)
        surf.quad(
          fascia,
          ...pt(u + 0.055 * side, 1.234 + side * 0.524),
          ...pt(u + 0.055 * side, 1.234 - side * 0.524),
          h - 0.195,
          0.425,
          (col + 0.005) / 4,
          1 - (r + 0.99) / 13,
          (col + 0.995) / 4,
          1 - (r + 0.01) / 13,
        )
      }
      box(paint, u, h, 1.234, 0.092, 0.515, 1.128)
    }
  }

  for (const [u, v] of [
    [-3.94, -7],
    [3.89, -11],
    [4.08, -36],
  ]) {
    const [x, z] = point(u, -v)
    contact(x, z, angle, 1.92, 3.48)
    const f = frameAt(detail.put, x, z, angle)
    // Ribbed café furniture and small terracotta herb pots.
    for (const s of sides) {
      for (let i = 0; i < 4; i++)
        f.box(0x40251f, 0, 0.809 + i * 0.086, 0.91 * s + 0.246 * s, 0.535, 0.024, 0.052)
    }
    f.shape(rib, 0xb26a3b, 0, 1.092, 0, 0.157, 0.164, 0.157)
    spray(f, 0, 1.192, 0, 0.106, 0.174, false)
  }
  // The narrow granite kerb follows the gradient. Drain grilles and
  // iron covers sit flush with the gutter rather than floating on a plane.
  for (const side of sides) {
    for (let i = 0; i < 56; i++) {
      const d = 4.41 + i * 0.812,
        [x, z] = point(side * 2.706, d)
      const course = frameAt(detail.put, x, z, angle)
      const slope = (relief(...point(side * 2.706, d + 0.4)) - relief(...point(side * 2.706, d - 0.4))) / 0.8
      course.box(
        [0x959186, 0x9e998d, 0xb4ab95, 0xa6a096, 0x908779][i % 5],
        0,
        0.059,
        0,
        0.094,
        0.13,
        0.804,
        0,
        0,
        slope,
      )
      if (i % 15 === 10) {
        const u = -side * 0.277
        course.box(0x3e3937, u, 0.009, 0, 0.422, 0.015, 0.53, 0, 0, slope)
        for (let j = 0; j < 9; j++)
          course.box(0x19191b, u, 0.019 + (j - 4) * 0.053 * slope, (4 - j) * 0.053, 0.354, 0.009, 0.031)
      }
      if (!mobile)
        for (let j = 0; j < 3; j++) {
          const u = -side * (0.112 + random() ** 3 * 0.5)
          const [X, Z] = point(side * 2.706 + u, d + random() * 0.682)
          detail.put(
            leaves,
            [0xb49352, 0x74492b, 0x927439, 0xc5a474][(i + j) % 4],
            X,
            relief(X, Z) + 0.009,
            Z,
            0.051,
            0.012,
            0.096,
            random() * 6,
            0,
            0,
            false,
          )
        }
    }
  }
  // Planters and a lean-to bicycle stay outside the line of moving cars.
  for (const [u, v] of planters) {
    const [x, z] = point(u, v)
    planter(frameAt(detail.put, x, z, angle), 0, 0, 0.37, true)
  }
  if (!safe) {
    const [x, z] = point(...bicycle),
      f = frameAt(detail.put, x, z, angle - Math.PI / 2)
    contact(x, z, angle, 0.641, 2.36)
    leanBike(f)
  }
  shell.finish()
  detail.finish()
  surf.finish()
  fine.finish()
  return { block, props, glass }
}

const tire = new T.TorusGeometry(0.345, 0.026, 6, 26)
export function leanBike(f, paint = 0xc35636) {
  for (const side of sides) {
    f.shape(tire, ink, side * 0.556, 0.504, 0, 1, 1, 1)
    for (let k = 0; k < 8; k++)
      f.box(0x9b9a8c, side * 0.556, 0.504, 0, 0.668, 0.007, 0.007, 0, (k * Math.PI) / 8)
    f.shape(pole, paint, side * 0.337, 0.773, 0, 0.033, 0.711, 0.036, 0, side * 0.73)
    f.shape(pole, paint, side * 0.293, 0.514, 0, 0.033, 0.558, 0.034, 0, 1.51)
  }
  f.box(paint, 0.021, 1.0, 0, 0.696, 0.046, 0.042)
  f.box(0x222326, -0.317, 1.074, 0, 0.235, 0.072, 0.152)
  f.box(ink, 0.33, 1.228, 0, 0.039, 0.048, 0.528)
  f.box(ink, 0.382, 0.896, 0, 0.042, 0.773, 0.043, 0, 0.34)
  f.box(ink, -0.183, 0.784, 0, 0.042, 0.652, 0.042, 0, 0.381)
}
