// The projecting sign must meet the SAME wall, bracket and frame in both
// streaming passes. Distances are metres from the surveyed frontage.
const iron = 0x1b2023,
  gold = 0xc6a369
const sides = [-1, 1]

export function hangingBoard(w, blade, badge) {
  const width = blade?.width ?? (badge ? 0.876 : 1.176)
  const height = blade?.height ?? (badge ? 0.596 : 0.381)
  const depth = 0.477 + width / 2
  return { u: w * 0.396, depth, width, height, top: 3.902, rail: 4.062 }
}

export function suspendedSign(fit, add, surface, near = false, edging = gold) {
  const { u, depth, width, height, top, rail } = fit
  const end = depth + width / 2
  if (!near) {
    add(iron, u, rail, end / 2, 0.072, 0.062, end + 0.218)
    add(iron, u, top - height / 2, depth, 0.068, height + 0.048, width + 0.048)
    for (const k of sides) add(iron, u, (rail + top) / 2, depth + k * width * 0.354, 0.049, rail - top, 0.026)
  } else {
    // A cleat, restrained iron boom and paired hanging links. The shallow
    // front lip hides the texture edge from a grazing pavement camera.
    add(iron, u, rail + 0.108, 0.058, 0.126, 0.451, 0.174)
    const run = 0.68 * width
    add(
      iron,
      u,
      rail + 0.154,
      0.14 + run / 2,
      0.034,
      0.033,
      Math.hypot(run, 0.296),
      0,
      Math.atan2(0.296, run),
    )
    add(edging, u, rail, end + 0.067, 0.095, 0.091, 0.043)
    for (const k of sides) {
      add(edging, u, top + 0.045, depth + k * width * 0.354, 0.076, 0.048, 0.059)
      add(edging, u, top - height / 2, depth + k * (width / 2 + 0.018), 0.084, height + 0.069, 0.022)
      add(edging, u, top - height / 2 + k * (height / 2 + 0.016), depth, 0.084, 0.018, width + 0.063)
    }
  }
  if (!surface) return
  for (const k of sides) {
    const edge = u + k * (near ? 0.039 : 0.036)
    surface(edge, depth + (k * width) / 2, depth - (k * width) / 2, top - height, height)
  }
}

// The survey is authoritative on bay widths, colour and entrance position.
// Infer only the small details of the joinery where the photo is incomplete.
export function fittings({ shop: [, , , w, name, type], style }, layout) {
  const pub = type === 'pub' || type === 'bar'
  const barber = layout.room === 3 && /barber|clippers|shave|scissors|fade/i.test(name)
  const jewellery = /^(jewelry|jewellery|pawnbroker|watches)$/.test(type)
  const dress =
    pub ||
    jewellery ||
    layout.hotel ||
    barber ||
    type === 'antiques' ||
    type === 'books' ||
    style?.detail === 'brass' ||
    style?.detail === 'border' ||
    (layout.cafe && /[sof]/.test(style?.type || ''))
  const lead =
    dress && !barber && !layout.canopy && !jewellery && (pub || layout.hotel || style?.detail === 'brass')
  return {
    dress,
    lead,
    barber,
    columns: dress && w > 2.4,
    classic: pub || jewellery || layout.hotel || style?.detail === 'brass',
  }
}

const panel = (box, color, u, y, z, w, h, t) => {
  for (const side of sides) {
    box(color, u, y + (side * (h - t)) / 2, z, w, t, 0.026)
    box(color, u + (side * (w - t)) / 2, y, z, t, h - 2 * t, 0.026)
  }
}

