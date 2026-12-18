(() => {
  if (document.body.classList.contains("scroll-refined")) return;
  const cards = [...document.querySelectorAll('.work > .project')];
  const desktop = matchMedia('(min-width: 801px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = false;
  let positions = [];
  let stops = [];
  const clamp = value => Math.max(0, Math.min(1, value));

  function measure() {
    // Measure normal-flow positions, never the transformed/sticky rectangles.
    cards.forEach(card => {
      card.style.position = 'static';
      card.style.transform = 'none';
    });
    positions = cards.map(card => card.getBoundingClientRect().top + scrollY);
    cards.forEach(card => {
      card.style.removeProperty('position');
      card.style.removeProperty('transform');
      card.style.transformOrigin = '50% 0';
    });
    stops = cards.map(card => parseFloat(getComputedStyle(card).top) || 50);
    schedule();
  }

  function update() {
    pending = false;
    if (!desktop.matches || reduced.matches) {
      cards.forEach(card => card.style.removeProperty('transform'));
      return;
    }
    const entry = innerHeight * .9;
    const progress = positions.map((position, i) =>
      clamp((entry - (position - scrollY)) / Math.max(1, entry - stops[i]))
    );
    cards.forEach((card, i) => {
      // Each new sheet gently pushes the older sheets deeper into the stack.
      // Bounded cumulative motion preserves visible edges instead of ejecting them.
      let depth = 0;
      for (let j = i + 1; j < cards.length; j++) depth += progress[j];
      card.style.transform = `translateY(${-depth * 8}px) scale(${1 - depth * .018})`;
    });
  }

  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  desktop.addEventListener('change', measure);
  reduced.addEventListener('change', schedule);
  document.fonts?.ready.then(measure);
  measure();
})();

// Preview-only native scroll stack: source homepage keeps its original motion.
(() => {
  if (!document.body.classList.contains('scroll-refined')) return;
  const work = document.querySelector('.work');
  const cards = [...work.querySelectorAll(':scope > .project')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let geometry = [], frame = 0, measureFrame = 0;
  let width = innerWidth, height = innerHeight;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function render() {
    frame = 0;
    const y = scrollY;
    geometry.forEach((item, i) => {
      let depth = 0;
      for (let j = i + 1; j < geometry.length; j++) {
        const end = geometry[j].start;
        const start = Math.max(item.start, end - height * .85);
        depth += clamp((y - start) / Math.max(1, end - start), 0, 1);
      }
      const recession = Math.min(depth, 3.4);
      cards[i].style.transform = `translate3d(0, ${-recession * 4}px, 0) scale(${1 - recession * .028})`;
      cards[i].style.setProperty('--stack-shade', Math.min(depth * .025, .10));
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function measure() {
    measureFrame = 0;
    const enabled = !reduced.matches && height >= 560;
    work.classList.toggle('scroll-stack-ready', enabled);
    work.classList.add('scroll-stack-measuring');
    cards.forEach((card, i) => {
      card.style.zIndex = i + 1;
      card.style.removeProperty('transform');
      card.style.removeProperty('filter');
      card.style.removeProperty('--stack-shade');
      card.style.removeProperty('--stack-top');
    });
    geometry = [];
    if (!enabled) { work.classList.remove('scroll-stack-measuring'); return; }
    const y = scrollY;
    const sizes = cards.map(card => ({ y: card.getBoundingClientRect().top + y, height: card.offsetHeight }));
    // Tall cards scroll through their entire image before their bottom settles.
    const strip = innerWidth <= 800 ? 12 : 16;
    const base = Math.min(50, height - Math.max(...sizes.map(v => v.height)) - 32 - strip * (cards.length - 1));
    geometry = sizes.map((size, i) => {
      const top = base + i * strip;
      cards[i].style.setProperty('--stack-top', `${top}px`);
      return { start: size.y - top };
    });
    work.classList.remove('scroll-stack-measuring');
    // Restore the current scroll state before this frame can be painted.
    if (frame) cancelAnimationFrame(frame);
    render();
  }
  function requestMeasure() { if (!measureFrame) measureFrame = requestAnimationFrame(measure); }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', () => {
    // Ignore mobile browser toolbar jitter; respond to real layout changes.
    if (innerWidth !== width || Math.abs(innerHeight - height) > 120 || (innerHeight < 560) !== (height < 560)) {
      width = innerWidth; height = innerHeight; requestMeasure();
    }
  });
  addEventListener('orientationchange', () => { width = innerWidth; height = innerHeight; requestMeasure(); });
  addEventListener('load', requestMeasure);
  addEventListener('pageshow', requestMeasure);
  reduced.addEventListener('change', requestMeasure);
  document.fonts?.ready.then(requestMeasure);
  // ResizeObserver reacts to image/font reflow, never to transforms.
  const observer = new ResizeObserver(requestMeasure);
  cards.forEach(card => observer.observe(card));
  work.addEventListener('focusin', event => {
    if (!geometry.length) return;
    const index = cards.findIndex(card => card.contains(event.target));
    if (index < 0) return;
    const covered = index + 1 < geometry.length && scrollY > geometry[index + 1].start - height * .6;
    if (covered) window.scrollTo({ top: Math.max(0, geometry[index].start), behavior: 'instant' });
  });
  requestMeasure();
})();
