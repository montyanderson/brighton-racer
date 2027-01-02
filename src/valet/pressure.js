import * as T from 'three'
import { pole } from '../art.js'
import { safe, mobile } from '../device.js'

// Render both pressure lances, the flexible pipes and both cones of
// spray in two draws. No per-drop JS update or simulation history.
export function pressureWash(scene) {
  const origin = [new T.Vector3(), new T.Vector3()],
    target = origin.map(() => new T.Vector3())
  const count = safe ? 390 : mobile ? 754 : 2070
  const spray = new T.BufferGeometry()
  const scatter = new Float32Array(count * 3)
  let seed = 937
  for (let i = 0; i < scatter.length; i++) scatter[i] = (seed = Math.imul(seed, 16807) >>> 0) / 4294967296
  spray.setAttribute('position', new T.BufferAttribute(scatter, 3))
  const time = { value: 0 },
    life = { value: 0 },
    soap = { value: 0 },
    deck = { value: 0 }
  const shader = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { nozzle: { value: origin }, target: { value: target }, time, life, soap, deck },
    vertexShader: `
    uniform vec3 nozzle[2],target[2];
    uniform float time,life,soap,deck;
    varying vec2 mist;
    void main(){
      int i=gl_VertexID%2;
      vec3 a=nozzle[i],b=target[i];
      float rate=position.y;
      float t=fract(time*mix(6.7,11.,rate)+position.z);
      float angle=6.2831853*position.x;
      vec3 dir=normalize(b-a);
      vec3 u=normalize(cross(dir,vec3(0.,1.,.07)));
      vec3 v=cross(dir,u);
      vec3 side=(cos(angle)*u+sin(angle)*v)*rate;
      vec3 p=mix(a,b,t)+side*(.012+t*t*(.147+.214*soap));
      p.y+=.177*t*(1.-t);
      float size=mix(.013,.047,t*t)+.029*soap;
      float alpha=(.81-.43*t)*(.59+.41*soap);
      // Fine rebounding spray following a ballistic arc, and a slower
      // expanding cloud at the point where the jet strikes the paint.
      if(rate>.556){
        float age=fract(time*(rate*2.11+1.06)+position.z);
        float puff=smoothstep(.83,.851,rate);
        vec3 away=normalize(side-dir*.63);
        p=b+away*(age*(.93+.863*position.z)+.076);
        p.y+=age*(1.53-3.41*age);
        float wet=step(p.y,deck+.067);
        p.y=max(deck+.015,p.y);
        size=mix(size*.737,.239+.521*age,puff)+wet*.044;
        alpha=mix(.67,.104,puff)*pow(1.-age,1.47);
      }
      vec4 eye=viewMatrix*vec4(p,1.);
      float pixels=clamp(653.*size/max(.23,-eye.z),1.,118.);
      gl_PointSize=pixels;
      gl_Position=projectionMatrix*eye;
      mist=vec2(life*alpha*smoothstep(.12,.93,-eye.z),rate);
    }`,
    fragmentShader: `
    uniform float soap;
    varying vec2 mist;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float a=1.-dot(p,p);
      if(a<0.)discard;
      vec3 col=mix(vec3(.731,.886,1.119),vec3(1.38,1.42,1.49),soap);
      gl_FragColor=vec4(col,mist.x*a*(1.-.48*step(.829,mist.y)*(1.-a)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  })
  const plume = new T.Points(spray, shader)
  const gear = new T.InstancedMesh(
    pole,
    new T.MeshStandardMaterial({ roughness: 0.319, metalness: 0.39 }),
    56,
  )
  plume.frustumCulled = gear.frustumCulled = false
  plume.visible = gear.visible = false
  scene.add(gear, plume)
  const transform = new T.Object3D(),
    dir = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    c = new T.Color()
  const a = new T.Vector3(),
    b = new T.Vector3(),
    d = new T.Vector3()
  let n = 0
  function tube(x, y, width, color) {
    dir.subVectors(y, x)
    const h = dir.length()
    if (h < 0.0001) return
    transform.position.copy(x).lerp(y, 0.5)
    transform.scale.set(width, h, width)
    transform.quaternion.setFromUnitVectors(up, dir.normalize())
    transform.updateMatrix()
    gear.setMatrixAt(n, transform.matrix)
    gear.setColorAt(n++, c.set(color))
  }
  function lance(i, site, actor, end, feed) {
    const grip = a.set(0.004, -0.308, -0.015).applyMatrix4(actor.limbs[i].elbow.matrixWorld)
    target[i].copy(end)
    d.copy(grip).lerp(end, Math.min(0.62, 0.472 / grip.distanceTo(end)))
    origin[i].copy(d)
    tube(grip, d, 0.034, 0xabadac)
    b.copy(grip).lerp(d, 0.38)
    tube(grip, b, 0.072, 0x11151b)
    b.copy(d).lerp(grip, 0.201)
    tube(d, b, 0.071, 0xf3be25)
    b.copy(grip)
    b.y -= 0.146
    tube(grip, b, 0.069, 0x252732)
    // Hang below the handle, drag the middle across the slab and lift
    // the supply end back to the reel. Keep the line outside the tyres.
    for (let j = 1; j <= 18; j++) {
      const t = j / 18
      d.copy(grip).lerp(feed, t * t * (3 - 2 * t))
      const h = (i ? 1 : -1) * 0.36 * Math.sin(t * 6.283)
      d.x += site.c * h
      d.z += site.s * h
      const v = (d.z - site.z) * site.c - (d.x - site.x) * site.s
      d.y = Math.max(site.ground(v) + 0.181, d.y - 0.145 * (1 - t) - 5.83 * t * (1 - t))
      tube(b, d, 0.026, 0x191c1b)
      b.copy(d)
    }
  }
  function finish(cycle) {
    gear.visible = n > 0
    gear.count = n
    plume.visible = gear.visible && !!cycle?.live
    if (n) {
      gear.instanceMatrix.needsUpdate = gear.instanceColor.needsUpdate = true
      n = 0
    }
    if (!plume.visible) return
    deck.value = cycle.site.ground(cycle.site.stop) + 0.158
    time.value = cycle.elapsed
    life.value = Math.min(1, cycle.elapsed * 6) * (safe ? 1.78 : mobile ? 1.43 : 1)
    soap.value = cycle.foam ? 1 : 0
  }
  return { lance, finish }
}
