const root = document.documentElement;
const themeButton = document.querySelector('.theme-toggle');

const savedTheme = localStorage.getItem('sp-theme');
if (savedTheme) {
  root.dataset.theme = savedTheme;
}
themeButton.setAttribute('aria-pressed', root.dataset.theme !== 'light');

themeButton.addEventListener('click', () => {
  const nextTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = nextTheme;
  localStorage.setItem('sp-theme', nextTheme);
  themeButton.setAttribute('aria-pressed', nextTheme === 'dark');
});