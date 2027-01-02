import { glazing as fitScreen } from './laminate.js'
import { fitLights, sockets, dentLamps } from './optics.js'
import { residue } from './valet/service.js'
import { polish, underbody } from './carFinish.js'
import { lightBar } from './responseCars.js'
import { specials, models, fleet, collection, roadSlot } from '../worker/vehicles.mjs'
export { trafficInfo, models } from '../worker/vehicles.mjs'
import { coachbuild, factory } from './coachbuilder.js'
import { details, busDetails } from './coachwork.js'
import { bumperTrim } from './bumperTrim.js'
import { damageModel } from './dynamics.js'
import { cleanWheels } from './flatWheel.js'
import { fitCarriage } from './freight/carriage.js'
import { foldingRoof } from './foldingRoof.js'
import { hasHood } from '../worker/vehicles.mjs'
import { mobile } from './device.js'
import { rigidPanels } from './trafficTrim.js'
import { combinePanels, dentNormals } from './bodyGeometry.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvas, mesh, box, group, pole, orb, shadow, label, v, tau } from './art.js'
const steel = (color, roughness = 0.23, metalness = 0.48) =>
  new T.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  })
const black = steel(0x10131b, 0.42),
  chrome = steel(0xbcc3d2, 0.19, 0.88),
  rubber = steel(0x141319, 0.78, 0),
  glass = steel(0x182634, 0.095, 0.55)
glass.userData.coat = 'glass'
const rimChrome = chrome.clone(),
  rimGold = steel(0xd3a043, 0.252, 0.662),
  rimGunmetal = steel(0x43464c, 0.26, 0.68)
rimChrome.userData.coat = rimGold.userData.coat = rimGunmetal.userData.coat = 'alloy'
const light = new T.MeshBasicMaterial({
    color: 0xfffee1,
  }),
  red = new T.MeshBasicMaterial({
    color: 0xff1836,
  })
