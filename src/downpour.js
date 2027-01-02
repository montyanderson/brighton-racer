import * as T from 'three'
import { mobile } from './device.js'

// The drop field repeats in world space. A moving camera crosses it and
// only its distant edges wrap. Depth testing hides the rain behind cars,
// buildings and the undersides of bridges. No scene copy or depth sample.
export function downpour(scene, camera, lighting, span) {
  if (mobile) return () => false
  const size = 6450
  const slab = new T.PlaneGeometry(2, 2)
  const sheet = new T.InstancedBufferGeometry()
  sheet.index = slab.index
  sheet.setAttribute('position', slab.attributes.position)
  const cells = new Float32Array(size * 4)
  let seed = 320661
  for (let i = 0; i < cells.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    cells[i] = seed / 4294967296
  }
  sheet.setAttribute('start', new T.InstancedBufferAttribute(cells, 4))
  sheet.instanceCount = size
  const velocity = new T.Vector3(),
    sizePx = new T.Vector2()
  const material = new T.ShaderMaterial({
    uniforms: {
      ...lighting,
      observer: { value: camera.position },
      travel: { value: velocity },
      frameSize: { value: sizePx },
      time: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    vertexShader: `
      uniform vec3 observer,travel,gridCenter,beamAxis;
      uniform sampler2D gridMap;
      uniform vec4 beams,beamStyle;
      uniform vec2 frameSize;
      uniform float lamps,time;
      attribute vec4 start;
      varying vec4 ink;
      varying vec2 q;
      void main(){
        q=position.xy;
        vec3 velocity=vec3(-1.96,-6.31-start.w*3.68,.47);
        vec3 domain=vec3(32.,12.5,32.);
        vec3 offset=mod(start.xyz*domain+velocity*time-observer+domain*.5,domain)-domain*.5;
        vec3 view=mat3(viewMatrix)*offset;
        float depth=-view.z;
        gl_Position=vec4(0.,0.,2.,1.);
        if(depth<1.06||length(cameraPosition-observer)>.25)return;
        float alpha=(1.-smoothstep(10.,16.,length(offset.xz)))*(1.-smoothstep(4.,6.2,abs(offset.y)));
        if(alpha<.013)return;
        float shutter=.012+.008*start.w;
        vec3 delta=mat3(viewMatrix)*(velocity-travel)*shutter;
        vec4 head=projectionMatrix*vec4(view,1.);
        vec4 tail=projectionMatrix*vec4(view-delta,1.);
        vec2 axis=(head.xy/head.w-tail.xy/tail.w)*frameSize;
        vec2 side=vec2(axis.y,-axis.x)*inversesqrt(max(.01,dot(axis,axis)));
        vec4 p=mix(head,tail,.5-.5*q.y);
        float width=(.73+.92*start.w)*(.78+.67*(1.-smoothstep(2.,8.,depth)));
        p.xy+=side*q.x*width/frameSize*p.w;
        gl_Position=p;
        vec3 world=observer+offset;
        vec3 toLamp=world-beams.xyz;
        float ahead=dot(beamAxis,toLamp);
        float lit=0.;
        if(beams.w>0.&&ahead>.04){
          float radial=length(toLamp-ahead*beamAxis);
          lit=(1.-smoothstep(.62,1.+ahead*.247,radial))*
             (1.-smoothstep(.3+beamStyle.x,.97+beamStyle.x,toLamp.y))*
             (1.-smoothstep(8.,21.,ahead));
        }
        vec3 colour=mix(vec3(.713,.827,.96),vec3(.177,.255,.332),lamps);
        if(lamps>.0) {
          vec2 pool=texture2D(gridMap,(world.xz-gridCenter.xz)/${span.toFixed(3)}+.5).rg;
          colour+=vec3(1.42,1.01,.632)*lamps*(pool.x+pool.y);
          colour+=lit*beamStyle.yzw*lamps*(1.05+.92*beamStyle.x);
        }
        float expose=.84+.16*min(1.,48./max(length(axis),1.));
        alpha*=expose*(.156+.493*start.w)*smoothstep(1.06,2.5,depth);
        ink=vec4(colour,alpha);
      }`,
    fragmentShader: `
      varying vec4 ink;
      varying vec2 q;
      void main(){
        float drop=(1.-q.x*q.x)*(1.-q.y*q.y)*(.72+.28*q.y);
        gl_FragColor=vec4(ink.rgb,ink.a*drop);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const veil = new T.Mesh(sheet, material)
  veil.name = 'Sea rain'
  veil.visible = false
  veil.frustumCulled = false
  veil.renderOrder = 5
  veil.userData.drivingEffect = true
  scene.add(veil)
  const previous = new T.Vector3(),
    step = new T.Vector3()
  let last = -1
  return (on, time, renderer, quality) => {
    veil.visible = on && quality !== 'eco'
    if (!veil.visible) {
      last = -1
      return false
    }
    sheet.instanceCount = quality === 'balanced' ? 3770 : size
    const dt = time - last
    if (last < 0 || dt <= 0 || dt > 0.24) velocity.set(0, 0, 0)
    else {
      step.subVectors(camera.position, previous).divideScalar(dt)
      if (step.lengthSq() > 132 ** 2) velocity.set(0, 0, 0)
      else velocity.lerp(step, 1 - Math.exp(-dt * 13.6))
    }
    last = time
    previous.copy(camera.position)
    renderer.getDrawingBufferSize(sizePx)
    material.uniforms.time.value = time
    return true
  }
}
