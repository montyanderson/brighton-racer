import * as T from 'three'
import { canvas } from './art.js'
import { frame } from './masonry.js'
import { evening } from './daylight.js'
import { mobile, safe } from './device.js'

// A single instanced quad per glazing unit. A constant seed for each
// bay varies its blinds, reflected sky and light level without CPU updates.
export const face = new T.PlaneGeometry()
const panes = new Map()
export function glazed(kind = 0) {
  if (!panes.has(kind)) {
    const map = canvas(256, 288, (g, w, h) => {
      const paint = g.createLinearGradient(0, 0, 0, h)
      const row = [
        ['#7494a8', '#3d5768', '#6d8490', '#354a57'],
        ['#adc8cc', '#628c97', '#3b6475', '#839fa1'],
        ['#7598b1', '#1f3c58', '#325377', '#283f57'],
        ['#96887a', '#4c4540', '#302e2c', '#514c43'],
      ][kind]
      for (let i = 0; i < 4; i++) paint.addColorStop([0, 0.48, 0.741, 1][i], row[i])
      g.fillStyle = paint
      g.fillRect(0, 0, w, h)
      g.fillStyle = '#1023313c'
      g.beginPath()
      g.moveTo(0, h)
      for (let j = 0; j < 27; j++) {
        const x = j * 10
        g.lineTo(x, h * (0.647 + 0.057 * Math.sin(x * 0.082) + 0.023 * Math.cos(j * 1.73)))
      }
      g.lineTo(w, h)
      g.fill()
      g.strokeStyle = '#1f313d'
      g.lineWidth = 10
      g.strokeRect(0, 0, w, h)
      g.strokeStyle = '#cad8dd8a'
      g.lineWidth = 2
      g.strokeRect(6, 6, w - 12, h - 12)
      if (kind !== 3) {
        g.fillStyle = '#0d202b99'
        g.fillRect(0, 58, w, 4)
        g.fillStyle = '#fff6'
        g.fillRect(0, 62, w, 1.5)
      }
      const shade = g.createLinearGradient(0, 0, 0, h * 0.135)
      shade.addColorStop(0, '#0009')
      shade.addColorStop(1, '#0000')
      g.fillStyle = shade
      g.fillRect(0, 0, w, h * 0.135)
    })
    const m = new T.MeshStandardMaterial({ map, metalness: 0.17, roughness: 0.28 })
    m.onBeforeCompile = (shader) => {
      shader.uniforms.streetLights = evening.lamps
      shader.vertexShader =
        'varying vec2 baySeed;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
     #include <project_vertex>
     #ifdef USE_INSTANCING
       vec3 panelId=instanceMatrix[3].xyz;
       baySeed=fract(.1031*panelId.xy+.271*panelId.yz+.1953*panelId.zx);
       baySeed=fract((baySeed+.17)*(baySeed.yx+3.073)*23.);
     #else
       baySeed=vec2(.13,.84);
     #endif
   `,
        )
      shader.fragmentShader =
        'varying vec2 baySeed;\nuniform float streetLights;\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
    float shade=step(1.-baySeed.y*baySeed.y*.7,vMapUv.y);
    float strip=smoothstep(.75,.86,vMapUv.y)*(1.-smoothstep(.86,.907,vMapUv.y));
    vec3 tone=mix(vec3(1.,.73,.41),vec3(.79,.92,1.),baySeed.y);
    outgoingLight*=.74+.476*baySeed.x;
    outgoingLight+=shade*.084*vec3(1.,.97,.88);
    outgoingLight+=streetLights*step(.54,baySeed.x)*(strip*.417+.392)*tone*min(vec3(1.),diffuseColor.rgb*8.);
    #include <opaque_fragment>
   `,
        )
    }
    panes.set(kind, m)
  }
  return panes.get(kind)
}
export function curtain(f, x, y, z, w, h, cols, rows = 1, colour = 0xbfc9c6, kind = 0, depth = 0.113) {
  const pitch = w / cols,
    step = h / rows
  const b = f.b
  b(0x203745, x, y, z, w, h, 0.095, 0, 0, 0, false)
  const l = x - w * 0.5,
    base = y - h * 0.5
  for (let j = 0; j < cols; j++) {
    const X = l + pitch * (j + 0.5)
    for (let i = 0; i < rows; i++)
      f.put(
        face,
        glazed(kind),
        X,
        base + step * (i + 0.5),
        z + 0.058,
        pitch - 0.049,
        step - 0.049,
        1,
        0,
        0,
        0,
        false,
      )
  }
  for (let i = 0; i <= rows; i++)
    b(colour, x, base + i * step, z + 0.067, w + 0.083, i === 0 || i === rows ? 0.141 : 0.086, depth + 0.041)
  if (!safe || cols < 13)
    for (let j = 0; j <= cols; j++)
      b(colour, l + j * pitch, y, z + 0.076, j % 4 === 0 ? 0.117 : 0.062, h, depth)
}
// Recessed room bays. The sunlit lip projects a shadow across the reveal.
export function bays(f, x, y, z, width, h, count, colour = 0xd9d9d3, kind = 0, pop = false) {
  const pitch = width / count,
    w = pitch * 0.667
  for (let j = 0; j < count; j++) {
    const X = x + (j + 0.5 - count / 2) * pitch,
      depth = pop && j % 2 ? 0.528 : 0.09
    if (!safe || pop) f.b(pop ? 0x365259 : 0x283444, X, y, z + depth * 0.413, w + 0.146, h + 0.121, depth)
    f.put(face, glazed(kind), X, y, z + depth + 0.027, w, h, 1, 0, 0, 0, false)
    if (!mobile || pop) f.b(colour, X, y - h * 0.5 - 0.091, z + depth * 0.55, w + 0.256, 0.118, depth + 0.335)
    if (!mobile) f.b(0x233039, X + w * 0.156, y, z + depth + 0.049, 0.051, h, 0.069)
  }
}
export function panel(f, m, x, y, z, w, h, a = 0) {
  f.put(face, m, x, y, z, w, h, 1, a, 0, 0, false)
}
export function side(f, x, z, sign = 1) {
  return frame(f, x, z, sign * Math.PI * 0.5)
}
