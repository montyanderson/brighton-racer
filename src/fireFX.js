import * as T from 'three'
import { canvas, mesh, group, orb, pole, scenery } from './art.js'
import { mobile, safe } from './device.js'

export function glowTexture() {
  return canvas(96, 96, (ctx, w, h) => {
    const glow = ctx.createRadialGradient(48, 48, 0, 48, 48, 48)
    for (const [d, a] of [
      [0, 1],
      [0.12, 0.88],
      [0.32, 0.45],
      [0.64, 0.151],
      [1, 0],
    ])
      glow.addColorStop(d, 'rgba(255,255,255,' + a + ')')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)
  })
}

function debris(parent) {
  const rubber = new T.TorusGeometry(0.34, 0.116, safe ? 5 : 9, mobile ? 13 : 23)
  const load = {}
  for (const kind of ['timber', 'bins', 'tyres']) {
    load[kind] = [-1, 0, 1].map((column, i) => {
      const root = group(parent)
      const { put, b, finish } = scenery(root, true)
      const soot = 0x302e2b
      root.rotation.y = column * 0.236
      if (kind === 'tyres') {
        const n = [5, 3, 4][i]
        for (let j = 0; j < n; j++) {
          put(
            rubber,
            j % 2 ? 0x292725 : 0x1e2226,
            0.033 * Math.sin(j * 13),
            0.116 + 0.205 * j,
            0,
            1,
            1,
            1,
            0,
            0,
            Math.PI / 2,
          )
          for (const s of [-1, 1]) put(pole, soot, 0, 0.12 + j * 0.205 + s * 0.047, 0, 0.902, 0.041, 0.902)
        }
      } else if (kind === 'bins') {
        b(0x234638, 0, 0.577, 0, 1.321, 0.926, 0.874)
        b(0x1d2e29, 0, 1.073, 0, 1.422, 0.156, 0.974)
        b(0x4a6550, 0, 1.354, -0.29, 1.374, 0.114, 0.905, 0, 0, -0.71)
        b(0x173727, 0, 0.385, 0.448, 1.331, 0.097, 0.094)
        for (const s of [-1, 1]) {
          b(0xedc859, s * 0.534, 0.929, 0.448, 0.18, 0.079, 0.073)
          b(0xc8c6b2, s * 0.687, 0.771, 0, 0.116, 0.073, 0.46)
          for (const k of [-1, 1])
            put(pole, soot, 0.472 * s, 0.112, k * 0.303, 0.214, 0.112, 0.214, 0, Math.PI / 2)
        }
      } else {
        for (let j = 0; j < [3, 5, 3][i]; j++) {
          const y = 0.231 * j
          for (const s of [-1, 0, 1]) b(0x8c5936, s * 0.552, y + 0.087, 0, 0.147, 0.174, 0.939)
          for (let s = 0; s < 5; s++)
            b((s + j) % 2 ? 0xaf7546 : 0x9f693b, 0, y + 0.202, s * 0.191 - 0.382, 1.339, 0.058, 0.154)
        }
        b(soot, 0, [0.736, 1.164, 0.736][i], 0, 1.16, 0.091, 0.826)
      }
      finish()
      root.visible = false
      return root
    })
  }
  return (field) => {
    for (const kind in load)
      for (const [i, g] of load[kind].entries()) {
        g.visible = kind === field.kind
        if (g.visible) g.position.set(field.spots[i].u, field.spots[i].floor + 0.018, 0)
      }
  }
}

