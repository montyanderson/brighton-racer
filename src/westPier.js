import * as T from 'three'
import { fixedWall } from './streets.js'
import { cube } from './art.js'
import { mobile, safe } from './device.js'
import { ironwork, westHead, westPoint } from './westPierPlan.js'

// Share two draw calls between the entire framework and the detached
// iron legs. Most members are below one pixel from the seafront. Sort
// by detail once and vary the instance count without uploading matrices.
export function westPier(scene) {
  const group = new T.Group()
  group.name = 'West Pier'
  group.position.set(westHead.x, westHead.y, westHead.z)
  group.rotation.y = -westHead.angle
  group.updateMatrix()
  group.matrixAutoUpdate = false
  scene.add(group)
  const bars = [[], [], []],
    legs = []
  ironwork(
    (a, b, w, col, lod, d) => bars[lod].push([a, b, w, col, d]),
    (x, z, h, w, lean) => {
      legs.push([[x, -2, z], [x + lean, h, z], w, 0x523324, w])
      fixedWall(westPoint(x - w * 0.47, z), westPoint(x + w * 0.47, z), -12, westHead.y + h)
    },
    safe ? 0 : mobile ? 1 : 2,
  )

  const material = new T.MeshStandardMaterial({ metalness: 0.39, roughness: 0.722 })
  // Increase the coverage of the weathered edges on the horizon. At
  // close range the visible widths match the actual castings and flanges.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vIron;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
   vec3 transformed=position;
   vec3 origin=instanceMatrix[3].xyz;
   vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   float range=length((modelViewMatrix*vec4(origin,1.)).xyz);
   float coat=smoothstep(41.,335.,range)*${mobile ? '.19' : '.114'};
   transformed.xz*=1.+coat/max(vec2(.06),size.xz);
   vIron=(instanceMatrix*vec4(position,1.)).xyz;
   `,
      )
    shader.fragmentShader =
      'varying vec3 vIron;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
   #include <color_fragment>
   float rim=smoothstep(.19,1.62,vIron.y);
   float tint=sin(vIron.x*5.7+vIron.y*3.8+vIron.z*1.2)*sin(vIron.z*3.1-vIron.y*1.14);
   float rust=smoothstep(.1,.96,tint);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.096,.023),.53*rust);
   diffuseColor.rgb*=.329+rim*.671;
   diffuseColor.rgb+=.037*max(0.,1.-abs(vIron.y-1.2+tint*.18)*3.6);
   `,
      )
  }
  const tmp = new T.Object3D(),
    axis = new T.Vector3(),
    up = new T.Vector3(0, 1, 0),
    tint = new T.Color()
  let seed = 41
  function batch(geo, rows) {
    const o = new T.InstancedMesh(geo, material, rows.length)
    let i = 0
    for (const [a, b, w, col, d] of rows) {
      const [x, y, z] = a,
        [X, Y, Z] = b
      axis.set(X - x, Y - y, Z - z)
      const length = axis.length()
      tmp.position.set((x + X) * 0.5, (y + Y) * 0.5, (z + Z) * 0.5)
      tmp.quaternion.setFromUnitVectors(up, axis.normalize())
      tmp.scale.set(w, length + Math.min(w * 0.53, 0.14), d)
      tmp.updateMatrix()
      o.setMatrixAt(i, tmp.matrix)
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      o.setColorAt(i++, tint.set(col).multiplyScalar(0.74 + (0.51 * seed) / 4294967296))
    }
    o.layers.enable(7)
    o.computeBoundingSphere()
    o.matrixAutoUpdate = false
    group.add(o)
    return o
  }
  const frame = batch(cube, bars.flat())
  const piles = batch(new T.CylinderGeometry(0.5, 0.5, 1, mobile ? 6 : 10), legs)
  const far = bars[0].length,
    mid = far + bars[1].length,
    near = mid + bars[2].length
  group.updateMatrixWorld(true)
  function update(focus) {
    const d = (focus.x - westHead.x) ** 2 + (focus.z - westHead.z) ** 2
    group.visible = d < (mobile ? 1040 : 2180) ** 2
    if (!group.visible) return
    frame.count = d < (mobile ? 62 : 126) ** 2 ? near : d < (mobile ? 184 : 316) ** 2 ? mid : far
    piles.castShadow = frame.castShadow = !mobile && d < 180 ** 2
  }
  return { root: group, update }
}
