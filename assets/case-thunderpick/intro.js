(() => {
  const t = window.portfolioTranslate || (value => value);
  const film = document.querySelector(".th-intro-film");
  if (!film) return;
  const video = film.querySelector("video");
  const source = video.querySelector("source");
  const controls = film.querySelector(".th-intro-controls");
  const play = film.querySelector(".th-intro-play");
  const sound = film.querySelector(".th-intro-sound");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let attemptedAutoplay = false;

  function sync() {
    const playing = !video.paused && !video.ended;
    const audible = !video.muted && video.volume > 0;
    film.classList.toggle("is-playing", playing);
    const action = playing ? "Pause video" : video.ended ? "Replay video" : "Play video";
    play.setAttribute("aria-label", t(action));
    play.title = t(action);
    sound.setAttribute("aria-pressed", String(audible));
    sound.title = t(audible ? "Mute sound" : "Turn sound on");
  }

  function start() {
    video.play().catch(sync);
  }

  function fallback() {
    video.controls = true;
    controls.hidden = true;
  }

  video.muted = true;
  for (const event of ["play", "playing", "pause", "ended", "volumechange"]) {
    video.addEventListener(event, sync);
  }
  video.addEventListener("error", fallback);
  source.addEventListener("error", fallback);
  play.addEventListener("click", () => {
    attemptedAutoplay = true;
    if (video.paused || video.ended) start();
    else video.pause();
  });
  sound.addEventListener("click", () => {
    attemptedAutoplay = true;
    const enable = video.muted || video.volume === 0;
    video.muted = !enable;
    if (enable) {
      if (video.volume === 0) video.volume = 1;
      if (video.paused || video.ended) start();
    }
    sync();
  });

  controls.hidden = false;
  video.controls = false;
  sync();

  // Play once when the visitor reaches the clip; never restart on scroll.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        video.pause();
      } else if (entry.intersectionRatio >= 0.2 && !attemptedAutoplay && !reducedMotion.matches) {
        attemptedAutoplay = true;
        start();
      }
    }, { threshold: [0, 0.2] });
    observer.observe(video);
  } else if (!reducedMotion.matches) {
    attemptedAutoplay = true;
    start();
  }
})();
