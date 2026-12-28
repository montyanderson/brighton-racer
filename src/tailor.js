import * as T from 'three'
import { canvas, group, mesh, box } from './art.js'

// Modelled in metres with the front facing local +Z. Stripe spacing stays
// constant across differently sized panels and follows the grain on the sleeves.
export function tailor(rig) {
  // The pedestrian rig faces -Z. Bind each garment at its joint pivot.
  function mount(joint, y) {
    const part = group(joint, 0, y, 0)
    part.rotation.y = Math.PI
    return part
  }
  const torso = mount(rig.chest, 0.036),
    head = mount(rig.head, 0.116)
  const sphere = new T.SphereGeometry(1, 32, 20)
  const mat = (color, roughness = 0.71, metalness = 0) =>
    new T.MeshStandardMaterial({ color, roughness, metalness })
  const felt = mat(0x201e1d),
    silk = mat(0x121317, 0.36),
    shirt = mat(0xf3eee2),
    leather = mat(0x161415, 0.23)
  const skin = mat(0xb77754),
    hair = mat(0x201a19),
    lip = mat(0x66332a),
    gold = mat(0xd7b06c, 0.23, 0.71)
  const wool = canvas(512, 512, (g) => {
    g.fillStyle = '#222630'
    g.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 16; j++) {
      g.fillStyle = '#7b8085'
      g.fillRect(j * 32, 0, 1.9, 512)
      g.fillStyle = '#64676f'
      g.fillRect(j * 32 + 2, 0, 1, 512)
    }
    for (let i = -512; i < 512; i += 3) {
      g.strokeStyle = '#ffffff0a'
      g.beginPath()
      g.moveTo(i, 0)
      g.lineTo(i + 512, 512)
      g.stroke()
    }
  })
  wool.wrapS = wool.wrapT = T.RepeatWrapping
  const suit = new T.MeshStandardMaterial({ map: wool, roughness: 0.76 })
  const oval = (p, m, x, y, z, a, b, c) => mesh(p, sphere, m, x, y, z, a, b, c)
  function shape(p, m, rows, grain = 0.019) {
    const v = [],
      uv = [],
      ids = [],
      n = 56
    for (const [i, [y, a, b, x = 0, z = 0]] of rows.entries()) {
      for (let k = 0; k <= n; k++) {
        const t = (k / n) * 2 * Math.PI
        v.push(x + Math.sin(t) * a, y, z + Math.cos(t) * b)
        uv.push(((k / n) * Math.round((Math.PI * (rows[2][1] + rows[2][2])) / grain)) / 16, y * 3)
        const j = v.length / 3 - 1
        if (i && k) ids.push(j - n - 2, j - n - 1, j, j - n - 2, j, j - 1)
      }
    }
    let geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(v, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    geo.setIndex(ids)
    geo.computeVertexNormals()
    return mesh(p, geo, m, 0, 0, 0)
  }
  const panel = (pts, m, z) => {
    const g = new T.Shape()
    for (const [i, [x, y]] of pts.entries()) i ? g.lineTo(x, y) : g.moveTo(x, y)
    g.closePath()
    return mesh(
      torso,
      new T.ExtrudeGeometry(g, {
        depth: 0.003,
        bevelSize: 0.0015,
        bevelThickness: 0.001,
        bevelSegments: 2,
      }),
      m,
      0,
      0,
      z,
    )
  }
  shape(torso, suit, [
    [-0.132, 0.001, 0.001],
    [-0.123, 0.205, 0.138],
    [0.05, 0.191, 0.131],
    [0.22, 0.181, 0.126],
    [0.395, 0.225, 0.147],
    [0.496, 0.239, 0.124],
    [0.551, 0.156, 0.096],
    [0.568, 0.069, 0.075],
  ])
  shape(torso, skin, [
    [0.5, 0.075, 0.069],
    [0.59, 0.075, 0.069],
    [0.69, 0.065, 0.067],
  ])
  panel(
    [
      [-0.12, 0.535],
      [0, 0.554],
      [0.12, 0.535],
      [0, 0.207],
    ],
    shirt,
    0.149,
  )
  panel(
    [
      [0, 0.49],
      [-0.034, 0.425],
      [-0.023, 0.397],
      [-0.046, 0.226],
      [0.032, 0.211],
      [0.021, 0.398],
      [0.034, 0.425],
    ],
    silk,
    0.16,
  )
  for (const d of [-1, 1]) {
    const { hip, knee, foot, shoulder, elbow } = rig.limbs.find((l) => l.s === -d)
    const thigh = mount(hip, -0.886),
      shin = mount(knee, -0.505),
      shoe = mount(foot, -0.073)
    shape(
      thigh,
      suit,
      [
        [0.395, 0.056, 0.06],
        [0.44, 0.089, 0.089],
        [0.51, 0.084, 0.094],
        [0.727, 0.099, 0.11, -d * 0.015],
        [0.908, 0.103, 0.118, -d * 0.025],
      ],
      0.016,
    )
    shape(
      shin,
      suit,
      [
        [0.081, 0.081, 0.095],
        [0.135, 0.086, 0.096],
        [0.19, 0.077, 0.08],
        [0.31, 0.08, 0.084],
        [0.48, 0.088, 0.09],
        [0.52, 0.079, 0.074],
        [0.56, 0.05, 0.04],
      ],
      0.016,
    )
    oval(shin, suit, 0, 0.505, 0, 0.088, 0.078, 0.089)
    shoe.rotation.y += d * 0.1
    oval(shoe, leather, 0, 0.071, 0.039, 0.089, 0.069, 0.165)
    oval(shoe, silk, 0, 0.034, 0.047, 0.091, 0.031, 0.17)
    for (let i = 0; i < 4; i++) box(shoe, hair, 0, 0.128 - i * 0.006, 0.063 + i * 0.014, 0.079, 0.007, 0.007)
    const upper = mount(shoulder, 0),
      arm = mount(elbow, 0.287)
    shape(
      arm,
      suit,
      [
        [-0.54, 0.055, 0.056, 0.037 * d, 0.079],
        [-0.43, 0.062, 0.064, 0.05 * d, 0.031],
        [-0.268, 0.064, 0.072, 0.061 * d, -0.017],
        [-0.231, 0.05, 0.055, 0.055 * d, -0.02],
      ],
      0.015,
    )
    shape(
      upper,
      suit,
      [
        [-0.335, 0.046, 0.05, 0.06 * d, -0.017],
        [-0.29, 0.067, 0.075, 0.061 * d, -0.017],
        [-0.24, 0.069, 0.079, 0.055 * d, -0.024],
        [-0.188, 0.07, 0.078, 0.047 * d, -0.023],
        [0.005, 0.078, 0.089, 0, 0],
        [0.044, 0.066, 0.074, -0.006 * d],
        [0.069, 0.022, 0.029, -0.012 * d],
        [0.07, 0, 0],
      ],
      0.015,
    )
    oval(arm, shirt, 0.036 * d, -0.55, 0.082, 0.051, 0.027, 0.052)
    oval(arm, skin, 0.029 * d, -0.61, 0.091, 0.047, 0.074, 0.047)
    oval(arm, skin, 0.017 * d, -0.599, 0.129, 0.021, 0.04, 0.022)
    for (let k = 0; k < 4; k++)
      oval(arm, skin, 0.03 * d, -0.656, 0.064 + k * 0.019, 0.024, 0.04 - k * 0.002, 0.012)
    for (let k = 0; k < 3; k++)
      oval(arm, silk, 0.092 * d, -0.508 + k * 0.022, 0.063 - k * 0.008, 0.006, 0.009, 0.009)
    panel(
      [
        [d * 0.088, 0.559],
        [0, 0.491],
        [d * 0.054, 0.421],
        [d * 0.114, 0.526],
      ],
      shirt,
      0.155,
    )
    panel(
      [
        [d * 0.102, 0.551],
        [d * 0.197, 0.486],
        [d * 0.135, 0.458],
        [d * 0.185, 0.438],
        [-d * 0.016, 0.16],
      ],
      silk,
      0.164,
    )
    panel(
      [
        [d * 0.189, 0.105],
        [d * 0.091, 0.096],
        [d * 0.094, 0.066],
        [d * 0.187, 0.072],
      ],
      silk,
      0.119,
    )
    for (let k = 0; k < 2; k++) oval(torso, silk, d * 0.057, 0.077 + k * 0.09, 0.137, 0.012, 0.012, 0.006)
  }
  box(torso, gold, 0, 0.323, 0.168, 0.063, 0.007, 0.005)
  panel(
    [
      [0.111, 0.331],
      [0.139, 0.355],
      [0.148, 0.346],
      [0.178, 0.355],
      [0.183, 0.331],
    ],
    shirt,
    0.169,
  )
  box(torso, silk, 0.142, 0.327, 0.168, 0.099, 0.012, 0.006)
  const red = mat(0x851323)
  for (let i = 0; i < 10; i++)
    oval(
      torso,
      red,
      0.131 + 0.015 * Math.cos(i * 2.4),
      0.418 + 0.014 * Math.sin(i * 2.4),
      0.185,
      0.012,
      0.014,
      0.012,
    )
  shape(head, skin, [
    [-0.13, 0.047, 0.043, 0, 0.039],
    [-0.105, 0.079, 0.078, 0, 0.024],
    [-0.056, 0.096, 0.097, 0, 0.009],
    [0.01, 0.101, 0.107],
    [0.076, 0.095, 0.106],
    [0.128, 0.071, 0.079],
    [0.15, 0, 0],
  ])
  oval(head, hair, 0, 0.051, -0.03, 0.107, 0.118, 0.102)
  oval(head, skin, 0, -0.018, 0.101, 0.019, 0.042, 0.028)
  oval(head, lip, 0, -0.071, 0.104, 0.032, 0.004, 0.004)
  for (const d of [-1, 1]) {
    oval(head, skin, d * 0.098, -0.006, -0.001, 0.016, 0.037, 0.023)
    oval(head, hair, d * 0.093, 0.021, 0.042, 0.009, 0.047, 0.015)
    oval(head, gold, d * 0.047, 0.009, 0.105, 0.047, 0.032, 0.011).rotation.y = d * 0.24
    oval(head, leather, d * 0.047, 0.009, 0.11, 0.044, 0.03, 0.011).rotation.y = d * 0.24
    box(head, gold, d * 0.095, 0.019, 0.05, 0.006, 0.005, 0.091)
  }
  box(head, gold, 0, 0.015, 0.116, 0.026, 0.005, 0.005)
  const hat = group(head, 0, 0.076, 0)
  hat.rotation.z = -0.046
  hat.rotation.x = 0.094
  oval(hat, felt, 0, 0, 0.008, 0.183, 0.011, 0.205)
  shape(hat, felt, [
    [0, 0.116, 0.14],
    [0.047, 0.117, 0.138],
    [0.107, 0.104, 0.121],
    [0.121, 0.096, 0.115],
    [0.127, 0.085, 0.107],
    [0.112, 0.054, 0.065],
    [0.108, 0, 0],
  ])
  shape(hat, silk, [
    [0.009, 0.119, 0.143],
    [0.028, 0.12, 0.142],
    [0.044, 0.12, 0.14],
  ])
  box(hat, silk, 0.116, 0.025, 0, 0.009, 0.032, 0.095)
  return { head, torso, suit }
}