const registry = {
  bus: 'LX24 ELD',
  roadster: 'BR 07',
  rescue: 'BR 112',
  trail: 'BR 404',
  woodie: 'BR 63',
  hatch: 'BR 12',
  gt: 'BN26 KSL',
  muscle: 'LN24 BZN',
  sport: 'BN24 SLR',
  suv: 'LK72 TXL',
  sedan: 'LC19 CRS',
  taxi: 'LT23 CAB',
  rally: 'BN24 RS',
  estate: 'LM74 TRS',
  patrol: 'BN25 PLR',
  van: 'BN23 CRG',
  camper: 'BN72 WAV',
  truck: 'BN24 RGE',
  track: 'BN26 FLX',
  retro: 'BN18 VNE',
  electric: 'BN25 ION',
}
const plates = new Map()
function plate(type, front = false) {
  const key = type + front
  if (!plates.has(key))
    plates.set(
      key,
      label(
        specials[type]?.plate ?? registry[type],
        !front ? '#ffc729' : '#f6f5eb',
        '#14151b',
        '900 92px Arial',
        510,
        117,
      ),
    )
  return plates.get(key)
}
const grilleMap = canvas(512, 128, (g) => {
  g.fillStyle = '#0a0a0e'
  g.fillRect(0, 0, 512, 128)
  g.strokeStyle = '#49494a'
  g.lineWidth = 1.7
  for (let j = 0; j < 10; j++)
    for (let i = -1; i <= 32; i++) {
      g.beginPath()
      for (let k = 0; k < 6; k++) {
        const a = ((k + 0.5) * tau) / 6
        g.lineTo((j % 2) * 8 + i * 16 + 9 * Math.cos(a), j * 14 + 9 * Math.sin(a))
      }
      g.closePath()
      g.stroke()
    }
})
const grille = new T.MeshStandardMaterial({
  map: grilleMap,
  bumpMap: grilleMap,
  bumpScale: 0.016,
  roughness: 0.38,
  metalness: 0.28,
})
const rubberTrim = steel(0x292932, 0.52, 0.09)
rubber.userData.tyre = rubberTrim.userData.tyre = true
const brake = steel(0xb31013, 0.31, 0.45)
const gunmetal = steel(0x43464c, 0.26, 0.68)
const ring = new T.TorusGeometry(1, 0.029, 6, 56)
const rotor = new T.CylinderGeometry(0.5, 0.5, 1, 52)
const archGeo = new T.TorusGeometry(0.389, 0.021, 9, 38, Math.PI + 1.04)
const wellGeo = new T.RingGeometry(0.332, 0.394, 52, 1, -0.52, Math.PI + 1.04)
const wellMat = steel(0x101013, 0.8, 0)
wellMat.side = T.DoubleSide
function arch(body, paint, s, z, mult = 1) {
  mesh(body, wellGeo, wellMat, s * mult, 0.355, z).rotation.y = Math.PI / 2
  const lip = mesh(body, archGeo, paint, s * mult, 0.355, z)
  lip.rotation.order = 'YXZ'
  lip.rotation.y = Math.PI / 2
  lip.rotation.z = -0.52
}
const round = new RoundedBoxGeometry(1, 1, 1, 3, 0.14)
const plane = new T.PlaneGeometry()
const shellProfile = [
  [0, 1],
  [0.58, 1],
  [0.82, 0.998],
  [0.945, 0.92],
  [1, 0.73],
  [0.99, 0.48],
  [0.955, 0.12],
  [0.9, 0],
  [0, 0],
]
const roofProfile = [
  [0, 1],
  [0.54, 0.99],
  [0.76, 0.93],
  [0.83, 0.83],
  [0.95, 0.32],
  [1, 0],
  [0, 0],
]
// Cross sections [longitudinal position, half width, bottom, top, fender rise].
function loft(parent, paint, rows, profile = shellProfile) {
  // Non-uniform end stations preserve the nose and tail break lines.
  const dense = []
  for (let i = 0; i < rows.length - 1; i++) {
    const a = rows[Math.max(0, i - 1)],
      b = rows[i],
      c = rows[i + 1],
      d = rows[Math.min(i + 2, rows.length - 1)]
    const span = c[0] - b[0]
    for (let k = 0; k < 5; k++) {
      const u = k / 5
      dense.push(
        Array.from(
          {
            length: 5,
          },
          (_, j) => {
            const slope1 = (((c[j] || 0) - (a[j] || 0)) * span) / (c[0] - a[0])
            const slope2 = (((d[j] || 0) - (b[j] || 0)) * span) / (d[0] - b[0])
            const value =
              (b[j] || 0) * (1 - u) ** 2 * (1 + 2 * u) +
              (c[j] || 0) * u * u * (3 - 2 * u) +
              u * (1 - u) * ((1 - u) * slope1 - u * slope2)
            // A steep rear screen must not overshoot the roof skin.
            return profile === roofProfile && j === 3 ? Math.min(value, Math.max(b[j], c[j])) : value
          },
        ),
      )
    }
  }
  dense.push(rows.at(-1))
  rows = dense
  const verts = [],
    ind = [],
    n = profile.length * 2 - 2
  for (let i = 0; i < rows.length; i++) {
    const [z, w, lo, hi, lift = 0] = rows[i]
    for (let j = 0; j < n; j++) {
      let [x, y] = profile[j < profile.length ? j : n - j]
      verts.push((j < profile.length ? 1 : -1) * w * x, lo + (hi - lo) * y + lift * x * x * y, z)
      if (i) {
        let a = i * n + j,
          b = i * n + ((j + 1) % n)
        ind.push(a - n, a, b, b, b - n, a - n)
      }
    }
  }
  const end = (rows.length - 1) * n
  for (let j = 1; j < n - 1; j++) ind.push(0, j, j + 1, end, end + j + 1, end + j)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  geo.setIndex(ind)
  geo.computeVertexNormals()
  return mesh(parent, geo, paint, 0, 0, 0)
}
function rod(g, c, a, b, r) {
  const d = b.clone().sub(a),
    p = a.clone().lerp(b, 0.5)
  const m = mesh(g, pole, c, ...p.toArray(), r, d.length(), r)
  m.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize())
  return m
}
// A wheel turns as one rigid unit. Share the original triangles by material,
// design and side. Leave the brake on the steering hub and retain the
// separate alloy material so garage changes still affect just this car.
const rims = new Map()
function wheel(p, s, z, type = 'gt') {
  const hub = group(p, s * 0.923, 0.354, z),
    rim = group(hub)
  const commercial = type === 'truck'
  const count = commercial
    ? 10
    : type === 'mesh'
      ? 14
      : type === 'turbine'
        ? 9
        : type === 'gt'
          ? 5
          : type === 'muscle'
            ? 6
            : type === 'taxi'
              ? 16
              : 8
  const alloy =
    type === 'gravel'
      ? rimGold
      : ['gt', 'rally', 'muscle', 'mesh', 'truck'].includes(type)
        ? rimChrome
        : rimGunmetal
  if (!commercial) mesh(hub, round, brake, 0.164 * s, 0, 0.174, 0.026, 0.198, 0.081)
  const key = [s, count, alloy.id].join()
  if (!rims.has(key)) rims.set(key, buildRim(s, type, count, alloy, commercial))
  for (const [material, geometry] of rims.get(key)) mesh(rim, geometry, material, 0, 0, 0)
  return { hub, rim }
}
function buildRim(s, type, count, alloy, commercial) {
  const rim = new T.Group()
  const disc = (c, x, r, h) => (mesh(rim, rotor, c, s * x, 0, 0, r, h, r).rotation.z = Math.PI / 2)
  const hoop = (c, x, r) => (mesh(rim, ring, c, s * x, 0, 0, r, r, r).rotation.y = Math.PI / 2)
  disc(rubber, 0, 0.712, 0.266)
  for (let x of [0.036, 0.083, 0.124]) hoop(rubberTrim, x, 0.348)
  hoop(rubberTrim, 0.134, 0.309)
  disc(black, 0.13, 0.566, 0.023)
  disc(gunmetal, 0.148, 0.424, 0.021)
  hoop(rimChrome, 0.178, 0.259)
  hoop(black, 0.155, 0.231)
  if (commercial) {
    disc(alloy, 0.177, 0.513, 0.038)
    disc(gunmetal, 0.199, 0.336, 0.024)
    disc(alloy, 0.216, 0.247, 0.042)
  }
  for (let j = 0; j < count; j++) {
    const a = (j * tau) / count
    if (commercial) {
      for (const [mat, r, d, x] of [
        [black, 0.208, 0.055, 0.198],
        [chrome, 0.143, 0.018, 0.214],
      ]) {
        mesh(rim, rotor, mat, s * x, r * Math.cos(a), r * Math.sin(a), d, 0.011, d).rotation.z = Math.PI / 2
      }
      continue
    }
    for (let side of count === 5 ? [-1, 1] : [1]) {
      const angle = a + side * 0.124
      box(
        rim,
        alloy,
        s * 0.182,
        0.143 * Math.cos(angle),
        0.143 * Math.sin(angle),
        0.022,
        0.227,
        count === 6 || type === 'turbine' ? 0.071 : type === 'mesh' ? 0.019 : 0.031,
      ).rotation.x = a + side * (type === 'turbine' ? 0.425 : 0.246)
      box(
        rim,
        chrome,
        s * 0.195,
        0.149 * Math.cos(angle),
        0.149 * Math.sin(angle),
        0.004,
        0.211,
        0.007,
      ).rotation.x = a + side * (type === 'turbine' ? 0.425 : 0.246)
    }
  }
  disc(black, 0.187, 0.121, 0.028)
  disc(chrome, 0.206, 0.06, 0.012)
  for (let k = 0; k < 5; k++)
    mesh(
      rim,
      pole,
      chrome,
      s * 0.204,
      0.047 * Math.cos((k * tau) / 5),
      0.047 * Math.sin((k * tau) / 5),
      0.015,
      0.011,
      0.015,
    ).rotation.z = Math.PI / 2
  return combinePanels(rim.children, true)
}
export function sports(scene, remote = false) {
  const root = group(scene),
    body = group(root),
    wheels = [],
    paint = new T.MeshPhysicalMaterial({
      color: 0xfa421b,
      roughness: 0.19,
      metalness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.066,
    })
  const tail = new T.MeshBasicMaterial({
    color: 0xff1233,
  })
  root.userData = {
    type: 'gt',
    spec: models.gt,
  }
  const carbon = steel(0x141923, 0.34, 0.43)
  const roof = carbon.clone()
  roof.userData.coat = 'roof'
  const blade = steel(0x969ca4, 0.22, 0.73)
  for (const side of [-1, 1]) {
    mesh(body, round, grille, 0.69 * side, 0.35, -2.27, 0.462, 0.235, 0.109).rotation.y = -side * 0.216
    for (let k = 0; k < 3; k++)
      box(body, carbon, 0.69 * side, 0.295 + k * 0.054, -2.335, 0.4, 0.021, 0.033).rotation.y = -side * 0.216
    rod(body, carbon, v(0.29 * side, 0.658, -2.01), v(0.459 * side, 0.811, -1.098), 0.019)
    rod(body, paint, v(0.42 * side, 0.674, -1.96), v(0.582 * side, 0.839, -0.99), 0.046)
    box(body, chrome, 0.957 * side, 0.252, -0.01, 0.045, 0.019, 1.84)
  }
  const shadowMesh = shadow(remote ? root : scene, 3.9, 6.85)
  const part = (c, ...a) => mesh(body, remote ? compact : round, c, ...a)
  loft(body, paint, [
    [-2.31, 0.77, 0.2, 0.48],
    [-2.23, 0.94, 0.16, 0.56],
    [-2, 0.984, 0.15, 0.66, 0.05],
    [-1.62, 1, 0.148, 0.754, 0.082],
    [-1.36, 1, 0.145, 0.77, 0.074],
    [-0.96, 0.976, 0.15, 0.795, 0.02],
    [-0.48, 0.924, 0.15, 0.784],
    [0.42, 0.96, 0.15, 0.825, 0.04],
    [1.04, 1.037, 0.16, 0.873, 0.115],
    [1.46, 1.064, 0.16, 0.878, 0.136],
    [1.98, 1.02, 0.19, 0.88, 0.073],
    [2.19, 0.96, 0.21, 0.855, 0.02],
    [2.245, 0.89, 0.24, 0.84],
  ])
  loft(
    body,
    glass,
    [
      [-1.15, 0.89, 0.769, 0.8],
      [-0.52, 0.879, 0.788, 1.175],
      [-0.31, 0.871, 0.791, 1.231],
      [0.04, 0.878, 0.79, 1.26],
      [0.48, 0.9, 0.79, 1.255],
      [0.85, 0.915, 0.808, 1.187],
      [1.69, 0.88, 0.833, 0.875],
    ],
    roofProfile,
  )
  loft(
    body,
    roof,
    [
      [-0.49, 0.703, 1.16, 1.212],
      [-0.28, 0.738, 1.202, 1.272],
      [0.1, 0.752, 1.219, 1.315],
      [0.58, 0.748, 1.194, 1.27],
      [0.73, 0.736, 1.16, 1.232],
    ],
    roofProfile,
  )
  for (let s of [-1, 1]) {
    for (let z of [-1.445, 1.448]) {
      if (remote) {
        mesh(body, carRim, rubber, 0.932 * s, 0.351, z, 0.706, 0.264, 0.706).rotation.z = Math.PI / 2
        mesh(body, carRim, black, 1.064 * s, 0.351, z, 0.55, 0.023, 0.55).rotation.z = Math.PI / 2
        for (let k = 0; k < 5; k++)
          box(body, rimChrome, 1.083 * s, 0.351, z, 0.024, 0.498, 0.029).rotation.x = (k * Math.PI) / 5
      } else wheels.push(wheel(root, s, z))
      arch(body, paint, s, z, z > 0 ? 1.054 : 1.009)
    }
    for (let k = 0; k < 4; k++)
      part(blade, 1.024 * s, 0.343 + k * 0.05, 0.831 - k * 0.008, 0.011, 0.013, 0.304).rotation.x = -0.21
    for (let k = 0; k < 3; k++)
      part(black, 0.793 * s, 0.803 + k * 0.006, -1.556 + k * 0.066, 0.19, 0.018, 0.027).rotation.z = s * 0.054
    rod(body, gunmetal, v(0.883 * s, 0.821, -0.892), v(0.923 * s, 0.862, 0.599), 0.018)
    rod(body, chrome, v(0.746 * s, 0.428, -2.26), v(0.877 * s, 0.529, -2.158), 0.017)
    rod(body, paint, v(0.695 * s, 1.196, -0.41), v(0.757 * s, 1.229, 0.61), 0.052)
    rod(body, carbon, v(0.901 * s, 0.818, -0.88), v(0.924 * s, 0.836, 0.66), 0.025)
    rod(body, blade, v(0.902 * s, 0.844, -0.85), v(0.918 * s, 0.859, 0.675), 0.011)
    rod(body, paint, v(0.86 * s, 0.793, -1.14), v(0.663 * s, 1.193, -0.44), 0.059)
    rod(body, black, v(0.89 * s, 0.825, 0.51), v(0.713 * s, 1.22, 0.43), 0.068)
    rod(body, paint, v(0.695 * s, 1.209, 0.61), v(0.84 * s, 0.86, 1.72), 0.125)
    rod(body, paint, v(0.91 * s, 0.867, 0.43), v(0.837 * s, 0.855, 1.75), 0.14)
    rod(body, black, v(0.875 * s, 0.83, -0.68), v(1.089 * s, 0.921, -0.61), 0.045)
    part(paint, 1.11 * s, 0.949, -0.622, 0.218, 0.105, 0.145)
    part(black, 1.106 * s, 0.95, -0.545, 0.19, 0.078, 0.018)
    part(black, 0.948 * s, 0.17, 0, 0.104, 0.1, 2.29)
    part(black, 0.957 * s, 0.648, 0.27, 0.024, 0.035, 0.21)
    part(carbon, 0.982 * s, 0.426, 0.826, 0.078, 0.255, 0.385).rotation.x = -0.22
    rod(body, blade, v(1.023 * s, 0.591, 0.981), v(1.023 * s, 0.507, 0.646), 0.014)
    rod(body, paint, v(1.022 * s, 0.512, 0.63), v(1.022 * s, 0.263, 0.663), 0.042)
    // Swept headlights with a pair of narrow daytime running lights.
    part(carbon, 0.717 * s, 0.605, -2.06, 0.436, 0.088, 0.363).rotation.x = -0.33
    for (const h of [0, 0.071])
      part(light, 0.704 * s, 0.631 + h * 0.32, -2.139 + h, 0.368, 0.03, 0.036).rotation.x = -0.31
    rod(body, light, v(0.891 * s, 0.637, -2.14), v(0.904 * s, 0.715, -1.888), 0.023)
    // Rear haunch, rising beltline and wraparound lamps.
    rod(body, paint, v(0.759 * s, 1.214, 0.67), v(0.931 * s, 0.945, 1.773), 0.142)
    rod(body, paint, v(0.926 * s, 0.932, 1.75), v(0.876 * s, 0.919, 2.173), 0.102)
    rod(body, carbon, v(0.88 * s, 0.774, 2.236), v(1.01 * s, 0.782, 2.001), 0.12)
    rod(body, tail, v(0.866 * s, 0.793, 2.293), v(1.022 * s, 0.805, 2.014), 0.034)
    part(carbon, 0.753 * s, 0.514, 2.198, 0.383, 0.248, 0.127)
    for (let k = 0; k < 4; k++) box(body, black, 0.762 * s, 0.431 + 0.048 * k, 2.272, 0.294, 0.022, 0.032)
    for (let k = 0; k < 5; k++)
      part(tail, s * (0.563 + 0.066 * k), 0.707, 2.298, 0.043, 0.108, 0.024).rotation.z = -0.43 * s
    part(tail, 0.667 * s, 0.654, 2.302, 0.427, 0.021, 0.017)
    part(paint, 0.76 * s, 0.913, 2.176, 0.334, 0.047, 0.229).rotation.z = 0.151 * s
    for (const x of [0.147, 0.343, 0.565, 0.819])
      box(body, carbon, s * x, 0.216, 2.2, 0.032, 0.134, 0.341).rotation.x = -0.106
    mesh(body, rotor, blade, s * 0.487, 0.315, 2.25, 0.165, 0.184, 0.165).rotation.x = Math.PI / 2
    mesh(body, rotor, black, s * 0.487, 0.315, 2.347, 0.137, 0.019, 0.137).rotation.x = Math.PI / 2
  }
  // Recessed bonnet vents with stepped blades and an inset centre badge.
  for (const s of [-1, 1]) {
    part(carbon, 0.285 * s, 0.769, -1.483, 0.263, 0.03, 0.351).rotation.x = -0.097
    for (let k = 0; k < 4; k++)
      box(body, blade, 0.285 * s, 0.774 + k * 0.006, -1.591 + k * 0.068, 0.237, 0.018, 0.019).rotation.x =
        -0.07
    rod(body, gunmetal, v(0.557 * s, 0.573, -2.223), v(0.526 * s, 0.686, -1.98), 0.009)
    rod(body, gunmetal, v(0.526 * s, 0.686, -1.98), v(0.617 * s, 0.823, -0.985), 0.009)
    rod(body, blade, v(0.489 * s, 0.468, -2.318), v(0.87 * s, 0.465, -2.247), 0.014)
    rod(body, chrome, v(0.069 * s, 0.544, -2.262), v(0, 0.492, -2.305), 0.019)
    part(carbon, s * 0.943, 0.195, -2.08, 0.061, 0.091, 0.545).rotation.y = 0.16 * s
  }
  part(carbon, 0, 0.156, -2.105, 1.94, 0.083, 0.55)
  part(black, 0, 0.314, -2.29, 0.806, 0.251, 0.073)
  mesh(body, plane, grille, 0, 0.327, -2.329, 0.772, 0.189).rotation.y = Math.PI
  mesh(body, plane, plate('gt', true), 0, 0.238, -2.342, 0.471, 0.103).rotation.y = Math.PI
  part(carbon, 0, 0.729, 2.244, 1.813, 0.203, 0.088)
  part(tail, 0, 0.789, 2.3, 1.761, 0.031, 0.019)
  part(black, 0, 0.269, 2.203, 1.862, 0.223, 0.185)
  part(carbon, 0, 0.505, 2.251, 0.611, 0.174, 0.052)
  mesh(body, plane, plate('gt'), 0, 0.51, 2.283, 0.528, 0.122)
  mesh(body, plane, grille, 0, 0.303, 2.308, 0.741, 0.137)
  const wordmark = label('K E S T R E L', '#11141c', '#edf1ec', 'bold 66px Arial', 510, 98)
  mesh(body, plane, wordmark, 0, 0.701, 2.305, 0.453, 0.084)
  part(paint, 0, 0.894, 2.146, 1.713, 0.071, 0.221)
  part(carbon, 0, 0.942, 2.182, 1.77, 0.038, 0.166).rotation.x = -0.144
  part(tail, 0, 1.214, 0.811, 0.535, 0.021, 0.036)
  for (let i = 0; i < 6; i++)
    rod(
      body,
      gunmetal,
      v(-0.716, 1.192 - i * 0.039, 0.877 + i * 0.093),
      v(0.716, 1.192 - i * 0.039, 0.877 + i * 0.093),
      0.005,
    )
  if (remote) {
    bake(body, 'kestrel', paint, tail)
    return root
  }
  const bags = [-0.395, 0.395].map((x) => mesh(body, orb, 0xfff4e0, x, 1.015, -0.348, 0.001, 0.001, 0.001))
  return finishCar(root, body, wheels, bags, paint, tail, shadowMesh, models.gt, [carbon, roof, blade])
}
function finishCar(root, body, wheels, bags, paint, tail, shadowMesh, spec, privateTrim = []) {
  // Consolidate the moving vehicle by material while keeping dentable vertices.
  const parts = body.children.filter((o) => !bags.includes(o))
  const glazing = glass.clone()
  const soil = residue(spec)
  polish(paint, false, soil)
  polish(glazing, true, soil)
  const contact = underbody(shadowMesh, wheels, spec)
  for (let o of parts) if (o.material === glass || o.material === sideGlass) o.material = glazing
  fitLights(parts, spec, light, tail, true)
  const batches = combinePanels(parts, true, undefined, true)
  const lamps = dentLamps(batches, spec, light, tail)
  for (const part of parts) body.remove(part)
  const panels = batches.map(([m, geometry]) => {
    if (!mobile && m === paint)
      geometry.setAttribute(
        'panelStrain',
        new T.Uint8BufferAttribute(geometry.attributes.position.count * 2, 2, true),
      )
    mesh(body, geometry, m, 0, 0, 0)
    return [geometry, geometry.attributes.position.array.slice(), geometry.attributes.normal.array.slice()]
  })
  const plateFit = bumperTrim(panels, spec.bus ? 4.6 : (spec.halfLength ?? 2.24))
  const screen = fitScreen(body, spec, root.userData.type)
  if (root.doors) body.add(...root.doors)
  const { wear, strike, shape } = damageModel(spec.bus, spec)
  function deform(x, z, speed) {
    strike(x, z, speed)
    lamps.set(wear.faults?.out || 0)
    screen?.update(wear.faults)
    if (!speed) cleanWheels(wheels)
    for (const [geo, base, normals] of panels) {
      const { position, normal, panelStrain } = geo.attributes
      if (!speed) {
        if (panelStrain) panelStrain.array.fill(0)
        position.array.set(base)
        normal.array.set(normals)
      } else {
        let changed = false
        for (const section of geo.userData.sections) {
          if (!shape(position.array, base, section)) continue
          dentNormals(geo, base, normals, section)
          changed = true
        }
        if (!changed) continue
      }
      position.needsUpdate = true
      if (panelStrain) panelStrain.needsUpdate = true
      normal.needsUpdate = true
    }
    if (speed >= 4.6) plateFit(z)
  }
  return {
    root,
    body,
    wheels,
    bags,
    paint,
    tail,
    shadowMesh,
    lamps: sockets(spec),
    contact,
    hood: hasHood(spec.slot) ? foldingRoof(body, root.userData.type) : null,
    deform,
    wear,
    glass: glazing,
    soil,
    screen,
    dispose() {
      root.removeFromParent()
      shadowMesh.removeFromParent()
      shadowMesh.material.dispose()
      this.nose?.dispose()
      lamps.dispose()
      screen?.dispose()
      cleanWheels(wheels)
      for (const [geometry] of panels) geometry.dispose()
      this.look?.dispose()
      for (const material of [paint, tail, glazing, ...privateTrim]) material.dispose()
    },
    spec,
  }
}
// Keep hard creases on broad quarter panels and glazed van sides.
const folded = new RoundedBoxGeometry(1, 1, 1, 1, 0.037)
const compact = new RoundedBoxGeometry(1, 1, 1, 1, 0.17)
const carRim = new T.CylinderGeometry(0.5, 0.5, 1, 18)
const paints = [0xe4e0db, 0xffae05, 0x79c5be, 0x17508a, 0x272630, 0xf2eada, 0xcc4329, 0x8f95a3].map((c) =>
  steel(c, 0.31),
)
const taxiSign = label('TAXI', '#ffcd32', '#211c12', '900 116px Arial', 380, 138)
const sideGlass = steel(0x182632, 0.11, 0.32)
sideGlass.userData.coat = 'glass'
const cabCoat = black.clone()
const fleetCache = new Map()
// An eight metre range covers both ends of the double-decker. In rigid
// traffic the half-step is 0.122 mm and the three axes use six bytes.
// Keep the fitted car in full precision for impacts and repairs.
const trafficSpan = 8
function packTraffic(geo) {
  const src = geo.attributes.position.array
  const packed = new Int16Array(src.length)
  for (let i = 0; i < src.length; i++) {
    if (!(Math.abs(src[i]) <= trafficSpan)) return
    packed[i] = Math.round(src[i] * (32767 / trafficSpan))
  }
  geo.setAttribute('position', new T.BufferAttribute(packed, 3, true))
}
function bakedPart(parent, geo, material, painted) {
  const o = mesh(parent, geo, material, 0, 0, 0)
  if (geo.attributes.position.normalized) {
    o.scale.setScalar(trafficSpan)
    o.userData.vertexScale = trafficSpan
  }
  if (painted) o.userData.coat = 'body'
}
// Civilian cars share a baked mesh per model and paint. For the driven car
// the same blueprints retain separate moving wheels, lights and dentable panels.
function bake(parent, key, paint, tail = red) {
  fitLights(parent.children, parent.parent?.userData.spec, light, tail)
  const batches = rigidPanels(parent.children, paint)
  parent.clear()
  const list = []
  for (const [material, geo] of batches) {
    packTraffic(geo)
    bakedPart(parent, geo, material, material === paint)
    list.push([geo, material, material === paint])
  }
  fleetCache.set(key, list)
}
const destination = label('25   Old Steine', '#111614', '#ffe196', '700 61px Arial', 560, 98)
const stopNumber = label('25', '#101313', '#ffe9b8', 'bold 98px Arial', 187, 126)
let express
export function shuttleSign(root, active) {
  if (root.userData.type !== 'bus') return
  if (active) express ??= label('25   Palace Pier', '#111614', '#ffe196', '700 61px Arial', 560, 98)
  root.traverse((o) => {
    if (o.isMesh && (o.material === destination || o.material === express))
      o.material = active ? express : destination
  })
}
const flank = label('BRIGHTON       /       CITY   LINE', '#b21321', '#fff4c9', 'bold 43px Arial', 920, 85)
const busPaint = steel(0xbe0d1b, 0.256, 0.33)
const coachGeo = new RoundedBoxGeometry(2.41, 4.047, 9.25, 5, 0.292)
function doubleDecker(scene, playable) {
  const root = group(scene),
    body = group(root),
    wheels = []
  const spec = models.bus
  root.userData = {
    i: -1,
    spec,
    type: 'bus',
  }
  const shadowMesh = shadow(playable ? scene : root, 4.3, 12.8)
  const c = playable ? busPaint.clone() : busPaint,
    tail = playable ? red.clone() : red
  const key = 'bus'
  if (!playable && fleetCache.has(key)) {
    for (const [geo, m, painted] of fleetCache.get(key)) bakedPart(body, geo, painted ? c : m, painted)
    return root
  }
  mesh(body, coachGeo, c, 0, 2.255, 0)
  box(body, 0xe1dad3, 0, 4.288, 0, 1.924, 0.083, 8.512)
  for (let s of [-1, 1]) {
    for (let [y, h] of [
      [1.487, 1.23],
      [3.365, 1.322],
    ]) {
      box(body, sideGlass, s * 1.208, y, 0, 0.034, h, 8.878)
      box(body, sideGlass, 0, y, s * 4.626, 2.14, h, 0.045)
      for (let k = -3; k <= 3; k++) box(body, black, s * 1.233, y, k * 1.166, 0.025, h, 0.077)
      box(body, gunmetal, s * 1.236, y + 0.293, 0, 0.026, 0.027, 8.805)
    }
    box(body, black, s * 1.206, 0.28, 0.045, 0.047, 0.118, 8.901)
    box(body, black, s * 1.221, 2.149, 0, 0.022, 0.092, 8.788)
    mesh(body, plane, flank, 1.222 * s, 2.429, 0.04, 5.53, 0.428).rotation.y = (s * Math.PI) / 2
    for (let z of [-2.568, 2.596]) {
      if (playable) {
        const w = wheel(root, s, z, 'bus')
        w.hub.scale.setScalar(1.34)
        w.hub.position.set(1.098 * s, 0.468, z)
        wheels.push(w)
      } else {
        for (let [color, x, r, d] of [
          [rubber, 1.108, 0.955, 0.302],
          [black, 1.277, 0.682, 0.031],
          [rimChrome, 1.299, 0.612, 0.023],
          [black, 1.314, 0.479, 0.02],
          [rimChrome, 1.332, 0.212, 0.021],
        ])
          mesh(body, carRim, color, s * x, 0.469, z, r, d, r).rotation.z = Math.PI / 2
      }
      const lip = mesh(body, archGeo, black, s * 1.217, 0.46, z, 1.312, 1.312, 1.312)
      lip.rotation.order = 'YXZ'
      lip.rotation.y = Math.PI / 2
      lip.rotation.z = -0.52
    }
    box(body, black, s * 0.872, 0.624, 4.624, 0.264, 0.693, 0.076)
    for (let j = 0; j < 3; j++)
      mesh(
        body,
        carRim,
        j === 2 ? light : tail,
        s * 0.872,
        0.834 - j * 0.199,
        4.679,
        0.151,
        0.044,
        0.151,
      ).rotation.x = Math.PI / 2
    mesh(body, round, light, s * 0.877, 0.637, -4.65, 0.309, 0.145, 0.076)
    box(body, black, s * 1.221, 2.352, -4.241, 0.532, 0.065, 0.082)
    mesh(body, round, black, s * 1.442, 2.172, -4.231, 0.223, 0.464, 0.116)
  }
  for (let z of [-3.806, 0.18]) {
    box(body, black, -1.236, 1.219, z, 0.044, 1.973, 1.253)
    for (let j of [-1, 1]) {
      box(body, sideGlass, -1.264, 1.296, z + j * 0.302, 0.021, 1.66, 0.523)
      box(body, 0xf7b631, -1.278, 1.14, z + j * 0.27, 0.015, 0.033, 0.432)
    }
  }
  for (let i = 0; i < 7; i++) box(body, black, 0, 1.214 + i * 0.086, 4.666, 1.814, 0.047, 0.062)
  box(body, black, 0, 2.381, -4.631, 2.14, 0.477, 0.081)
  mesh(body, plane, destination, 0, 2.385, -4.684, 2.04, 0.388).rotation.y = Math.PI
  mesh(body, plane, destination, 0, 2.372, 4.645, 1.946, 0.351)
  mesh(body, plane, stopNumber, -1.263, 1.869, -3.055, 0.453, 0.304).rotation.y = -Math.PI / 2
  for (let s of [-1, 1])
    mesh(body, plane, plate('bus', s < 0), 0, 0.541, s * 4.676, 0.564, 0.139).rotation.y = s > 0 ? 0 : Math.PI
  busDetails(body, c, light, tail, sideGlass, chrome, playable)
  if (!playable) {
    bake(body, key, c)
    return root
  }
  return finishCar(root, body, wheels, [], c, tail, shadowMesh, spec)
}
export const catalogue = [
  'gt',
  'track',
  'comet',
  'single',
  'meteor',
  'horizon',
  'sport',
  'roadster',
  'rally',
  'tuner',
  'sprint',
  'dart',
  'piccolo',
  'kest',
  'rocker',
  'hatch',
  'retro',
  'pearl',
  'heron',
  'fin',
  'coach',
  'halcyon',
  'crown',
  'muscle',
  'electric',
  'bubble',
  'sedan',
  'estate',
  'woodie',
  'suv',
  'rover',
  'buggy',
  'trail',
  'truck',
  'camper',
  'van',
  'split',
  'gelato',
  'rescue',
  'hauler',
  'taxi',
  ...Object.keys(collection),
  'bus',
].map((type) => ({
  type,
  id: type === 'gt' ? 40 : type === 'bus' ? -1 : fleet.indexOf(type),
  spec: models[type],
}))
const patrolBadge = label('POLICE', '#f9fbff', '#13459d', '900 97px Arial', 512, 115)
const warmWhite = steel(0xf0ead7, 0.4)
const blueLamp = new T.MeshBasicMaterial({ color: 0x186aff })
const stripe = new T.MeshBasicMaterial({ color: 0xd9fb38 })
const safety = steel(0xec5d2f),
  lemon = steel(0xf2e942)
