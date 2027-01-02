import * as T from 'three'
import { mobile, safe } from './device.js'
import { atYard } from './valet/plan.js'
import { evening } from './daylight.js'
import { beginLights, paintLight, finishLights } from './bodyLight.js'
import { gridWidth, gridSpan, headUniforms, movingLight } from './movingLight.js'
import beamsGLSL from './headlights.glsl?raw'
import { roadLamps } from './roadLamps.js'
import { downpour } from './downpour.js'
const headlights = beamsGLSL
  .replace('LAMP_WIDTH', gridWidth.toFixed(1))
  .replace('LAMP_SPAN', gridSpan.toFixed(4))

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
const axis = new T.Vector3(),
  across = new T.Vector3(),
  up = new T.Vector3()
const style = new T.Vector4(0, 1, 1, 1)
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
  beamAcross: { value: across },
  beamUp: { value: up },
  beamStyle: { value: style },
  ...headUniforms,
}
export const rainField = (scene, camera) => downpour(scene, camera, uniforms, span)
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
   ${headlights}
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
      outgoingLight+=lamps*shine*(diffuseColor.rgb+vec3(.018));
    }
    if(drivePower>.0001) {
     vec3 glow=spill(litPosition);
     if(beams.w>0.) glow+=beamPattern(litPosition);
     outgoingLight+=drivePower*glow*(diffuseColor.rgb+vec3(.021));
    }
    #include <opaque_fragment>
  `,
      )
  }
  return m
}
export function streetLights(scene, sampleWalls, renderer) {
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
    uniforms: { gain, mist: evening.wetSky },
    defines: mobile ? { DIRECT_LIGHTS: 1 } : {},
    vertexShader: `
   attribute vec3 glow;
   attribute float diameter;
   uniform float gain;
   varying vec3 tint;
   void main(){
    vec4 eye=viewMatrix*vec4(position,1.);
    float len=max(1.,-eye.z);
    tint=glow*(1.-smoothstep(54.,142.,len));
    eye.xyz-=normalize(eye.xyz)*min(diameter>3.22?.28:.068,len*.042);
    gl_PointSize=clamp(diameter*gain/len,2.,185.);
    gl_Position=projectionMatrix*eye;
   }`,
    fragmentShader: `
    uniform float mist;
    varying vec3 tint;
    void main(){
     vec2 p=gl_PointCoord*2.-1.;
     float d=dot(p,p);
     float core=exp(-165.*d);
     float halo=exp(-17.8*d)+(.221+.138*mist)*exp(-4.7*d);
     float streak=max(0.,1.-abs(p.y)*38.)*exp(-5.5*abs(p.x));
     float bulb=1.92*core+.194*halo+.321*streak;
     // On the direct phone path the halo is blended after display
     // conversion. Match the falloff of the scene-linear desktop image.
     #ifdef DIRECT_LIGHTS
       bulb*=mix(.048,.78,smoothstep(.09,1.8,bulb));
     #endif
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
  const drive = roadLamps(movingLight(sampleWalls), glow, source, axis, across, up, style)
  return (state, camera, car, screenHeight, quality) => {
    const { x, z } = state.focus
    n = 0
    const scale = evening.lamps.value
    const valet = atYard(x, z)
    const showPaint =
      !state.P.walk &&
      !state.ride &&
      !state.garage &&
      !car.spec.boat &&
      (scale > 0.0001 || evening.wetSky.value > 0 || valet != null)
    beginLights(state.P, showPaint)
    drive(state, camera, car, quality === 'eco')
    // Finish the dynamic texture transfer before the first shadow,
    // reflection or HDR draw. On tile renderers a mid-pass upload can
    // otherwise spill the entire multisample buffer to system memory.
    if (headUniforms.drivePower.value > 0.0001) renderer.initTexture(headUniforms.vehicleMap.value)
    if (scale > 0.0001) {
      if (dirty || Math.max(Math.abs(x - anchor.x), Math.abs(z - anchor.z)) > span * 0.123)
        rebuild(x, z, state.focus.y)
      for (const l of nearby) {
        const y = l.y + l.height - 0.074
        glow(l.x, y, l.z, 1.87 * scale, 1.36 * scale, 0.679 * scale, l.kind === 1 ? 2.66 : 3.46)
        if (showPaint) paintLight(l.x, y, l.z, 1, 0.669, 0.371, (l.kind === 1 ? 1.71 : 3.88) * scale, 0.317)
      }
    }
    if (showPaint && valet) {
      const [u, v] = valet.local(x, z)
      const lane = valet.lane(u)
      const y = valet.level + valet.clearance - 0.058
      if (v >= -3 && v < valet.depth && Math.abs(u - lane) < 3.23 && state.P.y < y) {
        const weight = (0.51 + 0.367 * scale) * Math.min(1, (v + 3) / 3)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const [X, Z] = valet.point(lane + a * 1.37, valet.stop + b * 1.643)
            paintLight(X, y, Z, 0.94, 1, 1.057, weight, 0.441)
          }
      }
    }
    if (showPaint) finishLights()
    lights.visible = n > 0
    if (!lights.visible) return
    gain.value = 0.5 * screenHeight * camera.projectionMatrix.elements[5]
    cloud.setDrawRange(0, n)
    for (const a of Object.values(cloud.attributes)) a.needsUpdate = true
  }
}
