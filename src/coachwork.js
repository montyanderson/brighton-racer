import * as T from 'three'
import { box, mesh, pole, orb, label } from './art.js'
const iron = 0x242a32,
  black = 0x0f1520,
  steel = 0x797f82,
  amber = 0xff9e25,
  ivory = 0xf1ede1
const wheel = new T.TorusGeometry(0.29, 0.104, 9, 25)
const hoop = new T.TorusGeometry(0.186, 0.029, 6, 16, Math.PI)
const cross = label('AMBULANCE', '#e7ea3b', '#13605c', '900 81px Arial', 690, 116)
const emblem = label('SEA  /  RESCUE', '#ead853', '#24363e', '800 67px Arial', 764, 121)
const sides = [-1, 1]
const brown = 0x83442b,
  leather = 0xb35e3f
export function details({
  body,
  type,
  c,
  h,
  belt,
  ly,
  part,
  base,
  sideGlass,
  chrome,
  light,
  tail,
  playable,
  police,
  high,
}) {
  const b = (...p) => box(body, ...p)
  const disk = (tone, x, y, z, r, d) => (mesh(body, pole, tone, x, y, z, r, d, r).rotation.x = Math.PI / 2)
  const special = type === 'rescue',
    classic = type === 'roadster',
    bronco = type === 'trail',
    wood = type === 'woodie',
    ice = type === 'hatch'
  if (classic) {
    const rim = mesh(body, hoop, black, 0.412, 1.038, -0.393, 1, 1, 1)
    rim.rotation.x = -0.311
    mesh(body, hoop, black, 0.412, 1.038, -0.393, 1, 1, 1).rotation.set(-0.311, 0, Math.PI)
    b(iron, 0.412, 1.038, -0.393, 0.374, 0.023, 0.043)
    b(iron, 0.412, 0.966, -0.393, 0.025, 0.17, 0.039)
    part(black, 0, 0.84, 0.123, 1.769, 0.057, 1.682)
    part(iron, 0, 0.884, -0.686, 1.677, 0.132, 0.286)
    part(chrome, 0, 1.307, -0.381, 1.429, 0.059, 0.049)
    part(sideGlass, 0, 1.064, -0.674, 1.392, 0.749, 0.043).rotation.x = 0.879
    part(leather, 0, 0.85, 0.22, 0.191, 0.2, 1.13)
    part(c, 0, 0.897, 1.232, 1.796, 0.132, 0.621)
    for (const s of sides) {
      part(leather, s * 0.423, 0.963, 0.369, 0.575, 0.568, 0.167).rotation.x = 0.213
      part(leather, s * 0.423, 1.238, 0.429, 0.289, 0.198, 0.143).rotation.x = 0.146
      part(chrome, s * 0.423, 0.916, 0.772, 0.473, 0.065, 0.206)
      mesh(body, hoop, chrome, s * 0.423, 1.066, 0.719)
      for (const sign of sides) b(chrome, s * 0.423 + sign * 0.185, 0.99, 0.719, 0.053, 0.198, 0.053)
      disk(chrome, s * 0.722, 0.618, -2.311, 0.283, 0.035)
      disk(light, s * 0.722, 0.618, -2.335, 0.226, 0.038)
      disk(chrome, s * 0.748, 0.686, 2.281, 0.181, 0.059)
      disk(tail, s * 0.748, 0.686, 2.323, 0.127, 0.037)
      b(chrome, s * 0.96, 0.797, 0.19, 0.044, 0.044, 2.168)
      if (playable)
        for (let k = 0; k < 4; k++)
          b(brown, s * 0.423 + (k - 1.5) * 0.105, 1.015, 0.299, 0.024, 0.289, 0.051).rotation.x = 0.213
    }
    for (let i = -6; i <= 6; i++) b(chrome, 0.069 * i, 0.618, -2.32, 0.018, 0.229, 0.024)
    b(iron, 0, 0.653, 2.323, 1.11, 0.165, 0.044)
  }
  if (special || bronco) {
    b(iron, 0, h + 0.061, -0.11, 1.644, 0.079, 0.361)
    for (const s of sides) {
      part(special ? 0x1578e5 : amber, s * 0.66, h + 0.142, -0.111, 0.351, 0.12, 0.318)
      b(0xf8ec94, s * 0.91, 0.89, 0.926, 0.101, 0.12, 2.198)
    }
  }
  if (bronco) {
    mesh(body, wheel, black, 0, 1.084, 2.264)
    disk(iron, 0, 1.084, 2.27, 0.457, 0.231)
    disk(chrome, 0, 1.084, 2.395, 0.316, 0.037)
    for (let i = 0; i < 6; i++)
      disk(
        iron,
        0.102 * Math.cos((i * Math.PI) / 3),
        1.084 + 0.102 * Math.sin((i * Math.PI) / 3),
        2.423,
        0.056,
        0.026,
      )
    for (const s of sides) {
      b(iron, s * 0.875, 0.673, -2.316, 0.083, 0.599, 0.07)
      b(iron, s * 0.824, h - 0.113, 0.271, 0.084, 0.138, 2.856)
      b(amber, s * 0.997, 0.627, 0.155, 0.021, 0.205, 1.89)
      b(iron, s * 1.015, 0.235, 0.021, 0.18, 0.107, 2.07)
      mesh(body, newPlate, emblem, s * 1.011, 0.627, -0.015, 0.971, 0.169, 1).rotation.y = (s * Math.PI) / 2
      for (const a of [-0.4, 0.4]) disk(light, 0.48 * s + a * 0.227, 1.065, -2.223, 0.154, 0.083)
    }
    b(iron, 0, 0.896, -2.322, 1.898, 0.061, 0.078)
  }
  if (wood) {
    part(ivory, 0, h + 0.029, 0.657, 1.524, 0.101, 2.351)
    for (const s of sides) {
      b(brown, 0.993 * s, belt - 0.209, 0.028, 0.036, 0.363, 2.082)
      for (const z of [-1.04, 0.083, 1.04]) b(0xc79660, s * 1.018, belt - 0.216, z, 0.033, 0.378, 0.069)
      for (const t of [-0.402, -0.045]) b(0xe1ab6c, s * 1.016, belt + t, 0.02, 0.036, 0.049, 2.173)
      b(chrome, s * 0.692, h + 0.132, 0.693, 0.059, 0.052, 2.026)
      mesh(body, orb, s === 1 ? 0xe98839 : 0x219b93, s * 0.326, h + 0.246, 0.593, 0.567, 0.094, 3.278)
      b(ivory, s * 0.326, h + 0.289, 0.593, 0.041, 0.023, 2.96)
    }
    for (const z of [0.016, 1.38]) b(iron, 0, h + 0.181, z, 1.483, 0.067, 0.088)
  }
  if (ice) {
    part(ivory, 0, h + 0.014, 0.511, 1.61, 0.111, 2.23)
    for (const s of sides) {
      part(iron, s * 0.911, 1.265, 1.287, 0.124, 0.406, 0.181)
      disk(chrome, s * 0.628, 0.676, -2.308, 0.338, 0.038)
      disk(light, s * 0.628, 0.676, -2.342, 0.25, 0.045)
      disk(tail, s * 0.79, 0.915, 2.208, 0.251, 0.105)
      b(black, s * 0.975, 0.326, 0, 0.061, 0.103, 2.368)
      b(chrome, s * 0.979, 0.796, 0.017, 0.041, 0.027, 2.13)
    }
    b(iron, 0, 1.097, 2.14, 1.352, 0.045, 0.069)
  }
  if (special) {
    part(c, 0, h + 0.067, 0.81, 1.857, 0.133, 2.787)
    for (const s of sides) {
      for (let i = -4; i <= 4; i++)
        for (let j = 0; j < 2; j++)
          b(
            (i + j) % 2 ? 0x148467 : 0xe9f431,
            s * 1.005,
            0.543 + j * 0.232,
            0.492 + i * 0.364,
            0.041,
            0.234,
            0.368,
          )
      for (let i = 0; i < 2; i++)
        b(0x0d775a, s * 0.974, 1.559, 0.885, 0.031, i ? 0.599 : 0.177, i ? 0.174 : 0.606)
      mesh(body, newPlate, cross, s * 0.981, 1.932, 0.897, 1.582, 0.225, 1).rotation.y = (Math.PI * s) / 2
      for (let j = 0; j < 3; j++)
        b(j % 2 ? 0xe3402a : 0xe8eb3b, 0.42 * s, 0.704 + j * 0.146, 2.296, 0.843, 0.168, 0.042).rotation.z =
          s * 0.376
    }
    mesh(body, newPlate, cross, 0, 1.931, 2.253, 1.495, 0.206, 1)
  }
  if (high) {
    b(iron, 0, 0.605, -2.276, 1.182, 0.355, 0.065)
    for (let j = 0; j < 4; j++) b(steel, 0, 0.51 + j * 0.065, -2.316, 1.051, 0.025, 0.022)
    b(iron, 0, 0.269, -2.241, 1.859, 0.193, 0.146)
    b(iron, 0, 0.275, 2.194, 1.813, 0.183, 0.199)
    b(tail, 0, 1.95, 2.261, 0.56, 0.058, 0.047)
    b(iron, 0.167, 1.062, 2.263, 0.167, 0.066, 0.031)
    for (const s of sides) {
      for (const y of [0.773, 1.781]) b(steel, s * 0.787, y, 2.262, 0.097, 0.045, 0.069)
      b(light, s * 0.794, 0.313, -2.348, 0.157, 0.071, 0.039)
      b(amber, s * 0.814, 0.979, -2.289, 0.142, 0.052, 0.018)
      b(iron, s * 0.957, 1.13, -0.117, 0.016, 0.111, 0.057)
    }
  }
  if (!playable && !police) return
  // Weather seals, painted return lips, door gaps, badges, reversing
  // lights and splitter details are kept off distant traffic meshes.
  const coupe = ['muscle', 'roadster', 'retro', 'sport', 'track', 'truck'].includes(type)
  for (const s of sides) {
    b(iron, s * 0.963, 0.5, -0.966, 0.018, 0.481, 0.016).rotation.x = 0.052
    b(iron, s * 0.967, belt - 0.063, -0.964, 0.018, 0.218, 0.019)
    if (!coupe) b(iron, s * 0.963, belt * 0.568, 0.185, 0.018, belt - 0.411, 0.023)
    b(steel, s * 0.96, 0.365, 0.054, 0.021, 0.029, 1.996)
    b(iron, s * 0.995, 0.622, 1.007, 0.019, 0.423, 0.023).rotation.x = -0.164
    b(light, s * 0.365, belt - 0.163, 2.278, 0.162, 0.028, 0.037)
    b(amber, s * 0.748, ly - 0.06, -2.31, 0.146, 0.028, 0.029)
    b(black, s * 0.827, 0.174, 2.132, 0.332, 0.108, 0.213)
    b(black, s * 0.619, 0.196, -2.206, 0.528, 0.061, 0.178)
    b(iron, s * 0.797, belt + 0.061, base + 0.101, 0.045, 0.037, 0.288)
    for (const z of [-1.402, 1.414])
      b(black, s * 0.963, 0.192, z + 0.348, 0.173, 0.281, 0.025).rotation.x = -0.081
  }
  if (!high && !special && !bronco && !classic && type !== 'taxi') {
    disk(chrome, 0, belt - 0.106, 2.237, 0.126, 0.047)
    disk(iron, 0, belt - 0.106, 2.266, 0.087, 0.017)
    b(chrome, 0, belt - 0.106, 2.281, 0.053, 0.019, 0.015)
    for (const s of sides) {
      b(iron, s * 0.76, 0.33, -2.298, 0.251, 0.135, 0.043)
      b(steel, s * 0.76, 0.344, -2.334, 0.197, 0.024, 0.019)
    }
    for (let k = -4; k <= 4; k++) b(iron, k * 0.086, 0.224, 2.233, 0.019, 0.127, 0.101)
  }
}
const newPlate = new T.PlaneGeometry()

