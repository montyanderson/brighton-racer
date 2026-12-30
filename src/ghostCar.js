import * as T from 'three'
import { trafficCar } from './car.js'
import { watercraft } from './powerboats.js'
import { showRider } from './motorbikes.js'
import { blob, clamp } from './art.js'
import { mobile } from './device.js'
import { playback } from './ghostTrack.js'

// Reuse the compact multiplayer shell. It never joins the traffic,
// collider or network lists. Replacing a material on this instance
// leaves the shared paint finishes and wheel meshes alone.
function glass(scale) {
  return new T.ShaderMaterial({
    uniforms: { fade: { value: 0 }, coat: { value: scale } },
    transparent: true,
    vertexColors: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 n;
      varying vec3 ray;
      varying float tint;
      void main() {
        tint = .4 + .6 * sqrt(max(0.,dot(color.rgb, vec3(.25,.6,.15))));
        n = normalMatrix * normal;
        vec4 pos = modelViewMatrix * vec4(position,1.);
        ray = -pos.xyz;
        gl_Position = projectionMatrix * pos;
      }`,
    fragmentShader: `
      uniform float fade;
      uniform float coat;
      varying vec3 n;
      varying vec3 ray;
      varying float tint;
      void main() {
        vec3 facing = normalize(n);
        float rim = 1. - clamp(dot(facing, normalize(ray)), 0., 1.);
        float light = .60 + .40 * dot(facing, normalize(vec3(.6,.88,.29)));
        vec3 body = mix(vec3(.004,.07,.09), vec3(.108,.96,.81), tint * light * coat);
        vec3 pearl = mix(body, vec3(.75,1.,.98), rim * rim);
        gl_FragColor = vec4(pearl, fade * (.49 + .4 * rim * rim));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function ghostCar(scene, track) {
  const { kind } = track
  const boat = kind === 41 || kind === 42
  const root = boat ? watercraft(kind, 4) : trafficCar(scene, kind)
  if (boat) scene.add(root)
  else showRider(root, true)
  root.name = 'Personal best'
  root.visible = false
  const main = glass(1),
    trim = glass(0.56)
  // Mask the back and inside panels with the same geometry first.
  // This keeps the car translucent without the far wheels, windows and
  // dashboard all adding opacity on top of one another.
  const depth = new T.MeshBasicMaterial({ transparent: true, colorWrite: false, depthWrite: true })
  const masks = []
  root.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = o.receiveShadow = false
    if (o.material === blob || o.material?.map || o.isSprite) {
      o.visible = false
      return
    }
    o.material = o.userData.coat === 'body' || !o.material?.vertexColors ? main : trim
    o.renderOrder = 2
    masks.push(o)
  })
  for (const source of masks) {
    const mask = new T.Mesh(source.geometry, depth)
    mask.position.copy(source.position)
    mask.quaternion.copy(source.quaternion)
    mask.scale.copy(source.scale)
    mask.visible = source.visible
    mask.renderOrder = 1
    source.parent.add(mask)
  }
  return {
    root,
    draw(time, driver, enabled) {
      const q = enabled && playback(track, time)
      root.visible = false
      if (!q) return null
      const d = Math.hypot(q.x - driver.x, q.y - driver.y, q.z - driver.z)
      const far = mobile ? 134 : 255
      const fade =
        clamp((d - 1.7) / 4, 0, 1) * clamp((far - d) / 38, 0, 1) * clamp((track.time - time) * 3, 0, 1)
      if (fade > 0.02) {
        root.visible = true
        main.uniforms.fade.value = trim.uniforms.fade.value = fade
        root.position.set(q.x, q.y, q.z)
        root.rotation.set(q.pitch, -q.angle, q.bank, 'YXZ')
      }
      return q
    },
    dispose() {
      root.removeFromParent()
      depth.dispose()
      main.dispose()
      trim.dispose()
    },
  }
}
