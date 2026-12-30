// One unsigned 32-bit measurement per original footprint. The low bits are
// peak and rise in decimetres. Rise 0 means the shape could not be fitted,
// and 1 denotes flat. Remaining bits give ridge direction, offset and hips.
export function measurement(bits) {
  if (!bits) return
  const code = (bits >>> 11) & 127
  return {
    height: (bits & 2047) / 10,
    rise: code > 1 ? code / 10 : 0,
    flat: code === 1,
    angle: (((bits >>> 18) & 255) * Math.PI) / 256,
    fraction: (16 + ((bits >>> 26) & 31)) / 64,
    hip: !!(bits >>> 31),
  }
}
export function indexSurvey(encoded, original, kept) {
  const raw = Uint32Array.from(encoded)
  const output = new Uint32Array(raw.length)
  // The station, pier and market replace a few original polygons. Their
  // removal must not shift any later roof, including lazy mobile districts.
  let n = 0
  for (let j = 0; j < original.length; j++) {
    if (original[j] === kept[n]) output[n++] = raw[j]
  }
  output.set(raw.subarray(original.length), n)
  return output.subarray(0, n + raw.length - original.length)
}

export function dimensions({
  site,
  school,
  period,
  brunswick,
  garage,
  venue,
  n,
  metres,
  floors,
  profile,
  sample,
  domestic,
}) {
  if (site) return { H: site.h, levels: Math.max(1, Math.floor(site.h / 3.16)) }
  const listed = parseInt(floors, 10),
    tagged = listed > 0 && listed <= 40
  const explicit = parseFloat(metres)
  const hasHeight = Number.isFinite(explicit) && explicit >= 2.2 && explicit <= 157
  // Entrances built to a fixed scale need their original datum. Keep a
  // common cornice across the continuous listed Regency crescents.
  if (school || period || venue) {
    const levels = school ? 4 : period ? (brunswick ? 5 : 4) : tagged ? listed : n
    return { levels, H: 3.58 + (levels - 1) * 3.04 }
  }
  if (garage) return { levels: 1, H: 2.7 }
  const peak = hasHeight ? explicit : sample?.height
  if (!peak) {
    const levels = tagged ? listed : n
    return { levels, H: 3.58 + (levels - 1) * 3.04 }
  }
  // The LiDAR also sees trees, scaffolding and plant. Guard against a
  // tree over a small terraced house overwhelming its mapped floor count.
  const nominal = tagged ? listed : n
  const rise = profile?.rise || 0
  let eave = peak - rise
  if (!hasHeight && domestic && tagged && (eave > nominal * 4.42 + 1.6 || eave < nominal * 1.85)) {
    eave = 3.5 + (nominal - 1) * 2.95
  }
  const levels = tagged
    ? listed
    : Math.min(40, Math.max(1, Math.round((eave - 0.25) / (domestic ? 2.84 : 3.16))))
  const H = Math.max(3.42 + (levels - 1) * 2.32, eave)
  return { H, levels }
}
// Shared by the distant window atlas and the modelled joinery. Spacing
// follows the measured eaves so lintels stay clear of the roof.
export function upstairs(H, levels, j, shopHead = 3.38) {
  const step = (H - shopHead) / Math.max(1, levels - 1)
  const offset = Math.min(0.72, step * (j === 1 ? 0.194 : 0.226))
  return { y: shopHead + (j - 1) * step + offset, h: Math.min(j === 1 ? 2.36 : 2.14, step * 0.68), step }
}
