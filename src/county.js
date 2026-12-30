import * as T from 'three'
import { frame, bond } from './masonry.js'
import { mobile, safe } from './device.js'
import { sides } from './siteKit.js'
import { canvas, orb, cube, pole } from './art.js'
import { beam, board, rail, glow } from './esplanadeKit.js'
import { curtain, bays, side, panel } from './curtainWall.js'
import { padHeight } from './hospitalPlan.js'

const ice = 0xedece9,
  grey = 0xb1b0ab,
  iron = 0x313d49,
  cream = 0xece0ca,
  concrete = 0x9e9d93,
  metal = 0x76848a,
  zinc = 0xd0d6d4,
  ink = 0x253540,
  red = 0xb42b24
const half = Math.PI * 0.5
const rim = new T.MeshBasicMaterial({ color: 0x7ef7df })
let deck
function helideck(f) {
  const { put, b } = f,
    H = padHeight
  deck ??= new T.MeshStandardMaterial({
    map: canvas(1536, 1536, (g, w, h) => {
      g.fillStyle = '#898a86'
      g.fillRect(0, 0, w, h)
      for (let i = 0; i < 176; i++) {
        g.fillStyle = i % 2 ? '#676863' : '#cdcec33d'
        g.fillRect(0, 8.761 * i, w, 1)
      }
      g.translate(w / 2, h / 2)
      g.strokeStyle = '#fdfcf5'
      g.lineWidth = 9
      g.strokeRect(-746, -746, 1492, 1492)
      g.fillStyle = '#fdfdfa'
      g.fillRect(-123, -299, 246, 598)
      g.fillRect(-299, -123, 598, 246)
      g.fillStyle = '#cc3227'
      g.fillRect(-105, -135, 46, 270)
      g.fillRect(59, -135, 46, 270)
      g.fillRect(-95, -27, 190, 54)
      g.strokeStyle = '#ffdc34'
      g.lineWidth = 41
      g.beginPath()
      g.arc(0, 0, 331, 0, Math.PI * 2)
      g.stroke()
      g.textAlign = 'center'
      for (let i = 0; i < 2; i++) {
        g.fillStyle = '#242526'
        g.fillRect(-446, 599, 892, 93)
        g.fillStyle = '#fff'
        g.font = 'bold 85px Arial'
        g.fillText('RSCH BRIGHTON', 0, 675, 837)
        g.rotate(Math.PI)
      }
      for (const s of sides) {
        g.rotate(half * s)
        g.fillStyle = '#222'
        g.fillRect(-94, 542, 188, 104)
        g.fillStyle = '#fff'
        g.font = 'bold 82px Arial'
        g.fillText('5t', 0, 626)
        g.rotate(-half * s)
      }
    }),
    roughness: 0.65,
  })
  const w = 29.12
  b(iron, 0, H - 0.738, 0, w - 0.14, 1.33, w - 0.14)
  b(deck, 0, H - 0.108, 0, w, 0.216, w)
  // Trussed cantilever with a catch deck below its perimeter.
  for (let i = 0; i < 4; i++) {
    const r = frame(f, 0, 0, i * half)
    r.b(zinc, 0, H - 0.403, 14.626, 29.58, 0.255, 0.272)
    r.b(metal, 0, H - 0.734, 15.455, 31.48, 0.121, 1.564)
    r.b(iron, 0, H - 3.83, 14.926, 28.914, 0.234, 0.212)
    for (let k = 0; k < 8; k++) {
      const x = k * 3.617 - 14.472
      beam(r, concrete, x, H - 0.688, 14.836, x + 1.813, H - 3.791, 14.819, 0.2, cube)
      beam(r, zinc, x + 1.813, H - 3.791, 14.819, x + 3.621, H - 0.688, 14.81, 0.2, cube)
      r.put(orb, rim, x + 0.504, H + 0.039, 14.416, 0.183, 0.119, 0.183)
      if (!safe) r.b(zinc, x, H - 0.274, 15.476, 0.062, 0.09, 2.22)
    }
  }
  b(ice, -8.72, H - 1.821, 17.332, 7.251, 3.411, 5.614)
  b(0x373d41, -8.72, H - 0.142, 17.332, 7.359, 0.187, 5.618)
  b(ice, -11.068, H - 0.077, 20.192, 4.55, 0.486, 0.17)
  put(pole, zinc, 14.324, H + 1.139, -16.923, 0.097, 5.21, 0.097)
  for (let i = 0; i < 4; i++)
    put(
      pole,
      i % 2 ? ice : 0xf27430,
      14.324 + i * 0.49,
      H + 3.713 - i * 0.133,
      -16.923,
      0.45 - 0.067 * i,
      0.541,
      0.455 - 0.067 * i,
      0,
      -1.84,
    )
}
function thomasKemp(f) {
  const { b } = f
  b(cream, -16.03, 46.768, 5.729, 59.56, 17.159, 33.14)
  b(zinc, -16.021, 55.33, 5.729, 59.838, 0.597, 33.511)
  b(grey, -0.623, 72.11, 2.455, 26.243, 55.039, 31.27)
  b(ice, -1.038, 73.725, 0.916, 25.821, 51.53, 32.078)
  b(ice, 0.76, 73.721, 22.069, 22.673, 50.988, 6.924)
  for (const s of sides) {
    const k = side(f, 13.243 * s - 0.717, 1.205, s)
    k.b(ice, 0, 74.6, 0.261, 31.094, 49.457, 0.689)
    k.b(0xfaf9f7, -10.044 * s, 74.1, 1.334, 4.474, 54.183, 2.129)
    for (let i = 0; i < 11; i++) {
      const y = 56.87 + i * 3.953
      curtain(k, 3.492 * s, y, 0.606, 22.087, 2.461, mobile ? 7 : 12, 1, 0xb4c2c1, 2)
      if (!safe) k.b(0xf8f6ef, 3.491 * s, y - 1.339, 0.733, 22.389, 0.226, 0.45)
    }
    const q = frame(f, -0.536, s > 0 ? 25.54 : -15.162, s === 1 ? 0 : Math.PI)
    q.b(ice, 0, 74.85, 0.073, 20.199, 48.38, 0.145)
    for (let j = 0; j < 11; j++) {
      const y = 56.941 + j * 3.953
      curtain(q, 0, y, 0.151, 16.961, 2.421, mobile ? 6 : 10, 1, grey, 2)
    }
  }
  const lobby = frame(f, 0.824, 29.886)
  lobby.b(ice, 0, 68.636, 0, 22.371, 60.71, 9.856)
  for (let i = 0; i < 13; i++) curtain(lobby, 0, 46.565 + i * 3.978, 4.931, 17.66, 2.183, 8, 1, ice, 2)
  b(metal, 0.267, 99.633, 1.688, 26.358, 0.685, 31.672)
  for (const s of sides) {
    for (const x of [-10, -4, 4, 10]) b(concrete, x, 101.675, s * 11.263, 0.619, 4.879, 0.721)
    b(ice, 3 * s, 101.93, 5, 5.897, 6.91, 16.3)
  }
  helideck(f)
}
function alex(f) {
  const { b } = f
  const skin = bond(0xf2f1ed, 'render'),
    wood = 0xad8b73,
    stone = 0xd9bdaa
  b(stone, -75.46, 51.41, 5.871, 60.109, 17.86, 31.723)
  const circle = frame(f, -75.83, 6.479)
  // Rounded ends, irregular portholes and the timber soffit of the Royal Alex.
  const radius = 13.639,
    span = 16.221
  for (const s of sides) {
    const row = frame(circle, 0, s * radius, s > 0 ? 0 : Math.PI)
    if (s > 0) row.b(skin, 0, 67.16, -radius, span * 2, 19.86, 2 * radius)
    row.b(ice, 0, 64.267, 2.23, span * 2, 13.749, 4.67)
    row.b(wood, 0, 75.223, 0.191, span * 2, 4.332, 0.867)
    if (s > 0) row.b(0x42494b, 0, 77.354, -radius, span * 2 + 0.291, 0.536, 33.423)
    for (let j = 0; j < 3; j++) {
      const y = 60.221 + j * 4.251
      for (let k = 0; k < 6; k++) {
        const x = (k - 2.5) * 5.035
        row.b(iron, x, y, 4.722, 2.319, 1.691, 0.232)
        curtain(row, x, y, 4.867, 2.209, 1.596, 2, 1, grey, 1)
        if (k < 5) row.b(0x485c63, x + 2.453, y - 0.297, 4.681, 1.081, 0.721, 0.127)
      }
      row.b([0xde8352, 0x65997d, 0x72aaca][j], 0, y - 1.807, 4.589, 32.541, 0.221, 0.197)
    }
    rail(row, iron, -16.223, 4.501, 16.223, 4.501, 71.195, 1.135, 2.66)
    bays(row, 0, 73.47, 0.643, 29.8, 1.527, 7, ice, 0)
    curtain(row, 0, 54.271, 2.797, 30, 6.986, 12, 2, metal, 0)
    const cap = frame(circle, s * span, 0, s * half)
    const count = mobile ? 12 : 22
    const step = Math.PI / count
    const length = 2 * Math.tan(step * 0.5)
    cap.put(pole, wood, 0, 66.076, 0, 26.771, 21.354, 26.771)
    cap.put(pole, metal, 0, 77.341, 0, 33.061, 0.506, 33.061)
    cap.put(pole, stone, 0, 76.911, 0, 32.974, 0.523, 32.974)
    for (let i = 0; i < count; i++) {
      const a = -half + step * (i + 0.5)
      const c = frame(cap, 0, 0, a)
      c.b(
        i < count * 0.21 || i >= count * 0.79 ? stone : skin,
        0,
        64.293,
        15.971,
        length * 16.76,
        13.78,
        1.079,
      )
      c.b(wood, 0, 73.926, 13.394, length * 13.895, 6.366, 1.136)
      if (i % 2 === 0 || mobile)
        for (let n = 0; n < 3; n++) c.b(0x355567, 0, 60.307 + n * 4.272, 16.547, length * 11.21, 1.551, 0.146)
      if (!safe) c.b(zinc, 0, 71.211, 16.212, length * 16.901, 0.18, 0.686)
    }
  }
  b(0x9ba6a6, -76.402, 77.718, 6.212, 18.735, 0.438, 9.351)
  const entrance = side(f, -105.72, 4.611, -1)
  curtain(entrance, 0, 50.447, 0.121, 12.687, 8.341, 8, 2, iron, 1)
  panel(
    entrance,
    board('Royal Alexandra Children’s Hospital', '#0672ad', '#ffffff', 'bold 75px Arial', 1328),
    0,
    54.629,
    0.251,
    15.413,
    1.532,
  )
}

