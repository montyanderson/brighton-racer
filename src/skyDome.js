import * as T from 'three'
import wind from './clouds.glsl?raw'
import atmosphere from './sky.glsl?raw'
import tables from './textures/planetarium.png'

// The dome is effectively at infinity. Move with the viewer during fast
// travel, a plane bank, a rear view or an environment map capture.
const vertex = `
 varying vec3 ray;
 void main(){
  ray=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
 }`

// A single point batch for the visible stars from NASA's Deep Star Maps.
// Read six catalogue bytes per vertex from the end of the lunar table.
// The horizontal coordinates are for an observer at 50.82 degrees north.
const stars = `
 uniform float sidereal,night,wetSky;
 uniform vec3 moonRay;
 uniform sampler2D atlas;
 varying vec3 flux;
 void main(){
  ivec2 cell=ivec2(2*(gl_VertexID%80),160+gl_VertexID/80);
  vec3 a=texelFetch(atlas,cell,0).rgb;
  vec3 b=texelFetch(atlas,cell+ivec2(1,0),0).rgb;
  float ra=3.141593-6.283185*dot(a.rg,vec2(256.,1.))/257.;
  float dec=3.141593*(dot(vec2(a.b,b.r),vec2(256.,1.))/257.-.5);
  float h=sidereal-ra;
  float cc=cos(dec)*cos(h),sn=sin(dec);
  vec3 d=vec3(-cos(dec)*sin(h),.631757*cc+.775166*sn,.775166*cc-.631757*sn);
  gl_Position=vec4(2.,2.,2.,1.);
  gl_PointSize=1.;
  flux=vec3(0.);
  vec3 view=mat3(viewMatrix)*d;
  if(d.y>.045 && view.z<-.01) {
    gl_Position=(projectionMatrix*vec4(view,1.)).xyww;
    float obscured=cloudAt(textureLod(panorama,skyUV(d),2.).rgb);
    float shine=b.g*b.g;
    float fade=smoothstep(.045,.23,d.y)*(1.-.99*obscured);
    fade*=smoothstep(.032,.188,length(d-moonRay));
    vec3 tint=mix(vec3(1.3,.786,.53),vec3(.62,.78,1.2),b.b);
    flux=tint*(.141+1.976*shine)*fade*smoothstep(.62,.998,night)*(1.-wetSky);
    gl_PointSize=2.146+2.526*shine;
  }
 }`
const radiance = `
 varying vec3 flux;
 void main() {
   vec2 p=gl_PointCoord-.5;
   float r=dot(p,p);
   gl_FragColor=vec4(flux*(exp(-29.*r)+.12*exp(-8.*r)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

export function skydome(scene, t, evening) {
  evening.panorama.value = t
  const uniforms = {
    ...evening,
    horizonColor: { value: scene.fog.color },
    atlas: { value: null },
    mapped: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    side: T.BackSide,
    vertexShader: vertex,
    fragmentShader: wind + atmosphere,
  })
  const dome = new T.Mesh(new T.BoxGeometry(2, 2, 2), material)
  dome.frustumCulled = false
  dome.renderOrder = 999
  scene.background = null
  scene.add(dome)
  // Loaded separately from the panorama. Even if it never arrives, the
  // sky still has a lit moon, and starting a drive never waits for it.
  const geometry = new T.BufferGeometry()
  geometry.setDrawRange(0, 1600)
  const points = new T.Points(
    geometry,
    new T.ShaderMaterial({
      uniforms,
      vertexShader: wind + stars,
      fragmentShader: radiance,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
    }),
  )
  points.frustumCulled = false
  points.renderOrder = -990
  points.visible = false
  scene.add(points)
  let loaded = false
  new T.TextureLoader().load(tables, (texture) => {
    texture.flipY = false
    uniforms.atlas.value = texture
    uniforms.mapped.value = 1
    loaded = true
  })
  return () => {
    points.visible = loaded && evening.night.value > 0.62 && !evening.wetSky.value
  }
}
