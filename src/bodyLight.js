import * as T from 'three'
import { mobile } from './device.js'

// Bind a handful of local light sources to the two player materials. The
// rest of the scene still uses a single field. The first discarded light
// defines a soft cutoff, so trading places in the list never causes a pop.
const count = mobile ? 2 : 5
const rank = new Float32Array(count + 1)
const list = () => Array.from({ length: count + 1 }, () => new T.Vector4())
const pos = list(),
  tone = list()
const origin = new T.Vector3()
const used = { value: 0 }

export function beginLights(car, on) {
  used.value = 0
  if (!on) return
  rank.fill(0)
  origin.set(car.x, car.y + 0.92, car.z)
}
export function paintLight(x, y, z, r, g, b, intensity, radius) {
  const d = (origin.x - x) ** 2 + (origin.z - z) ** 2
  if (d > 29 ** 2 || intensity < 0.012) return
  const score = (intensity * (1 - d / 29 ** 2) ** 2) / (15 + d + (origin.y - y) ** 2)
  if (score <= rank[count]) return
  let i = count
  while (i > 0 && score > rank[i - 1]) {
    pos[i].copy(pos[i - 1])
    tone[i].copy(tone[i - 1])
    rank[i] = rank[i - 1]
    i--
  }
  rank[i] = score
  if (i === count) return
  pos[i].set(x, y, z, radius)
  tone[i].set(r, g, b, intensity * (1 - d / 29 ** 2) ** 2)
}
export function finishLights() {
  for (let i = 0; i < count && rank[i] > 0; i++) {
    tone[i].w *= Math.min(1, (rank[i] - rank[count]) / (rank[i] * 0.46))
    used.value = i + 1
  }
}

export function highlights(shader, glass) {
  shader.uniforms.coachLamp = { value: pos.slice(0, count) }
  shader.uniforms.coachColour = { value: tone.slice(0, count) }
  shader.uniforms.coachCount = used
  shader.vertexShader =
    'varying vec3 coachPoint;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n coachPoint=(modelMatrix*vec4(transformed,1.)).xyz;',
    )
  shader.fragmentShader =
    `
    varying vec3 coachPoint;
    uniform vec4 coachLamp[${count}],coachColour[${count}];
    uniform int coachCount;
    ` +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    if(coachCount>0){
     vec3 n=inverseTransformDirection(normal,viewMatrix);
     vec3 eye=normalize(cameraPosition-coachPoint);
     vec3 ray=reflect(-eye,n);
     float mask=pow(1.-clamp(dot(eye,n),0.,1.),4.);
     float satin=smoothstep(.173,.63,roughnessFactor);
     for(int k=0;k<${count};k++){
       if(k>=coachCount)break;
       vec3 l=coachLamp[k].xyz-coachPoint;
       float rr=max(.02,dot(l,l));
       l*=inversesqrt(rr);
       float lit=max(0.,dot(l,n));
       float d=max(0.,1.-dot(l,ray));
       float radius=coachLamp[k].w;
       float a=.00158+radius*radius/(rr+2.)+.064*satin;
       float spec=a/(a+d);
       vec3 incident=coachColour[k].rgb*coachColour[k].w*(26./(12.+rr));
       float hot=spec*spec*(1.-.67*satin)*smoothstep(0.,.28,lit);
       float skirt=spec*.144+.23*lit;
       outgoingLight+=incident*(diffuseColor.rgb*skirt*${glass ? '.18' : '1.12'}
            + (.12+.33*mask)*spec*(1.-.51*satin)
            + (1.62+1.51*mask)*hot);
     }
    }
    #include <opaque_fragment>
    `,
    )
}
