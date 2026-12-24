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

const menuButton = document.querySelector('.menu-button');
const menuLinks = document.querySelectorAll('.mobile-menu a');

function setMenu(open) {
  root.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', open);
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuButton.addEventListener('click', () => {
  setMenu(!root.classList.contains('menu-open'));
});

menuLinks.forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    setMenu(false);
  }
});