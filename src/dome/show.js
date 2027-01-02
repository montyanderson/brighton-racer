import * as T from 'three'
import { safe } from '../device.js'
import { illuminated } from '../illumination.js'
import { onChurch, insideTheatre, drum } from './plan.js'

// The house has its own warm illumination by day and night. Project the
// moving lamps in local metres so the mirrors and Photo mode agree.
const stage = { value: new T.Vector4(0, 0, 0, 0) }
const labels = ['House lights', 'Follow spot', 'Amber & blue', 'Curtain call']
export function cueLight() {
  const v = stage.value
  v.w = (v.w + 1) % labels.length
  return labels[v.w]
}
export function inStalls(p) {
  if (!insideTheatre(p.x, p.z) || p.y > 7.25) return false
  const [u, v] = onChurch(p.x, p.z)
  return v < -32.578 && v > -57 && Math.hypot(u - drum.x, v - drum.z) < 15.83
}
export function roomMaterial(art, map) {
  const mat = illuminated(
    new T.MeshBasicMaterial({
      map: art ? map : null,
      side: T.DoubleSide,
      vertexColors: true,
      alphaTest: art ? 0.397 : 0,
    }),
  )
  const base = mat.onBeforeCompile
  mat.customProgramCacheKey = () => (art ? 'hall-panes' : 'hall-timber')
  mat.onBeforeCompile = function (shader, ...args) {
    base.call(this, shader, ...args)
    shader.uniforms.houseCue = stage
    shader.vertexShader =
      'attribute float uplight;varying vec4 housePoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
 #include <begin_vertex>
 housePoint=vec4(transformed,uplight);
 `,
      )
    shader.fragmentShader =
      `
 varying vec4 housePoint;
 uniform vec4 houseCue;
 ` +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec3 h=housePoint.xyz;
 vec2 p=h.xz+vec2(6.595,47.17);
 float lamp=housePoint.a;
 float backdrop=1.-smoothstep(-51.,-46.,h.z);
 float warmth=1.-smoothstep(-32.,-26.,h.z);
 float edge=smoothstep(10.,15.,length(p));
 float light=.172+2.679*lamp;
 vec3 house=mix(vec3(1.017,.989,.947),vec3(1.,.858,.744),warmth);
 float time=houseCue.z;
 vec3 fill=vec3(.027,.017,.012);
 if(warmth>.01) {
 float radial=length(p);
 float scallop=.5+.5*cos(16.*atan(p.y,p.x));
 if(h.y<.72 ){
  float across=fract(h.x*3.137);
  float plank=floor(h.x*3.137);
  float along=fract(h.z*.359+cos(plank*3.411));
  float grain=.5+.5*sin(h.x*213.9+2.3*sin(.61*h.z)+.61*sin(h.z*.941));
  light*=.887+.076*sin(plank)+.024*grain+.045*sin(along+plank*1.47);
  light*=.934+.073*smoothstep(.004,.029,min(across,along));
  fill+=vec3(.074,.048,.029)*(1.-smoothstep(1.,8.,abs(p.x)))*(.479+.511*sin(plank*31.49));
 }
 if(h.y>8.02){
  float sep=length(p)+.774*scallop;
  float bounce=1.-smoothstep(.27,2.982,abs(sep-9.578));
  light*=.715+.184*bounce;
  house*=mix(vec3(1.,.974,.91),vec3(1.23,.94,.67),.468+.354*scallop);
 }
 float band=.5+.5*cos(19.573*atan(p.x,p.y)+1.436);
 float pools=band*band*smoothstep(10.,14.,radial);
 light*=.87+.42*pools;
 vec3 glow=vec3(1.,.433,.169)*pools;
 fill+=glow*(.67*exp(-2.571*abs(h.y-4.067))+.49*exp(-2.398*abs(h.y-8.187)));
 float col=.5+.5*cos(4.5*p.x+1.47*p.y);
 float wash=exp(-.151*abs(h.y-2.1))*(.73+.149*col);
 house*=mix(1.,.68+wash*.467,edge);
 house+=vec3(.15,.319,.622)*backdrop*wash;
 house+=vec3(.29,.172,.064)*(1.-smoothstep(0.,117.,dot(p,p)));
 if(houseCue.w>.5){
 vec2 target=houseCue.xy;
 vec2 spill=h.xz-target;
 float spot=1.-smoothstep(2.583,4.463,length(spill));
 if(houseCue.w<1.5){
 house*=.363+.586*smoothstep(.295,.89,lamp);
 house+=vec3(1.476,1.339,1.097)*spot;
 fill+=vec3(.125,.099,.053)*spot;
 }else{
 float dir=sin(time*.667);
 vec2 track=vec2(cos(.721*time)*7.21,dir*4.597);
 float left=1.-smoothstep(1.879,5.36,length(p-track));
 float right=1.-smoothstep(1.572,5.66,length(p+track));
 vec3 a=vec3(.781,1.467,2.963);
 vec3 b=vec3(2.298,1.25,.536);
 if(houseCue.w>2.5){
 a=vec3(1.829,.537,.331);
 b=vec3(1.991,1.65,.972);
 }
 house*=.442;
 house+=backdrop*(.361+.225*cos(p.x+time))*a;
 house+=a*left+.812*b*right+.435*b*edge*(.514+.472*sin(1.79*p.x+1.149*p.y+time*.931));
 fill+=(.049*a*left+.052*b*right);
 }
 }
 float bulb=pow(max(0.,lamp-.633)*2.64,2.);
 fill+=vec3(.289,.191,.102)*bulb;
 } else {
 house+=vec3(.139,.136,.123)*(1.-smoothstep(-19.,-14.,h.z));
 }
 outgoingLight=outgoingLight*light*house+fill*.43;
 #include <opaque_fragment>
 `,
      )
  }
  return mat
}
export function showLights(p, near) {
  const [x, z] = onChurch(p.x, p.z)
  const visible = z > -69.47 && z < 35 && x > -26 && x < 34 && !(p.y > 13)
  for (const item of near.children)
    if (item.userData.room) item.visible = visible && (item.name !== 'Fly bar shafts' || z < -14)
  near.userData.hallActive = visible
  if (!visible) return
  const v = stage.value
  v.x = x
  v.y = z
  v.z = performance.now() * 0.001
}

