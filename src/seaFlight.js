import { seaplaneKind } from '../worker/vehicles.mjs'
import * as T from 'three'
import { mesh, group, box, pole, orb, canvas, clamp, tau } from './art.js'
import { batch, beam } from './aircraftKit.js'
import { mobile, safe } from './device.js'
import { swell } from './surface.js'
import { kestrel } from './kestrel.js'
import { ports } from './seaports.js'

// The floater and the beach board are local to the launch spot. Do not
// build an aircraft or its livery when starting elsewhere on a phone.
export function beachFlights(scene, state, ground) {
  let spot, craft, board, prior
  return (f, wet) => {
    // Only one berth can be in range. Reposition the same aircraft,
    // board and label when the player travels along the coast.
    let mooring
    if (!state.ride?.flight?.plan.plane)
      for (const p of ports)
        if (Math.abs(f.x - p.x) < (mobile ? 205 : 408) && Math.abs(f.z - p.z) < (mobile ? 225 : 510)) {
          mooring = p
          break
        }
    if (!mooring) {
      if (spot) spot.visible = false
      return
    }
    if (!spot) {
      spot = group(scene)
      craft = kestrel()
      spot.add(craft)
      board = group(spot)
      board.rotation.y = -0.18
      for (const s of [-1, 1]) mesh(board, pole, 0x324253, s * 0.79, 0.87, 0, 0.082, 2.37, 0.082)
      box(board, 0xffad25, 0, 1.527, 0, 2.21, 1.13, 0.088)
      const face = new T.MeshBasicMaterial({
        map: canvas(512, 256, (g) => {
          g.fillStyle = '#152c40'
          g.fillRect(0, 0, 512, 256)
          g.fillStyle = '#ffb718'
          g.fillRect(0, 0, 512, 12)
          g.textAlign = 'center'
          g.font = '900 46px Arial'
          g.fillText('BRIGHTON & HOVE', 256, 70, 482)
          g.fillStyle = '#fff5e0'
          g.font = '900 85px Arial'
          g.fillText('SEAPLANE', 256, 155, 482)
          g.fillStyle = '#ffb718'
          g.font = 'bold 43px Arial'
          g.fillText('FLIGHTS   ↓', 256, 224)
        }),
      })
      const panel = new T.PlaneGeometry(2.14, 1.063)
      for (const s of [-1, 1])
        mesh(board, panel, face, 0, 1.527, s * 0.046, 1, 1, 1, false).rotation.y = s === 1 ? 0 : Math.PI
    }
    if (prior !== mooring) {
      prior = mooring
      const [x, z] = mooring.boarding
      board.position.set(x - 2.45, ground(x - 2.45, z), z)
    }
    spot.visible = true
    // Do not stack a second airframe underneath a pilot at the berth.
    craft.visible = true
    for (const b of state.peers.values())
      if (b.kind === seaplaneKind && Math.hypot(b.x - mooring.x, b.z - mooring.z, b.y - mooring.y) < 10)
        craft.visible = false
    const { x, z } = mooring,
      t = state.time
    craft.position.set(x, swell(x, z, t, wet), z)
    craft.rotation.set(0.032 * Math.sin(1.7 * t), -mooring.angle, 0.034 * Math.cos(1.2 * t), 'YXZ')
    craft.fly(0.39, 0, t, 0)
    return craft.visible ? craft : null
  }
}

// A light spray from each float. The longer prop wash is drawn in the
// ocean shader, so a curved wake survives the transition into the air.
export function floatSpray(holder) {
  const count = safe ? 32 : mobile ? 52 : 110
  const mist = new T.MeshBasicMaterial({
    color: 0xf4fcff,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  })
  const spray = new T.InstancedMesh(orb, mist, count)
  const transform = new T.Object3D()
  spray.instanceMatrix.setUsage(T.DynamicDrawUsage)
  spray.frustumCulled = false
  holder.add(spray)
  return {
    draw(p, t) {
      const amount = p.landed ? clamp(p.speed * 0.047, 0, 1) : 0
      spray.visible = amount > 0.02
      if (!spray.visible) return
      spray.position.set(p.x, p.y, p.z)
      spray.rotation.y = -p.angle
      for (let j = 0; j < count; j++) {
        const side = j % 2 ? 1 : -1,
          u = (t * (1.751 + 0.394 * (j % 4)) + j * 0.618) % 1
        const force = (0.74 + 0.3 * Math.sin(j * 9.3)) * amount * (1 + p.touchdown * 0.8)
        const r = force * (0.056 + (1 - u) * 0.271) * (1.06 + 0.29 * Math.cos(j * 7))
        transform.position.set(
          side * (1.461 + force * u * 2.5),
          4 * u * (1 - u) * force * 0.91 - 0.076,
          u * p.speed * 0.574 - 0.51,
        )
        transform.scale.set(r, r * 0.67, r * 2.12)
        transform.rotation.x = u * 0.81 - 0.28
        transform.updateMatrix()
        spray.setMatrixAt(j, transform.matrix)
      }
      spray.instanceMatrix.needsUpdate = true
    },
    dispose() {
      spray.dispose()
      mist.dispose()
    },
  }
}

