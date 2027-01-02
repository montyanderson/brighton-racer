import * as T from 'three'

// A fixed ring holds both rear tracks. Tyre grooves are filtered out
// at a distance. Fade in the shader to avoid touching the complete
// colour buffer after the vehicle has stopped.
export function tyreMarks(scene, level) {
  const size = 192
  const geom = new T.BufferGeometry()
  const attribute = (name, width) => {
    const attr = new T.BufferAttribute(new Float32Array(size * 8 * width), width).setUsage(T.DynamicDrawUsage)
    geom.setAttribute(name, attr)
    return attr
  }
  const vertices = attribute('position', 3)
  const colors = attribute('tone', 4)
  const track = attribute('track', 3)
  const index = []
  for (let i = 0; i < size * 8; i += 4) index.push(i, i + 1, i + 2, i + 2, i + 1, i + 3)
  geom.setIndex(index)
  const clock = { value: 0 }
  const strips = new T.Mesh(
    geom,
    new T.ShaderMaterial({
      uniforms: { clock },
      transparent: true,
      side: T.DoubleSide,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      forceSinglePass: true,
      vertexShader: `
       attribute vec4 tone;
       attribute vec3 track;
       uniform float clock;
       varying vec2 tyre;
       varying vec4 ink;
       void main(){
         tyre=track.xy;
         ink=vec4(tone.rgb,tone.w*(1.-smoothstep(6.3,14.,clock-track.z)));
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
      fragmentShader: `
       varying vec2 tyre;
       varying vec4 ink;
       void main(){
          float x=tyre.x;
          float edge=1.-smoothstep(.793,1.,abs(x));
          float furrow=1.-smoothstep(.019,.101,abs(abs(x)-.408));
          float v=tyre.y*11.57-abs(x)*.935;
          float slit=1.-smoothstep(.03,.18,abs(fract(v)-.5));
          float tread=1.-(.487*slit+.691*furrow)*(1.-smoothstep(.21,.94,fwidth(v)));
          gl_FragColor=vec4(ink.rgb,ink.a*edge*max(.07,tread));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
       }`,
    }),
  )
  strips.userData.drivingEffect = true
  strips.name = 'Tyre imprints'
  scene.add(strips)
  strips.frustumCulled = false
  strips.visible = false
  let head = 0,
    previous = null,
    until = 0
  const tints = [
    [0.016, 0.024, 0.026], // wet contact patch
    [0.289, 0.172, 0.091], // beach sand
    [0.052, 0.028, 0.013], // mud
    [0.009, 0.012, 0.016], // rubber
    [0.128, 0.086, 0.046], // compressed shingle
    [0.032, 0.064, 0.021], // turf
  ]
  return (p, bus, now, epoch, rain, tread) => {
    clock.value = now
    const laying = tread && tread.load > 0.047
    const braking = p.speed >= 4 && p.skid >= 1.7
    if (p.walk || p.air || p.speed < 1.39 || (!laying && !braking) || p.afloat || p.spec?.boat || p.planing)
      previous = null
    else {
      const s = Math.sin(p.angle),
        c = Math.cos(p.angle),
        rear = bus ? 3 : (p.spec?.axle ?? 1.39)
      const x = p.x - s * rear,
        z = p.z + c * rear
      const dist = previous ? Math.hypot(previous.x - x, previous.z - z) : Infinity
      if (dist > 0.239) {
        const ends = []
        for (const side of [-1, 1])
          for (const edge of [-1, 1]) {
            const d =
              side * (bus ? 0.98 : p.spec?.bike ? 0 : (p.spec?.track ?? 0.8)) +
              edge * (bus ? 0.14 : p.spec?.bike ? 0.072 : 0.113)
            const X = x + c * d,
              Z = z + s * d
            ends.push([X, level(X, Z) + 0.032, Z])
          }
        let l = 0
        if (dist < 3.2 && epoch === previous.epoch) {
          const alpha = braking ? Math.min(0.59, 0.14 + p.skid * 0.049) * (rain ? 0.55 : 1) : 0
          const loose = p.loose > 0.16 && laying
          const soil = laying ? tread.load * (loose ? 0.274 : 0.423) : 0
          const which = loose ? tread.kind + 3 : soil > alpha ? tread.kind : 3
          const a = Math.max(soil, alpha)
          const [r, g, b] = tints[which]
          l = previous.l + dist
          for (let j = 0; j < 8; j++) {
            const k = head * 8 + j,
              start = j % 4 < 2,
              point = (start ? previous.ends : ends)[(j >> 2) * 2 + (j % 2)]
            vertices.setXYZ(k, ...point)
            colors.setXYZW(k, r, g, b, p.spec?.bike && j > 3 ? 0 : a)
            track.setXYZ(k, j % 2 ? 1 : -1, start ? previous.l : l, now)
          }
          head = (head + 1) % size
          vertices.needsUpdate = colors.needsUpdate = track.needsUpdate = true
          until = now + 14
        }
        previous = { x, z, ends, epoch, l: l > 512 ? 0 : l }
      }
    }
    strips.visible = now < until
  }
}
