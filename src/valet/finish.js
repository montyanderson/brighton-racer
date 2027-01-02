import * as T from 'three'
import stains from './film.png'
let speckle

// Use one packed data map and body-space coordinates for the entire
// vehicle. Sampling after the abrasion shader leaves scars under the mud.
export function roadFilm(s, glass, soil) {
  if (!speckle) {
    speckle = new T.TextureLoader().load(stains)
    speckle.wrapS = speckle.wrapT = T.RepeatWrapping
    speckle.anisotropy = 2
  }
  s.uniforms.roadFilm = { value: soil.film }
  s.uniforms.washLine = { value: soil.sweep }
  s.uniforms.carShape = { value: soil.body }
  s.uniforms.speckle = { value: speckle }
  s.vertexShader =
    'varying vec3 bodyPoint;\n' +
    s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n bodyPoint=position;')
  s.fragmentShader =
    `
    varying vec3 bodyPoint;
    uniform vec4 roadFilm,washLine,carShape;
    uniform sampler2D speckle;
  ` +
    s.fragmentShader.replace(
      '#include <metalnessmap_fragment>',
      `
    #include <metalnessmap_fragment>
    float residue=0.;
    float soaked=roadFilm.z;
    if(roadFilm.x+roadFilm.y>.014 || washLine.w>0.) {
      // Slip streams behind the wheels and fine spatter over the sills.
      vec3 p=bodyPoint;
      float side=abs(p.x)/carShape.x;
      float aft=p.z/carShape.y;
      float weight=smoothstep(.31,.86,side);
      float h=p.y/max(.884,carShape.w);
      // Project in the plane of each panel. A single oblique UV would
      // stretch diagonal scratches across boot lids and windscreens.
      vec3 n=abs(cross(dFdx(p),dFdy(p)));
      vec2 uv=n.y>max(n.x,n.z)?p.xz:(n.x>n.z?p.zy:p.xy);
      vec3 stamp=texture2D(speckle,uv*.709).rgb;
      float streak=texture2D(speckle,uv*vec2(.982,.776)+stamp.g*.017).b;
      streak=mix(streak,stamp.b,.426);
      float wheel=abs(abs(p.z)-carShape.z);
      float arch=(1.-smoothstep(.28,.964,wheel))*weight;
      float thrown=(1.-smoothstep(.31,.81,h))*(.818+.418*arch);
      float tail=smoothstep(.52,.95,aft)*.572;
      float grime=clamp(thrown+tail+.217*arch,0.,1.);
      float mud=smoothstep(.477,.837,stamp.r*.58+grime*.421+roadFilm.x*.216-.072);
      float salt=smoothstep(.472,.84,.691*streak+.272*stamp.b+.284*grime);
      float along=.5+.5*aft;
      float ragged=.136*(stamp.g-.51)+.182*(streak-.52);
      float start=clamp(along+ragged,.043,.957);
      float washed=smoothstep(1.-start-.041,1.-start+.041,washLine.z);
      float soap=smoothstep(start-.041,start+.041,washLine.y)*(1.-washed)*washLine.w;
      soap*=smoothstep(.217,.637,stamp.g*.812+streak*.474);
      float film=roadFilm.x*(.041+.116*grime+.921*mud)*(1.-washed);
      float tide=roadFilm.y*(.023+.122*grime+salt*.513)*(1.-washed);
      ${glass ? 'film*=.317; tide*=.493;' : ''}
      vec3 clay=mix(vec3(.038,.023,.011),vec3(.326,.221,.125),stamp.r)*(1.-soaked*.539);
      vec3 chalk=vec3(.646,.603,.481)*(.67+stamp.b*.47);
      vec3 damp=mix(diffuseColor.rgb,clay,clamp(film,0.,1.));
      damp=mix(damp,chalk,tide*(1.-soaked*.58));
      vec3 suds=mix(vec3(.284,.366,.444),vec3(1.26,1.29,1.25),stamp.g);
      diffuseColor.rgb=mix(damp,suds,soap);
      residue=clamp(film+tide+soap,0.,1.);
      roughnessFactor=mix(roughnessFactor,.81-.223*soaked,residue);
      metalnessFactor*=1.-residue;
    }
    roughnessFactor*=1.-(.17*roadFilm.w+.145*soaked)*(1.-residue);
 `,
    )
}
