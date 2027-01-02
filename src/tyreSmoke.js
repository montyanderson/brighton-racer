// One instanced batch for tyre smoke, damp road spray and beach dust.
// The puffs expand in the vehicle wake and shed speed as they rise.
// Never let a previous life of a particle follow a fast travel or a reset.
import * as T from 'three'
import { mobile, safe } from './device.js'
import { turfAt } from './turfPlan.js'
import { evening } from './daylight.js'

export function tyreSmoke(scene) {
  const cap = safe ? 40 : mobile ? 68 : 132
  const quad = new T.PlaneGeometry(1, 1)
  const geo = new T.InstancedBufferGeometry()
  geo.setIndex(quad.index)
  geo.setAttribute('position', quad.attributes.position)
  const attr = (name) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name, a)
    return a
  }
  const origin = attr('origin'),
    shape = attr('shape')
  // Tileable, smooth noise. Two samples on the GPU instead of a procedural
  // loop per pixel (the puffs can fill the screen in the rear camera).
  const N = 128,
    pixels = new Uint8Array(N * N)
  let r = 457
  const random = () => (r = (Math.imul(1664525, r) + 1013904223) >>> 0) / 4294967296
  const smooth = (t) => t * t * (3 - 2 * t)
  const fields = [4, 9, 21, 46].map((side, i) => {
    const field = Float32Array.from({ length: side * side }, random)
    return (x, y) => {
      const tx = (x * side) / N,
        ty = (y * side) / N
      const a = Math.floor(tx),
        b = Math.floor(ty),
        u = smooth(tx - a),
        v = smooth(ty - b)
      const row = (j) => field[a + side * j] * (1 - u) + field[((a + 1) % side) + side * j] * u
      return ((1 - v) * row(b) + v * row((b + 1) % side)) * (0.52 * 0.53 ** i)
    }
  })
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      pixels[y * N + x] = Math.min(255, Math.round(255 * fields.reduce((sum, f) => sum + f(x, y), 0)))
  const noise = new T.DataTexture(pixels, N, N, T.RedFormat)
  noise.magFilter = noise.minFilter = T.LinearFilter
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.needsUpdate = true
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    uniforms: { noise: { value: noise }, dusk: evening.dusk, night: evening.night },
    vertexShader: `
 attribute vec4 origin,shape;
 varying vec2 xy;
 varying vec4 params;
 void main(){
   vec4 at=modelViewMatrix*vec4(origin.xyz,1.);
   xy=position.xy*2.;
   at.xy+=position.xy*origin.w;
   gl_Position=projectionMatrix*at;
   params=shape;
   params.x*=smoothstep(1.,3.8,-at.z);
 }`,
    fragmentShader: `
 uniform sampler2D noise;
 uniform float dusk,night;
 varying vec2 xy;
 varying vec4 params;
 void main(){
   vec2 uv=xy*.371+params.zy;
   float n=texture2D(noise,uv).r;
   float grain=texture2D(noise,uv.yx*1.68-params.zy).r;
   float f=dot(xy,xy);
   float a=params.x*(1.-smoothstep(.014,.992,f))*
   smoothstep(.29,.83,n*.64+grain*.36+.204-f*.168);
   vec3 col=mix(vec3(.74,.782,.837),vec3(.742,.569,.373),max(0.,params.w));
   col=mix(col,vec3(.33,.414,.125),max(0.,-params.w));
   if(params.w>=2.)col=mix(vec3(.918,.91,.88),vec3(.29,.313,.379),params.w-2.);
   col*=mix(vec3(1.),vec3(1.,.772,.566),dusk);
   col*=mix(vec3(1.),vec3(.327,.362,.439),night);
   gl_FragColor=vec4(col*(.855+grain*.203),a);
   #include <colorspace_fragment>
 }`,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = mesh.visible = false
  mesh.renderOrder = 6
  mesh.userData.drivingEffect = true
  scene.add(mesh)
  mesh.name = 'Tyre smoke and steam'
  const vent = new T.Vector3()
  const cloud = Array.from({ length: cap }, () => ({ left: 0 }))
  let acc = 0,
    head = 0,
    epoch = -1,
    remaining = 0
  let ventTime = 0,
    lastLeak
  return (p, dt, lifetime, rain, car) => {
    if (lifetime !== epoch) {
      for (const q of cloud) q.left = 0
      remaining = acc = ventTime = 0
      epoch = lifetime
    }
    // Puffs first inherit the car's speed, then slow down and rise in
    // the slipstream. Use the existing smoke field, including in safe mode.
    const f = car?.wear?.faults
    const leak = f?.leak && !p.afloat && car.root.visible ? f : null
    if (leak !== lastLeak) {
      if (lastLeak) for (const q of cloud) if (q.dust >= 2) q.left = 0
      lastLeak = leak
      ventTime = 0
    }
    if (leak) {
      const rate = (safe ? 7 : mobile ? 10 : 17) * (0.83 + 0.23 * f.heat)
      ventTime += dt * rate
      if (ventTime >= 1) {
        const lamp = car.lamps.front
        const width = car.spec.halfWidth ?? 1
        vent.set(f.leak * width, Math.min(car.spec.bus ? 1.1 : 1.62, lamp.y + 0.251), lamp.z + 0.561)
        vent.applyQuaternion(car.body.quaternion).add(car.body.position)
        vent.applyQuaternion(car.root.quaternion).add(car.root.position)
        while (ventTime >= 1) {
          ventTime--
          const q = cloud[head],
            age = ventTime / rate
          head = (head + 1) % cap
          q.x = vent.x + (random() - 0.5) * 0.206 - p.vx * age
          q.y = vent.y + random() * 0.112
          q.z = vent.z + (random() - 0.5) * 0.217 - p.vz * age
          q.dx = p.vx * 0.56 + random() * 0.66 - 0.33
          q.dz = p.vz * 0.56 + random() * 0.66 - 0.33
          q.dy = 0.91 + 0.64 * random() + 0.17 * f.heat
          q.left = q.total = (1.08 + 0.83 * random()) * (1 - 0.18 * Math.min(p.speed * 0.053, 1))
          q.radius = 0.83 + 0.68 * random() + 0.38 * f.heat
          q.a = (safe ? 0.41 : mobile ? 0.32 : 0.238) * (0.85 + 0.48 * f.heat)
          q.dust = 2 + 0.59 * f.heat
          q.r = random()
          remaining = Math.max(remaining, q.left)
        }
      }
    }
    const loose = p.loose || 0
    const sliding = Math.min(1, Math.max(p.wheelspin * 0.07 || 0, (p.skid - 1.2) * 0.193))
    const strength = Math.max(
      sliding,
      Math.min(1, p.speed * 0.043) * loose,
      rain ? Math.min(0.3, Math.max(0, (p.speed - 7) * 0.014)) : 0,
    )
    if (p.air || p.walk || p.afloat || p.spec?.boat || strength < 0.08) {
      acc = 0
      if (remaining <= 0) {
        mesh.visible = false
        return
      }
    } else {
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle),
        bus = p.spec?.bus
      const l = bus ? 2.58 : (p.spec?.axle ?? 1.43),
        w = bus ? 1.098 : (p.spec?.track ?? 0.895)
      // Distribute the points along the path even on a 30 Hz phone.
      const rate = (safe ? 10 : mobile ? 16 : 27) * (0.42 + 0.58 * strength)
      acc += dt * rate
      while (acc >= 1) {
        acc--
        const back = acc / rate
        for (let side = -1; side <= 1; side += 2) {
          const q = cloud[head]
          head = (head + 1) % cap
          const a = side * (w + random() * 0.071),
            b = l + 0.13 + random() * 0.081
          q.x = p.x + c * a - s * b - back * p.vx
          q.z = p.z + s * a + c * b - back * p.vz
          q.y = p.y + 0.129 + random() * 0.077 - b * Math.sin(p.pitch) + a * Math.sin(p.bank)
          q.dx = 0.102 * p.vx + c * side * random() * 0.98 - s * random() * 0.883
          q.dz = 0.102 * p.vz + s * side * random() * 0.98 + c * random() * 0.883
          q.dy = 0.23 + random() * 0.537
          q.left = q.total = (rain ? 0.61 : 1.426) * (0.697 + random() * 0.619)
          q.radius = (0.78 + random() * 0.63) * (rain ? 1.18 : 1.92)
          q.a = (safe ? 0.493 : mobile ? 0.327 : 0.243) * strength * (rain ? 0.73 : 1)
          q.dust = loose && turfAt(q.x, q.z) ? -0.84 : rain ? 0 : loose
          q.r = random()
          remaining = Math.max(remaining, q.left)
        }
      }
    }
    remaining -= dt
    let i = 0
    for (const q of cloud) {
      if (q.left <= 0) continue
      q.left = Math.max(0, q.left - dt)
      const t = 1 - q.left / q.total,
        damping = Math.exp(-dt * 1.91)
      q.x += dt * (q.dx + 0.478)
      q.z += dt * (q.dz - 0.293)
      q.y += dt * q.dy
      q.dx *= damping
      q.dz *= damping
      origin.setXYZW(i, q.x, q.y, q.z, 0.27 + q.radius * t * (1.49 - 0.47 * t))
      shape.setXYZW(i, q.a * (1 - t) ** 1.47, q.r + 0.117 * t, 1.818 * q.r - 0.213 * t, q.dust)
      i++
    }
    origin.needsUpdate = shape.needsUpdate = true
    geo.instanceCount = i
    mesh.visible = i > 0
  }
}