// The covered lane continues toward a service shutter beneath the wards.
// Reuse the canopy materials so the lights, pipes, handrails and chevrons
// stay in the same draw batches as the rest of the department.
function serviceEntrance(f) {
  const end = side(f, 23.13, 26.83)
  end.b(concrete, 0, 42.686, -2.123, 8.027, 11.7, 4.24)
  end.b(ink, 0, 42.303, 0.076, 6.327, 4.394, 0.167)
  end.b(zinc, 0, 42.299, 0.19, 5.8, 4.126, 0.12)
  for (let i = 0; i < 25; i++) end.b(metal, 0, 40.385 + i * 0.16, 0.276, 5.761, 0.032, 0.073)
  end.b(iron, 0, 44.765, 0.42, 7.115, 0.576, 0.905)
  end.b(glow, 0, 44.448, 0.782, 2.325, 0.046, 0.095)
  panel(
    end,
    board('Service access only', '#273954', '#fff', 'bold 85px Arial', 901),
    0,
    44.758,
    0.88,
    4.327,
    0.534,
  )
  for (const s of sides) {
    end.b(iron, s * 3.024, 42.26, 0.229, 0.21, 4.504, 0.513)
    end.put(pole, ink, s * 2.992, 40.975, 0.936, 0.242, 1.857, 0.242)
    for (let j = 0; j < 3; j++)
      end.put(pole, 0xfbc035, s * 2.992, 40.95 + 0.341 * j, 0.936, 0.258, 0.157, 0.258)
    end.b(0xfefefb, s * 3.21, 42.246, 0.519, 0.51, 0.812, 0.047)
    end.b(red, s * 3.21, 42.455, 0.552, 0.409, 0.302, 0.024)
    end.b(zinc, s * 2.173, 42.614, 0.323, 0.624, 0.325, 0.076)
    end.b(ink, s * 2.173, 42.614, 0.371, 0.518, 0.227, 0.046)
  }
  // Sliding doors, access readers, manifestation strips and wall protectors.
  const label = board('Emergency', '#af2028', '#ffffff', 'bold 96px Arial', 658)
  for (const x of [42, 54]) {
    const a = frame(f, x, 23.12)
    a.b(ice, 0, 43.18, 0.118, 3.307, 0.482, 0.197)
    panel(a, label, 0, 43.179, 0.223, 2.911, 0.438)
    for (const s of sides) {
      a.b(zinc, s * 1.513, 41.734, 0.058, 0.14, 2.624, 0.152)
      a.b(ice, s * 0.054, 41.736, 0.134, 0.092, 2.452, 0.05)
      a.b(ice, s * 0.751, 40.814, 0.122, 1.373, 0.445, 0.079)
      a.b(0x285995, s * 0.751, 41.662, 0.107, 1.368, 0.184, 0.056)
      a.put(pole, ink, s * 0.638, 42.046, 0.173, 0.191, 0.036, 0.191, 0, 0, 1.571)
      a.b(0xf5f5e9, s * 0.637, 42.046, 0.205, 0.121, 0.038, 0.021)
      a.b(0xf5f5e9, s * 0.637, 42.046, 0.205, 0.04, 0.13, 0.024)
    }
    a.b(ink, 1.843, 41.839, 0.181, 0.337, 0.504, 0.137)
    a.b(glow, 1.843, 41.919, 0.259, 0.176, 0.108, 0.035)
    a.b(red, 1.843, 41.753, 0.253, 0.102, 0.089, 0.027)
  }
  const south = frame(f, 41.325, 30.652, Math.PI)
  const blue = 0x446474
  for (const x of [-14, -4, 7, 15]) {
    south.put(pole, iron, x, 44.244, 0.122, 0.126, 8.503, 0.126)
    for (let j = 0; j < 5; j++) south.put(pole, zinc, x, 41.085 + j * 1.59, 0.121, 0.181, 0.091, 0.181)
    if (!safe) {
      south.b(ink, x + 2, 43.043, 0.081, 1.597, 1.371, 0.17)
      for (let j = 0; j < 11; j++) south.b(zinc, x + 2, 42.462 + j * 0.112, 0.214, 1.524, 0.051, 0.123)
    }
  }
  for (const x of [-9.367, 3.514]) {
    south.b(ink, x, 41.745, 0.096, 2.194, 2.787, 0.141)
    south.b(blue, x, 41.732, 0.209, 2.043, 2.702, 0.146)
    south.b(iron, x, 41.674, 0.303, 0.048, 2.598, 0.047)
    for (const s of sides) {
      south.b(ice, x + s * 0.465, 41.588, 0.321, 0.881, 0.071, 0.115)
      south.b(ink, x + s * 0.588, 42.344, 0.296, 0.236, 0.807, 0.053)
    }
    south.b(iron, x, 43.372, 0.473, 2.558, 0.134, 1.079)
    south.b(glow, x, 43.277, 0.718, 1.65, 0.03, 0.117)
  }
  for (let i = 0; i < 4; i++) {
    const u = 39.378 + i * 5.863
    f.b(iron, u, 44.325, 30.354, 0.076, 0.155, 0.445)
    f.b(zinc, u, 42.435, 30.458, 0.329, 0.291, 0.174)
    f.b(glow, u, 42.407, 30.358, 0.239, 0.155, 0.035)
  }
  beam(f, red, 38.47, 44.124, 30.03, 63.714, 44.124, 30.03, 0.083)
}

