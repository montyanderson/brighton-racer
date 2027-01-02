import * as T from 'three'
import { streetFinish } from './streetFinish.js'
import { groundCover } from './landCover.js'
import { illuminated } from './illumination.js'
import { roadGrid } from './grade.js'
import { wetLights } from './puddleLights.js'
import { wheelways } from './wheelways.js'
import { mobile, safe } from './device.js'

// Share the same metre scale across the height grid, outer road ribbons,
// bridges and forecourts. A small local texture follows the existing road
// index. No geometry, decals or draw calls are needed for lane wear.
const span = 72
function laneWear(roadsAt) {
  const edge = safe ? 108 : mobile ? 144 : 288
  const pixels = new Uint8Array(edge * edge * 2)
  const bands = new T.DataTexture(pixels, edge, edge, T.RGFormat)
  bands.magFilter = bands.minFilter = T.LinearFilter
  const origin = new T.Vector2(Infinity, Infinity)
  const uniforms = { bands: { value: bands }, bandOrigin: { value: origin } }
  if (!mobile) {
    const fractures = new T.TextureLoader().load('./asphalt.jpg')
    fractures.wrapS = fractures.wrapT = T.RepeatWrapping
    fractures.anisotropy = 4
    uniforms.fractures = { value: fractures }
  }
  function follow(p) {
    if (Math.abs(p.x - origin.x) < 9 && Math.abs(p.z - origin.y) < 9) return
    const x = Math.round(p.x / 2) * 2,
      z = Math.round(p.z / 2) * 2
    origin.set(x, z)
    wheelways(pixels, edge, span, x, z, roadsAt(x, z))
    bands.needsUpdate = true
  }
  return { uniforms, follow }
}

function surface(uniforms, central) {
  const mat = streetFinish('road', 2300 / 4, 0.84, {}, (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader =
      'uniform sampler2D bands,fractures; uniform vec2 bandOrigin;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
          vec2 roadPoint=litPosition.xz;
          vec2 tile=roadPoint*vec2(.25,-.25);
          vec3 surface=texture2D(map,tile).rgb;
          vec2 coord=(roadPoint-bandOrigin)/${span}.;
          vec2 lane=texture2D(bands,coord+.5).rg;
          // Fade about the camera, not the last position of the grid.
          float local=1.-smoothstep(13.,26.,length(roadPoint-cameraPosition.xz));
          float edge=lane.g*(1.-lane.g)*4.*local;
          float tracks=lane.r*local;
          vec2 patchUV=mat2(.144,-.077,.077,.144)*tile;
          float stain=texture2D(map,patchUV).r;
          float grit=texture2D(map,tile*1.93).g;
          float dry=smoothstep(.049,.152,stain);
          float tyre=tracks*(.374+.582*dry+.92*grit);
          float cracks=1.;
          #ifdef USE_NORMALMAP
            // Vary the strength of the older repaired seams. The fine
            // aggregate still comes from the measured four-metre surface.
            float seam=texture2D(fractures,roadPoint*vec2(.074,-.074)).g;
            cracks=mix(.46,1.,smoothstep(.073,.259,seam))+.41*(seam-.35);
          #endif
          float verge=0.;
          #ifdef CITY_GRID
            vec2 beyond=abs(roadPoint-vec2(210.,346.5))-vec2(2460.,1243.5);
            verge=smoothstep(4.,22.,max(beyond.x,beyond.y));
          #endif
          vec3 stone=surface*(.67+.39*dry+1.11*grit)*cracks;
          stone*=1.-.243*tyre;
          stone=mix(stone,stone*vec3(.62,.54,.435),edge*.837);
          vec3 turf=mix(vec3(.108,.158,.051),vec3(.206,.259,.083),dry);
          float pool=wetSky*(1.-verge)*smoothstep(.01,.78,
             .73+.18*edge+.36*tracks-.86*dry+2.43*(grit-.093));
          stone*=1.-wetSky*.264-pool*.318;
          diffuseColor.rgb*=mix(stone,turf*(.67+2.6*grit+1.16*stain),verge);
          `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
          #include <roughnessmap_fragment>
          roughnessFactor=mix(.819-.126*tyre+.076*dry-wetSky*.27-pool*.378,.932,verge);
          `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
          #include <opaque_fragment>
          #ifdef USE_NORMALMAP
            // Preserve the opaque depth pass. The HDR target has a spare
            // alpha channel for the wet surface coverage used in the grade.
            gl_FragColor.a=1.-pool*.875;
          #endif
          `,
        )
    wetLights(shader)
  })
  if (central) mat.defines.CITY_GRID = ''
  mat.userData.floor = true
  return groundCover(illuminated(mat), central ? 1 : 0.448)
}

export function roadSurface(scene, roadsAt) {
  const wear = laneWear(roadsAt)
  const road = roadGrid(surface(wear.uniforms, true))
  road.rotation.x = -Math.PI / 2
  road.updateMatrix()
  road.matrixAutoUpdate = false
  scene.add(road)
  return {
    tarmac: surface(wear.uniforms, false),
    update(focus) {
      road.userData.stream?.(focus)
      wear.follow(focus)
    },
  }
}
