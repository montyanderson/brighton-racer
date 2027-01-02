import { behindQuay } from './leisurePlan.js'
import * as T from 'three'
import { mobile } from './device.js'
import { evening } from './daylight.js'

// Reflect a small set of objects near the water. The camera is mirrored about mean water
// level and the water shader distorts its projection with the local ripples.
// A lean vertex-colour pass avoids another set of shadows, glass or lights.
export const basin = {
  dockImage: { value: null },
  dockView: { value: new T.Matrix4() },
  reflectDocks: { value: 0 },
}
export function harbourMirror(renderer, scene, camera, ruins, deck) {
  if (mobile) return () => {}
  let target
  const coast = new T.Scene()
  coast.matrixWorldAutoUpdate = false
  const mirror = new T.PerspectiveCamera(),
    aim = new T.Vector3(),
    clear = new T.Color()
  const sight = new T.Frustum(),
    bounds = new T.Sphere(),
    westBounds = new T.Box3(new T.Vector3(-1216, -11, 615), new T.Vector3(-1091, 13, 859)),
    deckBounds = new T.Box3(new T.Vector3(-170, -11, 780), new T.Vector3(-48, 2, 1312))
  const paint = new T.ShaderMaterial({
    side: T.DoubleSide,
    vertexColors: true,
    uniforms: { dusk: evening.dusk, night: evening.night },
    vertexShader: `
    varying vec4 tint;
    uniform float dusk,night;
    void main(){
      vec4 p=vec4(position,1.);
      vec3 col=color.rgb;
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      #ifdef USE_INSTANCING_COLOR
      col*=instanceColor.rgb;
      #endif
      p=modelMatrix*p;
      vec3 tintDay=mix(vec3(.88,.94,1.04),vec3(1.,.61,.36),dusk);
      vec3 light=mix(tintDay,vec3(.029,.046,.082),night);
      tint=vec4((.115+col*.84)*light,p.y+9.16);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader: `
    varying vec4 tint;
    void main(){
      if(tint.w<-.029)discard;
      gl_FragColor=vec4(tint.rgb,1.);
    }`,
  })
  coast.overrideMaterial = paint
  return (focus, quality, vessel, moored) => {
    const { x, z } = focus
    const marina = x >= 1850 && x <= 3100 && z >= 1310 && z <= 2065
    const detailed = quality === 'ultra' || quality === 'high'
    const west = detailed && (x + 1161) ** 2 + (z - 801) ** 2 < 449 ** 2
    const palace = detailed && Math.abs(x + 89) < 221 && z > 719 && z < 1410
    const berth = moored && camera.position.distanceToSquared(moored.position) < 169 ** 2
    const active = vessel && focus.y < 6
    const highDetail = detailed && camera.position.y < 39 && (west || palace || active || berth)
    if (quality === 'eco' || camera.position.y < -9.1 || (!marina && !highDetail)) {
      if (target) {
        target.dispose()
        target = basin.dockImage.value = null
      }
      basin.reflectDocks.value = 0
      return
    }
    if (marina && behindQuay(camera.position)) {
      basin.reflectDocks.value = 0
      return
    }
    camera.getWorldDirection(aim)
    aim.y *= -1
    mirror.position.copy(camera.position)
    mirror.position.y = -18.32 - camera.position.y
    mirror.up.copy(camera.up)
    mirror.up.y *= -1
    mirror.lookAt(aim.add(mirror.position))
    // Open water needs enough range to reflect the full West Pier
    // from the shingle. Keep the smaller range in the marina.
    mirror.fov = camera.fov
    mirror.zoom = camera.zoom
    mirror.near = camera.near
    mirror.aspect = camera.aspect
    mirror.far = Math.min(camera.far, west ? 494 : 258)
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld()
    basin.dockView.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    // The coast pass has no street geometry to traverse. Borrow the
    // visible meshes without changing their parents or allocating clones.
    if (!marina) {
      sight.setFromProjectionMatrix(basin.dockView.value)
      if (west && sight.intersectsBox(westBounds)) coast.children.push(ruins)
      if (palace && sight.intersectsBox(deckBounds)) coast.children.push(...deck)
      if (active) {
        bounds.set(focus, 11)
        if (sight.intersectsSphere(bounds)) {
          vessel.updateWorldMatrix(true, true)
          coast.children.push(vessel)
        }
      }
      if (berth && sight.intersectsSphere(bounds.set(moored.position, 11))) {
        moored.updateWorldMatrix(true, true)
        coast.children.push(moored)
      }
      if (!coast.children.length) {
        // Keep the small target for the next camera turn. No draw, traversal
        // or texture allocation while driving past with the sea behind us.
        basin.reflectDocks.value = 0
        return
      }
    }
    target ??= new T.WebGLRenderTarget(672, 384, { stencilBuffer: false })
    mirror.layers.set(marina ? 7 : 0)
    const world = marina ? scene : coast
    const override = world.overrideMaterial,
      old = renderer.getRenderTarget()
    const alpha = renderer.getClearAlpha(),
      shadows = renderer.shadowMap.autoUpdate
    renderer.getClearColor(clear)
    try {
      renderer.shadowMap.autoUpdate = false
      renderer.setClearColor(0, 0)
      world.overrideMaterial = paint
      renderer.setRenderTarget(target)
      renderer.clear()
      renderer.render(world, mirror)
    } finally {
      renderer.setRenderTarget(old)
      renderer.setClearColor(clear, alpha)
      world.overrideMaterial = override
      coast.children.length = 0
      renderer.shadowMap.autoUpdate = shadows
    }
    basin.dockImage.value = target.texture
    basin.reflectDocks.value = marina ? 1 : 2
  }
}
