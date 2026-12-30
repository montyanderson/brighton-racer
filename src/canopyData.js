// Five bytes per tree. The cell key supplies the 192 m origin. Keep these
// constants in sync with ops/canopy.py. Decode only the districts in view.
export function readTrees(i, j, encoded, visit) {
  const bytes = atob(encoded)
  for (let p = 0; p < bytes.length; p += 5) {
    const q = bytes.charCodeAt(p) | (bytes.charCodeAt(p + 1) << 8) | (bytes.charCodeAt(p + 2) << 16)
    const x = i * 192 + (q & 1023) * 0.2,
      z = j * 192 + ((q >> 10) & 1023) * 0.2
    const height = bytes.charCodeAt(p + 3) * 0.125,
      flags = bytes.charCodeAt(p + 4)
    const width = Math.min(17.2, height * (0.32 + (q >> 20) * 0.05))
    visit(x, z, height, width, flags & 7, ((flags >> 3) & 7) * 0.1 + 0.1, flags >> 6)
  }
}
