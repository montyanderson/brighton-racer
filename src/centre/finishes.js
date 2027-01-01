import * as T from 'three'
import { canvas } from '../art.js'
import { paintMark } from '../frontage.js'

// Small reusable samples. The game scales all of these canvases on phones.
export const strip = new T.MeshBasicMaterial({ color: 0xffedc0 })
let finishes
const fonts = {
  heavy: '900 66px Arial',
  line: '500 67px Arial',
  spaced: '500 71px Georgia,serif',
  elegant: 'bold 67px Georgia,serif',
}
const signs = [
  ['presuming', 'PRESUMING ED’S', '#161619', '#fff9eb', 'elegant'],
  ['venue', 'BAR · CAFE · VENUE', '#161619', '#fff9eb', 'elegant'],
  ['vault', 'THE VAULT', '#151b1d', '#d0b57e', 'spaced'],
  ['espresso', 'COFFEE    &    COCKTAILS', '#182322', '#f7e5ca', 'elegant'],
  ['library', 'Jubilee Library', '#20475c', '#fffaec', 'spaced'],
  ['window', 'Library', '#45657c', '#dadbce', 'elegant'],
  ['returns', 'RETURNS', '#164351', '#f9f3db'],
  ['desk', 'INFORMATION', '#25484d', '#f2f0e5'],
  ['fiction', 'Fiction', '#a85732', '#fff5e0', 'elegant'],
  ['brighton', 'Local history', '#27403d', '#f7e8d2', 'elegant'],
  ['waterstones', 'WATERSTONES', '#27262a', '#fff9e9', 'spaced'],
  ['cafe', 'BOOKS    CAFÉ', '#27262a', '#fff9e9', 'spaced'],
  ['new', 'NEW FICTION', '#27262a', '#f9d2a0', 'spaced'],
  ['maxx', 'TK Maxx', '#bc1a28', '#ffffff', 'heavy'],
  ['fitting', 'FITTING ROOMS', '#282528', '#f9f3eb'],
  ['tills', 'PAY HERE', '#bd1722', '#ffffff', 'heavy'],
  ['mobile', 'MOBILE TECH', '#15161b', '#fcfcfa', 'heavy'],
  ['market', 'MARKET', '#163429', '#f8edcf', 'elegant'],
  ['inn', 'INN', '#163429', '#f8edcf', 'elegant'],
  ['the', 'THE', '#163429', '#f8edcf', 'elegant'],
  ['knoops', 'K N O O P S', '#19191d', '#ffffff'],
  ['number', '42', '#19191d', '#fcf7e2', 'spaced'],
  ['pizza', 'PIZZAEXPRESS', '#1e2024', '#fcfcfc'],
  ['burton', 'B U R T O N', '#beb29b', '#7a6e5b', 'elegant'],
  ['children', 'Children', '#8c3b33', '#ffead9', 'elegant'],
  ['council', 'Brighton & Hove', '#ffe9c8', '#1e4159', 'elegant'],
  ['home', 'HOME', '#352732', '#ffffff', 'heavy'],
  ['clothing', 'WOMEN', '#352732', '#ffffff', 'heavy'],
  ['hotel', 'numa', '#292825', '#f7e8c0', 'elegant'],
  ['rudys', 'R U D Y ’ S', '#f7f2e0', '#202623', 'elegant'],
  ['laine', 'North Laine Café', '#163934', '#fffadc', 'elegant'],
  ['napoli', 'PIZZA NAPOLETANA', '#1c2725', '#ece5ce', 'spaced'],
  ['moss', 'M O S S', '#777876', '#fffefd'],
  ['size', 'size?', '#19191d', '#ff9637', 'heavy'],
  ['sale', 'SALE', '#bd192a', '#fffdef', 'heavy'],
  ['pub', 'THE MARKET INN', '#28362d', '#f7e9c5', 'spaced'],
  ['engrave', 'INSCRIPTIONS', '#a8111b', '#fff2db', 'elegant'],
  ['jewellery', 'JEWELLERY REPAIRS', '#ad111e', '#ffedd3', 'spaced'],
  ['choc', 'KNOOPS', '#19191d', '#fffefe'],
  ['mens', 'MEN', '#352732', '#ffffff', 'heavy'],
]
function print() {
  const rows = Math.ceil(signs.length / 2),
    coords = {}
  const map = canvas(1024, rows * 88, (ctx) => {
    for (const [i, [id, text, bg, ink, kind]] of signs.entries()) {
      const x = (i % 2) * 512,
        y = Math.floor(i / 2) * 88
      ctx.fillStyle = bg
      ctx.fillRect(x, y, 512, 88)
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = ink
      ctx.font = fonts[kind] || fonts.line
      // Crop narrow lettering to the ink, including the small house number.
      const span = Math.min(494, ctx.measureText(text).width + 16)
      ctx.fillText(text, x + 256, y + 47, 484)
      const crop = ['number', 'inn', 'the', 'size', 'choc', 'market'].includes(id) ? (512 - span) * 0.5 : 4
      coords[id] = [
        (x + crop) / 1024,
        1 - (y + 84) / (88 * rows),
        (x + 512 - crop) / 1024,
        1 - (y + 4) / (88 * rows),
      ]
    }
  })
  const identities = {
    maxx: 'TK Maxx',
    waterstones: 'Waterstones',
    presuming: "Presuming Ed's",
    pizza: 'PizzaExpress',
    moss: 'Moss',
    knoops: 'Knoops Chocolate',
    choc: 'Knoops Chocolate',
    size: 'size?',
    rudys: "Rudy's Pizza Napoletana",
    hotel: 'Numa Brighton Pavilion',
    pub: 'The Market Inn',
  }
  for (const [i, [id, , board]] of signs.entries()) {
    const name = identities[id]
    if (!name) continue
    const [u, , end] = coords[id]
    const x = (i % 2) * 512
    const y = Math.floor(i / 2) * 88
    paintMark(name, map.image.getContext('2d'), map, board, x + 256, y + 44, (end - u) * 1024, 78)
  }
  const letters = new T.MeshBasicMaterial({ map })
  letters.userData.floor = true
  return { coords, letters }
}
function sample(w, h, draw, glow = 0) {
  const map = canvas(w, h, draw)
  map.wrapS = map.wrapT = T.RepeatWrapping
  return new T.MeshLambertMaterial({
    map,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: glow,
    side: T.DoubleSide,
  })
}
export function fittings() {
  if (finishes) return finishes
  let seed = 37
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const ceramic = sample(512, 512, (g) => {
    g.fillStyle = '#0d1723'
    g.fillRect(0, 0, 512, 512)
    const palette = ['#243343', '#253849', '#263849', '#344352', '#273443', '#263442', '#2f3d4a', '#233042']
    for (let j = 0; j < 16; j++)
      for (let i = 0; i < 8; i++) {
        const x = i * 64,
          y = 32 * j
        g.fillStyle = palette[Math.floor(random() * palette.length)]
        g.fillRect(x + 1, y + 1, 63, 31)
        g.fillStyle = '#8fd7ff45'
        g.fillRect(x + 1, y + 1, 62, 1)
        g.fillStyle = '#05081369'
        g.fillRect(x + 1, y + 30, 61, 2)
        for (let n = 0; n < 12; n++) {
          g.fillStyle = random() > 0.5 ? '#7aabd81c' : '#070b1917'
          g.fillRect(x + 4 + random() * 40, y + 3 + random() * 23, random() * 18, 1 + random() * 3)
        }
      }
  })
  const ash = sample(
    256,
    256,
    (g) => {
      g.fillStyle = '#644831'
      g.fillRect(0, 0, 256, 256)
      for (let x = 0; x < 256; x += 32) {
        g.fillStyle = ['#ac8259', '#b58960', '#c4996a', '#bc8e5e'][Math.floor(random() * 4)]
        g.fillRect(x + 1, 1, 31, 255)
        for (let j = 0; j < 65; j++) {
          g.fillStyle = random() > 0.55 ? '#ffffeb19' : '#33190914'
          g.fillRect(x + random() * 31, random() * 256, random() * 2, random() * 112)
        }
      }
    },
    0.14,
  )
  const paving = sample(512, 512, (g) => {
    g.fillStyle = '#777670'
    g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 32; j++) {
        g.fillStyle = ['#bbb5a8', '#b8afa2', '#b6b0a7', '#c2bbae'][Math.floor(random() * 4)]
        g.fillRect(i * 64 + 1, j * 16 + 1, 63, 15)
      }
    for (let i = 0; i < 6000; i++) {
      g.fillStyle = random() < 0.5 ? '#37271f1f' : '#ffffed18'
      g.fillRect(random() * 512, random() * 512, 1 + random() * 4, 2)
    }
  })
  const clay = sample(384, 384, (g) => {
    const tones = ['#a7735f', '#aa7561', '#986854', '#b7876d', '#b27c65', '#9c6752']
    g.fillStyle = '#755744'
    g.fillRect(0, 0, 384, 384)
    for (let row = 0; row < 24; row++)
      for (let i = -1; i < 12; i++) {
        const x = i * 32 + (row % 2) * 16,
          y = row * 16
        g.fillStyle = tones[Math.floor(random() * tones.length)]
        g.fillRect(x + 1, y + 1, 31, 15)
        g.fillStyle = '#f3c8924d'
        g.fillRect(x + 2, y + 1, 29, 1.2)
        g.fillStyle = '#431e1849'
        g.fillRect(x + 2, y + 14, 29, 1.6)
        for (let j = 0; j < 15; j++) {
          g.fillStyle = j % 2 ? '#ffe5b029' : '#35191328'
          g.fillRect(x + random() * 29, y + random() * 14, 1.2 + random() * 4, 1.6)
        }
      }
  })
  const shelves = sample(
    1024,
    512,
    (g) => {
      const jackets = [
        '#8a3530',
        '#eed18e',
        '#555748',
        '#314d60',
        '#d1553d',
        '#1d2731',
        '#303f32',
        '#e2dbc4',
        '#59697d',
        '#d59732',
        '#b57e72',
        '#c2d3bc',
      ]
      g.fillStyle = '#271810'
      g.fillRect(0, 0, 1024, 512)
      for (let j = 0; j < 5; j++) {
        const y = 102 * (j + 1) - 8
        for (let x = 0; x < 1024; ) {
          const h = 51 + random() * 40,
            w = 6 + random() * 13
          g.fillStyle = jackets[Math.floor(random() * jackets.length)]
          g.fillRect(x, y - h, w - 1, h)
          g.fillStyle = '#fff5ce52'
          g.fillRect(x + 1, y - h, 1.35, h)
          g.fillStyle = '#1e0a144e'
          g.fillRect(x + w * 0.72, y - h, w * 0.26, h)
          g.fillStyle = random() < 0.65 ? '#fff4cbcc' : '#0c1533bc'
          g.fillRect(x + w * 0.25, y - h + 5, w * 0.48, 2)
          g.fillRect(x + w * 0.3, y - h + 11, w * 0.3, random() * 24)
          if (random() > 0.43) g.fillRect(x + w * 0.2, y - 14, w * 0.55, 6)
          x += w
        }
        g.fillStyle = '#a97645'
        g.fillRect(0, y, 1024, 7)
        g.fillStyle = '#ddb577'
        g.fillRect(0, y, 1024, 1)
        g.fillStyle = '#1509115a'
        g.fillRect(0, y - 9, 1024, 9)
      }
    },
    0.32,
  )
  // The fan heads have little direct sunlight. Bake the change from the
  // shadow around each column to reflected light at the edges in their UVs.
  const soffit = sample(
    256,
    128,
    (g) => {
      const gradient = g.createLinearGradient(0, 0, 0, 128)
      gradient.addColorStop(0, '#beb6a5')
      gradient.addColorStop(0.61, '#e8dfd1')
      gradient.addColorStop(0.88, '#bcb6ad')
      gradient.addColorStop(1, '#625e56')
      g.fillStyle = gradient
      g.fillRect(0, 0, 256, 128)
      for (let x = 0; x < 256; x += 64) {
        g.fillStyle = x % 128 ? '#3d332727' : '#e2ffe00c'
        g.fillRect(x, 0, 64, 128)
        g.fillStyle = '#3629253d'
        g.fillRect(x, 0, 1, 128)
      }
    },
    0.12,
  )
  finishes = { ceramic, clay, ash, shelves, soffit, paving, strip, ...print() }
  return finishes
}
