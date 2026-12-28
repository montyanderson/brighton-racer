import { mobile } from './device.js'
import * as T from 'three'
import { relief } from './grade.js'
// Capture the street from the actual frontage once per visit. The world is
// paused while inside. A projected view shifts with the player near the glass.
export function glazing([x, z, a], scene, renderer) {
  const y = relief(x, z)
  const view = new T.WebGLRenderTarget(mobile ? 416 : 1664, mobile ? 192 : 768, {
    type: mobile ? T.UnsignedByteType : T.HalfFloatType,
  })
  const c = new T.PerspectiveCamera(78, 1664 / 768, 0.065, 420)
  c.position.set(x - Math.sin(a) * 0.98, y + 1.64, z + Math.cos(a) * 0.98)
  c.rotation.y = Math.PI - a
  const old = renderer.getRenderTarget()
  try {
    renderer.setRenderTarget(view)
    renderer.render(scene, c)
  } finally {
    renderer.setRenderTarget(old)
  }
  const pane = new T.ShaderMaterial({
    uniforms: { street: { value: view.texture } },
    vertexShader:
      'varying vec3 pos;void main(){vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 pos;
 uniform sampler2D street;
 void main(){
 vec3 v=normalize(pos-cameraPosition);
 vec2 uv=vec2(.5)+vec2(-pos.x,pos.y-1.64)*vec2(.029,.105)+vec2(-v.x,v.y)*vec2(.21,.38);
 vec3 c=texture2D(street,clamp(uv,.003,.997)).rgb;
 gl_FragColor=vec4(c*.93+vec3(.052,.066,.074),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  pane.addEventListener('dispose', () => view.dispose())
  return pane
}
