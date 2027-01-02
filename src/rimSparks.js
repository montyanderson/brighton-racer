import * as T from 'three'
import { mobile, safe } from './device.js'

// One small streak buffer for exposed wheel rims and flying metal.
// Gravity and tangential drag keep the spray close to the point of contact.
function pool(scene) {
  const capacity = safe ? 18 : mobile ? 34 : 84
  // Thin camera-facing strips keep their width on phone displays. WebGL's
  // native lines are limited to one pixel on most supported GPUs.
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3))
  g.setIndex([0, 1, 2, 2, 1, 3])
  const make = (key) => {
    const a = new T.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage)
    g.setAttribute(key, a)
    return a
  }
  const start = make('fromPoint'),
    end = make('toPoint')
  const m = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: { minimum: { value: mobile ? 0.0042 : 0.00158 } },
    vertexShader: `
    attribute vec4 fromPoint,toPoint;
    uniform float minimum;
    varying vec3 streak;
    void main(){
      vec4 a=modelViewMatrix*vec4(fromPoint.xyz,1.);
      vec4 b=modelViewMatrix*vec4(toPoint.xyz,1.);
      vec2 axis=b.xy-a.xy+vec2(0.00001,0.);
      axis*=inversesqrt(max(1.e-10,dot(axis,axis)));
      float width=max(minimum*max(0.,-b.z),.013)*(.5+.67*fromPoint.w);
      vec4 point=mix(a,b,position.y);
      point.xy+=width*(vec2(-axis.y,axis.x)*position.x+axis*(position.y-.34));
      streak=vec3(position.xy,fromPoint.w);
      gl_Position=projectionMatrix*point;
    }`,
    fragmentShader: `
    varying vec3 streak;
    void main(){
      float edge=1.-smoothstep(.11,1.,abs(streak.x));
      float head=1.-smoothstep(.74,1.,streak.y);
      float fire=(.41+.62*streak.y)*streak.z;
      vec3 colour=mix(vec3(1.,.216,.012),vec3(1.,.953,.637),fire*fire);
      gl_FragColor=vec4(colour,edge*head*min(1.,1.82*fire));
    }`,
  })
  const lines = new T.Mesh(g, m)
  lines.name = 'Rim sparks'
  lines.visible = false
  lines.userData.drivingEffect = true
  lines.renderOrder = 8
  lines.frustumCulled = false
  scene.add(lines)
  const points = Array.from({ length: capacity }, () => ({ life: 0 }))
  let cursor = 0
  return {
    clear() {
      for (const p of points) p.life = 0
      lines.visible = false
    },
    strike(where, car, velocity, side) {
      const p = points[cursor]
      cursor = (cursor + 1) % capacity
      const cross = side * (Math.random() * 2.65 - 0.29)
      const rolling = 0.11 + 0.33 * Math.random()
      p.vx = car.vx * rolling + cross * Math.cos(car.angle)
      p.vz = car.vz * rolling + cross * Math.sin(car.angle)
      p.vy = 0.55 + Math.random() * (0.746 + 0.051 * velocity)
      p.x = where.x
      p.y = where.y + 0.019
      p.z = where.z
      p.floor = where.y
      p.life = p.duration = 0.071 + Math.random() * 0.21
    },
    impact(state, x, z, speed, wet) {
      const v = state.P
      const n = Math.min(
        capacity,
        Math.floor(speed * (safe ? 0.51 : mobile ? 0.81 : 1.33) * (wet ? 0.47 : 1)),
      )
      const heading = Math.atan2(v.z - z, v.x - x)
      for (let i = 0; i < n; i++) {
        const p = points[cursor]
        cursor = (cursor + 1) % capacity
        const angle = heading + Math.sign(Math.random() - 0.5) * (0.28 + Math.random() * 1.31)
        const velocity = (0.21 + 0.47 * Math.random()) * Math.min(39, speed)
        p.vx = Math.cos(angle) * velocity + 0.22 * v.vx
        p.vz = Math.sin(angle) * velocity + 0.22 * v.vz
        p.vy = -1.74 + Math.random() * 5.1
        p.x = x
        p.y = v.y + 0.18 + Math.random() * 0.43
        p.z = z
        p.floor = v.ground ?? v.y
        p.life = p.duration = 0.093 + Math.random() * 0.38
      }
    },
    advance(dt) {
      let n = 0
      const decay = Math.exp(-6.9 * dt)
      for (const p of points) {
        if (p.life <= 0) continue
        const x = p.x,
          y = p.y,
          z = p.z
        p.life -= dt
        p.x += p.vx * dt
        p.z += p.vz * dt
        p.y += dt * (p.vy - 4.905 * dt)
        p.vx *= decay
        p.vz *= decay
        p.vy -= dt * 9.81
        if (p.y < p.floor) {
          p.vy *= -0.29
          p.y = p.floor + 0.007
        }
        const k = Math.max(0, p.life / p.duration)
        const stretch = 0.022 / Math.max(0.006, dt)
        start.setXYZW(
          n,
          x + (p.x - x) * (1 - stretch),
          y + (p.y - y) * (1 - stretch),
          z + (p.z - z) * (1 - stretch),
          k,
        )
        end.setXYZW(n, p.x, p.y, p.z, 0)
        n++
      }
      if (n) {
        start.needsUpdate = end.needsUpdate = true
        g.instanceCount = n
      }
      return (lines.visible = n > 0)
    },
  }
}
export function rimSparks(scene) {
  const batch = pool(scene)
  let previous,
    epoch = -1,
    show = false
  const contact = new T.Vector3(),
    acc = [0, 0, 0, 0],
    ground = new T.Quaternion(),
    angle = new T.Euler(0, 0, 0, 'YXZ')
  function sync(state, t) {
    if (epoch !== state.epoch || previous !== t) {
      epoch = state.epoch
      previous = t
      acc.fill(0)
      batch.clear()
      show = false
    }
  }
  function draw(state, car, dt, rain) {
    const P = state.P,
      t = car.wear.tyres
    if (!t && !show) return
    sync(state, t)
    if (t && !P.walk && !P.air && !P.afloat && !P.loose && P.speed > 8) {
      const rate = Math.min(59, P.speed) * (safe ? 1.12 : mobile ? 1.74 : 2.74) * (rain ? 0.32 : 1)
      for (let i = 0; i < 4; i++) {
        if (t.abrasion[i] < 1) continue
        acc[i] += dt * rate
        if (acc[i] < 1) continue
        const w = car.wheels[i].hub.position
        ground.setFromEuler(angle.set(P.groundPitch || 0, -P.angle, P.groundBank || 0))
        contact.set(w.x, 0.014, w.z).applyQuaternion(ground)
        contact.x += P.x
        contact.z += P.z
        contact.y += P.ground ?? P.y
        while (acc[i] >= 1) {
          acc[i]--
          batch.strike(contact, P, P.speed, i < 2 ? -1 : 1)
        }
        show = true
      }
    }
    if (show) show = batch.advance(dt)
  }
  draw.hit = (state, car, x, z, speed, wet) => {
    if (speed < 11 || state.P.afloat || car.spec.bumper) return
    sync(state, car.wear.tyres)
    batch.impact(state, x, z, speed, wet)
    show = true
  }
  return draw
}
