import { atBowl, atCafe, behindQuay } from './leisurePlan.js'
import { wash } from './wash.js'
import { basin } from './harbourMirror.js'
import cloudsShader from './clouds.glsl?raw'
import { evening } from './daylight.js'
import grainUrl from './textures/channel/waves.png'
import { mobile } from './device.js'
import { relief } from './grade.js'
import * as T from 'three'
import { beachTime } from './beachFinish.js'
export { shingle } from './beachFinish.js'
import { outer } from './streets.js'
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
  const grain = new T.TextureLoader().load(grainUrl)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.anisotropy = mobile ? 1 : 2
  const uniforms = {
    grain: { value: grain },
    panorama: evening.panorama,
    dawn: evening.dawn,
    sunlight: evening.sunlight,
    wind: evening.wind,
    openWater: { value: 0 },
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
    body: { value: new T.Vector4() },
    outline: { value: new T.Vector4() },
    time: { value: 0 },
    rain: { value: 0 },
    shore: { value: tex },
    mist: { value: scene.fog.color },
  }
  const shader = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    vertexShader: `
 uniform float time,rain,horizon,openWater;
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
  // The sea continues past the city's clip plane. Stretch the last
  // strips facing the Channel, retaining the same grid by the shore.
  float extension=openWater*smoothstep(348.,800.,max(abs(q.x),q.y));
  p.xz+=q*extension*5.9;
  float h=0.;slope=vec2(0.);
  swell(vec2(-.28,.96),.31,.18,1.7,p.xz,h);
  swell(vec2(.26,.966),.67,.095,2.56,p.xz,h);
  swell(vec2(-.55,.84),1.04,.052,3.21,p.xz,h);
  float harbour=smoothstep(1960.,2050.,p.x)*(1.-smoothstep(2920.,3060.,p.x))*smoothstep(1440.,1590.,p.z)*(1.-smoothstep(1900.,2020.,p.z));
  slope*=1.-.81*harbour;
  p.y+=h*(1.+rain*.64)*(1.-.81*harbour);world=p.xyz;
  gl_Position=projectionMatrix*viewMatrix*p;
  // On compact phones the far clip can start inside the regular grid.
  // Cap both parts together and leave enough depth bits for the sky.
  if(openWater>0.&&gl_Position.w>0.)gl_Position.z=min(gl_Position.z,gl_Position.w*.99999);
 }`,
    fragmentShader: `
 ${cloudsShader}
 uniform sampler2D shore,bed,dockImage,grain;
 uniform float dawn,sunlight;
 uniform float openWater;
 uniform mat4 dockView;
 uniform float reflectDocks;
 uniform float horizon,night,dusk,flightRange;
 uniform vec3 solar;
 uniform float time,rain;
 uniform vec3 mist;
 uniform vec4 wake,body,outline;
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
 // Long crests would otherwise turn into radial stripes between
 // the sparse vertices on the horizon. Sample their slopes directly.
 vec2 distantSlope(vec2 p){
   return vec2(-.28,.96)*.0558*cos(dot(p,vec2(-.28,.96))*.31+time*1.7)
     +vec2(.26,.966)*.06365*cos(dot(p,vec2(.26,.966))*.67+time*2.56);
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
  // Short crests from two crossing trains. The lookup stores analytic
  // slopes in RG, crest height in B and cellular foam in A. Derivatives
  // select the right wavelength at grazing angles without specular crawl.
  vec4 swellA=texture2D(grain,p*vec2(.049,.083)+clock*vec2(.037,.104));
  mat2 angle=mat2(.857,.515,-.515,.857);
  vec4 swellB=texture2D(grain,angle*p*vec2(.161,.236)+clock*vec2(-.071,.18));
  float n=swellA.b,n2=swellB.b;
  float breeze=.74+.42*noise(p*.063-clock*.095);
  vec2 rough=(swellA.rg-.5)*vec2(.32,.395)+(swellB.rg-.5)*vec2(.273,.317);
  vec2 ripple=rough*breeze*(1.+rain*.932)*(1.-.58*smoothstep(42.,303.,d))*(1.-.69*harbour);
  float reach=smoothstep(28.,87.,d);
  vec4 chop=texture2D(grain,p*vec2(.0097,.0187)+clock*vec2(.006,.0271));
  vec2 longer=(chop.rg-.5)*.24;
  vec2 slopes=mix(slope,distantSlope(p)*(1.-.81*harbour)-longer,reach);
  vec2 bent=-slopes*(1.+rain*.64)*(1.-.83*smoothstep(70.,414.,d))+ripple;
  vec3 normal=normalize(vec3(bent.x,1.,bent.y));
  vec3 ref=reflect(-eye,normal);
  float fresnel=.025+.975*pow(1.-clamp(dot(normal,eye),0.,1.),4.7);
  vec3 sky=mix(vec3(.373,.566,.774),vec3(.136,.321,.543),smoothstep(.01,.716,ref.y));
  ${
    mobile
      ? ''
      : `
  // Use the dome's actual cloud cover instead of a second sky texture.
  vec2 uv=skyUV(vec3(ref.x,abs(ref.y),ref.z));
  vec3 photo=textureLod(panorama,uv,4.1+rain*1.3).rgb;
  sky=mix(sky,photo,smoothstep(.018,.297,abs(ref.y))*.741);`
  }
  float shoal=(1.-smoothstep(5.,94.,depth))*(.62+.4*noise(p*vec2(.031,.09)));
  float clouds=clamp(.84+.34*noise(p*.013-clock*.018),.83,1.231);
  vec3 deep=mix(vec3(.012,.126,.146),vec3(.009,.059,.091),smoothstep(31.,293.,depth));
  vec3 water=mix(deep,vec3(.051,.264,.217),shoal);
  water=mix(water,vec3(.013,.127,.113),harbour);
  water*=clouds*(.811+.33*n+.127*n2);
  float duskBand=pow(max(0.,dot(normalize(ref.xz),normalize(solar.xz))),3.);
  sky=mix(sky,mix(vec3(.405,.212,.14)+vec3(.46,.177,.019)*duskBand,
    vec3(.152,.165,.282),smoothstep(.0,.71,ref.y)),dusk);
  sky=mix(sky,mix(vec3(.449,.195,.168)+vec3(.484,.178,.085)*duskBand,
    vec3(.11,.238,.374),smoothstep(.016,.7,ref.y)),dawn);
  sky=mix(sky,vec3(.038,.074,.145),night);
  water*=mix(vec3(1.),vec3(.704,.52,.537),dusk)*(1.-.903*night);
  float reflectivity=(.058+.71*fresnel)*(1.-.18*rain);
  vec3 col=mix(water,sky,reflectivity);
  col+=vec3(.024,.103,.075)*smoothstep(.62,.925,n)*max(0.,world.y+9.28)*(1.-night);
  float mirrorMask=0.;
  if(reflectDocks>.5&&(harbour>.001||reflectDocks>1.5)){
    vec4 k=dockView*vec4(p.x,-9.16,p.y,1.);
    vec2 pos=k.xy/max(.01,k.w)*.5+.5;
    vec2 distort=vec2(.083,.186)*(ripple+.333*slopes);
    float coast=step(1.5,reflectDocks);
    vec2 imageUv=pos+distort*mix(1.,.65,coast);
    vec4 reflected=texture2D(dockImage,imageUv);
    float border=max(abs(imageUv.x-.5),abs(imageUv.y-.5));
    float fade=1.-smoothstep(.463,.5,border);
    float mask=mix(harbour*(1.-smoothstep(42.,184.,d)),1.-smoothstep(140.,390.,d),coast);
    mirrorMask=mask*fade*reflected.a;
    col=mix(col,reflected.rgb,mirrorMask*(.396+.46*fresnel));
    col*=1.-mirrorMask*(.24+.147*coast);
  }
  vec3 sun=solar;
  float shine=max(0.,dot(ref,sun));
  vec3 beam=mix(mix(vec3(1.,.91,.64),vec3(1.83,.526,.108),dusk),vec3(.205,.338,.549),night);
  beam=mix(beam,vec3(1.716,.591,.249),dawn);
  beam*=sunlight*sunlight;
  col+=beam*(pow(shine,520.)*5.+pow(shine,48.)*.26)*(1.-mirrorMask*.96)*(1.-.84*rain);
  // Tight, moving highlights on the crests and a long band of reflected
  // light that remains visible looking across the water towards the west.
  float glitter=pow(max(dot(normalize(ref.xz),normalize(sun.xz)),0.),21.);
  glitter*=smoothstep(.55,.87,n2)*smoothstep(.01,.33,ref.y);
  col+=beam*glitter*1.26*(1.-rain)*(1.-mirrorMask*.94);
  // Whitewater rolls up the shingle, then strands a thin veil on
  // receding water. The edge is measured against the draped seabed.
  float wash=depth+1.67*sin(p.x*.178)+noise(p*.24)*1.73;
  float crest=sin(wash*.62+clock*1.91+noise(p*.091)*2.12+n*.76);
  float edge=(1.-smoothstep(.034,.57,shallow))*(1.-smoothstep(9.,24.,abs(depth)));
  float lace=clamp((swellA.a-.3137)*1.456,0.,1.);
  float bubbles=clamp((swellB.a-.3137)*1.456,0.,1.);
  float surf=(1.-smoothstep(1.1,33.,depth))*smoothstep(-15.,-4.,depth);
  float lip=smoothstep(.49,.97,crest+.27*(n-.5)+.22*(n2-.5));
  float foam=surf*lip*(.44+.34*lace+.628*smoothstep(.421,.724,n2));
  foam+=surf*smoothstep(.33,.82,n)*(.25+.65*bubbles);
  foam+=edge*(.51+.527*bubbles+.36*n);
  foam+=smoothstep(.71,.92,n)*smoothstep(.092,.251,world.y+9.16)*(.333+.67*swellB.b);
  foam*=.59+.69*max(bubbles,lace)+.271*n;
  col=mix(col,vec3(.12,.274,.196)*(1.-.914*night),edge*.42);
  // Local occlusion, float seams and the moving shadow of the
  // seaplane's high wing. These also work without a reflection buffer.
  vec2 delta=p-body.xy;
  if(outline.x>0.&&dot(delta,delta)<1444.){
    vec2 fwd=vec2(body.z,-body.w),right=body.wz;
    vec2 q=vec2(dot(delta,right),dot(delta,fwd));
    float jet=step(2.5,outline.x);
    float x=abs(abs(q.x)-1.302*jet);
    vec2 shape=vec2(x,q.y+.087)/outline.yz;
    float span=length(shape);
    float clearance=1.-smoothstep(.35,1.62,outline.w);
    float dark=clearance*(1.-smoothstep(.47,1.56,span));
    float collar=(1.-smoothstep(.12,.31,abs(span-.96)))*clearance;
    foam+=collar*(.07+.62*lace)*(.7+.31*n);
    col*=1.-dark*.684;
    if(jet>.5){
      vec2 proj=delta+solar.xz*((outline.w+3.06)/max(.18,solar.y));
      vec2 castAt=vec2(dot(proj,right),dot(proj,fwd))+ripple*1.52;
      float shadow=length(vec2(max(0.,abs(castAt.x)-6.56),castAt.y-.43));
      float penumbra=.64+.32*outline.w;
      float shade=1.-smoothstep(max(.01,.94-penumbra),1.02+penumbra,shadow);
      shade=max(shade,1.-smoothstep(.62,1.4+penumbra,
        length(vec2(castAt.x,max(0.,abs(castAt.y+1.)-3.5)))));
      col*=1.-shade*.526*(1.-smoothstep(.65,9.,outline.w))*(1.-.84*rain);
    }
  }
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
  if(flightRange<=0.){
    float offshore=smoothstep(21.,380.,depth)*openWater;
    float range=d/mix(1.,horizon,.27);
    vec3 horizonTint=mix(vec3(.083,.224,.316),vec3(.38,.209,.127),dusk);
    horizonTint=mix(horizonTint,vec3(.018,.036,.073),night);
    horizonTint=mix(horizonTint,mist,.177+.371*rain);
    vec3 horizonCol=mix(mist,horizonTint,offshore);
    col=mix(col,horizonCol,smoothstep(${mobile ? '92.,361.' : '128.,713.'},range)*(1.-.21*offshore));
    col=mix(col,horizonCol,smoothstep(710.,2540.,range));
  }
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
  return (wet, p, t, panoramic, expanse, state, moored) => {
    const hull = state.ride?.flight?.p.plane ? state.ride.flight.p : p
    const outline = uniforms.outline.value
    const vessel = hull.plane || hull.afloat ? hull : moored?.position
    if (vessel && vessel.y < 3) {
      const angle = vessel === hull ? hull.angle : -moored.rotation.y
      uniforms.body.value.set(vessel.x, vessel.z, Math.sin(angle), Math.cos(angle))
      if (hull.plane || vessel !== hull) outline.set(3, 0.41, 3.63, Math.max(0, vessel.y + 9.16))
      else if (hull.spec?.jet) outline.set(1, 0.634, 1.68, 0)
      else outline.set(2, 1.145, hull.spec?.boat ? 3.46 : 2.41, 0)
    } else outline.x = 0
    tracks.update(hull, t, state)
    beachTime(t)
    const extent = 1 + (mobile ? 3.58 : 2.02) * (panoramic ? 1 : expanse)
    uniforms.horizon.value = extent
    uniforms.time.value = t
    uniforms.wake.value.set(hull.x, hull.z, hull.afloat ? hull.vx : 0, hull.afloat ? hull.vz : 0)
    uniforms.rain.value = wet ? 1 : 0
    water.position.set(Math.round(p.x / 4) * 4, -9.16, Math.round(p.z / 4) * 4)
    const line = profile[Math.max(0, Math.min(profile.length - 1, Math.round((p.x + 8192) / spacing)))]
    uniforms.openWater.value = T.MathUtils.smoothstep(p.z - line, -491, -152)
    // When inland, spend the triangles on the visible street. Keep the
    // same wave function and extent to avoid a moving seam offshore.
    water.geometry =
      !panoramic && !p.afloat && ((p.z < line - 146 && p.y > -3.96) || behindQuay(p)) ? horizon : grid
    water.visible = p.flying ? p.z > line - 2400 : p.z > line - 1080 && !atBowl(p) && !atCafe(p)
    return p.z - line
  }
}
