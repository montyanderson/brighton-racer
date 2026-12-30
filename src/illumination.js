import * as T from 'three'
import { mobile, safe } from './device.js'
import { evening } from './daylight.js'

// Keep a world-space light field around the car. It projects onto the
// sloped asphalt, kerbs, walls and props, so wet pools of light follow the
// street without needing hundreds of dynamic point lights on the phone.
const width = safe ? 160 : mobile ? 224 : 384
const texels = mobile ? 1 : 1.5
const pixels = new Uint8Array(width * width * 4)
const texture = new T.DataTexture(pixels, width, width)
texture.minFilter = texture.magFilter = T.LinearFilter
texture.needsUpdate = true
const span = width / texels
const anchor = new T.Vector3(1e6, 0, 1e6)
const source = new T.Vector4()
const axis = new T.Vector3()
const cells = new Map()
const key = (x, z) => x * 2048 + z
const block = (x) => Math.floor(x / 48)
const uniforms = {
  lamps: evening.lamps,
  wetSky: evening.wetSky,
  gridMap: { value: texture },
  gridCenter: { value: anchor },
  beams: { value: source },
  beamAxis: { value: axis },
}
let dirty = false
const nearby = []
export function lantern(x, z, y, height = 6.7, kind = 0) {
  const id = key(block(x), block(z))
  if (!cells.has(id)) cells.set(id, new Map())
  const cell = cells.get(id)
  const tag = key(Math.round(x * 5), Math.round(z * 5))
  if (cell.has(tag)) return
  cell.set(tag, { x, y, z, height, kind })
  if (Math.abs(x - anchor.x) < span / 2 + 18 && Math.abs(z - anchor.z) < span / 2 + 18) dirty = true
}
function rebuild(x, z, y) {
  anchor.set(Math.round(x), Math.round(y), Math.round(z))
  const radius = span * 0.5 + 18
  pixels.fill(0)
  nearby.length = 0
  for (let i = block(x - radius); i <= block(x + radius); i++)
    for (let j = block(z - radius); j <= block(z + radius); j++) {
      const lamps = cells.get(key(i, j))
      if (!lamps) continue
      for (const lamp of lamps.values()) {
        const { x, z, y, height, kind } = lamp
        const X = (x - anchor.x) * texels + width * 0.5 - 0.5,
          Z = (z - anchor.z) * texels + width * 0.5 - 0.5
        // Kind 3 is the wide projected pool of an angled floodlight.
        // Its bulb is registered separately at the edge of the court.
        const r = texels * (kind === 3 ? 13.9 : kind === 2 ? 6.1 : kind === 1 ? 10.5 : height * 2.23)
        if (X < -r || Z < -r || X >= width + r || Z >= width + r) continue
        if (kind < 2) nearby.push(lamp)
        const g = T.MathUtils.clamp(Math.round(127 + (y - anchor.y) * 2), 0, 255)
        const limitX = Math.min(width, Math.ceil(X + r)),
          limitZ = Math.min(width, Math.ceil(Z + r))
        const scale = 1 / (r * r)
        for (let b = Math.max(0, Math.floor(Z - r)); b < limitZ; b++) {
          const dz = (b - Z) * (b - Z) * scale
          for (let a = Math.max(0, Math.floor(X - r)); a < limitX; a++) {
            const d = (a - X) * (a - X) * scale + dz
            if (d >= 1) continue
            const k = 4 * (b * width + a)
            const boost = ((1 - d) * (1 - d)) / (1 + 6.35 * d)
            if (boost * 255 > pixels[k + 3]) {
              pixels[k + 2] = g
              pixels[k + 3] = boost * 255
            }
            const idx = kind === 2 ? k + 1 : k
            pixels[idx] = Math.min(255, pixels[idx] + boost * (kind === 3 ? 119 : kind === 1 ? 191 : 246))
          }
        }
      }
    }
  dirty = false
  texture.needsUpdate = true
}

