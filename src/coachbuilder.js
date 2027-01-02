import * as T from 'three'
import { trimShaders } from './trafficTrim.js'
import { box, mesh, orb, v, label } from './art.js'
import { blueFleet } from './responseCars.js'
import { promenade } from './promenade.js'
import { streetCollection } from './streetCollection.js'
import { sportsCollection } from './sportCollection.js'
import { classicCollection } from './classicCollection.js'
import { specialCollection } from './specialCollection.js'
import { specials } from '../worker/vehicles.mjs'
import { motorbike, riderGear } from './motorbikes.js'
import { customs } from './customs.js'
import { trackCars } from './trackCars.js'
import { heritageCars } from './heritageCars.js'
import { buildLoader } from './freight/body.js'
import { wingCars } from './wingCars.js'
import { popupCars } from './popupCars.js'
import { downsStreet } from './downsStreet.js'
import { downsSport } from './downsSport.js'
import { downsTourers } from './downsTourers.js'
import { undercliffWork } from './undercliffWork.js'
import { undercliffStreet } from './undercliffStreet.js'
import { undercliffClassics } from './undercliffClassics.js'
import { undercliffSport } from './undercliffSport.js'
import { beachCars } from './beachCars.js'

const pigment = (color, roughness = 0.35) => new T.MeshStandardMaterial({ color, roughness, metalness: 0.15 })
const trim = {
  ivory: pigment(0xf2ead8),
  graphite: pigment(0x282b32),
  brass: pigment(0xba9355),
  leather: pigment(0x863e28, 0.74),
  biscuit: pigment(0xca9366, 0.68),
  orange: pigment(0xff861e),
  aqua: pigment(0x68d7c6),
  coral: pigment(0xd74955),
  blue: pigment(0x1278b1),
  gold: pigment(0xffbd22),
  steel: pigment(0x77848b),
}
export const factory = Object.fromEntries(
  Object.entries(specials).map(([id, q]) => [id, pigment(q.paint, 0.26)]),
)
const labels = new Map()
const lens = new T.CylinderGeometry(0.5, 0.5, 1, 32)
const plane = new T.PlaneGeometry()
const ring = new T.TorusGeometry(1, 0.083, 5, 32)
const archRing = new T.TorusGeometry(1, 0.07, 6, 28, Math.PI + 0.48)
const whiteWall = new T.RingGeometry(0.77, 0.928, 40)
const archLiner = new T.RingGeometry(0.935, 1.12, 32, 1, -0.24, Math.PI + 0.48)
const well = pigment(0x13151a, 0.71)
well.side = T.DoubleSide
const sides = [-1, 1]
const tint = new T.MeshStandardMaterial({
  color: 0x315761,
  transparent: true,
  opacity: 0.39,
  roughness: 0.185,
  side: T.DoubleSide,
  depthWrite: false,
})
tint.userData.coat = 'glass'

// Wheel arches and open windscreens use different shaders from closed
// cars. Prepare both sides before the first one enters the camera view.
export function prepareTraffic(renderer, camera, scene) {
  renderer.compile(new T.Mesh(plane, [well, tint, riderGear, ...trimShaders]), camera, scene)
}

