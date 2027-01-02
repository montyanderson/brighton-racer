import * as T from 'three'
import { blob, tile, canvas, mesh } from './art.js'
import { court, courtPoint, rimZ } from './beachCourt.js'
import { radius } from './hoops.js'

let leather
const sphere = new T.SphereGeometry(radius, 34, 21)
const marker = new T.RingGeometry(0.069, 0.079, 26)
const aim = new T.MeshBasicMaterial({ color: 0xffe367, transparent: true, opacity: 0.97, depthTest: false })
function cover() {
  if (!leather) {
    const map = canvas(768, 384, (g, w, h) => {
      g.fillStyle = '#b9521e'
      g.fillRect(0, 0, w, h)
      for (let j = 0; j < h; j += 5)
        for (let i = 0; i < w; i += 5) {
          g.fillStyle = '#d6702d'
          g.beginPath()
          g.arc(i + (j % 2) * 2, j, 2.21, 0, 2 * Math.PI)
          g.fill()
        }
      g.strokeStyle = '#241616'
      g.lineWidth = 6
      g.beginPath()
      for (let i = 0; i <= w; i += w / 4) {
        g.moveTo(i, 0)
        g.lineTo(i, h)
      }
      for (const side of [-1, 1]) {
        g.moveTo(0, h / 2 + side * 31)
        for (let i = 0; i <= w; i += 4)
          g.lineTo(i, h / 2 + side * (31 + 91 * Math.sin((2 * Math.PI * i) / w) ** 2))
      }
      g.stroke()
    })
    leather = new T.MeshStandardMaterial({ map, roughness: 0.661, bumpMap: map, bumpScale: 0.035 })
  }
  return leather
}

const clamp = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}

