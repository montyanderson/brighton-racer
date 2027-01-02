import { illuminated } from './illumination.js'
import { bayFloor } from './valet/plan.js'
import { domeFloor } from './dome/plan.js'
import { piazzaFloor, esplanadeWalks } from './piazzaPlan.js'
import { standFloor, turfAt } from './turfPlan.js'
import { gapFloor } from './gapPlan.js'
import { campusFloor } from './marinePlan.js'
import { sportsFloor } from './volleyPlan.js'
import { poolFloor } from './lanesPlan.js'
import { terraceFloor } from './terracePlan.js'
import { parkingArea } from './lotPlan.js'
import { atBowl, atCafe, plaza, leisureY } from './leisurePlan.js'
import { parkingFloor, parkPoint } from './deckPlan.js'
import { serviceYard } from './workshopPlan.js'
import { inHall } from './firePlan.js'
import { bridgeHeight } from './viaductPlan.js'
import { deckHeight } from './harbourPlan.js'
import { esplanadeHeight } from './esplanadePlan.js'
import { platformHeight } from './excursionPlan.js'
import { onStrip } from './rivals.js'
import { skateHeight } from './skatePlan.js'
import { jumpHeight } from './jumps.js'
import { across, along, point } from './gardnerPlan.js'
import { footpaths, deck, hoveDeck } from './stationPlan.js'
import { relief } from './grade.js'
import { mobile, safe, suburbCount } from './device.js'
import { pierWalks, onPier } from './pier.js'
import { marketFloor, marketWalks } from './marketPlan.js'
import { skeleton } from './pedestrians/rig.js'
import { walkCycle, attend } from './pedestrians/motion.js'
import { dress } from './pedestrians/wardrobe.js'
import { streamPeople } from './pedestrians/stream.js'
import { tailor } from './tailor.js'
import { gardenHeight } from './park.js'
import { survey, data, polyline, roadMargin, localWalls } from './streets.js'
import * as T from 'three'
import { clamp, rand, pick, group, tau, tile, blob } from './art.js'
import { groyneHeight } from './groynePlan.js'
import { terrain } from './hills.js'
import { contactWalls } from './contactWalls.js'

// A loop stays entirely on a pavement or open sand. Rounded ends let a walker
// change direction continuously without reversing the model in a single tick.

export function floorAt(x, z, prior) {
  const spray = bayFloor(x, z, relief)
  if (spray != null) return spray
  const hall = domeFloor(x, z, relief)
  if (hall != null) return hall + 0.01
  const square = piazzaFloor(x, z, prior)
  if (square != null) return square + 0.01
  const flint = groyneHeight(x, z)
  if (flint != null) return flint + 0.01
  const bleachers = standFloor(x, z)
  if (bleachers != null) return bleachers
  if (turfAt(x, z)) return terrain(x, z) + 0.16
  const flight = gapFloor(x, z, prior)
  if (flight != null) return flight
  const campus = campusFloor(x, z, relief)
  if (campus != null) return campus
  const club = sportsFloor(x, z)
  if (club != null) return club
  const pool = poolFloor(x, z)
  if (pool != null) return pool
  const walk = terraceFloor(x, z, prior)
  if (walk != null) return walk
  const floor = prior == null ? null : parkingFloor(x, z, prior)
  if (floor != null) return floor + 0.02
  if (plaza(x, z)) return atBowl({ x, z }) || atCafe({ x, z }) ? leisureY + 0.02 : terrain(x, z) + 0.215
  const road = prior == null ? null : bridgeHeight(x, z, prior)
  if (road != null) return Math.max(terrain(x, z), road) + 0.014
  if (deckHeight(x, z) != null) return terrain(x, z) + 0.019
  const deckY = esplanadeHeight(x, z)
  if (deckY != null) return deckY
  const station = platformHeight(x, z, relief)
  if (station != null) return station
  const pad = skateHeight(x, z)
  if (pad != null) return relief(x, z) + pad
  const ramp = jumpHeight(x, z)
  if (ramp > 0) return terrain(x, z) + ramp + 0.04
  const hove = hoveDeck(x, z, relief)
  if (hove != null) return hove + 0.01
  if (deck(x, z) != null) return deck(x, z) + 0.01
  if (onPier(x, z)) return terrain(x, z) + 0.01
  if (inHall(x, z) || serviceYard(x, z) || parkingArea(x, z)) return terrain(x, z) + 0.191
  const h = marketFloor(x, z) || gardenHeight(x, z)
  if (h) return h + terrain(x, z)
  if (x > -310 && x < -250 && z > 57 && z < 200) {
    const u = Math.abs(across(x, z)),
      v = along(x, z)
    if (v > 4 && v < 145 && u < 6) return terrain(x, z) + (u > 2.67 ? 0.132 : 0.008)
  }
  const margin = roadMargin(x, z)
  const outer = x < -2250 || x > 2670 || z < -897 || z > 1590
  if (outer && margin < 1.75) return terrain(x, z) + (margin > 0 ? 0.074 : 0.099)
  return terrain(x, z) + (margin > 0 ? 0.1 : 0.008)
}
const ball = new T.SphereGeometry(0.5, 10, 7),
  capsule = new T.CapsuleGeometry(0.5, 1, 4, 9)
