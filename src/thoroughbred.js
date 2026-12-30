// A single skinned surface for the horse and rider. Coordinates are local
// metres, +Y up and -Z forwards. All runners share the mesh data.
import * as T from 'three'
import { skeleton, leg } from './stride.js'
const colours = [
  [0xa84f33, 0x201813, 0xffc32e, 0x182035],
  [0x75432c, 0x231b14, 0xd63845, 0xffffff],
  [0xb9b3a9, 0x443537, 0x1f9484, 0xc7ec90],
  [0xb76331, 0x612f20, 0x326acc, 0xf8eee2],
  [0x44312b, 0x100f12, 0x7a43ac, 0xffbe54],
  [0x714332, 0x221c1b, 0xf7f1da, 0xc64a68],
  [0x563428, 0x1c1714, 0x39a1d9, 0xe7853c],
  [0x944937, 0x281311, 0x1c2c45, 0xfdcd53],
]
const coat = 1,
  mane = 2,
  silk = 3,
  cap = 4
const boot = 0x181716,
  hoof = 0x45352e,
  socks = 0xf0e5cc,
  leather = 0x412821,
  bit = 0xd4b679,
  skin = 0xb97955,
  breeches = 0xf1eee5,
  rein = 0x251d18
const up = new T.Vector3(0, 1, 0),
  delta = new T.Vector3()
const forms = new Map(),
  fabrics = new Map()
function fabric(i) {
  if (fabrics.has(i)) return fabrics.get(i)
  const number = [6, 91, 79, 102, 109, 125, 7, 127][i]
  const palette = colours[i].concat(
    Array.from({ length: 7 }, (_, b) => (number & (1 << b) ? 0xf4f0db : boot)),
  )
  const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.668, metalness: 0.036 })
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.livery = { value: palette.map((c) => new T.Color(c)) }
    shader.vertexShader =
      'attribute float dye; uniform vec3 livery[11];\n' +
      shader.vertexShader.replace(
        '#include <color_vertex>',
        `
    #include <color_vertex>
    if(dye>.5)vColor.rgb*=livery[int(dye-.5)];
   `,
      )
  }
  fabrics.set(i, mat)
  return mat
}

