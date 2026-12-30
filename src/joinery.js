// Detail for the nearest occupied street cells. These are fitted to the
// same bays and storey heights as the district mesh and share its datum.
import * as T from 'three'
import { pole, orb } from './art.js'
import { safe, mobile } from './device.js'
const iron = 0x252e32,
  brass = 0xb89046,
  lime = 0xf5eee1,
  umber = 0x72503b
const sandstone = 0xd8bd99,
  slate = 0x4a5055
const panels = [0x35473f, 0x362728, 0x223b4a, 0x562d26, 0x18262f, 0x513529, 0x23262a, 0x494036]
const sides = [-1, 1]
const scroll = new T.TorusGeometry(0.5, 0.043, 5, 11)
const fan = new T.CircleGeometry(0.5, 16, 0, Math.PI)
const crown = new T.TorusGeometry(0.5, 0.038, 5, 18, Math.PI)
const plinth = new T.CylinderGeometry(0.5, 0.412, 1, 9)
const glazed = new T.MeshStandardMaterial({ color: 0x394f5d, roughness: 0.21, metalness: 0.42 })
const trims = [0xe4dcca, 0xf1e9d5, 0xe9e3d6, 0xece6da, 0xeddfc4]

export function doorway(f, row, u, foot, high, stepY) {
  const { width, period, domestic, index, masonry, H } = row
  if (safe || width < 1.45 || stepY > 0.9) return
  const { box, shape } = f
  const col = panels[index % 8],
    trim = trims[index % 5]
  const h = 2.416 - foot
  // Recessed painted panels with rails, stile, working-height letterplate
  // and a fanlight under the lintel.
  box(col, u, foot + h * 0.5, 0.037, 1.018, h, 0.043)
  for (const sign of sides) {
    box(iron, u + sign * 0.522, foot + h * 0.5, 0.049, 0.033, h, 0.045)
    box(trim, u + sign * 0.57, foot + h * 0.5, 0.115, 0.088, h + 0.143, 0.207)
    if (!mobile)
      for (let i = 0; i < 3; i++) {
        const y = foot + ((i + 0.5) * h) / 3
        const x = u + sign * 0.219
        box(0x181e20, x, y, 0.066, 0.372, h / 3 - 0.105, 0.029)
        box(col, x, y, 0.093, 0.318, h / 3 - 0.164, 0.052)
        box(col, x, y + h / 6 - 0.076, 0.107, 0.378, 0.038, 0.049)
      }
  }
  box(brass, u, foot + h * 0.46, 0.135, 0.356, 0.075, 0.047)
  box(iron, u, foot + h * 0.46 + 0.012, 0.166, 0.292, 0.024, 0.024)
  shape(orb, brass, u + 0.391, foot + h * 0.553, 0.156, 0.091, 0.091, 0.106)
  box(trim, u, 2.432, 0.121, 1.24, 0.098, 0.189)
  if ((period || (domestic && index % 3 === 1)) && H > 3.55 && !mobile) {
    box(trim, u, 2.708, 0.104, 1.169, 0.524, 0.071)
    shape(fan, glazed, u, 2.465, 0.154, 1.051, 0.941, 1)
    shape(crown, trim, u, 2.465, 0.211, 1.13, 1.047, 1.62)
    for (let d = -2; d <= 2; d++) {
      const a = d * 0.582
      box(lime, u + 0.234 * Math.sin(a), 2.465 + 0.234 * Math.cos(a), 0.186, 0.025, 0.471, 0.028, 0, -a)
    }
    box(sandstone, u, 2.982, 0.245, 0.189, 0.239, 0.233)
  } else {
    box(glazed, u, 2.664, 0.091, 1.02, 0.36, 0.056)
    for (const d of sides) box(trim, u + d * 0.212, 2.664, 0.139, 0.039, 0.369, 0.058)
  }
  if ((period || high) && width > 1.82 && !mobile) {
    for (const d of sides) {
      const x = u + d * 0.733
      const top = foot + 1.018
      for (let j = 0; j < 5; j++) {
        const z = 0.19 + j * 0.211
        const bottom = foot - j * 0.099
        box(iron, x, bottom + 0.42, z, 0.035, 0.93, 0.04)
        if (!j || j === 4) {
          box(iron, x, bottom + 0.44, z, 0.061, 1.12, 0.069)
          shape(orb, iron, x, bottom + 1.047, z, 0.104, 0.128, 0.104)
        }
      }
      box(iron, x, top - 0.23, 0.621, 0.064, 0.072, 0.994, 0, 0, 0.424)
    }
  }
  if (masonry && width > 1.91 && !mobile && H > 3.64) {
    for (let i = -5; i <= 5; i++) {
      const a = i * 0.156
      box(
        i ? (i % 2 ? 0x95573d : 0x834434) : sandstone,
        u + 1.014 * Math.sin(a),
        2.258 + 1.014 * Math.cos(a),
        0.112,
        0.142,
        i ? 0.229 : 0.297,
        0.188,
        0,
        -a,
      )
    }
  }
}

