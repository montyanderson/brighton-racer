import { inPool } from './lidoPlan.js'
import * as T from 'three'
import { mobile } from './device.js'
// One draw for the spray. A translucent core and soft halo keep individual
// droplets small even if the chase camera is close to the water.
export function spindrift(scene) {
  const count = mobile ? 190 : 425
  const geom = new T.BufferGeometry()
  const attr = (key, n) => {
    const a = new T.BufferAttribute(new Float32Array(count * n), n).setUsage(T.DynamicDrawUsage)
    geom.setAttribute(key, a)
    return a
  }
  const xyz = attr('position', 3),
    fade = attr('fade', 1)
  const particles = Array.from({ length: count }, () => ({ life: 0 }))
  const material = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    vertexShader: `
    attribute float fade;
    varying float alpha;
    void main(){
      vec4 pt=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*pt;
      gl_PointSize=clamp(50./max(.5,-pt.z)*(.65+fade),1.,21.);
      alpha=fade;
    }`,
    fragmentShader: `
    varying float alpha;
    void main(){
      float r=length(gl_PointCoord-.5);
      float a=(1.-smoothstep(.06,.49,r))*alpha;
      gl_FragColor=vec4(.84,.96,1.,a*.86);
      #include <colorspace_fragment>
    }`,
  })
  const points = new T.Points(geom, material)
  points.frustumCulled = false
  scene.add(points)
  let head = 0,
    remaining = 0,
    wasWet = false
  return function update(p, dt) {
    const wet = (p.afloat || inPool(p.x, p.z)) && !p.air && !p.walk
    if (!wet && remaining <= 0) {
      points.visible = false
      wasWet = false
      return
    }
    if (wet && p.speed > 1.1) {
      remaining = 0.93
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle)
      const boat = p.spec?.boat
      const n = wasWet ? Math.ceil(dt * count * Math.min(2.6, p.speed * 0.205)) : count * 0.62
      for (let j = 0; j < n; j++) {
        const side = j % 2 ? 1 : -1
        const t = particles[head++ % count]
        const fore = boat ? (Math.random() * 1.44 - 0.92) * p.spec.halfLength : Math.random() * 3.9 - 1.95
        const spread =
          side * ((boat ? p.spec.halfWidth * 0.929 : 0.83) + Math.random() * (boat ? 0.214 : 0.45))
        const kick = side * (1.3 + Math.random() * Math.min(5.7, p.speed * 0.43))
        t.x = p.x + c * spread + fore * s
        t.z = p.z + s * spread - fore * c
        t.y = p.y + (boat ? 0.038 : 0.41)
        t.vx = kick * c + p.vx * (boat ? 0.63 : 0.38)
        t.vz = kick * s + p.vz * (boat ? 0.63 : 0.38)
        t.vy = 1.03 + Math.random() * Math.min(wasWet ? 3.5 : 6.1, p.speed * 0.32)
        t.life = t.max = 0.26 + t.vy * 0.107
      }
    }
    remaining -= dt
    wasWet = wet
    let drawn = 0
    for (const t of particles) {
      if (t.life <= 0) continue
      t.life -= dt
      t.x += dt * t.vx
      t.z += dt * t.vz
      t.y += dt * t.vy
      t.vy -= dt * 13
      xyz.setXYZ(drawn, t.x, t.y, t.z)
      fade.setX(drawn++, Math.max(0, t.life / t.max))
    }
    points.visible = drawn > 0
    geom.setDrawRange(0, drawn)
    xyz.needsUpdate = fade.needsUpdate = true
  }
}
