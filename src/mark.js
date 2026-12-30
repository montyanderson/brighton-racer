// Hand-drawn lettering on a 64-unit cap height. No font fetch or fallback
// metrics, including on the first frame of the loading screen.
const letters = {
  B: [
    46,
    'M0 0H33Q45 0 45 12V22Q45 29 39 31Q46 33 46 41V51Q46 64 33 64H0ZM17 13V25H24Q28 25 28 21V17Q28 13 24 13ZM17 38V51H24Q29 51 29 47V42Q29 38 24 38Z',
  ],
  R: [
    48,
    'M0 0H33Q46 0 46 13V29Q46 37 39 40L48 64H29L22 43H18V64H0ZM18 14V30H24Q29 30 29 25V18Q29 14 24 14Z',
  ],
  I: [18, 'M0 0H18V64H0Z'],
  G: [
    47,
    'M14 0H33Q47 0 47 14V23H29V18Q29 14 25 14H22Q18 14 18 18V46Q18 50 22 50H25Q30 50 30 46V40H23V28H47V50Q47 64 33 64H14Q0 64 0 50V14Q0 0 14 0Z',
  ],
  H: [48, 'M0 0H18V24H30V0H48V64H30V39H18V64H0Z'],
  T: [44, 'M0 0H44V15H31V64H13V15H0Z'],
  O: [
    47,
    'M14 0H33Q47 0 47 14V50Q47 64 33 64H14Q0 64 0 50V14Q0 0 14 0ZM18 18V46Q18 50 22 50H25Q29 50 29 46V18Q29 14 25 14H22Q18 14 18 18Z',
  ],
  N: [49, 'M0 0H17L32 30V0H49V64H32L17 34V64H0Z'],
  A: [51, 'M11 0H40L51 64H33L32 55H19L18 64H0ZM25.5 13L21 42H30Z'],
  C: [
    46,
    'M14 0H32Q46 0 46 14V25H28V18Q28 14 24 14H22Q18 14 18 18V46Q18 50 22 50H24Q28 50 28 46V38H46V50Q46 64 32 64H14Q0 64 0 50V14Q0 0 14 0Z',
  ],
  E: [42, 'M0 0H42V14H18V25H38V38H18V50H42V64H0Z'],
}
function word(s) {
  let x = 0
  return [...s]
    .map((c) => {
      const [w, d] = letters[c]
      const path = `<path transform="translate(${x})" d="${d}"/>`
      x += w + 4
      return path
    })
    .join('')
}

let serial = 0
export function badge() {
  const id = 'racer-' + ++serial
  const top = `#${id}-top`,
    bottom = `#${id}-bottom`
  return `<svg viewBox="0 0 426 188" role="img" aria-label="Brighton Racer" fill-rule="evenodd" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <g id="${id}-top" transform="translate(39 12) skewX(-8)">${word('BRIGHTON')}</g>
      <g id="${id}-bottom" transform="translate(28 81) skewX(-10) scale(1.455 1.357)">${word('RACER')}</g>
      <g id="${id}-outline"><use href="${top}"/><use href="${bottom}"/></g>
    </defs>
    <g fill="#091117" stroke="#091117">
      <use href="#${id}-outline" x="-1" y="6" stroke="#fffbed" stroke-width="18"/>
      <use href="#${id}-outline" stroke="#fffbed" stroke-width="18"/>
      <use href="#${id}-outline" x="-1" y="6" stroke-width="13"/>
      <use href="#${id}-outline" stroke-width="13"/>
    </g>
    <path fill="#091117" d="M37 70H389L378 89H35Z"/>
    <use href="${top}" fill="#fffdf4"/>
    <use href="${bottom}" y="3" fill="#c7590e"/>
    <use href="${bottom}" fill="#ffc337"/>
  </svg>`
}
document.querySelector('#brand').innerHTML = badge()
