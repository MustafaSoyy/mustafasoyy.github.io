const langButton = document.querySelector('#lang')
const themeButton = document.querySelector('#mode')
function changeLanguage(code) {
  document.documentElement.lang = code
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.tr ??= el.textContent
    el.textContent = el.dataset[code]
  })
  langButton.textContent = code === 'tr' ? 'EN' : 'TR'
  if (window.refresh) window.refresh()
}
function toggleTheme(dark) {
  document.body.classList.toggle('dark',dark)
  themeButton.setAttribute('aria-pressed',String(dark))
}
// Keep the controls functional when browser storage is blocked.
function preference(key) {
  try { return localStorage.getItem(key) } catch { return null }
}
function remember(key, value) {
  try { localStorage.setItem(key, value) } catch { /* Session only */ }
}
changeLanguage(preference('lang') === 'en' ? 'en' : 'tr')
const savedTheme = preference('theme')
toggleTheme(savedTheme ? savedTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
langButton.onclick = () => {
  const code = langButton.textContent.toLowerCase()
  changeLanguage(code)
  remember('lang', code)
}
themeButton.onclick = () => {
  const dark = !document.body.classList.contains('dark')
  toggleTheme(dark)
  remember('theme', dark ? 'dark' : 'light')
}
const tr = (a,b) => document.documentElement.lang === 'tr' ? a : b
