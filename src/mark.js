// A compact, two-line racing badge. Glyphs use the same clipped shoulders
// as the speed dial and the navigation arrow, at a 24 by 32 unit scale.
const glyph = {
  B: 'M0 0H19L24 5V13L21 16L24 19V27L19 32H0ZM9 7V13H15V7ZM9 19V25H15V19Z',
  R: 'M0 0H19L24 5V16L20 20L25 32H15L11 21H9V32H0ZM9 7V14H15V7Z',
  I: 'M0 0H10V32H0Z',
  G: 'M5 0H19L24 5V11H15V7H9V25H15V21H12V14H24V27L19 32H5L0 27V5Z',
  H: 'M0 0H9V12H15V0H24V32H15V20H9V32H0Z',
  T: 'M0 0H24V8H17V32H7V8H0Z',
  O: 'M5 0H19L24 5V27L19 32H5L0 27V5ZM9 7V25H15V7Z',
  N: 'M0 0H9L16 15V0H24V32H15L8 17V32H0Z',
  A: 'M5 0H20L25 32H16L15 26H10L9 32H0ZM12 7L10.5 19H15L13 7Z',
  C: 'M5 0H19L24 5V13H15V7H9V25H15V19H24V27L19 32H5L0 27V5Z',
  E: 'M0 0H23V7H9V12H21V19H9V25H23V32H0Z',
}
function letters(word, offset = 0) {
  return [...word]
    .map((l) => {
      const path = '<path transform="translate(' + offset + ' 0)" d="' + glyph[l] + '"/>'
      offset += l === 'I' ? 12 : 26
      return path
    })
    .join('')
}
export function badge() {
  const g =
    '<g>' +
    letters('BRIGHTON') +
    '</g><g transform="translate(0 34) scale(1.29 1.24)" class="racer">' +
    letters('RACER') +
    '<path d="M131 0H147V7H131ZM131 11H144V18H131ZM131 22H141V29H131Z"/></g>'
  return (
    '<svg viewBox="0 0 221 92" role="img" aria-label="Brighton Racer" fill-rule="evenodd" stroke-linejoin="round"><g transform="translate(20 6) skewX(-11)"><g stroke="#08141f" stroke-width="9" fill="#08141f" transform="translate(0 5)">' +
    g +
    '</g><g stroke="#08141f" stroke-width="8" fill="#08141f">' +
    g +
    '</g><g fill="#fffdf2" class="face">' +
    g +
    '</g></g></svg>'
  )
}
document.querySelector('#brand').innerHTML = badge()
