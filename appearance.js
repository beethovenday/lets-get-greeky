(() => {
  const key = 'greeky.appearance.v1';
  let theme = 'light';
  try {
    if (localStorage.getItem(key) === 'dark') theme = 'dark';
  } catch {
    // Keep the appearance usable for this visit.
  }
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
    theme = theme === 'light' ? 'dark' : 'light';
    render();
    try {
      localStorage.setItem(key, theme);
    } catch {
      // Changing appearance never interrupts practice.
    }
  });
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    theme = event.newValue === 'dark' ? 'dark' : 'light';
    render();
  });
})();
