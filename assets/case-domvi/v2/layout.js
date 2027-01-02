(() => {
  const sizeArt = el => {
    const inner = el.querySelector(':scope > .v2-art-inner');
    if (!inner) return;
    const w=Number(el.style.getPropertyValue('--art-w'));
    if(w>0) inner.style.transform='scale('+ el.getBoundingClientRect().width/w +')';
  };
  const sizeCollage = el => {
    const inner=el.querySelector(':scope > .v2-collage-inner');
    if(!inner) return;
    inner.style.transform='translateX(-50%) scale('+el.getBoundingClientRect().width/1401+')';
  };
  const ro=new ResizeObserver(entries=>entries.forEach(({target})=>target.classList.contains('v2-collage-stage')?sizeCollage(target):sizeArt(target)));
  document.querySelectorAll('.v2-art-shell,.v2-collage-stage').forEach(el=>{el.classList.contains('v2-collage-stage')?sizeCollage(el):sizeArt(el);ro.observe(el);});
})();
