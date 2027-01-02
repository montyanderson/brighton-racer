import * as T from 'three'
import { evening } from './daylight.js'
import { mobile } from './device.js'
import { roadFilm } from './valet/finish.js'
import { highlights } from './bodyLight.js'
import scrapes from './abrasion.png'
let abrasion
function wearMap() {
  if (!abrasion) {
    abrasion = new T.TextureLoader().load(scrapes)
    abrasion.wrapS = abrasion.wrapT = T.RepeatWrapping
    abrasion.anisotropy = 2
  }
  return abrasion
}

function scratches(s) {
  s.uniforms.scuffMap = { value: wearMap() }
  s.vertexShader =
    'attribute vec2 panelStrain; varying vec2 dent;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n dent=panelStrain;')
  s.fragmentShader =
    'varying vec2 dent; uniform sampler2D scuffMap;\n' +
    s.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `
    #include <metalnessmap_fragment>
    float force=max(dent.x,dent.y);
    if(force>.026) {
      vec3 p=bodyPoint;
      // Draw along the length of a door and across a bumper. Continue
      // over the lip of the boot or bonnet instead of stretching bands.
      vec2 along=vec2(p.z*.756,p.y*2.32+p.z*.118+p.x*.821);
      vec2 across=vec2(p.x*.728,p.y*2.7+p.z*.927-p.x*.086);
      float fleck=texture2D(scuffMap,dent.x>dent.y?along:across).r;
      float wipe=smoothstep(.032,.79,force);
      float exposed=smoothstep(.21,.52,fleck*mix(.37,1.21,wipe));
      float primer=smoothstep(.064,.27,fleck)*wipe;
      vec3 coat=mix(diffuseColor.rgb,vec3(.055,.058,.063),primer*.88);
      coat=mix(coat,vec3(.498,.502,.47),exposed);
      diffuseColor.rgb=mix(diffuseColor.rgb,coat,wipe);
      roughnessFactor=mix(roughnessFactor,.741-.34*exposed,primer);
      metalnessFactor=mix(metalnessFactor,.12+.67*exposed,primer);
    }
    `,
    )
}

// The filtered environment supplies the broad bodywork response. A second,
// sharper lobe comes from the very same street cube, before PMREM. Reading
// the current binding keeps the garage, travel and context recovery in sync.
export function polish(m, glass, soil) {
  if (!m.isMeshStandardMaterial) return
  m.customProgramCacheKey = () => (glass ? 'driven-glass' : 'driven-paint')
  if (!glass && !mobile) m.defaultAttributeValues = { panelStrain: [0, 0] }
  m.onBeforeCompile = (s) => {
    highlights(s, glass)
    roadFilm(s, glass, soil)
    if (mobile) return
    s.uniforms.streetProbe = {
      get value() {
        return m.envMap?.isCubeTexture ? m.envMap : null
      },
    }
    s.uniforms.probeReady = {
      get value() {
        return m.envMap?.isCubeTexture ? 1 : 0
      },
    }
    s.uniforms.drops = evening.wetSky
    s.fragmentShader =
      'uniform samplerCube streetProbe; uniform float probeReady,drops;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        if(probeReady>.5) {
          vec3 eye=normalize(vViewPosition);
          float facing=clamp(dot(normal,eye),0.,1.);
          float glint=pow(1.-facing,4.);
          vec3 r=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
          // Thin beads on exposed surfaces disperse wet highlights.
          vec3 p=bodyPoint;
          float spread=0.;
          float wetPaint=max(drops,soaked);
          if(wetPaint>.0){
            vec2 q=(p.xz+p.y*vec2(.79,1.13))*84.;
            vec2 id=floor(q);
            vec2 noise=fract(vec2(dot(id,vec2(.7548777,.5698403)),dot(id,vec2(.3247,.1193))));
            vec2 v=fract(q)-.214-.572*noise;
            float bead=(1.-smoothstep(.012,.061,dot(v,v)))*smoothstep(.465,.81,noise.x);
            bead*=wetPaint;
            bead*=1.-smoothstep(.37,1.18,length(fwidth(q)));
            r.xy+=v*bead*.51;
            spread=bead*.61;
          }
          ${
            glass
              ? `vec3 image=textureLod(streetProbe,r,.33+spread).rgb;
               float tint=clamp(diffuseColor.g*12.,0.,.48);
               outgoingLight=outgoingLight*.94+image*vec3(.91,1.,1.06)*(.127+.072*tint+.421*glint)*(1.-.88*residue);`
              : `float glossy=1.-smoothstep(.244,.63,roughnessFactor);
               vec3 image=textureLod(streetProbe,r,.653+roughnessFactor*3.27+spread).rgb;
               float bounce=(.037+.206*glint+.028*wetPaint+.038*roadFilm.w)*glossy;
               float skirt=smoothstep(.14,.83,bodyPoint.y);
               outgoingLight*=.774+.196*skirt;
               outgoingLight+=image*bounce*(.56+.44*skirt);`
          }
        }
        #include <opaque_fragment>
        `,
      )
    if (!glass) scratches(s)
  }
}

// One draw, like the original soft ground shadow. Measure the tyre centres
// on this rig so the contact patches move with the model and its wheelbase.
export function underbody(mesh, wheels, spec) {
  const bus = !!spec.bus
  const width = bus ? 1.21 : (spec.halfWidth ?? 1.04)
  const length = bus ? 4.64 : (spec.halfLength ?? 2.31)
  const span = 2 * (width + 1.06),
    depth = 2 * (length + 1.89)
  let track = 0,
    front = 0,
    rear = 0
  for (const { hub } of wheels) {
    track = Math.max(track, Math.abs(hub.position.x))
    front = Math.min(front, hub.position.z)
    rear = Math.max(rear, hub.position.z)
  }
  const state = new T.Vector2(1, 0)
  mesh.scale.set(span, 1, depth)
  mesh.material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      body: { value: new T.Vector4(width, length, span, depth) },
      tyres: { value: new T.Vector3(track, front, rear) },
      ride: { value: state },
      lamps: evening.lamps,
      rain: evening.wetSky,
    },
    vertexShader: `
      varying vec2 coord;
      void main() {
        coord=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      uniform vec4 body;
      uniform vec3 tyres;
      uniform vec2 ride;
      uniform float lamps,rain;
      void main() {
        vec2 p=(coord-.5)*body.zw;
        p.y=-p.y;
        p.x=abs(p.x);
        vec2 d=abs(p)-body.xy*.914;
        float r=length(max(d,0.))+min(max(d.x,d.y),0.);
        vec2 q=vec2(p.x-tyres.x,min(abs(p.y-tyres.y),abs(p.y-tyres.z)));
        float contact=(1.-smoothstep(.045,.439,length(q*vec2(1.36,.9))))*ride.x;
        float shade=(1.-smoothstep(-.313,.748,r))*.697*ride.x;
        float dark=mix(shade,.97,contact);
        vec2 rear=(p-vec2(body.x*.704,body.y+.176))*vec2(1.14,.605);
        float pool=(.19+.224*rain)*lamps*ride.y*max(0.,1.-dot(rear,rear));
        vec3 spill=vec3(.72,.017,.003)*pool*pool;
        float a=min(.984,dark+pool*.41);
        gl_FragColor=vec4(vec3(.0021,.0024,.0036)+spill/max(a,.001),a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  return (height, braking, driving) => {
    state.set(1 / (1 + 1.79 * Math.max(0, height)), driving ? (braking ? 1.4 : 0.53) : 0)
  }
}
