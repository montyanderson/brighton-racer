import { evening } from './daylight.js'
import { illuminated } from './illumination.js'
import * as T from 'three'
import { canvas, tau, mesh } from './art.js'

// Local UV units are metres. Courses wrap at the same pitch across corners.
const surfaceCache = new Map()
export function surface(type) {
  if (surfaceCache.has(type)) return surfaceCache.get(type)
  const map = canvas(1536, 1536, (g) => {
    g.scale(1.5, 1.5)
    let seed = 19
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    const brick = type === 'brick',
      slate = type === 'roof'
    g.fillStyle = brick ? '#c1b8ab' : slate ? '#4e4c50' : '#dedcd8'
    g.fillRect(0, 0, 1024, 1024)
    if (brick || slate) {
      const w = slate ? 64 : 1024 / 17,
        h = slate ? 42.667 : 1024 / 51
      for (let j = 0; j < 1024 / h; j++)
        for (let i = -1; i < 1024 / w; i++) {
          let x = w * (i + (j % 2) * 0.5),
            y = h * j,
            c = 150 + random() * 91
          g.fillStyle = 'rgb(' + c + ',' + (c - random() * 10) + ',' + (c - random() * 22) + ')'
          g.fillRect(x, y, w - 1.9, h - 1.6)
          g.fillStyle = '#19171850'
          g.fillRect(x, y, w - 1, 2)
          g.fillStyle = '#ffeecc63'
          g.fillRect(x, y + h - 3, w - 2, 1.4)
          for (let k = 0; k < 8; k++) {
            g.fillStyle = random() < 0.64 ? '#24171019' : '#fffbe723'
            g.fillRect(x + random() * w, y + random() * h, random() * 17, random() * 4)
          }
        }
    }
    for (let i = 0; i < 200; i++) {
      g.fillStyle = random() < 0.5 ? '#110d0809' : '#fff8f107'
      g.fillRect(random() * 1024, random() * 1024, random() * 47, random() * 380)
    }
    for (let i = 0; i < 82000; i++) {
      g.fillStyle = random() > 0.52 ? '#1f180f20' : '#fff4e920'
      g.fillRect(random() * 1024, random() * 1024, 1 + random() * 4, 1 + random() * 2)
    }
  })
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 16
  const material = new T.MeshStandardMaterial({
    map,
    bumpMap: map,
    bumpScale: type === 'brick' ? 0.017 : 0.006,
    roughness: 0.88,
    side: T.DoubleSide,
    vertexColors: true,
  })
  // Keep the weathering in facade space and the courses in metre UVs.
  // This adds ground stains without darkening soffits on the upper floors.
  if (type !== 'roof') {
    material.userData.courses = 3.8
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        float height=vMapUv.y*3.8;
        float drip=texture2D(map,vMapUv*vec2(2.1,.23)).g;
        float damp=1.-smoothstep(-.18,.74+drip*.46,height);
        diffuseColor.rgb*=mix(vec3(1.),vec3(.43,.41,.39),damp);
      `,
      )
    }
  }
  if (type !== 'roof') illuminated(material)
  surfaceCache.set(type, material)
  return material
}
const glassTypes = [
  'sash',
  'metal',
  'factory',
  'ribbon',
  'arch',
  'lancet',
  'glass',
  'door',
  'utility',
  'twin',
  'white',
  'number',
]
export function apertures() {
  // Separate glass, recess, lintel, curtains and joinery. Each column has
  // multiple different reflections and room treatments, including unlit rooms.
  const map = canvas(4096, 4096, (g) => {
    g.scale(4 / 3, 4 / 3)
    for (let n = 0; n < 12; n++)
      for (let j = 0; j < 8; j++) {
        g.save()
        g.translate(n * 256, j * 384)
        const k = glassTypes[n],
          arch = k === 'arch' || k === 'lancet',
          door = k === 'door'
        let frame = ['sash', 'arch', 'white', 'twin'].includes(k)
          ? '#e1dcd0'
          : k === 'factory'
            ? '#404440'
            : '#24292a'
        if (k === 'number') {
          g.fillStyle = '#e0bb8a'
          g.font = '900 240px Georgia'
          g.textAlign = 'center'
          g.fillText(String(1 + (j % 3)), 128, 269)
          g.restore()
          continue
        }
        const opening = () => {
          g.beginPath()
          if (arch) {
            g.moveTo(16, 364)
            g.lineTo(16, 140)
            if (k === 'lancet') {
              g.quadraticCurveTo(24, 63, 128, 13)
              g.quadraticCurveTo(232, 63, 240, 140)
            } else g.arc(128, 140, 112, Math.PI, tau)
            g.lineTo(240, 364)
          } else g.rect(16, 18, 224, 346)
          g.closePath()
        }
        opening()
        g.strokeStyle = '#211911'
        g.lineWidth = 26
        g.stroke()
        if (arch) {
          g.strokeStyle = '#cfb592'
          g.lineWidth = 23
          g.stroke()
        }
        g.clip()
        g.fillStyle = '#37302d'
        g.fillRect(0, 0, 256, 384)
        if (door || k === 'utility') {
          g.fillStyle = [
            '#39493e',
            '#322528',
            '#294250',
            '#60382a',
            '#1d2a2f',
            '#51322e',
            '#242326',
            '#4b4238',
          ][j]
          g.fillRect(26, 33, 204, 328)
          g.strokeStyle = '#120f11'
          g.lineWidth = 4
          if (door) {
            for (let m = 0; m < 2; m++)
              for (let b = 0; b < 3; b++) {
                g.strokeRect(41 + m * 94, 108 + b * 80, 77, 67)
                g.fillStyle = '#ffffff18'
                g.fillRect(43 + m * 94, 109 + b * 80, 7, 64)
              }
            g.fillStyle = '#657780'
            g.fillRect(40, 45, 175, 45)
            g.fillStyle = '#c9a45a'
            g.fillRect(95, 205, 66, 9)
            g.fillRect(202, 185, 10, 18)
          } else for (let y = 37; y < 365; y += 9) g.strokeRect(25, y, 210, 1)
        } else {
          const grad = g.createLinearGradient(32, 21, 88, 361)
          grad.addColorStop(
            0,
            ['#526774', '#76909e', '#364859', '#586474', '#686d73', '#8395a2', '#7b7970', '#647684'][j],
          )
          grad.addColorStop(0.49, '#36404a')
          grad.addColorStop(1, '#1a1b1d')
          g.fillStyle = grad
          g.fillRect(23, 27, 210, 337)
          // Reflected neighbouring cornices, stacks and sky slivers.
          for (let m = 0; m < 6; m++) {
            let y = 113 + Math.sin(j + 1.3 * m) * 36 + m * 7
            g.fillStyle = '#19191895'
            g.fillRect(m * 46, y, 47, 280)
            g.fillRect(m * 46 + 6, y - 20, 7, 23)
            for (let h = y + 13; h < 355; h += 42) {
              g.fillStyle = '#98a2a637'
              g.fillRect(m * 46 + 6, h, 9, 19)
              g.fillRect(m * 46 + 25, h, 9, 19)
            }
          }
          if (k === 'sash' && (j === 2 || j === 6)) {
            // Net curtains drawn across a sash, behind its glazing bars.
            for (let px = 23; px < 233; px++) {
              const fold = 0.52 + 0.1 * Math.cos(px * 0.32) + 0.08 * Math.sin(px * 0.087)
              g.fillStyle = 'rgba(229,226,221,' + fold + ')'
              g.fillRect(px, 28, 1, 329)
            }
            g.fillStyle = '#e7e2d997'
            g.fillRect(24, 333, 210, 6)
          } else if (j % 3 === 1) {
            g.fillStyle = '#baa99292'
            g.fillRect(25, 30, 207, 117 + j * 14)
            for (let h = 37; h < 145 + j * 14; h += 7) {
              g.fillStyle = '#3d353262'
              g.fillRect(25, h, 207, 2)
            }
          } else if (j % 3 === 2) {
            for (let i = 0; i < 13; i++) {
              g.fillStyle = i % 2 ? '#decdb447' : '#e5d4b96c'
              g.fillRect(i * 5 + 23, 33, 5, 323)
              g.fillRect(230 - i * 4, 33, 4, 323)
            }
          }
          g.fillStyle = '#13101365'
          g.fillRect(16, 21, 24, 355)
          g.fillRect(21, 21, 210, 32)
          g.strokeStyle = frame
          g.lineWidth = 10
          opening()
          g.stroke()
          const cols = { glass: 2, factory: 6, ribbon: 4, metal: 2, twin: 2, arch: 3, lancet: 3 }[k] || 3
          const rows = { glass: 1, factory: 5, ribbon: 2, metal: 2, twin: 2, lancet: 6 }[k] || 4
          g.fillStyle = frame
          for (let m = 1; m < cols; m++)
            g.fillRect(15 + (224 * m) / cols, 16, k === 'twin' ? 13 : cols === 2 ? 7 : 3, 348)
          for (let m = 1; m < rows; m++) g.fillRect(16, 20 + (344 * m) / rows, 224, m === rows / 2 ? 9 : 3)
          if (k === 'twin') g.fillRect(16, 98, 224, 6)
        }
        g.restore()
      }
  })
  const mat = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.46 })
  mat.userData.rooms = true
  // Mask the frame and door columns before adding reflected light. A grazing
  // view picks up more of the sky, even in shadow and on the mobile renderer.
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.night = evening.night
    shader.uniforms.dusk = evening.dusk
    shader.vertexShader =
      'attribute float room; varying float roomKey;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nroomKey=room;')
    shader.fragmentShader = 'uniform float night,dusk; varying float roomKey;\n' + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float col=floor(vMapUv.x*12.);
      vec2 pane=fract(vMapUv*vec2(12.,8.));
      float glazing=(1.-step(6.5,col)+step(8.5,col))*(1.-smoothstep(.095,.285,diffuseColor.g));
      glazing*=smoothstep(.065,.14,min(pane.x,1.-pane.x))*smoothstep(.044,.113,min(pane.y,1.-pane.y));
      vec3 eye=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
      float fresnel=pow(1.-max(dot(eye,normal),0.),3.);
      float roof=.23+.061*floor(1.7*sin(16.*ray.x+21.*ray.z));
      vec3 sky=mix(vec3(.044,.060,.081),vec3(.49,.69,.89),smoothstep(roof-.03,roof+.03,ray.y));
      sky=mix(sky,sky*vec3(1.,.65,.51),dusk);
      outgoingLight+=sky*glazing*(.154+.46*fresnel)*(1.-night*.848);
      float lit=step(.973-.136*dusk-.251*night,roomKey);
      float bulbs=.185+.586*night+.165*dusk;
      vec3 warmth=mix(vec3(1.,.42,.101),vec3(1.,.77,.483),fract(roomKey*18.3));
      float glow=(.73+min(.49,3.16*diffuseColor.g))*(.39+.74*pane.y);
      outgoingLight+=warmth*glazing*lit*glow*bulbs;
      #include <opaque_fragment>
    `,
    )
  }
  return mat
}
