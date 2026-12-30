import * as T from 'three'

// The garage is a separate scene in the game's existing WebGL context.
// A ring of arches and a turntable share the same light positions. Project
// the strips onto the concrete analytically, with no reflection target.
const surface = `
  float band(float d, float width){
    float aa = max(.0005,fwidth(d)*.7);
    return 1.-smoothstep(width-aa,width+aa,abs(d));
  }
  float grain(vec2 p) {
    vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z)-.5;
  }
  // Twelve shuttered bays, each with a cast arch and glazed fanlight.
  float column(vec2 p) {
    return abs(fract(atan(p.y,p.x)*1.9098593+.08)-.5)*4.5;
  }
`
function arches() {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: `
      varying vec3 bay;
      void main(){
        bay=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 bay;
      ${surface}
      void main(){
        float u=column(bay.xz), h=bay.y+6.;
        float ring=length(vec2(u,max(0.,h-1.28)));
        float dome=1.-smoothstep(1.87,1.88,ring);
        // Mortar and steel trim follow the bearing of the wall.
        float rib=band(fract(h*7.)-.5,.047);
        float seam=band(fract(h*3.3)-.5,.027);
        float mullion=band(fract(u*1.45)-.5,.022);
        vec3 wall=vec3(.144,.188,.217)*(1.-.17*seam);
        vec3 door=vec3(.113,.153,.184)+.009*sin(h*43.98)-.036*rib;
        float glow=exp(-3.*u*u)*.16;
        vec3 glass=vec3(.24,.32,.37)+glow-vec3(.11)*mullion;
        float window=band(h-2.44,.41);
        door=mix(door,glass,window);
        wall=mix(wall,door,dome);
        wall-=.07*band(ring-1.87,.062);
        wall+=.048*band(ring-1.96,.034);
        wall-=.075*band(u-2.25,.094);
        wall+=.017*grain(floor(vec2(u,h)*202.));
        wall*=.5+.5*smoothstep(0.,.6,h);
        wall+=vec3(.22,.34,.41)*exp(-5.*u*u-4.*pow(abs(h-2.2),2.));
        float light=band(u-2.087,.024)*band(h-1.54,1.1);
        wall+=vec3(.18,.36,.38)*exp(-14.*abs(u-2.087))*band(h-1.54,1.31);
        wall=mix(wall,vec3(.78,.99,1.),light);
        wall=mix(wall,vec3(.71,.89,.89),.53*band(h-.114,.012));
        wall*=1.-.48*smoothstep(2.55,4.6,h);
        gl_FragColor=vec4(wall,1.);
      }`,
  })
  const mesh = new T.Mesh(new T.CylinderGeometry(8.6, 8.6, 12, 96, 1, true), material)
  return mesh
}

export function workshopBay(scene) {
  const shell = arches()
  const material = new T.ShaderMaterial({
    uniforms: { size: { value: 1 }, breadth: { value: 1 } },
    vertexShader: `
      varying vec2 ground;
      void main(){
        vec4 world=modelMatrix*vec4(position,1.);
        ground=world.xz;
        gl_Position=projectionMatrix*viewMatrix*world;
      }`,
    fragmentShader: `
      varying vec2 ground;
      uniform float size,breadth;
      ${surface}
      void main(){
        vec2 p=ground/size;
        float r=length(p), a=atan(p.y,p.x);
        float noise=grain(floor(p*183.));
        float stone=grain(floor(p*38.));
        float surfaceNoise=noise*.018+stone*.008;
        vec3 c=mix(vec3(.47,.52,.54),vec3(.14,.20,.239),smoothstep(1.4,8.6,r));
        vec2 tile=abs(fract(p*.75+.5)-.5)/max(fwidth(p*.75),vec2(.0001));
        c-=.07*(1.-min(1.,min(tile.x,tile.y)));
        vec2 ray=normalize(ground-cameraPosition.xz);
        float d=dot(p,ray);
        vec2 wall=p+ray*(sqrt(max(0.,8.6*8.6-r*r+d*d))-d);
        float line=abs(column(wall)-2.087+.033*stone);
        float shine=(exp(-line*6.)+.33*exp(-line*1.2))*smoothstep(2.,7.2,r);
        c+=shine*vec3(.20,.30,.31);
        float deck=1.-smoothstep(2.845,2.86,r);
        vec3 plate=mix(vec3(.68,.72,.73),vec3(.4,.475,.505),smoothstep(1.2,3.1,r));
        plate+=.046*cos(3.*a+.3)*smoothstep(.9,2.7,r);
        c=mix(c,plate,deck)+surfaceNoise;
        // A metal lip, a dark channel and short illuminated sections.
        float seam=band(r-2.86,.035);
        c*=1.-.75*seam;
        c+=.19*band(r-2.806,.009)+.14*band(r-2.93,.008);
        c-=.16*band(sin(a*84.),.1)*band(r-2.74,.034);
        float lamp=smoothstep(-.18,-.12,cos(a*6.));
        vec3 light=vec3(.49,1.,.882);
        c=mix(c,light,lamp*band(r-2.865,.015));
        c+=light*.22*exp(-18.*abs(r-2.875))*lamp;
        vec2 q=abs(ground/vec2(breadth,size));
        vec2 shadow=max(q-vec2(.67,1.74),vec2(0.));
        float occlusion=.79*exp(-dot(shadow,shadow)*5.);
        vec2 wheel=q-vec2(.94,1.435);
        wheel.y*=.85;
        occlusion+=.57*exp(-dot(wheel,wheel)*36.);
        vec2 castArea=max(abs(ground/vec2(breadth,size)-vec2(-.56,.28))-vec2(.65,1.67),vec2(0.));
        occlusion+=.27*exp(-dot(castArea,castArea)*1.2);
        gl_FragColor=vec4(c*(1.-min(.97,occlusion)),1.);
      }`,
  })
  const deck = new T.Mesh(new T.PlaneGeometry(400, 400), material)
  deck.rotation.x = -Math.PI / 2
  scene.add(shell, deck)
  return (spec) => {
    const size = spec.bus ? 2.01 : (spec.halfLength ?? 2.31) / 2.31
    material.uniforms.size.value = size
    material.uniforms.breadth.value = spec.bus ? 1.24 : (spec.halfWidth ?? 1.037) / 1.037
    shell.scale.setScalar(size)
    shell.position.y = 6 * size
  }
}
