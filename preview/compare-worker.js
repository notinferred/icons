import { indexMasks, rank } from './lib/similarity.mjs'

let index
self.onmessage = ({ data: { id, batch, filters } }) => {
  if (batch) index = indexMasks(batch.items, batch.masks, batch.side)
  self.postMessage({ id, ...rank(index, filters) })
}
