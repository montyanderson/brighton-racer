// Work out the memory budget before the game imports any scene modules.
const browser = typeof window !== 'undefined'
const iphone =
  browser &&
  (/iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
const requested = browser && new URLSearchParams(location.search).get('safe') === '1'
export const mobile = browser && (iphone || matchMedia('(pointer: coarse)').matches || requested)
const marker = 'brighton.boot'
let previous = 0
if (mobile) {
  try {
    const [when, count] = JSON.parse(sessionStorage.getItem(marker) || '[0,0]')
    if (Date.now() - when < 120000) previous = count
  } catch {}
}
export const safe = requested || previous > 0
export const hold = previous >= 2
export function mark(starting) {
  if (!mobile) return
  try {
    if (starting) sessionStorage.setItem(marker, JSON.stringify([Date.now(), safe ? 2 : 1]))
    else sessionStorage.removeItem(marker)
  } catch {}
}
export const far = mobile ? (safe ? 162 : 226) : 710
export const haze = mobile ? (safe ? 0.012 : 0.0084) : 0.00294

export const suburbCount = mobile ? (safe ? 14 : 24) : 48
