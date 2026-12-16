import { inkBounds } from '../scripts/geometry.mjs'
import { guides } from '../scripts/grid.mjs'

// Individual redraws carry more specific instructions in adjustments.json.
const advice = {
  actions: 'Keep the action clear of its modifier. Switch between states and check that the shared edges stay still.',
  navigation: 'Compare the arrowhead and stem against the opposite direction. Keep the tip on the intended axis.',
  status: 'Keep the inner sign legible with the surrounding shape in one colour. Check the space on both sides of the sign.',
  text: 'Align the text strokes with a common baseline. Preserve the difference between an alignment and a paragraph mark.',
  layout: 'Check the open area in each pane. Equal gutters should still look even at 16 px.',
  files: 'Begin with the shared page or folder outline. Leave the fold visible and reserve space for the modifier.',
  data: 'Keep neighbouring marks distinct. Compare the baseline and first interval with the other charts.',
  dev: 'Keep delimiters and links separate at small sizes. Retain the direction of a connector or command.',
  security: 'Keep the identifying opening clear. Compare the teeth, shackle or shield edge with the rest of the family.',
  people: 'Separate heads from shoulders. Check the gesture at 16 px before adding a finger or facial detail.',
  communication: 'Keep the receiver, speech tail or envelope fold recognisable. Let a status symbol occupy the open corner.',
  media: 'Check the direction and spacing of the playback marks. Keep cutouts in filled areas visible at small sizes.',
  time: 'Use the family dial or calendar edge. Compare the hand positions or header height against adjacent controls.',
  devices: 'Keep the screen or device opening legible. Centre the small controls on the housing.',
  business: 'Distinguish a note, a coin and a payment card by outline. Keep amounts and currency details secondary.',
  maps: 'Show what carries the load. Check the ground line, wheel contact and the direction of travel at 16 px.',
  nature: 'Keep the defining natural contour. Leave visible air between a cloud, its weather marks and the horizon.',
  science: 'Keep the part that identifies the instrument or subject. Test the smallest opening before adding graduations.',
  industry: 'Keep connected parts in contact. Look for a gap where a handle, axle or support meets the body.',
  home: 'Check the balance between the main body and its feet, handles or hinges. Keep the identifying detail open.',
  food: 'Check the outer profile before adding texture. Keep the rim, stem or bite distinct from the body.',
  sports: 'Read the action at arm’s length. Separate the equipment from the body except where the person makes contact.',
  animals: 'Start with the species silhouette. Check ears, beak, tail or wings before adding facial detail.',
  shapes: 'Compare opposite sides against the centre axes. Leave the same apparent space around related symbols.',
  editor: 'Keep the distinction between a curve, a control point and a handle. Check that the end points meet the line.'
}

function dimensions(d, pen) {
  const [left, top, right, bottom] = inkBounds(d, pen)
  return [right - left, bottom - top, Math.min(left, top, 24 - right, 24 - bottom)].map(n => Number(n.toFixed(2)))
}

export function study({ review, weights }) {
  const items = review.items.map(i => {
    if (!advice[i.group]) throw Error('Missing UI theme advice for ' + i.group)
    const { standard, regular, bold } = weights[i.id]
    const bounds = {
      standard: standard ? dimensions(standard, 0) : dimensions((i.standard ?? i.stroke).d, 1.6),
      regular: dimensions(regular, 0),
      bold: dimensions(bold, 0)
    }
    return { ...i, bounds }
  })
  return { ...review, items, guides, advice }
}
