import { evening } from './daylight.js'
import * as T from 'three'
import { mobile, safe } from './device.js'
import { relief } from './grade.js'
import { east, north, point } from './gardnerPlan.js'

// Two orthographic elevations share one texture. Project the reflected view ray
// onto the opposite elevation, so the scene slides behind the mullions as
// you walk. No extra scene passes while driving, and no target in safe mode.
export function shopGlass() {
  const [x, z] = point(0, 22)
  const center = new T.Vector3(x, relief(x, z) + 6, z)
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      night: evening.night,
      dusk: evening.dusk,
      street: { value: null },
      center: { value: center },
      axis: { value: new T.Vector2(east, north) },
      baked: { value: 0 },
      damp: { value: 0 },
    },
    vertexShader: `
      varying vec3 pos;
      varying vec3 normalW;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;
        normalW=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: `
      uniform float night,dusk;
      uniform sampler2D street;
      uniform vec3 center;
      uniform vec2 axis;
      uniform float baked,damp;
      varying vec3 pos;
      varying vec3 normalW;
      void main(){
        vec3 n=normalize(normalW), eye=normalize(cameraPosition-pos);
        vec3 ray=reflect(-eye,n);
        vec3 local=pos-center;
        float side=sign(dot(local.xz,axis));
        float alignment=dot(ray.xz,axis);
        float travel=(-side*5.65-dot(local.xz,axis))/((alignment<0.?-1.:1.)*max(.12,abs(alignment)));
        vec3 hit=local+ray*travel;
        float u=.5+side*dot(hit.xz,vec2(axis.y,-axis.x))/48.;
        float v=.5+hit.y/15.;
        vec3 sky=mix(vec3(.15,.185,.22),vec3(.72,.88,1.05),smoothstep(-.16,.42,ray.y));
        vec3 reflected=texture2D(street,vec2(clamp(u,.003,.997),.5*clamp(v,.008,.992)+(side<0.? .5:0.))).rgb;
        float visible=(1.-smoothstep(.445,.50,abs(u-.5)))*smoothstep(.0,.12,v)*(1.-smoothstep(.94,1.,v))*step(.0,travel);
        vec3 colour=mix(sky,reflected,baked*visible)*mix(vec3(1.),vec3(1.,.72,.54),dusk)*(1.-.798*night);
        float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
        float shine=.14+.57*rim+.1*damp;
        gl_FragColor=vec4(colour*vec3(.80,.93,1.04)+vec3(.014,.023,.03),shine);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  material.userData.floor = true
  let target
  function capture(renderer, group) {
    if (safe || !renderer || target) return
    const w = mobile ? 640 : 1536,
      h = mobile ? 192 : 480
    target = new T.WebGLRenderTarget(w, h * 2, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    })
    const camera = new T.OrthographicCamera(-24, 24, 7.5, -7.5, 0.1, 17)
    const sky = new T.HemisphereLight(0xfff9ef, 0xc3a797, 1.8)
    const light = new T.DirectionalLight(0xffe6c3, 1.65)
    const old = renderer.getRenderTarget()
    group.add(sky, light)
    material.visible = false
    try {
      for (const side of [-1, 1]) {
        camera.position.copy(center)
        camera.lookAt(x + side * east, center.y, z + side * north)
        light.position.set(-side * east, 1, -side * north)
        target.viewport.set(0, side < 0 ? 0 : h, w, h)
        target.scissor.copy(target.viewport)
        target.scissorTest = true
        renderer.setRenderTarget(target)
        renderer.render(group, camera)
      }
      material.uniforms.street.value = target.texture
      material.uniforms.baked.value = 1
    } finally {
      group.remove(sky, light)
      renderer.setRenderTarget(old)
      material.visible = true
    }
  }
  function dispose() {
    target?.dispose()
    target = null
    material.uniforms.street.value = null
    material.uniforms.baked.value = 0
  }
  material.addEventListener('dispose', dispose)
  return { material, capture, dispose }
}
