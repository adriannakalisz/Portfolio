(() => {
  const targets = document.querySelectorAll("[data-terminal-copy]");
  const toggle = document.querySelector(".text-motion-toggle");
  if (!targets.length || !toggle || !("IntersectionObserver" in window)) return;

  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const active = new Map();
  let paused = false;
  const enabled = () => !paused && !preference.matches;

  function type(target) {
    const source = target.querySelector(".terminal-source");
    if (!source || active.has(target)) return;
    const overlay = source.cloneNode(true);
    overlay.className = "terminal-reveal";
    overlay.setAttribute("aria-hidden", "true");
    const cursor = overlay.querySelector(".terminal-caret");
    if (!cursor) return;
    cursor.remove();

    const walker = document.createTreeWalker(overlay, NodeFilter.SHOW_TEXT);
    const runs = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.data.trim()) runs.push({ node, letters: Array.from(node.data) });
    }
    const length = runs.reduce((sum, { letters }) => sum + letters.length, 0);
    if (!length) return;
    let frame;
    let last = -1;
    const duration = Math.min(2500, Math.max(420, length * 27));

    function render(count) {
      if (count === last) return;
      last = count;
      let rest = count;
      let anchor = runs[0].node;
      cursor.remove();
      for (const { node, letters } of runs) {
        const take = Math.min(rest, letters.length);
        node.data = letters.slice(0, take).join("");
        if (take) anchor = node;
        rest -= take;
      }
      anchor.after(cursor);
    }

    function finish() {
      cancelAnimationFrame(frame);
      target.classList.remove("is-typing");
      overlay.remove();
      active.delete(target);
    }

    active.set(target, finish);
    render(0);
    target.append(overlay);
    target.classList.add("is-typing");
    const start = performance.now();

    function tick(now) {
      const ratio = Math.min(1, (now - start) / duration);
      if (!enabled() || ratio >= 1) return finish();
      render(Math.max(0, Math.floor(ratio * length)));
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver((entries) => {
    if (!enabled()) return;
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.dataset.typed = "true";
      type(target);
    }
  }, { threshold: 0.18 });

  function sync() {
    root.classList.toggle("text-motion-running", enabled());
    toggle.setAttribute("aria-pressed", String(paused));
    if (enabled()) {
      targets.forEach((target) => {
        if (!target.dataset.typed) observer.observe(target);
      });
    } else {
      observer.disconnect();
      for (const finish of active.values()) finish();
    }
  }

  toggle.hidden = false;
  toggle.addEventListener("click", () => { paused = !paused; sync(); });
  preference.addEventListener("change", sync);
  sync();
})();