// A turbulent cutout per hot spot. The base narrows into tongues with
// two rates of rising noise, with soft edges against the street.
function flames(parent) {
  const sheet = new T.PlaneGeometry(1, 1)
  const clock = { value: 0 }
  return [0, 1, 2].map((i) => {
    const m = new T.ShaderMaterial({
      uniforms: { clock, seed: { value: i * 5.337 }, heat: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 v;
        void main(){
          v=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 v;
        uniform float clock, seed, heat;
        float hash(vec2 p){
          vec3 q=fract(p.xyx*vec3(.103,.115,.097));
          q+=dot(q,q.yzx+31.32);
          return fract((q.x+q.y)*q.z);
        }
        float noise(vec2 p){
          vec2 i=floor(p), f=fract(p);
          f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                     mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
        }
        void main(){
          vec2 p=vec2(v.x*2.-1.,v.y);
          float t=clock*3.4+seed;
          vec2 a=vec2(p.x*2.7+seed,p.y*3.-t);
          float n=noise(a)*.59+noise(a*2.42+t*.13)*.27+noise(a*5.1)*.14;
          p.x+=(noise(vec2(p.y*3.,t*.63))-.55)*(.31+p.y*.4);
          float k=.79+n*.97-dot(p*vec2(1.16,.967),p)-p.y*.91;
          float alpha=smoothstep(.25,.46,k)*smoothstep(0.,.13,p.y)*
            (1.-smoothstep(.72,1.,abs(v.x*2.-1.)))*sqrt(heat);
          vec3 c=mix(vec3(.83,.057,.003),vec3(1.,.48,.032),smoothstep(.28,.76,k));
          c=mix(c,vec3(1.,.99,.63),smoothstep(.75,1.23,k));
          gl_FragColor=vec4(c,alpha);
        }`,
    })
    m.forceSinglePass = true
    return mesh(parent, sheet, m, 0, 0, 0, 1, 1, 1, false)
  })
}

export function incidents(parent, map) {
  const root = group(parent)
  const place = debris(root)
  const fire = flames(root)
  const glow = new T.SpriteMaterial({ map, color: 0xff671c, depthWrite: false, blending: T.AdditiveBlending })
  const haze = fire.map(() => {
    const s = new T.Sprite(glow.clone())
    root.add(s)
    return s
  })
  const n = safe ? 6 : mobile ? 9 : 17
  const puffs = new T.InstancedMesh(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      opacity: 0.6,
    }),
    n * 3,
  )
  const sparks = new T.InstancedMesh(orb, new T.MeshBasicMaterial({ color: 0xffb239 }), n * 3)
  root.add(puffs, sparks)
  puffs.frustumCulled = sparks.frustumCulled = false
  const dummy = new T.Object3D(),
    col = new T.Color(),
    facing = new T.Quaternion()
  let last
  root.visible = false
  return (field, t, camera, gap) => {
    root.visible = gap < 236
    if (!root.visible) return
    if (last !== field) {
      root.position.set(field.x, field.base, field.z)
      root.rotation.y = -Math.atan2(field.s, field.c)
      place(field)
      last = field
    }
    facing.copy(root.quaternion).invert().multiply(camera.quaternion)
    for (const [i, { u, v, heat, steam }] of field.spots.entries()) {
      const f = fire[i],
        light = haze[i]
      f.visible = light.visible = heat > 0
      f.material.uniforms.clock.value = t
      f.material.uniforms.heat.value = heat
      const h = (3.16 + 0.307 * Math.cos(10 * t + i)) * (0.46 + 0.54 * heat)
      f.position.set(u, v + h * 0.5 - 0.604, 0.16)
      f.scale.set(2.43, h, 1)
      // Cylindrical billboards keep a visible flame on the approach.
      f.rotation.y = Math.atan2(camera.position.x - field.x, camera.position.z - field.z) - root.rotation.y
      light.position.set(u, v, 0.66)
      light.scale.set(4.12, 4.59, 1)
      light.material.opacity = (0.724 + 0.136 * Math.sin(12 * t + i)) * heat
      for (let j = 0; j < n; j++) {
        const k = j + i * n,
          r = k * 197.51
        const a = (t * (0.394 + 0.063 * Math.sin(r)) + j / n + i * 0.319) % 1
        const size = (1.06 + a * 4.6) * Math.sin(Math.PI * a) ** 0.31
        dummy.quaternion.copy(facing)
        dummy.position.set(
          u + 0.473 * Math.sin(r + a * 4) + a * a * 1.511,
          v + 0.3 + a * 5.317,
          0.284 * Math.cos(r),
        )
        dummy.scale.setScalar(size * Math.max(Math.sqrt(heat), steam))
        dummy.updateMatrix()
        puffs.setMatrixAt(k, dummy.matrix)
        col.setScalar(0.028 + a * 0.102 + 0.75 * steam * (1 - a))
        puffs.setColorAt(k, col)
        const b = (t * (0.817 + 0.32 * Math.cos(r)) + j / n) % 1
        dummy.position.set(
          u + 0.893 * Math.sin(11 * k + b * 3),
          v + 3.51 * b,
          0.311 + 0.299 * Math.cos(5 * k + b * 7),
        )
        const h = 0.041 * heat * (1 - b)
        dummy.scale.set(h, 3.2 * h, h)
        dummy.updateMatrix()
        sparks.setMatrixAt(k, dummy.matrix)
      }
    }
    puffs.instanceColor.needsUpdate = true
    puffs.instanceMatrix.needsUpdate = sparks.instanceMatrix.needsUpdate = true
  }
}
