// Small line drawings mark unexposed frames. Once a player visits a
// viewpoint the image takes the place of its drawing.
const outlines = {
  'beach-huts':
    'M3 17 14 9l10 8 12-8 12 8 10-8 11 8M5 16v16h62V16M24 17v15m24 0V17M10 32V19h8v13m13 0V19h10v13m12 0V19h9v13',
  bandstand:
    'M10 33h52M15 30h42M18 30V15m8 15V15m20 15V15m8 15V15M13 15h46L41 7h-10zM33 7V4h6v3m-3-3V1M18 20q4-9 8 0 10-9 20 0 4-9 8 0M18 25h8m20 0h8',
  'west-pier':
    'M5 31h12m5 0h25m6 0h12M8 24h56M16 28v-9l10-6 8 5h13l10 4v6M21 28V16m5-3v15m6 0V17m6 10v-9m12 10v-9m-7 8v-9M19 17q4-14 13-6l7 7',
  grand:
    'M7 33h58M11 33V12h6V7h5v5h28V7h5v5h6v21M15 17h10m4 0h14m4 0h10M15 22h10m4 0h14m4 0h10M30 33v-5h12v5M15 28h10m22 0h10M28 12l8-6 8 6',
  station: 'M4 32h64M8 32V16l14-7h28l14 7v16M9 17h54M14 31v-9h18v9m8 0v-9h18v9M33 9V5h6v4M30 13h12',
  peters:
    'M16 33h40M23 32V11l2-9 2 9h18l2-9 2 9v21M28 32V21l8-7 8 7v11M34 32v-6l2-2 2 2v6M33 19h6M30 11V8m12 3V8',
  pavilion:
    'M4 33h64M8 33V21h56v12M27 21C18 11 32 10 36 4 40 10 54 11 45 21M36 1v4M10 20q-5-4 2-9 7 5 2 9m44 0q-5-4 2-9 7 5 2 9M20 20V8m32 12V8M32 33v-6l4-3 4 3v6M13 33v-7m7 0v7m32 0v-7m7 0v7',
  pier: 'M5 32V21h62v11M28 32v-7h16v7M30 20V6h12v14M28 6l8-4 8 4M39 13a3 3 0 1 0-6 0 3 3 0 1 0 6 0M11 22v9m7 0v-9m36 0v9m7 0v-9',
  roedean:
    'M3 33h66M6 32V17l9-8 9 8h3V6h18v11h3l9-8 9 8v15M39 13a3 3 0 1 1-6 0 3 3 0 1 1 6 0M27 32V21l9-3 9 3v11M32 32v-7h8v7M12 22h6m-6 5h6m36-5h6m-6 5h6',
  coffee:
    'M12 32h47M17 13h32v7q0 12-14 12h-4q-14 0-14-12zM49 16h3q12 1 4 8l-8 1M26 9q5-2 0-7m8 7q5-2 0-7m8 7q5-2 0-7',
  windmill:
    'M16 33h40M26 33l4-18 6-5 6 5 4 18M36 14 49 1l2 3-11 10m-4 0L23 1l-2 3 11 10M36 14 22 27l-2-3 10-10m6 0 14 13 2-3-10-10M34 32v-5h4v5',
  lido: 'M5 31h62M7 25V13h14m30 0h14v12M21 25V9q15-6 30 0v16M28 8v17M36 2v23M44 8v17M7 18h58M7 25h58',
}
export function albumMark(id) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  const line = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox', '0 0 72 36')
  svg.setAttribute('aria-hidden', 'true')
  line.setAttribute('d', outlines[id])
  svg.append(line)
  return svg
}
