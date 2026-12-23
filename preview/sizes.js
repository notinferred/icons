import { drawingAtSize, smallLimit } from './lib/drawing.mjs'
import { keyOf } from './lib/changes.mjs'

export const widths = [12, 14, 16, 18, 20, 24, 32, 48]

// Paint the same SVG at an explicit pixel density. Browser zoom or the host
// display's devicePixelRatio must not change the number of pixels in this view.
function pixels(svg, n, ink) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = n
  canvas.setAttribute('aria-hidden', 'true')
  const context = canvas.getContext('2d')
  context.scale(n / 24, n / 24)
  if (svg.hasAttribute('stroke')) {
    const path = new Path2D(svg.querySelector('path').getAttribute('d'))
    context.strokeStyle = ink
    context.lineCap = svg.getAttribute('stroke-linecap')
    context.lineJoin = svg.getAttribute('stroke-linejoin')
    context.lineWidth = Number(svg.getAttribute('stroke-width'))
    context.stroke(path)
  } else {
    for (const path of svg.querySelectorAll('path')) {
      context.fillStyle = path.getAttribute('fill') || ink
      context.fill(new Path2D(path.getAttribute('d')))
    }
  }
  return canvas
}

// The catalog records every byte change. Suppress pairs that look identical
// after path cleanup when both drawings are available in this browser.
export function sameInk(a, b) {
  function rgba(svg, n) {
    const canvas = pixels(svg, n, '#000')
    const data = canvas.getContext('2d').getImageData(0, 0, n, n).data
    canvas.width = 0
    return data
  }
  return [16, 24, 144].every(n => {
    const left = rgba(a, n)
    const right = rgba(b, n)
    for (let i = 0; i < left.length; i++) if (left[i] !== right[i]) return false
    return true
  })
}

export function sizePreview({ icon, label, copy }) {
  const dialog = document.querySelector('#proof')
  const sizes = dialog.querySelector('#proof-sizes')
  const pair = dialog.querySelector('#proof-pair')
  const note = dialog.querySelector('#proof-note')
  const file = dialog.querySelector('#proof-file')
  const density = dialog.querySelectorAll('[data-density]')
  let item, width, scale = 1

  function render() {
    const key = keyOf(item)
    const useSmall = drawingAtSize(item, width) !== item.d
    const n = width * scale
    dialog.querySelector('#proof-zoom').textContent = width + ' px magnified · ' + n + ' × ' + n + ' pixels'
    for (const b of density) b.setAttribute('aria-pressed', String(+b.dataset.density === scale))
    for (const b of sizes.children) b.setAttribute('aria-pressed', String(+b.value === width))
    // An integer zoom gives each source pixel the same area, even in a narrow dialog.
    pair.style.setProperty('--raster-size', n + 'px')
    pair.replaceChildren()
    function sample(d, title, vector = false) {
      const panel = document.createElement('figure')
      const caption = document.createElement('figcaption')
      caption.textContent = title
      const art = icon({ ...item, d }, 192)
      panel.append(vector ? art : pixels(art, n, getComputedStyle(pair).color), caption)
      pair.append(panel)
    }
    if (useSmall) {
      sample(item.d, 'Standard')
      sample(item.small, 'Small · in use')
    } else {
      sample(item.d, 'Smooth vector', true)
      sample(item.d, 'Pixels at ' + scale + '×')
    }
    let detail = item.small
      ? 'Use the small drawing through ' + smallLimit + ' px. ' + item.smallReason
      : 'One drawing at every size. Select a size above to inspect its pixels.'
    if (['services/spotify', 'services/docker', 'services/signal'].includes(key)) {
      detail = 'Inspection only at small sizes. ' + item.drawing
    } else if (['services/datadog', 'services/epicgames', 'services/postgresql'].includes(key)) {
      detail = item.drawing
    }
    note.textContent = detail
    file.textContent = useSmall ? 'Download small SVG' : 'Download standard SVG'
    file.download = item.id + (useSmall ? '-small' : '') + '.svg'
    file.href = (useSmall ? 'small/' : 'icons/') + key + '.svg'
    const hash = '#size/' + key + '/' + width
    if (location.hash !== hash) history.replaceState(null, '', hash)
  }
  for (const b of density) b.onclick = () => { scale = +b.dataset.density; render() }
  dialog.addEventListener('click', event => { if (event.target.closest('.tone')) render() })
  dialog.querySelector('#proof-link').onclick = () => copy(location.href, 'Link copied')
  dialog.addEventListener('close', () => {
    if (!dialog.open && location.hash.startsWith('#size/')) history.replaceState(null, '', '#' + keyOf(item))
  })
  return (entry, px) => {
    item = entry
    width = px
    sizes.dataset.key = keyOf(item)
    dialog.querySelector('#proof-title').textContent = label(item)
    sizes.replaceChildren(...widths.map(size => {
      const button = document.createElement('button')
      button.value = size
      button.append(icon(item, size), size + ' px')
      button.onclick = () => { width = size; render() }
      return button
    }))
    dialog.showModal()
    dialog.querySelector('#proof-title').focus({ preventScroll: true })
    dialog.scrollTop = 0
    render()
  }
}
