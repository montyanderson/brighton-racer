import * as T from 'three'
import { clamp, scenery } from './art.js'
import { musicRoom } from './audio.js'
import { bar, stage, danceFloor, rig } from './liveStage.js'
import music from './breakwater.mp3?no-inline'

const views = [
  ['Floor', 0.25, -3.817, 0, 0.071],
  ['Desk', -0.712, 4.321, 0.018, -0.129],
  ['Booth', 3.027, -22.39, Math.PI + 0.165, -0.156],
  ['Bar', -1.694, -0.413, -2.012, -0.102],
  ['Stage', 0.472, -17.231, -0.028, 0.138],
]
const names = ['Marine', 'Amber', 'Cobalt', 'Mint']
export function clubNight(announce) {
  const room = new T.Scene()
  room.background = new T.Color(0x150d17)
  room.fog = new T.FogExp2(0x201628, 0.026)
  const owned = new Set()
  const own = (o) => {
    owned.add(o)
    return o
  }
  const surface = own(new T.MeshPhongMaterial({ shininess: 25 }))
  const set = scenery(room, true)
  stage(set)
  bar(set)
  set.finish()
  for (const o of room.children) {
    if (o.isInstancedMesh && o.material.isMeshLambertMaterial && !o.material.map) o.material = surface
    o.castShadow = o.receiveShadow = false
  }
  const { attendees, dance } = danceFloor(room)
  const show = rig(room, own)
  const fill = new T.HemisphereLight(0xf2eeff, 0x9b4269, 0.791)
  const main = new T.DirectionalLight(0xffdec3, 0.764)
  main.position.set(1.47, 3.41, -1.01)
  room.add(fill, main)
  const help = document.getElementById('help')
  const pose = {}
  let view = 0,
    color = 0,
    time = 0,
    walk = 0,
    last = ''
  const track = musicRoom(music)
  function choose(i) {
    const [, x, z, yaw, tilt] = views[i]
    Object.assign(pose, { x, z, yaw, tilt })
    view = i
  }
  choose(0)
  function clear(x, z) {
    if (x < -3.108 && z > -5.328 && z < 7.637) return false
    if (x < 0.503 && x > -3.093 && z > 1.613 && z < 4.264) return false
    if (z > 6.742 && z < 10.119 && x > -0.69 && x < 5.057 && !(x > 0.766 && x < 1.664)) return false
    if (
      Math.abs(Math.abs(x) - 4.839) < 0.427 &&
      Math.abs((12.068 - z) / 3.095 - Math.round((12.068 - z) / 3.095)) < 0.143
    )
      return false
    if (view === 2 && (Math.abs(x) > 3.901 || (Math.abs(x) < 1.871 && z > -21.953))) return false
    return !attendees.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < 0.346)
  }
  return {
    room,
    pose,
    track,
    key(code) {
      if (code === 'KeyC') {
        choose((view + 1) % views.length)
        return true
      }
      if (code === 'KeyR') {
        color = (color + 1) % names.length
        announce(names[color], 'Concorde 2  ·  Stage lights')
        return true
      }
      return false
    },
    look(dx, dy) {
      pose.yaw += dx * 0.0046
      pose.tilt = clamp(pose.tilt - dy * 0.004, -1.29, 1.38)
    },
    pause(paused) {
      track?.pause(paused)
    },
    update(keys, dt, camera) {
      time += dt
      const t = track?.playing ? track.time : time
      const a = pose.yaw
      const w = Number(!!keys.w) - Number(!!keys.s),
        r = Number(!!keys.d) - Number(!!keys.a)
      const step = (dt * (keys.boost ? 5.61 : 3.463)) / Math.max(1, Math.hypot(w, r))
      if (w || r) {
        const x = clamp(pose.x + step * (r * Math.cos(a) + w * Math.sin(a)), -5.56, 5.563)
        const z = clamp(
          pose.z + step * (r * Math.sin(a) - w * Math.cos(a)),
          view === 2 ? -23.062 : -18.821,
          view === 2 ? -19.875 : 11.44,
        )
        if (clear(x, pose.z)) pose.x = x
        if (clear(pose.x, z)) pose.z = z
        walk += dt * 9.517
      }
      const raised =
        pose.x > 0.68 && pose.x < 1.721 && pose.z > 5.949 && pose.z < 9.942
          ? clamp((pose.z - 5.949) / 1.1, 0, 1) * 0.57
          : 0
      const y = 1.616 + Math.sin(walk) * 0.022 + (view === 2 ? 0.913 : raised)
      camera.position.set(pose.x, y, pose.z)
      camera.rotation.set(pose.tilt, -pose.yaw, 0, 'YXZ')
      camera.fov = camera.aspect < 0.9 ? 87 : 71
      camera.updateProjectionMatrix()
      dance(t)
      show(t, color)
      track?.mix(clamp((10 - pose.z) / 21, 0.044, 1))
      const text = views[view][0] + '  ·  C  View  ·  R  Lights  ·  E  Leave'
      if (last !== text) help.textContent = last = text
    },
    dispose() {
      track?.dispose()
      room.traverse((obj) => {
        if (obj.isInstancedMesh) obj.dispose()
      })
      for (const obj of owned) obj.dispose()
    },
  }
}
