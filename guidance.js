// Shared by practice screens and component tutorials. Keys are independent of the host page.
globalThis.GreekyGuidance = (() => {
  const dismissed = new Set();
  return {
    dismissed(key) {
      if (dismissed.has(key)) return true;
      try {
        return Boolean(localStorage.getItem(key));
      } catch {
        return false;
      }
    },
    dismiss(key) {
      dismissed.add(key);
      try {
        localStorage.setItem(key, 'dismissed');
      } catch {
        // Remember dismissal for this visit even when local storage is unavailable.
      }
    },
    // Heading and text are trusted, static application copy.
    markup({ heading, text, open, id = 'question-help', dismissLabel = 'Got It', inline = false }) {
      return `<div class="local-help">
        ${inline ? '' : `<button type="button" data-action="help" aria-expanded="${open}" aria-controls="${id}">Help</button>`}
        <section id="${id}" aria-labelledby="${id}-heading" ${open ? '' : 'hidden'}>
          <div class="help-heading"><h3 id="${id}-heading">${heading}</h3>
            ${inline ? '' : '<button type="button" data-action="close-help" aria-label="Close Guidance">×</button>'}</div>
          <p>${text}</p>
          <button type="button" data-action="close-help">${dismissLabel}</button>
        </section>
      </div>`;
    },
  };
})();
