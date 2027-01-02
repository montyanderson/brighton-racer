// Rectangles use the original sheet even on devices using the small PNG.
export const sheet = [1536, 1024]
export const regions = {
  saloon: [6, 6, 200, 552],
  blind: [220, 6, 200, 552],
  entrance: [434, 6, 200, 552],
  sash: [650, 6, 216, 286],
  jewel: [879, 6, 204, 262],
  lead: [1096, 6, 434, 198],
  lace: [650, 306, 394, 396],
  lotus: [1056, 282, 474, 194],
  crest: [1062, 492, 186, 210],
  carved: [1262, 492, 268, 210],
  leaf: [7, 577, 211, 431],
  bulb: [230, 577, 187, 430],
  square: [433, 577, 201, 430],
  balustrade: [650, 720, 407, 131],
  finials: [1069, 720, 461, 131],
  drum: [650, 867, 600, 147],
  gate: [1264, 866, 266, 147],
}
// One side of the cusped horseshoe opening, from crown to spring.
// Shared by the openwork sheet and the solid rolled edge below it.
export function opening(t) {
  const sign = Math.sign(t)
  const k = Math.abs(t),
    theta = k * 1.79
  const x = 0.449 * Math.sin(theta)
  const y = 0.313 + 0.354 * (1 - Math.cos(theta)) + 0.203 * k
  const scallop = 0.033 * Math.pow(Math.abs(Math.sin(Math.PI * 7 * k)), 0.68)
  return [sign * (x + scallop * Math.sin(theta)), y - scallop * Math.cos(theta)]
}
export const aperture = (n = 70) => Array.from({ length: 2 * n + 1 }, (_, i) => opening(i / n - 1))
