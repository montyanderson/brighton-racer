// Offline, optional. The compressed results are checked in. Asset authors
// and original CC0 downloads are linked in docs/materials.md.
import sharp from 'sharp'
import { access, mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const source = 'references/surfaces'
const output = 'src/textures/streets'
await mkdir(source, { recursive: true })
await mkdir(output, { recursive: true })
const pixels = 1024
async function read(id, key) {
  const filename = id + '_' + key + '_1k.jpg'
  const path = source + '/' + filename
  try {
    await access(path)
  } catch {
    if (!process.argv.includes('--fetch')) throw Error('Missing ' + path + '. Use --fetch to download.')
    const url = 'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/' + id + '/' + filename
    const res = await fetch(url)
    if (!res.ok) throw Error(url + ' returned ' + res.status)
    const bytes = Buffer.from(await res.arrayBuffer())
    assert.equal((await sharp(bytes).metadata()).width, pixels)
    await writeFile(path, bytes)
  }
  const { data, info } = await sharp(path).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  assert.ok(info.width === pixels && info.height === pixels && info.channels === 3)
  return data
}

const channel = (x) => Math.max(0, Math.min(255, Math.round(x)))
const image = (data) => sharp(data, { raw: { width: pixels, height: pixels, channels: 3 } })
for (const [id, name, mean, level, gain, occlusion, rough] of [
  ['brick_wall_006', 'brick', 125, 181, 1.06, 214, 201],
  ['white_stucco_02', 'stucco', 173, 216, 1.27, 211, 226],
  ['concrete_pavement', 'flags', 117, 159, 1.37, 208, 220],
  ['asphalt_04', 'road', 130, 87, 0.92, 246, 238],
  ['clean_pebbles', 'beach', 138, 122, 1.775, 190, 196],
  ['large_pebbles', 'flint', 59, 101, 2.05, 200, 232],
  ['wood_planks_grey', 'timber', 68, 131, 1.847, 249, 215],
]) {
  const diff = await read(id, 'diff')
  const arm = await read(id, 'arm')
  const detail = await read(id, 'nor_gl')
  const stones = name === 'beach',
    flint = name === 'flint'
  const height = stones || flint ? await read(id, 'disp') : null
  for (let i = 0; i < diff.length; i += 3) {
    const r = diff[i],
      g = diff[i + 1],
      b = diff[i + 2]
    const y = r * 0.22 + g * 0.69 + b * 0.09
    // Retain the fine colour variation. The facade survey supplies the
    // broader pigment, so don't multiply every brick wall by a red tint.
    const base = level + (y - mean) * gain + (arm[i] - occlusion) * (stones ? 0.491 : 0.26)
    const tint = flint ? 0.48 : stones ? 1.71 : name === 'brick' ? 0.17 : name === 'flags' ? 0.52 : 0.73
    diff[i] = channel(base + (r - y) * tint)
    diff[i + 1] = channel(base + (g - y) * tint)
    diff[i + 2] = channel(base + (b - y) * tint)
    // One GPU sample for both tangent-space slopes and micro-roughness.
    // The foreshore and flint use height in B for parallax. Distance from
    // the moving waterline controls the roughness of the wet pebbles.
    detail[i + 2] = height ? height[i] : channel(127.5 + 3.1 * (arm[i + 1] - rough))
  }
  const save = (file, data, edge, quality, chromaSubsampling = '4:2:0') =>
    image(data)
      .resize(edge)
      .jpeg({ quality, chromaSubsampling, optimiseCoding: true })
      .toFile(output + '/' + file + '.jpg')
  await save(name, diff, pixels, 88)
  await save(name + '-small', diff, name === 'flags' || name === 'timber' ? 320 : 448, 83)
  await save(name + '-detail', detail, name === 'stucco' || name === 'timber' ? 512 : pixels, 77, '4:4:4')
}
