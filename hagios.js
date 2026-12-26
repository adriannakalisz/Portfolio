(() => {
  "use strict";
  const stage = document.querySelector("[data-hagios-loop]");
  const button = document.querySelector(".hg-pause");
  if (!stage || !button) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const t = window.portfolioTranslate || (value => value);
  let onScreen = !("IntersectionObserver" in window);
  let paused = false;
  const update = () => {
    stage.classList.toggle("hg-loop-enabled", !reduced.matches);
    stage.classList.toggle("hg-loop-paused", !onScreen || paused || document.hidden);
    button.hidden = reduced.matches;
    button.textContent = t(paused ? "Resume animation" : "Pause animation");
  };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    }, { threshold: .12 }).observe(stage);
  }
  button.addEventListener("click", () => { paused = !paused; update(); });
  reduced.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  update();
})();
