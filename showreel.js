(() => {
  "use strict";
  const dialog = document.querySelector(".showreel-dialog");
  if (typeof dialog?.showModal !== "function") return;
  const title = dialog.querySelector("h2");
  const player = dialog.querySelector("video");
  const error = dialog.querySelector(".showreel-error");
  let source, stream, usingFallback;

  const play = () => player.play().catch(() => {
    // Native controls are still available if the browser blocks autoplay.
  });

  function useMp4() {
    if (usingFallback || !dialog.open) return;
    usingFallback = true;
    stream?.destroy();
    stream = undefined;
    player.src = source.href;
    play();
  }

  player.addEventListener("error", () => {
    if (!dialog.open) return;
    if (!usingFallback) useMp4();
    else error.hidden = false;
  });

  for (const preview of document.querySelectorAll(".showreel-preview")) {
    preview.addEventListener("click", event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return;
      source = preview;
      usingFallback = false;
      error.hidden = true;
      title.textContent = document.getElementById(preview.dataset.title).textContent;
      player.poster = preview.querySelector("img").src;
      dialog.showModal();
      if (!preview.dataset.stream) {
        useMp4();
        return;
      }
      const playlist = new URL(preview.dataset.stream, document.baseURI).href;
      if (player.canPlayType("application/vnd.apple.mpegurl")) {
        player.src = playlist;
        play();
      } else if (window.Hls?.isSupported()) {
        stream = new Hls({ enableWorker: false });
        stream.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) useMp4();
        });
        stream.loadSource(playlist);
        stream.attachMedia(player);
        play();
      } else {
        useMp4();
      }
    });
  }

  dialog.querySelector(".showreel-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    player.pause();
    stream?.destroy();
    stream = undefined;
    player.removeAttribute("src");
    player.removeAttribute("poster");
    player.load();
    source?.focus({ preventScroll: true });
    source = undefined;
  });
})();
