import { point, local } from './esplanadePlan.js'

// The 50 m water and changing rooms use the OSM axes of ways
// 1146762790 and 1148036435, seaward of Volk's Electric Railway.
export const pool = { id: 'lanes', x: 819.42, z: 1031.25, a: 0.314, w: 86 }
export const slab = -1.562
export const water = slab - 0.163
export const laneZ = (i) => (i - 2.5) * 2.344
export const swim = [
  'swim',
  'Sea Lanes',
  ...point(pool, 17.631, -8.941),
  -1.846,
  '50 m freestyle · Six lanes',
]
export function atSwim(p) {
  if (p.x < 790 || p.x > 869 || p.z < 1009 || p.z > 1056) return false
  const [u, d] = local(pool, p.x, p.z)
  return (
    (Math.abs(u) < 28.47 && d >= -10.503 && d <= 10.71) ||
    (u >= 18.4 && u <= 35.66 && d >= -16.51 && d <= -0.416)
  )
}
export function poolFloor(x, z) {
  if (x < 786 || x > 870 || z < 1008 || z > 1056) return
  const [u, d] = local(pool, x, z)
  if (u > 28.62 && u < 43.8 && d > -16.23 && d < -13.238) return slab + 0.035 - (1.676 * (u - 28.62)) / 15.18
  if (u >= 18.98 && u <= 34.72 && d >= -13.619 && d <= -8.66) return slab + 0.027
  if (u >= 24.89 && u <= 28.76 && d >= -16.317 && d <= -9.926) return slab + 0.029
  if (u >= -28.512 && u <= 26.153 && Math.abs(d) <= 10.967) return slab + 0.024
}
export const club = { id: 'seaVillage', x: 798.06, z: 988.482, a: -0.514, w: 119 }
export const sauna = { id: 'hotHut', x: 871.08, z: 1026.76, a: 0.315, w: 14 }
export const beachStore = { id: 'beachStore', x: 683.21, z: 963.75, a: 0.31, w: 60 }
export const lockers = [
  [720.54, 974.28, 726.03, 976.68, 4.25],
  [729.51, 977.71, 734.08, 979.75, 4.436],
  [736.45, 981.62, 743.02, 984.57, 4.207],
  [748.71, 986.38, 754.68, 988.52, 5.11],
  [754.62, 992.94, 775.74, 1001.42, 4.22],
  [776.22, 1005.75, 786.95, 1010.48, 4.084],
].map(([x, z, X, Z, d]) => {
  const a = Math.atan2(Z - z, X - x)
  return {
    x: (x + X - d * Math.sin(a)) * 0.5,
    z: (z + Z + d * Math.cos(a)) * 0.5,
    a,
    w: Math.hypot(X - x, Z - z),
    d,
    id: 'beachLockers',
  }
})
const coast = new Set([
  '846.8,1030.5',
  '710.8,974.5',
  '724.3,980.6',
  '732.3,983.8',
  '741.3,988.4',
  '752.9,993.3',
  '774.2,1005.3',
  '785.3,1014.2',
  '837.1,997.4',
  '827.2,992.6',
  '799,983.1',
  '753.4,976.3',
  '760.5,980.2',
  '770.8,981.3',
  '842.7,1010.4',
])
export function lanesBuilding([x, z]) {
  return x >= 710 && x < 850 && z >= 970 && z < 1031 && coast.has(x + ',' + z)
}

// Narrow blocks step diagonally between the bend in the railway and
// Madeira Drive. Local axes follow the timber-clad units, not the road.
export const pods = [
  [-30.05, -35.39, 5.7, 5.76, 'SWIMTREK', 0],
  [-25.75, -28.55, 5.67, 5.74, 'THE LITTLE BEACH CLINIC', 1],
  [-17.36, -22.55, 5.74, 5.731, 'LUNA WAVE', 2],
  [-7.64, -13.74, 5.41, 4.621, 'FIKA', 1],
  [-5.83, -6.238, 8.573, 11.117, 'BISON', 0],
  [-0.98, 2.487, 11.428, 6.289, 'WOOD × COAL', 1],
  [5.392, 3.273, 4.259, 4.635, '', 2, 1],
  [10.105, 2.809, 4.881, 3.424, '', 1, 1],
  [8.353, 13.728, 18.243, 8.89, 'OCEAN SET', 0],
  [19.065, 11.702, 3.098, 4.881, '', 1, 1],
  [13.308, 21.685, 14.647, 7.107, 'RE:FORMER', 1],
  [22.625, 22.775, 4.08, 5.062, '', 0],
  [16.82, 30.362, 5.113, 7.087, 'SEA GYM', 0],
  [24.381, 33.651, 10.486, 13.451, 'BRIGHTON SWIMMING CLUB', 2],
  [32.405, 43.144, 8.734, 4.105, '', 1, 1],
]
export const venueDoors = [
  ['Luna Hut Sea Lanes', ...point(sauna, 0, -1.88), sauna.a + Math.PI, 4.373],
  ['FIKA', ...point(club, -10.361, -13.71), club.a + Math.PI / 2, 3.781],
  ['Bison Beer Bar @ Sea Lanes', ...point(club, -10.231, -5.61), club.a + Math.PI / 2, 5.287],
  ['Wood x Coal', ...point(club, -6.781, 2.48), club.a + Math.PI / 2, 4.676],
]
export const lanesBusinesses = new Set(venueDoors.map((v) => v[0]))
export const fika = [
  'fika',
  'FIKA at Sea Lanes',
  ...point(club, -15.821, -13.811),
  club.a + Math.PI / 2,
  'Coffee and brunch near the pool',
]
export const bison = [
  'bison',
  'Bison Beach Bar',
  ...point(club, -15.805, -5.64),
  club.a + Math.PI / 2,
  'Sea Lanes · Beach bar and courtyard',
]