export function busDetails(body, paint, light, tail, glass, chrome, playable) {
  const b = (...args) => box(body, ...args)
  for (const s of sides) {
    b(iron, s * 1.088, 1.497, -4.654, 0.1, 1.331, 0.087)
    b(iron, s * 1.091, 3.34, -4.659, 0.118, 1.416, 0.073)
    b(iron, s * 1.218, 2.756, 0.014, 0.055, 0.091, 8.846)
    b(ivory, s * 1.243, 2.718, 0, 0.036, 0.042, 8.834)
    b(iron, s * 1.234, 0.604, -1.07, 0.038, 0.346, 1.872)
    b(iron, s * 1.236, 0.532, 3.71, 0.019, 0.383, 1.102)
    for (let i = 0; i < 4; i++) b(steel, s * 1.248, 0.419 + i * 0.08, 3.71, 0.026, 0.029, 1.015)
    b(amber, s * 1.239, 0.433, -1.373, 0.041, 0.071, 0.158)
    b(light, s * 0.992, 4.123, -4.556, 0.122, 0.048, 0.042)
    b(tail, s * 0.992, 4.123, 4.556, 0.12, 0.047, 0.038)
    b(iron, s * 0.474, 1.356, -4.681, 0.035, 0.828, 0.032).rotation.z = -0.414
    b(black, s * 0.624, 1.691, -4.695, 0.041, 0.763, 0.03).rotation.z = -0.25
    for (const z of [-2.568, 2.596]) {
      b(iron, s * 1.212, 0.994, z, 0.081, 0.107, 1.22)
      for (const t of sides) b(iron, s * 1.222, 0.529, z + t * 0.585, 0.063, 0.926, 0.072)
    }
    if (playable)
      for (let i = -3; i <= 3; i++) {
        b(steel, s * 1.231, 3.313, i * 1.167 - 0.052, 0.028, 1.283, 0.017)
        b(steel, s * 1.238, 1.51, i * 1.167 - 0.052, 0.026, 1.119, 0.017)
      }
  }
  b(black, 0, 0.299, -4.564, 2.304, 0.137, 0.181)
  b(iron, 0, 2.141, -4.66, 2.233, 0.061, 0.061)
  b(iron, 0, 1.423, -4.658, 0.044, 1.251, 0.067)
  b(iron, 0, 3.356, -4.663, 0.044, 1.331, 0.067)
  b(creamTrim, 0, 4.369, 2.346, 1.621, 0.177, 2.749)
  for (let i = 0; i < 11; i++) b(steel, 0, 4.472, 1.483 + i * 0.15, 1.343, 0.043, 0.064)
  b(chrome, 0, 0.83, -4.669, 1.504, 0.041, 0.064)
  b(black, 0, 0.674, 4.666, 1.154, 0.051, 0.066)
}
const creamTrim = 0xcdc7ba
