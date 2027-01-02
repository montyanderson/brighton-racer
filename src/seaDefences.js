import * as T from 'three'
import { illuminated } from './illumination.js'
import { streetFinish } from './streetFinish.js'
import { relief } from './grade.js'
import { fixedWall } from './streets.js'
import { mobile, safe } from './device.js'
import { field, timberRun } from './seaDefencePlan.js'

function weatherboards() {
  const mat = streetFinish('timber', 1, 1.27, { roughness: 0.899 }, (shader) => {
    shader.vertexShader =
      'varying vec3 planks;\n' +
      shader.vertexShader.replace(
        '#include <uv_vertex>',
        `
    #include <uv_vertex>
    vec3 span=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    vec3 p=(position+.5)*span;
    vec3 seed=instanceMatrix[3].xyz;
    float rnd=fract(dot(seed,vec3(.3581,.918,-.393)));
    float post=step(span.x,span.y);
    vec2 uvBeam=vec2(p.y+p.z*abs(normal.y),p.x+p.z*abs(normal.x));
    vec2 uvPost=vec2((p.x+p.z*abs(normal.x))*.432+.033,p.y+p.z*abs(normal.y));
    vec2 grain=mix(uvBeam,uvPost,post);
    planks=vec3(grain.x,rnd,post);
    vMapUv=grain*vec2(1.,.429)+vec2(.2*floor(rnd*5.),rnd);
    #ifdef USE_NORMALMAP
      vNormalMapUv=vMapUv;
    #endif
    `,
      )
    shader.fragmentShader =
      'varying vec3 planks;\n' +
      shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
    #include <roughnessmap_fragment>
    vec3 dry=mix(vec3(.918,.682,.486),vec3(1.384,1.182,.938),planks.y);
    float seam=abs(fract(planks.x*5.)-.5);
    float resolve=1.-smoothstep(.009,.076,fwidth(planks.x));
    diffuseColor.rgb*=dry*mix(1.,1.-.51*smoothstep(.464,.489,seam),resolve*(1.-planks.z));
    float salt=texture2D(map,vMapUv*vec2(.26,.51)).r;
    float h=litPosition.y+9.16;
    float tide=1.-smoothstep(.163,.99,h-salt*1.522-planks.y*.06);
    float moss=tide*smoothstep(.04,.121,salt)*(1.-smoothstep(.349,.762,h));
    diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.361,.338,.279),vec3(.556,.916,.191),moss),tide);
    diffuseColor.rgb*=1.-wetSky*.29;
    roughnessFactor-=.316*tide+.198*wetSky;
    `,
      )
  })
  return illuminated(mat)
}

export function timberGroynes({ put }) {
  const wood = weatherboards()
  const timber = new T.BoxGeometry()
  timber.userData.range = safe ? 138 : mobile ? 178 : 393
  const bolt = new T.CylinderGeometry(0.5, 0.5, 1, 6)
  bolt.userData.range = mobile ? 24 : 68
  for (const { type, line } of field) {
    if (type === 'east' || type === 'medina') continue
    if (type === 'chalk') {
      for (let j = 1; j < line.length; j++) fixedWall(line[j - 1], line[j], -11.7, -8.036)
      continue
    }
    const points = timberRun(line, relief)
    for (let i = 0; i < points.length; i++) {
      const { x, y, z, top, angle, kick } = points[i]
      // Square hardwood piles, iron through bolts and an occasional
      // inclined timber brace on the down-drift side.
      put(timber, wood, x, top - 0.976, z, 0.243, 1.954, 0.348, -angle)
      if (!safe) {
        for (const h of [0.144, 0.522])
          put(bolt, 0x453f34, x, y - h, z, 0.077, 0.395, 0.077, -angle, 0, Math.PI / 2, false)
        if (kick) {
          put(
            timber,
            wood,
            x - 0.421 * Math.sin(angle),
            y - 0.425,
            z + 0.421 * Math.cos(angle),
            0.162,
            1.562,
            0.147,
            -angle,
            0,
            -0.627,
          )
        }
      }
      if (!i) continue
      const a = points[i - 1],
        dx = x - a.x,
        dz = z - a.z
      const pitch = Math.atan2(y - a.y, Math.hypot(dx, dz)),
        c = Math.cos(pitch),
        s = Math.sin(pitch)
      const len = Math.hypot(dx, dz, y - a.y)
      const midX = (x + a.x) * 0.5,
        midZ = (z + a.z) * 0.5,
        midY = (y + a.y) * 0.5
      put(
        timber,
        wood,
        midX + Math.cos(angle) * s * 0.75,
        midY - 0.75 * c,
        midZ + Math.sin(angle) * s * 0.75,
        len + 0.045,
        1.5,
        0.138,
        -angle,
        pitch,
      )
      const crest = Math.max(top, a.top)
      if (crest > -9.17) fixedWall([a.x, a.z], [x, z], -11.45, Math.max(-8.71, crest))
    }
  }
}
