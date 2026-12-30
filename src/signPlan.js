import survey from './shopSurvey.json' with { type: 'json' }

// Shop ids shift as addresses are added. A different tenant at a surveyed
// address should not inherit the predecessor's door or painted lettering.
export const addressKey = ([, , , , name, , street, number]) => [street, number, name].join('|')

const cache = new Map()
export function shopStyle(shop) {
  const key = addressKey(shop)
  if (cache.has(key)) return cache.get(key)
  const row = survey[key]
  if (!row) return
  const [board, ink, trim, type, layout, trimDetail = '', title] = row
  const awning = trimDetail.match(/[+/]([\da-f]{6})/)
  const style = {
    board: '#' + board,
    ink: '#' + ink,
    paint: parseInt(trim || board, 16),
    type,
    door: layout[0],
    divisions: Number(layout[1]),
    cloth: awning ? parseInt(awning[1], 16) : null,
    stripes: awning?.[0][0] === '/',
    detail: trimDetail,
    title,
  }
  cache.set(key, style)
  return style
}

// Keep each page local to a single streaming district or close-detail cell.
// Slightly shorter final rows are cheaper than rounding to powers of two.
export function sheetPlan(count, near, mobile, safe) {
  if (count < 1) return
  const w = near ? (safe ? 176 : mobile ? 256 : 512) : safe ? 72 : mobile ? 104 : 224
  const h = w / 8
  const cols = Math.min(Math.ceil(Math.sqrt(count / 8)), Math.floor((mobile ? 1024 : 2048) / w))
  const rows = Math.ceil(count / cols)
  return { cols, rows, w, h, width: w * cols, height: h * rows }
}
