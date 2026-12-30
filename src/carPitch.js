import * as T from 'three'
import { cube, group, mesh, tile, shadow, scenery, tau } from './art.js'
import { courtBanks } from './marinePlan.js'
import { point } from './esplanadePlan.js'
import { sides } from './siteKit.js'
import { meshPanel } from './wirework.js'
import { mobile, safe } from './device.js'
import { board, beam } from './esplanadeKit.js'
import { trafficCar } from './car.js'
import { bar, boosts, endLine, halfGoal, radius, touchLine } from './carball.js'
import { models, fleet } from '../worker/vehicles.mjs'
import { useStadium } from './playingField.js'
import { relief } from './grade.js'

export const pitch = courtBanks[0]
const teams = [0x16d2e7, 0xff5d28]
const rims = teams.map((color) => new T.MeshBasicMaterial({ color }))
const band = new T.MeshBasicMaterial({ color: 0xffdd56 })
const turf = new T.MeshBasicMaterial({ color: 0xf9fff6 })
const circle = new T.RingGeometry(0.83, 1, 40).rotateX(-Math.PI / 2)
const lozenge = new T.OctahedronGeometry(0.5)
const paint = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.101 })
const axis = new T.Vector3(),
  spin = new T.Quaternion()
let panels
// Truncating the vertices of the icosahedron yields twelve pentagons
// and twenty hexagons. Curve each panel separately to recess the seams.
function stitched() {
  const original = new T.IcosahedronGeometry(1, 0)
  const src = original.attributes.position
  const positions = [],
    colors = [],
    indices = []
  const pentagons = new Map()
  const letter = new T.Color()
  function patch(center, vertices, black) {
    const steps = safe ? 2 : mobile ? 3 : 5
    const n = vertices.length
    for (let j = 0; j < n; j++) {
      const a = vertices[j],
        b = vertices[(j + 1) % n]
      for (let r = 0; r <= steps + 1; r++) {
        for (let s = 0; s <= steps; s++) {
          const k = positions.length / 3
          const v = a.clone().lerp(b, s / steps)
          const p = center
            .clone()
            .lerp(v, Math.min(1, r / (steps + 1 - 0.91)))
            .normalize()
          const seam = r === steps + 1
          p.multiplyScalar(seam ? 0.979 : r === steps ? 0.995 : 1)
          positions.push(p.x, p.y, p.z)
          letter.set(seam ? 0x131626 : black ? 0x132540 : r === steps ? 0xd5d0c7 : 0xfffcf0)
          colors.push(letter.r, letter.g, letter.b)
          if (r && s) {
            const q = k - steps - 1
            if (r > 1) indices.push(q - 1, k - 1, q)
            indices.push(k - 1, k, q)
          }
        }
      }
    }
  }
  for (let j = 0; j < src.count; j += 3) {
    const corners = [0, 1, 2].map((i) => new T.Vector3().fromBufferAttribute(src, j + i))
    const poly = []
    for (let i = 0; i < 3; i++) {
      const a = corners[i],
        b = corners[(i + 1) % 3]
      const v = a
        .clone()
        .lerp(b, 1 / 3)
        .normalize()
      poly.push(
        v,
        b
          .clone()
          .lerp(a, 1 / 3)
          .normalize(),
      )
      const key = a.toArray().join()
      if (!pentagons.has(key)) pentagons.set(key, { p: a, ring: [] })
      pentagons.get(key).ring.push(v)
    }
    patch(corners[0].clone().add(corners[1]).add(corners[2]).normalize(), poly, false)
  }
  for (const { p, ring } of pentagons.values()) {
    const u = ring[0].clone().sub(p).normalize(),
      v = p.clone().cross(u)
    const angle = (a) => {
      const e = a.clone().sub(p)
      return Math.atan2(v.dot(e), u.dot(e))
    }
    ring.sort((a, b) => angle(a) - angle(b))
    patch(p, ring, true)
  }
  original.dispose()
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export const rivals = [6, 17, 4]
export const rivalSpec = (i) => models[fleet[rivals[i]]]
export function onTurf(p) {
  if (p.x < 3713 || p.x > 3819 || p.z < 1629 || p.z > 1697) return false
  const c = Math.cos(pitch.a),
    s = Math.sin(pitch.a)
  const x = p.x - pitch.x,
    z = p.z - pitch.z
  return Math.abs(c * x + s * z) < 49.96 && Math.abs(c * z - s * x) < 29.76
}
const level = (x, z) => pitch.dx * x + pitch.dz * z
const ground = (x, z) => relief(...point(pitch, x, z)) + 0.123 - pitch.y
function ends(f, sign) {
  const x = endLine * sign,
    back = x + sign * 3.6
  const lit = rims[sign < 0 ? 0 : 1],
    dark = sign < 0 ? 0x06415c : 0x75291e
  for (const z of [-halfGoal, halfGoal]) {
    f.b(lit, x, level(x, z) + bar * 0.5, z, 0.337, bar, 0.337)
    beam(f, lit, x, level(x, z) + bar, z, back, level(back, z) + bar - 1.8, z, 0.192, cube)
    f.b(dark, back, level(back, z) + (bar - 1.8) / 2, z, 0.206, bar - 1.8, 0.206)
    meshPanel(f, x, level(x, z), z, back, level(back, z), z, bar - 1.1, 2)
  }
  meshPanel(f, back, level(back, -halfGoal), -halfGoal, back, level(back, halfGoal), halfGoal, bar - 1.8, 2)
  beam(f, lit, x, level(x, -halfGoal) + bar, -halfGoal, x, level(x, halfGoal) + bar, halfGoal, 0.35, cube)
  beam(
    f,
    lit,
    back,
    level(back, -halfGoal) + bar - 1.8,
    -halfGoal,
    back,
    level(back, halfGoal) + bar - 1.8,
    halfGoal,
    0.214,
    cube,
  )
  const a = -sign * Math.PI * 0.5
  for (const s of sides) {
    const mid = (touchLine + halfGoal) * s * 0.5
    const width = touchLine - halfGoal
    f.b(dark, x + sign * 0.084, level(x, mid) + 0.839, mid, 0.159, 1.94, width)
    f.b(lit, x, level(x, mid) + 1.774, mid, 0.236, 0.085, width)
    const flag = board(
      'BRIGHTON RACER',
      sign === 1 ? '#79261b' : '#07384c',
      '#fffef4',
      'italic 900 96px Barlow',
    )
    f.b(flag, x - sign * 0.017, level(x, mid) + 0.816, mid, 11.27, 1.341, 0.063, a)
  }
  const name = sign > 0 ? 'SCORE' : 'DEFEND'
  f.b(
    board(name, sign > 0 ? '#f44419' : '#009bb7', '#ffffff', 'italic 900 99px Barlow', 464),
    x,
    level(x, 0) + bar + 0.814,
    0,
    5.52,
    1.423,
    0.156,
    a,
  )
}
function surround(f) {
  for (const side of sides) {
    const z = touchLine * side
    for (let j = -3; j <= 3; j++) {
      const x = j * 13.075,
        h = level(x, z)
      f.b(0x13253a, x, h + 0.672, z, 0.024 + 13.075, 1.461, 0.17)
      f.b(rims[j > 0 ? 1 : 0], x, h + 1.403, z, 13.077, 0.076, 0.196)
      if (!j) continue
      f.b(
        board('›  ›  ›  ›  ›  ›', '#112136', j > 0 ? '#ff762d' : '#21e5f4', '900 124px Barlow'),
        x,
        h + 0.701,
        z - side * 0.096,
        11.72,
        1.389,
        0.088,
        side === 1 ? Math.PI : 0,
      )
    }
    for (const x of [-42, 0, 42]) {
      const v = side * 30.41,
        h = ground(x, v)
      f.b(0x486074, x, h + 7, v, 0.17, 14.41, 0.17)
      f.b(0x0c1727, x, h + 14.272, v, 3.87, 1.182, 0.358)
      for (let j = -2; j <= 2; j++)
        f.b(turf, x + j * 0.736, h + 14.184, v - side * 0.245, 0.667, 0.946, 0.267, 0, 0, -side * 0.36)
    }
  }
}

export function arena(scene) {
  useStadium(true)
  const base = group(scene, pitch.x, pitch.y, pitch.z)
  base.rotation.y = -pitch.a
  base.name = 'Car football · Roedean'
  const kit = scenery(base, true)
  for (const side of sides) ends(kit, side)
  surround(kit)
  kit.finish()
  panels ??= stitched()
  const ball = mesh(base, panels, paint, 0, 0, 0, radius, radius, radius)
  const shade = shadow(base, 4.1, 4.1)
  const marker = mesh(base, circle, turf, 0, 0.1, 0, radius, 1, radius, false)
  const pads = boosts.map(([x, z]) => {
    const pad = group(base, x, ground(x, z) + 0.061, z)
    mesh(pad, circle, band, 0, 0, 0, 1.352, 1, 1.352, false)
    mesh(pad, lozenge, band, 0, 0.761, 0, 0.526, 1.019, 0.526, false)
    return pad
  })
  const rings = rims.map((mat) => mesh(base, circle, mat, 0, 0.087, 0, 2.78, 1, 2.78, false))
  const burst = Array.from({ length: mobile ? 29 : 66 }, (_, i) => {
    const m = mesh(base, tile, turf, 0, 0, 0, 0.135, 1, 0.336, false)
    m.visible = false
    m.rotation.set(i, tau * 0.017 * i, -0.384 * i)
    return m
  })
  let other, prior
  function update(m, P, dt) {
    if (prior !== m.level) {
      prior = m.level
      other?.dispose()
      other = trafficCar(base, rivals[prior], false, true)
      other.paint.color.set(0xff3c13)
    }
    const p = m.home,
      a = m.away,
      b = m.ball
    const [x, z] = point(pitch, p.x, p.z)
    const h = pitch.y + ground(p.x, p.z)
    const bank = (p) => Math.cos(p.angle) * pitch.dx + Math.sin(p.angle) * pitch.dz
    const tilt = (p) => Math.sin(p.angle) * pitch.dx - Math.cos(p.angle) * pitch.dz
    Object.assign(P, {
      x,
      z,
      y: h + p.y,
      ground: h,
      groundPitch: tilt(p),
      groundBank: bank(p),
      angle: pitch.a + p.angle,
      vx: p.vx * Math.cos(pitch.a) - p.vz * Math.sin(pitch.a),
      vz: p.vz * Math.cos(pitch.a) + p.vx * Math.sin(pitch.a),
      steer: p.steer,
      dist: p.dist,
      air: p.y > 0 ? 0.16 : 0,
      vy: p.vy,
      speed: p.speed,
      pitch: tilt(p) + p.vy * 0.024,
      bank: bank(p),
      lean: p.yaw * p.speed * 0.0018,
      dive: p.braking ? -0.04 : 0,
      stopping: p.braking,
      rpm: 0.17 + p.speed * 0.024,
    })
    P.cam = P.angle
    const otherY = ground(a.x, a.z)
    other.root.position.set(a.x, otherY + a.y, a.z)
    other.root.rotation.set(tilt(a) + a.vy * 0.024, -a.angle, bank(a), 'YXZ')
    other.shadowMesh.position.set(a.x, otherY + 0.027, a.z)
    other.shadowMesh.rotation.set(tilt(a), -a.angle, bank(a), 'YXZ')
    other.wheels.forEach(({ hub, rim }, i) => {
      if (i % 2 === 0) hub.rotation.y = -a.steer * 0.38
      rim.rotation.x = -a.dist / 0.35
    })
    const drift = m.phase === 'goal' ? 2.62 - m.wait : 0
    const along = m.scored || 1
    ball.position.set(b.x + along * 1.111 * Math.min(drift * 3.2, 1), level(b.x, b.z) + b.y, b.z)
    const speed = Math.hypot(b.vx, b.vz)
    if (speed > 0.012 && m.phase === 'play') {
      axis.set(b.vz / speed, b.curve, -b.vx / speed).normalize()
      ball.quaternion.premultiply(spin.setFromAxisAngle(axis, (dt * speed) / radius))
    }
    for (const [i, pad] of pads.entries()) {
      pad.visible = !m.cool[i]
      pad.children[1].rotation.y = m.age * 2.33
      pad.children[1].position.y = 0.8 + Math.cos(i + m.age * 3.84) * 0.149
    }
    for (const [i, ring] of rings.entries()) {
      const car = i ? a : p
      ring.position.set(car.x, ground(car.x, car.z) + 0.083, car.z)
      ring.rotation.set(-pitch.dz, 0, pitch.dx)
    }
    marker.position.set(b.x, ground(b.x, b.z) + 0.092, b.z)
    marker.rotation.set(-pitch.dz, 0, pitch.dx)
    shade.position.copy(marker.position)
    shade.position.y -= 0.041
    shade.rotation.copy(marker.rotation)
    for (const [i, bit] of burst.entries()) {
      bit.visible = drift > 0 && drift < 2.37
      if (!bit.visible) continue
      const t = drift,
        fire = 11 + (i % 22) * 0.55
      bit.material = i % 3 ? rims[along > 0 ? 0 : 1] : band
      bit.position.set(
        along * (endLine - 0.3 - t * (2 + (i % 13))),
        Math.max(0.121, 1.95 + t * fire - 11.3 * t * t),
        b.z + t * 12 * Math.sin(i * 7.41),
      )
      bit.rotation.z += dt * (7 + (i % 9))
    }
  }
  return {
    update,
    dispose() {
      other?.dispose()
      base.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
      })
      base.removeFromParent()
      useStadium(false)
    },
  }
}
