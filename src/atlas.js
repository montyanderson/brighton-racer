import { arms, docks, berths } from './harbourPlan.js'
import { data, survey, streets, outer, footprints, nearest } from './streets.js'
import { mobile, safe } from './device.js'
import { mapLayer } from './cityGrid.js'
import { radarTile } from './radarTile.js'
import { growing } from './growingPlan.js'
import { courseShape } from './turfPlan.js'
import { portStops } from './seaports.js'
import { stops, labels } from './coast.js'
import { seaWalks, promenadePoint } from './groynePlan.js'
import { field } from './seaDefencePlan.js'
import { westPoint } from './westPierPlan.js'
import { deck } from './pier.js'
import { streetObjects, railways, transit } from './streetlife.js'
import { plazaName, traders, world as market } from './marketPlan.js'
import { clamp } from './art.js'
export const chart = {
  x: 0,
  z: 0,
  scale: 0.5,
  dpr: 1,
  w: 0,
  h: 0,
}
let background,
  tile,
  manipulating = false
const pins = []
const sea = '#206078',
  land = '#121b22',
  ink = '#080f14'
const shopKinds = {
  restaurant: 'food',
  pub: 'bar',
  cafe: 'cup',
  fast_food: 'food',
  clothes: 'shop',
  supermarket: 'shop',
  bakery: 'cup',
  bar: 'bar',
  theatre: 'star',
  cinema: 'star',
}
const places = [
  ['rail', 'Brighton Station', -409.35, -234.4],
  ['pier', 'Palace Pier', -67.8, 771.6],
  ['star', 'Royal Pavilion', -151.4, 423.7],
  ['shop', 'Churchill Square', -709.6, 299.4],
  ['shop', plazaName, ...market(41, 1)],
  ['star', 'Clock Tower', -570.51, 278.06],
  ['star', 'Brighton i360', -1085.3, 539.6],
  ['rail', 'Hove Station', -2421.46, -978.17],
  ...transit
    .filter(([k, , , name]) => k === 'rail' && !['Brighton Station', 'Hove Station'].includes(name))
    .map(([, u, v, name]) => ['rail', name, u, v]),
  ['bar', 'The Black Dove', 358.79, 667.3],
  ...stops
    .filter(
      ([id]) =>
        ![
          'station',
          'concourse',
          'train',
          'churchill',
          'mall',
          'pier',
          'pier-head',
          'hove-station',
          'girls',
          'freshfield',
        ].includes(id),
    )
    .map(([id, name, x, z]) => [
      id === 'seaplane' || id === 'helicopter' || portStops.some((q) => q[0] === id)
        ? 'air'
        : id === 'pearls' || id === 'trading-post'
          ? 'cup'
          : id.includes('pier') || id === 'marina'
            ? 'pier'
            : 'star',
      name,
      x,
      z,
    ]),
]
const paths = {
  air: 'M0 -7V7M-6 2L0 -2L6 2M-3 7L0 5L3 7',
  rail: 'M-5 2V-4Q-5 -7 0 -7Q5 -7 5 -4V2Q5 4 3 4H-3Q-5 4 -5 2ZM-5 -1H5M-2 4L-5 7M2 4L5 7M-3 1H-2M2 1H3',
  bus: 'M-5 4V-5Q0 -7 5 -5V4ZM-5 0H5M-3 4V6M3 4V6M-3 2H-2M2 2H3',
  cup: 'M-6 -3H3V1Q3 5 -1.5 5Q-6 5 -6 1ZM3 -2H5Q8 0 5 2H3M-6 6H5M-3 -6V-5M0 -6V-5',
  shop: 'M-5 -2H5L6 6H-6ZM-2 0V-4A2 2 0 0 1 2 -4V0',
  pier: 'M0 -2V6M-4 -1H4M-6 1Q-5 6 0 6Q5 6 6 1M0 -2A2 2 0 1 1 .01 -2',
  star: 'M0 -6L1.9 -2.1L6 -1.8L3 1L3.8 5.4L0 3L-3.8 5.4L-3 1L-6 -1.8L-1.9 -2.1Z',
  bar: 'M-6 -5H6L0 1ZM0 1V6M-3 6H3',
  food: 'M-5 -6V-1Q-3 2 -1 -1V-6M-3 -6V6M4 6V-6Q1 -3 2 1H4',
}
const icons = Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, new Path2D(v)]))
// Keep landmarks upright while the street map turns. Resolve overlaps in
// world space once, so the chosen landmarks don't flicker at junctions.
const landmarks = []
for (const [kind, , u, v] of [
  ...places,
  ...data.shops.slice(0, 6).map(([u, v, , , name, k]) => [shopKinds[k] || 'shop', name, u, v]),
]) {
  if (!landmarks.some((p) => (p.u - u) ** 2 + (p.v - v) ** 2 < 46 ** 2))
    landmarks.push({
      icon: icons[kind],
      colour:
        kind === 'air' ? '#ffc337' : kind === 'star' ? '#fffbed' : kind === 'rail' ? '#90d2ff' : '#83e4d7',
      u,
      v,
    })
}

