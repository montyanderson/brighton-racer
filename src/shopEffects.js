import * as T from 'three'
import { evening } from './daylight.js'
import { mobile } from './device.js'

export const shopTime = { value: 0 }
let spindle

// The cylinder unwraps into one spiral, with white gutters between the
// two colours. The moving strip needs just one 1 × 32 texture per city.
export function barberPole({ shape }, u) {
  if (!spindle) {
    const geo = new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 12 : 28, 1, true)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5, uv.getX(i) + 2.54 * uv.getY(i))
    const pixels = new Uint8Array(32 * 4)
    for (let i = 0; i < 32; i++) {
      const c = i < 9 ? 0xd62531 : i >= 16 && i < 25 ? 0x1050a2 : 0xfff3e6
      pixels.set([c >> 16, (c >> 8) & 255, c & 255, 255], 4 * i)
    }
    const map = new T.DataTexture(pixels, 1, 32)
    map.colorSpace = T.SRGBColorSpace
    map.wrapT = T.RepeatWrapping
    map.magFilter = map.minFilter = T.LinearFilter
    map.needsUpdate = true
    const mat = new T.MeshPhongMaterial({
      map,
      emissiveMap: map,
      emissive: 0xcccccc,
      specular: 0xbccce2,
      shininess: 35,
    })
    spindle = { geo, mat, map }
  }
  shape(spindle.geo, spindle.mat, u, 1.938, 0.529, 0.148, 0.562, 0.148)
}
export function streetClock(dt = 0) {
  shopTime.value += dt
  if (spindle) spindle.map.offset.y = (shopTime.value * 0.39) % 1
}

// A sheet can contain many differently sized boards. Use each quad's
// actual normal for directional paint and Fresnel highlights. The relief
// on close lettering is computed within its own atlas cell, including
// when the near view only uses the short badge part of a sign.
export function signFinish(map, near, cols, rows) {
  const m = new T.MeshBasicMaterial({ map })
  if (mobile) return m
  m.customProgramCacheKey = () => 'brighton-board-' + Number(near)
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, {
      sunward: evening.sunRay,
      lampLevel: evening.lamps,
      clearSky: evening.sunlight,
      wetPaint: evening.wetSky,
      golden: evening.dusk,
      pageGrid: { value: new T.Vector2(cols, rows) },
      inkStep: { value: new T.Vector2(1 / map.image.width, 1 / map.image.height) },
    })
    s.vertexShader =
      `varying vec3 boardNormal,boardEye;
    ` +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
    #include <project_vertex>
    boardNormal=mat3(modelMatrix)*normal;
    boardEye=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`,
      )
    s.fragmentShader =
      `varying vec3 boardNormal,boardEye;
    uniform vec3 sunward;
    uniform float lampLevel,clearSky,golden,wetPaint;
    uniform vec2 pageGrid,inkStep;
    ` +
      s.fragmentShader.replace(
        '#include <map_fragment>',
        `
    #include <map_fragment>
    vec3 outward=normalize(boardNormal), eye=normalize(boardEye);
    float hit=max(dot(sunward,outward),0.)*clearSky*(1.-lampLevel)*(1.-.86*wetPaint);
    float shine=max(dot(reflect(-sunward,outward),eye),0.);
    float rim=1.-max(0.,dot(eye,outward));
    vec2 uvBoard=fract(vMapUv*pageGrid);
    float reveal=smoothstep(.0,.026,min(uvBoard.x,1.-uvBoard.x));
    float lower=smoothstep(.0,.14,uvBoard.y);
    vec3 paint=diffuseColor.rgb;
    ${
      near
        ? `
      vec2 bound=inkStep*pageGrid*1.5;
      if(all(greaterThan(uvBoard,bound)) && all(lessThan(uvBoard,1.-bound))) {
        vec2 dd=inkStep*vec2(.82,-1.21);
        vec3 stepColour=texture2D(map,vMapUv+dd).rgb-texture2D(map,vMapUv-dd).rgb;
        float heightChange=dot(stepColour,vec3(.213,.715,.072));
        paint+=heightChange*(.12+.09*hit)*(1.-smoothstep(8.,28.,length(boardEye)));
      }
    `
        : ''
    }
    float light=.804+.354*hit;
    vec3 pigment=mix(vec3(light),vec3(1.,.832,.68)*light,.43*golden);
    pigment*=.932+.068*lower;
    // The downlights stay warm when the sign is in shade.
    float spot=1.-smoothstep(.112,.32,abs(abs(uvBoard.x-.5)-.308)+.164*(1.-uvBoard.y));
    pigment=mix(pigment,vec3(1.19,.948,.673)*(.633+spot*.601),lampLevel);
    float skyGloss=rim*rim*(.029+.045*wetPaint);
    float gloss=skyGloss*(1.-.746*lampLevel)+pow(shine,48.)*.31*hit;
    diffuseColor.rgb=max(paint,vec3(0.))*pigment*(.85+.15*reveal)+gloss*vec3(.811,.914,1.);
    `,
      )
  }
  return m
}

const characters = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-/,'
let face
const gilded = new T.Color(0xffd994),
  white = new T.Color(0xfff5de)

// One shared alpha sheet for all commercial door numbers, never a
// texture, DOM label or draw call per address.
function fontSheet() {
  if (face) return face
  const c = document.createElement('canvas')
  c.width = mobile ? 256 : 512
  c.height = mobile ? 256 : 512
  const g = c.getContext('2d')
  if (!g) return
  g.scale(c.width / 512, c.height / 512)
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = 'bold 61px Georgia, serif'
  for (let i = 0; i < characters.length; i++) {
    const x = (i % 8) * 64 + 32,
      y = Math.floor(i / 8) * 80 + 40
    g.fillStyle = '#251c13'
    g.fillText(characters[i], x + 2, y + 3, 54)
    g.fillStyle = 'white'
    g.fillText(characters[i], x, y, 54)
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = mobile ? 2 : 4
  face = new T.MeshBasicMaterial({ map, alphaTest: 0.33, vertexColors: true })
  face.userData.floor = true
  return face
}

export function goldLeaf({ pt }, surf, door, width, number, classic) {
  if (!number || !fontSheet()) return
  const h = Math.min(0.225, (width - 0.182) / (number.length * 0.562 + 0.249))
  const advance = 0.562 * h
  const tint = classic ? gilded : white
  let u = door - (number.length - 1) * 0.5 * advance
  for (const char of number) {
    const k = characters.indexOf(char)
    const x = (k % 8) * 64,
      y = Math.floor(k / 8) * 80
    surf.quad(
      face,
      ...pt(u - 0.394 * h, -0.178),
      ...pt(u + 0.394 * h, -0.178),
      2.329 - h * 0.5,
      h,
      (x + 1) / 512,
      1 - (y + 79) / 512,
      (x + 63) / 512,
      1 - (y + 1) / 512,
      tint,
    )
    u += advance
  }
}
