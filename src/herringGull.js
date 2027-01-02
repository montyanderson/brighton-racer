import * as T from 'three'

// Feet at the origin, beak to -Z. A second position stream unfolds the
// primaries and tucks up the legs. Above it the two wing joints are free
// to flex in either pose, without one skeleton per bird.
export function plumage(close) {
  const rest = [],
    glide = [],
    indices = [],
    parts = [],
    colours = []
  const add = (p, q, part, c) => {
    const i = rest.length / 3
    rest.push(...p)
    glide.push(...q)
    colours.push(...c)
    parts.push(part)
    return i
  }
  const rgb = (h) => new T.Color(h).toArray()
  const snow = rgb(0xfffdf4),
    silk = rgb(0xdddcd8),
    mantle = rgb(0xb1bbc2),
    slate = rgb(0x84909b)
  const gold = rgb(0xf5aa16),
    black = rgb(0x191f24),
    red = rgb(0xc7371f),
    pink = rgb(0xcb8568),
    cream = rgb(0xf9d996)
  const face = (a, b, c, d, flip) => (flip ? indices.push(c, b, a, a, d, c) : indices.push(a, b, c, c, d, a))
  function skin(rows, n, tint, part = 0) {
    for (const [j, [z, y, w, h, offset = 0]] of rows.entries()) {
      for (let k = 0; k < n; k++) {
        const a = (2 * Math.PI * k) / n
        const x = offset + w * Math.cos(a)
        const point = [x, y + h * Math.sin(a), z]
        const fly = point.slice()
        if (part === 1) {
          fly[1] -= 0.054
          fly[2] -= 0.039
        }
        if (part === 3) {
          fly[0] *= 0.8
          fly[2] += (0.144 - point[1]) * 1.08
          fly[1] = 0.114 + 0.393 * point[1]
        }
        const back = part === 0 && tint === snow && z > -0.11 && Math.sin(a) > 0.31
        const i = add(point, fly, part, back ? mantle : tint)
        if (j) {
          const prev = k === 0 ? i + n - 1 : i - 1
          face(prev - n, i - n, i, prev)
        }
      }
    }
  }
  skin(
    [
      [-0.195, 0.249, 0.01, 0.021],
      [-0.129, 0.218, 0.064, 0.078],
      [-0.04, 0.193, 0.091, 0.094],
      [0.058, 0.203, 0.084, 0.072],
      [0.148, 0.207, 0.043, 0.036],
      [0.242, 0.195, 0.036, 0.006],
    ],
    close ? 10 : 5,
    snow,
  )
  skin(
    [
      [-0.255, 0.314, 0.006, 0.014],
      ...(close ? [[-0.243, 0.321, 0.036, 0.041]] : []),
      [-0.218, 0.323, 0.053, 0.057],
      ...(close ? [[-0.179, 0.321, 0.061, 0.068]] : []),
      [-0.152, 0.309, 0.058, 0.069],
      [-0.111, 0.277, 0.032, 0.051],
      ...(close ? [[-0.092, 0.256, 0.006, 0.019]] : []),
    ],
    close ? 10 : 5,
    snow,
    1,
  )
  skin(
    [
      [-0.332, 0.286, 0.003, 0.009],
      [-0.319, 0.304, 0.012, 0.015],
      [-0.278, 0.307, 0.01, 0.011],
      [-0.22, 0.311, 0.021, 0.019],
    ],
    close ? 7 : 4,
    gold,
    1,
  )
  skin(
    [
      [0.09, 0.196, 0.032, 0.023],
      [0.239, 0.201, 0.072, 0.012],
      [0.298, 0.205, 0.088, 0.004],
    ],
    close ? 7 : 4,
    silk,
  )
  for (const s of [-1, 1]) {
    if (close) {
      for (const [width, x, col] of [
        [0.015, 0.054, cream],
        [0.006, 0.061, black],
      ]) {
        skin(
          [
            [-0.201 - width, 0.336, 0.002, 0.002, s * x],
            [-0.201, 0.336, width * 0.393, width, s * x],
            [-0.201 + width, 0.336, 0.002, 0.002, s * x],
          ],
          6,
          col,
          1,
        )
      }
      skin(
        [
          [-0.32, 0.289, 0.002, 0.004, s * 0.009],
          [-0.304, 0.294, 0.004, 0.006, s * 0.012],
          [-0.293, 0.294, 0.001, 0.003, s * 0.009],
        ],
        5,
        red,
        1,
      )
    }
    const sections = close ? 6 : 3
    const foot = [
      [0.009, -0.002, 0.007],
      [0.063, 0.012, 0.0078],
      [0.073, 0.014, 0.009],
      [0.126, -0.016, 0.011],
    ]
    for (const [i, [y, z, r]] of foot.entries())
      for (let k = 0; k < sections; k++) {
        const angle = (k * 2 * Math.PI) / sections
        const x = s * 0.033 + r * Math.cos(angle),
          u = z + r * Math.sin(angle)
        const v = add([x, y, u], [x * 0.8, 0.114 + 0.393 * y, u + (0.144 - y) * 1.08], 3, pink)
        if (i) {
          const prev = k === 0 ? v + sections - 1 : v - 1
          face(prev - sections, v - sections, v, prev, true)
        }
      }
    skin(
      [
        [-0.052, 0.005, 0.022, 0.004, s * 0.041],
        [-0.008, 0.01, 0.01, 0.01, s * 0.032],
        [0.011, 0.006, 0.007, 0.004, s * 0.034],
      ],
      close ? 5 : 3,
      pink,
      3,
    )
    // Rows from the shoulder through the elbow and carpal joint to the
    // wingtip. u runs from the leading to the trailing edge of each row.
    const joint = [
      [0.016, 0.26, -0.131, 0.198, 0.028, 0.256, -0.132, 0.203, 0.049],
      [0.188, 0.311, -0.112, 0.193, 0.083, 0.232, -0.096, 0.157, 0.071],
      [0.342, 0.308, -0.154, 0.169, 0.093, 0.211, -0.021, 0.167, 0.073],
      [0.445, 0.286, -0.146, 0.163, 0.08, 0.209, 0.054, 0.138, 0.063],
      [0.568, 0.244, -0.087, 0.143, 0.064, 0.204, 0.136, 0.092, 0.046],
      [0.693, 0.203, 0.004, 0.086, 0.052, 0.196, 0.209, 0.068, 0.031],
      [0.745, 0.185, 0.091, 0.009, 0.047, 0.193, 0.281, 0.011, 0.009],
    ]
    function feather(i, u, col, lift = 0) {
      const [x, y, z, d, fx, fy, fz, fd, fh] = joint[i]
      const camber = 0.019 * Math.sin(u * Math.PI)
      return add(
        [s * (fx + camber + lift), fy + fh * (0.54 - u) + lift, fz + u * fd],
        [s * x, y + camber + lift, z + u * d],
        2,
        col,
      )
    }
    let last
    for (let i = 0; i < joint.length; i++) {
      const dark = i >= 5
      const colour = i === 6 ? snow : dark ? black : i >= 4 ? slate : mantle
      const line = close
        ? [
            feather(i, 0, colour),
            feather(i, 0.34, colour),
            feather(i, 0.76, dark ? black : slate),
            feather(i, 0.988, dark ? black : snow),
          ]
        : [feather(i, 0, colour), feather(i, 0.99, colour)]
      if (last) for (let j = 1; j < line.length; j++) face(last[j - 1], last[j], line[j], line[j - 1], s < 0)
      last = line
    }
    if (close)
      for (let j = 1; j <= 4; j++) {
        const v = j * 0.174
        const id = feather(4, v, black, 0.002)
        feather(4, v + 0.11, black, 0.001)
        feather(5, v + 0.095, snow, 0.006)
        feather(5, v, black, 0.009)
        face(id, id + 1, id + 2, id + 3, s < 0)
        const tip = feather(5, v, snow, 0.01)
        feather(5, v + 0.086, snow, 0.009)
        const x = 0.669 + 0.074 * Math.sin(v * 3.85)
        add(
          [s * 0.055, 0.204 - v * 0.018, 0.296 - v * 0.033],
          [s * x, 0.174 + v * 0.016, 0.065 + 0.076 * v],
          2,
          snow,
        )
        indices.push(tip, tip + 1, tip + 2)
      }
  }
  const geo = new T.BufferGeometry()
  const attr = (v, n = 3) => new T.Float32BufferAttribute(v, n)
  geo.setIndex(indices)
  geo.setAttribute('color', attr(colours))
  geo.setAttribute('part', attr(parts, 1))
  geo.setAttribute('position', attr(glide))
  geo.computeVertexNormals()
  geo.setAttribute('openNormal', geo.getAttribute('normal').clone())
  geo.setAttribute('openWing', geo.getAttribute('position'))
  geo.setAttribute('position', attr(rest))
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  return geo
}

