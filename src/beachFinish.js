import * as T from 'three'
import { tile } from './streetFinish.js'
import { mobile } from './device.js'
import { evening } from './daylight.js'

const time = { value: 0 }
let beach
export function beachTime(t) {
  time.value = t
}

// Surfaced with a 2.42 m field of stones. Preserve the same coordinate
// system along the whole coast including meshes in local landmark space.
export function shingle() {
  if (beach) return beach
  const scale = 3 / 2.42
  const mat = new T.MeshStandardMaterial({
    map: tile('beach' + (mobile ? '-small' : ''), scale, false),
    roughness: 0.875,
    side: T.DoubleSide,
  })
  if (!mobile) mat.normalMap = tile('beach-detail', scale, true)
  mat.userData.floor = true
  mat.customProgramCacheKey = () => 'shore-stones'
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, {
      beachTime: time,
      seaSun: evening.solar,
      seaRain: evening.wetSky,
      seaDusk: evening.dusk,
      seaNight: evening.night,
    })
    shader.vertexShader =
      'varying vec3 shinglePoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   #include <begin_vertex>
   shinglePoint=(modelMatrix*vec4(position,1.)).xyz;
  `,
      )
    shader.fragmentShader =
      `
   varying vec3 shinglePoint;
   uniform float beachTime,seaRain,seaDusk,seaNight;
   uniform vec3 seaSun;
   ` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `
    vec2 beachUv=vMapUv;
    vec3 toEye=cameraPosition-shinglePoint;
    float distanceToStones=length(toEye);
    vec3 viewRay=toEye/max(.01,distanceToStones);
    float nearby=1.-smoothstep(5.,24.,distanceToStones);
    float grainHeight=.5;
    #ifdef USE_NORMALMAP
      vec3 grains=texture2D(normalMap,vNormalMapUv).rgb;
      grainHeight=grains.b;
      // Limit the grazing-angle offset to less than a large pebble.
      beachUv+=(grainHeight-.547)*nearby*.0133*viewRay.xz/max(.33,viewRay.y);
    #endif
    vec2 p=shinglePoint.xz;
    float bands=texture2D(map,beachUv*vec2(.019,.051)).g;
    float sandColour=sin(p.x*.093-p.y*.121+bands*2.)*.068;
    float washLevel=sin(dot(p,vec2(-.28,.96))*.31+beachTime*1.7)*.18
      +sin(dot(p,vec2(.26,.966))*.67+beachTime*2.56)*.095;
    float tideMark=shinglePoint.y+9.16-washLevel*(1.+seaRain*.64);
    float swash=1.-smoothstep(.039,.28+.42*bands,tideMark+(grainHeight-.5)*.1);
    float waterMark=1.-smoothstep(.66,2.24,tideMark+washLevel-bands*.84);
    float wetness=max(waterMark,seaRain*.86);
    vec3 stones=texture2D(map,beachUv).rgb;
    stones*=mix(vec3(1.08,.927,.797),vec3(1.,.927,.887),waterMark);
    stones*=clamp(.845+bands*.826+sandColour,.712,1.26);
    diffuseColor.rgb*=stones*(1.-wetness*.47)*(1.-.17*swash);
  `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.37,wetness);
    roughnessFactor=mix(roughnessFactor,.181,swash);
  `,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `
    #ifdef USE_NORMALMAP
      vec2 slope=(grains.rg*2.-1.)*(.823+.156*nearby)*(1.-.54*swash);
      normal=normalize(tbn*vec3(slope,sqrt(max(.084,1.-dot(slope,slope)))));
    #endif
  `,
      )
      .replace(
        '#include <opaque_fragment>',
        `
    vec3 halfway=normalize(vec3(0.,1.,0.)+inverseTransformDirection(normal,viewMatrix));
    float facing=max(0.,dot(viewRay,halfway));
    float fresnel=pow(1.-facing,4.);
    float gleam=max(0.,dot(reflect(-viewRay,halfway),seaSun));
    vec3 skyLight=mix(vec3(.26,.42,.591),vec3(.672,.35,.158),seaDusk);
    vec3 shine=mix(vec3(1.,.94,.81),vec3(1.,.57,.22),seaDusk);
    float damp=swash+.23*wetness;
    outgoingLight+=damp*(1.-.93*seaNight)*(skyLight*fresnel*.49+
      shine*pow(gleam,118.)*.918*(1.-seaRain));
    #include <opaque_fragment>
  `,
      )
  }
  beach = mat
  return beach
}
