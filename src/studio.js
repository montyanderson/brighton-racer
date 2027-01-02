import * as T from 'three'
import { setTrim } from './movingTrim.js'
import { actuate } from './activeWing.js'
import { workshopBay } from './workshopBay.js'

// Compact light tent for the paint reflections. No second renderer or city capture.
function softboxes() {
  const w = 256,
    h = 128,
    pixels = new Uint8Array(w * h * 4)
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / h,
        a = 4 * (i + j * w)
      let band = v < 0.45 ? 0.125 : v < 0.54 ? 0.025 : v < 0.9 ? 0.17 : 0.46
      if ((v > 0.64 && v < 0.76) || (v > 0.53 && v < 0.86 && u % 0.25 < 0.045)) band = 1
      if (v > 0.56 && v < 0.58) band = 0.83
      pixels[a] = band * 243
      pixels[a + 1] = band * 249
      pixels[a + 2] = band * 255
      pixels[a + 3] = 255
    }
  const map = new T.DataTexture(pixels, w, h)
  map.mapping = T.EquirectangularReflectionMapping
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export function studio(renderer, stage, preview) {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(24, 1, 0.1, 250)
  scene.background = new T.Color(0x152731)
  scene.environment = softboxes()
  scene.environmentIntensity = 1.12
  const fitBay = workshopBay(scene)
  const key = new T.DirectionalLight(0xfff2de, 2.58)
  key.position.set(5, 6, -4)
  const rim = new T.DirectionalLight(0xdbecff, 3.65)
  rim.position.set(-3, 3, 4)
  scene.add(key, rim, new T.HemisphereLight(0xf4faff, 0xacb0b2, 1.02))
  let yaw,
    pitch,
    model,
    car,
    drag,
    angle,
    incline,
    dirty,
    previous = 0
  const invalidate = () => (dirty = true)
  const studioMaterials = new Map()
  let mechanism
  function deploy(enabled) {
    mechanism.enabled = enabled
    invalidate()
  }
  function load(vehicle) {
    car = vehicle
    yaw = angle = 0.91
    pitch = incline = 0.235
    fitBay(car.spec)
    model = car.root.clone()
    mechanism = { enabled: !!car.spec.popups, open: 1, wingRise: 0, airBrake: 0 }
    if (car.spec.aero || car.spec.popups) setTrim(model.children[0])
    model.getObjectByName('Seated driver')?.removeFromParent()
    model.getObjectByName('Clocks')?.removeFromParent()
    model.getObjectByName('Bonnet')?.removeFromParent()
    model.visible = true
    model.position.set(0, 0, 0)
    model.rotation.set(0, 0, 0)
    model.children[0].visible = true
    model.children[0].rotation.set(0, 0, 0)
    model.children[0].position.y = 0
    for (const b of car.bags) {
      const idx = car.body.children.indexOf(b)
      if (idx >= 0) model.children[0].children[idx].visible = false
    }
    for (const wheel of car.wheels) {
      const node = model.children[car.root.children.indexOf(wheel.hub)]
      if (node) node.rotation.y = 0
    }
    for (const m of [car.paint, car.glass]) {
      studioMaterials.set(m, [m.envMap, m.envMapIntensity])
      m.envMap = null
      m.envMapIntensity = 1.15
      m.needsUpdate = true
    }
    scene.add(model)
    previous = 0
    invalidate()
  }
  function unload() {
    for (const [m, [env, intensity]] of studioMaterials) {
      m.envMap = env
      m.envMapIntensity = intensity
      m.needsUpdate = true
    }
    studioMaterials.clear()
    model.removeFromParent()
    model = car = drag = null
  }
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
  function orbit(n) {
    angle += n
    invalidate()
  }
  function pose(a) {
    angle += Math.atan2(Math.sin(a - angle), Math.cos(a - angle))
    incline = Math.abs(a - Math.PI / 2) < 0.001 ? 0.128 : 0.235
    invalidate()
  }
  stage.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle, incline }
    stage.setPointerCapture(e.pointerId)
    stage.classList.add('turning')
  }
  stage.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    angle = drag.angle - ((e.clientX - drag.x) * 5.3) / stage.clientWidth
    incline = clamp(drag.incline + ((e.clientY - drag.y) * 1.2) / stage.clientHeight, 0.08, 0.7)
    invalidate()
  }
  stage.onlostpointercapture = () => {
    drag = null
    stage.classList.remove('turning')
  }
  function draw(now) {
    if (!dirty) return
    const dt = Math.min(0.1, (now - previous) * 0.001)
    previous = now
    const ease = matchMedia('(prefers-reduced-motion:reduce)').matches
      ? 1
      : 1 - Math.exp(-dt * (drag ? 28 : 12))
    yaw += (angle - yaw) * ease
    pitch += (incline - pitch) * ease
    dirty = Math.abs(angle - yaw) + Math.abs(incline - pitch) > 0.0008
    const step = ease === 1 ? 1 : dt
    if (car.spec.aero) {
      const goal = +mechanism.enabled
      actuate(mechanism, goal * 2, step)
      setTrim(model.children[0], 1, mechanism.wingRise, mechanism.airBrake)
      dirty ||= mechanism.wingRise !== goal || mechanism.airBrake !== goal
    } else if (car.spec.popups) {
      const goal = +mechanism.enabled
      mechanism.open = clamp(mechanism.open + (goal ? 1 : -1) * step * 2.81, 0, 1)
      setTrim(model.children[0], mechanism.open)
      dirty ||= mechanism.open !== goal
    }
    const rect = stage.getBoundingClientRect(),
      w = rect.width,
      h = rect.height
    if (!w || !h) return
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const bus = car.spec.bus
    const fit = car.spec.bike ? 0.582 : Math.max(0.767, (car.spec.halfLength ?? 2.31) / 2.31)
    const extent = Math.max(
      (bus ? 12.7 : 6.46 * fit) / camera.aspect,
      (bus ? 10.25 : Math.max(4.4 * fit, car.spec.bike ? 2.62 : car.spec.height * 2.18)) +
        Math.max(0, pitch - 0.24) * (bus ? 5 : 4.5 * fit),
    )
    const reach = extent / (2 * Math.tan((camera.fov * Math.PI) / 360))
    const centre = (car.spec.bike ? 0.593 : car.spec.height * 0.5) + extent * 0.035
    camera.position.set(
      Math.sin(yaw) * reach * Math.cos(pitch),
      centre + Math.sin(pitch) * reach,
      -Math.cos(yaw) * reach * Math.cos(pitch),
    )
    camera.lookAt(0, centre, 0)
    const curve = renderer.toneMapping,
      exposure = renderer.toneMappingExposure
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.setViewport(rect.left, innerHeight - rect.bottom, w, h)
    if (preview) preview(scene, camera)
    else renderer.render(scene, camera)
    renderer.setViewport(0, 0, innerWidth, innerHeight)
    renderer.toneMapping = curve
    renderer.toneMappingExposure = exposure
  }
  return { load, unload, pose, orbit, draw, invalidate, deploy }
}
