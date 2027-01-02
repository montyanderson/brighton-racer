import { buildEstate } from './model.js'
self.onmessage = ({ data }) => {
  const pieces = buildEstate(data.compact)
  const buffers = pieces.flatMap((piece) =>
    Object.values(piece)
      .filter(ArrayBuffer.isView)
      .map((a) => a.buffer),
  )
  self.postMessage(pieces, buffers)
  self.close()
}