// Use the same shader on ordinary buffers and the batched instanced masonry.
// The beam frame moves with pitch, so it leaves the road on a ramp.
export function illuminated(m) {
  const compile = m.onBeforeCompile,
    cache = m.customProgramCacheKey()
  m.customProgramCacheKey = () => cache + '-brighton-evening'
  m.onBeforeCompile = function (shader, ...rest) {
    compile.call(this, shader, ...rest)
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      'varying vec3 litPosition;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
   #include <project_vertex>
   vec4 lampPos=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    lampPos=instanceMatrix*lampPos;
   #endif
   litPosition=(modelMatrix*lampPos).xyz;
  `,
      )
    shader.fragmentShader =
      `
   varying vec3 litPosition;
   uniform float lamps,wetSky;
   uniform vec3 gridCenter,beamAxis;
   uniform vec4 beams;
   uniform sampler2D gridMap;
  ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    if(lamps>.0001){
      vec2 rel=litPosition.xz-gridCenter.xz;
      vec2 q=rel/` +
          span.toFixed(3) +
          `;
      float fade=1.-smoothstep(.289,.495,max(abs(q.x),abs(q.y)));
      vec4 field=texture2D(gridMap,q+.5);
      float h=litPosition.y-gridCenter.y-(field.b*255.-127.)*.5;
      vec3 shine=vec3(1.,.58,.224)*field.r*(1.-smoothstep(5.,10.,h));
      shine+=vec3(.891,.382,.157)*field.g*(1.-smoothstep(2.9,5.4,h));
      shine*=fade*(.896+.24*wetSky);
      if(beams.w>0.){
       vec3 offset=litPosition-beams.xyz;
       float z=dot(beamAxis,offset);
       if(z>.0&&z<48.){
        vec3 right=normalize(vec3(-beamAxis.z,0.,beamAxis.x));
        float u=abs(dot(offset,right));
        float down=dot(offset,cross(right,beamAxis))+.032*z;
        float hDist=(u-.747)/(.59+.46*z);
        float vDist=down/(.374+.168*z);
        float dim=1.-smoothstep(.024,.275+z*.12,down);
        float cone=1.-smoothstep(.09,1.,hDist*hDist+vDist*vDist);
        float power=3.49*dim*cone*smoothstep(0.,2.77,z)*(1.-smoothstep(8.,46.,z))/(1.+.0039*z*z);
        shine+=vec3(.943,1.,1.1)*power;
       }
      }
      outgoingLight+=lamps*shine*(diffuseColor.rgb+vec3(.018));
    }
    #include <opaque_fragment>
  `,
      )
  }
  return m
}
export function streetLights(scene) {
  // One additive point cloud for light bloom. Keep depth testing on so that
  // bulbs never shine through the back of a bus or a building.
  const limit = safe ? 288 : mobile ? 576 : 1408
  const xyz = new Float32Array(limit * 3),
    tone = new Float32Array(limit * 3),
    size = new Float32Array(limit)
  const cloud = new T.BufferGeometry()
  for (const [k, a, s] of [
    ['position', xyz, 3],
    ['glow', tone, 3],
    ['diameter', size, 1],
  ])
    cloud.setAttribute(k, new T.BufferAttribute(a, s).setUsage(T.DynamicDrawUsage))
  const gain = { value: 1 }
  const mat = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { lamps: evening.lamps, gain },
    vertexShader: `
   attribute vec3 glow;
   attribute float diameter;
   uniform float lamps,gain;
   varying vec3 tint;
   void main(){
    vec4 eye=viewMatrix*vec4(position,1.);
    float len=max(1.,-eye.z);
    tint=glow*lamps*(1.-smoothstep(54.,142.,len));
    eye.xyz-=normalize(eye.xyz)*min(.28,len*.048);
    gl_PointSize=clamp(diameter*gain/len,2.,185.);
    gl_Position=projectionMatrix*eye;
   }`,
    fragmentShader: `
    varying vec3 tint;
    void main(){
     vec2 p=gl_PointCoord*2.-1.;
     float d=dot(p,p);
     float bulb=1.62*exp(-125.*d)+.16*exp(-14.*d)+.047*exp(-3.69*d);
     gl_FragColor=vec4(tint*bulb,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  })
  const lights = new T.Points(cloud, mat)
  lights.frustumCulled = false
  lights.visible = false
  scene.add(lights)
  let n = 0
  function glow(x, y, z, r, g, b, d) {
    if (n >= limit) return
    const k = n * 3
    xyz[k] = x
    xyz[k + 1] = y
    xyz[k + 2] = z
    tone[k] = r
    tone[k + 1] = g
    tone[k + 2] = b
    size[n++] = d
  }
  const pt = new T.Vector3()
  function lamps(p, spec, player) {
    const bus = spec?.bus
    const s = Math.sin(p.angle),
      c = Math.cos(p.angle)
    const width = bus ? 0.889 : (spec?.halfWidth ?? 1) * 0.72,
      head = bus ? 4.649 : (spec?.halfLength ?? 2.306)
    const pitch = p.pitch || 0
    const y = p.y + (bus ? 0.662 : 0.656)
    for (const k of [-1, 1]) {
      const x = p.x + c * k * width,
        z = p.z + s * k * width
      glow(x + s * head, y + pitch * head, z - c * head, 0.86, 0.944, 1.06, 1.92)
      const red = player && p.stopping ? 2.04 : 0.764
      glow(x - s * head, y + 0.132 - pitch * head, z + c * head, red, 0.021, 0.009, 1.63)
    }
  }
  function npc(t) {
    if (!t.g?.visible || (!t.lane && !t.police && !t.rival && !t.rig) || !Number.isFinite(t.y)) return
    lamps(t, t.g.userData.spec, false)
    if (t.police) flashes(t.g)
  }
  function flashes(root) {
    if (!root.flash) return
    for (const half of root.flash)
      if (half.visible) {
        pt.copy(half.children[0].position).applyQuaternion(root.quaternion).add(root.position)
        glow(pt.x, pt.y, pt.z, 0.016, 0.331, 2.94, 3.868)
      }
  }
  return (state, camera, car, screenHeight) => {
    const { x, z } = state.focus
    lights.visible = evening.lamps.value > 0.0001
    if (!lights.visible) return
    if (dirty || Math.max(Math.abs(x - anchor.x), Math.abs(z - anchor.z)) > span * 0.123)
      rebuild(x, z, state.focus.y)
    const { P } = state
    n = 0
    axis.set(0, 0, -1).applyQuaternion(car.root.quaternion)
    pt.set(0, 0.774, car.spec.bus ? -4.61 : -(car.spec.halfLength ?? 2.31) + 0.22)
      .applyQuaternion(car.root.quaternion)
      .add(car.root.position)
    source.set(pt.x, pt.y, pt.z, P.walk || P.afloat || state.ride ? 0 : 1)
    if (!P.walk && !state.ride && car.root.visible) lamps(P, car.spec, true)
    if (state.beacons && !P.walk) flashes(car.root)
    for (const t of state.patrol) npc(t)
    for (const t of state.trial?.cars || state.work?.chase?.cars || []) npc(t)
    for (const t of state.traffic) npc(t)
    for (const l of nearby) {
      glow(l.x, l.y + l.height - 0.074, l.z, 1.87, 1.36, 0.679, l.kind === 1 ? 2.66 : 3.46)
    }
    gain.value = 0.5 * screenHeight * camera.projectionMatrix.elements[5]
    cloud.setDrawRange(0, n)
    for (const a of Object.values(cloud.attributes)) a.needsUpdate = true
  }
}
