(() => {
  // Full document navigation keeps the new edition from being replaced by the
  // published Framer homepage when leaving a preserved case study.
  if (document.body.classList.contains('case-theme')) {
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || (url.hash && url.pathname === location.pathname)) return;
      event.preventDefault(); event.stopImmediatePropagation();
      location.assign(url.href);
    }, true);
  }
  const name = document.getElementById('hero-name');
  if (!name) return;
  const letters = [...name.querySelectorAll('span span')];
  const slider = document.getElementById('exposure-range');
  const value = document.getElementById('exposure-value');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, position = null, base = 0;
  function paint() {
    frame = 0;
    letters.forEach((letter, index) => {
      const distance = position === null ? 0 : Math.abs(index / (letters.length - 1) - position);
      const exposure = position === null ? base : Math.round(85 * Math.exp(-distance * distance * 18) - 45);
      letter.style.fontVariationSettings = `"EXPO" ${exposure}`;
    });
  }
  function queue() { if (!frame) frame = requestAnimationFrame(paint); }
  slider.addEventListener('input', () => {
    position = null; base = Number(slider.value); value.textContent = base > 0 ? `+${base}` : String(base); queue();
  });
  name.addEventListener('pointermove', event => {
    if (reduce.matches || event.pointerType === 'touch') return;
    const box = name.getBoundingClientRect();
    position = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)); queue();
  });
  name.addEventListener('pointerleave', () => { position = null; queue(); });
  reduce.addEventListener('change', () => { position = null; queue(); });
})();