function sash(f, u, y, v, w, h, col, arch, industrial) {
  const { box } = f
  const dy = arch ? 0.342 : 0
  const h1 = h * (0.884 - dy)
  box(col, u, y + h * 0.49, v + 0.042, w * 0.877, 0.046, 0.079)
  if (mobile) return
  if (industrial) {
    for (let j = -1; j <= 1; j++) box(col, u + j * w * 0.217, y + h * 0.5, v + 0.034, 0.036, h * 0.87, 0.078)
  } else {
    for (const d of sides) box(col, u + d * w * 0.146, y + h * (0.5 - dy * 0.5), v + 0.038, 0.018, h1, 0.047)
    for (const t of arch ? [0.271] : [0.278, 0.729])
      box(col, u, y + h * t, v + 0.039, w * 0.872, 0.018, 0.052)
  }
}
export function lowerSash(f, row, u) {
  const { width, domestic, period, index, masonry } = row
  if (safe || width < 1.76) return
  const w = width * 0.68,
    col = trims[index % 5]
  const arch = period || !domestic
  sash(f, u, 0.14, 0.028, w, 2.59, col, arch, false)
  if (arch && !mobile) {
    f.shape(crown, col, u, 1.786, 0.136, 0.956 * w, 1.623, 1.706)
    if (width > 2.11) {
      f.box(sandstone, u, 2.653, 0.156, 0.197, 0.286, 0.276)
      for (const s of sides) f.box(col, u + s * w * 0.47, 1.001, 0.096, 0.102, 1.643, 0.18)
    }
  }
  if (!arch && !mobile && masonry && width > 1.99) {
    const n = 9
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) - 0.5
      f.box(
        i === 4 ? sandstone : i % 2 ? 0x905441 : 0x783e2f,
        u + w * t,
        2.866 - 0.26 * t * t,
        0.117,
        w / n + 0.009,
        0.23,
        0.204,
        0,
        -0.557 * t,
      )
    }
  }
}
export function upperSash(f, row, u, y, v, w, h, k, j, regency, bay) {
  const { style, width, period, index, masonry } = row
  if (safe || width < 1.65) return
  const { box, shape } = f
  const industrial = style === 4 || style === 3
  const col = industrial ? iron : trims[index % 5]
  const arch = regency && j === 1 && index % 2 === 1
  sash(f, u, y, v, w, h, col, arch, industrial)
  if (mobile) return
  if (bay && width > w + 0.411) {
    // The angled corner panes connect projected sashes to the wall.
    for (const d of sides) {
      const x = u + d * (w * 0.5 + 0.144),
        spin = d * 0.998
      box(glazed, x, y + h * 0.5, 0.271, 0.505, h - 0.089, 0.048, spin)
      for (const H of [y, y + h * 0.5, y + h])
        box(col, x, y === H ? y - 0.01 : H, 0.282, 0.549, 0.072, 0.08, spin)
      for (const end of [-1, 1])
        box(col, x + end * d * 0.139, y + h * 0.5, 0.279 - end * 0.21, 0.095, h, 0.106, spin)
      box(lime, x, y - 0.102, 0.273, 0.629, 0.177, 0.218, spin)
    }
  }
  if (!industrial && j === 1) {
    if (arch) shape(crown, col, u, y + h * 0.641, v + 0.055, w * 0.935, h * 0.61, 1.52)
    if (arch || masonry || period) {
      box(lime, u, y + h + 0.095, v + 0.06, w + 0.326, 0.067, 0.225)
      box(0xb8a58b, u, y + h + 0.017, v + 0.109, w + 0.241, 0.041, 0.102)
      for (const d of sides) {
        box(masonry ? 0xc2a383 : lime, u + d * (w * 0.5 - 0.073), y - 0.159, v + 0.051, 0.158, 0.219, 0.223)
        if (period) box(lime, u + d * (w * 0.5 + 0.077), y + h - 0.09, v + 0.072, 0.173, 0.194, 0.188)
      }
    }
  }
  if (period && regency && j === 1) {
    for (let i = 0; i < 5; i++) {
      const x = u + width * ((i + 0.5) / 5 - 0.5)
      shape(scroll, iron, x, y + 0.427, 0.733, width * 0.182, 0.623, 0.44)
      if (!(i % 2)) shape(orb, brass, x, y + 0.851, 0.722, 0.065, 0.083, 0.065)
    }
    for (const r of [0.179, 0.72, 0.946]) box(iron, u, y + r, 0.726, width, 0.037, 0.045)
  }
}

export function roofTrim(f, row) {
  const { L, H, period, masonry, domestic, index } = row
  if (safe || L < 2.7) return
  const { box, shape } = f
  const col = period ? lime : masonry ? 0x844a35 : trims[index % 5]
  box(iron, 0, H + 0.024, 0.211, L, 0.096, 0.117)
  box(col, 0, H - 0.328, 0.184, L, 0.086, 0.192)
  if (mobile || L > 35) return
  const end = L * 0.5 - 0.093
  shape(pole, iron, end, H / 2, 0.164, 0.101, H, 0.101)
  shape(pole, iron, end - 0.092, H - 0.137, 0.2, 0.127, 0.316, 0.127, 0, -0.62)
  if (period || (domestic && index % 2)) {
    const count = Math.floor(L / 0.611)
    for (let j = 0; j < count; j++)
      box(col, L * ((j + 0.5) / count - 0.5), H - 0.229, 0.206, 0.137, 0.19, 0.197)
  }
  if (!row.chimney) return
  box(umber, L * 0.31, H + 1.77, -1.12, 1.122, 0.145, 0.75)
  for (let j = 0; j < 3; j++) {
    const x = L * 0.31 + (j - 1) * 0.32
    shape(plinth, 0x96472f, x, H + 2.118, -1.12, 0.235, 0.563, 0.239)
    shape(pole, 0xab5938, x, H + 2.352, -1.12, 0.264, 0.096, 0.264)
    shape(pole, slate, x, H + 2.409, -1.12, 0.187, 0.026, 0.187)
  }
}
