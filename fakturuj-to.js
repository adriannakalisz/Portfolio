(() => {
  const t = window.portfolioTranslate || (value => value);
  const page = document.querySelector('.fakturuj-case');
  const content = document.querySelector('.fakturuj-case main');
  if (!page || !content) return;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ft-detail-control';
  toggle.textContent = t('Enlarge diagrams');
  toggle.setAttribute('aria-pressed', 'false');
  content.prepend(toggle);
  toggle.addEventListener('click', () => {
    const active = page.toggleAttribute('data-ft-detail');
    toggle.textContent = t(active ? 'Fit diagrams to screen' : 'Enlarge diagrams');
    toggle.setAttribute('aria-pressed', String(active));
    for (const band of content.querySelectorAll('.ft-band:not(.ft-band-1)')) {
      if (active) band.tabIndex = 0;
      else band.removeAttribute('tabindex');
    }
  });
})();
