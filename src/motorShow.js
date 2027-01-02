import './motorShow.css'
import readings from './roadTests.json' with { type: 'json' }
const classes = [
  [
    'Sports',
    'morrow ray solent fenn sable caldera adur duke meridian arrow hound marlin dixon flux tempest pulse riviera suzume kite gt manta sport roadster meteor horizon tuner osprey nightjar auk',
  ],
  [
    'Race',
    'krait lark morrow ray fulmar coombe howler whippet razorbill tempestgt forest albion juggernaut fuse track comet single rally sakura sprint vector hammer wasp skiff rocket',
  ],
  ['Bikes', 'dart piccolo kest rocker shingle'],
  [
    'Classics',
    'solent fenn sable lark monarch duke southdown selsey howler marlin dixon ambassador wellington cavalier brook anvil skylark cherry belmont mullet kite retro forge pearl heron fin coach halcyon crown muscle trident sovereign kingfisher pilot pebble',
  ],
  [
    'Street',
    'caldera fenn selsey porter skipper giro crane martlet hound flux swift brunswick cinder cherry hatch sedan bubble electric estate woodie suv hollingbury windsor',
  ],
  [
    'Off-road',
    'lark longshore skipper stanmer coombe whippet shepherd lookout roam ridge sandcat forest rover buggy trail truck badger breaker shingle wasp',
  ],
  [
    'Service',
    'pelican longshore southdown dodger porter pantech lookout rank spice parcel broom hopper unit response pursuit medic regent camper van split gelato rescue hauler taxi bus float tender minibus voyager',
  ],
]
const storage = 'brighton.garage.saved.v1'
export function vehicleClasses(type) {
  return classes.filter(([, types]) => types.split(' ').includes(type)).map(([name]) => name)
}
const star =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.1 1-5.2 5 .9 7.1L12 18.3l-6.1 3.4 1.2-7.1-5.2-5L9 8.5Z"/></svg>'
// The sheet is in catalogue order. Only the open drawer requests the image.
export function motorShow(garage, catalogue, choose, current) {
  const trigger = garage.querySelector('#browseModels')
  const panel = document.createElement('div')
  panel.setAttribute('role', 'region')
  panel.id = 'motorShow'
  panel.setAttribute('aria-label', 'Vehicle collection')
  panel.hidden = true
  garage.appendChild(panel)
  const categories = ['All', 'Saved', 'New', ...classes.map(([name]) => name)]
  const saved = new Set()
  try {
    const last = JSON.parse(localStorage.getItem(storage))
    if (Array.isArray(last)) for (const { type } of catalogue) if (last.includes(type)) saved.add(type)
  } catch {}
  const sheets = Math.ceil(catalogue.length / 8)
  panel.style.setProperty('--sheet-height', sheets * 100 + '%')
  panel.innerHTML = `<div class="showHeader">
  <button type="button" id="bench" aria-label="Back to garage"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H3m8-8-8 8 8 8"/></svg>Garage</button>
  <h2>Collection <small aria-live="polite"></small></h2>
  <label>
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg>
  <input type="search" aria-label="Find a vehicle" placeholder="Find a vehicle" autocomplete="off" spellcheck="false"/>
  </label>
  <select id="showOrder" aria-label="Sort vehicles">
    <option value="">Garage order</option>
    <option value="top">Top speed</option>
    <option value="zero60">0–60 mph</option>
    <option value="stop60">60–0 mph</option>
    <option value="zero100">0–100 mph</option>
    <option value="stop100">100–0 mph</option>
    <option value="radius">Tightest turn</option>
    <option value="mass">Heaviest</option>
  </select>
 </div>
 <div id="showClasses" role="group" aria-label="Vehicle category">
   ${categories.map((name, i) => `<button type="button" data-cat="${i}">${i === 1 ? star : ''}${name}</button>`).join('')}
 </div>
 <div id="showCards">
   ${catalogue
     .map(
       ({ spec, type }, index) => `<article>
     <button type="button" data-model="${type}" aria-label="Preview ${spec.name}, ${readings[type].top} mph">
       <i style="background-position:${((index % 8) * 100) / 7}% ${(Math.floor(index / 8) * 100) / Math.max(1, sheets - 1)}%"></i>
       <b>${spec.name}</b><span class="showStat">${readings[type].top} mph</span>
     </button>
     <button type="button" data-save="${type}" aria-label="Save ${spec.name} to favourites">${star}</button>
   </article>`,
     )
     .join('')}
   <p hidden></p>
 </div>`
  const tags = catalogue.map(({ spec, type }) =>
    (spec.name + ' ' + type + ' ' + vehicleClasses(type).join(' ')).toLowerCase(),
  )
  const cards = panel.querySelector('#showCards')
  const message = cards.querySelector('p')
  const tabs = [...panel.querySelectorAll('[data-cat]')]
  const entries = [...cards.querySelectorAll('article')]
  const search = panel.querySelector('input')
  const sort = panel.querySelector('#showOrder')
  const number = (n) => readings[catalogue[n].type]
  const units = {
    top: ' mph',
    zero60: ' s',
    stop60: ' m',
    zero100: ' s',
    stop100: ' m',
    radius: ' m',
    mass: ' ×',
  }
  function order() {
    const metric = sort.value
    const sign = metric === 'top' || metric === 'mass' ? -1 : 1
    const indices = entries.map((_, i) => i)
    if (metric)
      indices.sort((a, b) => sign * ((number(a)[metric] ?? Infinity) - (number(b)[metric] ?? Infinity)))
    for (const i of indices) {
      const key = metric || 'top',
        v = number(i)[key]
      const text =
        v == null
          ? key.endsWith('100')
            ? 'Below 100 mph'
            : 'Below 60 mph'
          : v.toFixed(key === 'top' ? 0 : key.startsWith('stop') ? 1 : 2) + units[key]
      entries[i].querySelector('.showStat').textContent = text
      entries[i].firstElementChild.setAttribute(
        'aria-label',
        'Preview ' + catalogue[i].spec.name + ', ' + text,
      )
    }
    // Match tab order and arrow navigation to the order on screen.
    const block = document.createDocumentFragment()
    for (const i of indices) block.appendChild(entries[i])
    cards.insertBefore(block, message)
    cards.scrollTop = 0
  }
  sort.onchange = order
  const back = panel.querySelector('#bench')
  const covered = [garage.querySelector('#showcar'), garage.querySelector('.workbench')]
  let filter = 0
  const selected = () => entries[current()]?.firstElementChild
  function refresh(reset) {
    const query = search.value.trim().toLowerCase()
    const inClass = filter >= 3 ? classes[filter - 3][1].split(' ') : null
    let total = 0
    tabs.forEach((button, i) => button.setAttribute('aria-pressed', i === filter))
    entries.forEach((entry, i) => {
      const { type, id } = catalogue[i]
      const available =
        filter === 0 ||
        (filter === 1 && saved.has(type)) ||
        (filter === 2 && id >= 117) ||
        inClass?.includes(type)
      entry.hidden = !available || !tags[i].includes(query)
      if (!entry.hidden) total++
      entry.firstElementChild.setAttribute('aria-current', i === current())
      entry.lastElementChild.setAttribute('aria-pressed', saved.has(type))
    })
    if (reset) cards.scrollTop = 0
    message.hidden = total !== 0
    message.textContent =
      filter === 1 && !saved.size
        ? 'Tap the star on a vehicle to save it here.'
        : 'No vehicles match. Try a different name or category.'
    panel.querySelector('small').textContent = total + ' / ' + catalogue.length
  }
  function hide() {
    panel.hidden = true
    trigger.setAttribute('aria-expanded', 'false')
    for (const node of covered) node.inert = false
    trigger.focus({ preventScroll: true })
  }
  trigger.onclick = () => {
    if (filter === 1 && !saved.size) filter = 0
    for (const node of covered) node.inert = true
    panel.hidden = false
    trigger.setAttribute('aria-expanded', 'true')
    search.value = ''
    refresh(true)
    tabs[filter].focus({ preventScroll: true })
    tabs[filter].scrollIntoView({ block: 'nearest', inline: 'nearest' })
    if (!selected()?.parentElement.hidden) selected()?.scrollIntoView({ block: 'center' })
  }
  tabs.forEach(
    (button, i) =>
      (button.onclick = () => {
        filter = i
        refresh(true)
        button.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }),
  )
  search.oninput = () => refresh(true)
  back.onclick = hide
  cards.onclick = (event) => {
    const b = event.target.closest('button')
    if (!b) return
    const type = b.dataset.save
    if (type) {
      if (saved.has(type)) saved.delete(type)
      else saved.add(type)
      try {
        localStorage.setItem(storage, JSON.stringify([...saved]))
      } catch {}
      refresh(false)
      if (b.parentElement.hidden) tabs[filter].focus({ preventScroll: true })
    } else {
      choose(catalogue.findIndex((v) => v.type === b.dataset.model))
      hide()
    }
  }
  return {
    hide,
    shown: () => !panel.hidden,
    key(e) {
      if (e.code === 'Escape' || (e.code === 'KeyG' && e.target !== search)) {
        e.preventDefault()
        if (!e.repeat) hide()
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Slash' && e.target !== search) {
        e.preventDefault()
        search.select()
        return
      }
      const tab = tabs.indexOf(e.target)
      const enter = e.target === search && (e.code === 'Enter' || e.code === 'ArrowDown')
      const item = e.target.closest('article')
      if (!enter && !['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.code))
        return
      if (!enter && tab < 0 && !item) return
      e.preventDefault()
      const step = e.code === 'ArrowLeft' ? -1 : 1
      const edge = (idx, count) =>
        e.code === 'Home' ? 0 : e.code === 'End' ? count - 1 : Math.min(count - 1, Math.max(0, idx))
      const visible = [...cards.querySelectorAll('article:not([hidden])')]
      const focus = (el) => {
        el?.focus({ preventScroll: true })
        el?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      }
      if (enter) return focus(visible[0]?.firstElementChild)
      if (tab >= 0) {
        if (e.code === 'ArrowUp') return focus(search)
        if (e.code === 'ArrowDown')
          return focus(
            (visible.find((card) => card.firstElementChild === selected()) || visible[0])?.firstElementChild,
          )
        const next = tabs[edge(tab + step, tabs.length)]
        next.click()
        return focus(next)
      }
      const row = e.code === 'ArrowUp' || e.code === 'ArrowDown'
      // CSS auto-fill changes the number of columns on rotation and at each breakpoint.
      const columns = row ? getComputedStyle(cards).gridTemplateColumns.split(' ').length : 1
      const index = visible.indexOf(item)
      if (e.code === 'ArrowUp' && index < columns) return focus(tabs[filter])
      const offset = row ? (e.code === 'ArrowUp' ? -columns : columns) : step
      const next = visible[edge(index + offset, visible.length)]
      focus(e.target.dataset.save ? next?.lastElementChild : next?.firstElementChild)
    },
  }
}
