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
      uniform float ready;
    #endif
    void main(){
      vec3 n=normalize(face), eye=normalize(cameraPosition-world);
      vec3 r=reflect(-eye,n);
      float x=dot(r.xz,vec2(n.z,-n.x));
      float roof=.245+.071*floor(sin(x*13.)+.5);
      vec3 sky=mix(vec3(.083,.108,.13),vec3(.65,.76,.92),smoothstep(roof,roof+.055,r.y));
      sky*=mix(vec3(1.),vec3(1.,.59,.36),dusk)*(1.-.885*night);
      #ifdef STREET_CUBE
        sky=mix(sky,textureCube(skyMap,r,1.).rgb,ready*.9);
      #endif
      float rim=pow(1.-clamp(dot(n,eye),0.,1.),3.);
      // V 2..3 identifies a coated curtain wall in the same glass draw.
      // Keep the existing cube map and exclude all glass during its capture.
      float coated=step(1.5,pane.y);
      float v=pane.y-coated*2.;
      sky=mix(sky,sky*vec3(.58,.779,.913)+vec3(.016,.03,.05)*(1.-night),coated);
      float edge=min(min(pane.x,1.-pane.x),min(v,1.-v));
      float glint=1.-smoothstep(.0,.009,edge);
      float fade=1.-smoothstep(62.,135.,length(cameraPosition-world));
      gl_FragColor=vec4(sky*vec3(.86,.97,1.07)+vec3(.012,.024,.034)+glint*.16,
        (.225+.52*rim+.12*rain+coated*(.316-.195*rim)*(1.-.74*night))*fade);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
})
windows.userData.floor = true

const iron = 0x1c2024,
  ivory = 0xe8dac1,
  brass = 0xc29b5c
export function shell(unit, paint, add, surf, backdrop, rooms) {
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
    surf.quad(windows, ...pt(center - span * 0.5, 0.188), ...pt(center + span * 0.5, 0.188), 0.5, 1.982)
  }
  if (double) add(paint, door, 1.34, -0.12, 0.074, 2.32, 0.1)
  add(iron, door, 0.057, -0.036, width, 0.241, 0.75)
  add(paint, door, 0.355, -0.18, width, 0.36, 0.099)
  add(paint, door, 2.147, -0.17, width, 0.081, 0.116)
  add(accent, 0, 2.154, 0.228, w, 0.067, 0.085)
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
  surf.close?.({ kind: 'shop', x, z, a, unit, paint, base: surf.datum })
}
