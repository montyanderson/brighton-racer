// Atlas coordinates are independent of the decoded size on a phone.
export const sheet = [1792, 1216]
export const regions = {
  tracer: [8, 8, 194, 390],
  spear: [216, 8, 216, 390],
  rose: [446, 8, 298, 390],
  book: [758, 8, 207, 390],
  register: [979, 8, 222, 390],
  blind: [1215, 8, 184, 390],
  ebony: [1413, 8, 228, 390],
  sash: [1655, 8, 129, 390],
  ceres: [8, 413, 407, 300],
  monogram: [430, 413, 246, 277],
  grille: [690, 413, 365, 300],
  arms: [1070, 413, 202, 209],
  laurel: [1070, 633, 202, 81],
  upper: [1287, 413, 216, 300],
  office: [1518, 413, 266, 300],
  petal: [8, 728, 212, 201],
  concert: [234, 728, 448, 74],
  exchange: [234, 818, 448, 78],
  museum: [696, 728, 349, 201],
  marque: [1060, 728, 421, 77],
  copper: [1497, 728, 285, 201],
  words: [1060, 819, 421, 70],
  folio: [8, 944, 320, 257],
  frame: [342, 944, 215, 257],
  fret: [572, 945, 326, 251],
  seats: [913, 944, 400, 159],
  blinds: [1328, 944, 454, 161],
  sign: [913, 1118, 871, 88],
}
// Normalised arch, left to right. The spring is y=0. Cut the same
// scallops in the window heads, cast grille and physical reveals.
export function arch(t, n = 7, point = 0.29, relief = 0.051) {
  const a = (t * Math.PI) / 2,
    k = 1 - point
  const leaf = n ? Math.abs(Math.sin(t * n * Math.PI)) ** 0.64 * relief : 0
  const x = Math.sin(a),
    y = Math.cos(a)
  return [x * (1 + leaf), y * (k + leaf) + point * (1 - Math.abs(t))]
}
export const edge = (n = 7, point = 0.29, relief = 0.051, count = n * 5 || 18) =>
  Array.from({ length: count * 2 + 1 }, (_, i) => arch(i / count - 1, n, point, relief))
