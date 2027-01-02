import * as T from 'three'
import { canvas, box, mesh, group } from './art.js'
import { driveProfile } from './drives.js'
import { combinePanels } from './bodyGeometry.js'

const classic = new Set([
  'duke',
  'monarch',
  'howler',
  'southdown',
  'porter',
  'skipper',
  'marlin',
  'dixon',
  'ambassador',
  'wellington',
  'cherry',
  'skylark',
  'cavalier',
  'brook',
  'belmont',
  'kite',
  'mullet',
  'pearl',
  'kingfisher',
  'anvil',
  'pilot',
  'heron',
  'halcyon',
  'trident',
  'sovereign',
  'forge',
  'crown',
  'pebble',
  'split',
  'fin',
  'coach',
  'retro',
  'woodie',
])
const racing = new Set([
  'adur',
  'fulmar',
  'coombe',
  'meridian',
  'razorbill',
  'arrow',
  'whippet',
  'comet',
  'track',
  'single',
  'horizon',
  'manta',
  'sakura',
  'tempestgt',
  'tempest',
  'vector',
  'hammer',
  'forest',
  'albion',
  'skiff',
  'sandcat',
  'juggernaut',
  'fuse',
  'sprint',
  'rocket',
])

function fix(parent) {
  const batches = combinePanels(parent.children, false)
  parent.clear()
  for (const [material, geometry] of batches) mesh(parent, geometry, material, 0, 0, 0)
}

function display(cab) {
  const tex = canvas(768, 224, (g) => g.clearRect(0, 0, 768, 224))
  const g = tex.image.getContext('2d')
  tex.generateMipmaps = false
  tex.minFilter = T.LinearFilter
  const mat = new T.MeshBasicMaterial({ map: tex, toneMapped: false })
  const screen = mesh(cab, new T.PlaneGeometry(0.226, 0.066), mat, -0.398, -0.175, -0.599)
  let previous = ''
  return (car, p, heritage) => {
    screen.visible = !heritage
    if (heritage) return
    const k = Math.round(Math.abs(p.speed) * 2.237)
    const rpm = Math.min(14, Math.max(0, Math.round((p.rpm || 0) * 14)))
    const id = car.spec.name + ' ' + p.gear + ' ' + k + ' ' + rpm
    if (id === previous) return
    previous = id
    const electric = driveProfile(car.spec).electric
    const trim = electric ? '#5ef0cb' : '#fdb948'
    g.fillStyle = '#0a121e'
    g.fillRect(0, 0, 768, 224)
    g.fillStyle = trim
    g.font = '800 48px Arial'
    g.fillText(car.spec.name.toUpperCase(), 31, 60, 554)
    g.font = 'bold 102px Arial'
    g.fillStyle = '#fff9dc'
    g.fillText(String(k).padStart(3, '0'), 28, 162)
    g.font = '700 40px Arial'
    g.fillStyle = '#e5edfa'
    g.fillText('MPH', 225, 161)
    g.fillStyle = '#263644'
    g.fillRect(601, 19, 136, 152)
    g.fillStyle = trim
    g.font = 'bold 110px Arial'
    g.fillText(String(p.gear || 1), 626, 135)
    for (let j = 0; j < 14; j++) {
      g.fillStyle = j >= rpm ? '#253748' : j > 11 ? '#fb503c' : trim
      g.fillRect(26 + j * 51, 185, 44, 16)
    }
    tex.needsUpdate = true
  }
}