// A camera-relative cockpit lets the driver's sleeves and hands stay on the
// steering wheel in tight corners, independent of the chase camera.
export function cockpit(camera, hero) {
  const cab = group(camera)
  const leather = new T.MeshStandardMaterial({ color: 0x171918, roughness: 0.53 })
  const rim = group(cab, 0, -0.277, -0.494)
  const wheel = group(rim)
  rim.rotation.x = -0.25
  const metal = new T.MeshStandardMaterial({ color: 0xb69c66, metalness: 0.75, roughness: 0.26 })
  const skin = new T.MeshStandardMaterial({ color: 0xb77754 })
  const suit = hero.suit
  const ring = new T.TorusGeometry(0.197, 0.017, 16, 88)
  const hand = new T.SphereGeometry(1, 20, 16)
  mesh(wheel, ring, leather, 0, 0, 0)
  for (const d of [-1, 1]) {
    box(wheel, metal, d * 0.096, -0.011, 0, 0.196, 0.042, 0.015).rotation.z = d * 0.19
    mesh(wheel, hand, skin, d * 0.191, 0.021, 0.006, 0.046, 0.057, 0.035)
    mesh(wheel, hand, skin, d * 0.171, 0.051, 0.029, 0.023, 0.031, 0.014)
    for (let i = 0; i < 4; i++)
      mesh(wheel, hand, skin, d * 0.195, -0.01 + i * 0.021, 0.027, 0.029, 0.013, 0.016)
    const arm = group(wheel, d * 0.202, 0.013, 0.04)
    arm.rotation.z = d * 0.39
    arm.rotation.x = -0.94
    mesh(arm, new T.CylinderGeometry(0.044, 0.044, 0.049, 28), 0xf6edda, 0, -0.029, 0)
    mesh(arm, new T.CylinderGeometry(0.05, 0.08, 0.385, 28), suit, 0, -0.235, 0)
  }
  box(wheel, metal, 0, -0.115, 0, 0.046, 0.174, 0.014)
  mesh(wheel, new T.CylinderGeometry(0.067, 0.068, 0.044, 36), leather, 0, 0, 0.008).rotation.x = Math.PI / 2
  box(cab, leather, 0, -0.446, -0.854, 3, 0.394, 0.398)
  box(cab, leather, 0, -0.658, -0.691, 3, 0.63, 0.13)
  box(cab, metal, 0, -0.303, -0.643, 3, 0.009, 0.018)
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.159
    mesh(cab, new T.TorusGeometry(0.076, 0.006, 9, 48), metal, x, -0.242, -0.626)
    mesh(cab, new T.CircleGeometry(0.075, 48), leather, x, -0.242, -0.627)
    for (let k = 0; k <= 14; k++) {
      const a = -0.54 + (4.24 * k) / 14
      box(
        cab,
        0xece1cd,
        x + 0.064 * Math.cos(a),
        -0.242 + 0.064 * Math.sin(a),
        -0.62,
        0.012,
        0.003,
        0.003,
      ).rotation.z = a
    }
  }
  const pointer = group(cab, 0, -0.242, -0.61)
  box(pointer, 0xf13919, 0.028, 0, 0, 0.064, 0.005, 0.004)
  cab.visible = false
  cab.traverse((o) => {
    o.castShadow = false
  })
  return (on, p) => {
    cab.visible = on
    if (on) {
      wheel.rotation.z = -p.steer * 0.54
      pointer.rotation.z = 3.68 - p.speed * 0.104
    }
  }
}
