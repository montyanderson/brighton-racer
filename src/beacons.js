export function signal(root, on, time) {
  if (!root?.flash?.length) return
  // Two short blue flashes then a rest. Reduced motion retains a steady light.
  const steady = on && noFlash?.matches
  const tick = Math.floor(time * 12) % 12
  root.flash[0].visible = !!(on && (steady || tick === 0 || tick === 2))
  root.flash[1].visible = !!(on && (steady || tick === 6 || tick === 8))
}
const noFlash = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