// Different depths for the clocks, the passenger-side insert and the
// aluminium strip give the instruments a real recess behind the rim.
export function fascia(cab, wheel, metal, leather) {
  const surround = group(cab),
    frame = group(cab),
    era = group(cab),
    open = group(cab)
  const monitor = group(cab)
  const displayCar = display(monitor)
  const rim = new T.MeshStandardMaterial({ roughness: 0.419, color: 0x29272a })
  const wood = new T.MeshStandardMaterial({ roughness: 0.446, color: 0x753419 })
  const band = new T.MeshStandardMaterial({ color: 0x768299, roughness: 0.207, metalness: 0.412 })
  const black = new T.MeshStandardMaterial({ color: 0x101115, roughness: 0.531 })
  const alloy = new T.MeshStandardMaterial({ color: 0x9bafba, roughness: 0.216, metalness: 0.61 })
  const sides = [-1, 1]
  box(surround, rim, 0, -0.376, -0.765, 3, 0.227, 0.217).rotation.x = -0.112
  box(surround, black, 0, -0.281, -0.859, 2.7, 0.063, 0.324)
  box(surround, band, 0, -0.393, -0.642, 2.585, 0.022, 0.039)
  box(surround, black, 0, -0.329, -0.651, 0.508, 0.071, 0.081)
  box(monitor, black, -0.398, -0.186, -0.632, 0.244, 0.121, 0.058)
  box(monitor, rim, -0.398, -0.241, -0.639, 0.23, 0.056, 0.093)
  for (const s of sides) {
    const x = s < 0 ? -0.753 : 0.367
    box(surround, alloy, x, -0.316, -0.646, 0.226, 0.111, 0.04)
    box(surround, black, x, -0.316, -0.63, 0.212, 0.103, 0.027)
    for (let i = 0; i < 5; i++) box(surround, leather, x, -0.357 + 0.02 * i, -0.614, 0.207, 0.008, 0.019)
    box(surround, alloy, x, -0.312, -0.597, 0.036, 0.022, 0.019)
    box(surround, black, s * 0.234, -0.209, -0.692, 0.081, 0.196, 0.111).rotation.z = -s * 0.261
    box(frame, rim, s * 0.835 - 0.311, 0.157, -0.764, 0.056, 1.04, 0.094).rotation.z = s * 0.23
    box(frame, black, s * 0.806 - 0.311, 0.157, -0.762, 0.019, 1.051, 0.063).rotation.z = s * 0.23
    box(frame, rim, s * 0.908 - 0.311, -0.247, -0.624, 0.189, 0.216, 1.013)
    box(frame, band, s * 0.885 - 0.311, -0.251, -0.624, 0.203, 0.017, 1.021)
    box(wheel, alloy, s * 0.115, -0.011, 0.012, 0.047, 0.029, 0.008).rotation.z = s * 0.19
    box(wheel, black, s * 0.115, -0.005, 0.02, 0.024, 0.008, 0.004)
  }
  box(frame, black, -0.274, 0.566, -0.689, 2.773, 0.168, 0.207)
  for (let j = -12; j <= 12; j++) {
    const x = j / 48
    const rise = 0.101 + 0.024 * (x / 0.25) ** 4
    const block = box(surround, rim, x, -rise - 0.056, -0.73, 0.022, 0.114, 0.128)
    block.rotation.x = 0.208
    box(surround, leather, x, -rise, -0.73, 0.023, 0.019, 0.148).rotation.x = 0.199
    box(surround, band, x, -rise - 0.012, -0.656, 0.023, 0.005, 0.008)
  }
  box(era, wood, 0, -0.331, -0.647, 2.625, 0.132, 0.047)
  box(era, metal, 0, -0.277, -0.613, 2.607, 0.016, 0.022)
  box(era, metal, 0, -0.404, -0.613, 2.607, 0.014, 0.021)
  for (let j = 0; j < 6; j++) {
    const x = -0.589 + 0.055 * j
    box(era, black, x, -0.337, -0.61, 0.027, 0.039, 0.036)
    box(era, metal, x, -0.344, -0.586, 0.021, 0.027, 0.024).rotation.x = 0.23
  }
  const marker = box(wheel, band, 0, 0.198, 0, 0.024, 0.039, 0.037)
  const horn = new T.CylinderGeometry(0.039, 0.041, 0.016, 32)
  mesh(wheel, horn, metal, 0, 0, 0.036).rotation.x = Math.PI / 2
  mesh(wheel, new T.CylinderGeometry(0.031, 0.031, 0.011, 32), band, 0, 0, 0.044).rotation.x = Math.PI / 2
  box(wheel, alloy, 0, 0, 0.053, 0.027, 0.006, 0.009)
  box(open, metal, -0.258, 0.201, -0.747, 1.502, 0.027, 0.044)
  for (const s of sides)
    box(open, metal, s * 0.745 - 0.259, -0.035, -0.813, 0.031, 0.501, 0.042).rotation.x = 0.289
  fix(open)
  fix(frame)
  fix(surround)
  fix(era)
  return (p, car) => {
    const type = car.root.userData.type
    const heritage = classic.has(type)
    frame.visible = !car.spec.seat
    open.visible =
      !!car.spec.seat &&
      !car.hood &&
      !['dodger', 'brook', 'fuse', 'sprint', 'rocket', 'skiff', 'sandcat', 'single', 'comet'].includes(type)
    era.visible = heritage
    monitor.visible = !heritage
    marker.visible = racing.has(type)
    leather.color.setHex(heritage ? 0x5d2b17 : 0x171918)
    metal.color.setHex(heritage ? 0xcaa264 : 0x8d9da5)
    if (marker.visible) band.color.setHex(0xf7a936)
    else band.color.copy(car.paint.color)
    displayCar(car, p, heritage)
  }
}