export function radarLandmarks(g, x, z, angle, scale, lead) {
  const c = Math.cos(angle) * scale,
    s = Math.sin(angle) * scale
  g.save()
  g.resetTransform()
  g.lineCap = 'round'
  g.lineJoin = 'round'
  g.lineWidth = 1.8
  for (const { icon, colour, u, v } of landmarks) {
    const dx = u - x,
      dz = v - z
    const X = dx * c + dz * s,
      Y = dz * c - dx * s
    if (Math.abs(X) > 232 || Math.abs(Y) > 146) continue
    const d2 = X * X + (Y - lead) ** 2
    if (d2 < 44 ** 2) continue
    g.globalAlpha = Math.min(1, (d2 - 44 ** 2) / 1900, (232 - Math.abs(X)) / 24, (146 - Math.abs(Y)) / 24)
    g.setTransform(1.95, 0, 0, 1.95, 250 + X, 164 + Y)
    g.fillStyle = colour
    g.strokeStyle = ink
    g.beginPath()
    g.arc(0, 0, 11, 0, Math.PI * 2)
    g.fill()
    g.stroke()
    g.stroke(icon)
  }
  g.restore()
}

const bounds = new WeakMap()
function extent(pts) {
  let r = bounds.get(pts)
  if (!r) {
    let a = Infinity,
      b = a,
      c = -a,
      d = c
    for (const [u, v] of pts) {
      if (u < a) a = u
      if (v < b) b = v
      if (u > c) c = u
      if (v > d) d = v
    }
    bounds.set(pts, (r = [a, b, c, d]))
  }
  return r
}
function visible(pts, x, z, w, h) {
  const r = extent(pts)
  return r[0] < x + w && r[2] > x - w && r[1] < z + h && r[3] > z - h
}
// Extend the coastline beyond the surveyed area when a route spans the full map.
const channel = [[-100000, -484], ...outer.shore, [100000, 4804], [100000, 100000], [-100000, 100000]]
const landIn = mapLayer(survey.land, ([kind, pts]) => extent(kind === 'sea' ? channel : pts))
const roadsIn = mapLayer(data.roads, (road) => extent(road[2]))
const walksIn = mapLayer(survey.walks, extent)
const mainStreets = new Set(streets)
const stonePaths = seaWalks.map((walk) => {
  const rows = walk.sections
  return [
    ...rows.map(([v, l]) => promenadePoint(walk, l, v)),
    ...rows
      .slice()
      .reverse()
      .map(([v, , r]) => promenadePoint(walk, r, v)),
  ]
})
const defences = mapLayer(
  field.filter((q) => q.type === 'wood' || q.type === 'chalk').map((q) => q.line),
  extent,
)
const ironFrames = [
  [-29.88, -20.12, 34.28],
  [-11.82, 11.82, 20.8],
  [20.12, 29.88, 34.28],
].map(([a, b, l]) => [westPoint(a, -l), westPoint(b, -l), westPoint(b, l), westPoint(a, l)])
const pierLegs = []
for (const side of [-1, 1])
  for (let i = 0; i < 12; i++) {
    if ((i === 7 && side < 0) || (i === 4 && side > 0)) continue
    pierLegs.push(westPoint(side * 6.77, -46 - i * 9))
  }

