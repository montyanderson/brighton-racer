import * as T from 'three'
import { mobile, safe } from './device.js'

// These URLs don't request a single image until a player approaches the station.
const files = import.meta.glob('./textures/station/*.jpg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
})

export function railSurfaces() {
  const loader = new T.ImageLoader()
  // Decode the original files on the image queue. Making bitmaps from
  // decoded <img> elements can synchronously flip all four pixel buffers.
  const bitmaps =
    !mobile && typeof createImageBitmap === 'function'
      ? new T.ImageBitmapLoader().setOptions({ imageOrientation: 'flipY' })
      : null
  const suffix = safe ? '-safe' : mobile ? '-small' : ''
  function surface(name, paint, wrap = true) {
    // Preserve the base paint on cold or interrupted downloads. In particular,
    // a missing texture must never hold up construction of the collision mesh.
    const chip = document.createElement('canvas')
    chip.width = chip.height = 1
    const ctx = chip.getContext('2d')
    ctx.fillStyle = paint
    ctx.fillRect(0, 0, 1, 1)
    const map = new T.Texture(chip)
    map.name = 'Station ' + name
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = mobile ? 2 : 8
    if (wrap) map.wrapS = map.wrapT = T.RepeatWrapping
    map.needsUpdate = true
    const url = files[`./textures/station/${name}${suffix}.jpg`]
    function apply(image) {
      // A player may have arrived before this download, in which case
      // WebGL already allocated immutable 1px storage for the paint chip.
      map.dispose()
      map.image = image
      map.needsUpdate = true
    }
    const fallback = () => loader.load(url, apply)
    if (bitmaps) bitmaps.load(url, apply, undefined, fallback)
    else fallback()
    return map
  }
  return {
    arcades: surface('arcades', '#c4a574', false),
    flags: surface('flags', '#bdb8af'),
    lead: surface('lead', '#8c9095'),
    pane: surface('pane', '#a5bec5'),
    tracks: surface('tracks', '#86837d', false),
  }
}
