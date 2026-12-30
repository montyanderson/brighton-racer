// A gull over two waves on the Channel. The same mark scales from the
// small driving overlay to the loading screen using the bundled type.
export function badge() {
  return `<svg viewBox="0 0 244 44" role="img" aria-label="Brighton Racer">
    <g fill="#fffef7">
      <path d="M1 7Q14 7 22 15Q31 4 52 3Q33 9 23 23Q14 12 1 7Z"/>
      <path fill="#85f6d6" d="M1 29Q10 20 22 25T45 22Q36 35 22 30T1 29Z"/>
      <path fill="#85f6d6" d="M3 37Q10 30 21 34T38 33Q31 42 20 38T3 37Z"/>
      <text x="57" y="33" textLength="108" lengthAdjust="spacingAndGlyphs">BRIGHTON</text>
      <text x="171" y="33" textLength="70" lengthAdjust="spacingAndGlyphs" fill="#85f6d6">RACER</text>
    </g>
  </svg>`
}
document.querySelector('#brand').innerHTML = badge()
