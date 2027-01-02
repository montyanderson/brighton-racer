import * as T from 'three'
import { canvas } from './art.js'
import { illuminated } from './illumination.js'
import { roadGrain } from './streetFinish.js'

// Hand-drawn wave, shell and gull motif. The markings are in metres,
// independent of the selected texture resolution.
function courtArt(g, w, h) {
  g.translate(w * 0.5, h * 0.5)
  g.scale(w / 16.5, h / 30)
  g.rotate(-Math.PI / 2)
  function line(d, color = '#fffefa', width = 0.067) {
    g.lineWidth = width
    g.strokeStyle = color
    g.stroke(new Path2D(d))
  }
  function shape(d, color) {
    g.fillStyle = color
    g.fill(new Path2D(d))
  }
  function disk(x, y, r, fill) {
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fillStyle = fill
    g.fill()
  }
  const sea = g.createLinearGradient(-5, 8, 6, -8)
  sea.addColorStop(0, '#175fae')
  sea.addColorStop(0.58, '#159bd9')
  sea.addColorStop(1, '#2ebadd')
  g.fillStyle = sea
  g.fillRect(-16, -9, 32, 18)
  g.save()
  g.beginPath()
  g.rect(-14, -7.5, 28, 15)
  g.clip()
  // White water curls behind the shooting arc. Fine strokes give the
  // edges of the wave a different scale from the wide bands of colour.
  for (let j = 0; j < 2; j++) {
    g.rotate(Math.PI * j)
    shape('M-14 -10 H12 Q10 -2 4 -2 Q7 -7 -7 -3 T-14 1Z', '#e7769f')
    shape('M-13 -9 H12 Q11 0 3.87 -1.38 C7 -1.4 6 -4 4 -4.12 Q9 -10 -11 .67Z', '#f9adc1')
    for (let k = 0; k < 8; k++) {
      g.save()
      g.translate(k * 0.48 - 0.65, -k * 0.47)
      line(
        'M-12 -.3 C-6 -4.6 -5.4 -.8 2.62 -5.25 Q6.42 -7.65 11.75 -3.86',
        k % 2 ? '#fee1d4' : '#d85283',
        k % 3 ? 0.105 : 0.187,
      )
      g.restore()
    }
    for (let k = 0; k < 16; k++) {
      const q = k * 0.47
      disk(
        3.82 + Math.sin(q) * 0.71 + Math.cos(2.83 * q) * 0.553,
        -1.526 + Math.cos(q) * 0.331,
        0.033 + (k % 4) * 0.037,
        '#fceadc',
      )
    }
  }
  g.restore()
  // The corner line is 0.9 m from the sideline and tangent to the
  // 6.75 m arc. Use the same centre as the steel ring.
  const end = 12.425 - Math.sqrt(6.75 ** 2 - 6.6 ** 2)
  for (let j = 0; j < 2; j++) {
    g.save()
    if (j) g.rotate(Math.PI)
    const path = 'M14 -6.6 H' + end + ' A6.75 6.75 0 0 0 ' + end + ' 6.6 H14'
    shape(path + 'Z', '#ed548b')
    line(path)
    const paint = 'M14 -2.45 H8.2 V-1.8 A1.8 1.8 0 0 0 8.2 1.8 V2.45 H14'
    shape(paint + 'Z', '#21a7de')
    line(paint)
    line('M8.2 -2.45 V2.45')
    g.setLineDash([0.33, 0.3])
    line('M8.2 -1.8 A1.8 1.8 0 0 1 8.2 1.8')
    g.setLineDash([])
    line('M12.91 -1.25 H12.425 A1.25 1.25 0 0 0 12.425 1.25 H12.91', '#fffefa', 0.056)
    for (const t of [-1, 1])
      for (const d of [9.38, 10.16, 11.08, 12.248]) {
        g.fillStyle = 'white'
        g.fillRect(d, t * 2.421, 0.053, t * 0.213)
      }
    g.restore()
  }
  line('M-14 -7.5 H14 V7.5 H-14 Z M0 -7.76 V-2.613 M0 2.613 V7.76')
  // A basketball over the waves in the centre circle.
  disk(0, 0, 1.86, '#fef0da')
  disk(0, 0, 1.779, '#093759')
  disk(0, 0, 1.494, '#ff7c96')
  g.save()
  g.rotate(-0.411)
  for (const p of [
    'M-1.52 0 Q0 -.45 1.52 0',
    'M0 -1.52 Q.68 0 0 1.52',
    'M-1 -1.18 Q.21 .26 -1 1.18',
    'M1.19 -.962 Q.41 -.1 1.19 .962',
  ])
    line(p, '#0a3453', 0.092)
  g.restore()
  shape(
    'M-1.79 .03 Q-.74 -.86 .09 -.069 Q.91 -.655 1.852 -.096 Q.78 -.349 .066 .559 Q-.674 -.454 -1.79 .03Z',
    '#fffae7',
  )
  for (const word of ['BRIGHTON', 'BEACH COURT']) {
    g.save()
    g.fillStyle = '#fffcf2'
    g.font = '900 .46px Arial'
    g.textAlign = 'center'
    g.rotate(-0.116 * (word.length - 1))
    for (const l of word) {
      g.fillText(l, 0, -2.038, 0.4)
      g.rotate(0.232)
    }
    g.restore()
    g.rotate(Math.PI)
  }
}

export function courtPaint() {
  const map = canvas(1122, 2040, courtArt)
  const surface = new T.MeshStandardMaterial({ map, roughness: 0.773 })
  surface.customProgramCacheKey = () => 'court-acrylic'
  surface.onBeforeCompile = (s) => {
    s.uniforms.roadNoise = { value: roadGrain() }
    s.fragmentShader =
      'uniform sampler2D roadNoise;\n' +
      s.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
     #include <roughnessmap_fragment>
     float grit=texture2D(roadNoise,litPosition.xz*.42).g;
     diffuseColor.rgb*=(.704+2.29*grit)*(1.-wetSky*.24);
     roughnessFactor=clamp(.855-.501*grit-.363*wetSky,.135,.9);
   `,
      )
  }
  surface.userData.local = true
  return illuminated(surface)
}
