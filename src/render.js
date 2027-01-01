import { prepareTraffic } from './coachbuilder.js'
import { groundCover } from './landCover.js'
import { illuminated } from './illumination.js'
import { mobile } from './device.js'
import { roadGrid } from './grade.js'
import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'

// A single screen-space pass keeps contact shading, highlights, and colour
// grading consistent across the road, characters and painted metal.
export function createRenderer(renderer, scene, camera, economy = () => false) {
  if (mobile) {
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    return { render: (_, world = scene) => renderer.render(world, camera) }
  }
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(renderer.capabilities.maxSamples, matchMedia('(pointer:coarse)').matches ? 0 : 2),
  })
  const uniforms = {
    frame: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    clip: { value: new T.Vector2(camera.near, camera.far) },
    wet: { value: 0 },
    economy: { value: false },
  }
  const grade = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  varying vec2 coord;
  uniform sampler2D frame,depth;
  uniform vec2 pixel,clip,lens;
  uniform float wet;
  uniform bool economy;
  vec3 pointAt(vec2 uv){
   float z=texture2D(depth,uv).x;
   float d=clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
   return vec3((2.*uv-1.)*d*lens,-d);
  }
  vec3 shorter(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
  float occlusion(vec3 p){
   if(p.z< -85.)return 1.;
   vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
   vec3 a=shorter(pointAt(coord+dx)-p,p-pointAt(coord-dx));
   vec3 b=shorter(pointAt(coord+dy)-p,p-pointAt(coord-dy));
   vec3 n=normalize(cross(a,b));
   float radius=clamp(.048/(-p.z*lens.y),2.*pixel.y,.055);
   float ao=0.;
   vec2 dir=vec2(.826,.564);
   // Cover the same distances and preserve the integrated light level
   // with fewer depth samples in Power saver.
   float rays=economy?8.:12.;
   for(int j=0;j<12;j++){
    if(economy && j>=8)break;
    dir=mat2(-.737,.676,-.676,-.737)*dir;
    float r=(float(j)+1.)/rays;
    vec3 delta=pointAt(coord+dir*vec2(pixel.x/pixel.y,1.)*radius*(.2+4.*r*r))-p;
    float d=length(delta);
    ao+=max(0.,dot(n,delta)/max(.005,d)-.12)*(1.-smoothstep(.07,.78,d));
   }
   return 1.-min(.69,ao*(economy ? .348 : .232))*(1.-smoothstep(34.,85.,-p.z));
  }
  void main(){
   vec3 p=pointAt(coord);
   vec3 c=texture2D(frame,coord).rgb;
   vec3 light=vec3(0.);
   for(int i=0;i<8;i++){
    if(economy && i>=4)break;
    float angle=float(i)*(economy ? 1.570796 : .785398);
    float radius=economy ? 5.5 : (3.+float(i%2)*5.);
    vec2 uv=coord+vec2(cos(angle),sin(angle))*pixel*radius;
    light+=max(vec3(0.),texture2D(frame,uv).rgb-.81);
   }
   float ao=occlusion(p);
   c=c*vec3(ao,ao,.09+.91*ao)+min(light*(economy ? .062 : .031),vec3(.185));
   float l=dot(c,vec3(.2126,.7152,.0722));
   c=mix(vec3(l),c,1.10-.32*wet);
   c=max(c,vec3(0.));
   c*=mix(vec3(.94,.995,1.08),vec3(1.085,1.017,.978),smoothstep(.015,.69,l));
   c*=1.092-wet*.09;
   c*=mix(vec3(.94,.95,1.),vec3(1.04,1.01,.974),smoothstep(.01,.36,l));
   vec3 hi=max(c-.68,0.);
   c=min(c,.68)+hi/(1.+hi*2.84);
   vec2 edge=coord-.5;
   c*=1.-.48*dot(edge,edge);
   gl_FragColor=vec4(c+.003,1.);
   #include <colorspace_fragment>
  }`,
  })
  const screen = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new T.PlaneGeometry(2, 2)
  screen.add(new T.Mesh(quad, grade))
  const size = new T.Vector2()
  renderer.info.autoReset = false
  // Double-sided walls and signs enter the light's view long before the
  // player sees them. Prepare both depth variants on the same linear target.
  // The placeholder selects the textured shader without uploading an image.
  const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide })
  const mappedDepth = depth.clone()
  mappedDepth.map = new T.Texture()
  const casters = new T.Mesh(quad, [depth, mappedDepth])
  let prepared = false
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    prepared = false
  })
  function resize() {
    renderer.getDrawingBufferSize(size)
    if (target.width !== size.x || target.height !== size.y) {
      target.setSize(size.x, size.y)
      uniforms.pixel.value.set(1 / size.x, 1 / size.y)
    }
  }
  // The garage takes over the game viewport. Use the same multisampled
  // target for it, with the studio's tone mapping instead of the street grade.
  let display
  function preview(studio, view) {
    if (!hdr) return renderer.render(studio, view)
    if (!display) {
      display = new T.Scene()
      display.background = studio.background
      display.add(new T.Mesh(quad, new T.MeshBasicMaterial({ map: target.texture, depthTest: false })))
    }
    resize()
    renderer.setRenderTarget(target)
    renderer.render(studio, view)
    renderer.setRenderTarget(null)
    renderer.render(display, ortho)
  }
  function render(wet, world = scene) {
    renderer.info.reset()
    resize()
    const lens = Math.tan((camera.fov * Math.PI) / 360)
    uniforms.clip.value.set(camera.near, camera.far)
    uniforms.lens.value.set(camera.aspect * lens, lens)
    uniforms.wet.value = wet ? 1 : 0
    uniforms.economy.value = economy()
    renderer.setRenderTarget(target)
    if (!prepared && world === scene && scene.environment) {
      // Compile against the actual linear target and street lighting.
      prepareTraffic(renderer, camera, scene)
      // Shadow draws inherit the lights, but Three submits them without fog.
      const fog = scene.fog
      try {
        scene.fog = null
        renderer.compile(casters, camera, scene)
      } finally {
        scene.fog = fog
      }
      for (const o of scene.children)
        if (o.userData.drivingEffect) renderer.compile(o, camera, scene)
      // Three links shaders in compile(), but queries their uniforms lazily.
      // A first query mid-drive can block until earlier GPU work has finished.
      for (const program of renderer.info.programs) program.getUniforms?.()
      prepared = true
    }
    renderer.render(world, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, ortho)
  }
  return { render, preview }
}

export function roadSurface(scene, asphalt, city = false, graded = false) {
  const material = new T.MeshStandardMaterial({
    map: asphalt,
    color: 0xd2d1d3,
    roughness: 0.83,
    metalness: 0.055,
    bumpMap: asphalt,
    bumpScale: 0.022,
  })
  if (!city)
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
    #include <map_fragment>
    vec2 p=(vMapUv/vec2(68.,125.)-.5)*vec2(630.,1470.)+vec2(-300.,0.);
    vec2 street=abs(mod(p+60.,120.)-60.);
    float side=min(street.x,street.y);
    float groove=abs(abs(mod(side,4.2)-2.1)-.77);
    float tread=(1.-smoothstep(.05,.33,groove))*smoothstep(10.,20.,max(street.x,street.y));
    diffuseColor.rgb*=1.-.177*tread-.39*smoothstep(8.5,10.,side);
  `,
      )
    }
  if (city)
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
    #include <map_fragment>
    vec2 roadUv=vMapUv;
    // The centre uses a continuous asphalt surface with surveyed pavement
    // cutouts. Outside it roads are separate ribbons on top of the terrain.
    vec2 world=(roadUv/177.-.5)*vec2(2300.,-2300.);
    vec2 beyond=abs(world-vec2(210.,346.5))-vec2(2460.,1243.5);
    float verge=smoothstep(4.,22.,max(beyond.x,beyond.y));
    float wear=texture2D(map,roadUv*.19).r;
    float tarmac=texture2D(map,roadUv*.065).r;
    diffuseColor.rgb*=.69+smoothstep(.055,.23,wear)*.38+smoothstep(.13,.22,tarmac)*.21;
    float blades=texture2D(map,roadUv*2.81).g;
    vec3 turf=mix(vec3(.112,.178,.044),vec3(.187,.259,.066),smoothstep(.055,.22,tarmac));
    diffuseColor.rgb=mix(diffuseColor.rgb,turf*(.71+1.43*blades+.66*wear),verge);
   `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor*(.64+.33*smoothstep(.048,.205,tarmac)),.92,verge);
   `,
        )
    }
  illuminated(material)
  if (city) groundCover(material)
  const road = roadGrid(material)
  road.rotation.x = -Math.PI / 2
  road.position.x = city ? 0 : -300
  road.updateMatrix()
  road.matrixAutoUpdate = false
  road.receiveShadow = true
  scene.add(road)
  if (mobile)
    return (wet, focus) => {
      road.userData.stream?.(focus)
      material.color.set(wet ? 0x838b98 : 0xd2d1d3)
      material.roughness = wet ? 0.42 : 0.83
    }
  // Project a low-resolution mirror of the actual scene through the asphalt
  // grain. In dry weather no reflection pass is submitted.
  const mirror = new Reflector(new T.PlaneGeometry(city ? 2300 : 630, city ? 2300 : 1470), {
    textureWidth: 640,
    textureHeight: 360,
    multisample: 0,
    shader: {
      uniforms: { ...Reflector.ReflectorShader.uniforms, grain: { value: null } },
      vertexShader: `uniform mat4 textureMatrix;varying vec4 refl;varying vec2 st;
     void main(){st=uv;refl=textureMatrix*vec4(position,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `uniform sampler2D tDiffuse,grain;varying vec4 refl;varying vec2 st;
     void main(){
      vec2 uv=refl.xy/refl.w;
      vec3 g=texture2D(grain,st*vec2(68.,125.)).rgb;
      float wetMask=texture2D(grain,st*vec2(13.,27.)).r;
      uv.y+=(g.r-.075)*.16;
      vec3 c=texture2D(tDiffuse,uv).rgb*.42;
      for(int i=1;i<=3;i++){
       vec2 off=vec2(.00064,.0032)*float(i);
       c+=.096*(texture2D(tDiffuse,uv+off).rgb+texture2D(tDiffuse,uv-off).rgb);
      }
      gl_FragColor=vec4(c,mix(.17,.52,smoothstep(.015,.125,wetMask))*(1.-smoothstep(45.,140.,refl.w)));
     }`,
    },
  })
  mirror.rotation.x = -Math.PI / 2
  mirror.position.set(city ? 0 : -300, 0.004, 0)
  mirror.material.uniforms.grain.value = asphalt
  mirror.material.transparent = true
  mirror.material.depthWrite = false
  mirror.visible = false
  mirror.renderOrder = -2
  scene.add(mirror)
  return (wet, focus) => {
    mirror.visible = wet && !graded && (city || (focus.x < 36 && focus.x > -640 && Math.abs(focus.z) < 750))
    material.color.set(wet ? 0x838b98 : 0xd2d1d3)
    material.roughness = wet ? 0.42 : 0.83
  }
}
