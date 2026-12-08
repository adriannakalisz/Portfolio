const map = document.querySelector('.formation-map');
const svg = map?.querySelector('svg');
const toggle = document.querySelector('.formation-motion-toggle');

if (svg && toggle && typeof svg.pauseAnimations === 'function') {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let inView = true;
  let userPaused = false;

  function syncMotion() {
    const allowed = !preference.matches;
    map.classList.toggle('has-motion', allowed);
    toggle.hidden = !allowed;
    toggle.textContent = userPaused ? 'Play animation' : 'Pause animation';
    if (allowed && !userPaused && inView && !document.hidden) {
      svg.unpauseAnimations();
    } else {
      svg.pauseAnimations();
    }
  }

  toggle.addEventListener('click', () => {
    userPaused = !userPaused;
    syncMotion();
  });
  document.addEventListener('visibilitychange', syncMotion);
  preference.addEventListener('change', syncMotion);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncMotion();
    }).observe(map);
  }
  syncMotion();
}
