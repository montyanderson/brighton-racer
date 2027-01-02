import * as T from 'three'

export const palette = [
  ['Vermilion', 0xfa421b],
  ['Cherry', 0xb41129],
  ['Sunflower', 0xffbf10],
  ['Racing green', 0x015540],
  ['Lagoon', 0x36dbbf],
  ['Marina', 0x148de5],
  ['Cobalt', 0x1539c6],
  ['Wisteria', 0xa987eb],
  ['Candy', 0xf0699a],
  ['Chalk', 0xf7f4e9],
  ['Pewter', 0x8996a4],
  ['Obsidian', 0x181921],
]
export const finishes = ['Gloss', 'Satin', 'Metallic']
export const alloys = [
  ['Stock', null],
  ['Graphite', 0x272833],
  ['Bronze', 0xc3864d],
  ['Gold', 0xffcf51],
  ['Silver', 0xe1ecff],
]
export const tints = [
  ['Stock', null],
  ['Smoke', 0x080911],
  ['Ice', 0x547d9a],
  ['Amber', 0x614327],
]
export const stripes = [
  ['None', null],
  ['White', 0xfffcf2],
  ['Black', 0x0d1119],
  ['Gold', 0xffc538],
]
export const hex = (n) => '#' + n.toString(16).padStart(6, '0')

// A zero colour field selects this model's original paint, including traffic variants.
// The other four digits are bounded indices, in order 3 x 5 x 4 x 4.
export const encode = ({ paint, finish, rim, tint, stripe }) =>
  ((((paint + 1) * 3 + finish) * 5 + rim) * 4 + tint) * 4 + stripe
export function decode(n = 0) {
  if (!Number.isSafeInteger(n) || n < 0 || n >= 16777217 * 240) n = 0
  return {
    paint: Math.floor(n / 240) - 1,
    finish: Math.floor(n / 80) % 3,
    rim: Math.floor(n / 16) % 5,
    tint: Math.floor(n / 4) % 4,
    stripe: n % 4,
  }
}

// Project the double stripe in body coordinates, including on dented panels.
// fwidth keeps the thin outer lines antialiased at a distance.
function livery(m, vertexScale) {
  const colour = { value: new T.Color() }
  const active = { value: 0 }
  const base = m.onBeforeCompile
  const key = m.customProgramCacheKey()
  m.customProgramCacheKey = () => key + '-livery-2'
  m.onBeforeCompile = function (s, renderer) {
    base.call(this, s, renderer)
    s.uniforms.bodyScale = { value: vertexScale }
    s.uniforms.bandColour = colour
    s.uniforms.bandOpacity = active
    s.vertexShader =
      'varying float bodyX; uniform float bodyScale;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n bodyX=position.x*bodyScale;',
      )
    s.fragmentShader =
      'varying float bodyX; uniform vec3 bandColour; uniform float bandOpacity;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float xBand=abs(bodyX);
      float feather=clamp(.7*fwidth(bodyX),.0001,.09);
      float stripeWidth=min(abs(xBand-.154)-.113,abs(xBand-.307)-.010);
      diffuseColor.rgb=mix(diffuseColor.rgb,bandColour,bandOpacity*(1.-smoothstep(-feather,feather,stripeWidth)));
    `,
      )
  }
  m.needsUpdate = true
  return (i) => {
    active.value = i ? 1 : 0
    if (i) colour.value.setHex(stripes[i][1])
  }
}

// Only editable materials are private. All vertices and texture assets remain shared.
export function materials(root, car = null) {
  const parts = new Map()
  root.traverse((o) => {
    if (!o.isMesh) return
    const src = o.material
    const role = src === car?.paint ? 'body' : o.userData.coat || src.userData.coat
    if (!role) return
    let part = parts.get(src)
    if (!part) {
      const owned = src !== car?.paint && src !== car?.glass
      const m = owned ? src.clone() : src
      const { roughness, metalness, clearcoat } = m
      part = {
        m,
        role,
        owned,
        vertexScale: o.userData.vertexScale ?? 1,
        colour: src.color.getHex(),
        roughness,
        metalness,
        clearcoat,
      }
      parts.set(src, part)
    }
    o.material = part.m
  })
  function apply(code) {
    const { paint, finish, rim, tint, stripe } = decode(code)
    for (const part of parts.values()) {
      const { m, role, colour, metalness, roughness, clearcoat } = part
      if (role === 'body' || role === 'roof') {
        if (stripe && !part.draw) part.draw = livery(m, part.vertexScale)
        part.draw?.(stripe)
        if (role === 'body') {
          m.color.setHex(paint < 0 ? colour : paint)
          m.roughness = [roughness, 0.62, 0.235][finish]
          m.metalness = [metalness, 0.13, 0.77][finish]
          if (m.isMeshPhysicalMaterial) m.clearcoat = [clearcoat, 0.065, 0.72][finish]
        }
      } else if (role === 'glass') {
        m.color.setHex(tints[tint][1] ?? colour)
        m.roughness = tint === 1 ? 0.19 : roughness
        m.metalness = tint === 1 ? 0.16 : metalness
      } else if (role === 'alloy') {
        m.color.setHex(alloys[rim][1] ?? colour)
        m.metalness = rim ? 0.62 : metalness
        m.roughness = rim ? 0.24 : roughness
      }
    }
  }
  return {
    apply,
    dispose() {
      for (const { m, owned } of parts.values()) if (owned) m.dispose()
    },
  }
}

const key = (car) => 'brighton.garage.v1.' + car.root.userData.type
const session = new Map()
export function restoreLook(car, tint = 0) {
  const id = key(car)
  let code = session.get(id)
  if (code == null) {
    try {
      code = Number(localStorage.getItem(id))
    } catch {}
  }
  car.stock ??= car.paint.color.getHex()
  car.look ??= materials(car.root, car)
  car.styleCode = tint && !code ? encode({ ...decode(0), paint: tint }) : encode(decode(code))
  car.look.apply(car.styleCode)
  return car
}
export function saveLook(car, code) {
  car.styleCode = code
  car.look.apply(code)
  session.set(key(car), code)
  try {
    localStorage.setItem(key(car), String(code))
    return true
  } catch {
    return false
  }
}
