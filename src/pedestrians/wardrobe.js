import { Color } from 'three'
import { paint as C } from './pattern.js'

// Choices are local to a person. Streaming and camera switches never
// roll new clothes or change the shared street simulation's random seed.
export const cuts = [
  {
    coat: 'sailor',
    hair: 'beanie',
    pack: true,
    beard: true,
    boots: true,
    colors: [0x163855, 0x33433d, 0x86442c, 0x27496a],
  },
  {
    coat: 'wool',
    hair: 'bob',
    slim: true,
    rings: true,
    boots: true,
    bag: true,
    colors: [0xb88a63, 0x47616a, 0x352e30, 0x674345],
  },
  { coat: 'puff', hair: 'curl', phones: true, slim: true, colors: [0x902c3e, 0x255145, 0x524661, 0x263957] },
  { coat: 'chore', hair: 'cap', beard: true, boots: true, colors: [0xbd7535, 0x254b7a, 0x495540, 0x724339] },
  {
    coat: 'track',
    hair: 'bun',
    slim: true,
    shorts: true,
    rings: true,
    colors: [0x255594, 0x942c37, 0x1b4436, 0x7699a5],
  },
  { coat: 'zip', hair: 'crop', glasses: true, bag: true, colors: [0x272831, 0x4e352d, 0x244039, 0x2c3948] },
  { coat: 'hood', hair: 'wave', pack: true, colors: [0x49675e, 0x838895, 0x67353b, 0x232d3d] },
  {
    coat: 'denim',
    hair: 'bun',
    glasses: true,
    rings: true,
    slim: true,
    colors: [0x355275, 0x5d8294, 0x2a3846, 0xa4adac],
  },
  { coat: 'tee', hair: 'wave', beard: true, shorts: true, colors: [0x842f35, 0x354260, 0xd2c8bc, 0x7f934b] },
  { coat: 'shell', hair: 'cap', slim: true, bag: true, colors: [0xc78426, 0x236684, 0xc04730, 0xa33757] },
]
const street = cuts.map((_, i) => i)
export const apron = cuts.length
cuts.push(
  { coat: 'tee', hair: 'cap', slim: true, uniform: true, colors: [0xf5f4ee] },
  { coat: 'chore', hair: 'wave', beard: true, uniform: true, colors: [0x273846] },
  { coat: 'tee', hair: 'bun', slim: true, rings: true, uniform: true, colors: [0x774640] },
)
const col = new Color()
export function dress(n, skin, hair, pants, accent, shoes, scale, uniform) {
  let value = Math.imul((n + 29) * 1799, 1103515245) >>> 0
  const choose = (list) => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0
    return list[Math.floor((list.length * value) / 4294967296)]
  }
  const index = uniform?.style ?? choose(street),
    cut = cuts[index]
  const rgb = new Float32Array(24 * 4)
  function shade(id, colour, a = 1, b = a, c = b) {
    col.set(colour)
    rgb[id * 4] = col.r * a
    rgb[id * 4 + 1] = col.g * b
    rgb[id * 4 + 2] = col.b * c
  }
  const top = choose(cut.colors)
  const sky = choose([0xe2e6e8, 0xd5be9d, 0x88c3ba, 0xedad52, 0xc9ceda])
  const complement = choose([0x29313e, 0x263832, 0x743539, 0x43352f, 0x36485c, 0x996131])
  const denim = choose([0x365275, 0x385469, 0x272f3d, 0x3a4249])
  const trim = cut.coat === 'track' || cut.coat === 'shell' ? sky : accent
  const leg =
    cut.coat === 'chore' || cut.coat === 'sailor' ? denim : cut.coat === 'track' ? complement : pants
  shade(C.ivory, 0xf8e6ce)
  shade(C.skin, skin, 1.073, 1.062, 1.07)
  shade(C.flush, skin, 0.897, 0.651, 0.657)
  shade(C.lip, skin, 0.738, 0.32, 0.387)
  shade(C.eye, choose([0x38231f, 0x344f57, 0x665337, 0x3f3829, 0x27383d]))
  shade(C.hair, hair, 0.918, 0.917, 0.89)
  shade(C.brow, hair, 0.419)
  shade(C.top, top)
  shade(C.pants, leg)
  shade(C.accent, trim)
  shade(C.shoe, cut.boots ? choose([0x3c241c, 0x231f20, 0x633e29]) : shoes)
  shade(C.sole, cut.boots ? 0x29231f : 0xe5dfd4)
  shade(C.lining, top, 0.347)
  shade(C.metal, 0xacb3b3)
  shade(C.shadow, 0x151922)
  shade(C.stitch, top, 1.372)
  shade(C.bag, complement)
  shade(C.cap, choose([0x853641, 0xb97722, 0x294e51, 0x293445, 0x6e7851, 0x373946]))
  shade(C.spec, 0x28465a)
  shade(C.white, 0xf0f1ec)
  shade(C.denim, denim)
  shade(C.leaf, 0xa7b692)
  shade(C.print, sky)
  shade(C.hood, choose([top, complement, 0x544636, denim]))
  if (uniform) {
    shade(C.top, uniform.shirt)
    shade(C.pants, pants)
    shade(C.stitch, uniform.shirt, 1.21)
    shade(C.lining, uniform.shirt, 0.51)
    shade(C.bag, uniform.apron)
    shade(C.cap, uniform.hat ?? 0x1b1f24)
    shade(C.print, uniform.trim ?? 0xf9b72a)
    shade(C.accent, uniform.shirt, 0.87)
  }
  return {
    index,
    palette: rgb,
    seed: value,
    turn: 0,
    clock: 0,
    run: 0,
    blink: 0,
    jaw: ((value % 251) / 250 - 0.5) * 0.253,
    smile: ((value % 7919) / 7918 - 0.46) * 0.008,
    height: scale * (cut.slim ? 0.955 : 1.019),
    width: (0.903 + 0.186 * choose([0.12, 0.5, 0.73, 0.93])) * (cut.slim ? 0.886 : 1),
  }
}
