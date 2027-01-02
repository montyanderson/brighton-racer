import { mason } from './mason.js'
import { eastLawn } from './east.js'
import { lilyBed } from './lilies.js'
import { court } from './west.js'

self.onmessage = ({ data }) => {
  const m = mason(data.compact)
  eastLawn(m)
  court(m)
  lilyBed(m)
  const pieces = m.bake()
  const buffers = pieces.flatMap((piece) =>
    Object.values(piece)
      .filter(ArrayBuffer.isView)
      .map((v) => v.buffer),
  )
  self.postMessage(pieces, buffers)
  self.close()
}
