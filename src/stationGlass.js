import * as T from 'three'
import { evening } from './daylight.js'
import { mobile } from './device.js'

export function glazing({ lead, pane }) {
  const metal = new T.MeshStandardMaterial({
    map: lead,
    side: T.DoubleSide,
    bumpMap: mobile ? null : lead,
    bumpScale: 0.027,
    roughness: 0.71,
    metalness: 0.13,
  })
  const glass = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
    side: T.DoubleSide,
    uniforms: {
      pane: { value: pane },
      sun: evening.solar,
      dusk: evening.dusk,
      night: evening.night,
      rain: evening.wetSky,
    },
    vertexShader: `
      varying vec2 st;
      varying vec3 world,N;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        st=uv;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }`,
    fragmentShader: `
      uniform sampler2D pane;
      uniform float night,dusk,rain;
      uniform vec3 sun;
      varying vec2 st;
      varying vec3 world,N;
      void main(){
        vec3 dir=normalize(cameraPosition-world);
        vec3 n=normalize(N);
        vec3 reflected=reflect(-dir,n);
        vec3 c=texture2D(pane,st).rgb;
        float metal=1.-smoothstep(.04,.37,c.g);
        float above=step(0.,dot(n,dir));
        float rim=pow(max(0.,1.-abs(dot(n,dir))),3.);
        vec3 filterLight=mix(vec3(1.),vec3(1.,.59,.31),dusk)*(1.-night*.94);
        float horizon=smoothstep(-.04,.46,reflected.y);
        vec3 sky=mix(vec3(.24,.31,.36),vec3(.55,.785,1.),horizon);
        sky=mix(sky,vec3(.57,.62,.66),rain*.86);
        float sparkle=pow(max(0.,dot(reflected,sun)),142.);
        sky+=vec3(1.,.86,.73)*sparkle*(1.-rain);
        vec3 outdoors=sky*(.31+c)*(.84+rim*.28);
        vec3 inside=c+vec3(.42,.45,.44);
        vec3 tile=mix(inside,outdoors,above)*filterLight;
        tile+=vec3(.165,.12,.065)*night;
        gl_FragColor=vec4(mix(tile,c*(.47+filterLight*.45),metal),
          mix(.44+.17*above+.24*rim+.07*rain,1.,metal));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  return { glass, metal }
}
