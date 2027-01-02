import * as T from 'three'
import { mobile } from './device.js'

// Vite emits content-addressed URLs. Only the selected variant is fetched.
// A facade keeps its surveyed colours independently of these shared scans.
const files = import.meta.glob('./textures/streets/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
})
const textures = new Map()
export function tile(id, scale, linear) {
  if (textures.has(id)) return textures.get(id)
  const url = files['./textures/streets/' + id + '.jpg']
  const map = new T.TextureLoader().load(url)
  map.name = id
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.setScalar(scale)
  map.anisotropy = mobile ? 2 : linear ? 4 : 8
  if (!linear) map.colorSpace = T.SRGBColorSpace
  textures.set(id, map)
  return map
}

export function roadGrain() {
  return tile(mobile ? 'road-small' : 'road', 2300 / 4, false)
}

// Store two slopes and roughness in one packed map. Occlusion is already
// folded into the albedo. Phones load just that single, smaller image.
export function streetFinish(id, scale, slope, options, shade) {
  const map = tile(id + (mobile ? '-small' : ''), scale, false)
  const material = new T.MeshStandardMaterial({ map, roughness: 0.86, ...options })
  if (!mobile) {
    material.normalMap = tile(id + '-detail', scale, true)
    material.normalScale.setScalar(slope)
  }
  material.customProgramCacheKey = () => 'street-' + id
  material.onBeforeCompile = (shader) => {
    if (!mobile)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        vec3 grain = texture2D(normalMap, vNormalMapUv).rgb;
        vec2 slope = (2.*grain.rg-1.) * normalScale;
        normal = normalize(tbn * vec3(slope, sqrt(max(.025,1.-dot(slope,slope)))));
        roughnessFactor = clamp(roughnessFactor+(grain.b-.5)*.42,.075,1.);
        `,
      )
    shade(shader)
  }
  return material
}

export function masonry(type) {
  const brick = type === 'brick'
  const mat = streetFinish(
    brick ? 'brick' : 'stucco',
    3.8 / (brick ? 3 : 2.45),
    brick ? 0.82 : 0.31,
    { side: T.DoubleSide, vertexColors: true },
    (shader) => {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          brick
            ? `
              // The light mortar keeps its own pigment even on dark stock brick.
              float lime = smoothstep(.636,.895,diffuseColor.g);
              diffuseColor.rgb *= mix(vColor.rgb,vec3(.57,.52,.448),lime*.812);
            `
            : '#include <color_fragment>',
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
          #include <roughnessmap_fragment>
          float h = vUv.y*3.8;
          // Break up rain staining at ground level without repeating the
          // outlines of the bricks. Roofs and upper floors stay clean.
          float salt = texture2D(map,vMapUv*vec2(2.47,.109)).g;
          float tide = 1.-smoothstep(-.14,.21+.93*salt,h);
          float splash = (1.-smoothstep(.06,2.13,h))*(.21+.19*salt);
          diffuseColor.rgb *= mix(vec3(1.),vec3(.337,.318,.295),min(1.,tide+splash));
          diffuseColor.rgb *= 1.-.123*wetSky*(.5+tide);
          roughnessFactor -= wetSky*(.127+.182*tide);
          `,
        )
    },
  )
  mat.defines.USE_UV = ''
  mat.userData.courses = 3.8
  return mat
}

export function flagstones() {
  const mat = streetFinish('flags', 3.41 / 2.43, 0.81, { side: T.DoubleSide }, (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <roughnessmap_fragment>',
      `
      #include <roughnessmap_fragment>
      vec2 q = litPosition.xz;
      // Sample across several slabs, keeping the larger damp patches
      // independent of the fine joints and grout.
      vec2 weatherUv = vec2(q.x*.067-q.y*.041, q.y*.053+q.x*.054);
      float slab = textureLod(map,weatherUv,5.).r;
      float damp = smoothstep(.272,.421,slab);
      diffuseColor.rgb *= mix(.69,1.094,damp)*(1.-wetSky*(.22+.21*damp));
      roughnessFactor -= wetSky*(.28+.24*damp);
      `,
    )
  })
  mat.userData.floor = true
  return mat
}
