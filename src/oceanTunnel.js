import * as T from 'three'
import { mobile, safe } from './device.js'
import { orb, tile, mesh } from './art.js'
import { sides } from './siteKit.js'
import { board } from './esplanadeKit.js'
import { length } from './arcade.js'
export function aquariumPaint(own, tick, night) {
  const material = (mode) =>
    own(
      new T.ShaderMaterial({
        uniforms: { tick, night },
        vertexShader: `
   varying vec3 p;
   varying vec2 local;
   void main(){
    vec4 q=vec4(position,1.);
    #ifdef USE_INSTANCING
     q=instanceMatrix*q;
    #endif
    local=uv;p=(modelMatrix*q).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
        fragmentShader:
          `
    varying vec3 p;
    varying vec2 local;
    uniform float tick;
    uniform float night;
    void main(){
     float t=tick*.638;
     vec2 a=vec2(p.x+p.y*.431,p.z-p.y*.826);
     float d=sin(a.x*2.15+t)+sin(a.y*4.47+t*.462)+cos((a.x-a.y)*2.9-t*.54);
     float l=sin(a.x*3.41+a.y*2.82+cos(1.52*a.y-t))+cos(a.y*3.7+sin(a.x*2.1-t));
     float glints=pow(max(0.,1.-abs(.57*d+.46*l)),5.);
     float shafts=pow(.5+.5*sin(2.39*a.y+p.y*.59+t*.156+sin(5.7*a.y+cos(t))),4.);
     float height=smoothstep(-2.,8.9,p.y);
     float midnight=.65+.35*cos(t*.353);
     vec3 col;
     ` +
          {
            background: `
       float sky=.11+.68*height*height+.097*sin(a.y*.69+t*.134);
       vec3 aqua=mix(vec3(.001,.008,.047),vec3(.002,.278,.65),sky);
       vec3 deep=mix(vec3(.006,.005,.064),vec3(.059,.079,.54),sky*midnight);
       col=mix(aqua,deep,night);
       col+=vec3(.051,.156,.263)*(glints*.412+shafts*.619)*height;
       col+=vec3(.012,.08,.113)*(.35+.62*height)*pow(.5+.5*sin(.59*p.z+p.y*.18),6.);
       col+=vec3(.045,.413,.473)*pow(height,6.)*pow(.5+.5*cos(.723*a.y+t*.291),7.);
       if(abs(p.x)>7.5&&p.z>-${length.toFixed(1)}){
         col*=vec3(.526,1.33,1.764);
         col+=vec3(.032,.108,.197)*(.26+shafts*.864+glints*.25);
       }
       col*=.87+.13*sin(11.1*a.x+t)*sin(3.36*a.y); `,
            floor: `
       vec2 seam=abs(fract(a*vec2(.61,1.22))-.5);
       float tile=1.-smoothstep(.478,.496,max(seam.x,seam.y));
       vec3 base=mix(vec3(.014,.082,.153),vec3(.017,.02,.072),night);
       col=base*(.459+.56*tile+shafts*.312);
       col+=vec3(.051,.309,.397)*(.167+glints*.42+shafts*glints);
       col+=smoothstep(.9,1.83,abs(p.x))*vec3(.081,.379,.525);
       col*=.77+.23*sin(a.y*.627+t*.18);`,
            sand: ` col=vec3(.167,.203,.224)*(.79+.26*l+glints*.648); `,
          }[mode] +
          `
     gl_FragColor=vec4(col,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
        side: T.DoubleSide,
      }),
    )
  const glass = own(
    new T.MeshPhongMaterial({
      color: 0x6eeaff,
      specular: 0xfffbeb,
      shininess: 49,
      opacity: 0.067,
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
    }),
  )
  return { glass, floor: material('floor'), background: material('background'), sand: material('sand') }
}
const end = -length - 20.9
const mid = -length - 10.48
const aluminium = 0x3880a0
export function oceanTunnel(room, f, own, paint) {
  const { b, put } = f
  b(paint.background, 0, 3.6, end - 3.592, 17.48, 13.5, 0.212)
  b(paint.background, 0, 8.89, mid - 1.778, 17.48, 0.112, 25.236)
  for (const s of sides) b(paint.background, s * 8.54, 3.61, mid - 1.781, 0.143, 13.5, 25.216)
  // Backdrop is a box viewed from inside. Its near face is cut away so
  // the tunnel mouth is also visible from the last arcade bay.
  for (const s of sides) {
    b(paint.background, s * 5.352, 3.761, -length - 0.199, 6.724, 11.12, 0.19)
    b(0x05273d, s * 1.981, 0.209, mid, 0.252, 0.521, 21.076)
    b(0x8cabb5, s * 1.983, 0.471, mid, 0.179, 0.063, 21.113)
    b(paint.glass, s * 1.978, 0.551, mid, 0.057, 1.137, 21.023)
    b(aluminium, s * 1.938, 1.044, mid, 0.096, 0.086, 21.097)
    for (let j = 0; j < 18; j++) b(0x29607e, s * 1.941, 0.747, -length - 0.29 - j * 1.184, 0.06, 0.589, 0.046)
  }
  const lip = own(new T.MeshBasicMaterial({ color: 0x65e2ff }))
  const disk = own(new T.TorusGeometry(1.987, 0.047, mobile ? 5 : 9, mobile ? 29 : 59, Math.PI))
  const rim = own(new T.TorusGeometry(1.985, 0.157, 8, 40, Math.PI))
  const vault = own(
    new T.CylinderGeometry(1.989, 1.989, 20.944, mobile ? 28 : 48, 1, true, -Math.PI, Math.PI),
  )
  vault.rotateX(Math.PI / 2).rotateZ(-Math.PI / 2)
  mesh(room, vault, paint.glass, 0, 1.118, mid)
  for (let i = 0; i <= 5; i++) {
    const z = -length - i * 4.17
    put(i % 5 === 0 ? rim : disk, i % 5 === 0 ? aluminium : 0x92bdce, 0, 1.127, z, 1, 1, 1)
    for (const s of sides) {
      b(0x457da2, s * 1.991, 0.532, z, 0.129, 1.141, 0.119)
      b(lip, s * 1.961, 0.614, z, 0.086, 0.416, 0.152)
    }
  }
  for (const s of sides) {
    b(lip, s * 1.84, 0.231, mid, 0.047, 0.082, 20.983)
    b(0x1c4367, s * 1.826, 0.132, mid, 0.041, 0.093, 20.988)
  }
  put(tile, paint.floor, 0, 0.005, mid, 4.211, 1, 21.13)
  put(tile, paint.sand, 0, -1.355, mid, 17.484, 1, 28.647)
  // The far end opens onto a floor-to-ceiling viewing pane.
  b(0x103751, 0, 0.009, end, 4.201, 0.586, 0.176)
  b(
    board('O C E A N    V I E W', '#0a2b44', '#86ecfd', 'bold 85px Arial', 768),
    0,
    0.314,
    end + 0.151,
    2.382,
    0.338,
    0.128,
  )
  const rock = own(new T.DodecahedronGeometry(0.5, 0))
  const count = safe ? 26 : mobile ? 47 : 92
  for (let i = 0; i < count; i++) {
    const x = (i % 2 ? 1 : -1) * (3.59 + 0.46 * (i % 9)),
      z = -length - 1.41 - ((i * 3.434) % 17.634)
    const h = 0.531 + 1.462 * (0.5 + 0.5 * Math.sin(i * 3.532))
    put(
      rock,
      [0x337087, 0x356b76, 0x444866, 0x2f4a61][i % 4],
      x,
      -0.887,
      z,
      2.731,
      h * 1.649,
      2.336,
      i,
      0.361,
    )
    if (i % 3)
      for (let j = 0; j < 6; j++) {
        const dx = Math.sin(j * 16.615) * 0.26,
          dz = Math.cos(j * 1.153) * 0.26
        const color = [0x43b9a6, 0xe97586, 0xdd6b38, 0x9747b3][i % 4]
        put(
          orb,
          color,
          x + dx,
          h * 0.62 - 0.478,
          z + dz,
          0.164,
          0.541 + 0.213 * Math.cos(i + j),
          0.167,
          0,
          0.661 * dx,
          -0.88 * dz,
        )
      }
  }
  const bubbleCount = safe ? 87 : mobile ? 162 : 405
  const positions = new Float32Array(bubbleCount * 3)
  for (let i = 0; i < bubbleCount; i++) {
    positions[i * 3] = (i % 2 ? 1 : -1) * (2.601 + ((i * 2.235) % 2.82))
    positions[3 * i + 1] = (i * 1.317) % 9.665
    positions[3 * i + 2] = -length - 1.331 - ((i * 2.613) % 18.493)
  }
  const g = own(new T.BufferGeometry())
  g.setAttribute('position', new T.BufferAttribute(positions, 3))
  const mat = own(
    new T.ShaderMaterial({
      uniforms: { tick: paint.background.uniforms.tick },
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float tick;
   void main(){
    vec3 p=position;
    p.y=mod(p.y+tick*.455,9.5)-1.;
    p.z+=.22*sin(tick*.511+p.x*9.);
    vec4 eye=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(23./(-eye.z),1.,9.);
   }`,
      fragmentShader: `void main(){float r=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.75,.946,1.,.329*smoothstep(.06,.413,r)*(1.-smoothstep(.38,.5,r)));}`,
    }),
  )
  room.add(new T.Points(g, mat))
}