export function landingZone(holder) {
  const marker = new T.MeshBasicMaterial({
    color: 0xffc83e,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  })
  const rim = new T.RingGeometry(0.971, 1, 96)
  const zone = mesh(holder, rim, marker, 0, 0, 0, 1, 1, 1, false)
  zone.rotation.x = -Math.PI / 2
  zone.visible = false
  const marks = group(holder)
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20
    mesh(marks, orb, 0xff7017, Math.cos(a), 0, Math.sin(a), 0.021, 2.14, 0.021)
    mesh(marks, pole, 0xffefdc, Math.cos(a), 0.11, Math.sin(a), 0.022, 0.6, 0.022)
  }
  batch(marks)
  return {
    draw(run, t) {
      const free = run.plan.mode === 'free'
      const home = run.near === run.origin
      const target = free ? run.current || run.near : run.stage === 'mail' ? run.current : run.plan.landing
      const ready = run.stage === 'mail' && (run.drop || run.window === 'ready')
      marker.color.setHex(free ? 0x81e8ff : ready ? 0x71ffbe : 0xffc83e)
      marker.opacity = free ? (run.ashore ? 0.19 : 0.64) : 0.84
      marks.visible = zone.visible =
        (free && !!target && (run.current ? run.reach < 820 : !home || (run.p.started && !run.ashore))) ||
        run.stage === 'mail' ||
        run.stage === 'landing' ||
        (run.stage === 'gates' && run.index >= run.plan.route.length - 3)
      if (!marks.visible) return
      zone.position.set(target.x, target.y + 0.54, target.z)
      zone.scale.set(target.r, target.r, 1)
      marks.position.set(target.x, target.y + 0.29 * Math.sin(t * 2), target.z)
      marks.scale.set(target.r, 1, target.r)
    },
    dispose() {
      rim.dispose()
      marker.dispose()
      marks.children[0].geometry.dispose()
    },
  }
}

let instruments
function cockpit() {
  const root = new T.Group(),
    body = group(root)
  const black = 0x18232d,
    metal = 0x6c7a82,
    leather = 0x14202a
  box(body, leather, 0, -0.483, -0.719, 2.43, 0.519, 0.192)
  box(body, 0xf0a525, 0, -0.229, -1.34, 1.136, 0.084, 1.333)
  box(body, black, 0, -0.222, -0.729, 2.27, 0.037, 0.228)
  for (const side of [-1, 1]) {
    beam(body, black, side * 0.765, -0.27, -0.717, side * 0.529, 0.572, -0.782, 0.056)
    beam(body, metal, side * 0.74, -0.26, -0.706, side * 0.51, 0.563, -0.771, 0.016)
    beam(body, 0xe99c1a, side * 0.807, -0.24, -0.696, side * 0.56, 0.581, -0.763, 0.045)
  }
  beam(body, black, -0.541, -0.213, -0.884, -0.514, 0.775, -1.014, 0.022)
  beam(body, black, 0.541, -0.213, -0.884, 0.514, 0.775, -1.014, 0.022)
  box(body, black, 0, -0.224, -1.33, 0.152, 0.096, 1.258)
  box(body, 0x31404a, 0, -0.201, -0.977, 0.242, 0.081, 0.092)
  batch(body)
  const dials = group(root)
  const face = canvas(768, 256, (g) => {
    g.fillStyle = '#17232c'
    g.fillRect(0, 0, 768, 256)
    for (let i = 0; i < 3; i++) {
      g.save()
      g.translate(i * 256 + 128, 128)
      g.beginPath()
      g.arc(0, 0, 116, 0, tau)
      g.strokeStyle = '#889ba0'
      g.lineWidth = 8
      g.stroke()
      g.fillStyle = '#0a141e'
      g.fill()
      g.textAlign = 'center'
      g.font = 'bold 23px Arial'
      g.fillStyle = '#dbe4d3'
      g.fillText(['MPH', 'ALT', 'RPM'][i], 0, 55)
      for (let j = 0; j <= 32; j++) {
        g.save()
        g.rotate((j / 32 - 0.5) * 4.8)
        g.fillStyle = j > 28 ? '#ff8051' : '#fffad6'
        g.fillRect(-2, -101, 4, j % 4 ? 9 : 21)
        if (!(j % 8)) {
          g.translate(0, -64)
          g.rotate(-(j / 32 - 0.5) * 4.8)
          g.fillText(String(j * [5, 10, 1][i]), 0, 8)
        }
        g.restore()
      }
      g.restore()
    }
  })
  mesh(
    dials,
    new T.PlaneGeometry(0.542, 0.181),
    new T.MeshBasicMaterial({ map: face }),
    0,
    -0.327,
    -0.618,
    1,
    1,
    1,
    false,
  )
  const red = new T.MeshBasicMaterial({ color: 0xff704a })
  for (let i = 0; i < 3; i++) {
    const axle = group(dials, (i - 1) * 0.181, -0.327, -0.607)
    box(axle, red, 0, 0.029, 0, 0.0056, 0.082, 0.005, false)
  }
  return root
}
export function cockpitView(parent) {
  let model
  return (cam, p, visible) => {
    if (!visible) {
      if (model) model.visible = false
      return
    }
    if (!model) {
      model = (instruments ??= cockpit()).clone()
      parent.add(model)
    }
    model.visible = true
    model.position.copy(cam.position)
    model.quaternion.copy(cam.quaternion)
    const scale = Math.min(1, cam.aspect * 1.03)
    const dials = model.children[1]
    dials.scale.set(scale, scale, 1)
    dials.position.y = -0.196 * (1 - scale)
    model.translateY(0.158 * (1 - scale))
    const [, speed, alt, rpm] = model.children[1].children
    speed.rotation.z = 2.4 - 4.8 * clamp((p.speed * 2.237) / 160, 0, 1)
    alt.rotation.z = 2.4 - 4.8 * clamp((p.y + 9.16) / 320, 0, 1)
    rpm.rotation.z = 2.4 - p.rotor * 4.8
  }
}