export function shopJoinery(box, unit, layout, trim, paint, metal, simple) {
  const {
    shop: [, , , w],
  } = unit
  const { width, door, windows: panes, double } = layout
  const { dress, columns, classic, lead } = trim
  const edge = w / 2 - 0.127
  const bead = classic ? gold : paint
  // Thresholds, an inset door and rebated jambs. Keep the rail on each
  // side of the recessed doorway instead of floating in front of it.
  box(metal, door, 0.21, -0.12, width - 0.107, 0.058, 0.033)
  if (dress) {
    box(paint, door, 0.755, -0.162, width - 0.08, 0.094, 0.096)
    box(paint, door, 0.606, -0.192, width - 0.09, 0.253, 0.033)
    box(bead, door, 0.813, -0.126, width - 0.081, 0.018, 0.043)
    if (!simple)
      for (const k of double ? sides : [0]) {
        const span = double ? width / 2 : width
        panel(box, paint, door + (k * width) / 4, 0.487, -0.116, span - 0.159, 0.348, 0.035)
      }
  }
  if (simple) return
  for (const k of sides) {
    const post = k * edge
    const jamb = door + k * (width / 2 - 0.075)
    box(bead, jamb, 1.319, -0.098, 0.023, 1.537, 0.038)
    if (columns) {
      // Recessed fluting beneath a stepped capital, each face set behind
      // the preceding one. No new material or draw call for these profiles.
      for (const a of sides) box(paint, post + a * 0.066, 1.496, 0.323, 0.032, 1.668, 0.039)
      box(bead, post, 2.311, 0.334, 0.246, 0.037, 0.124)
      box(paint, post, 2.365, 0.343, 0.271, 0.05, 0.172)
      box(paint, post, 2.485, 0.366, 0.317, 0.041, 0.196)
      for (let i = 0; i < 3; i++)
        box(paint, post, 3.08 + i * 0.096, 0.361 + i * 0.045, 0.147 + 0.026 * i, 0.108, 0.106 + 0.029 * i)
    }
  }
  for (const { center, span, bays } of panes) {
    const pitch = span / bays
    box(paint, center, 0.432, 0.309, span, 0.047, 0.061)
    box(paint, center, 0.149, 0.31, span, 0.045, 0.058)
    for (let j = 0; j < bays; j++) {
      const u = center + pitch * (j + 0.5 - bays / 2)
      if (dress) {
        if (pitch > 0.48) panel(box, paint, u, 0.29, 0.315, pitch - 0.127, 0.224, 0.027)
        box(bead, u, 2.096, 0.24, pitch, 0.019, 0.055)
        if (lead && pitch > 0.47) {
          // V-shaped lead cames spanning a row of small fanlight panes.
          const count = Math.min(8, Math.max(1, Math.round(pitch / 0.392)))
          const half = pitch / (count * 2)
          for (let i = 0; i < count; i++) {
            const mid = u + (i + 0.5 - count / 2) * 2 * half
            for (const d of sides)
              box(
                bead,
                mid + (d * half) / 2,
                2.334,
                0.213,
                0.017,
                Math.hypot(half, 0.29),
                0.024,
                0,
                d * Math.atan2(half, 0.29),
              )
          }
        }
      } else if (j) box(paint, u - pitch / 2, 0.285, 0.305, 0.045, 0.276, 0.03)
      if (j) box(bead, u - pitch / 2, 1.319, 0.262, 0.027, 1.574, 0.046)
    }
  }
  if (dress) {
    box(paint, 0, 3.285, 0.379, w + 0.047, 0.037, 0.162)
    box(bead, 0, 3.248, 0.388, w, 0.018, 0.061)
    box(paint, 0, 2.551, 0.382, w + 0.019, 0.059, 0.076)
    box(bead, 0, 2.584, 0.39, w, 0.014, 0.047)
  }
}

// Only typeset explicit retail unit numbers. Never turn a venue name,
// contact line or a missing address into a plausible-looking house number.
export function streetNumber(raw) {
  const text = String(raw ?? '')
    .trim()
    .toUpperCase()
    .replace(/^UNIT +/, '')
  if (!/^\d{1,4}[A-Z]?(?:\s*[-/–,]\s*\d{1,4}[A-Z]?)?$/.test(text)) return ''
  return text.replaceAll(/\s/g, '').replace('–', '-')
}
