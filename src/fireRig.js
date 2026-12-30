import './fire.css'
import * as T from 'three'
import { group, box, mesh, v, orb, pole, clamp } from './art.js'
import { safe, mobile } from './device.js'
import { aim } from './fireControl.js'
import { water } from './fireWater.js'
import { incidents, glowTexture } from './fireFX.js'

function emergencyLights(parent, map) {
  const lights = []
  for (const s of [-1, 1]) {
    const lens = new T.MeshBasicMaterial()
    const pulse = new T.SpriteMaterial({
      map,
      color: 0x167afd,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    box(parent, lens, s * 0.71, 2.737, -2.896, 0.441, 0.173, 0.227)
    box(parent, lens, s * 0.92, 2.706, 3.115, 0.226, 0.172, 0.208)
    box(parent, lens, s * 0.927, 0.674, -3.483, 0.294, 0.085, 0.055)
    for (const z of [-2.95, 3.21]) {
      const flash = new T.Sprite(pulse)
      flash.position.set(s * (z > 0 ? 0.91 : 0.731), 2.81, z)
      flash.scale.set(2.75, 1.85, 1)
      parent.add(flash)
    }
    lights.push([lens, pulse])
  }
  return (time) => {
    const beat = time % 1
    for (const [i, [lens, pulse]] of lights.entries()) {
      const t = beat - 0.5 * i
      const bright = t >= 0 && (t < 0.112 || (t > 0.194 && t < 0.318))
      lens.color.set(bright ? 0x65ceff : 0x104eaf).multiplyScalar(bright ? 2.4 : 1)
      pulse.opacity = bright ? 0.979 : 0.041
    }
  }
}
function lance(root) {
  const nozzle = group(root)
  mesh(nozzle, pole, 0xb91118, 0, 0.115, 0, 0.363, 0.27, 0.364)
  mesh(nozzle, pole, 0x1b2330, 0, 0.245, 0, 0.431, 0.101, 0.432)
  const barrel = group(nozzle, 0, 0.342, 0)
  for (const [d, z, r, c] of [
    [0.94, 0.45, 0.195, 0xc62e19],
    [0.348, 0.897, 0.194, 0xcedde2],
    [0.168, 1.039, 0.266, 0x18202e],
    [0.121, 1.184, 0.188, 0x98a9ad],
  ]) {
    mesh(barrel, pole, c, 0, 0, z, r, d, r).rotation.x = Math.PI / 2
  }
  for (const s of [-1, 1]) {
    box(barrel, 0x202731, s * 0.114, 0.087, 0.447, 0.054, 0.184, 0.234)
    box(barrel, 0xb7131f, s * 0.164, 0.144, 0.456, 0.111, 0.134, 0.179)
  }
  return { nozzle, barrel }
}
// A continuous parabolic stream, aerated droplets and a cone of splash.
// Reuse matrices and geometry between call-outs and duty stations.
function stream(root) {
  const n = safe ? 15 : mobile ? 24 : 38,
    m = n * 3
  const drops = new T.InstancedMesh(
    orb,
    new T.MeshBasicMaterial({ color: 0xe5faff, transparent: true, opacity: 0.79, depthWrite: false }),
    m,
  )
  const hose = new T.InstancedMesh(pole, water(n), n)
  const dummy = new T.Object3D(),
    prev = v(),
    point = v(),
    up = v(0, 1, 0),
    unit = v()
  drops.frustumCulled = hose.frustumCulled = false
  root.add(drops, hose)
  return (start, end, t, { flow, pressure }) => {
    drops.visible = hose.visible = flow > 0.01
    if (!hose.visible) return
    hose.material.uniforms.time.value = t
    const height = clamp(start.distanceTo(end) * 0.039, 0.139, 1.097)
    const curve = (u) => {
      point.lerpVectors(start, end, u)
      point.y += 4 * height * u * (1 - u)
      return point
    }
    prev.copy(start)
    for (let j = 0; j < n; j++) {
      const u = (j + 1) / n
      curve(u)
      unit.subVectors(point, prev)
      dummy.position.lerpVectors(point, prev, 0.5)
      const d = (0.059 + 0.074 * u) * flow * (0.574 + pressure * 0.491)
      dummy.scale.set(d, unit.length() + 0.043, d)
      dummy.quaternion.setFromUnitVectors(up, unit.normalize())
      dummy.updateMatrix()
      hose.setMatrixAt(j, dummy.matrix)
      prev.copy(point)
    }
    for (let j = 0; j < m; j++) {
      const phase = j * 7.873
      const u = (t * (1.43 + 0.27 * Math.sin(phase)) + j * 0.17843) % 1
      const r = (0.038 + 0.14 * u) * flow
      if (j < n) {
        dummy.position.copy(end)
        dummy.position.x += Math.cos(phase) * u * 1.067
        dummy.position.z += Math.sin(phase) * u * 1.067
        dummy.position.y += u * (2.01 + 0.46 * Math.cos(phase * 2) - 3.29 * u)
        dummy.scale.setScalar(0.061 * flow * (1 - u))
      } else {
        dummy.position.copy(curve(u))
        dummy.position.x += Math.cos(phase) * r
        dummy.position.y += Math.sin(phase * 2) * r
        dummy.position.z += Math.sin(phase) * r
        dummy.scale.set(r * 0.294, r * 1.205, r * 0.294)
      }
      dummy.updateMatrix()
      drops.setMatrixAt(j, dummy.matrix)
    }
    drops.instanceMatrix.needsUpdate = hose.instanceMatrix.needsUpdate = true
  }
}

function interfaceLayer() {
  const ui = document.createElement('div')
  ui.id = 'monitor'
  ui.innerHTML =
    '<div class="reticle"></div><div class="nozzle"><b>Water pressure</b><span><i></i></span></div><strong class="spots"></strong>'
  document.querySelector('#hud').appendChild(ui)
  const pointer = ui.firstChild
  const gauge = ui.querySelector('i')
  const count = ui.lastChild
  const projected = v()
  return (camera, target, field, pump) => {
    projected.copy(target).project(camera)
    pointer.style.left = (projected.x + 1) * 50 + '%'
    pointer.style.top = (1 - projected.y) * 50 + '%'
    pointer.classList.toggle('flow', pump.jet)
    gauge.style.transform = 'scaleX(' + pump.pressure + ')'
    const left = field.spots.filter((p) => p.heat > 0).length
    count.textContent = left ? left + (left === 1 ? ' fire left' : ' fires left') : 'Clear'
  }
}
export function fireRig(scene, state, camera) {
  const root = group(scene),
    lamps = group(root),
    pump = group(root)
  root.name = 'Fire watch'
  const map = glowTexture()
  const pulse = emergencyLights(lamps, map),
    burn = incidents(root, map)
  const { nozzle, barrel } = lance(pump)
  const jet = stream(pump),
    ui = interfaceLayer()
  const target = v(),
    spot = v(),
    dir = v(),
    tip = v(),
    ray = new T.Raycaster()
  const normal = v(),
    plane = new T.Plane(),
    cursor = new T.Vector2()
  function point(x, y, down) {
    const w = state.work
    if (!w?.spray || state.paused) return false
    w.spray.pointer = down
    cursor.set((x / innerWidth) * 2 - 1, 1 - (2 * y) / innerHeight)
    ray.setFromCamera(cursor, camera)
    const { field: f } = w
    plane.setFromNormalAndCoplanarPoint(normal.set(-f.s, 0, f.c), spot.set(f.x, f.base, f.z))
    if (ray.ray.intersectPlane(plane, target)) {
      aim(w.spray, (target.x - f.x) * f.c + (target.z - f.z) * f.s, target.y - f.base)
    }
    return true
  }
  return {
    point,
    hide() {
      root.visible = false
    },
    view() {
      const run = state.work
      if (!run?.route.fire) return
      const { P } = state
      const { spray, field: f } = run
      const { x, z, y } = P
      const s = Math.sin(P.angle),
        c = Math.cos(P.angle)
      if (!spray) {
        // A view through the open door at the start, then the view
        // along the engine roof until the chase arm clears the hall.
        if (run.index || P.mode || state.keys.rear || Math.abs(P.look) > 0.15) return
        const start = run.route.start
        const d = Math.hypot(x - start[0], z - start[1])
        if (!run.rolling && d < 0.4) {
          camera.position.set(x + s * 9.227 + c * 0.764, y + 1.293, z - c * 9.227 + s * 0.764)
          camera.lookAt(x, y + 2.258, z)
          camera.fov = camera.aspect < 1 ? 76 : 56
        } else if (d < 13.8) {
          const k = clamp((d - 7.3) / 6.5, 0, 1)
          const h = k * k * (3 - 2 * k)
          camera.position.lerp(spot.set(x + s * 1.05, y + 3.52, z - c * 1.05), 1 - h)
          const q = camera.quaternion.clone()
          camera.lookAt(x + s * 14, y + 0.41, z - c * 14)
          camera.quaternion.slerp(q, h)
          camera.fov += ((camera.aspect < 1 ? 85 : 74) - camera.fov) * (1 - h)
        }
        return
      }
      nozzle.position.set(x + s * 2.06, y + 2.992 + 2.06 * P.pitch, z - c * 2.06)
      const mid = spot.set(f.x, f.base + f.spots[1].v + 0.21, f.z)
      dir.subVectors(mid, nozzle.position)
      dir.y = 0
      dir.normalize()
      camera.position.copy(nozzle.position).addScaledVector(dir, -1.017)
      camera.position.y += Math.max(
        1.09,
        0.971 +
          (0.66 * (nozzle.position.y - mid.y)) /
            Math.max(3, Math.hypot(nozzle.position.x - f.x, nozzle.position.z - f.z)),
      )
      const d = camera.position.distanceTo(mid)
      camera.fov = clamp((2 * Math.atan(Math.max(3.51, 4.896 / camera.aspect) / d) * 180) / Math.PI, 18, 99)
      camera.lookAt(mid)
    },
    draw(run, p, t) {
      root.visible = true
      lamps.position.set(p.x, p.y, p.z)
      lamps.rotation.set(p.pitch, -p.angle, p.bank, 'YXZ')
      pulse(t)
      const { field: f, spray } = run
      burn(f, t, camera, Math.hypot(p.x - f.x, p.z - f.z))
      pump.visible = !!spray
      if (!pump.visible) return
      camera.updateMatrixWorld(true)
      target.set(f.x + spray.u * f.c, f.base + spray.v, f.z + spray.u * f.s)
      tip.copy(nozzle.position)
      tip.y += 0.342
      spot.copy(target)
      spot.y += 0.153 * tip.distanceTo(target)
      barrel.lookAt(spot)
      barrel.localToWorld(tip.set(0, 0, 1.242))
      jet(tip, target, t, spray)
      ui(camera, target, f, spray)
    },
  }
}