function emergency(f) {
  serviceEntrance(f)
  const { b } = f
  const brick = bond(0xc7a47a)
  b(brick, 48.52, 44.955, 0.845, 68.789, 14.417, 44.248)
  b(cream, 43.45, 55.915, -4.826, 56.283, 15.063, 31.673)
  b(brick, 49.332, 56.19, 17.226, 55.338, 14.309, 11.467)
  b(zinc, 47.64, 63.756, 1.122, 64.813, 0.671, 42.736)
  b(grey, 47.75, 64.087, 5.528, 37.491, 0.378, 24.706)
  b(ice, 24.521, 57.591, -6.812, 18.761, 22.282, 17.871)
  b(0x4e5656, 24.469, 68.877, -6.8, 18.977, 0.423, 18.274)
  b(0x60676b, 58.381, 64.783, 6.6, 17.631, 1.595, 16.879)
  for (let n = 0; n < 6; n++) b(zinc, 58.542, 64.673, -0.82 + n * 2.861, 17.733, 0.393, 0.559)
  // Brick south frontage with a clear lane beneath the emergency canopy.
  for (let i = 0; i < 4; i++) {
    const y = 48.239 + i * 4.146
    bays(f, 49.32, y, 23.021, 53.774, 2.108, 16, concrete, 0)
    b(grey, 49.285, y - 1.738, 23.126, 54.817, 0.293, 0.664)
  }
  const bay = frame(f, 51, 22.97)
  bay.b(0x5e6b6d, 0, 44.801, 3.914, 25.347, 0.506, 8.227)
  bay.b(ice, 0, 44.512, 3.941, 25.611, 0.166, 8.268)
  bay.b(red, 0, 45.175, 8.042, 25.673, 0.789, 0.124)
  panel(
    bay,
    board('Emergency Department    ·    Ambulances only', '#9e2121', '#ffffff', 'bold 91px Arial', 1900),
    0,
    45.196,
    8.117,
    16.506,
    0.949,
  )
  const approach = side(bay, 12.894, 4.026)
  approach.b(red, 0, 45.098, 0, 8.197, 0.879, 0.139)
  panel(
    approach,
    board('←   Ambulances', '#a32522', '#ffffff', 'bold 91px Arial', 901),
    0,
    45.134,
    0.103,
    6.811,
    0.873,
  )
  for (const x of [-9, -3, 3, 9]) {
    curtain(bay, x, 42.115, 0, 5.767, 4.388, 4, 1, iron, 2)
    bay.b(glow, x, 44.392, 4.074, 1.965, 0.033, 0.201)
    bay.b(zinc, x, 41.196, 0.121, 0.079, 2.663, 0.185)
    bay.b(0xf5e9b2, x, 41.703, 0.121, 5.712, 0.093, 0.055)
  }
  for (const x of [-12.514, 12.514]) {
    bay.put(pole, concrete, x, 41.225, 7.84, 0.344, 6.748, 0.344)
    for (let i = 0; i < 5; i++)
      bay.put(pole, i % 2 ? ink : 0xffbe00, x, 40.399 + i * 0.304, 7.84, 0.411, 0.306, 0.411)
  }
  // The walk-in level faces north-east, one storey above the ambulance road.
  const arrival = frame(f, 85.33, 4.65, 2.273)
  arrival.b(cream, 0, 46.658, -4.026, 14.651, 10.934, 8.176)
  curtain(arrival, 0.373, 48.511, 0.137, 11.881, 5.789, 8, 2, ink, 2)
  panel(
    arrival,
    board('Emergency   A&E', '#b02722', '#fff', 'bold 88px Arial', 728),
    0,
    50.456,
    0.829,
    10.573,
    1.538,
  )
  arrival.b(red, 0, 51.869, 1.402, 13.452, 0.533, 3.223)
  const east = side(f, 77.381, -9.173)
  for (let j = 0; j < 6; j++) arrival.b(0xefeee6, -6.388 + j * 2.776, 48.437, 0.316, 0.108, 5.653, 0.133)
  for (let i = 0; i < 3; i++) bays(east, 1.575, 54.643 + i * 3.64, -6.268, 22.035, 1.964, 7, zinc, 2, true)
}
function northernWard(f) {
  const { b } = f
  for (const [x, z, w, d, h] of [
    [1.74, -40.81, 61.512, 28.226, 74.713],
    [-57.767, -40.681, 34.905, 31.787, 75.07],
    [-88.329, -41.199, 26.32, 31.479, 74.968],
  ]) {
    b(0xd9cfc1, x, (49.447 + h) * 0.5, z, w, h - 49.447, d)
    b(0x586066, x, h + 0.255, z, w + 0.492, 0.523, d + 0.358)
    for (const s of sides) {
      const p = frame(f, x, z + s * d * 0.5, s === 1 ? 0 : Math.PI)
      for (let i = 0; i < 5; i++)
        curtain(
          p,
          0,
          57.686 + i * 3.725,
          0,
          w - 1.417,
          1.998,
          Math.floor(w / (mobile ? 4.8 : 2.5)),
          1,
          iron,
          i === 2 ? 0 : 2,
        )
    }
    b(0x949187, x - 3, h + 1.649, z, 8.663, 2.873, 13.316)
  }
  const clear = frame(f, -10.347, -21.875)
  clear.b(0x708293, 0, 58.285, 0, 14.517, 4.181, 9.724)
  curtain(side(clear, 7.34, 0), 0, 58.185, 0, 9.543, 3.514, 6, 1, ice, 1)
}
function cancerCentre(f) {
  const { b } = f
  const c = bond(0xc08d66)
  for (const [x, z, w, d, h] of [
    [41.337, 37.451, 37.757, 13.523, 52.618],
    [45.379, 66.303, 20.458, 39.244, 43.851],
    [55.031, 53.101, 19.09, 13.461, 46.131],
  ]) {
    b(c, x, (h + 29.135) / 2, z, w, h - 29.135, d)
    b(zinc, x, h + 0.138, z, w + 0.482, 0.291, d + 0.267)
    b(metal, x, h + 0.438, z, w * 0.794, 0.411, d * 0.786)
    for (const s of sides) {
      const k = side(f, x + w * s * 0.5, z, s)
      for (let i = 0; i < (h > 47 ? 3 : 2); i++)
        bays(k, 0, h - 2.393 - i * 3.781, 0, d - 0.815, 1.741, Math.round(d / 3.07), cream, 0)
    }
  }
  const door = frame(f, 45.041, 85.951)
  curtain(door, 0, 36.11, 0, 14.893, 3.337, 8, 1, zinc, 0)
  panel(door, board('Sussex Cancer Centre', '#005b9f', '#ffffff'), 0, 38.323, 0.231, 9.319, 1.345)
}
export function county(batch, node) {
  const f = frame(batch, 0, 0, 0, -node.position.y)
  thomasKemp(f)
  alex(f)
  emergency(f)
  northernWard(f)
  cancerCentre(f)
}
