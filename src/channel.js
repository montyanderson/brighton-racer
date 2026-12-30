import { atBowl, atCafe, behindQuay } from './leisurePlan.js'
import { wash } from './wash.js'
import { basin } from './harbourMirror.js'
import { evening } from './daylight.js'
import { mobile, far } from './device.js'
import { relief } from './grade.js'
import * as T from 'three'
import { canvas, tau } from './art.js'
import { outer } from './streets.js'
let material
export function shingle() {
  if (material) return material
  const map = canvas(1024, 1024, (g) => {
    let seed = 260
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    g.fillStyle = '#967962'
    g.fillRect(0, 0, 1024, 1024)
    const shades = [
      '#937d67',
      '#a9977c',
      '#dac5a5',
      '#a88465',
      '#ba916f',
      '#baa795',
      '#797674',
      '#c6ac8e',
      '#dec9a9',
      '#7a6354',
      '#534f4c',
    ]
    for (let i = 0; i < 38000; i++) {
      const x = rand() * 1024,
        y = rand() * 1024,
        r = 1.6 + rand() * 6.2,
        a = rand() * Math.PI
      g.fillStyle = '#382e2679'
      g.beginPath()
      g.ellipse(x - 0.9, y + 1.4, r * 1.17, r * 0.82, a, 0, tau)
      g.fill()
      g.fillStyle = shades[Math.floor(rand() * shades.length)]
      g.beginPath()
      g.ellipse(x, y, r, r * 0.72, a, 0, tau)
      g.fill()
      g.fillStyle = '#fff4db57'
      g.beginPath()
      g.ellipse(x + r * 0.22, y - r * 0.39, r * 0.37, r * 0.144, -0.18, 0, tau)
      g.fill()
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  material = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: 0.029,
    roughness: 0.89,
    side: T.DoubleSide,
  })
  material.userData.floor = true
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying float altitude;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\naltitude=position.y;')
    shader.fragmentShader =
      'varying float altitude;\n' +
      shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\nfloat dryness=smoothstep(-9.1,-7.5,altitude);diffuseColor.rgb*=.42+.58*dryness;roughnessFactor=mix(.22,.87,dryness);',
      )
  }
  return material
}
const coast = outer.shore.slice().sort((a, b) => a[0] - b[0])
// Some of the narrow beaches below the cliffs have a mapped waterline
// but no land polygon. Trace the low ground landward from that line.
// Keep the infill beneath mapped paths, roads and detailed beach polygons.
export function* foreshore() {
  let last,
    index = 1
  for (let x = -7740; x <= 8832; x += 12) {
    if (x > -2250 && x < 3072) {
      last = null
      continue
    }
    while (index < coast.length - 1 && coast[index][0] < x) index++
    const [a, u] = coast[index - 1],
      [b, v] = coast[index]
    const z = u + (v - u) * T.MathUtils.clamp((x - a) / Math.max(0.01, b - a), 0, 1)
    const bottom = z + 12
    let top = bottom
    while (top > z - 79 && relief(x, top - 2) < -3.35) top -= 2
    if (last && top < bottom && last[0][1] < last[1][1]) yield [last[0], [x, top], [x, bottom], last[1]]
    last = [
      [x, top],
      [x, bottom],
    ]
  }
}
export function channel(scene) {
  // Encode the surveyed shore as a local distance reference for breaking waves.
  const samples = mobile ? 2048 : 8192,
    spacing = 18432 / samples
  const profile = new Float32Array(samples)
  let j = 1
  for (let i = 0; i < profile.length; i++) {
    const x = i * spacing - 8192
    while (j < coast.length - 1 && coast[j][0] < x) j++
    const [a, u] = coast[j - 1],
      [b, v] = coast[j]
    profile[i] = u + (v - u) * T.MathUtils.clamp((x - a) / Math.max(0.01, b - a), 0, 1)
  }
  const tex = new T.DataTexture(profile, samples, 1, T.RedFormat, T.FloatType)
  tex.needsUpdate = true
  // Sample the beach below each wave so that the foam reaches the actual
  // shingle, even where the slope changes between groynes.
  const heights = new Uint8Array(samples * 64)
  for (let x = 0; x < samples; x++)
    for (let y = 0; y < 64; y++) {
      const floor = relief(x * spacing - 8192, profile[x] + y - 38)
      heights[y * samples + x] = Math.round(255 * T.MathUtils.clamp((floor + 12) / 6, 0, 1))
    }
  const bed = new T.DataTexture(heights, samples, 64, T.RedFormat)
  bed.magFilter = bed.minFilter = T.LinearFilter
  bed.needsUpdate = true
  const tracks = wash()
  const uniforms = {
    washMap: { value: tracks.map },
    washFrame: { value: tracks.frame },
    ...basin,
    bed: { value: bed },
    horizon: { value: 1 },
    flightRange: evening.flightRange,
    dusk: evening.dusk,
    night: evening.night,
    solar: evening.solar,
    wake: { value: new T.Vector4() },
    time: { value: 0 },
    rain: { value: 0 },
    shore: { value: tex },
    mist: { value: scene.fog.color },
  }
  const shader = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
 uniform float time,rain,horizon;
 varying vec3 world;
 varying vec2 slope;
 void swell(vec2 direction,float k,float height,float speed,vec2 p,inout float y){
  float phase=dot(direction,p)*k+time*speed;
  y+=sin(phase)*height;
  slope+=cos(phase)*height*k*direction;
 }
 void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  // Extend only the outer grid. Keep full resolution and phase at the hull.
  vec2 q=position.xz;
  p.xz+=q*smoothstep(vec2(96.),vec2(803.),abs(q))*(horizon-1.);
  float h=0.;slope=vec2(0.);
  swell(vec2(-.28,.96),.31,.18,1.7,p.xz,h);
  swell(vec2(.26,.966),.67,.095,2.56,p.xz,h);
  swell(vec2(-.55,.84),1.04,.052,3.21,p.xz,h);
  float harbour=smoothstep(1960.,2050.,p.x)*(1.-smoothstep(2920.,3060.,p.x))*smoothstep(1440.,1590.,p.z)*(1.-smoothstep(1900.,2020.,p.z));
  slope*=1.-.81*harbour;
  p.y+=h*(1.+rain*.64)*(1.-.81*harbour);world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
 }`,
    fragmentShader: `
 uniform sampler2D shore,bed,dockImage;
 uniform mat4 dockView;
 uniform float reflectDocks;
 uniform float horizon,night,dusk,flightRange;
 uniform vec3 solar;
 uniform float time,rain;
 uniform vec3 mist;
 uniform vec4 wake;
 uniform sampler2D washMap;
 uniform vec3 washFrame;
 varying vec3 world;
 varying vec2 slope;
 float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float tide(vec2 p){
  mat2 rot=mat2(.83,.56,-.56,.83);
  return noise(p)*.56+noise(rot*p*2.13)*.29+noise(p*4.28)*.15;
 }
 void main(){
  vec2 p=world.xz;
  vec3 eye=normalize(cameraPosition-world);
  float d=length(cameraPosition-world);
  float u=(p.x+8192.)/${spacing.toFixed(2)};
  float z=mix(texture2D(shore,vec2((floor(u)+.5)/${samples}.,.5)).r,texture2D(shore,vec2((floor(u)+1.5)/${samples}.,.5)).r,fract(u));
  float depth=p.y-z+7.5;
  float seabed=texture2D(bed,vec2((u+.5)/${samples}.,(p.y-z+38.5)/64.)).r*6.-12.;
  float shallow=max(0.,world.y-seabed);
  float harbour=smoothstep(1960.,2050.,p.x)*(1.-smoothstep(2920.,3060.,p.x))*smoothstep(1440.,1590.,p.y)*(1.-smoothstep(1900.,2020.,p.y));
  float clock=time*(1.+rain*.23);
  float n=tide(p*vec2(.59,1.53)+vec2(clock*.29,clock*.73));
  float n2=tide(p*vec2(1.31,3.41)+vec2(19.-clock*.61,clock*1.21));
  vec2 ripple=vec2(n-.5,n2-.5)*(.45+rain*.23)*(1.-.74*smoothstep(30.,290.,d));
  ripple*=1.-.62*harbour;
  vec3 normal=normalize(vec3(-slope.x+ripple.x,1.,-slope.y+ripple.y));
  vec3 ref=reflect(-eye,normal);
  float fresnel=.05+.95*pow(1.-max(0.,dot(normal,eye)),4.);
  vec3 sky=mix(vec3(.39,.58,.76),vec3(.12,.36,.62),smoothstep(.0,.73,ref.y));
  sky+=.17*smoothstep(.54,.83,tide(ref.xz*8.));
  vec3 water=mix(vec3(.039,.229,.197),vec3(.009,.079,.122),smoothstep(1.,135.,depth));
  water=mix(water,vec3(.013,.127,.113),harbour);
  water*=.74+.51*n;
  sky=mix(sky,mix(vec3(.829,.328,.111),vec3(.152,.165,.282),smoothstep(.0,.71,ref.y)),dusk);
  sky=mix(sky,vec3(.062,.107,.195),night);
  water*=mix(vec3(1.),vec3(.853,.543,.536),dusk)*(1.-.848*night);
  vec3 col=mix(water,sky,fresnel*(.56+.36*dusk));
  if(reflectDocks>.5&&harbour>.001){
    vec4 k=dockView*vec4(p.x,-9.16,p.y,1.);
    vec2 pos=k.xy/k.w*.5+.5;
    vec2 distort=vec2(.078,.17)*(ripple+.3*slope);
    vec4 reflected=texture2D(dockImage,pos+distort);
    float mask=harbour*reflected.a*(1.-smoothstep(42.,184.,d));
    col=mix(col,reflected.rgb,mask*(.39+.52*fresnel));
    col*=1.-.24*mask;
  }
  vec3 sun=solar;
  float shine=max(0.,dot(ref,sun));
  vec3 beam=mix(mix(vec3(1.,.91,.64),vec3(1.83,.526,.108),dusk),vec3(.205,.338,.549),night);
  col+=beam*(pow(shine,520.)*5.+pow(shine,48.)*.26);
  // Tight, moving highlights on the crests and a long band of reflected
  // light that remains visible looking across the water towards the west.
  float glitter=pow(max(dot(normalize(ref.xz),normalize(sun.xz)),0.),21.);
  glitter*=smoothstep(.55,.87,n2)*smoothstep(.01,.33,ref.y);
  col+=beam*glitter*1.45*(1.-rain);
  float wash=depth+1.44*sin(p.x*.24)+n*2.42;
  float crest=sin(wash*.69+clock*1.82+noise(p*.17)*1.65);
  float foam=(smoothstep(.58,.99,crest)*smoothstep(.27,.72,n2)+.57*(1.-smoothstep(-3.,4.,wash)))*(1.-smoothstep(3.,32.,depth));
  foam+=smoothstep(.77,.95,n2)*smoothstep(.08,.21,world.y+9.16);
  float lace=tide(vec2(p.x*2.18,p.y*3.1+clock*.86));
  foam*=smoothstep(.14,.63,lace);
  foam+=smoothstep(.36,.85,lace)*smoothstep(.46,.99,crest)*(1.-smoothstep(1.,13.,depth));
  float edge=(1.-smoothstep(.04,.52,shallow))*(1.-smoothstep(8.,23.,abs(depth)));
  foam+=edge*(.45+.6*lace);
  col=mix(col,vec3(.119,.335,.265)*(1.-.916*night),edge*.41);
  // Foam breaks into disconnected flecks over the wet pebbles.
  float nearFoam=(1.-smoothstep(8.,34.,d))*edge;
  float bubbles=noise(p*vec2(29.,39.)+n*3.+clock*.6);
  foam*=1.-nearFoam*.53*smoothstep(.48,.78,bubbles);
  float knots=length(wake.zw);
  if(knots>.5){
    vec2 dir=wake.zw/knots;
    vec2 toCar=wake.xy-world.xz;
    float behind=dot(dir,toCar);
    float side=abs(dot(vec2(-dir.y,dir.x),toCar));
    float wakeLength=min(14.,4.+2.1*knots);
    float fade=(1.-smoothstep(0.,wakeLength,behind))*smoothstep(-2.5,-1.3,behind);
    float line=abs(side-(1.03+.31*behind+.41*(lace-.5)));
    float spray=1.-smoothstep(.09,.44+max(0.,behind)*.091,line);
    float wash=1.-smoothstep(0.,1.3+.24*max(0.,behind),side);
    foam+=fade*(.32+.8*bubbles)*(.51*wash+1.4*spray)*smoothstep(.5,4.,knots);
  }
  if(washFrame.z>0.){
    vec2 coord=(p-washFrame.xy)*washFrame.z;
    float edge=max(abs(coord.x),abs(coord.y));
    if(edge<.5){
      float trail=texture2D(washMap,coord+.5+(vec2(lace,n2)-.5)*.0038).r;
      foam+=trail*(1.-smoothstep(.424,.498,edge))*(.16+lace*.474+bubbles*1.26);
    }
  }
  col=mix(col,mix(vec3(.84,.92,.91),vec3(.936,.575,.399),dusk)*(1.-.879*night),clamp(foam,0.,1.)*(1.-harbour*.94));
  // Distort the pier's silhouette in the reflected view and attenuate
  // diffuse light directly below the timber deck.
  vec2 pier=p-vec2(-68.,787.5);
  float along=dot(pier,vec2(-.092,.996));
  float across=dot(pier,vec2(.996,.092));
  float width=8.+11.*smoothstep(36.,62.,along)+18.*smoothstep(339.,371.,along);
  float span=smoothstep(0.,6.,along)*(1.-smoothstep(494.,512.,along));
  float shade=span*(1.-smoothstep(width-1.,width+4.,abs(across-2.3)));
  vec2 bounce=p+ref.xz*(6.71/max(.045,ref.y));
  vec2 pierRay=bounce-vec2(-68.,787.5);
  float t=dot(pierRay,vec2(-.092,.996));
  float image=(1.-smoothstep(width,width+9.,abs(dot(pierRay,vec2(.996,.092)))))*step(2.,t)*step(t,509.)*step(.04,ref.y);
  col*=1.-.38*shade-.29*image;
  col+=.018*vec3(.55,.76,.87)*smoothstep(.45,.7,n2);
  float pierGlow=exp(-abs(across)*.092)*span*step(.16,n)*(.086+.48*pow(n2,5.));
  col+=night*vec3(1.,.576,.147)*pierGlow;
  col=mix(col,vec3(.106,.165,.20)*(1.-.841*night)+col*.31,rain*.75);
  if(flightRange<=0.)col=mix(col,mix(mist,vec3(.46,.64,.78),(.43-rain*.35)*(1.-dusk)*(1.-smoothstep(1.,1.75,horizon))),smoothstep(${mobile ? '70.,' + (far - 12) + '.' : '145.,640.-rain*260.'},d/horizon));
  if(horizon>1.&&flightRange<=0.)col=mix(col,mist,smoothstep(300.,${mobile ? '644.' : '1836.'},d));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  if(flightRange>0.){
    float airDistance=max(0.,d-44.)/flightRange;
    float depth=(1.68+rain*1.18)*airDistance;
    float haze=max(1.-exp(-depth*depth),smoothstep(.68,.95,airDistance));
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mist,haze);
  }
  #include <colorspace_fragment>
 }`,
  })
  // Concentrate the wave mesh under the viewer. Only the distant horizon
  // needs wide spacing, where the ripples are subpixel.
  function waveGrid(divisions) {
    const grid = new T.PlaneGeometry(2, 2, divisions, divisions).rotateX(-Math.PI / 2)
    const pos = grid.attributes.position
    const spread = (t) => t * (91 + 712 * t * t)
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, spread(pos.getX(i)), 0, spread(pos.getZ(i)))
    return grid
  }
  const grid = waveGrid(mobile ? 96 : 272)
  const horizon = waveGrid(mobile ? 48 : 96)
  const water = new T.Mesh(grid, shader)
  water.frustumCulled = false
  scene.add(water)
  return (wet, p, t, panoramic, expanse, state) => {
    const hull = state.ride?.flight?.p.plane ? state.ride.flight.p : p
    tracks.update(hull, t, state)
    const extent = 1 + (mobile ? 3.58 : 2.02) * (panoramic ? 1 : expanse)
    uniforms.horizon.value = extent
    uniforms.time.value = t
    uniforms.wake.value.set(hull.x, hull.z, hull.afloat ? hull.vx : 0, hull.afloat ? hull.vz : 0)
    uniforms.rain.value = wet ? 1 : 0
    water.position.set(Math.round(p.x / 4) * 4, -9.16, Math.round(p.z / 4) * 4)
    const line = profile[Math.max(0, Math.min(profile.length - 1, Math.round((p.x + 8192) / spacing)))]
    // When inland, spend the triangles on the visible street. Keep the
    // same wave function and extent to avoid a moving seam offshore.
    water.geometry =
      !panoramic && !p.afloat && ((p.z < line - 146 && p.y > -3.96) || behindQuay(p)) ? horizon : grid
    water.visible = p.flying ? p.z > line - 2400 : p.z > line - 1080 && !atBowl(p) && !atCafe(p)
    return p.z - line
  }
}