// The full map and route cards need an immediate result. Only the moving
// radar yields between layers or batches of nearby buildings.
function paint(...args) {
  const layers = paintLayers(...args)
  while (!layers.next().done) {}
}
function* paintLayers(canvas, x, z, scale, dpr, small, route, plain = false) {
  const g = canvas.getContext('2d'),
    W = canvas.width / dpr,
    H = canvas.height / dpr
  const w = W / (2 * scale),
    h = H / (2 * scale)
  const inView = (pts) => visible(pts, x, z, w + 16, h + 16)
  const on = (u, v) => Math.abs(x - u) < w && Math.abs(z - v) < h
  g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (W / 2 - x * scale), dpr * (H / 2 - z * scale))
  g.fillStyle = land
  g.fillRect(x - w - 1, z - h - 1, w * 2 + 2, h * 2 + 2)
  function trace(pts, close = false) {
    if (!pts.length) return
    g.moveTo(pts[0][0], pts[0][1])
    for (let j = 1; j < pts.length; j++) g.lineTo(pts[j][0], pts[j][1])
    if (close) g.closePath()
  }
  function fill(pts, col, holes = []) {
    g.beginPath()
    trace(pts, true)
    for (const p of holes) trace(p, true)
    g.fillStyle = col
    g.fill('evenodd')
  }
  function stroke(color, width) {
    g.strokeStyle = color
    g.lineWidth = width
    g.stroke()
  }
  g.lineJoin = 'round'
  g.lineCap = 'round'
  for (const [k, p, r] of landIn(x, z, w + 16, h + 16))
    if (k === 'sea') fill(channel, sea)
    else fill(p, k === 'beach' ? '#b59870' : k === 'water' ? '#2a748f' : '#306153', r)
  if (small) yield
  for (const [p, ...holes] of growing.fields) if (inView(p)) fill(p, '#385f47', holes)
  if (x + w >= 1515 && x - w < 3192 && z + h >= -1024 && z - h < 116) {
    fill(courseShape, '#669c52')
    if (scale > 0.16) stroke('#a9c78a', Math.max(1, 0.8 / scale))
  }
  if (inView(deck)) fill(deck, '#d0b789')
  for (const path of stonePaths)
    if (inView(path)) {
      fill(path, '#ded1b8')
      stroke('#745e48', 0.64)
    }
  if (scale > 0.16 || small) {
    const lines = defences(x, z, w + 16, h + 16)
    if (lines.length) {
      g.beginPath()
      for (const line of lines) trace(line)
      stroke('#665644', Math.max(0.78, 0.8 / scale))
    }
  }
  if (x - w < -1100 && x + w > -1220 && z - h < 860 && z + h > 633) {
    for (const path of ironFrames) {
      fill(path, '#55433b')
      stroke('#d0a981', 1.24)
    }
    if (small || scale > 0.25) {
      g.fillStyle = '#eed6ae'
      const r = Math.max(0.87, 1.017 / scale)
      for (const [u, v] of pierLegs) g.fillRect(u - r, v - r, 2 * r, 2 * r)
    }
  }
  if (x + w >= 1890 && x - w < 3040 && z + h >= 1400 && z - h < 2020) {
    g.beginPath()
    for (const line of arms) trace(line)
    stroke('#1c3845', 10.1)
    stroke('#d1c0a4', 7.5)
    if (small || scale > 0.23) {
      g.beginPath()
      for (const p of docks) {
        g.moveTo(p.x, p.z)
        g.lineTo(p.X, p.Z)
      }
      stroke('#c0aa8c', Math.max(2.31, 0.85 / scale))
    }
    if (scale > 1.1) {
      g.beginPath()
      for (const p of berths) {
        if (!on(p.x, p.z)) continue
        g.moveTo(p.x + p.s * p.length * 0.34, p.z - p.c * p.length * 0.34)
        g.lineTo(p.x - p.s * p.length * 0.34, p.z + p.c * p.length * 0.34)
      }
      stroke('#84adbd', 2.32)
    }
  }
  if ((small && scale > 0.21) || scale > 0.26) {
    g.beginPath()
    if (small) yield
    let count = 0
    for (const pts of footprints(x, z, Math.max(w, h) + 155)) {
      if (inView(pts)) trace(pts, true)
      if (small && ++count % 96 === 0) yield
    }
    g.fillStyle = small ? '#303b42' : '#32434d'
    g.fill()
    if (scale > 1.25 && !small) {
      stroke('#15222c', 0.62 / scale)
    }
    g.beginPath()
    if (small) yield
    for (const p of walksIn(x, z, w + 16, h + 16)) trace(p)
    stroke(small ? '#65736f' : '#748882', 1.25)
  }
  if (scale > 0.9 && on(20, -588)) {
    const rect = (l, t, r, b, c) =>
      fill(
        [
          [l, t],
          [r, t],
          [r, b],
          [l, b],
        ].map((pt) => market(...pt)),
        c,
      )
    rect(-2, -4, 106, 6, '#667876')
    rect(17, -9, 65, 16, '#667876')
    g.beginPath()
    trace([market(-2, 1), market(106, 1)])
    stroke('#dae1c9', 2.3)
    for (const t of traders) {
      const a = t.west ? 1 : t.w * 0.42,
        b = t.west ? t.w * 0.42 : 1
      rect(t.u - a, t.v - b, t.u + a, t.v + b, '#e8c174')
    }
  }
  if (small) yield
  const roadColours = small ? ['#7e8a92', '#ced2cf', '#fffbed'] : ['#6e838e', '#acbcc1', '#f4f0e5']
  const roads = []
  const layers = [new Map(), new Map(), new Map()]
  for (const [name, width, pts] of roadsIn(x, z, w + 16, h + 16)) {
    const tier = mainStreets.has(name) || width >= 8 ? 2 : width >= 6.4 ? 1 : 0
    if (!tier && scale < 0.053) continue
    if (!small && !plain) roads.push({ name, width, pts, tier })
    const size = Math.max([0.52, 0.95, 1.95][tier] / scale, width)
    const layer = layers[tier]
    if (!layer.has(size)) layer.set(size, [])
    layer.get(size).push(pts)
  }
  if (small) yield
  // All roads have the same dark casing. Stroke one path per width
  // and class, keeping larger roads on top at junctions.
  for (const outline of [true, false])
    for (let tier = 0; tier < 3; tier++) {
      for (const [size, lines] of layers[tier]) {
        g.beginPath()
        for (const pts of lines) trace(pts)
        stroke(outline ? ink : roadColours[tier], size + (outline ? 1.36 / scale : 0))
        if (small) yield
      }
    }
  roads.sort((a, b) => a.tier - b.tier)
  g.beginPath()
  for (const [tunnel, pts] of railways) if (!tunnel && inView(pts)) trace(pts)
  stroke('#0f1e28', Math.max(2, 2 / scale))
  g.setLineDash([4 / scale, 3 / scale])
  stroke('#a0a7a2', Math.max(0.8, 1 / scale))
  g.setLineDash([])
  if (scale > 1.45) {
    g.fillStyle = '#76cdde'
    for (const [k, u, v] of streetObjects)
      if (on(u, v) && (k === 'stop' || k === 'shelter')) g.fillRect(u - 1, v - 1, 2, 2)
  }
  if (plain || small) return
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const X = (u) => W / 2 + (u - x) * scale,
    Z = (v) => H / 2 + (v - z) * scale
  const boxes = [
    [W - 60, 0, W, 190],
    [0, H - 47, 140, H],
  ]
  // Let labels avoid crossing a route or hiding the chequered flag.
  if (route) {
    for (let i = 0; i < route.length; i++) {
      const q = route[i],
        a = route[i - 1] || q
      const l = X(q[0]),
        t = Z(q[1]),
        r = X(a[0]),
        b = Z(a[1])
      if (Math.min(l, r) > W + 40 || Math.max(l, r) < -40 || Math.min(t, b) > H + 40 || Math.max(t, b) < -40)
        continue
      boxes.push([Math.min(l, r) - 6, Math.min(t, b) - 6, Math.max(l, r) + 6, Math.max(t, b) + 6])
      if (i === route.length - 1) boxes.push([l - 12, t - 33, l + 21, t + 11])
    }
  }
  pins.length = 0
  function claim(x, y, w, h) {
    if (x - w < 2 || y - h < 3 || x + w > W - 3 || y + h > H - 2) return false
    if (boxes.some((b) => x + w > b[0] && x - w < b[2] && y + h > b[1] && y - h < b[3])) return false
    boxes.push([x - w - 2, y - h - 2, x + w + 2, y + h + 2])
    return true
  }
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  function text(str, x, y, col) {
    g.strokeStyle = '#0b1824f2'
    g.lineWidth = 3.6
    g.strokeText(str, x, y)
    g.fillStyle = col
    g.fillText(str, x, y)
  }
  function symbol(kind, name, u, v, minor = false) {
    if (!on(u, v)) return
    const x = X(u),
      z = Z(v),
      r = minor ? 8 : 11
    if (!claim(x, z, r + 1, r + 1)) return
    const color =
      kind === 'bus'
        ? '#7ccbe5'
        : kind === 'rail'
          ? '#ff8c68'
          : minor
            ? '#a5decf'
            : kind === 'pier'
              ? '#86ddf8'
              : '#ffce4a'
    g.save()
    g.translate(x, z)
    g.scale(r / 11, r / 11)
    g.fillStyle = color
    g.strokeStyle = ink
    g.beginPath()
    g.arc(0, 0, 11, 0, Math.PI * 2)
    g.fill()
    g.lineWidth = 2
    g.stroke()
    g.lineWidth = 1.7
    g.stroke(icons[kind])
    g.restore()
    pins.push({
      x: u,
      z: v,
      label: name,
    })
    g.font = minor ? '600 11.5px Barlow' : '800 13px Barlow'
    const width = g.measureText(name).width / 2 + 1
    for (const d of [1, -1])
      if (claim(x, z + d * (r + 10), width, 7)) {
        text(name, x, z + d * (r + 10), minor ? '#effffb' : '#fff9e8')
        break
      }
  }
  if (scale < 0.3) {
    g.font = '800 14px Barlow'
    for (const [name, u, v] of labels) {
      if (!on(u, v)) continue
      const half = g.measureText(name).width / 2
      const at = claim(X(u), Z(v), half, 8)
        ? Z(v)
        : route && claim(X(u), Z(v) - 19, half, 8)
          ? Z(v) - 19
          : null
      if (at != null) text(name, X(u), at, '#fff6e1')
    }
  }
  if (scale >= 0.12) for (const p of places) symbol(...p)
  if (scale > 0.22) {
    g.font = '800 11.5px Barlow'
    for (const [name, u, v, , , , , pts] of survey.sites) {
      if (!on(u, v) || !pts || pts.length < 4) continue
      const width = g.measureText(name).width
      const b = bounds.get(pts)
      if (b && (b[2] - b[0]) * scale < width * 0.66) continue
      if (claim(X(u), Z(v), width / 2, 7)) text(name, X(u), Z(v), '#8beac4')
    }
    const named = new Set()
    for (const { name, pts, tier } of roads.reverse()) {
      if (!name || named.has(name) || name === 'Brighton' || (!tier && scale < 0.56)) continue
      g.font = (tier === 2 ? '800 12.5' : '600 11.5') + 'px Barlow'
      const n = g.measureText(name).width
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = pts[i]
        let j = i + 1
        while (j < pts.length - 1 && Math.hypot(a - pts[j][0], b - pts[j][1]) * scale < n + 6) j++
        const [c, d] = pts[j],
          L = Math.hypot(c - a, d - b)
        if (L * scale < n * 0.78) continue
        const u = (a + c) / 2,
          v = (b + d) / 2
        if (!on(u, v)) continue
        let theta = Math.atan2(d - b, c - a)
        if (Math.cos(theta) < 0) theta += Math.PI
        const dx = Math.abs(Math.cos(theta)),
          dy = Math.abs(Math.sin(theta))
        if (!claim(X(u), Z(v), (n / 2) * dx + 7 * dy, 7 * dx + (n / 2) * dy)) continue
        g.save()
        g.translate(X(u), Z(v))
        g.rotate(theta)
        text(name, 0, 0, tier === 2 ? '#fffffd' : '#d2dfe3')
        g.restore()
        named.add(name)
        break
      }
    }
  }
  if (scale > 1.4)
    for (const [k, u, v, name] of transit) if (k !== 'rail' && on(u, v)) symbol('bus', name, u, v, true)
  if (scale > 2 && on(20, -588)) for (const t of traders) symbol('shop', t.name, ...market(t.u, t.v), true)
  if (scale > 1.04) {
    for (const [u, v, , , name, kind] of data.shops)
      if (shopKinds[kind] && on(u, v)) symbol(shopKinds[kind], name, u, v, true)
    for (const [u, v, , , name, kind] of outer.shops)
      if (shopKinds[kind] && on(u, v)) symbol(shopKinds[kind], name, u, v, true)
  }
  const seaZ = Math.max(1150, 790 + 58 / scale)
  if (on(-460, seaZ) && claim(X(-460), Z(seaZ), 87, 10)) {
    g.font = 'italic 700 16px "Barlow Condensed"'
    g.fillStyle = '#acdce5'
    g.fillText('E N G L I S H   C H A N N E L', X(-460), Z(seaZ))
  }
  if (manipulating) return
  const len = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].filter((n) => n * scale < 90).at(-1) || 5
  g.textAlign = 'left'
  g.font = '800 11px Barlow'
  text(len >= 1000 ? len / 1000 + ' km' : len + ' m', 17, H - 28, '#fff')
  g.fillStyle = '#fff'
  g.fillRect(17, H - 19, len * scale, 3)
}
const inset = radarTile(
  () => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = mobile ? 576 : 832
    return canvas
  },
  (canvas, x, z, span) => paintLayers(canvas, x, z, canvas.width / span, 1, true),
)
export function base(g, big, x, z, route, span = 628) {
  if (!big) return inset(g, x, z, span)
  const { w, h, dpr, scale } = chart
  const width = w / (dpr * scale),
    height = h / (dpr * scale)
  // Reuse a wider crop during a drag or pinch. Redrawing all the labels
  // on every pointer event is expensive. Keep the pixel budget fixed,
  // and restore street-level detail as soon as the gesture ends.
  const cached =
    background &&
    background.width === w &&
    background.height === h &&
    tile &&
    tile.route === route &&
    tile.moving === manipulating
  const covered =
    cached &&
    (manipulating
      ? 2 * Math.abs(x - tile.x) + width <= tile.width &&
        2 * Math.abs(z - tile.z) + height <= tile.height &&
        scale < tile.scale * 1.32
      : x === tile.x && z === tile.z && dpr === tile.dpr && scale === tile.scale)
  if (!covered) {
    background ??= document.createElement('canvas')
    if (background.width !== w || background.height !== h) {
      background.width = w
      background.height = h
    }
    const span = manipulating ? 1.36 : 1
    paint(background, x, z, scale, dpr / span, false, route)
    tile = { x, z, width: width * span, height: height * span, scale, dpr, route, moving: manipulating }
  }
  g.drawImage(background, tile.x - tile.width / 2, tile.z - tile.height / 2, tile.width, tile.height)
}