const jacket = new T.CylinderGeometry(0.52, 0.435, 1, 12)
const colors = [
  0x25252b, 0x293446, 0xd59624, 0xf2e3c7, 0x7c2732, 0x465044, 0x234741, 0x29394d, 0x80808a, 0x292a2d,
  0x201f25, 0x364257, 0x7c5944, 0xa45a31, 0x4f6680, 0xd0a493,
]
export function character(hero = false, kit = null, street = -1, shared = null) {
  const g = new T.Group()
  const skin =
    kit?.skin ??
    pick([0xbd825d, 0x945b40, 0x683d31, 0xe0a37a, 0xf0b78c, 0xe4b193, 0x8f6048, 0x57332a, 0xc38f64])
  const top = kit ? kit.shirt : hero ? 0x14273b : pick(colors),
    pants = kit
      ? kit.shorts
      : hero
        ? 0x263447
        : pick([0x224760, 0x333143, 0x242325, 0xc09465, 0x171820, 0x546989])
  const hair = kit?.hair ?? pick([0x211a1c, 0x372129, 0x704330, 0x9e6a33]),
    cap = !kit && (hero || rand() < 0.26)
  const fit = kit ? 3 : hero ? 0 : Math.floor(rand() * 6),
    puffer = fit === 0 || fit === 4
  const beanie = !kit && !cap && rand() < 0.32,
    braids = !kit && !cap && !beanie && rand() < 0.27
  const accent = kit ? kit.trim : hero ? 0xe36430 : pick([0xd9a64b, 0xb45432, 0xf4efe0, 0x203024, 0x242533])
  const shorts = !kit?.medic && (!!kit || (!hero && fit === 3 && rand() < 0.13)),
    shoes = kit?.medic ? 0x19242b : (kit?.skin ?? pick([0x192735, 0xfff6ea, 0x423c43]))
  const size = kit ? kit.scale : hero ? 1.04 : 0.91 + rand() * 0.175
  const locks = braids ? Array.from({ length: 9 }, () => 0.35 + rand() * 0.115) : null
  const bun = !braids && !beanie && !cap && (kit ? kit.bun : rand() < 0.4)
  const shades = !kit && (hero || rand() < 0.23),
    headphones = !kit && rand() < 0.21
  const beard = !kit && !braids && !beanie && rand() < 0.32
  const outfit = street >= 0 ? dress(street, skin, hair, pants, accent, shoes, size) : null
  const scale = outfit?.height ?? size
  g.scale.set(scale * (outfit?.width ?? 1), scale, scale)
  if (shared) return { g, outfit, animate: walkCycle(shared, rand() * tau, outfit) }
  const rig = skeleton(g)
  const { hips, chest, head, limbs } = rig
  const parts = (rig.parts = [])
  if (outfit) {
    rig.outfit = outfit
    rig.animate = walkCycle(rig, rand() * tau, outfit)
    return rig
  }
  function add(parent, geo, color, x, y, z, w, h, d) {
    // Detached rig transforms feed shared instance buffers for the whole crowd.
    const node = group(parent, x, y, z)
    node.scale.set(w, h, d)
    parts.push({
      node,
      geo,
      color: new T.Color(color),
      range:
        Math.max(w, h, d) < 0.13 ? 13 : Math.min(w, h, d) < 0.066 ? 21 : Math.max(w, h, d) < 0.215 ? 36 : 145,
    })
    return node
  }
  const round = (p, ...args) => add(p, ball, ...args)
  const limb = (p, c, x, y, z, w, h, d) => add(p, capsule, c, x, y, z, w, h / 2, d)
  if (puffer) {
    for (let j = 0; j < 5; j++) round(chest, top, 0, 0.056 + j * 0.098, 0.006, 0.484 + j * 0.014, 0.215, 0.36)
    round(chest, top, 0, 0.531, 0.064, 0.402, 0.157, 0.364)
    limb(chest, 0x191c21, 0, 0.269, -0.179, 0.016, 0.512, 0.013)
    round(chest, accent, -0.122, 0.398, -0.154, 0.081, 0.034, 0.016)
  } else if (fit === 1 || fit === 2) {
    add(chest, jacket, top, 0, 0.099, 0, 0.474, 0.78, 0.322)
    for (let j = 0; j < 5; j++) round(chest, 0x422f23, -0.044, 0.375 - j * 0.12, -0.163, 0.022, 0.022, 0.012)
    for (const side of [-1, 1])
      limb(chest, accent, side * 0.068, 0.413, -0.151, 0.091, 0.283, 0.053).rotation.z = -side * 0.472
  } else if (kit?.medic) {
    add(chest, jacket, 0xb3d92b, 0, 0.241, 0, 0.466, 0.583, 0.328)
    for (const s of [-1, 1]) {
      for (const y of [0.11, 0.201]) add(chest, jacket, 0xe8eed7, 0, y, s * 0.163, 0.439, 0.046, 0.032)
      add(chest, jacket, 0xe8eed7, s * 0.112, 0.35, 0, 0.037, 0.331, 0.347)
      add(chest, jacket, top, 0, 0.392, s * 0.177, 0.295, 0.092, 0.033)
      add(chest, jacket, 0xf9faf1, 0, 0.392, s * 0.197, 0.126, 0.034, 0.009)
    }
  } else if (kit?.apron) {
    add(chest, jacket, kit.apron, 0, 0.131, -0.127, 0.372, 0.423, 0.086)
    for (const s of [-1, 1])
      limb(chest, kit.apron, s * 0.103, 0.381, -0.138, 0.032, 0.227, 0.023).rotation.z = -s * 0.292
    add(chest, jacket, accent, 0.081, 0.182, -0.174, 0.094, 0.046, 0.025)
  } else if (kit) {
    for (const s of [-1, 1]) {
      add(chest, jacket, kit.trim, s * 0.188, 0.26, 0, 0.035, 0.49, 0.277)
      add(chest, jacket, kit.trim, 0, 0.417, s * 0.133, 0.342, 0.055, 0.031)
      for (let j = 0; j < kit.number; j++)
        add(
          chest,
          jacket,
          kit.trim,
          (j - (kit.number - 1) / 2) * 0.069,
          0.253,
          s * 0.134,
          0.043,
          0.172,
          0.029,
        )
    }
  } else {
    round(chest, top, 0, 0.494, 0.124, 0.415, 0.261, 0.288)
    round(chest, top, 0, 0.159, -0.131, 0.282, 0.168, 0.067)
    for (let s of [-1, 1]) limb(chest, 0xebe8d4, s * 0.042, 0.39, -0.147, 0.013, 0.161, 0.013)
  }
  if (fit === 4 || fit === 2) {
    round(chest, 0x252127, 0, 0.28, 0.225, 0.392, 0.53, 0.214)
    round(chest, accent, 0, 0.203, 0.302, 0.32, 0.222, 0.101)
    for (let s of [-1, 1]) limb(chest, 0x252127, s * 0.151, 0.307, -0.147, 0.05, 0.438, 0.033)
  } else if (!kit && (fit === 3 || fit === 0)) {
    for (let z of [-1, 1])
      limb(chest, 0x17161c, 0, 0.28, z * (puffer ? 0.18 : 0.14), 0.059, 0.708, 0.031).rotation.z = -0.793
    round(chest, 0x161920, -0.174, 0.099, -0.171, 0.273, 0.185, 0.129)
    round(chest, accent, -0.171, 0.128, -0.233, 0.141, 0.012, 0.017)
  }
  round(hips, pants, 0, 0.008, 0, 0.362, 0.226, 0.261)
  add(chest, jacket, top, 0, 0.246, 0, 0.424, 0.483, 0.265)
  round(chest, top, 0, 0.46, 0, 0.485, 0.154, 0.264)
  round(chest, top, 0, 0.105, 0, 0.383, 0.172, 0.262)
  limb(chest, skin, 0, 0.54, 0.008, 0.129, 0.217, 0.138)
  round(head, skin, 0, 0.013, 0, 0.255, 0.323, 0.267)
  round(head, skin, 0, -0.033, -0.102, 0.066, 0.076, 0.104)
  round(head, hair, 0, 0.107, 0.024, 0.281, 0.185, 0.29)
  round(head, hair, 0, 0.051, 0.081, 0.237, 0.204, 0.164)
  if (beanie) {
    round(head, accent, 0, 0.141, 0.011, 0.303, 0.212, 0.313)
    round(head, accent, 0, 0.094, 0.011, 0.32, 0.091, 0.319)
    round(head, 0xe2d9be, 0.006, 0.098, -0.147, 0.058, 0.036, 0.011)
  } else if (braids) {
    for (let k = -4; k <= 4; k++)
      limb(
        head,
        hair,
        k * 0.028,
        -0.032,
        0.135 - Math.abs(k) * 0.016,
        0.052,
        locks[k + 4],
        0.064,
      ).rotation.x = -0.18
  } else if (bun) round(head, hair, 0, 0.145, 0.146, 0.169, 0.17, 0.165)
  if (cap) {
    round(head, hero ? 0x142338 : top, 0, 0.14, 0.005, 0.3, 0.165, 0.303)
    round(head, hero ? 0xec6041 : top, 0, 0.096, -0.144, 0.283, 0.03, 0.211)
  }
  round(head, 0x7e483e, 0, -0.072, -0.117, 0.063, 0.014, 0.017)
  if (beard) round(head, hair, 0, -0.096, -0.044, 0.192, 0.114, 0.159)
  if (headphones) round(head, 0x212328, 0, 0.132, 0.017, 0.298, 0.116, 0.081)
  for (let s of [-1, 1]) {
    if (headphones) round(head, 0x2a2b34, s * 0.143, 0.02, 0.009, 0.072, 0.145, 0.126)
    round(head, hair, s * 0.05, 0.047, -0.118, 0.067, 0.012, 0.021).rotation.z = 0.06 * s
    round(head, skin, s * 0.123, 0.012, 0, 0.046, 0.087, 0.047)
    round(head, 0x192333, s * 0.057, 0.012, -0.12, shades ? 0.125 : 0.02, shades ? 0.075 : 0.023, 0.033)
  }
  for (const { s, hip, knee, foot, shoulder, elbow } of limbs) {
    limb(hip, pants, 0, -0.193, 0, 0.177, 0.511, 0.195)
    limb(knee, shorts ? skin : pants, 0, -0.191, 0.01, shorts ? 0.112 : 0.142, 0.505, 0.152)
    round(knee, shorts ? skin : pants, 0, 0, -0.012, 0.142, 0.145, 0.153)
    limb(foot, shoes, 0, -0.005, -0.052, 0.158, 0.297, 0.118).rotation.x = Math.PI / 2
    if (!kit) round(foot, 0xf7eee3, 0, -0.05, -0.052, 0.16, 0.046, 0.295)
    limb(shoulder, shorts ? skin : top, 0, -0.169, 0, 0.147, 0.347, 0.147)
    limb(shoulder, top, 0, -0.051, 0, 0.156, kit ? 0.179 : 0.249, 0.183)
    limb(elbow, shorts ? skin : top, 0, -0.115, 0, 0.128, 0.311, 0.143)
    if (!shorts) {
      round(elbow, top, 0, -0.231, 0, 0.129, 0.083, 0.145)
      round(knee, pants, 0, -0.347, 0.013, 0.15, 0.068, 0.159)
      if (puffer)
        for (let j = 0; j < 3; j++) round(shoulder, top, 0, -0.056 - j * 0.098, 0, 0.182, 0.178, 0.199)
      if (fit === 3) limb(knee, accent, s * 0.068, -0.18, 0.01, 0.021, 0.365, 0.023)
    }
    round(foot, accent, s * 0.069, 0.002, -0.054, 0.02, 0.031, 0.126)
    round(elbow, skin, 0, -0.284, -0.009, 0.09, 0.152, 0.103)
  }
  return animateRig(rig, scale, hero, kit)
}
function animateRig(rig, scale, hero, kit) {
  const { hips, chest, head, limbs } = rig
  let phase = kit ? (kit.number ?? 0) : hero ? 0 : rand() * tau,
    weight = 0,
    sprint = 0
  function animate(distance, dt) {
    const speed = distance / Math.max(dt, 0.00001)
    const k = 1 - Math.exp(-dt * 15)
    weight += (clamp(speed / 0.8, 0, 1) - weight) * k
    sprint += (clamp((speed - 1.95) / 3, 0, 1) - sprint) * k
    const stride = 0.66 + 0.36 * sprint
    phase = (phase + (distance * Math.PI) / (stride * scale)) % tau
    const swing = Math.sin(phase) * weight
    hips.position.y = 0.886 + weight * (0.016 * Math.cos(phase * 2) - 0.041 - 0.032 * sprint)
    chest.rotation.set(-0.045 * weight - 0.165 * sprint, 0.147 * swing, -0.039 * swing)
    head.rotation.set(-chest.rotation.x * 0.72, -chest.rotation.y * 0.7, 0)
    for (const { s, hip, knee, foot, shoulder, elbow } of limbs) {
      // A planted foot moves back by the distance the body moves forward.
      const u = (phase / tau + (s > 0 ? 0.5 : 0)) % 1
      const lift = u > 0.5 ? Math.sin((u - 0.5) * tau) : 0
      const z = weight * stride * (u <= 0.5 ? 2 * u - 0.5 : Math.cos((u - 0.5) * tau) * 0.5)
      const drop = hips.position.y - 0.073 - lift * weight * (0.133 + 0.185 * sprint)
      const reach = Math.min(0.8669, Math.hypot(z, drop))
      const bend = Math.acos(clamp((reach * reach - 0.435 ** 2 - 0.432 ** 2) / (2 * 0.435 * 0.432), -1, 1))
      hip.rotation.x =
        Math.atan2(-z, drop) + Math.atan2(0.432 * Math.sin(bend), 0.435 + 0.432 * Math.cos(bend))
      knee.rotation.x = -bend
      foot.rotation.x = bend - hip.rotation.x - lift * 0.22
      shoulder.rotation.x = (z / stride) * (0.86 + 0.44 * sprint) - 0.114 - 0.25 * sprint
      elbow.rotation.x = 0.235 + 0.82 * sprint + 0.13 * weight
    }
  }
  animate(0, 0)
  function reach(progress) {
    const swing = Math.sin(progress * Math.PI)
    limbs[1].shoulder.rotation.x = 1.26 * swing
    limbs[1].elbow.rotation.x = 0.24 + 0.69 * Math.sin(progress * tau) * swing
    chest.rotation.z = 0.16 * swing
  }
  return Object.assign(rig, { animate, reach })
}
export function createCrowd(scene, people) {
  const driver = character(true)
  // The driver uses individual tailored meshes on the crowd's animated rig.
  for (const part of driver.parts) part.node.removeFromParent()
  driver.parts.length = 0
  driver.outfit = tailor(driver)
  scene.add(driver.g)
  driver.g.visible = false
  // A street walker's articulated pose is consumed immediately by the
  // stream. Reuse one joint tree for every street slot, including after
  // a camera cut. Only the outfit, route and animation clock persist.
  const shared = skeleton()
  shared.g.matrixAutoUpdate = false
  const slots = []
  function populate(path, count, pace) {
    const shift = rand()
    for (let i = 0; i < count; i++) {
      const t = ((i + shift) * path.length) / count
      const pt = {}
      path.position(t, pt)
      if (mobile) {
        slots.push({
          path,
          t,
          pace,
          x: pt.x,
          z: pt.z,
        })
        if (people.length >= (safe ? 52 : 96)) continue
      }
      const p = {
        ...character(false, null, people.length, shared),
        slot: slots.at(-1),
        distant: false,
        path,
        t,
        pace,
        pt,
        x: pt.x,
        z: pt.z,
        vx: pt.dx * pace,
        vz: pt.dz * pace,
        travel: 0,
      }
      p.g.position.set(p.x, floorAt(p.x, p.z), p.z)
      p.g.rotation.y = Math.atan2(-pt.dx, -pt.dz)
      people.push(p)
    }
  }
  for (const pts of [
    ...data.walks,
    // Bend the walking routes around the bike, pavement tables and trees.
    [
      [-2.6, 6],
      [-2.47, 10],
      [-3.16, 15],
      [-2.53, 21],
      [-2.51, 24],
      [-2.55, 30],
      [-3.32, 34],
      [-3.13, 137],
    ].map(([u, v]) => point(u, v)),
    [
      [3.19, 6],
      [2.61, 10],
      [2.56, 18],
      [3.29, 22],
      [2.65, 36],
      [2.54, 41],
      [3.13, 137],
    ].map(([u, v]) => point(u, v)),
    ...[-1.36, 1.36].map((u) => [194, 171, 148, 123, 96, 69].map((z) => [-302.1 + 0.294 * (200 - z) + u, z])),
    ...[...marketWalks, ...pierWalks, ...footpaths],
    ...esplanadeWalks,
    ...survey.walks.filter((p, i) => i % 5 === 0 && p.length > 6 && polyline(p).length > 47),
    ...[
      [
        [297.1, 114],
        [297.1, 188],
        [297.13, 209],
        [296.15, 218],
        [296.13, 230],
      ],
      [
        [253.2, 203],
        [266, 202.03],
        [293.67, 202.04],
        [293.32, 194.03],
        [291.48, 172],
        [293.13, 110],
      ],
      [
        [260.4, 144.24],
        [260.4, 194],
        [258.42, 204],
        [258.27, 246.01],
      ],
    ].map((path) => path.map((p) => parkPoint(...p))),
  ]) {
    const route = polyline(pts)
    const path = {
      length: route.length * 2,
      position: route.position,
    }
    populate(
      path,
      Math.max(
        1,
        Math.floor(route.length / (footpaths.includes(pts) ? 9 : marketWalks.includes(pts) ? 11 : 27)),
      ),
      0.92 + rand() * 0.49,
    )
  }

  // Keep the route data for the whole town. Reassign only out-of-view rigs.
  const core = mobile ? people.slice(0, -suburbCount) : []
  let lastX = Infinity,
    lastZ = Infinity
  function stream({ x, z }) {
    if (Math.hypot(x - lastX, z - lastZ) < 26) return
    lastX = x
    lastZ = z
    const dist = (p) => (p.x - x) ** 2 + (p.z - z) ** 2
    const occupied = new Set(people.map((p) => p.slot))
    const free = core.filter((p) => !p.fall && dist(p) > 135 ** 2)
    if (!free.length) return
    const nearby = slots.filter((o) => dist(o) < 125 ** 2 && !occupied.has(o))
    nearby.sort((a, b) => dist(a) - dist(b))
    for (const slot of nearby) {
      if (people.some((p) => (p.x - slot.x) ** 2 + (p.z - slot.z) ** 2 < 1.44)) continue
      const p = free.pop()
      const { path, t, pace } = slot
      path.position(t, p.pt)
      Object.assign(p, {
        slot,
        distant: false,
        path,
        t,
        pace,
        x: p.pt.x,
        z: p.pt.z,
        vx: p.pt.dx * pace,
        vz: p.pt.dz * pace,
        travel: 0,
      })
      p.g.position.set(p.x, floorAt(p.x, p.z), p.z)
      p.g.rotation.set(0, Math.atan2(-p.pt.dx, -p.pt.dz), 0)
      if (!free.length) break
    }
  }
  const runners = Array.from(
    {
      length: 4,
    },
    (_, i) => {
      const p = character(false, null, people.length + i)
      p.g.visible = false
      return p
    },
  )
  let runnerIndex = 0
  function flee(t, side) {
    const runner = runners[runnerIndex++ % runners.length]
    const a = t.angle + (side * Math.PI) / 2
    runner.vx = Math.sin(a)
    runner.vz = -Math.cos(a)
    const pos = runner.g.position
    pos.set(t.x + runner.vx * 1.58, 0, t.z + runner.vz * 1.58)
    pos.y = floorAt(pos.x, pos.z)
    runner.g.visible = true
    runner.g.rotation.y = -a
    runner.age = 0
    runner.travel = 0
  }
  const all = [driver, ...people, ...runners]
  const models = streamPeople(scene, { mobile, safe, preload: true, light: illuminated })
  const shade = blob.clone()
  shade.opacity = 0.47
  const shadows = new T.InstancedMesh(tile, shade, all.length)
  shadows.frustumCulled = false
  scene.add(shadows)
  const ground = new T.Object3D()
  ground.scale.set(0.97, 1, 0.71)
  // Each batch reserves enough space for the whole town. Only upload
  // the prefix that was filled for this view, including after a camera cut.
  function upload(buffer, count) {
    if (!count || !buffer) return
    buffer.clearUpdateRanges()
    buffer.addUpdateRange(0, count * buffer.itemSize)
    buffer.needsUpdate = true
  }
  const facing = new T.Vector3()
  function render(focus, dt, camera, raining = false) {
    camera?.getWorldDirection(facing)
    shadows.count = 0
    models.start()
    for (const p of all) {
      const pos = p.g.position
      let dist = 0
      const street = p !== driver && p.pt
      if (street) {
        const dx = p.x - focus.x,
          dz = p.z - focus.z
        dist = Math.sqrt(dx * dx + dz * dz)
        p.g.visible =
          !p.closed &&
          dist < 122 &&
          (dist < 24 || !camera || dx * facing.x + dz * facing.z > dist * 0.22 - 14)
        if (!p.g.visible) {
          p.travel = 0
          continue
        }
      } else if (!p.g.visible) continue
      ground.position.copy(pos)
      if (p.fall) ground.position.y = floorAt(pos.x, pos.z)
      ground.position.y += 0.015
      {
        const { x, z } = pos
        const dx = terrain(x + 0.5, z) - terrain(x - 0.5, z),
          dz = terrain(x, z + 0.5) - terrain(x, z - 0.5)
        ground.rotation.set(-Math.atan(dz), 0, Math.atan(dx))
        if (street) {
          const s = Math.sin(p.g.rotation.y),
            c = Math.cos(p.g.rotation.y)
          p.animate(p.travel, dt, clamp(dx * s + dz * c, -0.23, 0.23), clamp(dx * c - dz * s, -0.18, 0.18))
          attend(
            p,
            focus,
            dt,
            raining && !marketFloor(x, z) && deck(x, z) == null && hoveDeck(x, z, relief) == null,
            shared,
          )
          p.travel = 0
        }
      }
      p.g.updateMatrixWorld(true)
      if (street) {
        shared.g.matrix.copy(p.g.matrixWorld)
        shared.g.updateMatrixWorld(true)
      }
      ground.updateMatrix()
      shadows.setMatrixAt(shadows.count++, ground.matrix)
      if (p !== driver)
        models.add(p, camera ? camera.position.distanceTo(pos) : dist, street ? shared.joints : p.joints)
    }
    models.finish()
    upload(shadows.instanceMatrix, shadows.count)
  }

  // Project a step onto the wall tangent. Limit the correction per tick so
  // rejoining a path or dodging a vehicle cannot snap the rig sideways.
  function slide(pos, dx, dz) {
    let level
    for (const l of contactWalls(localWalls(pos), pos.x, pos.z, 0.83)) {
      if (l.vehicleOnly || l.cameraOnly) continue
      const t = clamp((pos.x - l.x) * l.c + (pos.z - l.z) * l.s, 0, l.length)
      const x = pos.x - l.x - l.c * t,
        z = pos.z - l.z - l.s * t
      const r2 = x * x + z * z
      if (r2 > 0.68 || r2 < 0.00001) continue
      const y = pos.y - (l.fixed ? 0 : (level ??= terrain(pos.x, pos.z)))
      if (y < l.min - 0.05 || y > l.h) continue
      const d = Math.sqrt(r2),
        dot = (dx * x + dz * z) / d
      const push = clamp(0.58 - d - dot, 0, 0.018 + Math.max(0, -dot))
      dx += (push * x) / d
      dz += (push * z) / d
    }
    return [dx, dz]
  }
  // Spectators wait at a safe section of their own walk. On starting a
  // course (or streaming a new walker) find a point beyond the tape first.
  // Where no such section exists, leave that route empty until freeplay.
  function steward(p, course, dt) {
    if (!course || p.fall) {
      p.closed = false
      p.watching = null
      return false
    }
    const space = Math.min(10.35, Math.max(6.95, course.r + 0.88))
    if (p.watching !== course || p.watchedPath !== p.path) {
      p.watching = course
      p.watchedPath = p.path
      p.closed = false
      if (onStrip(course, p, space)) {
        p.closed = true
        const count = Math.ceil(p.path.length / 2.6)
        for (let i = 1; i <= count; i++) {
          const t = (p.t + i * 2.6) % p.path.length
          p.path.position(t, p.pt)
          if (onStrip(course, p.pt, space + 0.6)) continue
          if (people.some((o) => o !== p && Math.abs(o.x - p.pt.x) < 0.94 && Math.abs(o.z - p.pt.z) < 0.94))
            continue
          p.t = t
          p.x = p.pt.x
          p.z = p.pt.z
          p.g.position.set(p.x, floorAt(p.x, p.z), p.z)
          p.travel = p.vx = p.vz = 0
          p.closed = false
          break
        }
      }
    }
    if (p.closed) return true
    p.path.position((p.t + 0.7) % p.path.length, p.pt)
    if (!onStrip(course, p.pt, space) && !onStrip(course, p, space - 0.36)) return false
    p.vx = p.vz = 0
    const aim = Math.atan2(p.x - p.pt.x, p.z - p.pt.z) - p.g.rotation.y
    p.g.rotation.y += clamp(Math.atan2(Math.sin(aim), Math.cos(aim)), -dt * 4, dt * 4)
    return true
  }
  // Beyond the render (122 m) and steward (150 m) ranges, walkers only
  // need a route clock. Stagger their map positions so they can walk back
  // into range, and recover the exact pose before any interaction or view.
  let phase = 0
  function step(dt, car, walker, traffic = [], bus = false, event, guide, incident) {
    let hits = 0
    const focus = walker || car
    const local = traffic.filter(
      (o) => !o.detour && Math.abs(o.x - focus.x) < 136 && Math.abs(o.z - focus.z) < 136,
    )
    for (const r of runners)
      if (r.g.visible) {
        const pos = r.g.position
        r.age += dt
        const a = (r.age < 2 ? 4.6 : 1.65) * dt
        const [dx, dz] = slide(pos, a * r.vx, a * r.vz)
        if (Math.hypot(dx, dz) < a * 0.6) {
          const prev = r.vx
          r.vx = -r.vz
          r.vz = prev
        }
        pos.x += dx
        pos.z += dz
        pos.y = floorAt(pos.x, pos.z)
        const d = Math.atan2(-r.vx, -r.vz) - r.g.rotation.y
        r.g.rotation.y += clamp(Math.atan2(Math.sin(d), Math.cos(d)), -dt * 6, dt * 6)
        r.animate(Math.hypot(dx, dz), dt)
        if (Math.hypot(pos.x - car.x, pos.z - car.z) > 134) r.g.visible = false
      }
    const carHeight = car.y - terrain(car.x, car.z)
    const speed = car.speed,
      fx = speed > 1 ? car.vx / speed : Math.sin(car.angle),
      fz = speed > 1 ? car.vz / speed : -Math.cos(car.angle)
    // Leave time to step away from the front bumper. A bus extends
    // several metres further forward than a saloon. Look ahead early at
    // city speeds while still allowing a fast car to catch someone out.
    const dl = (car.spec?.halfLength ?? 2.31) - 2.31,
      dw = (car.spec?.halfWidth ?? 1.037) - 1.037
    const nose = bus ? 5.37 : 2.72 + dl
    const verge = bus ? 2.71 : 2.28 + dw
    const warning = Math.min(11.8, 1.21 + speed * 0.764)
    // Walkers on a signposted service route can see the approaching
    // vehicle before it enters the bend. Give them time to wait at the
    // kerb, without relocating them or disabling collisions on a shift.
    const lane = []
    let bend = 0
    if (guide && !walker && speed > 1.3) {
      for (let i = 1; i < guide.length; i++) {
        const a = guide[i - 1],
          b = guide[i]
        const dx = b.x - a.x,
          dz = b.z - a.z,
          inv = 1 / (dx * dx + dz * dz)
        const t = clamp(((car.x - a.x) * dx + (car.z - a.z) * dz) * inv, 0, 1)
        if ((car.x - a.x - dx * t) ** 2 + (car.z - a.z - dz * t) ** 2 < 28 * 28) {
          lane.push({ x: a.x, z: a.z, dx, dz, inv })
          // The overhang sweeps beyond the kerb as a long vehicle pivots.
          // Allow for the next turn before the driver starts steering.
          if (bus || dl > 0.2) bend = Math.max(bend, 1 - (dx * fx + dz * fz) * Math.sqrt(inv))
        }
      }
    }
    const swing = clamp(1.84 * bend - 0.063, 0, 1) * (bus ? 2.72 : Math.max(0, dl))
    const pedestrians = new Map()
    const bucket = (x, z) => Math.floor(x / 2) * 10000 + Math.floor(z / 2)
    for (const p of people) {
      if (Math.abs(p.x - focus.x) > 68 || Math.abs(p.z - focus.z) > 68) continue
      const key = bucket(p.x, p.z)
      if (!pedestrians.has(key)) pedestrians.set(key, [])
      pedestrians.get(key).push(p)
    }
    const course = event?.road || event?.stewards ? event : null
    const s = Math.sin(car.angle),
      c = Math.cos(car.angle)
    phase = (phase + 1) & 31
    for (let i = 0; i < people.length; i++) {
      const p = people[i]
      if (!p.fall && !p.closed && (Math.abs(p.x - focus.x) > 160 || Math.abs(p.z - focus.z) > 160)) {
        p.distant = true
        p.t += p.pace * dt
        if (p.t >= p.path.length) p.t %= p.path.length
        if ((i & 31) === phase) {
          p.path.position(p.t, p.pt)
          p.x = p.pt.x
          p.z = p.pt.z
        }
        continue
      }
      if (p.distant) {
        p.distant = false
        p.path.position(p.t, p.pt)
        p.x = p.pt.x
        p.z = p.pt.z
        p.g.position.set(p.x, floorAt(p.x, p.z), p.z)
        p.vx = p.pt.dx * p.pace
        p.vz = p.pt.dz * p.pace
        p.g.rotation.set(0, Math.atan2(-p.pt.dx, -p.pt.dz), 0)
        p.travel = 0
        p.watching = null
      }
      if ((course || p.watching) && Math.abs(p.x - focus.x) < 150 && Math.abs(p.z - focus.z) < 150) {
        if (steward(p, course, dt)) continue
      } else if (p.closed) continue
      const pt = p.pt
      const dx = p.x - car.x,
        dz = p.z - car.z,
        along = dx * fx + dz * fz,
        side = dz * fx - dx * fz
      const clearance = Math.abs(side)
      // Test the oriented body at physics tick rate, including in reverse.
      if (
        !walker &&
        !p.fall &&
        speed > 3.6 &&
        Math.abs(dx * s - dz * c) < (bus ? 5.18 : 2.44 + dl) &&
        Math.abs(dx * c + dz * s) < (bus ? 1.43 : 1.14 + dw) &&
        Math.abs(p.g.position.y - car.y) < 1.24
      ) {
        const impulse = Math.min(9, 2.1 + speed * 0.34),
          lateral = (side < 0 ? -1 : 1) * 2.4
        p.fall = {
          t: 0,
          heading: Math.atan2(fx, fz),
          vx: fx * impulse - fz * lateral,
          vz: fz * impulse + fx * lateral,
        }
        p.vx = p.vz = p.travel = 0
        hits++
      }
      if (p.fall) {
        const f = p.fall
        const beneathCar =
          Math.abs(dx * s - dz * c) < (bus ? 5.4 : 2.8 + dl) &&
          Math.abs(dx * c + dz * s) < (bus ? 1.44 : 1.36 + dw) &&
          Math.abs(p.g.position.y - car.y) < 1.3
        f.t = beneathCar ? Math.min(2.39, f.t + dt) : f.t + dt
        const t = f.t
        const amount = clamp(Math.min(t / 0.34, (3.35 - t) / 0.95), 0, 1)
        f.bend = amount * amount * (3 - 2 * amount)
        const drag = Math.exp(-Math.max(0, t - 0.23) * 4.1)
        const [mx, mz] = slide(
          {
            x: p.x,
            y: p.g.position.y,
            z: p.z,
          },
          dt * f.vx * drag,
          dt * f.vz * drag,
        )
        p.x += mx
        p.z += mz
        const base = floorAt(p.x, p.z)
        const ahead = terrain(p.x + Math.sin(f.heading), p.z + Math.cos(f.heading)) - terrain(p.x, p.z)
        p.g.rotation.set(f.bend * (Math.PI / 2 - Math.atan(ahead)), f.heading, 0, 'YXZ')
        p.g.position.set(p.x, base + f.bend * 0.18 + Math.max(0, t * (0.61 - t) * 4.5), p.z)
        if (t > 3.4) p.fall = null
        continue
      }
      let urgency = 0
      if (
        carHeight < 1.6 &&
        along > -nose &&
        along < nose + warning &&
        clearance < verge &&
        Math.abs(p.g.position.y - car.y) < 2.43
      ) {
        urgency =
          clamp((verge - clearance) * 1.48, 0, 1) *
          clamp((nose + warning - along) / Math.max(0.88, warning * 0.52), 0, 1)
      }
      const close = Math.abs(p.x - focus.x) < 128 && Math.abs(p.z - focus.z) < 128
      let wait = 0,
        awayX,
        awayZ
      if (
        lane.length &&
        along > nose - 2 - swing * 1.7 &&
        dx * dx + dz * dz < 625 &&
        Math.abs(p.g.position.y - car.y) < 3.2
      ) {
        const margin = (bus ? 2.89 : 2.57 + dw) + swing
        let best = margin * margin
        for (const l of lane) {
          const t = clamp(((p.x - l.x) * l.dx + (p.z - l.z) * l.dz) * l.inv, 0, 1)
          const ux = p.x - l.x - l.dx * t,
            uz = p.z - l.z - l.dz * t
          const r = ux * ux + uz * uz
          if (r >= best) continue
          best = r
          const d = Math.sqrt(r)
          if (d < 0.001) continue
          wait = clamp((margin - d) * 1.41, 0, 1)
          awayX = ux / d
          awayZ = uz / d
        }
      }
      if (incident && Math.abs(p.x - incident.x) < 36 && Math.abs(p.z - incident.z) < 36) {
        // Leave the equipment and space between the truck and the fire
        // clear. Walkers can pause and then return to their original path.
        const ux = car.x - incident.x,
          uz = car.z - incident.z
        const length = ux * ux + uz * uz
        const t =
          length < 27 * 27
            ? clamp(((p.x - incident.x) * ux + (p.z - incident.z) * uz) / Math.max(1, length), 0, 1)
            : 0
        const rx = p.x - incident.x - t * ux,
          rz = p.z - incident.z - t * uz
        const width = 5.15 - 2.34 * t,
          r = Math.hypot(rx, rz)
        if (r < width && Math.abs(p.g.position.y - (incident.base + t * (car.y - incident.base))) < 3.7) {
          const clear = Math.min(1, (width - r) * 1.45)
          if (clear > wait) {
            wait = clear
            awayX = r < 0.01 ? incident.c : rx / r
            awayZ = r < 0.01 ? incident.s : rz / r
          }
        }
      }
      const slow = urgency > 0.1 || wait > 0.07
      p.t = (p.t + dt * p.pace * (slow ? 0 : 1)) % p.path.length
      p.path.position(p.t, pt)
      let vx = pt.dx * (slow ? 0 : p.pace) + 2 * (pt.x - p.x),
        vz = pt.dz * (slow ? 0 : p.pace) + 2 * (pt.z - p.z)
      if (urgency) {
        const arc = clamp(
          car.yaw * Math.max(0.0, Math.min(0.32, ((along - nose) * 0.64) / Math.max(speed, 2))),
          -0.56,
          0.56,
        )
        const sign = side * Math.cos(arc) - along * Math.sin(arc) >= 0 ? 1 : -1
        vx += (sign * -fz * 5.5 - vx) * urgency
        vz += (sign * fx * 5.5 - vz) * urgency
      }
      if (wait) {
        const pace = 2.29 + Math.max(urgency * 2.08, Math.min(1.3, swing * 0.64))
        vx += (awayX * pace - vx) * wait
        vz += (awayZ * pace - vz) * wait
      }
      if (close)
        for (const o of local) {
          const x = p.x - o.x,
            z = p.z - o.z
          if (Math.abs(x) > 6 || Math.abs(z) > 6) continue
          const c = Math.cos(o.angle),
            s = Math.sin(o.angle)
          const side = x * c + z * s,
            forward = x * s - z * c
          const other = o.spec || o.g.userData.spec
          const extent = other?.bus ? 5.1 : (other?.halfLength ?? 2.31) + 0.44,
            margin = other?.bus ? 2.12 : (other?.halfWidth ?? 1.037) + 0.763
          if (forward < -extent || forward > extent + 0.6 + o.speed * 0.32 || Math.abs(side) > margin)
            continue
          const push = (side < 0 ? -1 : 1) * (margin - Math.abs(side)) * 6
          vx += c * push
          vz += s * push
        }
      if (Math.abs(p.x - focus.x) < 66 && Math.abs(p.z - focus.z) < 66) {
        const index = bucket(p.x, p.z)
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            const list = pedestrians.get(index + i * 10000 + j)
            if (!list) continue
            for (const other of list) {
              if (other === p) continue
              const dx = p.x - other.x,
                dz = p.z - other.z,
                d = Math.hypot(dx, dz)
              if (d >= 1.29) continue
              const push = (6 * Math.max(0.86 - d, 0)) / Math.max(0.01, d)
              const pass = pt.dx * other.pt.dx + pt.dz * other.pt.dz < -0.45 ? 1.14 * (1.29 - d) : 0
              vx += dx * push - pt.dz * pass
              vz += dz * push + pt.dx * pass
            }
          }
      }
      if (walker && !walker.flying) {
        const x = p.x - walker.x,
          z = p.z - walker.z,
          d = Math.hypot(x, z)
        if (d < 1.5) {
          const f = ((1.5 - d) * 4) / Math.max(d, 0.01)
          vx += x * f
          vz += z * f
        }
      }
      const k = 1 - Math.exp(-dt * (urgency ? 14 : 8))
      p.vx += (vx - p.vx) * k
      p.vz += (vz - p.vz) * k
      const limit = Math.min(1, (urgency ? 5.5 : 3.65) / Math.max(0.001, Math.hypot(p.vx, p.vz)))
      let mx = p.vx * dt * limit,
        mz = p.vz * dt * limit
      if (Math.abs(dx) < 5 && Math.abs(dz) < 5 && Math.abs(along) < 2.85 && clearance > 1.6) {
        const inward = (mz * fx - mx * fz) * Math.sign(side)
        if (inward < 0 && clearance + inward < 1.6) {
          mx += fz * inward * Math.sign(side)
          mz -= fx * inward * Math.sign(side)
        }
      }
      const q = p.g.position
      if (close) {
        const move = slide(q, mx, mz)
        const ratio = Math.min(1, (5.5 * dt) / Math.max(0.000001, Math.hypot(...move)))
        mx = move[0] * ratio
        mz = move[1] * ratio
      }
      p.x += mx
      p.z += mz
      const height = close ? floorAt(p.x, p.z) : marketFloor(p.x, p.z) || terrain(p.x, p.z) + 0.1
      q.set(p.x, q.y + clamp(height - q.y, -dt * 2, dt * 2), p.z)
      const distance = Math.hypot(mx, mz)
      if (distance > dt * 0.1) {
        const turn = Math.atan2(-mx, -mz) - p.g.rotation.y
        p.g.rotation.y += clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -dt * 6, dt * 6)
      }
      p.travel += distance
    }
    return hits
  }
  return {
    driver,
    models,
    render,
    step,
    flee,
    stream: mobile ? stream : null,
  }
}
