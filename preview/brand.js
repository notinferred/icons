const byId = id => document.getElementById(id)

function switcher(id, attribute, select) {
  const buttons = byId(id).querySelectorAll('button')
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button))
      select(button.dataset[attribute])
    })
  }
}

switcher('background', 'ground', ground => {
  const light = ground === 'light'
  byId('sample').dataset.ground = ground
  byId('symbol-link').href = byId('sample-iris').src = light ? '/brand/iris-dark.svg' : '/brand/app-icon.svg'
  byId('wordmark-link').href = byId('sample-wordmark').src = light ? '/brand/wordmark-dark.svg' : '/brand/wordmark.svg'
})

switcher('contrast', 'mode', mode => {
  byId('palette').dataset.mode = mode
  byId('standard').hidden = mode !== 'dark'
  byId('high').hidden = mode !== 'high'
})
if (matchMedia('(prefers-contrast: more)').matches) byId('contrast').lastElementChild.click()

let timer
for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const value = button.dataset.copy
    const status = byId('status')
    try {
      await navigator.clipboard.writeText(value)
      status.textContent = 'Copied ' + value
    } catch {
      const range = document.createRange()
      range.selectNodeContents(button.querySelector('code'))
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent = 'Color selected. Use Copy to save it.'
    }
    clearTimeout(timer)
    timer = setTimeout(() => { status.textContent = '' }, 2600)
  })
}
