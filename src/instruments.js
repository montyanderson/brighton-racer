import * as T from 'three'
import readings from './roadTests.json' with { type: 'json' }
import { driveProfile } from './drives.js'
import { group, mesh, box, canvas, tau } from './art.js'

const faces = new Map()
const ring = new T.TorusGeometry(1, 0.054, 8, 52)
const circle = new T.CircleGeometry(1, 56)
const caseShape = new T.CylinderGeometry(1.042, 0.911, 0.604, 38).rotateX(Math.PI / 2)
const caseMaterial = new T.MeshStandardMaterial({ color: 0x202128, metalness: 0.34, roughness: 0.36 })
const chrome = new T.MeshStandardMaterial({ color: 0xc0c9d3, metalness: 0.72, roughness: 0.182 })
const backlit = new T.MeshBasicMaterial({ color: 0xff4227, toneMapped: false })
const pin = new T.MeshBasicMaterial({ color: 0x292a34 })
const start = 3.816,
  range = 4.493
function dial(scale) {
  if (!faces.has(scale)) {
    const speed = typeof scale === 'number'
    const n = speed ? scale / (scale > 120 ? 20 : 10) : 10
    const tex = canvas(320, 320, (g, w, h) => {
      g.translate(w / 2, h / 2)
      g.scale(w / 480, h / 480)
      g.fillStyle = scale === 'motor' ? '#082327' : '#0e1119'
      g.fillRect(-240, -240, 480, 480)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      for (let i = 0; i <= n * 5; i++) {
        const a = start - (range * i) / (n * 5),
          major = !(i % 5)
        const warn = scale === 'rpm' ? i >= 40 : scale === 'body' ? i <= 10 : false
        g.strokeStyle = g.fillStyle = warn ? '#ff5431' : '#f2efdb'
        g.lineWidth = major ? 6 : 2
        const r = major ? 184 : 201
        const x = Math.cos(a),
          y = -Math.sin(a)
        g.beginPath()
        g.moveTo(x * r, y * r)
        g.lineTo(x * 216, y * 216)
        g.stroke()
        if (major) {
          g.font = '700 33px Arial'
          g.fillText(
            String(speed ? Math.round((i * scale) / (5 * n)) : scale === 'rpm' ? i / 5 : i * 2),
            x * 153,
            y * 153,
          )
        }
      }
      const gradient = g.createLinearGradient(0, -219, 0, 44)
      gradient.addColorStop(0, 'rgba(169,196,240,.21)')
      gradient.addColorStop(1, 'rgba(91,114,156,.02)')
      g.fillStyle = gradient
      g.beginPath()
      g.arc(0, 0, 222, 0, tau)
      g.fill()
      g.fillStyle = '#eac581'
      g.font = 'italic 900 30px Arial'
      g.fillText(speed ? 'MPH' : scale === 'rpm' ? 'RPM' : scale === 'motor' ? 'MOTOR' : 'BODY', 0, 75)
      g.font = '700 23px Arial'
      g.fillStyle = '#c6d4dc'
      g.fillText(speed ? 'BR' : scale === 'rpm' ? '×1000' : '%', 0, 107)
    })
    tex.anisotropy = 2
    faces.set(scale, new T.MeshBasicMaterial({ map: tex, toneMapped: false }))
  }
  return faces.get(scale)
}

export function instrument(parent, x, y, z, r, scale, trim = chrome) {
  const clock = group(parent, x, y, z)
  clock.scale.setScalar(r)
  mesh(clock, caseShape, caseMaterial, 0, 0, -0.321)
  const face = mesh(clock, circle, dial(scale === 'mph' ? 160 : scale), 0, 0, 0)
  face.name = 'Dial ' + scale
  mesh(clock, ring, trim, 0, 0, 0.021)
  const pointer = group(clock, 0, 0, 0.069)
  box(pointer, backlit, 0.327, 0, 0, 1, 0.049, 0.029)
  mesh(clock, circle, pin, 0, 0, 0.097, 0.125, 0.125, 0.125)
  clock.traverse((n) => {
    n.castShadow = n.receiveShadow = false
  })
  let model,
    max = 160
  return (p, car) => {
    if (car && car.spec !== model) {
      model = car.spec
      if (scale === 'mph') {
        const top = readings[car.root.userData.type]?.boost ?? 160
        max = top <= 60 ? 60 : top <= 100 ? 100 : top <= 160 ? 160 : 220
        face.userData.limit = max
        face.material = dial(max)
      } else if (scale === 'rpm') face.material = dial(driveProfile(model).electric ? 'motor' : 'rpm')
    }
    const ratio =
      scale === 'mph' ? (p.speed * 2.237) / max : scale === 'rpm' ? p.rpm : 1 - (p.damage || 0) / 100
    pointer.rotation.z = start - range * Math.max(0, Math.min(1, ratio))
  }
}

// A single reusable pair across the four bikes. They live on the yoke rather
// than in screen space and follow the frame up a ramp and through a lean.
export function handlebars() {
  let g, left, right
  return (vehicle, p, on) => {
    if (!on) {
      g?.removeFromParent()
      return
    }
    if (!g) {
      g = new T.Group()
      g.name = 'Clocks'
      left = instrument(g, -0.072, 0, 0, 0.067, 'rpm')
      right = instrument(g, 0.072, 0, 0, 0.067, 'mph')
      g.rotation.x = -0.681
    }
    if (g.parent !== vehicle.root) vehicle.root.add(g)
    const {
      grips: [, y, z],
      bike,
    } = vehicle.spec
    g.position.set(
      0,
      y + (bike === 'race' ? 0.129 : 0.082),
      z + (bike === 'step' ? 0.044 : bike === 'race' ? 0.047 : -0.06),
    )
    left(p, vehicle)
    right(p, vehicle)
  }
}
