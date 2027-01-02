import { albumMark } from './albumInk.js'
import { photoSpots, photoSpot, composeSubject } from './photoTrail.js'
import { readPrint, pinPrint, contactSheet } from './filmRoll.js'

const status = { up: 'Aim higher', down: 'Aim lower', left: 'Look left', right: 'Look right' }
const metres = (n) => (n < 1000 ? Math.round(n) + ' m' : (n / 1000).toFixed(1) + ' km')
export function photoAlbum(room, host, exit, print) {
  const tools = room.querySelector('.cameraTools')
  const message = room.querySelector('#finderMessage')
  const trigger = room.querySelector('#shotBook')
  const album = room.querySelector('#photoAlbum')
  const list = album.querySelector('.proofs')
  const back = album.querySelector('#leaveAlbum')
  const all = album.querySelector('#printRoll')
  const route = album.querySelector('#photoRoute')
  const title = album.querySelector('.filmBase b')
  const brief = album.querySelector('#brief')
  const { anchor, camera } = host
  const seats = photoSpots(host.stops)
  const spot = photoSpot(seats, anchor)
  const distance = (s) => Math.hypot(s.x - anchor.x, s.z - anchor.z)
  const missing = () => seats.filter((s) => !readPrint(s.id))
  let selected,
    canStamp = false,
    tagged = !!(spot && readPrint(spot.id))
  trigger.hidden = false
  function counter() {
    const n = seats.length - missing().length
    trigger.textContent = 'Photo trail    ' + n + ' / ' + seats.length
    all.hidden = n !== seats.length
    return n
  }
  function point() {
    if (!spot) return
    const framing = composeSubject(camera, spot)
    canStamp = framing === 'ready'
    const hint = canStamp ? (tagged ? 'Reshoot' : 'In frame') : status[framing]
    const info = spot.label + '   ·   ' + hint
    if (message.textContent !== info) {
      message.dataset.aim = framing
      message.textContent = info
    }
  }
  function select(shot) {
    selected = shot
    for (const card of list.children) card.setAttribute('aria-pressed', card.dataset.place === selected.id)
    title.textContent = selected.label + '   ·   ' + metres(distance(selected))
    brief.textContent = selected.brief
    route.hidden = !host.canRoute
    route.textContent = selected === spot ? 'Frame shot' : 'Set route'
  }
  function show() {
    const nearest = missing().sort((a, b) => distance(a) - distance(b))[0]
    counter()
    list.replaceChildren()
    for (const shot of seats) {
      const card = document.createElement('button')
      card.dataset.place = shot.id
      card.type = 'button'
      const image = readPrint(shot.id)
      if (image) {
        const shotImage = new Image()
        shotImage.src = image
        shotImage.alt = ''
        card.append(shotImage)
      } else card.append(albumMark(shot.id))
      const label = document.createElement('span')
      label.textContent = shot.label
      const num = document.createElement('b')
      num.textContent = shot.number
      const stamp = document.createElement('small')
      stamp.textContent = image ? 'Taken' : metres(distance(shot))
      card.append(num, stamp, label)
      card.onclick = () => select(shot)
      list.append(card)
    }
    select(spot || selected || nearest || seats[0])
    room.classList.add('reading')
    album.hidden = false
    tools.inert = true
    const aim = list.querySelector('[aria-pressed=true]')
    aim.scrollIntoView({ block: 'nearest' })
    aim.focus({ preventScroll: true })
  }
  function hide() {
    album.hidden = true
    room.classList.remove('reading')
    tools.inert = false
    trigger.focus({ preventScroll: true })
  }
  async function stamp(file) {
    if (!canStamp) return null
    const stored = await pinPrint(spot.id, file.blob)
    const n = counter()
    tagged = true
    point()
    if (!stored) return spot.label + ' · This visit only'
    return spot.label + (n === seats.length ? ' · Roll complete' : ' · ' + n + ' / ' + seats.length)
  }
  trigger.onclick = show
  back.onclick = hide
  route.onclick = () => {
    if (!selected || !host.canRoute) return
    if (selected === spot) return hide()
    const { x, z, label, id } = selected
    exit({ x, z, label, photo: id })
  }
  all.onclick = async () => {
    all.disabled = true
    try {
      const file = await contactSheet(seats, host.mobile)
      if (album.hidden || !album.isConnected) return
      hide()
      print(file, 'Brighton in 12 shots', 'album')
    } catch {
      brief.textContent = 'Couldn’t open every print. Reopen the album and try again.'
    } finally {
      all.disabled = false
    }
  }
  counter()
  return {
    show,
    hide,
    point,
    stamp,
    get visible() {
      return !album.hidden
    },
  }
}