function build(low, rider) {
  const pos = [],
    normals = [],
    colour = [],
    dye = [],
    idx = [],
    skinIndices = [],
    skinWeights = []
  const joints = [],
    axes = new Map()
  let bone = 0
  function set(name) {
    if (!axes.has(name)) {
      axes.set(name, joints.length)
      joints.push(name)
    }
    bone = axes.get(name)
  }
  const sphere = new T.SphereGeometry(0.5, low ? 6 : 12, low ? 4 : 8)
  const box = new T.BoxGeometry(1, 1, 1)
  const dyn = new T.Object3D(),
    normalMatrix = new T.Matrix3(),
    vec = new T.Vector3(),
    rgb = new T.Color()
  function add(geo, c, shadow = 1) {
    const a = geo.attributes.position,
      b = geo.attributes.normal
    const base = pos.length / 3
    dyn.updateMatrix()
    normalMatrix.getNormalMatrix(dyn.matrix)
    rgb.set(c <= 11 ? 0xffffff : c)
    for (let j = 0; j < a.count; j++) {
      vec.fromBufferAttribute(a, j).applyMatrix4(dyn.matrix)
      pos.push(vec.x, vec.y, vec.z)
      vec.fromBufferAttribute(b, j).applyNormalMatrix(normalMatrix)
      normals.push(vec.x, vec.y, vec.z)
      const k = shadow * (0.905 + 0.174 * vec.y)
      colour.push(rgb.r * k, rgb.g * k, rgb.b * k)
      dye.push(c <= 11 ? c : 0)
      skinIndices.push(bone, 0, 0, 0)
      skinWeights.push(1, 0, 0, 0)
    }
    const indices = geo.index?.array
    if (indices) for (let j = 0; j < indices.length; j++) idx.push(base + indices[j])
    else for (let j = 0; j < a.count; j++) idx.push(base + j)
  }
  // f is distance towards the nose, x is distance out from the midline.
  function place(f, y, x, w, h, d, a = 0, bank = 0) {
    dyn.position.set(x, y, -f)
    dyn.rotation.set(a, 0, bank, 'XYZ')
    dyn.scale.set(w, h, d)
  }
  function oval(c, f, y, x, d, h, w, a = 0, k = 1, bank = 0) {
    place(f, y, x, w, h, d, a, bank)
    add(sphere, c, k)
  }
  function block(c, f, y, x, d, h, w, a = 0, k = 1, bank = 0) {
    place(f, y, x, w, h, d, a, bank)
    add(box, c, k)
  }
  function rod(c, f, y, x, F, Y, X, w) {
    delta.set(X - x, Y - y, f - F)
    dyn.position.set((X + x) * 0.5, (Y + y) * 0.5, -(f + F) * 0.5)
    dyn.scale.set(w, delta.length(), w)
    dyn.quaternion.setFromUnitVectors(up, delta.normalize())
    add(box, c)
  }
  // Loft elliptical cross-sections with smooth normals and distinct back,
  // barrel, shoulder, withers and muzzle profiles.
  function loft(c, section, N, shadow = 1, a = 0, y = 0, x = 0) {
    const pts = [],
      indices = []
    for (let j = 0; j < section.length; j++) {
      const [u, v, w, h] = section[j]
      for (let i = 0; i < N; i++) {
        const r = (Math.PI * 2 * i) / N
        pts.push(w * Math.cos(r), v + Math.sin(r) * h, -u)
        const base = j * N,
          p = base + i,
          q = base + ((i + 1) % N)
        if (j > 0) indices.push(p - N, p, q - N, q - N, p, q)
      }
    }
    for (let i = 1; i < N - 1; i++) {
      const top = (section.length - 1) * N
      indices.push(0, i, i + 1, top, top + i + 1, top + i)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    place(0, y, x, 1, 1, 1, a)
    add(geo, c, shadow)
  }
  const n = low ? 8 : 18
  const two = [-1, 1]
  set('back')
  loft(
    coat,
    [
      [-0.978, 1.313, 0.091, 0.086],
      [-0.926, 1.298, 0.198, 0.202],
      [-0.807, 1.261, 0.286, 0.311],
      [-0.682, 1.254, 0.302, 0.35],
      [-0.513, 1.22, 0.297, 0.354],
      [-0.334, 1.186, 0.289, 0.351],
      [-0.149, 1.187, 0.33, 0.368],
      [0.024, 1.19, 0.343, 0.398],
      [0.203, 1.218, 0.321, 0.421],
      [0.342, 1.253, 0.272, 0.397],
      [0.489, 1.266, 0.269, 0.361],
      [0.612, 1.223, 0.253, 0.313],
      [0.716, 1.209, 0.201, 0.246],
      [0.807, 1.216, 0.124, 0.168],
      [0.842, 1.24, 0.037, 0.097],
    ],
    n,
  )
  for (const s of two) {
    oval(coat, -0.69, 1.268, s * 0.185, 0.568, 0.683, 0.287, 0.318)
    oval(coat, 0.466, 1.255, s * 0.18, 0.356, 0.779, 0.219, 0.442)
    oval(coat, 0.682, 1.179, s * 0.136, 0.287, 0.451, 0.213, -0.11, 0.94)
  }
  set('neck')
  loft(
    coat,
    [
      [-0.192, -0.041, 0.173, 0.245],
      [0, 0, 0.222, 0.315],
      [0.183, 0.023, 0.196, 0.276],
      [0.375, 0.035, 0.158, 0.237],
      [0.58, 0.046, 0.133, 0.184],
      [0.773, 0.068, 0.112, 0.153],
      [0.91, 0.042, 0.089, 0.126],
    ],
    n,
  )
  loft(
    mane,
    [
      [-0.215, 0.238, 0.031, 0.047],
      [-0.083, 0.298, 0.045, 0.064],
      [0.19, 0.315, 0.054, 0.059],
      [0.451, 0.278, 0.047, 0.062],
      [0.695, 0.241, 0.043, 0.057],
      [0.85, 0.198, 0.034, 0.039],
    ],
    low ? 5 : 9,
  )
  for (let i = 0; i < (low ? 8 : 26); i++) {
    const t = i / (low ? 8 : 26)
    oval(mane, 0.833 * t, 0.297 - 0.066 * t - 0.078 * t * t, -0.04, 0.169, 0.067, 0.068, 0.806 - t * 0.29)
  }
  set('head')
  loft(
    coat,
    [
      [-0.135, -0.015, 0.09, 0.091],
      [-0.074, -0.008, 0.128, 0.146],
      [0.023, -0.016, 0.147, 0.176],
      [0.116, -0.021, 0.135, 0.173],
      [0.215, -0.018, 0.12, 0.142],
      [0.298, -0.021, 0.104, 0.109],
      [0.436, -0.022, 0.099, 0.096],
      [0.521, -0.026, 0.094, 0.085],
    ],
    n,
  )
  oval(0x31241f, 0.498, -0.034, 0, 0.211, 0.159, 0.191, 0.04)
  oval(0x261c16, 0.51, -0.079, 0, 0.174, 0.058, 0.191, 0.008)
  oval(0x42342d, 0.493, -0.111, 0, 0.165, 0.063, 0.163, 0.028)
  for (const s of two) {
    oval(coat, 0.065, -0.085, s * 0.093, 0.237, 0.201, 0.106, 0.203, 0.974)
    oval(mane, 0.14, 0.048, s * 0.121, 0.089, 0.053, 0.047, -0.103)
    oval(0x161318, 0.143, 0.051, s * 0.14, 0.048, 0.041, 0.037)
    oval(0xf5f4df, 0.149, 0.056, s * 0.158, 0.013, 0.011, 0.009)
    oval(0x0f0e11, 0.504, -0.004, s * 0.091, 0.078, 0.055, 0.031, -0.39)
    oval(coat, -0.083, 0.164, s * 0.074, 0.074, 0.235, 0.066, 0.823, 1, s * 0.208)
    oval(0x4e3026, -0.056, 0.177, s * 0.076, 0.043, 0.149, 0.051, 0.825, 0.894, s * 0.208)
    rod(leather, 0.395, -0.077, s * 0.11, 0.005, 0.047, s * 0.151, 0.022)
    rod(rein, -0.029, 0.121, s * 0.12, 0.022, -0.132, s * 0.129, 0.027)
    rod(leather, 0.37, -0.139, s * 0.064, 0.381, 0.083, s * 0.08, 0.031)
    oval(bit, 0.395, -0.078, s * 0.112, 0.056, 0.058, 0.018)
  }
  block(socks, 0.247, 0.11, 0, 0.262, 0.013, 0.047, -0.244)
  oval(socks, 0.099, 0.14, 0, 0.103, 0.032, 0.082, -0.18)
  oval(mane, -0.008, 0.144, 0.007, 0.188, 0.057, 0.084, -0.236)
  block(leather, 0.381, 0.081, 0, 0.044, 0.023, 0.164, 0.14)
  block(mane, 0.439, -0.127, 0, 0.061, 0.032, 0.185, 0.101)
  for (let i = 0; i < 5; i++) {
    set('tail' + i)
    const w = 0.073 + 0.077 * Math.sin((i + 0.29) * 0.748)
    loft(
      mane,
      [
        [-0.041, 0, w * 0.47, w * 0.52],
        [0.079, -0.008, w * 0.54, w * 0.631],
        [0.213, 0, w * 0.388, w * 0.478],
      ],
      low ? 5 : 8,
    )
    if (!low)
      for (let j = 0; j < 5; j++)
        oval(
          mane,
          0.133,
          0.025 * Math.cos(j * 1.3) - 0.033,
          Math.sin(j * 1.8) * w * 0.41,
          0.261,
          0.023,
          0.038,
          0.118 * Math.sin(j),
          j % 2 ? 0.75 : 1.27,
        )
  }

  // Each chain has a fleshy upper limb, lower muscle, cannon, pastern and hoof.
  for (let i = 0; i < 4; i++) {
    const fore = i >= 2
    set(i + 'a')
    const l = fore ? 0.354 : 0.477,
      W = fore ? 0.118 : 0.153
    loft(
      coat,
      [
        [-0.169, 0, 0.107, W],
        [0, 0, W, W * 1.427],
        [0.178, 0, W * 0.937, W * 1.236],
        [l - 0.034, 0, W * 0.608, W * 0.669],
        [l + 0.047, 0, 0.048, 0.052],
      ],
      n,
    )
    set(i + 'b')
    oval(coat, -0.01, 0, 0, 0.224, 0.176, 0.169)
    const v = fore ? 0.491 : 0.498
    loft(
      coat,
      [
        [-0.079, 0, 0.062, 0.079],
        [0.018, 0, 0.089, fore ? 0.103 : 0.111],
        [0.138, 0, 0.073, fore ? 0.081 : 0.107],
        [0.272, 0, 0.045, 0.051],
        [v - 0.094, 0, 0.036, 0.042],
        [v, 0.009, 0.052, 0.071],
      ],
      n,
    )
    if (!fore) oval(coat, 0.424, -0.04, 0, 0.197, 0.055, 0.067)
    set(i + 'c')
    oval(mane, 0, 0, 0, 0.127, 0.122, 0.119)
    oval(coat, -0.034, 0, 0, 0.136, 0.138, 0.115)
    const h = fore ? 0.412 : 0.457
    const sock = i === 1 || i === 2
    loft(
      mane,
      [
        [-0.056, 0.007, 0.044, 0.058],
        [0.033, 0, 0.053, 0.068],
        [0.11, 0, 0.034, 0.044],
        [h - 0.012, 0, 0.036, 0.044],
        [h + 0.048, 0, 0.038, 0.048],
      ],
      low ? 6 : 10,
    )
    if (sock)
      loft(
        socks,
        [
          [h - 0.172, 0, 0.036, 0.045],
          [h - 0.012, 0, 0.037, 0.047],
          [h + 0.048, 0, 0.04, 0.051],
        ],
        low ? 6 : 10,
      )
    set(i + 'd')
    oval(sock ? socks : mane, 0, 0, 0, 0.139, 0.128, 0.108)
    oval(sock ? socks : mane, 0.072, 0, 0, 0.218, 0.103, 0.092)
    set(i + 'e')
    oval(hoof, -0.008, 0.014, 0, 0.135, 0.122, 0.122, 0.118)
    oval(hoof, 0.021, -0.018, 0, 0.171, 0.099, 0.137, -0.183)
    oval(0x252122, 0.014, -0.048, 0, 0.162, 0.05, 0.134, -0.007)
  }

  if (rider) {
    set('back')
    // Saddle leather over a piped cloth, short race leathers and irons.
    oval(boot, -0.051, 1.549, 0, 0.723, 0.127, 0.484, 0.057)
    oval(leather, -0.302, 1.61, 0, 0.167, 0.104, 0.364, -0.166)
    oval(leather, 0.219, 1.634, 0, 0.119, 0.125, 0.367, -0.181)
    for (const s of two) {
      oval(cap, -0.006, 1.406, s * 0.279, 0.753, 0.338, 0.095, 0.095, 1, -0.146 * s)
      oval(silk, -0.005, 1.423, s * 0.291, 0.727, 0.329, 0.098, 0.101, 1, -0.131 * s)
      block(boot, 0.172, 1.272, s * 0.264, 0.092, 0.318, 0.054, -0.117)
      block(boot, -0.155, 1.402, s * 0.348, 0.172, 0.198, 0.022, 0.082)
      // Shared racecloth. Each material lights the bars in its own number.
      for (const [seg, dx, dy] of [
        [5, 0, 2],
        [6, 1, 1],
        [7, 1, -1],
        [8, 0, -2],
        [9, -1, -1],
        [10, -1, 1],
        [11, 0, 0],
      ]) {
        block(
          seg,
          -0.155 + s * 0.041 * dx,
          1.402 + dy * 0.034,
          s * (0.361 + (dx ? 0.001 : 0)),
          dx ? 0.026 : 0.087,
          dx ? 0.071 : 0.025,
          0.008,
        )
      }
      rod(leather, 0.071, 1.543, 0.228 * s, 0.203, 1.105, 0.37 * s, 0.032)
      block(bit, 0.234, 1.097, s * 0.374, 0.071, 0.028, 0.157)
      for (const q of two) rod(bit, 0.186, 1.258, 0.363 * s, 0.23, 1.102, s * (0.369 + 0.062 * q), 0.018)
      // Breeches fold high against the saddle. Boots angle back into the stirrups.
      oval(breeches, 0.029, 1.566, s * 0.229, 0.539, 0.21, 0.184, -0.685)
      oval(breeches, -0.069, 1.681, s * 0.144, 0.271, 0.156, 0.193, -0.376)
      oval(breeches, 0.213, 1.409, s * 0.29, 0.243, 0.194, 0.174, -0.522)
      oval(boot, 0.196, 1.256, s * 0.361, 0.159, 0.317, 0.126, -0.218)
      oval(boot, 0.246, 1.171, s * 0.371, 0.261, 0.126, 0.122, -0.263)
      block(0x171718, 0.259, 1.107, s * 0.371, 0.232, 0.029, 0.121, -0.19)
    }
    set('rider')
    oval(breeches, -0.021, 0.015, 0, 0.254, 0.217, 0.324, 0.164)
    loft(
      silk,
      [
        [-0.063, 0, 0.119, 0.083],
        [0.029, 0, 0.16, 0.12],
        [0.106, 0.015, 0.131, 0.116],
        [0.24, 0.034, 0.145, 0.124],
        [0.354, 0.059, 0.18, 0.131],
        [0.415, 0.055, 0.19, 0.113],
        [0.451, 0.049, 0.112, 0.071],
      ],
      n,
    )
    oval(cap, 0.22, 0.032, 0, 0.104, 0.268, 0.317, 0.071)
    oval(cap, 0.44, 0.068, 0, 0.089, 0.166, 0.248, 0.094)
    set('helmet')
    oval(skin, -0.054, -0.077, 0, 0.147, 0.236, 0.145, -0.121)
    oval(skin, 0.009, 0, 0, 0.188, 0.226, 0.188)
    oval(skin, 0.068, -0.033, 0, 0.095, 0.082, 0.148)
    oval(boot, 0.006, 0.011, 0, 0.214, 0.051, 0.201)
    oval(0x365971, 0.087, 0.008, 0, 0.064, 0.063, 0.176)
    block(0xaed3da, 0.115, 0.023, 0, 0.012, 0.012, 0.107)
    oval(silk, 0, 0.083, 0, 0.249, 0.174, 0.225, 0.063)
    oval(cap, 0.015, 0.122, 0, 0.202, 0.105, 0.121, 0.207)
    block(cap, 0.128, 0.051, 0, 0.132, 0.02, 0.192, -0.125)
    oval(cap, 0, 0.174, 0, 0.044, 0.041, 0.047)
    for (const s of two) {
      rod(boot, 0.023, -0.089, s * 0.089, -0.018, 0.082, s * 0.093, 0.021)
      set('arm' + s)
      oval(silk, 0.138, 0, 0, 0.356, 0.143, 0.137)
      oval(cap, 0.122, 0, 0, 0.047, 0.151, 0.143)
      oval(cap, 0.225, 0, 0, 0.085, 0.147, 0.142)
      set('wrist' + s)
      oval(silk, 0.129, 0, 0, 0.315, 0.116, 0.12)
      oval(cap, 0.234, 0, 0, 0.074, 0.104, 0.112)
      oval(boot, 0.292, 0, 0, 0.139, 0.095, 0.093)
      set('rein' + s)
      block(rein, 0.5, 0, 0, 1, 0.016, 0.017)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  g.setAttribute('dye', new T.Float32BufferAttribute(dye, 1))
  g.setAttribute('skinIndex', new T.Uint16BufferAttribute(skinIndices, 4))
  g.setAttribute('skinWeight', new T.Float32BufferAttribute(skinWeights, 4))
  g.setIndex(idx)
  return { geo: g, joints }
}
const shift = ([u, v], a, f, y = 0) => [
  u + Math.cos(a) * f - Math.sin(a) * y,
  v + Math.sin(a) * f + Math.cos(a) * y,
]
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export function thoroughbred(i = 0, rider = true, low = false) {
  const key = Number(rider) + 2 * Number(low)
  if (!forms.has(key)) forms.set(key, build(low, rider))
  const { geo, joints } = forms.get(key)
  const horse = new T.SkinnedMesh(geo, fabric(i % colours.length))
  const rig = {}
  const bones = joints.map((k) => {
    const b = (rig[k] = new T.Bone())
    b.name = k
    horse.add(b)
    return b
  })
  horse.bind(new T.Skeleton(bones), new T.Matrix4())
  horse.name = 'Thoroughbred'
  horse.boundingSphere = new T.Sphere(new T.Vector3(0, 1, 0), 2.64)
  horse.castShadow = horse.receiveShadow = true
  horse.release = () => horse.skeleton.dispose()
  function set(k, [u, v], a, x = 0) {
    const b = rig[k]
    b.position.set(x, v, -u)
    b.rotation.set(a, 0, 0)
    return b
  }
  function span(k, A, B, x, scale = 1) {
    const a = Math.atan2(B[1] - A[1], B[0] - A[0])
    const b = set(k, A, a, x)
    b.scale.z = scale
  }
  horse.stride = (phase, speed, time, energy = 0, lean = 0, jump = 0) => {
    const g = skeleton(phase, speed, time)
    g.jump = jump
    const { pitch, body, sway, bend, moving, gallop } = g
    const centre = [0, 1.253 + body]
    const chest = shift(centre, pitch, 0.509, 0.108)
    set('back', shift(centre, pitch, 0, -1.253), pitch, sway)
    const slope = 0.68 - 0.246 * gallop + 0.118 * bend + 0.159 * jump
    const poll = shift(chest, slope, 0.8, 0.057)
    const head = -0.988 + 0.518 * gallop + bend + 0.044 * Math.sin(time * 4.75)
    set('neck', chest, slope, sway)
    set('head', poll, head, sway)
    const cycle = phase * Math.PI * 2
    for (let j = 0; j < 4; j++) {
      const fore = j >= 2,
        right = !!(j % 2)
      const limb = leg(g, fore, right)
      const { root, elbow, knee, ankle, toe, rot } = limb
      const x = (right ? 1 : -1) * ((fore ? 0.148 : 0.167) + sway * 0.14)
      span(j + 'a', root, elbow, x)
      span(j + 'b', elbow, knee, x)
      span(j + 'c', knee, ankle, x)
      span(j + 'd', ankle, toe, x)
      set(j + 'e', toe, rot, x)
    }
    let tail = shift(centre, pitch, -0.872, 0.165)
    for (let j = 0; j < 5; j++) {
      const a =
        -1.876 -
        0.663 * gallop -
        0.154 * moving +
        0.122 * Math.sin(time * 6 - j * 1.118) -
        j * 0.024 +
        0.134 * Math.cos(cycle - j) * gallop
      set('tail' + j, tail, a, sway + Math.sin(time * 2.69 - j * 0.39) * (0.011 + j * 0.019))
      tail = shift(tail, a, 0.174)
    }
    if (!rider) return
    const lift = gallop * (0.053 + 0.041 * Math.cos(cycle - 0.56))
    const seat = shift(centre, pitch, -0.121, 0.416 + lift * 0.76)
    const angle =
      1.167 - 0.795 * gallop + 0.173 * pitch - 0.136 * energy - 0.11 * jump + 0.038 * Math.cos(cycle)
    set('rider', seat, angle, sway - lean * 0.044)
    const shoulder = shift(seat, angle, 0.394, 0.061)
    set('helmet', shift(shoulder, angle, 0.157, 0.039), -0.158 * gallop - 0.527 * bend, sway - lean * 0.082)
    const bit = shift(poll, head, 0.395, -0.078)
    const hand = shift(chest, slope, 0.166, 0.207 + 0.017 * Math.cos(cycle + 1.043))
    const d = Math.hypot(hand[0] - shoulder[0], hand[1] - shoulder[1])
    const elbow = shift(
      shoulder,
      Math.atan2(hand[1] - shoulder[1], hand[0] - shoulder[0]) - Math.acos(clamp(d / 0.589, 0, 0.982)),
      0.286,
    )
    for (const s of [-1, 1]) {
      const x = s * 0.187 + sway
      span('arm' + s, shoulder, elbow, x)
      span('wrist' + s, elbow, hand, x, Math.hypot(hand[0] - elbow[0], hand[1] - elbow[1]) / 0.296)
      const b = set('rein' + s, hand, 0, x)
      delta.set(-s * 0.074, bit[1] - hand[1], hand[0] - bit[0])
      b.scale.z = delta.length()
      b.quaternion.setFromUnitVectors(forward, delta.normalize())
    }
  }
  horse.stride(0, 0, 0)
  return horse
}
const forward = new T.Vector3(0, 0, -1)