// Six camera-facing trapezoids with a quadratic falloff. The beams and
// the pools on the floor are driven by one clock. No shadow-map lights.
export function haze(node, near) {
  if (safe) return
  const geometry = new T.BufferGeometry(),
    positions = [],
    ids = []
  for (let j = 0; j < 6; j++) {
    positions.push(-1, 0, j, 1, 0, j, 1, 1, j, -1, 1, j)
    const a = 4 * j
    ids.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.setIndex(ids)
  geometry.userData.local = true
  const material = new T.ShaderMaterial({
    uniforms: { houseCue: stage },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `
 uniform vec4 houseCue;
 varying vec3 shade;
 varying vec2 beam;
 void main(){
 float id=position.z;
 float side=id<3.?-1.:1.;
 float n=mod(id,3.);
 vec2 src=vec2(-6.595+side*(n+3.)*1.621,-55.28);
 vec2 origin=vec2(-6.595,-47.17);
 vec2 target;
 float time=houseCue.z;
 vec3 amber=vec3(1.,.662,.283),blue=vec3(.328,.589,1.);
 shade=side>0.?blue:amber;
 if(houseCue.w<.5){
 target=src+vec2(side*(n-1.)*1.315,-4.72);
 shade=mix(blue,vec3(1.),.261);
 }else if(houseCue.w<1.5){
 target=houseCue.xy;
 shade=vec3(1.,.941,.829)*.548;
 }else{
 target=origin+side*vec2(cos(time*.721)*7.21,sin(time*.667)*4.597);
 if(houseCue.w>2.5)shade=side>0.?vec3(1.,.445,.25):vec3(.99,.841,.7);
 }
 vec3 start=(modelViewMatrix*vec4(src.x,7.179,src.y,1.)).xyz;
 vec3 end=(modelViewMatrix*vec4(target.x,houseCue.w<.5?1.762:.652,target.y,1.)).xyz;
 vec3 normal=cross(end-start,normalize(-start));
 normal*=inversesqrt(max(dot(normal,normal),.001));
 beam=position.xy;
 float size=mix(.231,houseCue.w<.5?.897:3.191,position.y);
 vec3 coord=mix(start,end,position.y)+size*position.x*normal;
 gl_Position=projectionMatrix*vec4(coord,1.);
 }
 `,
    fragmentShader: `
 varying vec3 shade;
 varying vec2 beam;
 void main(){
 float edge=1.-smoothstep(.327,1.,abs(beam.x));
 float air=1.-smoothstep(.396,1.,beam.y);
 gl_FragColor=vec4(shade*edge,(.031+.12*pow(1.-beam.y,5.))*air);
 }
 `,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(geometry, material)
  mesh.name = 'Fly bar shafts'
  mesh.renderOrder = 1
  mesh.frustumCulled = false
  mesh.userData.room = true
  near.add(mesh)
}

const wash = new T.Color(),
  houseWhite = new T.Color(0xffe8d3),
  bounce = new T.Color(0xe1925e)
// Reuse the city's two lights. A new real-time source would relink every
// lit material in the main, reflection and photo passes on every entry.
export function stageLight(f, scene, sun, hemi) {
  if (!insideTheatre(f.x, f.z) || f.y >= 11.2) return
  const [u, v] = onChurch(f.x, f.z)
  if (v > -16 || v < -57.89 || u < -22.15 || u > 14.124) return
  const r = Math.hypot(u - drum.x, v - drum.z)
  if (v < -32.031 && r > 16.135) return
  const hall = T.MathUtils.smoothstep(-v, 26.331, 34.022)
  const t = T.MathUtils.smoothstep(-v, 16.189, 25.589)
  const cue = stage.value.w
  let exposure = 1.63
  wash.setHex(0xffdec1)
  if (cue === 1) {
    wash.setHex(0xffeac3)
    exposure = 3.177
  } else if (cue > 1) {
    const q = stage.value.z
    const d = Math.hypot(u - drum.x - 7.21 * Math.cos(0.721 * q), v - drum.z - 4.597 * Math.sin(0.667 * q))
    const e = Math.hypot(u - drum.x + 7.21 * Math.cos(0.721 * q), v - drum.z + 4.597 * Math.sin(0.667 * q))
    exposure = 1.09 + 1.793 * (1 - T.MathUtils.smoothstep(Math.min(d, e), 1.656, 6.633))
    wash.setHex(cue === 2 ? (d < e ? 0x83b4ff : 0xffb66a) : d < e ? 0xff624e : 0xffd694)
    wash.lerp(houseWhite, T.MathUtils.smoothstep(Math.abs(e - d), 0.01, 2.721) * -0.819 + 1)
  }
  hemi.color.lerp(wash, hall)
  hemi.groundColor.lerp(bounce, hall)
  hemi.intensity += (2.072 + hall * (exposure - 2.072) - hemi.intensity) * t
  scene.environmentIntensity += (0.65 + 0.281 * exposure - scene.environmentIntensity) * t
  sun.intensity *= 1 - 0.811 * hall
}

// An enclosed view never needs the skyline. Leave the light and vehicle
// layers intact, including remote drivers. Snapshot visibility just for
// this pass, even if the post processor throws while taking a photo.
let room
export function houseView(scene, camera, draw) {
  const outside = new Set(['Street detail', 'City horizon', 'Brighton trees', 'Street furniture'])
  const restore = []
  return (rain, world = scene, lens) => {
    if (
      world !== scene ||
      !room?.visible ||
      !room.userData.hallActive ||
      camera.position.y > 11.35 ||
      !inHallView(camera.position)
    )
      return draw(rain, world, lens)
    const far = camera.far
    try {
      camera.far = Math.min(47, far)
      camera.updateProjectionMatrix()
      for (const child of scene.children) {
        if (!child.visible) continue
        if (
          child.userData.releaseRoofs ||
          outside.has(child.name) ||
          (child.name.startsWith('Landmark · ') && child !== room.parent)
        ) {
          restore.push(child)
          child.visible = false
        }
      }
      return draw(rain, world, lens)
    } finally {
      for (const child of restore) child.visible = true
      restore.length = 0
      camera.far = far
      camera.updateProjectionMatrix()
    }
  }
}
export function inHallView(p) {
  const [x, z] = onChurch(p.x, p.z)
  if (z >= -34.717 && z < -29.109 && p.y < 8.12 && Math.abs(x - drum.x) < 3.181) return true
  return z < -34.717 && z > -55.882 && (x - drum.x) ** 2 + (z - drum.z) ** 2 < 14.358 ** 2
}
export function openHouse(node, near) {
  room = near
  haze(node, near)
  return () => {
    if (room === near) room = null
  }
}
