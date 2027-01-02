import * as T from 'three'
import { evening } from '../daylight.js'
import { safe, mobile } from '../device.js'
import { gardenPoint, waterY } from './plan.js'
import { rim } from './rim.js'

const mirrorPoint = gardenPoint(-5.63, 53.26)
const aimPoint = gardenPoint(-5.92, 8)
const water = `
 uniform sampler2D panorama,reflection;
 uniform float clock,night,dusk,hasImage,wetSky;
 uniform mat4 poolCamera;
 varying vec3 lake;
 float ring(vec2 p) {
  vec2 tile=floor(p);
  vec2 q=fract(p)-.5;
  float phase=fract(dot(sin(tile),vec2(258.243,237.187))+clock*1.67);
  float radius=length(q)-phase*.51;
  return (1.-phase)*sin(radius*67.)*exp(-39.*abs(radius));
 }
 void main(){
  vec3 ray=normalize(lake-cameraPosition);
  vec2 q=lake.xz;
  vec2 wave=sin(vec2(q.x*.83+q.y*.98+clock*.79,q.y*1.73-q.x*1.37-clock*.61));
  wave+=.49*cos(q.xy*vec2(3.96,11.84)+clock*1.37+wave.xy*2.15);
  wave+=.27*sin(q.yx*vec2(22.1,18.7)-clock*3.17+wave.yx*2.65);
  if(wetSky>.05) wave+=1.14*wetSky*vec2(ring(q*3.74),ring(q*4.7+.37));
  vec3 reflected=reflect(ray,normalize(vec3(wave.x*.0026,1.,wave.y*.0033)));
  vec2 uv=vec2(fract(.5+(atan(reflected.z,reflected.x)+1.7)*.159154943),
      .5+asin(clamp(reflected.y,0.,1.))*.318309886);
  vec3 sky=texture2D(panorama,uv).rgb;
  sky=mix(sky,vec3(.35,.47,.54),.38*wetSky);
  sky=mix(sky,vec3(.72,.33,.163)+.3*sky,.83*dusk);
  sky=mix(sky,vec3(.018,.034,.081),night);
  vec3 reflectedLight=sky;
  if(hasImage>.5) {
    vec4 pos=poolCamera*vec4(lake,1.);
    vec2 st=.5+pos.xy/max(.01,pos.w)*.5;
    st+=wave*vec2(.0011,.0056)*(1.+.97*wetSky);
    if(pos.w>0. && all(greaterThan(st,vec2(0.))) && all(lessThan(st,vec2(1.)))) {
       vec4 art=texture2D(reflection,st);
       reflectedLight=mix(sky,art.rgb,art.a);
    }
  }
  float fresnel=.103+.826*pow(max(0.,1.+ray.y),2.81);
  vec3 jade=mix(vec3(.031,.061,.054),vec3(.007,.013,.018),night);
  vec3 value=mix(jade,reflectedLight*vec3(.762,.961,.976),fresnel);
  gl_FragColor=vec4(value,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

let active
export function lilyPond(parent, house) {
  const outline = rim.map(([x, z]) => new T.Vector2(x, -z))
  const geometry = new T.ShapeGeometry(new T.Shape(outline)).rotateX(-Math.PI / 2)
  geometry.userData.local = true
  const uniforms = {
    ...evening,
    clock: { value: 0 },
    reflection: { value: null },
    hasImage: { value: 0 },
    poolCamera: { value: new T.Matrix4() },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec3 lake;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        lake=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader: water,
    side: T.DoubleSide,
  })
  const pool = new T.Mesh(geometry, mat)
  mat.userData.local = true
  pool.position.y = waterY
  pool.name = 'Lily pond'
  parent.add(pool)
  const level = parent.position.y + waterY
  const mirror = new T.PerspectiveCamera(38, 3.4, 0.1, 182)
  const detail = new T.Scene()
  detail.matrixWorldAutoUpdate = false
  const bounce = new T.HemisphereLight(0xfff2ea, 0xddcda1, 1.91)
  const sun = new T.DirectionalLight(0xfff4dd, 1.928)
  const clear = new T.Color()
  const last = new T.Vector3(Infinity, 0, 0)
  let target,
    lit = -10
  const centre = new T.Vector3(mirrorPoint[0], level, mirrorPoint[1])
  const direction = new T.Vector3()
  function clearImage() {
    target?.dispose()
    target = null
    uniforms.reflection.value = null
    uniforms.hasImage.value = 0
  }
  let primed = false
  function update(renderer, camera, quality, seconds, prime) {
    if (!primed) {
      prime(pool)
      primed = true
    }
    uniforms.clock.value = seconds
    pool.visible = house.visible
    const d = centre.distanceToSquared(camera.position)
    if (safe || quality === 'eco' || !house.visible || d > 58 ** 2 || camera.position.y < level) {
      if (target) clearImage()
      return
    }
    camera.getWorldDirection(direction)
    if (direction.dot(centre) - direction.dot(camera.position) < -5.8) return
    // Only the three pavilion meshes enter this pass. The projection
    // always faces the facade, so turns in place reuse the same image.
    const now = evening.lamps.value + evening.wetSky.value
    if (
      target &&
      last.distanceToSquared(camera.position) < (mobile ? 0.15 : 0.041) ** 2 &&
      Math.abs(lit - now) < 0.015
    )
      return
    lit = now
    last.copy(camera.position)
    mirror.position.copy(last)
    mirror.position.y = 2 * level - last.y
    mirror.lookAt(aimPoint[0], level + 10, aimPoint[1])
    mirror.updateMatrixWorld()
    uniforms.poolCamera.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
    house.updateWorldMatrix(true, true)
    bounce.intensity = 1.97 * (1 - 0.936 * evening.lamps.value)
    sun.intensity = 1.89 * (1 - evening.night.value) * (1 - 0.78 * evening.wetSky.value)
    sun.position.copy(evening.solar.value)
    sun.updateMatrixWorld()
    detail.children.push(house, bounce, sun)
    target ??= new T.WebGLRenderTarget(mobile ? 448 : 864, mobile ? 136 : 256, { stencilBuffer: false })
    const current = renderer.getRenderTarget(),
      alpha = renderer.getClearAlpha(),
      shadows = renderer.shadowMap.autoUpdate
    renderer.getClearColor(clear)
    try {
      renderer.setClearColor(0, 0)
      renderer.shadowMap.autoUpdate = false
      renderer.setRenderTarget(target)
      renderer.render(detail, mirror)
    } finally {
      renderer.setRenderTarget(current)
      renderer.setClearColor(clear, alpha)
      renderer.shadowMap.autoUpdate = shadows
      detail.children.length = 0
    }
    uniforms.reflection.value = target.texture
    uniforms.hasImage.value = 1
  }
  active = update
  return () => {
    clearImage()
    if (active === update) active = null
  }
}
export function reflectPavilion(renderer, camera, quality, time, prime) {
  active?.(renderer, camera, quality, time, prime)
}
