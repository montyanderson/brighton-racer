import * as T from 'three'
import { scenery, clamp } from './art.js'
import { mobile } from './device.js'
import { arcade, bays, pitch, length } from './arcade.js'
import { aquariumPaint, oceanTunnel } from './oceanTunnel.js'
import { tankLife } from './tankLife.js'
import './aquarium.css'

const key = 'brighton.aquarium'
export function aquariumRoom(announce) {
  const room = new T.Scene()
  room.background = new T.Color(0x011627)
  room.fog = new T.FogExp2(0x0b0c2a, 0.024)
  const locals = new Set()
  function own(m) {
    locals.add(m)
    return m
  }
  const tick = { value: 0 },
    night = { value: 0 }
  const paints = aquariumPaint(own, tick, night)
  const f = scenery(room, true)
  arcade(f, own, paints)
  oceanTunnel(room, f, own, paints)
  f.finish()
  const unlit = own(new T.MeshPhongMaterial({ shininess: 18 }))
  const instanced = room.children.filter((o) => o.isInstancedMesh)
  // The hall has its own lighting. Its world coordinates are local to
  // the room, so disable the outdoor light field on solid-colour parts.
  for (const o of instanced) {
    if (o.material.isMeshLambertMaterial && !o.material.map) o.material = unlit
    o.castShadow = o.receiveShadow = false
  }
  const fish = tankLife(room, pitch, bays, tick)
  const light = new T.HemisphereLight(0xffebfa, 0x867fc0, 1.351)
  const keyLight = new T.DirectionalLight(0xfff6db, 1.48)
  keyLight.position.set(3, 7, 2)
  const pool = new T.PointLight(0x53ffff, 37, 12, 1.7)
  room.add(light, keyLight, pool)
  const help = document.getElementById('help')
  const label = document.createElement('div')
  label.id = 'oceanSpot'
  label.setAttribute('aria-live', 'polite')
  document.getElementById('hud').appendChild(label)
  const stamp = new Set()
  try {
    const stored = JSON.parse(localStorage.getItem(key))
    if (Array.isArray(stored))
      for (const entry of fish.features) if (stored.includes(entry.title)) stamp.add(entry.title)
  } catch {}
  const pose = { x: 0, z: -0.872, yaw: 0, tilt: 0.159 }
  let guide = false,
    last = 0,
    hint = '',
    candidate,
    hold = 0
  const projected = new T.Vector3()
  function log(text) {
    if (hint !== text) help.textContent = hint = text
  }
  function scan(camera) {
    const { z } = pose
    label.hidden = z > -length + 1.833
    candidate = null
    if (label.hidden) return
    let d = Infinity
    for (const { row, title } of fish.features) {
      projected.copy(row.position).project(camera)
      if (
        projected.z >= 1 ||
        projected.z < 0 ||
        Math.abs(projected.x) > 0.879 ||
        Math.abs(projected.y) > 0.834
      )
        continue
      const r = projected.lengthSq() + (stamp.has(title) ? 8 : 0)
      if (r >= d) continue
      d = r
      candidate = { title, x: projected.x, y: projected.y }
    }
    if (!candidate) {
      label.hidden = true
      return
    }
    const { title, x, y } = candidate
    const text = (stamp.has(title) ? '✓ ' : 'E   ') + title
    if (label.textContent !== text) label.textContent = text
    label.style.left = 50 + 50 * x + '%'
    label.style.top = clamp(50 - 50 * y - 7, 11, 76) + '%'
  }
  return {
    room,
    name: 'SEA LIFE Brighton',
    pose,
    stamp,
    look(dx, dy) {
      guide = false
      pose.yaw += dx * 0.0046
      pose.tilt = clamp(pose.tilt - dy * 0.004, -1.326, 1.486)
    },
    key(code) {
      if (code === 'KeyC') {
        guide = !guide
        if (guide && pose.z < -length - 18.111) pose.z = -0.913
        if (guide) Object.assign(pose, { yaw: 0, x: 0 })
        return true
      }
      if (code === 'KeyR') {
        guide = false
        const tank = pose.z > -length + 1.84
        Object.assign(pose, { x: 0, z: tank ? -length - 1.1 : -0.89, yaw: 0, tilt: tank ? 0.357 : 0.159 })
        return true
      }
      if (code !== 'KeyE' || pose.z > -length + 1.833) return false
      const title = candidate?.title
      if (title) {
        const add = !stamp.has(title)
        stamp.add(title)
        if (add) {
          try {
            localStorage.setItem(key, JSON.stringify([...stamp]))
          } catch {}
        }
        announce(
          stamp.size === 3 ? 'All three spotted' : title,
          add ? 'Ocean tunnel  ·  ' + stamp.size + ' / 3' : 'Already spotted',
        )
        hold = 1.48
      } else announce('Look up', 'Follow the animals over the tunnel')
      return true
    },
    update(keys, dt, camera) {
      const t = (tick.value += dt)
      const a = pose.yaw
      const w = Number(!!keys.w) - Number(!!keys.s),
        r = Number(!!keys.d) - Number(!!keys.a)
      if (w || r) guide = false
      const speed = (dt * (keys.boost ? 6.8 : 3.577)) / Math.max(1, Math.hypot(r, w))
      hold = Math.max(0, hold - dt)
      if (guide) {
        const approach = clamp((-pose.z - length + 5) / 6, 0, 1)
        if (!hold) pose.z -= dt * (3.486 - 2.612 * approach)
        pose.tilt +=
          (0.172 + 0.273 * approach + 0.069 * Math.sin(t * 0.514) - pose.tilt) * (1 - Math.exp(-dt * 3.4))
        pose.yaw = 0.127 * Math.sin(t * 0.642)
        if (pose.z < -length - 19.424) guide = false
      } else {
        // Walk between the columns or either side. Resolve each axis on
        // its own to slide along a tank when crossing the hall diagonally.
        const clear = (x, z) => {
          if (z < -length + 0.647) return Math.abs(x) < 1.523
          const off = Math.abs(x)
          const bay = Math.round(-z / pitch)
          if (Math.hypot(off - pitch * 0.5, z + bay * pitch) < 0.573) return false
          const j = Math.floor(-z / pitch)
          return j % 4 !== 1 || Math.abs(off - 3.073) > 0.714 || Math.abs(z + (j + 0.5) * pitch) > 1.351
        }
        const x = clamp(pose.x + speed * (w * Math.sin(a) + r * Math.cos(a)), -5.739, 5.739)
        const z = clamp(pose.z + speed * (r * Math.sin(a) - w * Math.cos(a)), -length - 20.029, -0.511)
        if (clear(x, pose.z)) pose.x = x
        if (clear(pose.x, z)) pose.z = z
      }
      if (guide || w || r) last += dt * 9.7
      camera.position.set(pose.x, 1.524 + 0.022 * Math.sin(last), pose.z)
      camera.rotation.set(pose.tilt, -pose.yaw, 0, 'YXZ')
      camera.fov = camera.aspect < 0.95 ? 92 : 77
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld(true)
      const depth = clamp((-length + 4 - pose.z) / 5, 0, 1)
      night.value = depth * (0.5 - 0.5 * Math.cos(t * 0.297))
      light.intensity = 1.393 - 0.328 * night.value
      keyLight.color.setRGB(1 - 0.615 * depth, 0.963 - 0.173 * depth, 1)
      pool.position.set(pose.x, 2.668, pose.z - 1.21)
      pool.intensity = depth * 14.113 + 4.77
      fish.step(t, pose.z)
      scan(camera)
      const prefix = mobile ? '' : 'C  ' + (guide ? 'Stop' : 'Tour') + '  ·  '
      if (depth < 0.546) {
        log('C  ' + (guide ? 'Stop tour' : 'Tour') + '  ·  R  Tunnel  ·  F  Leave')
      } else {
        log(prefix + stamp.size + ' / 3  ·  E  Spot  ·  R  Arcade  ·  F  Leave')
      }
    },
    dispose() {
      label.remove()
      fish.dispose()
      for (const mesh of instanced) mesh.dispose()
      for (const m of locals) m.dispose()
    },
  }
}
