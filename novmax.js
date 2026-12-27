/* Fallback for browsers without CSS typed arithmetic. */
(() => {
  if (CSS.supports("transform", "scale(calc(100px / 1px))")) return;
  const boards = [...document.querySelectorAll(".nv-board")];
  const size = element => {
    const sourceWidth = Number(element.style.getPropertyValue("--art-w"));
    if (sourceWidth > 0) element.style.setProperty("--nv-art-scale", element.clientWidth / sourceWidth);
  };
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(items => items.forEach(item => size(item.target)));
    boards.forEach(element => {size(element); observer.observe(element);});
  } else {
    const resize = () => boards.forEach(size);
    resize();
    window.addEventListener("resize", resize, {passive:true});
  }
})();