export function coachbuild(opts) {
  const {
    body,
    root,
    spec,
    c,
    glass,
    black,
    chrome,
    tail,
    light,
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
  } = opts
  const { height: h, halfLength: L, halfWidth: w, track, axle, radius } = spec
  const panel = (m, ...xyz) => box(body, m, ...xyz)
  const ball = (m, ...xyz) => mesh(body, orb, m, ...xyz)
  const stick = (m, a, b, r) => rod(body, m, v(...a), v(...b), r)
  const skin = (m, rows, profile) => loft(body, m, rows, profile)
  const disc = (m, x, y, z, size, depth = 0.032) => {
    const d = mesh(body, playable || size > 0.27 ? lens : carRim, m, x, y, z, size, depth, size)
    d.rotation.x = Math.PI * 0.5
    return d
  }
  const tube = (m, x, y, z, r) => mesh(body, ring, m, x, y, z, r, r, r)
  const sign = (text, bg, fg, x, y, z, width, height, angle = 0) => {
    const key = [text, bg, fg].join('|')
    if (!labels.has(key)) {
      const widthPx = Math.min(1024, Math.round((144 * width) / height))
      labels.set(key, label(text, bg, fg, '900 105px Arial', widthPx, 144))
    }
    const b = mesh(body, plane, labels.get(key), x, y, z, width, height)
    b.rotation.y = angle
    return b
  }
  const plates = (front, rear, nose = -L - 0.01, back = L + 0.01) => {
    for (const s of sides) {
      const y = s < 0 ? front : rear
      if (!y) continue
      const z = s < 0 ? nose : back
      part(black, 0, y, z, 0.536, 0.142, 0.028)
      mesh(body, plane, plate(type, s < 0), 0, y, z + s * 0.016, 0.505, 0.118).rotation.y =
        s < 0 ? Math.PI : 0
    }
  }
  const lamps = (s, x, y, z, size, material = s < 0 ? light : tail, rim = chrome) => {
    disc(rim, x, y, z, size, 0.071)
    disc(black, x, y, z + s * 0.036, size * 0.868, 0.023)
    disc(material, x, y, z + s * 0.05, size * 0.744, 0.027)
    if (playable) tube(rim, x, y, z + s * 0.061, size * 0.407)
  }
  const bumper = (m, y, z, width, depth = 0.12) => {
    part(m, 0, y, z, width, 0.102, depth)
    for (const s of sides) part(m, width * 0.478 * s, y, z - 0.116 * Math.sign(z), 0.083, 0.091, 0.27)
  }
  const crown = (base, top, left, right, front, rear, width, roof = c, trim = c, glassMat = glass) => {
    const roofW = width * 0.838
    skin(
      glassMat,
      [
        [front, width * 0.955, base - 0.028, base + 0.025],
        [left - 0.105, roofW + 0.066, base - 0.048, top - 0.093],
        [left, roofW + 0.044, base - 0.051, top - 0.04],
        [(left + right) / 2, width * 0.986, base - 0.055, top - 0.021],
        [right, roofW + 0.05, base - 0.036, top - 0.048],
        [rear, width * 0.946, base - 0.033, base + 0.025],
      ],
      roofProfile,
    )
    part(roof, 0, top - 0.041, (left + right) * 0.5, roofW * 1.85, 0.084, right - left + 0.142)
    for (const sign of sides) {
      stick(
        trim,
        [sign * width * 0.924, base, front],
        [sign * roofW * 0.914, top - 0.069, left - 0.025],
        0.077,
      )
      stick(trim, [sign * width * 0.929, base, rear], [sign * roofW * 0.921, top - 0.076, right], 0.107)
      stick(roof, [sign * roofW * 0.914, top - 0.048, left], [sign * roofW * 0.91, top - 0.048, right], 0.059)
    }
  }
  function mirrors(x, y, z, m = c) {
    for (const s of sides) {
      stick(black, [s * (x - 0.124), y - 0.045, z + 0.031], [s * x, y, z], 0.047)
      part(m, s * x, y, z, 0.191, 0.102, 0.145)
      part(chrome, s * x, y, z + 0.071, 0.153, 0.079, 0.015)
    }
  }
  function cockpit({
    x = 0.4,
    y = 0.614,
    z = 0.185,
    mat = trim.biscuit,
    one = false,
    dash,
    wheelZ = z - 0.486,
  } = {}) {
    for (const s of one ? [1] : sides) {
      part(mat, x * s, y - 0.072, z, 0.552, 0.15, 0.505)
      part(mat, x * s, y + 0.113, z + 0.209, 0.548, 0.514, 0.153).rotation.x = 0.134
      part(mat, x * s, y + 0.36, z + 0.246, 0.288, 0.174, 0.139)
      if (playable) {
        for (let j = -3; j <= 3; j++)
          part(mat, x * s + j * 0.057, y + 0.141, z + 0.124, 0.042, 0.297, 0.027).rotation.x = 0.134
      }
    }
    part(
      black,
      spec.forks ? x : 0,
      y + 0.173,
      wheelZ - 0.121,
      dash ?? (one ? 0.513 : type === 'sprint' ? 1.145 : 1.51),
      0.19,
      0.178,
    )
    tube(black, x, y + 0.227, wheelZ, 0.153).rotation.x = -0.53
    for (let j = 0; j < 3; j++) {
      const a = 2.094 * j
      panel(
        chrome,
        x + 0.07 * Math.sin(a),
        y + 0.227 - 0.065 * Math.cos(a),
        wheelZ,
        0.019,
        0.162,
        0.024,
      ).rotation.z = a
    }
    disc(black, x, y + 0.227, wheelZ + 0.009, 0.073)
    // The local chalkstripe driver uses the animated character rig.
    if (!playable) {
      part(trim.graphite, x, y + 0.187, z, 0.392, 0.444, 0.24)
      ball(trim.biscuit, x, y + 0.532, z - 0.037, 0.219, 0.26, 0.212)
      ball(black, x, y + 0.601, z - 0.011, 0.231, 0.148, 0.213)
      for (const s of sides)
        stick(trim.graphite, [x + s * 0.168, y + 0.342, z], [x + s * 0.109, y + 0.224, wheelZ], 0.101)
    }
  }
  const kit = {
    ...opts,
    ...trim,
    tint,
    h,
    L,
    w,
    panel,
    ball,
    stick,
    skin,
    disc,
    tube,
    sign,
    plates,
    lamps,
    bumper,
    crown,
    mirrors,
    cockpit,
    sides,
  }
  if (spec.bike) return motorbike(kit)
  if (type === 'cavalier' || type === 'brook') return promenade(kit)
  if (spec.blues) blueFleet(kit)
  else if (spec.forks) buildLoader(kit)
  else if (spec.aero) wingCars(kit)
  else if (spec.popups) popupCars(kit)
  else if (spec.slot >= 125) downsStreet(kit)
  else if (spec.slot >= 121) downsSport(kit)
  else if (spec.slot >= 117) downsTourers(kit)
  else if (spec.slot >= 113) undercliffWork(kit)
  else if (spec.slot >= 109) undercliffStreet(kit)
  else if (spec.slot >= 105) undercliffClassics(kit)
  else if (spec.slot >= 101) undercliffSport(kit)
  else if (spec.slot >= 73) promenade(kit)
  else if (spec.slot >= 69) streetCollection(kit)
  else if (spec.slot >= 56) specialCollection(kit)
  else if (spec.slot >= 50) classicCollection(kit)
  else if (spec.slot >= 43) sportsCollection(kit)
  else if (['single', 'coach', 'fin', 'sprint', 'tuner', 'hauler'].includes(type)) customs(kit)
  else if (['meteor', 'horizon', 'comet'].includes(type)) trackCars(kit)
  else if (['pearl', 'heron', 'halcyon', 'crown'].includes(type)) heritageCars(kit)
  else beachCars(kit)
  const classic = [
    'duke',
    'monarch',
    'southdown',
    'dixon',
    'ambassador',
    'wellington',
    'cherry',
    'belmont',
    'skylark',
    'fin',
    'pearl',
    'heron',
    'halcyon',
    'split',
    'pilot',
    'sovereign',
    'kingfisher',
    'pebble',
    'trident',
    'float',
    'forge',
  ].includes(type)
  const bare = [
    'longshore',
    'pelican',
    'dodger',
    'brook',
    'anvil',
    'cavalier',
    'sandcat',
    'hopper',
    'juggernaut',
    'fuse',
    'broom',
    'sprint',
    'coach',
    'buggy',
    'comet',
    'halcyon',
    'pilot',
    'breaker',
    'shingle',
    'rocket',
    'skiff',
    'forge',
  ].includes(type)
  const wide = [
    'lark',
    'longshore',
    'stanmer',
    'coombe',
    'whippet',
    'lookout',
    'shepherd',
    'sandcat',
    'ridge',
    'roam',
    'comet',
    'rover',
    'buggy',
    'windsor',
    'badger',
    'breaker',
    'shingle',
    'tender',
    'response',
    'medic',
  ].includes(type)
  for (const s of sides)
    for (const z of type === 'hopper' ? [-axle, axle, 0.812] : [-axle, axle]) {
      const dragNose = type === 'fuse' && z < 0
      const wheelRadius = dragNose ? 0.266 : radius
      const r = wheelRadius / 0.354
      const tireW =
        type === 'dodger'
          ? 0.71
          : dragNose
            ? 0.571
            : Math.min(type === 'breaker' ? 2.18 : type === 'fuse' ? 1.751 : 1.28, (w - track) / 0.131)
      if (!bare) {
        const lip = mesh(
          body,
          archRing,
          wide ? black : classic ? chrome : c,
          (w - 0.014) * s,
          radius,
          z,
          radius * 1.061,
          radius * 1.061,
          radius * 1.143,
        )
        lip.rotation.set(0, Math.PI / 2, -0.24, 'YXZ')
        const liner = mesh(body, archLiner, well, (w - 0.017) * s, radius, z, radius, radius, radius)
        liner.rotation.y = Math.PI / 2
      }
      if (playable) {
        const a = wheel(
          root,
          s,
          z,
          type === 'coombe' || type === 'lark'
            ? 'gravel'
            : [
                  'stanmer',
                  'southdown',
                  'pelican',
                  'longshore',
                  'porter',
                  'pantech',
                  'hopper',
                  'juggernaut',
                  'parcel',
                  'broom',
                  'tender',
                  'voyager',
                  'minibus',
                  'float',
                  'medic',
                ].includes(type)
              ? 'truck'
              : [
                    'fenn',
                    'sable',
                    'caldera',
                    'howler',
                    'selsey',
                    'arrow',
                    'marlin',
                    'martlet',
                    'whippet',
                    'hound',
                    'cinder',
                    'suzume',
                    'kite',
                    'forest',
                    'albion',
                    'trident',
                    'pilot',
                    'auk',
                    'hammer',
                    'sakura',
                    'pursuit',
                  ].includes(type)
                ? 'mesh'
                : [
                      'solent',
                      'krait',
                      'ray',
                      'adur',
                      'skipper',
                      'fulmar',
                      'meridian',
                      'razorbill',
                      'flux',
                      'crane',
                      'giro',
                      'tempest',
                      'tempestgt',
                      'pulse',
                      'swift',
                      'fuse',
                      'brunswick',
                      'vector',
                      'osprey',
                      'wasp',
                      'rocket',
                      'hollingbury',
                    ].includes(type)
                  ? 'turbine'
                  : classic
                    ? 'taxi'
                    : wide
                      ? 'muscle'
                      : 'gt',
        )
        a.hub.position.set(track * s, wheelRadius, z)
        if (dragNose) a.radius = wheelRadius
        a.hub.scale.set(tireW, r, r)
        if (classic) {
          const ring = mesh(a.rim, whiteWall, trim.ivory, 0.145 * s, 0, 0, 0.354, 0.354, 0.354)
          ring.rotation.y = Math.PI * 0.5 * s
          mesh(a.rim, orb, chrome, 0.202 * s, 0, 0, 0.066, 0.331, 0.331)
        }
        if (wide && type !== 'comet')
          for (let j = 0; j < 25; j++) {
            const a1 = (j * Math.PI * 2) / 25
            box(
              a.rim,
              rubber,
              0,
              Math.cos(a1) * 0.353,
              Math.sin(a1) * 0.353,
              0.269,
              0.032,
              0.058,
            ).rotation.x = a1
          }
        if (type === 'hopper' && z === 0.812) (root.tandem ??= []).push(a)
        else wheels.push(a)
      } else {
        const front = track + 0.132 * tireW
        const rim = (m, x, d, len) => {
          mesh(
            body,
            carRim,
            m,
            x * s,
            wheelRadius,
            z,
            (d * wheelRadius) / radius,
            len,
            (d * wheelRadius) / radius,
          ).rotation.z = Math.PI / 2
        }
        rim(rubber, track, radius * 2, tireW * 0.266)
        rim(classic ? trim.ivory : black, front, radius * 1.73, 0.024)
        rim(rimChrome, front + 0.011, radius * 1.41, 0.031)
        rim(black, front + 0.027, radius * 1.16, 0.016)
        for (let j = 0; j < 5; j++)
          panel(rimChrome, (front + 0.036) * s, wheelRadius, z, 0.016, wheelRadius * 1.18, 0.033).rotation.x =
            Math.PI * j * 0.2
      }
    }
}
