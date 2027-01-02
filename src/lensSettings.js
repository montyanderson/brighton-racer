const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const stops = [0, 11, 8, 5.6, 4, 2.8, 2, 1.4, 1]
const stocks = ['Natural', 'Amber', 'Silver', 'Marine']
const focusAt = (n) => (n === 0 ? 0 : 0.35 * Math.pow(105 / 0.35, (n - 1) / 99))

export function lensSettings(room, rig, lens, mobile, invalidate) {
  const range = room.querySelector('#photoValue'),
    out = room.querySelector('output')
  const strip = room.querySelector('#lensSettings')
  const settings = [
    ['Zoom', 12, 135, () => Math.round(lens.mm), (n) => (lens.mm = n), (n) => n + ' mm'],
    [
      'Dolly',
      14,
      180,
      () => Math.round(rig.radius * 10),
      (n) => (rig.radius = n / 10),
      (n) => (n / 10).toFixed(1) + ' m',
    ],
    ['Roll', -42, 42, () => Math.round(rig.roll * 2), (n) => (rig.roll = n / 2), (n) => n / 2 + '°'],
    [
      'Light',
      -24,
      24,
      () => Math.round(Math.log2(lens.exposure) * 10),
      (n) => (lens.exposure = Math.pow(2, n / 10)),
      (n) => (n > 0 ? '+' : '') + (n / 10).toFixed(1) + ' EV',
    ],
    [
      'Aperture',
      0,
      stops.length - 1,
      () => stops.indexOf(lens.aperture),
      (n) => (lens.aperture = stops[n]),
      (n) => (n ? 'ƒ / ' + stops[n] : 'Sharp'),
    ],
    [
      'Focus',
      0,
      100,
      () => (rig.focus ? Math.round(1 + (99 * Math.log(rig.focus / 0.35)) / Math.log(300)) : 0),
      (n) => {
        rig.focus = focusAt(n)
        if (n && !lens.aperture) lens.aperture = 1.4
      },
      (n) => (n ? focusAt(n).toFixed(focusAt(n) > 10 ? 0 : 1) + ' m' : rig.orbit ? 'Subject' : 'Auto'),
    ],
    ['Film', 0, stocks.length - 1, () => lens.stock, (n) => (lens.stock = n), (n) => stocks[n]],
  ]
  const fields = new Map()
  let active
  function show(name) {
    if (!fields.has(name)) return
    const btn = fields.get(name)
    active?.button.setAttribute('aria-pressed', 'false')
    active = btn
    btn.button.setAttribute('aria-pressed', 'true')
    range.min = String(btn.min)
    range.max = String(btn.max)
    range.setAttribute('aria-label', name)
    read()
  }
  function read() {
    const { get, format } = active
    const value = get()
    range.value = String(value)
    const text = format(value)
    range.setAttribute('aria-valuetext', text)
    out.textContent = text
    range.style.setProperty('--position', ((value - active.min) / (active.max - active.min)) * 100 + '%')
  }
  for (const [label, min, max, get, set, format] of settings) {
    if (mobile && ['Film', 'Aperture', 'Focus'].includes(label)) continue
    if (label === 'Dolly' && !rig.circle) continue
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.onclick = () => show(label)
    strip.append(button)
    fields.set(label, { button, min, max, get, set, format })
  }
  function update() {
    const dolly = fields.get('Dolly')
    if (dolly) {
      dolly.button.hidden = !rig.orbit
      if (!rig.orbit && active === dolly) show('Zoom')
    }
    read()
  }
  function adjust(n, moving = false) {
    active.set(clamp(n, active.min, active.max))
    read()
    invalidate(moving)
  }
  range.oninput = () => adjust(Number(range.value), true)
  range.onchange = () => invalidate()
  for (const [name, sign] of [
    ['more', 1],
    ['less', -1],
  ]) {
    room.querySelector('[data-shot=' + name + ']').onclick = () => adjust(active.get() + sign)
  }
  show('Zoom')
  update()
  return {
    update,
    zoom(factor) {
      show('Zoom')
      lens.mm = clamp(factor, 12, 135)
      read()
      invalidate(true)
    },
  }
}