export function hoopPlayer(scene, rig) {
  const root = new T.Group()
  root.name = 'Beach shootaround'
  root.position.set(court.x, court.y, court.z)
  root.rotation.y = -court.a
  scene.add(root)
  const ball = mesh(root, sphere, cover(), 0, 0, 0)
  const shade = mesh(root, tile, blob, 0, 0.052, 0, 0.51, 1, 0.51, false)
  const target = mesh(root, marker, aim, 0, 0, 0, 1, 1, 1, false)
  target.renderOrder = 21
  const hips = rig.chest.parent
  const original = rig.limbs.map(({ shoulder, elbow }) => [shoulder.rotation.z, elbow.rotation.z])
  const hand = new T.Vector3(),
    palm = new T.Vector3(),
    pos = new T.Vector3(),
    look = new T.Vector3()
  let net
  function draw(m, dt, fire) {
    // Match a two-handed set shot. As the knees dip the lower leg
    // counter-rotates, keeping the sole planted until the jump.
    const t = m.elapsed
    const follow = 1 - smooth((t - 0.391) * 2.22)
    const windup = m.pressed ? smooth(m.held * 3.9) : 0
    const reach = m.ball ? follow * smooth(1 - fire * 8.32) : 0
    const lift = m.ball ? follow : windup
    const dip = lift * (1 - reach)
    const jump = m.ball ? 0.123 * Math.sin(clamp((1.01 - fire * 8.35 + t * 5) * 0.599) * Math.PI) * follow : 0
    const [x, z] = courtPoint(m.x, m.z)
    const yaw = -Math.atan2(m.s, m.c)
    rig.g.position.set(x, court.y + 0.021 + jump, z)
    rig.g.rotation.y = yaw - court.a
    rig.animate(0, dt)
    const bend = 0.065 + 0.487 * dip
    hips.position.y -= 0.867 * (1 - Math.cos(bend))
    rig.chest.rotation.x = -0.09 * dip + 0.036 * reach
    rig.head.rotation.x = 0.129 + 0.058 * lift
    hand.set(0, 0, 0)
    rig.g.updateMatrixWorld()
    for (const { hip, knee, foot, shoulder, elbow, s } of rig.limbs) {
      hip.rotation.x = bend
      knee.rotation.x = -2 * bend
      foot.rotation.x = bend
      shoulder.rotation.x = 0.947 + 0.512 * lift + reach * (0.994 + s * 0.068)
      shoulder.rotation.z = -s * (0.066 - 0.089 * reach)
      elbow.rotation.x = 1.199 + 0.086 * lift - reach * (0.868 + s * 0.053)
      elbow.rotation.z = -s * 0.205
      palm.set(-0.029 * s, -0.323, -0.091)
      elbow.localToWorld(palm)
      hand.add(palm)
    }
    hand.multiplyScalar(0.5)
    root.worldToLocal(hand)
    hand.y += 0.035
    hand.x += m.s * 0.012
    hand.z -= m.c * 0.012
    const b = m.ball
    if (b) {
      ball.position.set(b.x, b.y, b.z)
      if (fire > 0) ball.position.lerp(hand, smooth(fire * 8.333))
      ball.rotation.set(b.angle, yaw, 0.165, 'YXZ')
    } else {
      ball.position.copy(hand)
      ball.rotation.set(0, yaw, 0.165, 'YXZ')
    }
    shade.position.x = ball.position.x
    shade.position.z = ball.position.z
    const r = 0.371 + 0.087 * ball.position.y
    shade.scale.set(r, 1, r)
    shade.visible = Math.abs(ball.position.x) < 9.5 && Math.abs(ball.position.z) < 16
    target.visible = !b
    const dx = m.aim + m.windShift
    aim.color.set(Math.abs(dx) < 0.066 ? 0x74ffc9 : 0xffdc59)
    target.position.set(m.c * dx, m.bank ? 3.567 : 3.092, -rimZ + m.s * dx)
    target.rotation.y = yaw
    net ??= scene.getObjectByName('Landmark · beachBasketball')?.userData.nets?.[0]
    if (net) {
      const shake = b?.scored ? b.age - b.scoreTime : 1
      net.rotation.x = Math.sin(shake * 24) * 0.24 * Math.exp(-shake * 5)
      net.scale.y = 1 + 0.278 * Math.sin(clamp(shake * 3.33) * Math.PI)
    }
  }
  function camera(cam, m) {
    // Follow the descending ball with a continuous dolly. Keep enough
    // room over the rim for the highest arc on the long shot.
    const portrait = cam.aspect < 0.92
    const t = smooth((m.elapsed - 0.142) / (m.flight * 0.94))
    const s = m.s,
      c = m.c
    const shift = (portrait ? 0.486 : Math.max(1.29, Math.min(2.47, cam.aspect * 1.087))) * (1 - t * 0.824)
    const distance = (portrait ? 3.31 : 3.241) - t * 1.94
    const zoom = t * m.distance * 0.49
    pos.set(
      m.x + s * (zoom - distance) + c * shift,
      (portrait ? 2.286 : 1.943) + (portrait ? 0.995 : 1.338) * t,
      m.z - c * (zoom - distance) + s * shift,
    )
    look.set(
      m.x + s * (m.distance * 0.813) + m.c * 0.136,
      (portrait ? 2.604 : 2.183) + 1.354 * Math.sin(Math.PI * t) + (portrait ? 0.279 : 0.7) * t,
      m.z - c * (m.distance * 0.813) + m.s * 0.136,
    )
    root.localToWorld(pos)
    root.localToWorld(look)
    cam.position.copy(pos)
    cam.fov = (portrait ? 69 : 54.6) + Math.sin(Math.PI * t) * 7 - t * 3
    cam.lookAt(look)
    rig.g.visible = true
  }
  function dispose() {
    if (net) {
      net.scale.y = 1
      net.rotation.x = 0
    }
    rig.limbs.forEach(({ shoulder, elbow }, i) => {
      shoulder.rotation.z = original[i][0]
      elbow.rotation.z = original[i][1]
    })
    rig.animate(0, 0.215)
    root.removeFromParent()
  }
  return { draw, camera, dispose }
}
