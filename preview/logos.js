const picker = document.querySelector('#artwork')
const sample = picker.querySelector('.sample')
const image = sample.querySelector('img')
const dimensions = document.querySelector('#dimensions')

function selectLogo() {
  const { project, piece, tone } = picker.elements
  const name = project.value
  const label = picker.querySelector('[name=project]:checked + img').alt
  const partner = name === 'icons'
  document.querySelector('#pieces').hidden = partner
  document.querySelector('#partner').hidden = !partner
  const artwork = partner ? 'combined' : piece.value
  const file = '/identity/' + name + '-' + artwork + '-' + tone.value
  const title = [label, partner ? 'partner logo' : artwork, tone.value].join(' · ')
  sample.dataset.project = name
  sample.dataset.mode = tone.value
  sample.dataset.piece = artwork
  image.alt = title
  image.src = file + '.svg'
  const bundle = document.querySelector('#bundle')
  bundle.href = '/logos/' + name + '-logos.zip'
  bundle.textContent = partner ? 'Partner logo · ZIP' : label + ' logos · ZIP'
  for (const type of ['svg', 'png']) {
    const link = document.getElementById(type)
    link.href = file + '.' + type
    link.setAttribute('aria-label', 'Download ' + title + ' ' + type.toUpperCase())
  }
  dimensions.textContent = (artwork === 'wordmark' ? 41 : 34) + ' px min. height'
}

picker.addEventListener('change', selectLogo)
window.addEventListener('pageshow', selectLogo)
selectLogo()
