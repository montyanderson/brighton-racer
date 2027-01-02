import { hasHood } from '../worker/vehicles.mjs'
import readings from './roadTests.json' with { type: 'json' }
import './testPanel.css'

// Use a common target whenever the two cars have different speed ranges.
// Distance and time rank in the opposite direction to speed.
const sprint = (n) => ['zero' + n, '0–' + n + ' mph', 's', 2, -1, n === 100 ? 14 : n === 60 ? 8 : 3]
const brake = (n) => ['stop' + n, n + '–0 mph', 'm', 1, -1, n === 100 ? 78 : n === 60 ? 37 : 6]
const top = ['top', 'Top speed', 'mph', 0, 1, 164]
const tests = (n) => [
  top,
  ['boost', 'With boost', 'mph', 0, 1, 217],
  sprint(n),
  brake(n),
  ['radius', 'Turn radius', 'm', 2, -1, 10],
  ['mass', 'Relative mass', '×', 2, 0, 4],
]
const fmt = (number, unit, digits) => '<b>' + number.toFixed(digits) + '</b> <small>' + unit + '</small>'
const rating = (value, sign, limit) =>
  Math.round(Math.min(1, Math.max(0.04, sign === -1 ? 1 - value / limit : value / limit)) * 100)
export function testPanel(dialog, catalogue) {
  const find = (s) => dialog.querySelector(s)
  const options = find('#options'),
    fleet = find('.fleet'),
    summary = find('#ratings')
  const toggle = document.createElement('button')
  toggle.id = 'roadTest'
  toggle.type = 'button'
  toggle.setAttribute('aria-controls', 'testResults')
  toggle.setAttribute('aria-expanded', 'false')
  toggle.textContent = 'Road test'
  find('#browseModels').before(toggle)
  const card = document.createElement('section')
  card.id = 'testResults'
  card.hidden = true
  card.setAttribute('aria-label', 'Road test comparison')
  card.innerHTML = `
  <label><span>Compare with</span><select id="rival"></select></label>
  <div id="sprintTarget" role="group" aria-label="Acceleration and braking test speed"><span>Sprint &amp; stop</span>
  <button type="button" value="60">60 mph</button><button type="button" value="100">100 mph</button></div>
  <table><thead><tr><th scope="col">Dry road</th><th scope="col" class="testCar"></th><th scope="col" class="rivalCar"></th><th scope="col">Change</th></tr></thead>
  <tbody aria-live="polite"></tbody></table>
  <p>Full throttle on level tarmac. Only the boost run uses boost. Turn radius is measured at 20 mph. Mass is relative to the Kestrel S6.</p>
  <p class="testNote"></p>`
  fleet.after(card)
  const rival = find('#rival')
  for (const { type, spec } of catalogue) rival.add(new Option(spec.name, type))
  let model,
    preferred = 60
  const switcher = find('#sprintTarget')
  for (const button of switcher.querySelectorAll('button'))
    button.onclick = () => {
      preferred = +button.value
      render()
    }
  function render(type = model) {
    model = type
    const a = readings[type]
    if (!a) return
    const b = readings[rival.value] ?? a
    const full = !card.hidden && a.zero100 != null && b.zero100 != null
    const speed = full ? preferred : a.zero60 != null && (card.hidden || b.zero60 != null) ? 60 : 20
    switcher.hidden = !full
    for (const button of switcher.querySelectorAll('button'))
      button.setAttribute('aria-pressed', String(speed === +button.value))
    summary.innerHTML = [top, sprint(speed), brake(speed)]
      .map(
        ([key, title, unit, digits, sign, limit]) =>
          '<div><span>' +
          title +
          '</span>' +
          fmt(a[key], unit, digits) +
          '<i style="--rating:' +
          rating(a[key], sign, limit) +
          '%"></i></div>',
      )
      .join('')
    if (card.hidden) return
    find('.testCar').textContent = catalogue.find((c) => c.type === type).spec.name
    find('.rivalCar').textContent = rival.selectedOptions[0].text
    find('#testResults tbody').innerHTML = tests(speed)
      .map(([key, title, unit, digits, sign]) => {
        const change = +(a[key] - b[key]).toFixed(digits)
        const win = change * sign
        const delta = change === 0 ? '—' : (change > 0 ? '+' : '−') + Math.abs(change).toFixed(digits)
        return (
          '<tr><th scope="row">' +
          title +
          '</th><td>' +
          fmt(a[key], unit, digits) +
          '</td><td>' +
          fmt(b[key], unit, digits) +
          '</td><td class="' +
          (win > 0 ? 'gain' : win < 0 ? 'loss' : '') +
          '">' +
          delta +
          '</td></tr>'
        )
      })
      .join('')
    const notes = []
    const spec = catalogue.find((c) => c.type === type).spec
    if (speed === 20)
      notes.push('Both tests use 20 mph because one vehicle cannot reach 60 mph without boost.')
    if (spec.aero) notes.push('Active rear wing · Raises above 64 mph or when braking from 40 mph.')
    if (spec.popups) notes.push('Pop-up lights · Use main beam or drive in rain or after dark.')
    if (spec.forks)
      notes.push(
        (spec.boom ? 'Telescopic boom' : 'Electric lift') +
          ' · ' +
          spec.forks.toFixed(1) +
          ' m reach · Rear steering',
      )
    if (hasHood(spec.slot)) notes.push('Convertible · Use the roof button or O below 18 mph.')
    if (spec.bumper) notes.push('Rubber bumper · Strong rebound with reduced impact damage.')
    const sea = a.water ? a : b.water ? b : null
    if (sea)
      notes.push(
        'Sea Skipper afloat · ' +
          sea.water +
          ' mph, ' +
          sea.waterBoost +
          ' mph with boost. Drive off the beach to retract the wheels.',
      )
    find('.testNote').textContent = notes.join(' ')
  }
  function show(open) {
    card.hidden = !open
    options.classList.toggle('performance', open)
    toggle.setAttribute('aria-expanded', String(open))
    toggle.textContent = open ? 'Customise' : 'Road test'
    options.scrollTop = 0
  }
  toggle.onclick = () => {
    show(card.hidden)
    render()
  }
  rival.onchange = () => render()
  return {
    render,
    reset(type) {
      show(false)
      rival.value = type
    },
  }
}
