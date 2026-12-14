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
changeLanguage(localStorage.lang === 'en' ? 'en' : 'tr')
toggleTheme(localStorage.theme ? localStorage.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches)
langButton.onclick = () => changeLanguage(localStorage.lang = langButton.textContent.toLowerCase())
themeButton.onclick = () => {
  toggleTheme(!document.body.classList.contains('dark'))
  localStorage.theme = document.body.classList.contains('dark') ? 'dark' : 'light'
}
const tr = (a,b) => document.documentElement.lang === 'tr' ? a : b
