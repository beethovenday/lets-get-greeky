(() => {
  const key = 'greeky.appearance.v1';
  let theme = 'light';
  const read = () => {
    try {
      theme = localStorage.getItem(key) === 'dark' ? 'dark' : 'light';
    } catch {
      // Keep the current appearance for this visit.
    }
  };
  read();
  const render = () => {
    document.documentElement.dataset.appearance = theme;
    for (const control of document.querySelectorAll('[data-appearance-toggle]')) {
      control.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  };
  render();
  document.addEventListener('DOMContentLoaded', render);
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-appearance-toggle]')) return;
    setTheme(theme === 'light' ? 'dark' : 'light');
  });
  document.addEventListener('change', event => {
    if (event.target.matches('[data-student-appearance]')) setTheme(event.target.value);
  });
  window.addEventListener('pageshow', () => { read(); render(); });
  function setTheme(value) {
    theme = value;
    render();
    try {
      localStorage.setItem(key, theme);
    } catch {
      // Changing appearance never interrupts practice.
    }
  }
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    theme = event.newValue === 'dark' ? 'dark' : 'light';
    render();
  });
})();
