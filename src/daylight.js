import * as T from 'three'

// Shared by the sky, windows, water, road lighting and the car's headlights.
// No second set of textures or additional shadow maps for evening driving.
export const evening = {
  dusk: { value: 0 },
  night: { value: 0 },
  lamps: { value: 0 },
  flightRange: { value: 0 },
  wetSky: { value: 0 },
  panorama: { value: null },
  solar: { value: new T.Vector3(-69, 53, 39).normalize() },
}
export const phases = ['day', 'sunset', 'night']
export const names = ['Day', 'Sunset', 'Night']
const key = 'brighton.sky'
function startMode() {
  const query = new URLSearchParams(location.search).get('light')
  if (phases.includes(query)) return query
  if (new URLSearchParams(location.search).get('start') === 'sunset') return 'sunset'
  try {
    const last = localStorage.getItem(key)
    if (phases.includes(last)) return last
  } catch {}
  return phases[0]
}
function sky(scene, t) {
  evening.panorama.value = t
  // The dome is sampled in world space, including in the rear view and
  // reflection camera. Stop the equirectangular photo at the horizon. A
  // bank of haze hides both its lower seam and the panoramic LOD boundary.
  const material = new T.ShaderMaterial({
    uniforms: { ...evening, horizonColor: { value: scene.fog.color } },
    depthWrite: false,
    side: T.BackSide,
    vertexShader: `
   varying vec3 ray;
   void main(){
    ray=position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }`,
    fragmentShader: `
   varying vec3 ray;
   uniform sampler2D panorama;
   uniform float dusk,night,wetSky,flightRange;
   uniform vec3 horizonColor,solar;
   float hash(vec2 p){
    vec3 t=fract(p.xyx*vec3(.1271,.11369,.1541));
    t+=dot(t,t.yzx+15.43);
    return fract(t.z*(t.x+t.y));
   }
   void main(){
    vec3 d=normalize(ray);
    float h=d.y;
    vec2 uv=vec2(fract(.5+(atan(d.z,d.x)+1.7)*.159154943),
     .5+asin(clamp(max(.0,h),.0,1.))*.318309886);
    // The panorama wraps at due west and again at its rotated texture
    // edge. Unwrap the horizontal derivative before choosing a mip level.
    // A one-pixel step across that seam would sample the whole sky.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);
    dy.x-=floor(dy.x+.5);
    vec3 photo=textureGrad(panorama,uv,dx,dy).rgb;
    vec3 col=photo;
    if(dusk+night>.001){
      float cloud=smoothstep(.091,.57,photo.r*.82+photo.g*.18);
      float altitude=clamp(h*1.29,0.,1.);
      float disk=length(d-solar);
      float facing=max(0.,dot(d,solar));
      vec3 low=mix(vec3(.99,.437,.187),vec3(1.98,.687,.142),pow(facing,6.));
      vec3 high=vec3(.066,.134,.295);
      vec3 gold=mix(low,high,1.-exp(-5.3*altitude));
      vec3 edges=mix(vec3(1.33,.56,.163),vec3(.271,.236,.313),smoothstep(.016,.82,h));
      edges*=.48+.87*photo.r+.72*facing*facing;
      gold=mix(gold,edges,cloud);
      gold+=vec3(1.,.56,.214)*(pow(facing,19.)*.56+pow(facing,246.)*.913);
      gold+=vec3(5.,3.56,1.71)*(1.-smoothstep(.018,.021,disk));
      vec3 moonlit=mix(vec3(.058,.099,.173),vec3(.0021,.0054,.0167),1.-exp(-5.1*altitude));
      moonlit+=vec3(.016,.021,.039)*photo*cloud;
      moonlit+=vec3(.314,.581,.936)*(pow(facing,33.)*.12+pow(facing,510.)*.31);
      moonlit+=vec3(1.09,1.214,1.49)*(1.-smoothstep(.016,.018,disk));
      vec2 star=uv*vec2(670.,335.);
      float strength=hash(floor(star));
      float fleck=1.-smoothstep(.028,.192,length(fract(star)-.5));
      moonlit+=vec3(.53,.655,.781)*smoothstep(.975,1.,strength)*fleck*(1.-cloud)*smoothstep(.072,.25,h);
      col=mix(col,gold,dusk);
      col=mix(col,moonlit,night);
    }
    vec3 clouded=mix(vec3(.087,.139,.225),vec3(.568,.595,.64),smoothstep(.019,.87,photo.r));
    col=mix(col,mix(clouded,vec3(.029,.045,.082)+.021*photo,night),wetSky*.87);
    float fade=smoothstep(-.009,.054+.037*night+.047*wetSky,h);
    if(flightRange>0.){
      float drop=clamp((cameraPosition.y+9.16)/flightRange,0.,.54);
      fade=smoothstep(-.017-.79*drop,.146+.036*night+.051*wetSky,h);
      vec3 thin=mix(vec3(.467,.678,.923),vec3(1.,.74,.53),pow(max(dot(solar,d),0.),4.));
      col=mix(col,thin,(1.-smoothstep(.015,.296,h))*(1.-night)*(1.-dusk)*(1.-wetSky)*.427);
    }
    gl_FragColor=vec4(col,1.);
    #include <tonemapping_fragment>
    // The mobile fog shader blends after the filmic tone curve. Keep its
    // exact colour at the lower edge of the sky, including in rain.
    gl_FragColor.rgb=mix(horizonColor,gl_FragColor.rgb,fade);
    #include <colorspace_fragment>
   }`,
  })
  const dome = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  dome.frustumCulled = false
  dome.renderOrder = 999
  scene.background = null
  scene.add(dome)
}
export function daylight(scene, sun, hemi) {
  const { dusk, night, solar, lamps, wetSky } = evening
  let mode = startMode(),
    blend = phases.indexOf(mode),
    from = blend,
    elapsed = 1
  const current = new T.Color(),
    gold = new T.Color(),
    moon = new T.Color()
  const dayRay = new T.Vector3(-69, 53, 39).normalize()
  const setting = new T.Vector3(-0.913, 0.146, 0.378).normalize()
  const moonRay = new T.Vector3(0.789, 0.368, 0.52).normalize()
  const paint = (color, a, b, c) => color.set(a).lerp(gold.set(b), dusk.value).lerp(moon.set(c), night.value)
  function select(name, save = true) {
    if (!phases.includes(name) || mode === name) return
    mode = name
    from = blend
    elapsed = 0
    if (!save) return
    try {
      localStorage.setItem(key, name)
    } catch {}
  }
  function update(dt, rain, pod, far, expanse = 0, flying = false) {
    evening.flightRange.value = flying ? far : 0
    if (elapsed < 1) {
      elapsed = Math.min(1, elapsed + dt * 1.28)
      blend = T.MathUtils.lerp(from, phases.indexOf(mode), elapsed * elapsed * (3 - 2 * elapsed))
    }
    const n = (night.value = Math.max(blend - 1, 0))
    const d = (dusk.value = Math.min(blend, 1))
    const l = (lamps.value = d * (0.35 + 0.65 * n))
    wetSky.value = rain ? 1 : 0
    solar.value.copy(dayRay).lerp(setting, d).lerp(moonRay, n).normalize()
    paint(sun.color, rain ? 0xdbebff : 0xffe3ba, 0xff9f56, 0x9abafe)
    sun.intensity =
      (rain ? 0.51 : 4.21) * (1 - d) + (rain ? 0.43 : 3.31) * d * (1 - n) + (rain ? 0.104 : 0.412) * n
    paint(hemi.color, 0xbfd9ff, 0xa6c4ff, 0xa9c4ff)
    paint(hemi.groundColor, 0xffdfc7, 0xe99576, 0x786e91)
    hemi.intensity = (rain ? 1.75 : 1.36) * (1 - d) + 1.02 * d * (1 - n) + 0.312 * n
    scene.environmentIntensity = 0.83 - 0.326 * d - 0.438 * n
    paint(scene.fog.color, rain ? 0x9ba9b9 : flying ? 0xbacddc : 0xc9d7df, 0xf39968, 0x304364)
    if (rain) scene.fog.color.lerp(current.set(0x869aac), 0.57 * d * (1 - n))
    scene.fog.density = pod
      ? (rain ? 2.95 : flying ? 1.825 : 2.22) / far
      : (rain ? 3.38 : 2.06 + 0.21 * l - 0.12 * expanse) / far
  }
  return {
    select,
    get mode() {
      return mode
    },
    get transitioning() {
      return elapsed < 1
    },
    sky: (t) => sky(scene, t),
    update,
  }
}
