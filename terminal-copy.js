(() => {
  const targets = document.querySelectorAll("[data-terminal-copy]");
  if (!("IntersectionObserver" in window) || !targets.length) return;
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("is-in-view");
      observer.unobserve(target);
    }
  }, { threshold: 0.2 });
  targets.forEach((element) => observer.observe(element));
})();
