import { testPanel } from './testPanel.js'
import { badge } from './mark.js'
import { Group } from 'three'
import { catalogue, trafficCar } from './car.js'
import { restoreLook } from './finish.js'
import { palette, alloys, tints, finishes, stripes, encode, decode, hex, saveLook } from './finish.js'
import { studio } from './studio.js'
import './garage.css'
import { motorShow, vehicleClasses } from './motorShow.js'

const svg = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'
const cross = svg('M6 6l12 12M6 18L18 6')
const shuffle = svg('M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4-3m6-8 3-1h3m-3-3 3 3-3 3')
const reset = svg('M3 4v6h6M3 10a9 9 0 1 1 2 8')
const check = svg('M4 12l5 5L20 6')
const spin = svg('M5 8C0 10 1 14 9 15.5m6 .1c10-1.5 9-6.7 1-8L12 7m2-3-3 3 3 3M6 12l4 4-4 3')
const swatch = (n, label, display, klass = '') =>
  '<button type="button" class="' +
  klass +
  '" data-value="' +
  n +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  display +
  '</button>'
const choose = (arr) => arr[Math.floor(Math.random() * arr.length)]
const icons = {
  stripe: (colour) => '<i class="bands" style="--tone:' + (colour ? hex(colour) : 'transparent') + '"></i>',
  rim: (colour) => '<i class="rim" style="--tone:' + hex(colour || 0x99a4ac) + '"></i>',
  tint: (colour) => '<i class="pane" style="--tone:' + hex(colour || 0x243847) + '"></i>',
}
export function garage(renderer, state, getCar, announce, menu, drawPreview) {
  const dialog = document.createElement('dialog')
  dialog.id = 'garage'
  dialog.setAttribute('aria-labelledby', 'garage-title')
  dialog.innerHTML = `
    <div id="showcar">
      <div class="modelname"><small><span class="garageMark">${badge()}</span><span id="family"></span></small><h2></h2></div>
      <div class="views">
        <div role="group" aria-label="Camera view">
          <button data-view=".91">Front</button>
          <button data-view="1.5708">Side</button>
          <button data-view="2.32">Rear</button>
          <button type="button" id="mechanism" hidden></button>
        </div>
        <span>${spin} Drag to rotate</span>
      </div>
    </div>
    <div class="workbench">
      <div class="shophead">
        <h1 id="garage-title">Garage</h1>
        <button id="compare" type="button" aria-pressed="false" title="Compare with the saved look">Saved look</button>
        <button id="dismiss" aria-label="Cancel changes" title="Cancel changes (Esc)">${cross}</button>
      </div>
      <div id="options">
        <div class="setting fleet">
          <div class="rowtitle"><h3>Vehicle</h3><button type="button" id="browseModels" aria-expanded="false" aria-controls="motorShow">${svg('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')} Browse <span id="modelNumber"></span></button></div>
          <div class="chooser">
            <button id="previousCar" aria-label="Previous vehicle">${svg('m14 6-6 6 6 6')}</button>
            <select id="modelList" aria-label="Select vehicle"></select>
            <button id="nextCar" aria-label="Next vehicle">${svg('m10 6 6 6-6 6')}</button>
          </div>
          <div id="ratings"></div>
        </div>
        <div class="setting">
          <div class="rowtitle"><h3>Body paint</h3>
            <label class="colourpick" title="Choose a custom paint colour"><i></i><input type="color" aria-label="Custom paint" /><span></span>${svg('m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4')}</label>
          </div>
          <div class="samples" data-field="paint" role="group" aria-label="Body paint">
            ${palette.map(([name, c]) => swatch(c, name, '<i style="--tone:' + hex(c) + '">' + check + '</i>')).join('')}
          </div>
        </div>
        <div class="setting"><h3>Finish</h3>
          <div class="segments" data-field="finish" role="group" aria-label="Finish">
            ${finishes.map((f, i) => swatch(i, f, f)).join('')}
          </div>
        </div>
        ${[
          ['stripe', 'Racing stripes', stripes],
          ['rim', 'Alloys', alloys],
          ['tint', 'Window tint', tints],
        ]
          .map(
            ([key, name, items]) => `
          <div class="setting"><h3>${name}</h3>
            <div class="details" role="group" aria-label="${name}" data-field="${key}">
              ${items.map(([label, c], i) => swatch(i, label, icons[key](c) + '<span>' + label + '</span>')).join('')}
            </div>
          </div>`,
          )
          .join('')}
      </div>
      <div class="garage-actions">
        <button id="factory" title="Restore factory look">${reset} Reset</button>
        <button id="shuffle" title="Try a random look">${shuffle} Shuffle</button>
        <button id="applyLook">${check} Save look</button>
      </div>
    </div>`
  document.body.append(dialog)
  const find = (q) => dialog.querySelector(q)
  const picker = find('input')
  const compare = find('#compare')
  const views = [...dialog.querySelectorAll('[data-view]')]
  function activeView(view) {
    for (const b of views) b.setAttribute('aria-pressed', String(b === view))
  }
  find('#showcar').addEventListener('pointerdown', (e) => {
    if (!e.target.closest('button')) activeView(null)
  })
  let car, draft, wasPaused, preview
  const list = find('#modelList')
  const drafts = new Map()
  for (const { type, spec } of catalogue) list.add(new Option(spec.name, type))
  const tests = testPanel(dialog, catalogue)
  const collection = motorShow(dialog, catalogue, chooseCar, () => list.selectedIndex)
  const mechanism = find('#mechanism')
  mechanism.onclick = () => {
    const enabled = mechanism.getAttribute('aria-pressed') !== 'true'
    mechanism.setAttribute('aria-pressed', String(enabled))
    preview.deploy(enabled)
    if (enabled) views[car.spec.aero ? 2 : 0].click()
  }
  function modelName() {
    const { spec } = car
    activeView(views[0])
    mechanism.hidden = !(spec.aero || spec.popups)
    mechanism.textContent = spec.aero ? 'Air brake' : 'Pop-ups'
    mechanism.setAttribute('aria-pressed', String(!!spec.popups))
    find('.modelname h2').textContent = spec.name
    find('#family').textContent = vehicleClasses(car.root.userData.type)[0] || ''
    list.value = car.root.userData.type
    find('#modelNumber').textContent =
      String(list.selectedIndex + 1).padStart(2, '0') + ' / ' + catalogue.length
    tests.render(list.value)
    find('#applyLook').innerHTML = check + (car === getCar() ? 'Save look' : 'Drive')
  }
  function chooseCar(index) {
    if (!state.garage) return
    const next = catalogue[(index + catalogue.length) % catalogue.length]
    if (next.type === car.root.userData.type) return
    drafts.set(car.root.userData.type, encode(draft))
    preview.unload()
    if (car !== getCar()) car.dispose()
    else car.look.apply(car.styleCode)
    // A detached preview prevents duplicate bodies from leaking into
    // traffic or online snapshots. Keep just one extra vehicle in memory.
    car =
      next.type === getCar().root.userData.type
        ? getCar()
        : restoreLook(trafficCar(new Group(), next.id, false, true))
    draft = decode(drafts.get(next.type) ?? car.styleCode)
    preview.load(car)
    modelName()
    update()
  }
  list.onchange = () => chooseCar(list.selectedIndex)
  find('#previousCar').onclick = () => chooseCar(list.selectedIndex - 1)
  find('#nextCar').onclick = () => chooseCar(list.selectedIndex + 1)
  // Comparison is a preview only. Save always applies the current draft.
  function original(show) {
    compare.setAttribute('aria-pressed', String(show))
    compare.textContent = show ? 'Show changes' : 'Saved look'
    car.look.apply(show ? car.styleCode : encode(draft))
    preview.invalidate()
  }
  compare.onclick = () => original(compare.getAttribute('aria-pressed') !== 'true')
  function update() {
    compare.disabled = encode(draft) === car.styleCode
    original(false)
    const paint = draft.paint === -1 ? car.stock : draft.paint
    for (const group of dialog.querySelectorAll('[data-field]')) {
      const key = group.dataset.field
      for (const button of group.children) {
        const value = Number(button.dataset.value)
        button.setAttribute('aria-pressed', String(value === (key === 'paint' ? paint : draft[key])))
      }
    }
    if (picker.value !== hex(paint)) picker.value = hex(paint)
    const label = palette.find(([, value]) => value === paint)?.[0] || hex(paint).toUpperCase()
    find('.colourpick span').textContent = label
    find('.colourpick i').style.backgroundColor = hex(paint)
  }
  function open() {
    if (state.garage || state.shop || state.ride || state.job) return
    wasPaused = state.paused
    state.garage = state.paused = true
    state.epoch++
    for (const name in state.keys) state.keys[name] = false
    car = getCar()
    draft = decode(car.styleCode)
    document.body.classList.add('customising')
    drafts.clear()
    tests.reset(car.root.userData.type)
    modelName()
    dialog.showModal()
    find('#dismiss').focus({ preventScroll: true })
    find('#options').scrollTop = 0
    preview ??= studio(renderer, find('#showcar'), drawPreview)
    preview.load(car)
    update()
    preview.draw(performance.now())
  }
  function close(save) {
    if (!state.garage) return
    if (collection.shown()) collection.hide()
    if (compare.getAttribute('aria-pressed') === 'true') original(false)
    preview.unload()
    if (save) {
      const stored = saveLook(car, encode(draft))
      const changed = car !== getCar()
      state.replaceVehicle(car)
      announce(
        car.spec.name,
        changed ? 'Ready to drive' : stored ? 'New look saved' : 'Look applied for this session',
      )
    } else if (car !== getCar()) car.dispose()
    else car.look.apply(car.styleCode)
    if (dialog.contains(document.activeElement)) document.activeElement.blur()
    dialog.close()
    document.body.classList.remove('customising')
    state.garage = false
    state.paused = wasPaused && !save
    if (wasPaused && save) menu(state)
    state.epoch++
    car = null
  }
  for (const button of dialog.querySelectorAll('[data-value]')) {
    button.onclick = () => {
      const field = button.parentElement.dataset.field
      draft[field] = Number(button.dataset.value)
      update()
    }
  }
  picker.oninput = picker.onchange = () => {
    draft.paint = parseInt(picker.value.slice(1), 16)
    update()
  }
  for (const b of views)
    b.onclick = () => {
      activeView(b)
      preview.pose(Number(b.dataset.view))
    }
  find('#factory').onclick = () => {
    draft = decode(0)
    update()
  }
  find('#shuffle').onclick = () => {
    draft = {
      paint: choose(palette.filter(([, p]) => p !== draft.paint))[1],
      finish: choose([0, 1, 2]),
      rim: choose([1, 2, 3, 4]),
      stripe: choose([0, 1, 2, 3]),
      tint: choose([0, 1, 2, 3]),
    }
    update()
  }
  find('#applyLook').onclick = () => close(true)
  find('#dismiss').onclick = () => close(false)
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (collection.shown()) return collection.hide()
    close(false)
  }
  return {
    open,
    draw: (now) => preview.draw(now),
    invalidate: () => preview?.invalidate(),
    key: (e) => {
      if (collection.shown()) return collection.key(e)
      if (e.code === 'Escape' || e.code === 'KeyG') {
        e.preventDefault()
        if (!e.repeat) close(false)
      } else if (
        ['ArrowLeft', 'ArrowRight'].includes(e.code) &&
        e.target !== picker &&
        e.target.tagName !== 'SELECT'
      ) {
        e.preventDefault()
        activeView(null)
        preview.orbit(e.code === 'ArrowLeft' ? -0.31 : 0.31)
      }
    },
  }
}