export function closeMap(canvas) {
  manipulating = false
  if (!mobile) return
  // WebKit retains canvas backing stores after a menu is hidden.
  // Return both full-map buffers to the browser before driving again.
  if (background) background.width = background.height = 1
  canvas.width = canvas.height = 1
  tile = null
}

export function resizeMap(canvas) {
  const W = canvas.clientWidth,
    H = canvas.clientHeight
  if (!W || !H) return
  const dpr = Math.min(devicePixelRatio * 1.35, 2, (mobile ? (safe ? 1024 : 1536) : 2592) / Math.max(W, H))
  chart.dpr = dpr
  chart.w = Math.round(W * dpr)
  chart.h = Math.round(H * dpr)
  if (canvas.width !== chart.w || canvas.height !== chart.h) {
    canvas.width = chart.w
    canvas.height = chart.h
  }
}
export function locate(canvas, p, wp) {
  resizeMap(canvas)
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  chart.x = p.x
  chart.z = p.z
  chart.scale = Math.max(0.19, Math.min(w / 1920, h / 1780))
  if (wp) {
    chart.x = (wp.x + p.x) / 2
    chart.z = (wp.z + p.z) / 2
    chart.scale = Math.max(
      0.02,
      Math.min(1.32, (w * 0.68) / (Math.abs(wp.x - p.x) + 80), (h * 0.72) / (Math.abs(wp.z - p.z) + 80)),
    )
  }
}
export function gestures(canvas, state, redraw, dismissPreview) {
  const article = canvas.parentNode
  article.insertAdjacentHTML(
    'beforeend',
    '<div class="maptools"><button aria-label="Zoom in" title="Zoom in">+</button><button aria-label="Zoom out" title="Zoom out">−</button><button aria-label="Centre on me" title="Centre on me"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg></button><button aria-label="Clear waypoint" title="Clear waypoint">×</button></div>',
  )
  const caption = document.getElementById('caption')
  const pointers = new Map()
  let moving = false,
    start,
    wheelEnd,
    requested = false
  function settle() {
    if (!manipulating || pointers.size) return
    manipulating = false
    draw()
  }
  function draw() {
    if (requested) return
    requested = true
    requestAnimationFrame(() => {
      requested = false
      // Photo mode and the garage also pause play. Only a visible map
      // has a backing tile to resize and draw into.
      if (state.paused && !state.garage && !state.photo && canvas.clientWidth && canvas.clientHeight)
        redraw(state, true)
    })
  }
  function zoom(f, x = 0, z = 0) {
    const old = chart.scale
    chart.scale = clamp(old * f, Math.min(canvas.clientWidth / 17500, canvas.clientHeight / 11900), 5)
    chart.x += x * (1 / old - 1 / chart.scale)
    chart.z += z * (1 / old - 1 / chart.scale)
    draw()
  }
  function clear() {
    dismissPreview()
    state.wp = null
    caption.textContent = 'Waypoint cleared'
    draw()
  }
  const [plus, minus, centre, reset] = article.querySelectorAll('.maptools button')
  plus.onclick = () => zoom(1.62)
  minus.onclick = () => zoom(1 / 1.62)
  centre.onclick = () => {
    dismissPreview()
    caption.textContent = state.wp?.label || 'Drag to pan · Tap a pin or street to route'
    locate(canvas, state.focus)
    draw()
  }
  reset.onclick = clear
  const point = (e) => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]
  }
  canvas.onwheel = (e) => {
    e.preventDefault()
    manipulating = true
    clearTimeout(wheelEnd)
    wheelEnd = setTimeout(settle, 110)
    zoom(Math.exp(-0.0035 * e.deltaY), ...point(e))
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary && e.pointerType === 'mouse') return
    canvas.setPointerCapture(e.pointerId)
    start = point(e)
    pointers.set(e.pointerId, start)
    moving = pointers.size > 1
  }
  canvas.onpointermove = (e) => {
    const prev = pointers.get(e.pointerId)
    if (!prev) return
    const p = point(e)
    if (!moving && Math.hypot(p[0] - start[0], p[1] - start[1]) < 5) return
    moving = manipulating = true
    canvas.classList.add('dragging')
    const other = [...pointers].find(([id]) => id !== e.pointerId)?.[1]
    if (other) {
      const distance = (q) => Math.max(7, Math.hypot(q[0] - other[0], q[1] - other[1]))
      zoom(distance(p) / distance(prev), ...other)
    } else {
      chart.x = clamp(chart.x + (prev[0] - p[0]) / chart.scale, -7800, 8900)
      chart.z = clamp(chart.z + (prev[1] - p[1]) / chart.scale, -6900, 3700)
      draw()
    }
    pointers.set(e.pointerId, p)
  }
  canvas.onpointerup = (e) => {
    if (!pointers.delete(e.pointerId)) return
    if (!pointers.size) canvas.classList.remove('dragging')
    if (moving) return settle()
    const [dx, dz] = point(e),
      x = chart.x + dx / chart.scale,
      z = chart.z + dz / chart.scale
    if (state.wp && Math.hypot(state.wp.x - x, state.wp.z - z) * chart.scale < 14) return clear()
    const pin = pins.find((p) => Math.hypot(p.x - x, p.z - z) * chart.scale < 14)
    if (!pin && (x < -7735 || x > 8820 || z < -6900 || z > 3700)) return
    dismissPreview()
    state.wp = pin
      ? {
          ...pin,
        }
      : {
          x,
          z,
          label: nearest(x, z).name,
        }
    redraw(state, true)
    caption.textContent = state.wp.label + '   ·   ' + state.wp.remaining + ' m'
  }
  canvas.onlostpointercapture = (e) => {
    pointers.delete(e.pointerId)
    if (!pointers.size) canvas.classList.remove('dragging')
    settle()
  }
  window.addEventListener('resize', draw)
  document.fonts.ready.then(() => {
    tile = null
    draw()
  })
}

