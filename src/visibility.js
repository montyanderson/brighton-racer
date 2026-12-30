import { mobile, safe } from './device.js'
export const cityReach = safe ? 235 : mobile ? 332 : 1048
export const seaReach = safe ? 652 : mobile ? 885 : 1940
export function nearSea(p) {
  return (
    (Math.abs(p.x + 1085.3) < 10 && Math.abs(p.z - 539.6) < 10) ||
    !!p.flying ||
    !!p.afloat ||
    p.y < -5.34 ||
    (p.z > 802 && Math.abs(p.x + 95) < 107)
  )
}
