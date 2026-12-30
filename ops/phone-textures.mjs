// Ship small variants, so phones never decode the desktop source images.
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
await mkdir('src/phone', { recursive: true })
for (const [file, size] of [
  ['public/sky.jpg', 768],
  ['public/brighton.png', 1024],
  ['src/textures/shopmarks.png', 768],
  ['public/fronts.jpg', 768],
  ['src/textures/market/traders.jpg', 1024],
  ['src/textures/coast/marks.jpg', 1024],
  ['src/textures/coast/views.jpg', 1024],
]) {
  const dst = 'src/phone/' + file.split('/').pop()
  const image = sharp(file).resize({ width: size, withoutEnlargement: true })
  await (
    dst.endsWith('.png')
      ? image.png(file.endsWith('shopmarks.png') ? { palette: true, dither: 0 } : {})
      : image.jpeg({ quality: 86 })
  ).toFile(dst)
}
