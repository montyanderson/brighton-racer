import { shopTime } from './shopEffects.js'
import { evening } from './daylight.js'
import * as T from 'three'
import { mobile } from './device.js'
import { shopLayout } from './shopPlan.js'

// The existing car reflection cube also supplies shop glass. No additional
// render targets. Phones use an analytic sky and reflected roof line.
export const windows = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  uniforms: {
    night: evening.night,
    dusk: evening.dusk,
    skyMap: { value: null },
    ready: { value: 0 },
    rain: { value: 0 },
    clock: shopTime,
    sunward: evening.sunRay,
    clearSky: evening.sunlight,
  },
  defines: mobile ? {} : { STREET_CUBE: 1 },
  vertexShader: `
    varying vec3 world, face;
    varying vec2 pane;
    void main(){
      mat4 frame=modelMatrix;
      #ifdef USE_INSTANCING
        frame*=instanceMatrix;
      #endif
      vec4 p=frame*vec4(position,1.);
      world=p.xyz;
      face=mat3(frame)*normal;
      pane=uv;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader: `
    uniform float night,dusk;
    varying vec3 world, face;
    varying vec2 pane;
    uniform float rain;
    #ifdef STREET_CUBE
      uniform samplerCube skyMap;
      uniform float ready,clock,clearSky;
      uniform vec3 sunward;
      // World-aligned beads and trails. A column moves together, so only
      // its next droplet enters at the top, with no resetting mid-pane.
      float speck(vec2 p) {
        vec3 v=fract(p.xyx*vec3(.1373,.1277,.1193));
        v+=dot(v,v.zyx+21.32);
        return fract((v.x+v.y)*v.z);
      }
      vec3 water(vec2 st) {
        float lane=floor(st.x*9.);
        float seed=speck(vec2(lane,63.));
        float fall=clock*(.216+seed*seed*.671);
        vec2 q=vec2(st.x*9.,st.y*1.95+fall+seed*23.);
        float drift=sin(st.y*11.+seed*42.)*.025+sin(st.y*3.9+lane)*.063;
        vec2 p=fract(q)-vec2(.224+seed*.552+drift,.253);
        float radius=(.047+seed*.053);
        vec2 d=p*vec2(1.,2.5)/radius;
        float bead=1.-smoothstep(.32,1.03,dot(d,d));
        float trail=(1.-smoothstep(.002,.035,abs(p.x)))*smoothstep(-.02,.041,p.y)
          *(1.-smoothstep(.031,.691,p.y))*smoothstep(.283,.487,seed);
        vec2 f=st*vec2(33.,21.);
        float a=speck(floor(f));
        vec2 b=(fract(f)-(.235+.517*vec2(a,fract(19.73*a))))*vec2(7.5,11.4);
        float mist=(1.-smoothstep(.28,1.,dot(b,b)))*smoothstep(.316,.751,a);
        vec2 normal=bead*d+.47*mist*b+vec2(14.*p.x,.031)*trail;
        float gloss=bead*(.32+.69*d.y)+trail*.15+mist*(.241+.361*b.y);
        return vec3(normal,gloss);
      }
    #endif
    void main(){
      vec3 n=normalize(face), eye=normalize(cameraPosition-world);
      float dist=length(cameraPosition-world);
      float bead=0.;
      #ifdef STREET_CUBE
        float close=1.-smoothstep(4.,24.,dist);
        if(close>0. && abs(n.y)<.1) {
          vec3 across=vec3(n.z,0.,-n.x);
          vec2 st=vec2(dot(world,across),world.y);
          // Slight bowing and ripples in old plate glass, with a still
          // edge. Small imperfections carry reflected highlights as you pass.
          vec2 ripple=sin(st*4.2+st.yx*1.7)+.35*sin(st*13.1-st.yx*2.8);
          vec2 bend=.0064*ripple;
          if(rain>.5 && dist<14.) {
            vec3 drips=water(st)*(1.-smoothstep(4.,14.,dist));
            bend+=drips.xy*.467;
            bead=drips.z;
          }
          n=normalize(n+close*(across*bend.x+vec3(0.,bend.y,0.)));
        }
      #endif
      vec3 r=reflect(-eye,n);
      float x=dot(r.xz,vec2(n.z,-n.x));
      float roof=.245+.071*floor(sin(x*13.)+.5);
      vec3 sky=mix(vec3(.083,.108,.13),vec3(.65,.76,.92),smoothstep(roof,roof+.055,r.y));
      sky*=mix(vec3(1.),vec3(1.,.59,.36),dusk)*(1.-.885*night);
      #ifdef STREET_CUBE
        sky=mix(sky,textureCube(skyMap,r,.51+rain*.29).rgb,ready*.917);
        float flare=pow(clamp(dot(r,sunward),0.,1.),334.);
        sky+=clearSky*flare*(1.-.94*rain)*(1.-night)*vec3(2.91,2.33,1.68)+bead*vec3(.78,.96,1.08);
      #endif
      float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
      // V 2..3 identifies a coated curtain wall in the same glass draw.
      // Keep the existing cube map and exclude all glass during its capture.
      float coated=step(1.5,pane.y);
      float v=pane.y-coated*2.;
      sky=mix(sky,sky*vec3(.58,.779,.913)+vec3(.016,.03,.05)*(1.-night),coated);
      float edge=min(min(pane.x,1.-pane.x),min(v,1.-v));
      float glint=1.-smoothstep(.0,.009,edge);
      float fade=1.-smoothstep(62.,135.,dist);
      float seal=1.-smoothstep(.003,.051,edge);
      sky*=1.-seal*.396;
      gl_FragColor=vec4(sky*vec3(.86,.97,1.07)+vec3(.012,.024,.034)+glint*.16,
        min(.945,.228+.528*rim+.105*rain+.114*seal+bead*.47+
          coated*(.316-.195*rim)*(1.-.74*night))*fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
windows.userData.floor = true

const iron = 0x1c2024,
  ivory = 0xe8dac1,
  brass = 0xc29b5c
export function shell(unit, paint, add, surf, backdrop, rooms, board) {
  const { shop, id, style } = unit
  const [x, z, a, w] = shop
  const c = Math.cos(a),
    s = Math.sin(a)
  const pt = (u, v) => [x + u * c - v * s, z + u * s + v * c]
  const {
    door,
    width,
    display,
    room,
    pub,
    hotel,
    civic,
    canopy,
    overhang,
    windows: panes,
    double,
  } = shopLayout(unit)
  const accent = pub || hotel || style?.detail === 'brass' ? brass : paint
  const lining = pub ? 0x462520 : civic ? 0x68655b : 0x64473b
  // A closed, deep display box. The floor and ceiling meet the lintel, so
  // oblique views never expose an empty building as the close props unload.
  add(lining, 0, 1.14, -1.63, w, 3.05, 0.1)
  add(0x54463d, 0, -0.13, -0.65, w, 0.51, 1.79)
  add(iron, 0, 2.54, -0.625, w, 0.17, 1.87)
  for (const k of [-1, 1]) {
    const edge = k * (w * 0.5 - 0.088)
    add(lining, edge, 1.33, -0.73, 0.164, 2.68, 1.69)
    add(paint, edge, 1.36, 0.17, 0.19, 2.85, 0.29)
  }
  if (!civic && !hotel) {
    const index = room ?? display
    const rows = room == null ? 3 : 4
    const count = Math.max(1, Math.round(w / 5))
    for (let j = 0; j < count; j++)
      surf.quad(
        room == null ? backdrop : rooms,
        ...pt((j / count - 0.5) * w, -1.555),
        ...pt(((j + 1) / count - 0.5) * w, -1.555),
        0.119,
        2.39,
        ((index % 2) + 0.014) / 2,
        1 - (Math.floor(index / 2) + 0.98) / rows,
        ((index % 2) + 0.986) / 2,
        1 - (Math.floor(index / 2) + 0.02) / rows,
      )
  } else {
    add(0x343538, 0, 1.37, -1.48, w - 0.13, 2.6, 0.055)
    for (const { center, span, bays } of panes)
      for (let j = 0; j < bays; j++)
        add(ivory, center + span * ((j + 0.5) / bays - 0.5), 1.78, -1.37, (span / bays) * 0.88, 1.29, 0.081)
  }
  add(paint, 0, 2.916, 0.126, w, 0.82, 0.415)
  add(iron, 0, 3.34, 0.184, w + 0.044, 0.087, 0.52)
  add(accent, 0, 2.532, 0.24, w, 0.083, 0.217)
  for (const { center, span, side, bays } of panes) {
    add(paint, center, 0.046, 0.109, span + 0.145, 0.91, 0.34)
    add(accent, center, 0.49, 0.213, span + 0.174, 0.077, 0.255)
    add(paint, center + side * span * 0.5, 1.34, -0.015, 0.114, 2.52, 0.59)
    for (let k = 1; k < bays; k++)
      add(paint, center + span * (k / bays - 0.5), 1.488, 0.205, 0.07, 2.008, 0.116)
    add(accent, center, 2.154, 0.228, span + 0.112, 0.067, 0.085)
    surf.quad(windows, ...pt(center - span * 0.5, 0.188), ...pt(center + span * 0.5, 0.188), 0.5, 1.982)
  }
  if (double) add(paint, door, 1.173, -0.12, 0.074, 1.98, 0.1)
  add(iron, door, 0.057, -0.036, width, 0.241, 0.75)
  add(paint, door, 0.355, -0.18, width, 0.36, 0.099)
  add(paint, door, 2.147, -0.17, width, 0.081, 0.116)
  surf.quad(windows, ...pt(door - width * 0.5, -0.19), ...pt(door + width * 0.5, -0.19), 0.49, 1.978)
  if (canopy) {
    const cloth = style?.cloth ?? (hotel ? 0x242923 : paint)
    const angle = Math.atan2(0.272, overhang)
    const length = Math.hypot(0.272, overhang)
    const mid = 0.296 + overhang / 2
    const end = 0.296 + overhang
    add(cloth, 0, 2.405, mid, w, 0.058, length, 0, angle)
    add(cloth, 0, 2.204, end, w, 0.166, 0.06)
    if (style ? style.stripes : id % 3 !== 1 && !hotel)
      for (let k = -4; k <= 4; k++) {
        add(ivory, (k * w) / 9, 2.439, mid + 0.01, w / 19, 0.015, length, 0, angle)
        if (style) add(ivory, (k * w) / 9, 2.204, end + 0.032, w / 19, 0.166, 0.012)
      }
  }
  surf.close?.({ kind: 'shop', x, z, a, unit, paint, board, base: surf.datum })
}
