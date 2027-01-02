import * as T from 'three'
import { mobile, safe } from './device.js'
import { canvas, pole, orb } from './art.js'
import { bayU, terraceY, widthOfBay } from './piazzaPlan.js'
import { illuminated } from './illumination.js'

const pale = 0xeadcbd,
  ink = 0x203139,
  stone = 0xc4b79c,
  oak = 0xa27245
const glass = new T.MeshPhongMaterial({
  color: 0x99c8d0,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  shininess: 49,
})
const tapered = new T.CylinderGeometry(0.38, 0.5, 1, 8)
const tile = new T.PlaneGeometry().rotateX(-Math.PI / 2)
let floor
function kitchenTiles() {
  if (floor) return floor
  const map = canvas(512, 512, (c) => {
    c.fillStyle = '#918b82'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 8; j++) {
        c.fillStyle = (i + j) % 2 ? '#2d2b27' : '#e2daca'
        c.fillRect(i * 64 + 1, j * 64 + 1, 62, 62)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(6, 1.47)
  floor = illuminated(new T.MeshStandardMaterial({ map, roughness: 0.434 }))
  return floor
}

function tablePair(f, u) {
  const y = terraceY(u, -1.1)
  f.block(0xe6ca97, u, -1.139, y + 0.754, 0.682, 0.057, 0.659)
  f.make(pole, ink, u, -1.139, y + 0.351, 0.07, 0.754, 0.07)
  f.make(pole, ink, u, -1.139, y + 0.034, 0.411, 0.055, 0.411)
  for (const s of [-1, 1]) {
    const p = u + s * 0.531
    f.block(ink, p, -1.129, y + 0.473, 0.382, 0.056, 0.413)
    f.block(0x764b34, p + s * 0.172, -1.129, y + 0.683, 0.041, 0.425, 0.392)
    f.block(0x764b34, p, -1.129, y + 0.221, 0.228, 0.472, 0.051)
    f.make(pole, pale, u + s * 0.182, -1.102, y + 0.844, 0.123, 0.132, 0.12)
  }
}

function bar(f, u, y, hue, space) {
  const x = (a) => u + a
  for (const side of [-1, 1]) {
    const p = x(side * space)
    for (const h of [1.302, 1.871]) {
      f.block(oak, p, -3.435, y + h, 1.866, 0.045, 0.386)
      const n = safe ? 4 : 9
      for (let j = 0; j < n; j++) {
        const m = p - 0.79 + (1.577 * j) / n
        const col = [0x366849, hue, 0x68381e, 0x8f864c, 0x4c6961][j % 5]
        f.make(pole, col, m, -3.358, y + h + 0.137, 0.124, 0.252, 0.124)
        f.make(pole, col, m, -3.358, y + h + 0.306, 0.047, 0.133, 0.047)
        f.make(pole, pale, m, -3.358, y + h + 0.129, 0.129, 0.09, 0.129)
      }
    }
  }
  for (let j = -1; j < 2; j++) {
    f.make(pole, 0xbd9053, u + 0.275 * j, -2.717, y + 1.137, 0.064, 0.406, 0.064)
    f.block(ink, u + 0.275 * j, -2.682, y + 1.331, 0.129, 0.121, 0.28)
  }
}

function loaves(f, u, y) {
  for (let k = 0; k < 4; k++) {
    const p = u - 0.97 + k * 0.638
    f.block(0xd8c5a6, p, -2.618, y + 0.997, 0.597, 0.039, 0.47)
    for (let j = 0; j < (mobile ? 2 : 4); j++) {
      const a = p + (j % 2) * 0.244 - 0.113,
        d = -2.64 + Math.floor(j * 0.5) * 0.153 - 0.065
      f.make(orb, [0xe9ae52, 0xb76524, 0xdc994b][(k + j) % 3], a, d, y + 1.065, 0.231, 0.157, 0.161)
      if (!mobile) f.block(0xf6dca6, a, d, y + 1.135, 0.11, 0.018, 0.037)
    }
  }
  f.block(glass, u, -2.433, y + 1.21, 2.687, 0.509, 0.025)
  f.block(glass, u, -2.677, y + 1.464, 2.687, 0.013, 0.519)
  for (const side of [-1, 1]) f.block(ink, u + side * 1.333, -2.433, y + 1.204, 0.022, 0.521, 0.022)
  // Espresso machine with chrome knobs, two heads and a stack of cups.
  f.block(0x53585b, u + 1.944, -2.78, y + 1.211, 0.851, 0.479, 0.391)
  f.block(0xbabcd0, u + 1.944, -2.559, y + 1.35, 0.85, 0.157, 0.099)
  for (const side of [-1, 1]) {
    const a = u + 1.944 + side * 0.172
    f.make(pole, ink, a, -2.542, y + 1.224, 0.129, 0.092, 0.129)
    f.make(tapered, pale, a, -2.55, y + 1.034, 0.103, 0.122, 0.103)
    for (let j = 0; j < 3; j++) f.make(tapered, pale, a, -2.799, y + 1.51 + 0.036 * j, 0.113, 0.091, 0.113)
  }
  for (const s of [-1, 1]) {
    const a = u + s * 4.124
    f.block(0xbca277, a, -3.607, y + 1.801, 1.916, 1.148, 0.05)
    f.block(0x252928, a, -3.552, y + 1.801, 1.847, 1.082, 0.062)
    if (!mobile)
      for (let j = 0; j < 9; j++) {
        f.block(pale, a - 0.174, -3.512, y + 2.18 - j * 0.101, j % 3 ? 0.99 : 1.159, 0.026, 0.024)
        f.block(pale, a + 0.639, -3.512, y + 2.18 - j * 0.101, 0.187, 0.026, 0.024)
      }
  }
}

// Scale displays at the two visitor centres. The turbines stand on the
// exhibition table at Rampion. The smaller gallery has a pier model.
function visitors(f, u, y, rampion) {
  if (rampion) {
    f.block(0x3e94ae, u, -1.917, y - 0.03, 13.875, 0.029, 3.28, 0, 0.0187)
    for (let i = -2; i <= 2; i++) {
      const a = u + 1.541 * i,
        d = -2.708
      f.block(0x29899a, a, d, y + 0.907, 1.529, 0.061, 0.651)
      f.make(tapered, 0xf0eee9, a, d, y + 1.233, 0.053, 0.673, 0.055)
      f.make(orb, 0x514d42, a, d + 0.041, y + 1.512, 0.084, 0.083, 0.083)
      for (let j = 0; j < 3; j++) {
        const t = i * 1.174 + (j * Math.PI * 2) / 3
        f.block(
          pale,
          a + 0.242 * Math.cos(t),
          d + 0.053,
          y + 1.512 + 0.242 * Math.sin(t),
          0.475,
          0.041,
          0.029,
          t,
        )
      }
    }
    for (const s of [-1, 1]) {
      const a = u + s * 5.22
      f.block(0xe9dd97, a, -2.521, y + 1.293, 1.324, 0.478, 0.057, 0, -0.249)
      f.block(0xf6ebcd, a, -2.466, y + 1.292, 1.228, 0.355, 0.061, 0, -0.249)
      for (let j = 0; j < 2; j++)
        f.block(
          0x287ab4,
          a + s * 0.179,
          -2.424 - j * 0.019,
          y + 1.276 + j * 0.077,
          0.796,
          0.032,
          0.041,
          0,
          -0.249,
        )
    }
  } else {
    f.block(0x47677d, u, -2.843, y + 0.993, 3.46, 0.056, 0.722)
    f.block(0xb99674, u, -2.812, y + 1.185, 3.167, 0.03, 0.283)
    for (let i = -8; i <= 8; i++) f.block(ink, u + i * 0.19, -2.705, y + 1.104, 0.018, 0.16, 0.017)
    for (const s of [-1, 1]) {
      const a = u + s * 1.29
      f.block(0xcab599, a, -2.743, y + 1.281, 0.436, 0.204, 0.349)
      f.make(tapered, 0x777d80, a, -2.743, y + 1.433, 0.49, 0.135, 0.411)
      for (let j = -2; j <= 2; j++) f.block(ink, a + j * 0.069, -2.562, y + 1.283, 0.043, 0.108, 0.011)
    }
    f.block(glass, u, -2.466, y + 1.343, 3.513, 0.696, 0.021)
    f.block(glass, u, -2.836, y + 1.682, 3.513, 0.02, 0.74)
    for (let j = 0; j < 6; j++) {
      const a = u + 2.07 + (j % 3) * 0.367
      f.block(ink, a, -3.582, y + 1.451 + 0.473 * (j > 2), 0.321, 0.391, 0.039)
      f.block(0xcabab1, a, -3.546, y + 1.451 + 0.473 * (j > 2), 0.242, 0.327, 0.042)
      f.block(0x588294, a, -3.516, y + 1.482 + 0.473 * (j > 2), 0.228, 0.176, 0.031)
    }
  }
}

export function dressArch(f, t, i) {
  const u = bayU((t.first + t.last) * 0.5),
    w = (t.last - t.first + 1) * widthOfBay
  const y = terraceY(u, -2.4)
  const hue = [0x55341e, 0xf0eee5, 0x22394e, 0x4f5345, 0x263359][i]
  const h = i === 1 ? 0.869 : 0.957
  f.block(hue, u, -2.825, y + h / 2, w - 0.424, h, 0.769)
  f.block(i === 0 ? oak : pale, u, -2.844, y + h, w - 0.283, 0.076, 0.868)
  for (let j = 0; j < w - 1; j += 0.864) {
    f.block(ink, u + j - w / 2 + 0.7, -2.436, y + 0.462, 0.717, 0.598, 0.035)
    f.block(hue, u + j - w / 2 + 0.7, -2.406, y + 0.462, 0.673, 0.555, 0.042)
  }
  if (i === 1 || i === 4) return visitors(f, u, y, i === 1)
  tablePair(f, bayU(t.first))
  tablePair(f, bayU(t.last))
  if (i === 2) {
    f.make(tile, kitchenTiles(), u, -1.941, terraceY(u, -1.941) + 0.021, w - 0.36, 1, 3.184, 0, 0.0187)
    loaves(f, u, y)
  } else bar(f, u, y, hue, i === 0 ? 2.327 : 4.45)
  if (!safe) {
    for (const a of [bayU(t.first), bayU(t.last)]) {
      f.make(tapered, 0x9e7156, a, -1.619, y + 2.219, 0.285, 0.219, 0.285)
      for (let j = 0; j < (mobile ? 3 : 6); j++) {
        const t = j * 2.3999
        f.make(
          orb,
          j % 2 ? 0x467746 : 0x30573a,
          a + 0.122 * Math.cos(t),
          -1.616 + 0.097 * Math.sin(t),
          y + 2.299,
          0.148,
          0.294,
          0.143,
          t,
        )
      }
    }
  }
}
