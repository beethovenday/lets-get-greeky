(() => {
  const key = 'greeky.appearance.v1';
  let theme = 'light';
  let savedLocally = true;
  const read = () => {
    if (!savedLocally) return;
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
  function applyExplicitChoice(event) {
    const control = event.target;
    if (control instanceof HTMLInputElement && control.checked &&
        control.matches('input[type="radio"][data-student-appearance]') &&
        (control.value === 'light' || control.value === 'dark') && control.value !== theme) {
      setTheme(control.value);
    }
  }
  // Listen before descendant handlers and cover pointer and keyboard radio activation.
  document.addEventListener('input', applyExplicitChoice, true);
  document.addEventListener('change', applyExplicitChoice, true);
  window.addEventListener('pageshow', () => { read(); render(); });
  function setTheme(value) {
    theme = value;
    render();
    try {
      localStorage.setItem(key, theme);
      savedLocally = true;
    } catch {
      savedLocally = false;
    }
  }
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    savedLocally = true;
    theme = event.newValue === 'dark' ? 'dark' : 'light';
    render();
  });
})();
