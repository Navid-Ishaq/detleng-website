/* DeTLeng Human + AI: appearance only; no form or API changes. */
(function () {
  'use strict';
  const key = 'detleng-humanai-theme';
  const root = document.documentElement;
  const bright = document.getElementById('dt-bright-v3');
  if (!bright) return;
  let theme = 'dark';
  try { if (localStorage.getItem(key) === 'light') theme = 'light'; } catch (_) {}
  function apply(next, save) {
    theme = next === 'light' ? 'light' : 'dark';
    root.dataset.theme = theme;
    bright.media = theme === 'light' ? 'all' : 'not all';
    const button = document.getElementById('dt-theme-toggle');
    if (button) {
      const light = theme === 'light';
      button.setAttribute('aria-pressed', String(light));
      button.title = light ? 'Switch to dark mode' : 'Switch to light mode';
      button.querySelector('.dt-theme-label').textContent = light ? 'Dark mode' : 'Light mode';
    }
    if (save) { try { localStorage.setItem(key, theme); } catch (_) {} }
  }
  apply(theme, false);
  function setup() {
    const button = document.getElementById('dt-theme-toggle');
    if (!button) return;
    apply(theme, false);
    button.addEventListener('click', () => apply(theme === 'dark' ? 'light' : 'dark', true));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup, {once:true});
  else setup();
})();
