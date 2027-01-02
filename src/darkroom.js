import { photoAlbum } from './photoAlbum.js'
import { phases, names } from './daylight.js'
import { stillRig, railLength } from './stillRig.js'
import { stillLens } from './stillLens.js'
import { expose, printTray } from './stillFile.js'
import { lensSettings } from './lensSettings.js'
import { finderInput } from './finderInput.js'
import view from './darkroom.html?raw'
import './finder.css'

export function darkroom(host) {
  const { anchor, camera, seat, canvas, mobile, terrain } = host
  const floor = anchor.y - (seat === 'eye' ? 1.7 : 1)
  const clearance = { below: 0, above: 0 }
  function clip(from, to) {
    // Walls are indexed into local cells with a 14 m margin. A dolly can
    // reach 18 m, so check both ends of the segment at its longest setting.
    let t = railLength(host.localWalls(from), from, to, terrain, host.roof)
    if (from.distanceToSquared(to) > 13 * 13)
      t = Math.min(t, railLength(host.localWalls(to), from, to, terrain, host.roof))
    if (t < 1) to.lerp(from, 1 - t)
    const lid = host.ceiling(to)
    const ground = host.surface(to.x, to.z)
    if (lid != null && lid > floor + 0.41) to.y = Math.min(to.y, lid - 0.271)
    to.y = Math.max(to.y, ground + 0.207)
    clearance.below = to.y - ground
    clearance.above = lid != null && lid > to.y ? lid - to.y : Infinity
    return clearance
  }
  const lens = stillLens()
  const rig = stillRig(camera, lens, anchor, seat, clip, host.bodyRadius)
  const room = document.createElement('dialog')
  room.id = 'finder'
  room.setAttribute('aria-label', 'Photo mode')
  room.innerHTML = view
  const find = (s) => room.querySelector(s)
  const button = (name) => find('[data-shot="' + name + '"]')
  const tools = find('.cameraTools'),
    shutter = find('#shutter'),
    guide = find('#cameraGuide')
  const note = find('#finderMessage')
  const tray = printTray(room, retake)
  const album = photoAlbum(room, host, close, print)
  function print(file, caption, name) {
    room.classList.add('previewing')
    tools.inert = true
    tray.show(file, caption, name)
  }
  const settings = lensSettings(room, rig, lens, mobile, invalidate)
  const move = finderInput(find('#cameraGlass'), rig, lens, settings, invalidate, clean)
  let day = phases.indexOf(host.sky),
    pour = host.wet,
    change = false
  let ready = true,
    movingUntil = 0,
    previous = -Infinity
  let requested = false,
    saving = false,
    closed = false

  function invalidate(moving = false) {
    ready = true
    movingUntil = moving ? performance.now() + 141 : 0
  }
  function status() {
    const mode = button('rig')
    mode.hidden = !rig.circle
    mode.textContent = rig.orbit ? 'Orbit' : 'Look'
    settings.update()
    const light = names[day]
    button('time').querySelector('span').textContent = light
    button('time').dataset.hour = phases[day]
    button('time').setAttribute('aria-label', 'Time of day, ' + light)
    button('rain').setAttribute('aria-pressed', pour)
    const target = rig.orbit ? 'orbit' : 'look'
    guide.textContent = mobile
      ? 'Drag to ' + target + '   ·   Pinch to zoom'
      : 'Drag to ' +
        target +
        (rig.orbit ? '   ·   Shift + drag to pan' : '') +
        '   ·   Scroll to zoom   ·   Space to shoot'
  }
  function clean(hidden) {
    if (hidden === tools.hidden) return false
    tools.hidden = hidden
    room.classList.toggle('clean', hidden)
    if (hidden) room.focus({ preventScroll: true })
    return true
  }
  function retake() {
    tray.close()
    tools.inert = false
    room.classList.remove('previewing')
    shutter.focus({ preventScroll: true })
    invalidate()
  }
  function close(route) {
    if (closed) return
    closed = true
    tray.close()
    rig.restore()
    lens.dispose()
    room.close()
    room.remove()
    host.resume(route)
  }
  function adjustSky(kind) {
    if (kind === 'time') day = (day + 1) % phases.length
    else pour = !pour
    change = true
    status()
    invalidate()
  }
  function reset() {
    rig.reset()
    day = phases.indexOf(host.sky)
    pour = host.wet
    change = true
    status()
    invalidate()
  }
  function take() {
    if (saving || requested || tray.visible || closed) return
    requested = true
    shutter.disabled = true
    invalidate()
  }
  async function finish() {
    requested = false
    saving = true
    try {
      const file = await expose(canvas, host.rain)
      if (closed) return
      const street = document.getElementById('location').textContent
      const title = await album.stamp(file).catch(() => null)
      if (!closed) print(file, title || street || 'Brighton', phases[day])
    } catch {
      clean(false)
      note.textContent = 'Couldn’t develop this frame. Try a smaller rendering size.'
    } finally {
      shutter.disabled = false
      saving = false
    }
  }
  function draw(now) {
    if (closed || saving || tray.visible || album.visible) return
    if (!ready && (!lens.moving || now < movingUntil)) return
    if (!requested && now - previous < (mobile ? 32 : 21)) return
    previous = now
    ready = false
    try {
      rig.compose()
      if (change) {
        host.weatherAt(phases[day], pour)
        change = false
      }
      lens.moving = !requested && now < movingUntil
      host.draw(lens)
      album.point()
      if (requested) finish()
    } catch (error) {
      close()
      console.error('Could not compose photo', error)
    }
  }
  function key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'Escape' || e.code === 'KeyP') {
      e.preventDefault()
      if (!e.repeat) {
        if (tray.visible) retake()
        else if (album.visible) album.hide()
        else close()
      }
      return
    }
    if (saving || tray.visible) return
    if (e.code === 'KeyB' && !e.repeat) return album.visible ? album.hide() : album.show()
    if (album.visible) return
    if (move(e)) {
      e.preventDefault()
      return
    }
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) take()
      return
    }
    if (e.repeat) return
    if (e.code === 'KeyH') clean(!tools.hidden)
    if (e.code === 'KeyN') adjustSky('time')
    if (e.code === 'KeyT') adjustSky('rain')
    if (e.code === 'KeyR') reset()
  }
  shutter.onclick = take
  button('time').onclick = () => adjustSky('time')
  button('rain').onclick = () => adjustSky('rain')
  button('rig').onclick = () => {
    rig.switchRig()
    status()
    invalidate()
  }
  button('grid').onclick = () => {
    const grid = find('#finderGrid')
    grid.hidden = !grid.hidden
    button('grid').setAttribute('aria-pressed', !grid.hidden)
  }
  button('clear').onclick = () => clean(true)
  button('close').onclick = () => close()
  button('reset').onclick = reset
  room.oncancel = (e) => {
    e.preventDefault()
    if (tray.visible) retake()
    else if (album.visible) album.hide()
    else close()
  }
  status()
  document.body.append(room)
  room.showModal()
  shutter.focus({ preventScroll: true })
  return { draw, key, invalidate }
}
