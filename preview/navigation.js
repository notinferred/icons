const bar = document.querySelector('.site-bar')
function dismiss(event) {
  const panel = bar.querySelector('details[open]')
  if (panel && !panel.contains(event.target)) panel.open = false
}

function closeMenu(target) {
  const panel = target.closest('details[open]')
  if (!panel) return
  panel.open = false
  panel.querySelector('summary').focus()
}

document.addEventListener('click', dismiss)
document.addEventListener('focusin', dismiss)
bar.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu(event.target)
})
// Close before a gallery action opens a dialog so focus returns to a visible control.
bar.addEventListener('click', event => {
  if (event.target.closest('a, button')) closeMenu(event.target)
}, true)
