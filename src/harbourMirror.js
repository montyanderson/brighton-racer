import { behindQuay } from './leisurePlan.js'
import * as T from 'three'
import { mobile } from './device.js'
import { evening } from './daylight.js'

// Reflect the marina layer alone. The camera is mirrored about mean water
// level and the water shader distorts its projection with the local ripples.
// A lean vertex-colour pass avoids another set of shadows, glass or lights.
export const basin = {
  dockImage: { value: null },
  dockView: { value: new T.Matrix4() },
  reflectDocks: { value: 0 },
}
export function harbourMirror(renderer, scene, camera) {
  if (mobile) return () => {}
  let target
  const mirror = new T.PerspectiveCamera(),
    aim = new T.Vector3(),
    clear = new T.Color()
  mirror.layers.set(7)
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
  return (focus, enabled = true) => {
    if (
      !enabled ||
      focus.x < 1850 ||
      focus.x > 3100 ||
      focus.z < 1310 ||
      focus.z > 2065 ||
      camera.position.y < -9.1
    ) {
      if (target) {
        target.dispose()
        target = basin.dockImage.value = null
      }
      basin.reflectDocks.value = 0
      return
    }
    if (behindQuay(camera.position)) {
      basin.reflectDocks.value = 0
      return
    }
    target ??= new T.WebGLRenderTarget(672, 384, { stencilBuffer: false })
    camera.getWorldDirection(aim)
    aim.y *= -1
    mirror.position.copy(camera.position)
    mirror.position.y = -18.32 - camera.position.y
    mirror.up.copy(camera.up)
    mirror.up.y *= -1
    mirror.lookAt(aim.add(mirror.position))
    // The shader fades its last reflected pixels at 184 m. Leave room
    // for the hull and rigging beyond the water sample.
    mirror.fov = camera.fov
    mirror.zoom = camera.zoom
    mirror.near = camera.near
    mirror.aspect = camera.aspect
    mirror.far = Math.min(camera.far, 231)
    mirror.updateProjectionMatrix()
    mirror.updateMatrixWorld()
    basin.dockView.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    const override = scene.overrideMaterial,
      old = renderer.getRenderTarget()
    const alpha = renderer.getClearAlpha(),
      shadows = renderer.shadowMap.autoUpdate
    renderer.getClearColor(clear)
    try {
      renderer.shadowMap.autoUpdate = false
      renderer.setClearColor(0, 0)
      scene.overrideMaterial = paint
      renderer.setRenderTarget(target)
      renderer.clear()
      renderer.render(scene, mirror)
    } finally {
      renderer.setRenderTarget(old)
      renderer.setClearColor(clear, alpha)
      scene.overrideMaterial = override
      renderer.shadowMap.autoUpdate = shadows
    }
    basin.dockImage.value = target.texture
    basin.reflectDocks.value = 1
  }
}
