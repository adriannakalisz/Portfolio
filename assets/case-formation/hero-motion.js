const template = document.querySelector('#formation-motion-template');
const toggle = document.querySelector('.formation-motion-toggle');
const backgrounds = [...document.querySelectorAll('.formation-map')];

if (template && toggle && backgrounds.length) {
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = false;
  const scenes = new Map();

  function syncMotion() {
    const allowed = !preference.matches;
    toggle.hidden = !allowed;
    toggle.textContent = userPaused ? 'Play animation' : 'Pause animation';
    for (const [map, scene] of scenes) {
      map.classList.toggle('has-motion', allowed);
      if (allowed && !userPaused && scene.inView && !document.hidden) {
        scene.svg.unpauseAnimations();
      } else {
        scene.svg.pauseAnimations();
      }
    }
  }

  for (const [index, map] of backgrounds.entries()) {
    const svg = template.content.querySelector('svg').cloneNode(true);
    if (typeof svg.pauseAnimations !== 'function') break;

    // Give each copy its own path and mask IDs, so markers stay in their own scene.
    const localId = id => `formation-${index}-${id}`;
    for (const element of svg.querySelectorAll('[id]')) element.id = localId(element.id);
    for (const element of svg.querySelectorAll('[href]')) {
      element.setAttribute('href', '#' + localId(element.getAttribute('href').slice(1)));
    }
    for (const element of svg.querySelectorAll('[mask], [fill^="url(#"]')) {
      for (const attr of ['mask', 'fill']) {
        const value = element.getAttribute(attr);
        if (value?.startsWith('url(#')) element.setAttribute(attr, `url(#${localId(value.slice(5, -1))})`);
      }
    }
    map.append(svg);
    scenes.set(map, { svg, inView: false });
  }
  if (scenes.size) {
    toggle.addEventListener('click', () => { userPaused = !userPaused; syncMotion(); });
    document.addEventListener('visibilitychange', syncMotion);
    preference.addEventListener('change', syncMotion);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        for (const entry of entries) scenes.get(entry.target).inView = entry.isIntersecting;
        syncMotion();
      });
      for (const map of scenes.keys()) observer.observe(map);
    } else {
      for (const scene of scenes.values()) scene.inView = true;
    }
    syncMotion();
  }
}
