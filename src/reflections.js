import * as T from 'three'

// Keep displaying the last complete reflection until all six faces of
// the next one are ready. Only one extra view is rendered per game frame.
// A pair of targets is desktop-only and reused across cars and trips.
export function streetReflections(renderer, scene, camera, windows) {
  const targets = [0, 1].map(
    () =>
      new T.WebGLCubeRenderTarget(256, {
        generateMipmaps: true,
        minFilter: T.LinearMipmapLinearFilter,
      }),
  )
  const probe = new T.CubeCamera(0.26, 123, targets[0])
  const mirror = scene.children.find((o) => o.isReflector)
  let back = 0,
    face = 0,
    rig,
    weather,
    light,
    source

  function reset() {
    face = 0
    if (rig)
      for (const m of [rig.paint, rig.glass]) {
        m.envMap = null
        m.needsUpdate = true
      }
    source = rig = null
    windows.uniforms.skyMap.value = null
    windows.uniforms.ready.value = 0
  }
  function capture(car, target) {
    const previous = renderer.getRenderTarget()
    const side = renderer.getActiveCubeFace()
    const mip = renderer.getActiveMipmapLevel()
    const shadows = renderer.shadowMap.autoUpdate
    const visible = car.root.visible,
      reflected = mirror?.visible
    const view = camera.visible,
      glass = windows.visible
    try {
      if (mirror) mirror.visible = false
      camera.visible = windows.visible = car.root.visible = false
      renderer.shadowMap.autoUpdate = false
      target.texture.generateMipmaps = face === 5
      renderer.setRenderTarget(target, face)
      renderer.render(scene, probe.children[face])
    } finally {
      target.texture.generateMipmaps = true
      renderer.setRenderTarget(previous, side, mip)
      renderer.shadowMap.autoUpdate = shadows
      if (mirror) mirror.visible = reflected
      camera.visible = view
      windows.visible = glass
      car.root.visible = visible
    }
  }
  function update(car, pos, height, rain, cycle, flight) {
    const d2 = (pos.x - probe.position.x) ** 2 + (pos.z - probe.position.z) ** 2
    // A fast travel or car switch can interrupt a capture. Never combine
    // faces from different streets, or move the origin partway through.
    if (source !== car || d2 > 210 ** 2 || weather !== rain) face = 0
    if (!face) {
      if (
        rig === car &&
        weather === rain &&
        (cycle.transitioning || light === cycle.reflectionTime) &&
        d2 <= (flight ? 165 : 47) ** 2
      )
        return
      source = car
      weather = rain
      light = cycle.transitioning ? null : cycle.reflectionTime
      probe.position.set(pos.x, pos.y + height, pos.z)
      probe.updateMatrixWorld()
      if (probe.coordinateSystem !== renderer.coordinateSystem) {
        probe.coordinateSystem = renderer.coordinateSystem
        probe.updateCoordinateSystem()
      }
    }
    const target = targets[back]
    capture(car, target)
    if (++face < 6) return
    face = 0
    back ^= 1
    target.texture.needsPMREMUpdate = true
    windows.uniforms.skyMap.value = target.texture
    windows.uniforms.ready.value = 1
    for (const m of [car.paint, car.glass]) {
      m.envMap = target.texture
      m.envMapIntensity = 1.56
      if (car !== rig) m.needsUpdate = true
    }
    rig = car
  }
  return { update, reset }
}
