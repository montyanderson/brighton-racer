import * as T from 'three'
import { canvas } from './art.js'
import { evening } from './daylight.js'
import { mobile } from './device.js'

function sheet(glass) {
  const map = canvas(768, 768, (g, w, h) => {
    let seed = 438
    const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    g.fillStyle = glass ? '#a5bec5' : '#8c9095'
    g.fillRect(0, 0, w, h)
    // The long panes run down the slope. Their putty seams, fastening
    // bars, water marks and weathered rail beds are baked into one map.
    const pitch = glass ? 96 : 128
    for (let i = 0; i < 768; i += pitch) {
      for (let j = 0; j < h; j += 384) {
        const light = r()
        g.fillStyle = glass
          ? light > 0.48
            ? '#70a4b547'
            : '#d7eeef6e'
          : light > 0.5
            ? '#49423522'
            : '#f4ebcd2c'
        g.fillRect(i, j, pitch, 384)
        if (glass) {
          g.fillStyle = '#21353f50'
          g.fillRect(i, j, pitch, 12)
          g.fillStyle = '#283a42'
          g.fillRect(i, j, pitch, 4)
          g.fillStyle = '#fffdf1'
          g.fillRect(i, j + 4, pitch, 1.5)
        }
        for (let k = 0; k < 85; k++) {
          g.fillStyle = r() > 0.5 ? '#49382911' : '#ebedeb11'
          g.fillRect(i + r() * pitch, j + r() * 375, 1 + r() * 3, 14 + r() * 127)
        }
      }
      g.fillStyle = '#18202655'
      g.fillRect(i, 0, glass ? 11 : 15, h)
      g.fillStyle = glass ? '#222d34' : '#53555a'
      g.fillRect(i, 0, glass ? 5 : 9, h)
      g.fillStyle = '#efeae0'
      g.fillRect(i + 4, 0, 2, h)
      if (!glass)
        for (let j = 0; j < h; j += 57) {
          g.fillStyle = '#363938'
          g.fillRect(i + 13, j, 5, 5)
          g.fillStyle = '#bebdb1'
          g.fillRect(i + 13, j, 5, 2)
        }
    }
    for (let k = 0; k < (mobile ? 6500 : 26870); k++) {
      g.fillStyle = k % 3 ? '#170f091b' : '#ffffdf57'
      g.fillRect(w * r(), h * r(), r() * 2 + 0.6, r() * 2 + 0.7)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return map
}

export function glazing() {
  const lead = sheet(false)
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
      pane: { value: sheet(true) },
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