export function feathers() {
  const material = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      String.raw`
     attribute vec3 openWing;
     attribute vec3 openNormal;
     attribute float part;
     attribute vec4 movement;
     mat2 twist(float a){
       float co=cos(a), si=sin(a);
       return mat2(co,si,-si,co);
     }
     vec3 featherPosition(vec3 p,float isPosition){
       if(part==2.){
         float s=sign(openWing.x);
         if(abs(openWing.x)>.3421){
           vec2 wrist=vec2(.342*s,.308)*isPosition;
           p.xy=wrist+twist(movement.z*s)*(p.xy-wrist);
         }
         vec2 joint=vec2(.044*s,.235)*isPosition;
         p.xy=joint+twist(movement.y*s)*(p.xy-joint);
       }else if(part==1.){
         vec2 neck=vec2(0.,-.148)*isPosition;
         p.xz=neck+twist(movement.w)*(p.xz-neck);
       }
       return p;
     }
   ` +
      shader.vertexShader
        .replace(
          '#include <beginnormal_vertex>',
          'vec3 objectNormal=featherPosition(mix(normal,openNormal,movement.x),0.);',
        )
        .replace(
          '#include <begin_vertex>',
          'vec3 transformed=featherPosition(mix(position,openWing,movement.x),1.);',
        )
  }
  material.customProgramCacheKey = () => 'herring'
  return material
}
