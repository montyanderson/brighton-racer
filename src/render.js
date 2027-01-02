import { prepareTraffic } from './coachbuilder.js'
import { mobile } from './device.js'
import * as T from 'three'
import { evening } from './daylight.js'
import lensShader from './streetLens.glsl?raw'

// Keep the phone path direct, with no HDR target or post-processing passes.
export function createRenderer(renderer, scene, camera, quality = () => 'high') {
  // Queue the same shader variants that will be drawn. A desktop street
  // pass writes to the linear target while a phone writes to the canvas.
  let target = null
  function prime(object) {
    const previous = renderer.getRenderTarget()
    try {
      if (previous !== target) renderer.setRenderTarget(target)
      renderer.compile(object, camera, scene)
    } finally {
      if (previous !== target) renderer.setRenderTarget(previous)
    }
  }
  if (mobile) {
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    return {
      prime,
      render: (_, world = scene, lens) => {
        if (!lens) return renderer.render(world, camera)
        const baseline = renderer.toneMappingExposure
        try {
          renderer.toneMappingExposure = baseline * lens.exposure
          renderer.render(world, camera)
        } finally {
          renderer.toneMappingExposure = baseline
        }
      },
    }
  }
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  target = new T.WebGLRenderTarget(1, 1, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    samples: Math.min(renderer.capabilities.maxSamples, matchMedia('(pointer:coarse)').matches ? 0 : 2),
  })
  const glow = new T.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const uniforms = {
    frame: { value: target.texture },
    depth: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    lens: { value: new T.Vector2() },
    clip: { value: new T.Vector2(camera.near, camera.far) },
    wet: { value: 0 },
    exposure: { value: 1 },
    detail: { value: 2 },
    night: evening.night,
    dusk: evening.dusk,
    glare: { value: false },
    sunshine: { value: new T.Vector3() },
    bloom: { value: glow.texture },
  }
  const grade = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms,
    vertexShader: `varying vec2 coord;
   void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: lensShader,
  })
  // Filter the highlights at a quarter of each dimension. With bilinear
  // filtering, four reads there integrate sixteen source pixels. The final
  // pass samples the resulting mip chain for narrow and wide lens scatter.
  const lights = new T.ShaderMaterial({
    uniforms: {
      frame: uniforms.frame,
      pixel: uniforms.pixel,
      depth: uniforms.depth,
      sunshine: uniforms.sunshine,
      lens: uniforms.lens,
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: grade.vertexShader,
    fragmentShader: `
      varying vec2 coord;
      uniform sampler2D frame,depth;
      uniform vec2 pixel,lens;
      uniform vec3 sunshine;
      // Integrate shafts through the real gaps between roofs, trees and
      // pier steel. Use the spare channel of the quarter-size bloom image.
      float shaft(){
        if(sunshine.z<=0.) return 0.;
        vec2 delta=sunshine.xy-coord;
        float angle=length(delta*lens);
        float strength=sunshine.z*(1.-smoothstep(.062,.453,angle));
        if(strength<=0.) return 0.;
        float random=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
        vec2 stride=delta/13.;
        vec2 at=coord+random*stride;
        float sum=0.;
        for(int i=0;i<13;i++){
          float z=texture2D(depth,at).r;
          sum+=step(.9999997,z);
          at+=stride;
        }
        float sky=step(.9999997,texture2D(depth,coord).r);
        return strength*sum/13.*(1.-.59*sky)/(1.+39.*angle*angle);
      }
      vec3 bright(vec2 at) {
        vec3 c=texture2D(frame,at).rgb;
        float peak=max(max(c.r,c.g),c.b);
        return c*smoothstep(.71,1.92,peak)*.57;
      }
      void main() {
        vec2 d=vec2(pixel.x,-pixel.y);
        vec3 a=bright(coord+pixel)+bright(coord-pixel)+bright(coord+d)+bright(coord-d);
        gl_FragColor=vec4(a*.25,shaft());
      }`,
  })
  const screen = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const quad = new T.PlaneGeometry(2, 2)
  const output = new T.Mesh(quad, grade)
  screen.add(output)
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
  function render(wet, world = scene, still) {
    renderer.info.reset()
    resize()
    const lens = Math.tan((camera.fov * Math.PI) / 360)
    uniforms.clip.value.set(camera.near, camera.far)
    uniforms.lens.value.set(camera.aspect * lens, lens)
    uniforms.wet.value = wet ? 1 : 0
    uniforms.exposure.value = still?.exposure ?? 1
    const preset = quality()
    const detail = preset === 'eco' ? 0 : preset === 'balanced' ? 1 : preset === 'high' ? 2 : 3
    uniforms.detail.value = detail
    uniforms.glare.value = hdr && detail >= 2
    renderer.setRenderTarget(target)
    if (!prepared && world === scene && scene.environment) {
      // Compile against the actual linear target and street lighting.
      prepareTraffic(renderer, camera, scene)
      // A first windscreen strike otherwise compiles and uploads the
      // fracture sheet in the same frame as the first mesh deformation.
      const pane = scene.getObjectByName('Fractured glass')
      if (pane) {
        renderer.compile(pane, camera, scene)
        const texture = pane.material.uniforms.cracks.value
        if (texture.image) renderer.initTexture(texture)
      }
      // Shadow draws inherit the lights, but Three submits them without fog.
      const fog = scene.fog
      try {
        scene.fog = null
        renderer.compile(casters, camera, scene)
      } finally {
        scene.fog = fog
      }
      for (const o of scene.children) if (o.userData.drivingEffect) renderer.compile(o, camera, scene)
      // Three links shaders in compile(), but queries their uniforms lazily.
      // A first query mid-drive can block until earlier GPU work has finished.
      for (const program of renderer.info.programs) program.getUniforms?.()
      prepared = true
    }
    renderer.render(world, camera)
    if (uniforms.glare.value) {
      const s = uniforms.sunshine.value
        .copy(evening.sunRay.value)
        .transformDirection(camera.matrixWorldInverse)
      const height = evening.sunRay.value.y
      if (!wet && height > 0.01 && s.z < -0.27) {
        const u = 0.5 - (0.5 * s.x) / (s.z * uniforms.lens.value.x),
          v = 0.5 - (0.5 * s.y) / (s.z * uniforms.lens.value.y)
        const edge = Math.min(u, v, 1 - u, 1 - v)
        s.set(
          u,
          v,
          evening.sunlight.value *
            T.MathUtils.smoothstep(edge, 0.0, 0.09) *
            T.MathUtils.smoothstep(height, 0.01, 0.09),
        )
      } else s.z = 0
      glow.setSize(Math.max(1, Math.ceil(size.x / 4)), Math.max(1, Math.ceil(size.y / 4)))
      renderer.setRenderTarget(glow)
      output.material = lights
      renderer.render(screen, ortho)
      output.material = grade
    }
    if (still) return still.develop(renderer, screen, ortho, output, uniforms, size)
    renderer.setRenderTarget(null)
    renderer.render(screen, ortho)
  }
  return { render, preview, prime }
}
