import * as T from 'three'
import { blob, tile, mesh, canvas } from './art.js'
import { character } from './people.js'
import { illuminated } from './illumination.js'
import { doubles, clamp, advance, hitWindow, swing } from './volleyball.js'

const white = 0xfffbeb,
  blue = 0x1460ba,
  gold = 0xff6420
const kits = [
  [0x724333, 0x23212b, 1.069, false],
  [0xe6aa79, 0x7a3a23, 1.026, true],
  [0xefb88a, 0x644329, 1.04, false],
  [0x965841, 0x242028, 1.073, true],
]
const fabric = illuminated(new T.MeshLambertMaterial())
const ballShape = new T.SphereGeometry(0.116, 26, 16)
let cover
function ballCover() {
  if (!cover) {
    const map = canvas(512, 256, (g, w, h) => {
      g.fillStyle = '#fff9de'
      g.fillRect(0, 0, w, h)
      for (let k = -1; k <= 6; k++) {
        const x = (k * w) / 6
        for (const [width, color] of [
          [w / 6, '#544432'],
          [w / 6 - 2, ['#1157b3', '#fffdf6', '#ffd721'][(k + 6) % 3]],
        ]) {
          g.beginPath()
          g.moveTo(x, 0)
          g.bezierCurveTo(x + 101, h * 0.33, x - 101, h * 0.66, x, h)
          g.strokeStyle = color
          g.lineWidth = width
          g.stroke()
        }
      }
    })
    cover = new T.MeshStandardMaterial({ map, roughness: 0.6, emissiveMap: map, emissive: 0x888888 })
  }
  return cover
}
// The four rigs are always local to one court. Their detached bones
// share the same instancing batches, even during a jump or a dig.
export function sidesOnSand(root, cast) {
  const rigs = kits.map(([skin, hair, scale, bun], i) =>
    character(false, {
      skin,
      hair,
      scale,
      bun,
      shirt: i < 2 ? gold : blue,
      trim: white,
      shorts: i < 2 ? 0x1a294c : 0x232034,
      number: (i % 2) + 1,
    }),
  )
  const bins = new Map()
  for (const rig of rigs)
    for (const p of rig.parts) {
      if (!bins.has(p.geo)) bins.set(p.geo, [])
      bins.get(p.geo).push(p)
    }
  const batches = Array.from(bins, ([geo, parts]) => {
    const obj = new T.InstancedMesh(geo, fabric, parts.length)
    obj.castShadow = cast
    obj.frustumCulled = false
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
    parts.forEach((p, i) => obj.setColorAt(i, p.color))
    root.add(obj)
    return { obj, parts }
  })
  const ball = mesh(root, ballShape, ballCover(), 0, 0, 0)
  const shades = new T.InstancedMesh(tile, blob, 5)
  const shadow = new T.Object3D()
  shades.frustumCulled = false
  root.add(shades)
  function contact(index, p, w, d) {
    shadow.position.set(p.x, 0.043, p.z)
    shadow.scale.set(w, 1, d)
    shadow.updateMatrix()
    shades.setMatrixAt(index, shadow.matrix)
  }
  function update(m, dt) {
    const b = m.ball
    ball.position.set(b.x, b.y, b.z)
    ball.rotation.x += dt * b.vz
    ball.rotation.z -= dt * b.vx
    const radius = 0.414 + Math.min(b.y, 5) * 0.068
    contact(4, b, radius, radius)
    for (let i = 0; i < 4; i++) {
      const p = m.players[i],
        rig = rigs[i],
        { g, limbs, chest, head } = rig
      const dig = p.bend,
        strike = p.hit,
        ready = p.serve
      const cheer = m.phase === 'point' && m.point === p.side ? clamp(Math.sin(m.t * 2.43), 0, 1) : 0
      const height = p.jump * 0.719
      contact(i, p, 0.984 + height * 0.22, 0.727 + height * 0.41)
      rig.animate(Math.hypot(p.vx, p.vz) * dt, dt)
      const yaw = clamp(Math.atan2((p.x - b.x) * p.side, Math.abs(b.z - p.z) + 0.48), -0.918, 0.918)
      const angle = (p.side > 0 ? 0 : Math.PI) + yaw
      g.rotation.y += (angle - g.rotation.y) * (g.userData.started ? 1 - Math.exp(-dt * 16) : 1)
      g.userData.started = true
      g.position.set(p.x, height - dig * 0.141, p.z)
      chest.rotation.x -= 0.085 + 0.287 * dig
      head.rotation.x += clamp((b.y - 0.92) * 0.094, -0.09, 0.347)
      for (const { s, shoulder, elbow, hip, knee, foot } of limbs) {
        const r = s === 1 ? strike : strike * 0.63
        shoulder.rotation.x =
          shoulder.rotation.x * (1 - Math.max(r, ready, p.reach, cheer)) +
          Math.max(cheer * 2.746, r * 2.967, 1.53 * p.reach, ready * 0.919) +
          0.137
        shoulder.rotation.z = s * (0.153 + 0.42 * cheer - 0.37 * Math.max(p.reach, ready))
        elbow.rotation.x = clamp(elbow.rotation.x * (1 - strike) + 0.319 * dig, 0.017, 1.368)
        hip.rotation.x += 0.524 * dig
        knee.rotation.x -= 1.047 * dig + 0.727 * p.jump
        foot.rotation.x += 0.517 * dig
      }
      g.updateMatrixWorld()
    }
    for (const { obj, parts } of batches) {
      for (let i = 0; i < parts.length; i++) obj.setMatrixAt(i, parts[i].node.matrixWorld)
      obj.instanceMatrix.needsUpdate = true
    }
    shades.instanceMatrix.needsUpdate = true
  }
  return update
}

// A pickup game on the centre court ticks only while someone is near.
// Hide it while the player is competing so only one ball needs tracking.
let playing
export function activeCourt(court) {
  playing = court
}
export function pickup(node, site) {
  const court = site.courts[1]
  const root = new T.Group()
  root.position.set(court.u, 0, court.v)
  root.rotation.y = -Math.PI / 2
  node.add(root)
  root.visible = false
  let m,
    update,
    t = 0
  node.userData.update = (p) => {
    const distance = Math.hypot(court.x - p.x, court.z - p.z)
    root.visible = !playing && distance > 9.92 && distance < 65
    if (!root.visible) return
    const now = performance.now() / 1000
    if (now - t < 1 / 25) return
    const dt = Math.min(0.091, now - t)
    t = now
    if (!update) update = sidesOnSand(root, false)
    if (!m || m.phase === 'over') m = doubles(site.hove)
    if (hitWindow(m) && m.duration - m.t < 0.267 && !m.strike) {
      m.aimX = Math.sin(m.t + m.age) * 3.44
      m.aimZ = -5.913 + Math.cos(m.age) * 1.452
      swing(m)
    }
    advance(m, dt, true)
    update(m, dt)
  }
}