// A separate canvas lets the starting grid preview a route without
// overwriting a player's pan, zoom, pins or cached city map.
export function routeCard(canvas, course) {
  const dpr = Math.min(2, devicePixelRatio),
    w = canvas.clientWidth,
    h = canvas.clientHeight
  if (!w || !h) return
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  const route = course.points.slice(0, course.gates + 1)
  const xs = route.map((p) => p[0]),
    zs = route.map((p) => p[1])
  const x = Math.min(...xs),
    z = Math.min(...zs)
  const a = Math.max(...xs) - x,
    b = Math.max(...zs) - z
  const k = Math.max(0.004, Math.min((w * 0.795) / (a + 12), (h * 0.694) / (b + 12)))
  paint(canvas, x + a * 0.5, z + b * 0.5, k, dpr, false, null, true)
  const g = canvas.getContext('2d')
  g.fillStyle = 'rgba(3,17,27,.23)'
  g.fillRect(x - w / k, z - h / k, (2 * w) / k, (2 * h) / k)
  g.beginPath()
  for (const p of route) g.lineTo(p[0], p[1])
  g.strokeStyle = '#051724'
  g.lineWidth = 7.6 / k
  g.stroke()
  g.strokeStyle = '#ffd148'
  g.lineWidth = 4 / k
  g.stroke()
  const pin = ([u, v], c) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(u, v, 5.85 / k, 0, Math.PI * 2)
    g.lineWidth = 2.3 / k
    g.strokeStyle = '#081825'
    g.stroke()
    g.fill()
  }
  pin(route.at(-1), '#fff7e6')
  pin(route[0], '#68f7d1')
}
