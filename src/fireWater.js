import * as T from 'three'

// Carry one UV along all of the short spans so waves of foam travel
// down the hose with no seams where the arc bends.
export function water(n) {
  return new T.ShaderMaterial({
    uniforms: { time: { value: 0 }, count: { value: n } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec2 sheet;
      uniform float count;
      void main(){
        sheet=vec2(uv.x,(float(gl_InstanceID)+uv.y)/count);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec2 sheet;
      uniform float time;
      void main(){
        float u=sheet.x*6.2831853;
        float v=sheet.y*57.-time*36.;
        float folds=sin(4.*u+v*.81)+sin(8.*u-.67*v)*.47+sin(v*3.72+u*11.)*.326;
        float foam=smoothstep(.28,1.5,folds+sin(v*.614-4.*u)*.7+sheet.y*.461);
        vec3 water=mix(vec3(.407,.746,.949),vec3(.981,.998,1.),foam);
        float streak=smoothstep(.71,.97,sin(2.*u+sin(v*.621)*.42+sin(v*1.713)*.211));
        gl_FragColor=vec4(water+.19*streak,.316+.38*foam+.21*streak);
      }`,
  })
}