const guard = steel(0x38404b, 0.36)
const surf = steel(0x4eccbf, 0.32)
// The same factory finishes apply at both traffic detail levels.
export function trafficPaint(i, type) {
  if (factory[type]) return factory[type]
  if (type === 'bus') return busPaint
  if (type === 'rescue') return lemon
  if (type === 'trail') return safety
  if (type === 'patrol' || type === 'van') return warmWhite
  if (type === 'camper') return surf
  if (type === 'taxi') return cabCoat
  return paints[i % 8]
}
export function trafficCar(scene, i, police = false, playable = false) {
  if (i === 40) {
    if (playable || !fleetCache.has('kestrel')) return sports(scene, !playable)
    const remote = group(scene)
    shadow(remote, 3.9, 6.85)
    for (const [geo, m, painted] of fleetCache.get('kestrel')) bakedPart(remote, geo, m, painted)
    return remote
  }
  if (i === -1) return doubleDecker(scene, playable)
  const type = police ? 'patrol' : fleet[roadSlot(i)]
  const spec = models[type],
    van = type === 'van' || type === 'rescue',
    camper = type === 'camper',
    truck = type === 'truck',
    electric = type === 'electric',
    retro = type === 'retro',
    track = type === 'track',
    high = van || camper,
    roadster = type === 'roadster',
    suv = type === 'suv' || type === 'trail' || truck || high,
    sport = type === 'sport' || track || roadster,
    muscle = type === 'muscle' || retro,
    taxi = type === 'taxi',
    coupe = sport || muscle
  const cab = taxi,
    rally = type === 'rally' || type === 'hatch',
    estate = type === 'estate' || type === 'woodie' || electric
  const long = suv || cab || estate || rally
  const h = spec.height,
    belt = cab ? 1.095 : high ? 1.142 : suv ? 1.07 : sport ? 0.797 : muscle ? 0.892 : 0.927
  const back = truck
    ? 0.48
    : high
      ? 2.014
      : cab
        ? 1.768
        : estate
          ? 1.777
          : rally
            ? 1.483
            : suv
              ? 1.78
              : sport
                ? 0.726
                : muscle
                  ? 0.888
                  : 1.123
  const root = group(scene),
    body = group(root),
    wheels = []
  root.userData = {
    spec,
    i,
    type,
  }
  const coat = trafficPaint(i, type)
  const c = playable
    ? new T.MeshPhysicalMaterial({
        color: coat.color,
        roughness: 0.183,
        metalness: 0.43,
        clearcoat: 1,
        clearcoatRoughness: 0.058,
      })
    : coat
  const tail = playable
    ? new T.MeshBasicMaterial({
        color: 0xff1637,
      })
    : red
  const shadowMesh = shadow(
    playable ? scene : root,
    (spec.halfWidth ?? 1.037) * 3.44,
    (spec.halfLength ?? 2.31) * 2.705,
  )
  const key = type
  if (spec.blues) lightBar(root, spec, type)
  if (spec.forks) fitCarriage(root, spec)
  if (!playable && !police && fleetCache.has(key)) {
    for (const [geo, m, painted] of fleetCache.get(key)) bakedPart(body, geo, painted ? c : m, painted)
    return root
  }
  const part = (m, ...a) =>
    mesh(body, specials[type] && Math.max(a[3], a[4], a[5]) > 0.78 ? folded : compact, m, ...a)
  if (specials[type]) {
    coachbuild({
      body,
      root,
      spec,
      c,
      glass,
      black,
      chrome,
      tail,
      light,
      grille,
      loft,
      part,
      rod,
      plate,
      playable,
      type,
      carRim,
      rubber,
      rimChrome,
      wheel,
      wheels,
      roofProfile,
    })
    if (!playable) {
      bake(body, key, c)
      return root
    }
    const bags = (
      spec.bike || spec.forks || type === 'sprint'
        ? []
        : type === 'comet' || type === 'single'
          ? [0]
          : [-0.33, 0.33]
    ).map((x) =>
      mesh(body, orb, 0xfff4e0, x, Math.min(spec.height * 0.77, 1.207), -0.31, 0.001, 0.001, 0.001),
    )
    return finishCar(root, body, wheels, bags, c, tail, shadowMesh, spec)
  }
  const nose = roadster ? 0.071 : muscle || suv ? 0.052 : sport ? 0.258 : 0.162
  loft(body, c, [
    [-2.265, 0.813, 0.214, belt - nose - 0.073],
    [-2.178, 0.946, 0.168, belt - nose],
    [-1.792, 0.998, 0.143, belt - nose * 0.55, 0.054],
    [-1.337, 1, 0.141, belt - 0.047, 0.079],
    [-0.98, 0.965, 0.145, belt],
    [0.28, 0.948, 0.148, belt + 0.008],
    [1.393, 1.01, 0.151, belt + 0.052, 0.058],
    [1.98, 0.977, 0.176, belt + 0.05],
    [2.222, 0.9, 0.223, belt + 0.03],
  ])
  const base = high ? -1.71 : cab ? -0.89 : suv ? -1.17 : muscle ? -0.981 : -1.29,
    end = truck ? 0.565 : high ? 2.19 : long ? 2.105 : sport ? 1.763 : 1.705
  if (!roadster)
    loft(
      body,
      sideGlass,
      [
        [base, 0.889, belt - 0.052, belt + 0.008],
        [-0.386, 0.869, belt - 0.01, h - 0.053],
        [-0.24, 0.863, belt, h - 0.022],
        [back - 0.265, 0.882, belt, h - 0.016],
        [back, 0.908, belt, h - 0.09],
        [end, 0.926, belt, belt + 0.065],
      ],
      roofProfile,
    )
  if (!roadster) part(c, 0, h - 0.02, (back - 0.397) * 0.5, 1.457, 0.086, back + 0.39)
  const trim = suv || muscle ? chrome : black
  part(black, 0, 0.278, -2.207, 1.77, 0.137, 0.16)
  part(black, 0, 0.274, 2.167, 1.832, 0.207, 0.153)
  const ly = belt - nose - 0.137
  part(black, 0, ly, -2.243, 1.764, 0.217, 0.073)
  part(trim, 0, ly + 0.098, -2.272, 1.652, 0.027, 0.034)
  for (let s of [-1, 1]) {
    rod(body, c, v(s * 0.834, belt, base), v(s * 0.69, h - 0.061, -0.377), 0.073)
    if (!roadster)
      rod(body, c, v(s * 0.69, h - 0.057, back - 0.096), v(s * 0.871, belt + 0.045, end), suv ? 0.15 : 0.118)
    if (!roadster)
      for (const z of long && !truck ? [0.185, 1.106] : [coupe ? 0.483 : 0.186])
        rod(body, black, v(s * 0.878, belt, z), v(s * 0.711, h - 0.069, z), 0.078)
    box(body, trim, s * 0.946, belt - 0.013, 0.23, 0.019, 0.021, 2.05)
    box(body, black, s * 0.947, 0.188, 0, 0.089, 0.091, 2.27)
    for (const z of coupe || truck ? [0.246] : [0.003, 0.942])
      box(body, chrome, s * 0.966, belt - 0.139, z, 0.033, 0.029, 0.196)
    part(c, s * 1.025, belt + 0.058, -0.751, 0.193, 0.12, 0.247)
    part(black, s * 1.03, belt + 0.058, -0.624, 0.169, 0.084, 0.012)
    if (muscle || cab)
      for (let k = 0; k < (cab ? 1 : 2); k++) {
        const x = s * (cab ? 0.715 : 0.566 + 0.19 * k)
        mesh(body, pole, chrome, x, ly, -2.284, 0.174, 0.025, 0.174).rotation.x = Math.PI / 2
        mesh(body, pole, light, x, ly, -2.301, 0.124, 0.024, 0.124).rotation.x = Math.PI / 2
      }
    else {
      part(light, s * 0.615, ly + 0.027, -2.29, 0.435, suv ? 0.122 : 0.047, 0.031)
      part(light, s * 0.813, ly - 0.016, -2.285, 0.036, 0.118, 0.038)
    }
    const ry = belt - 0.118
    part(black, s * 0.559, ry, 2.213, 0.702, 0.207, 0.086)
    if (muscle || sport) {
      for (let j = 0; j < 3; j++)
        part(tail, s * (0.377 + 0.181 * j), ry, 2.269, 0.107, 0.137, 0.028).rotation.z = 0.19 * s
    } else {
      part(tail, s * 0.579, ry + 0.033, 2.264, 0.608, 0.067, 0.023)
      part(tail, s * 0.808, ry - 0.022, 2.264, 0.129, 0.114, 0.026)
    }
    if (!electric)
      mesh(body, pole, chrome, s * 0.728, 0.245, 2.266, 0.159, 0.117, 0.159).rotation.x = Math.PI / 2
    if (!electric)
      mesh(body, pole, black, s * 0.728, 0.245, 2.335, 0.121, 0.025, 0.121).rotation.x = Math.PI / 2
    if (suv && !truck && !high) part(black, s * 0.661, h + 0.054, 0.657, 0.071, 0.089, 2.215)
    if (muscle && !retro) {
      part(black, s * 0.207, belt - 0.016, -1.64, 0.293, 0.045, 1.12).rotation.x = -0.052
      part(black, s * 0.207, h + 0.026, 0.24, 0.293, 0.014, 1.137)
    }
    if (high) {
      // Deep windscreen, full-height cargo doors and two roof profiles.
      part(c, s * 0.903, belt - 0.02, 0.283, 0.116, 0.12, 3.79)
      part(guard, s * 0.965, 0.535, 0.49, 0.059, 0.107, 3.02)
      part(c, s * 0.91, h - 0.154, 0.724, 0.098, 0.232, 2.76)
      part(c, s * 0.912, 1.46, 2.047, 0.119, 0.768, 0.182)
      part(tail, s * 0.875, 1.13, 2.241, 0.119, 0.63, 0.086)
      if (van) {
        part(c, s * 0.895, 1.558, 1.024, 0.11, 0.987, 2.15)
        part(guard, s * 0.966, 1.279, 0.482, 0.022, 0.031, 1.17)
        for (const z of [0.044, 1.25]) part(guard, s * 0.955, 1.279, z, 0.015, 1.396, 0.016)
        for (const y of [0.724, 1.716]) part(chrome, s * 0.744, y, 2.267, 0.128, 0.058, 0.062)
      } else {
        part(warmWhite, s * 0.896, 1.171, 0.536, 0.124, 0.16, 2.989)
        part(warmWhite, s * 0.924, 1.561, 1.46, 0.08, 0.72, 0.143)
      }
    }
    if (truck) {
      part(c, s * 0.929, 1.139, 1.362, 0.173, 0.31, 1.65)
      part(guard, s * 0.913, 1.301, 1.377, 0.213, 0.057, 1.7)
      part(guard, s * 0.832, 1.443, 0.762, 0.106, 0.47, 0.106).rotation.x = -0.414
      part(black, s * 1.001, 0.226, -0.051, 0.246, 0.083, 2.04)
      part(guard, s * 1.019, 0.772, -2.152, 0.126, 0.119, 0.246)
    }
    if (track) {
      part(black, s * 0.784, 1.087, 1.792, 0.072, 0.536, 0.218).rotation.x = 0.31
      part(black, s * 1.018, 1.363, 1.876, 0.057, 0.223, 0.489)
      part(0xff9c28, s * 0.978, 0.19, 0, 0.09, 0.053, 2.37)
      for (let j = 0; j < 3; j++) part(black, s * 0.66, 0.656, -1.577 + j * 0.12, 0.373, 0.052, 0.069)
    }
    if (retro) {
      part(chrome, s * 0.977, 0.706, 0, 0.054, 0.065, 3.976)
      part(chrome, s * 0.865, 1.057, 0.33, 0.082, 0.39, 0.08)
      for (const z of [-1.402, 1.414]) {
        mesh(body, pole, warmWhite, s * 1.054, 0.348, z, 0.586, 0.016, 0.586).rotation.z = Math.PI / 2
        mesh(body, pole, chrome, s * 1.069, 0.348, z, 0.46, 0.028, 0.46).rotation.z = Math.PI / 2
      }
    }
    if (electric) {
      part(blueLamp, s * 0.708, 0.721, -2.293, 0.281, 0.03, 0.038)
      part(black, s * 0.967, 0.339, 0, 0.054, 0.236, 2.24)
    }
    if (police) {
      mesh(body, plane, patrolBadge, s * 1.019, 0.827, -0.434, 0.94, 0.223).rotation.y = (s * Math.PI) / 2
      for (let j = -4; j <= 4; j++)
        for (let row = 0; row < 2; row++)
          box(
            body,
            (j + row) % 2 === 0 ? stripe : 0x1655ad,
            s * 1.003,
            0.49 + row * 0.212,
            j * 0.361,
            0.031,
            0.212,
            0.361,
          )
    }
    for (let z of [-1.402, 1.414]) {
      if (playable) {
        wheels.push(wheel(root, s, z, type))
        arch(body, c, s, z, z > 0 ? 1.018 : 1.008)
        continue
      }
      mesh(body, carRim, rubber, 0.911 * s, 0.343, z, 0.697, 0.248, 0.697).rotation.z = Math.PI / 2
      mesh(body, carRim, rimChrome, 1.038 * s, 0.343, z, 0.491, 0.021, 0.491).rotation.z = Math.PI / 2
      mesh(body, carRim, black, 1.052 * s, 0.343, z, 0.41, 0.012, 0.41).rotation.z = Math.PI / 2
      for (let j = 0; j < 4; j++)
        box(body, rimChrome, 1.068 * s, 0.343, z, 0.02, 0.412, 0.037).rotation.x = (Math.PI * j) / 4
    }
  }
  details({ body, type, c, h, belt, ly, part, base, sideGlass, chrome, light, tail, playable, police, high })
  if (police) {
    mesh(body, plane, patrolBadge, 0, 0.73, 2.289, 0.912, 0.207)
    mesh(body, plane, patrolBadge, 0, 0.865, -1.58, 0.994, 0.234).rotation.set(-Math.PI / 2, 0, Math.PI)
    part(guard, 0, h + 0.05, 0, 1.568, 0.105, 0.31)
    for (let k = -5; k <= 5; k++)
      part(k % 2 ? stripe : 0xd43521, k * 0.145, 0.423, 2.288, 0.126, 0.222, 0.038).rotation.z =
        Math.sign(k) * 0.54
  }
  if (high) {
    part(c, 0, h - 0.018, 0.782, 1.85, 0.142, 2.756)
    part(c, 0, 1.447, 2.152, 1.722, 1.079, 0.129)
    part(guard, 0, 1.409, 2.223, 0.027, 1.042, 0.038)
    for (const side of [-1, 1]) part(black, side * 0.388, 1.54, 2.222, 0.634, 0.547, 0.062)
    if (camper) {
      part(warmWhite, 0, h + 0.072, 0.262, 1.763, 0.224, 3.066)
      for (const z of [-0.648, 1.268]) part(black, 0, h + 0.263, z, 1.65, 0.163, 0.122)
      mesh(body, orb, 0xf9bc28, 0, h + 0.387, 0.16, 0.82, 0.154, 3.621)
      part(0xb53327, 0, h + 0.456, 0.16, 0.089, 0.023, 2.111)
    }
  }
  if (truck) {
    part(guard, 0, 1.152, 1.331, 1.72, 0.057, 1.611)
    for (let k = -5; k <= 5; k++) part(black, k * 0.151, 1.19, 1.344, 0.077, 0.038, 1.522)
    part(c, 0, 1.12, 2.13, 1.87, 0.296, 0.143)
    part(black, 0, 1.182, 2.211, 0.451, 0.069, 0.042)
    part(guard, 0, 1.664, 0.657, 1.713, 0.118, 0.113)
  }
  if (track) {
    part(black, 0, 1.352, 1.886, 2.084, 0.066, 0.368).rotation.x = -0.121
    part(black, 0, 0.147, -2.191, 2.063, 0.057, 0.309)
    part(0xff9c28, 0, 0.149, -2.344, 1.997, 0.027, 0.027)
  }
  if (electric) {
    part(light, 0, 0.765, -2.301, 1.44, 0.028, 0.026)
    part(c, 0, 0.53, -2.29, 1.19, 0.292, 0.065)
    part(tail, 0, 0.839, 2.268, 1.523, 0.025, 0.035)
  }
  if (cab) {
    part(chrome, 0, 0.729, -2.292, 0.982, 0.612, 0.082)
    part(black, 0, 0.731, -2.332, 0.908, 0.549, 0.024)
    for (let j = -9; j <= 9; j++) box(body, chrome, j * 0.045, 0.73, -2.352, 0.015, 0.524, 0.014)
    for (let s of [-1, 1]) {
      part(chrome, s * 0.868, 0.543, -2.163, 0.098, 0.066, 0.076)
      part(tail, s * 0.856, 1.075, 2.19, 0.097, 0.562, 0.083)
      part(black, s * 0.915, 0.376, 0.039, 0.211, 0.1, 2.1)
      box(body, chrome, s * 0.954, belt - 0.082, 0.388, 0.021, 0.031, 2.34)
    }
  }
  if (rally || estate) {
    for (let s of [-1, 1]) {
      part(black, s * 0.747, h - 0.061, back, 0.07, 0.227, 0.182)
      part(rally ? 0xfc5318 : chrome, s * 0.98, 0.192, 0.008, 0.022, 0.035, 2.13)
      part(tail, s * 0.823, belt + 0.147, 2.047, 0.122, 0.39, 0.064).rotation.x = -0.46
    }
    part(c, 0, h + 0.017, back + 0.052, 1.636, 0.063, 0.295)
    part(black, 0, h + 0.046, back + 0.137, 1.662, 0.026, 0.16)
  }
  if (coupe) {
    part(black, 0, belt + 0.105, 2.088, 1.863, 0.048, 0.21)
    for (let k = -2; k <= 2; k++) part(black, k * 0.132, 0.227, 2.247, 0.027, 0.161, 0.138)
  }
  if (sport && !roadster)
    for (let j = 0; j < 5; j++) {
      const z = 0.802 + j * 0.163
      part(black, 0, 1.147 - j * 0.046, z, 1.326, 0.04, 0.095).rotation.x = 0.275
    }
  part(black, 0, belt - 0.329, 2.208, 0.547, 0.206, 0.081)
  mesh(body, plane, plate(type), 0, belt - 0.329, 2.254, 0.51, 0.123)
  mesh(body, plane, plate(type, true), 0, 0.318, -2.298, 0.512, 0.117).rotation.y = Math.PI
  if (!cab && !electric) mesh(body, plane, grille, 0, ly, -2.287, 0.64, 0.14).rotation.y = Math.PI
  if (playable && sport) part(tail, 0, belt - 0.022, 2.269, 1.424, 0.018, 0.023)
  if (taxi) {
    part(black, 0, h + 0.103, -0.205, 0.56, 0.221, 0.252)
    for (const s of [-1, 1])
      mesh(body, plane, taxiSign, 0, h + 0.108, -0.205 + s * 0.128, 0.48, 0.163).rotation.y =
        s > 0 ? 0 : Math.PI
  }
  if (police)
    root.flash = [-1, 1].map((s) =>
      box(
        root,
        new T.MeshBasicMaterial({
          color: new T.Color(0.13, 1.17, 4.72),
        }),
        s * 0.3,
        h + 0.151,
        0,
        0.59,
        0.125,
        0.225,
      ),
    )
  if (!playable) {
    bake(body, key, c)
    return root
  }
  const bags = [-0.385, 0.385].map((x) =>
    mesh(body, orb, 0xfff4e0, x, belt + 0.18, -0.31, 0.001, 0.001, 0.001),
  )
  return finishCar(root, body, wheels, bags, c, tail, shadowMesh, spec)
}
