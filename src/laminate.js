import * as T from 'three'
import { mobile, safe } from './device.js'
import { evening } from './daylight.js'
import full from './laminate.png'
import small from './laminate-small.png'

let map
function sheet() {
  if (!map) {
    map = new T.TextureLoader().load(mobile || safe ? small : full)
    map.name = 'Laminated glass'
    map.anisotropy = 2
  }
  return map
}

// Project one fracture pattern over the actual dentable glazing. It follows
// the slope and wrap at either end. A side strike is clipped at the pillars.
// Glass, lamp housings and wheels are all independent between parked cars.
const glassVertex = `
 varying vec3 pane;
 void main(){
   pane=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const glassFragment = `
 varying vec3 pane;
 uniform vec3 base,span;
 uniform vec4 frontPane,rearPane,leftPane,rightPane;
 uniform float dusk,wrap;
 uniform sampler2D cracks;
 void main(){
   vec3 p=pane-base;
   float along=(p.z-.5*span.z)/span.z;
   float across=(p.x-.5*span.x)/span.x;
   vec4 mark;
   vec2 q;
   if(wrap>.5 && abs(across)>.397 && abs(along)<.463){
     mark=across<0.?leftPane:rightPane;
     q=vec2(p.z,p.y);
   }else{
     bool rear=along>0. && wrap>.5;
     mark=rear?rearPane:frontPane;
     // Inclination adds distance along the screen. Retain a vertical
     // mapping on buses, upright windscreens and hatchback rear windows.
     float rake=clamp(span.z*.48/span.y-.32,0.,1.);
     float depth=rear?span.z-p.z:p.z;
     q=vec2(p.x,p.y*.89+min(p.y*1.7,depth)*rake*.31);
   }
   if(mark.w==0.)discard;
   vec2 uv=(q-mark.xy)*mark.zw+.5;
   if(any(greaterThan(abs(uv-.5),vec2(.499))))discard;
   float line=texture2D(cracks,uv).r;
   float rim=texture2D(cracks,uv-vec2(.0018,.0022)).r;
   float k=min(1.,line*1.75);
   vec3 shade=mix(vec3(.018,.027,.031),vec3(.682,.834,.895)*(1.-.54*dusk),k);
   gl_FragColor=vec4(shade,min(.93,k+rim*.61));
   #include <colorspace_fragment>
 }`

function splitMaterial(base, span, wrap) {
  const mark = () => ({ value: new T.Vector4(0, 0, 0, 0) })
  return new T.ShaderMaterial({
    vertexShader: glassVertex,
    fragmentShader: glassFragment,
    uniforms: {
      cracks: { value: sheet() },
      base: { value: base },
      span: { value: span },
      dusk: evening.night,
      frontPane: mark(),
      rearPane: mark(),
      leftPane: mark(),
      rightPane: mark(),
      wrap: { value: +wrap },
    },
    transparent: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    depthWrite: false,
  })
}

const bare = new Set(['single', 'shingle', 'rocket', 'dodger', 'comet', 'pelican'])
export function glazing(body, spec, type) {
  if (spec.bike || spec.boat || bare.has(type)) return
  // Use the broadest screen. Mirrors, instruments and visor glass sometimes
  // share the same finish, or a vehicle can have a separate tinted screen.
  let panel,
    span = new T.Vector3()
  const size = new T.Vector3()
  for (const g of body.children) {
    if (!g.isMesh || g.material.userData.coat !== 'glass') continue
    g.geometry.computeBoundingBox()
    g.geometry.boundingBox.getSize(size)
    if (size.x >= Math.max(0.6, span.x) && size.y > 0.162) {
      panel = g
      span.copy(size)
    }
  }
  if (!panel) return
  const low = panel.geometry.boundingBox.min.clone()
  if (spec.bus) {
    low.y = 1.04
    span.y = 1.13
  }
  const wrap = span.z > 1.08
  const mat = splitMaterial(low, span, wrap)
  const art = new T.Mesh(panel.geometry, mat)
  art.visible = false
  art.name = 'Fractured glass'
  art.renderOrder = 3
  panel.add(art)
  const u = mat.uniforms
  const marks = [u.frontPane, u.rearPane, u.leftPane, u.rightPane].map((entry) => entry.value)
  const mask = wrap ? 15 : 1
  function update(faults) {
    let present = 0
    for (let i = 0; i < 4; i++) {
      const hit = faults?.panes[i]
      if (!hit || !(mask & (1 << i))) {
        marks[i].w = 0
        continue
      }
      const across = i < 2 ? span.x : span.z
      const x = across * (0.5 + (i < 2 ? 0.347 : 0.44) * hit.x)
      const y = span.y * (0.16 + hit.y)
      const d = 1 / Math.min(span.x * 1.26, 0.38 + 1.736 * hit.radius)
      marks[i].set(x, y, (i % 2 ? -1 : 1) * d, d)
      present |= 1 << i
    }
    art.visible = !!present
    return present
  }
  return {
    mask,
    update,
    dispose() {
      art.removeFromParent()
      mat.dispose()
    },
  }
}

// A real plane in the bonnet group follows the suspension. Turning the
// camera moves the damage away with the glass rather than with the HUD.
export function innerScreen(group, car, eyeX, eyeY, eyeZ) {
  if (!car.screen) return
  const material = new T.MeshBasicMaterial({
    color: 0xb8d7e1,
    transparent: true,
    depthWrite: false,
    alphaMap: sheet(),
  })
  const glass = new T.Mesh(new T.PlaneGeometry(1, 1), material)
  group.add(glass)
  glass.name = 'Inside windscreen'
  glass.visible = false
  glass.renderOrder = 4
  glass.rotation.x = 0.251
  return {
    sync(aspect) {
      const front = car.wear.faults?.panes[0]
      glass.visible = !!front
      if (!front) return
      const width = Math.min(1.08, aspect * 0.72)
      const x = front.x * 0.438 - eyeX * 0.544
      const d = (0.395 + 1.32 * front.radius) * Math.min(1, 0.412 + 0.67 * width)
      glass.position.set(
        eyeX + Math.max(-width * 0.72, Math.min(width * 0.72, x)),
        eyeY - 0.214 + 0.318 * front.y,
        eyeZ - 0.837,
      )
      glass.scale.setScalar(d)
      material.opacity = 0.87 - 0.32 * evening.night.value
    },
    dispose() {
      material.dispose()
    },
  }
}
