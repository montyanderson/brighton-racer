import * as T from 'three'
import { data, wall } from './streets.js'
import { canvas, scenery, orb, cube, pole, label } from './art.js'
import { relief } from './grade.js'
import { mobile } from './device.js'
import logoUrl from './gardner/pearls.png?no-inline'

// North Laine. Shop positions and widths come from the street survey.
const ivory = 0xfff6e5,
  night = 0x20222a,
  red = 0xd32334,
  gold = 0xe6b658
const glass = 0x304354
const styles = {
  'Gelato Gusto': [0xded5c8, 0x5a4e54, 'G E L A T O   G U S T O'],
  'Mammoth Vintage': [0x22242a, ivory, 'MAMMOTH'],
  'The Deli': [0x2c3336, 0xe3bd77, 'THE  DELI'],
  Pearls: [red, 0xffffff],
  'Daisy Daisy': [0x82cce0, 0x2e3345, 'Daisy Daisy   too!'],
  'Lay Tea': [0x629aca, ivory],
  'Red Eye': [0x292323, red, 'RED EYE'],
  Whirligig: [0xf59a25, ivory],
  'The Spice Shop': [0xf5ca21, 0xc53219, 'THE SPICE SHOP'],
  'Toby Tiger': [0x96cfee, 0x193985, 'Toby Tiger'],
  'Vegetarian Shoes': [0x265a30, ivory, 'VEGETARIAN SHOES'],
  'Just Vintage Lover': [0xa34457, ivory],
  Wideye: [0x26383a, ivory, 'WiDEYE'],
  'Simon Webster Hair': [0x202732, ivory, 'SIMON WEBSTER HAIR'],
  Luigi: [0x714938, ivory],
  'Kissing Fish': [0x8c4773, ivory],
  'Marrakech Bazaar': [0x23554c, 0xffc647],
  "Pandora's Box": [0x8b3d3b, ivory],
  'Fil Fil': [0xdc862c, night],
  Photomatic: [0xbd2630, ivory, 'PHOTOMATIC'],
  'Kate and Aud': [0x344945, ivory],
  'Cornish Pasty Shop': [0x191b1f, 0xe7d2a7],
  Starfish: [0x3a6b77, ivory],
  Eden: [0x193f31, ivory],
  Bromptons: [0x1d2838, ivory],
  Vitas: [0xb3b6a5, night],
  Gadjo: [0x873c48, ivory],
  Punktured: [0x191b1b, ivory, 'PUNKTURED'],
  'Jump The Gun': [0x172432, 0xd4aa6b, 'JUMP THE GUN'],
  Dowse: [ivory, night, 'D O W S E'],
  'North Laine Hair': [0x1c1b1b, ivory],
  'Ollie Quinn': [0xebeae3, night, 'OLLIE QUINN'],
  'Last Bookshop': [0x274849, gold, 'THE LAST BOOKSHOP'],
  'Bird & Blend Tea Co.': [0xf9fbff, 0x0a468a, 'BIRD & BLEND   /   TEA CO.'],
  Glassworks: [0x29262d, ivory, 'GLASSWORKS'],
  'Lust!': [0xb12460, ivory, 'LUST!'],
  'Caccia and Tails': [0x9a4437, ivory],
  Komedia: [night, red],
  'Dukes at the Komedia Picturehouse': [night, ivory, 'Duke’s at KOMEDIA'],
  'Gourmet Burger Kitchen': [night, ivory, 'GOURMET BURGER KITCHEN'],
  'Brød + Wolf': [0x253a33, ivory],
  'Sunshine Crafts': [0xf3a520, night],
  'Happy Maki': [0x103d43, ivory, 'HAPPY MAKI'],
  'Goemon Ramen Bar': [0x28262b, ivory, 'GOEMON  RAMEN'],
  'New Fabric Fair': [0x96334c, ivory],
  Lavash: [0x293d51, gold, 'L A V A S H'],
  'Triple Point Coffee': [0xeee9da, night, 'TRIPLE POINT COFFEE'],
  'North Laine news & off licence': [0x1e5382, ivory, 'NORTH LAINE NEWS'],
  Kooks: [0x212329, ivory, 'kooks'],
  Reporter: [0x404044, ivory],
}
const css = (n) => '#' + n.toString(16).padStart(6, '0')
const shops = data.shops.filter((a) => a[6] === 'Gardner Street' && a[3])
export const pearls = shops.find((a) => a[4] === 'Pearls')
export const theatre = shops.find((a) => a[4] === 'Komedia')
const color = [0xed702a, 0xf6c233, 0x489fa7, 0x77a545, 0xdd344b, 0x8a5795]
let portrait
export function pearlLogo() {
  if (portrait) return portrait
  const t = new T.TextureLoader().load(logoUrl)
  t.colorSpace = T.SRGBColorSpace
  return (portrait = new T.MeshBasicMaterial({ map: t, alphaTest: 0.4, side: T.DoubleSide }))
}
function signs() {
  const map = canvas(3072, 1560, (g) => {
    shops.forEach((shop, i) => {
      const name = shop[4],
        [bg, fg, title = name] = styles[name] || [night, ivory]
      g.save()
      g.translate((i % 4) * 768, Math.floor(i / 4) * 120)
      g.fillStyle = css(bg)
      g.fillRect(0, 0, 768, 120)
      g.fillStyle = css(fg)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const toy = name === 'Daisy Daisy'
      g.font = toy ? 'italic 88px Georgia' : i % 3 === 1 ? 'bold 69px Georgia' : 'bold 71px Arial'
      g.fillText(title, 384, 61, 698)
      if (toy || i % 5 === 3) {
        g.strokeStyle = css(fg)
        g.lineWidth = 2
        g.strokeRect(14, 9, 740, 102)
        if (toy)
          for (let j = 0; j < 10; j++) {
            g.fillStyle = j % 2 ? '#ff7053' : '#efa60c'
            g.fillRect(42 + j * 74, 5, 8, 8)
            g.fillRect(42 + j * 74, 107, 8, 8)
          }
      }
      g.restore()
    })
  })
  map.anisotropy = mobile ? 2 : 8
  return new T.MeshBasicMaterial({ map, side: T.DoubleSide })
}
function tilePattern() {
  const map = canvas(512, 512, (g) => {
    g.fillStyle = '#965847'
    g.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 16; j++)
      for (let i = -1; i < 8; i++) {
        g.fillStyle = ['#b9705c', '#c2806c', '#a76055', '#b36a55', '#b27262'][Math.abs(j * 3 + i * 7) % 5]
        g.fillRect(i * 64 + (j % 2) * 32, j * 32, 62, 30)
      }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide })
}
function porcelain() {
  const map = canvas(768, 1024, (g) => {
    g.fillStyle = '#f3f2ec'
    g.fillRect(0, 0, 768, 1024)
    g.strokeStyle = '#154184'
    g.lineWidth = 4
    for (let r = -1; r < 9; r++)
      for (let i = -1; i < 7; i++) {
        g.save()
        g.translate(128 * i, 128 * r)
        g.strokeRect(0, 0, 128, 128)
        g.translate(64, 64)
        for (let k = 0; k < 8; k++) {
          g.rotate(Math.PI / 4)
          g.beginPath()
          g.moveTo(0, 0)
          g.bezierCurveTo(-33, -47, 19, -83, 14, -35)
          g.bezierCurveTo(0, -23, 0, -32, 0, -5)
          g.stroke()
        }
        g.restore()
      }
    g.fillStyle = '#174689'
    for (const x of [106, 654])
      for (let z = 25; z < 1000; z += 184) {
        g.beginPath()
        g.moveTo(x, z)
        g.bezierCurveTo(x - 173, z + 73, x + 193, z + 91, x, z + 184)
        g.lineWidth = 18
        g.stroke()
      }
  })
  return new T.MeshBasicMaterial({ map })
}
function build(scene, panels) {
  const root = new T.Group()
  scene.add(root)
  const surf = panels(root),
    { put, b, finish } = scenery(root)
  const fascia = signs(),
    pots = porcelain(),
    logo = pearlLogo()
  const lamp = new T.MeshBasicMaterial({ color: 0xffdc9c })
  const flag = new T.BufferGeometry()
  flag.setAttribute('position', new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0, -1, 0.12], 3))
  flag.computeVertexNormals()
  const silk = color.map((c) => new T.MeshLambertMaterial({ color: c, side: T.DoubleSide }))
  const windowGlass = new T.MeshStandardMaterial({
    color: 0x385568,
    roughness: 0.18,
    metalness: 0.42,
    transparent: true,
    opacity: 0.33,
    depthWrite: false,
  })
  function frame(x, z, a) {
    const c = Math.cos(a),
      s = Math.sin(a),
      base = relief(x, z)
    const pt = (u, v) => [x + u * c - v * s, z + u * s + v * c]
    const shape = (geo, col, u, y, v, w, h, d, spin = 0, roll = 0, tilt = 0) => {
      const [X, Z] = pt(u, v)
      put(geo, col, X, base + y, Z, w, h, d, -a + spin, roll, tilt)
    }
    const box = (...args) => shape(cube, ...args)
    return { shape, box, pt, base }
  }
  const kinds = ['clothes', 'shoes', 'fabric', 'gift', 'toys', 'books', 'optician']
  shops.forEach(([x, z, a, w, name, kind, street, num], i) => {
    const { box, shape, pt, base } = frame(x, z, a)
    const [paint] = styles[name] || [night]
    const pearl = name === 'Pearls',
      bird = num === '41',
      cinema = ['44-47', '44-46', '45 - 46'].includes(num)
    const trim = pearl ? 0xf9f6ed : paint
    const half = w * 0.5
    surf.datum = base
    const picture = (mat, u, y, v, width, height) =>
      surf.quad(mat, ...pt(u - width / 2, v), ...pt(u + width / 2, v), y, height)
    const door = (pearl || i % 3 === 0 ? 1 : -1) * (half - 0.72)
    const face = pearl ? 0xfff5ed : 0x1e2b37
    box(trim, 0, 1.45, 0.08, w + 0.08, 3.98, 0.27)
    box(face, 0, 1.53, 0.232, w - 0.2, 2.21, 0.11)
    box(night, 0, 3.42, 0.27, w + 0.17, 0.105, 0.57)
    for (let side of [-1, 1]) {
      box(trim, side * (half - 0.09), 1.49, 0.365, 0.18, 3.24, 0.34)
      box(trim, side * (half - 0.09), 0.33, 0.4, 0.25, 0.5, 0.4)
      box(trim, side * (half - 0.09), 2.48, 0.4, 0.29, 0.18, 0.46)
      box(trim, door + side * 0.54, 1.4, 0.418, 0.084, 2.49, 0.17)
    }
    box(glass, door, 1.37, 0.32, 1, 2.47, 0.05)
    box(trim, door, 2.07, 0.43, 1, 0.077, 0.1)
    box(gold, door - 0.37, 1.16, 0.49, 0.035, 0.45, 0.065)
    box(0xb8af9e, door, 0.145, 0.52, 1.21, 0.092, 0.65)
    box(trim, 0, 0.39, 0.336, w, 0.46, 0.19)
    box(trim, 0, 2.56, 0.34, w, 0.13, 0.25)
    const windowWidth = w - 1.51,
      mid = -Math.sign(door) * 0.57
    if (windowWidth > 0) {
      box(lamp, mid, 2.37, 0.34, windowWidth, 0.044, 0.08)
      if (kind === 'clothes' || kind === 'fabric') {
        box(gold, mid, 2.14, 0.411, windowWidth, 0.046, 0.057)
        const n = Math.max(1, Math.floor(windowWidth / 0.69))
        for (let j = 0; j < n; j++) {
          const X = mid + windowWidth * ((j + 0.5) / n - 0.5),
            col = [0xbbb8ae, 0x8f5037, 0x2c515b, 0xf5c775, 0xfaf6e6][(j + i) % 5]
          box(ivory, X, 2.018, 0.413, 0.032, 0.23, 0.026)
          box(col, X, 1.516, 0.386, 0.43, 0.818, 0.153)
          for (let a of [-1, 1]) box(col, X + 0.233 * a, 1.757, 0.395, 0.165, 0.355, 0.14, 0, a * 0.46)
          box(night, X, 1.904, 0.456, 0.159, 0.086, 0.019)
          box(gold, X, 1.396, 0.461, 0.02, 0.54, 0.02)
        }
      } else if (
        [
          'restaurant',
          'cafe',
          'fast_food',
          'ice_cream',
          'theatre',
          'cinema',
          'hairdresser',
          'tattoo',
        ].includes(kind) ||
        cinema
      ) {
        box(0x583d2b, mid, 0.739, 0.399, windowWidth, 0.09, 0.22)
        box(0xc78252, mid, 0.569, 0.339, windowWidth, 0.301, 0.11)
        for (let k of [-1, 1]) {
          const x = mid + k * windowWidth * 0.23
          box(night, x, 2.126, 0.436, 0.015, 0.41, 0.031)
          shape(orb, lamp, x, 1.861, 0.41, 0.304, 0.203, 0.11)
          box(cinema ? 0xab322e : 0xe7d5b7, x, 1.164, 0.404, windowWidth * 0.26, 0.588, 0.048)
          for (let j = 0; j < 5; j++)
            box(
              cinema ? ivory : night,
              x,
              1.338 - j * 0.073,
              0.444,
              windowWidth * (0.17 + (j % 2) * 0.021),
              0.017,
              0.022,
            )
        }
      } else
        for (let j = 0; j < 3; j++) {
          const y = 0.7 + j * 0.48
          if (pearl && j > 0) continue
          box(pearl ? ivory : 0x8c6043, mid, y, 0.397, windowWidth, 0.056, 0.19)
          for (let k = 0; k < Math.floor(windowWidth / 0.255); k++) {
            const U = mid - windowWidth / 2 + 0.148 + k * 0.255
            const tone = color[(k * 5 + j * 3 + i) % 6]

            if (kind === 'toys') {
              shape(orb, tone, U, y + 0.16, 0.39, 0.224, 0.27, 0.23)
              for (let side of [-1, 1])
                shape(orb, tone, U + side * 0.076, y + 0.289, 0.39, 0.093, 0.089, 0.076)
              shape(orb, ivory, U, y + 0.176, 0.487, 0.118, 0.085, 0.053)
            } else if (kinds.includes(kind)) {
              const size = kind === 'books' ? 0.31 : 0.17 + 0.12 * Math.sin(i + j + k) ** 2
              box(tone, U, y + size / 2 + 0.025, 0.368, 0.19, size, 0.124)
              box(ivory, U, y + size * 0.66, 0.438, 0.148, 0.032, 0.01)
            } else {
              shape(pole, tone, U, y + 0.15, 0.38, 0.15, 0.239, 0.137)
              shape(pole, ivory, U, y + 0.282, 0.38, 0.162, 0.047, 0.157)
            }
          }
        }
      box(windowGlass, mid, 1.55, 0.508, windowWidth, 1.89, 0.01)
      if (windowWidth > 2) box(trim, mid, 1.54, 0.525, 0.057, 1.92, 0.077)
    }
    box(paint, 0, 2.995, 0.366, w, 0.798, 0.26)
    const col = i % 4,
      row = Math.floor(i / 4)
    surf.quad(
      fascia,
      ...pt(-half + 0.025, 0.508),
      ...pt(half - 0.025, 0.508),
      2.61,
      0.765,
      (col + 0.005) / 4,
      1 - (row + 0.99) / 13,
      (col + 0.995) / 4,
      1 - (row + 0.01) / 13,
    )
    if (pearl) {
      // The five dots are part of the wordmark on the red fascia.
      const top = canvas(1024, 192, () => {})
      const face = new T.MeshBasicMaterial({ map: top })
      const image = new Image()
      image.onload = () => {
        const g = top.image.getContext('2d')
        g.fillStyle = '#901000'
        g.fillRect(0, 0, 1024, 192)
        g.drawImage(image, 108, 267, 786, 346, 302, 3, 420, 186)
        top.needsUpdate = true
      }
      image.src = logoUrl
      box(face, 0, 2.998, 0.535, w, 0.8, 0.027)
      box(
        label('Ice Tea     Bubble Tea', '#c4242f', 'white', '48px Arial'),
        mid,
        2.28,
        0.539,
        windowWidth,
        0.31,
        0.028,
      )
      shape(pole, red, door, 2.31, 0.43, 0.35, 0.05, 0.35, 0, 0, Math.PI / 2)
      box(label('5', '#b62328', 'white', 'bold 90px Arial', 128, 128), door, 2.31, 0.47, 0.22, 0.23, 0.02)
      for (let k = 0; k < 4; k++) {
        const u = mid - 0.91 + k * 0.584
        box(night, u, 1.996, 0.41, 0.013, 0.29, 0.015)
        shape(orb, [0xe66b25, 0xffcb2d, 0x9d223c, 0x96c624][k], u, 1.84, 0.418, 0.245, 0.235, 0.236)
      }
      box(red, mid, 1.348, 0.298, windowWidth - 0.24, 0.573, 0.045)
      box(
        label('MILK TEAS     /     FRUIT TEAS', '#fff8ed', '#be1222', 'bold 45px Arial'),
        mid,
        1.455,
        0.336,
        windowWidth - 0.32,
        0.188,
        0.03,
      )
      for (let k = 0; k < 6; k++) box(0xfde7c5, mid - 0.97 + k * 0.388, 1.238, 0.338, 0.255, 0.212, 0.023)
      box(night, -half + 0.11, 3.68, 0.89, 0.049, 0.058, 1.63)
      for (let d of [-1, 1]) pictureSide(logo, -half + 0.11 + d * 0.024, 2.65, 1.2, -d * 0.956)
      box(0xc7ad80, -1.73, 0.72, 1.43, 0.73, 1.12, 0.076, 0, 0, -0.1)
      box(label('BUBBLE TEA', '#c52632', 'white', 'bold 55px Arial'), -1.73, 1.08, 1.47, 0.68, 0.205, 0.04)
      shape(pole, 0xf2ae43, -1.73, 0.66, 1.51, 0.29, 0.46, 0.093)
      box(red, -1.73, 0.934, 1.53, 0.034, 0.237, 0.045, 0, 0.17)
    }
    function pictureSide(mat, u, y, v, width) {
      surf.quad(mat, ...pt(u, v - width / 2), ...pt(u, v + width / 2), y, Math.abs(width))
    }
    if (
      !pearl &&
      num !== '6' &&
      !cinema &&
      w > 3.65 &&
      (i % 3 === 1 || ['2', '7', '10', '12', '41', '52', '50'].includes(num))
    ) {
      const shade = num === '2' ? 0xddd5c9 : num === '7' ? 0x433333 : paint
      box(shade, 0, 2.84, 1.02, w - 0.1, 0.062, 1.68, 0, 0, 0.34)
      box(shade, 0, 2.456, 1.795, w - 0.08, 0.252, 0.057)
      surf.quad(
        fascia,
        ...pt(-half + 0.1, 1.829),
        ...pt(half - 0.1, 1.829),
        2.34,
        0.235,
        (col + 0.005) / 4,
        1 - (row + 0.99) / 13,
        (col + 0.995) / 4,
        1 - (row + 0.01) / 13,
      )
      for (let side of [-1, 1])
        box(0xa6acac, side * (half - 0.18), 2.19, 1.05, 0.042, 0.042, 1.84, 0, 0, -0.53)
    }
    if (!cinema) {
      const upper = bird
        ? ivory
        : num === '10'
          ? 0xffbc05
          : num === '42'
            ? 0xec5592
            : [0xf4ecd6, 0xfaf5ed, 0xd6e1e3, 0xefe4c6, 0xaebfbe][i % 5]
      const floors =
        bird ||
        [
          '6',
          '7',
          '9',
          '10',
          '11',
          '12',
          '14',
          '15',
          '16',
          '17',
          '18',
          '19',
          '20',
          '35',
          '36',
          '43',
          '48',
          '49',
          '50',
          '51',
          '52',
          '53',
        ].includes(num)
          ? 2
          : 1
      const width = w + 0.17
      box(upper, 0, 3.37 + floors * 1.49, 0.038, width, 3 * floors, 0.39)
      if (bird) picture(pots, 0, 3.4, 0.247, width, 5.97)
      box(ivory, 0, 3.48 + floors * 3, 0.146, width, 0.235, 0.41)
      for (let j = 0; j < floors; j++) {
        const center = 4.958 + j * 2.91,
          project = pearl || bird || i % 4 !== 0
        if (project) {
          const bay = Math.min(1.68, w * 0.43)
          box(upper, 0, center, 0.425, bay + 0.49, 2.89, 0.52)
          box(0x253441, 0, center, 0.727, bay, 1.99, 0.09)
          for (const side of [-1, 1]) {
            box(glass, side * (bay / 2 + 0.274), center, 0.526, 0.58, 1.99, 0.07, side * 0.78)
            box(ivory, (side * bay) / 2, center, 0.779, 0.095, 2.25, 0.103)
            box(ivory, side * (bay / 2 + 0.477), center, 0.305, 0.08, 2.34, 0.112)
            box(ivory, 0, center + side * 1.078, 0.758, bay + 0.226, 0.12, 0.19)
          }
          box(ivory, 0, center, 0.786, 0.066, 2.09, 0.077)
          box(ivory, 0, center + 0.099, 0.781, bay, 0.077, 0.101)
        } else {
          for (let x of [-w * 0.24, w * 0.24]) {
            box(glass, x, center, 0.285, w * 0.288, 1.89, 0.08)
            box(ivory, x, center, 0.341, w * 0.28, 0.095, 0.08)
            box(ivory, x, center - 1, 0.31, w * 0.32, 0.112, 0.27)
          }
        }
      }
    }
    if (num === '6' || num === '41' || num === '19' || num === '37' || num === '50') {
      const X = half - 0.16
      box(night, X, 4.63, 0.58, 0.055, 0.066, 1.4)
      box(night, X, 4.38, 1.17, 0.03, 0.53, 0.03)
      shape(orb, 0x336429, X, 4.06, 1.14, 1.02, 0.73, 1.04)
      for (let k = 0; k < 36; k++) {
        const a = k * 2.4
        shape(
          orb,
          [0xff6387, 0xffccca, 0xaa256a, ivory][k % 4],
          X + 0.47 * Math.cos(a),
          4.1 + 0.23 * Math.sin(k * 0.75),
          1.14 + 0.47 * Math.sin(a),
          0.19,
          0.18,
          0.19,
        )
      }
    }
    wall(pt(-half, 0.43), pt(half, 0.43), 3.6)
  })
  surf.datum = null
  decorate(frame, put, b, surf, flag, silk)
  finish()
  surf.finish()
  return root
}
function decorate(frame, put, b, surf, flag, silk) {
  const a = 0.286,
    road = frame(-302.1, 200, a),
    pt = road.pt
  const paving = tilePattern()
  for (let d of [-1, 1]) {
    const v = d * 2.67
    surf.flat(paving, [pt(v, -4), pt(v, -145), pt(5.99 * d, -145), pt(5.99 * d, -4)], 0.126, 1.58)
  }
  const streetName = label('GARDNER STREET', '#fffdf1', '#282727', 'bold 67px Arial', 696, 152)
  frame(-306.5, 196.25, 4.962).box(streetName, -1.32, 3.77, 0.44, 1.86, 0.391, 0.076)
  for (let j = 0; j < 16; j++) {
    const v = -7 - j * 8.52
    for (let k = -9; k <= 9; k++) {
      const u = k * 0.59,
        t = v + 0.22 * u,
        [x, z] = pt(u, t),
        y = relief(x, z) + 5.38 + u * u * 0.032
      const tone = silk[(j + k + 12) % 6]
      b(night, x, y, z, 0.666, 0.019, 0.02, -a - 0.216, u * 0.064)
      put(flag, tone, x, y, z, 0.43, 0.56, 0.79, -a - 0.216, u * 0.064, 0, false)
    }
  }
  for (const [u, v] of [
    [-3.94, -7],
    [3.89, -11],
    [4.08, -36],
    [-4.13, -77],
    [3.97, -80],
    [-3.74, -100],
  ]) {
    const [x, z] = pt(u, v),
      y = relief(x, z)
    wall(pt(u, v - 0.88), pt(u, v + 0.88), 0.93)
    put(pole, night, x, y + 0.53, z, 0.094, 0.79, 0.094)
    put(pole, 0xd6b485, x, y + 0.94, z, 1.22, 0.074, 1.22)
    for (const k of [-1, 1]) {
      put(pole, ivory, x + 0.22 * k, y + 1.057, z, 0.099, 0.154, 0.099)
      put(pole, 0x512a1a, x + 0.22 * k, y + 1.14, z, 0.085, 0.01, 0.085)
    }
    for (const side of [-1, 1]) {
      const [X, Z] = pt(u, v + 0.91 * side)
      put(pole, 0x6d432c, X, y + 0.62, Z, 0.55, 0.11, 0.55)
      b(0x815238, X, y + 0.962, Z + 0.24 * side, 0.57, 0.46, 0.081, -a)
      for (let r of [-1, 1])
        for (let t of [-1, 1]) b(night, X + r * 0.17, y + 0.35, Z + t * 0.17, 0.042, 0.54, 0.042)
    }
  }
  const [x, z, angle] = theatre
  const { box, shape } = frame(x, z, angle)
  box(0x303338, 3.1, 6.34, 0.27, 23, 6.43, 0.74)
  for (let i = 0; i < 80; i++) box(0x212428, -8.18 + i * 0.285, 6.33, 0.722, 0.085, 6.32, 0.167)
  box(night, 3.3, 3.65, 1.01, 22.85, 0.52, 1.92)
  box(0x414249, 3.3, 4.21, 1.91, 22.85, 1.27, 0.179)
  box(
    label('Duke’s  at   KOMEDIA', '#242629', '#ffedd4', '66px Arial'),
    -3.22,
    4.47,
    2.017,
    8.63,
    0.81,
    0.047,
  )
  box(
    label(
      'CINEMA    ·    COMEDY    ·    LIVE MUSIC    ·    FOOD    ·    DRINK',
      '#242629',
      '#ffffff',
      '40px Arial',
      1024,
      64,
    ),
    -3.22,
    3.885,
    2.017,
    8.63,
    0.298,
    0.045,
  )
  const billboard = new T.MeshBasicMaterial({
    map: canvas(1536, 320, (g) => {
      g.fillStyle = '#28282c'
      g.fillRect(0, 0, 1536, 320)
      g.textAlign = 'center'
      g.font = 'bold 295px Arial'
      g.strokeStyle = '#e02d39'
      g.lineWidth = 20
      g.strokeText('KOMEDIA', 768, 265, 1480)
      g.strokeStyle = '#ffedc4'
      g.lineWidth = 4
      g.strokeText('KOMEDIA', 768, 265, 1480)
    }),
  })
  box(billboard, 6.96, 6.96, 0.88, 13.26, 3.18, 0.094)
  const vertical = new T.MeshBasicMaterial({
    map: canvas(124, 850, (g) => {
      g.fillStyle = '#191d25'
      g.fillRect(0, 0, 124, 850)
      g.fillStyle = 'white'
      g.textAlign = 'center'
      g.font = 'bold 116px Arial'
      for (let j = 0; j < 6; j++) g.fillText('CINEMA'[j], 62, 122 + 138 * j)
    }),
  })
  box(vertical, -7.4, 7.08, 1.77, 0.876, 5.34, 0.85)
  for (const side of [-1, 1]) box(vertical, -7.4 + side * 0.445, 7.08, 1.77, 0.87, 5.34, 0.045, Math.PI / 2)
  // Alternating stockings and red shoes on the cinema marquee.
  for (let j = 0; j < 2; j++) {
    const joints = j
      ? [
          [-4.48, 4.78],
          [-4.31, 6.76],
          [-4.31, 8.87],
        ]
      : [
          [-5.48, 4.78],
          [-5.96, 6.93],
          [-6.96, 5.82],
        ]
    for (let i = 0; i < 2; i++) {
      const [u, h] = joints[i],
        [U, H] = joints[i + 1],
        n = 8,
        rot = -Math.atan2(U - u, H - h)
      for (let k = 0; k < n; k++) {
        const r = (k + 0.5) / n,
          w = 0.54 - 0.037 * i - 0.11 * r
        shape(
          pole,
          k % 2 ? ivory : red,
          u + (U - u) * r,
          h + (H - h) * r,
          1.57,
          w,
          Math.hypot(U - u, H - h) / n + 0.014,
          w,
          0,
          rot,
        )
      }
      shape(orb, ivory, U, H, 1.57, 0.426, 0.405, 0.426)
    }
    const [u, h] = joints[2]
    shape(orb, red, u - 0.145, h, 1.63, 0.73, 0.391, 0.547, 0, j ? 0.21 : -0.55)
  }
}
export function gardner(scene, panels) {
  let district
  return ({ x, z }) => {
    const near = Math.hypot(x + 280, z - 135) < (mobile ? 338 : 750)
    if (near && !district) district = build(scene, panels)
    if (district) district.visible = near
  }
}
