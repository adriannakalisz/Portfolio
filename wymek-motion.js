(() => {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const videos = new Map(Array.from(document.querySelectorAll("video[data-wy-loop]"), video =>
    [video, { visible: false, manualPause: false, programPause: false }]));

  function pause(video, state) {
    if (video.paused) return;
    state.programPause = true;
    video.pause();
  }

  function update(video, state) {
    if (!state.visible || document.hidden) {
      pause(video, state);
    } else if (!motion.matches && !state.manualPause) {
      video.play().catch(() => { /* Keep native controls if autoplay is blocked. */ });
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const state = videos.get(entry.target);
      state.visible = entry.intersectionRatio >= .3;
      update(entry.target, state);
    }
  }, { threshold: .3 });

  for (const [video, state] of videos) {
    video.muted = true;
    video.addEventListener("pause", () => {
      if (!state.programPause) state.manualPause = true;
      state.programPause = false;
    });
    video.addEventListener("play", () => { state.manualPause = false; });
    observer.observe(video);
  }

  document.addEventListener("visibilitychange", () => {
    for (const [video, state] of videos) update(video, state);
  });
  motion.addEventListener("change", () => {
    for (const [video, state] of videos) {
      if (motion.matches) pause(video, state);
      else update(video, state);
    }
  });
})();
