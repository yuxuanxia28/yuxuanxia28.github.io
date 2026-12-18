(() => {
  const mark = document.querySelector('.wordmark');
  const layer = mark?.querySelector('.cursor-sparks');
  if (!layer) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const symbols = ['+', '*', '·', ':', '#', 'o', '♪', '♫', '×'];
  let last = 0;
  function sparkle(event) {
    if (event.pointerType === 'touch' || reduced.matches) return;
    const now = performance.now();
    if (now - last < 100) return;
    last = now;
    const rect = mark.getBoundingClientRect();
    for (let i = 0; i < 2; i++) {
      const particle = document.createElement('i');
      particle.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      particle.style.fontSize = `${i === 0 ? 36 + Math.random() * 8 : 22 + Math.random() * 8}px`;
      particle.style.left = `${event.clientX - rect.left + (Math.random() - .5) * 32}px`;
      particle.style.top = `${event.clientY - rect.top + (Math.random() - .5) * 32}px`;
      particle.style.setProperty('--dx', `${(Math.random() - .5) * 46}px`);
      particle.style.setProperty('--dy', `${-18 - Math.random() * 24}px`);
      layer.append(particle);
      particle.addEventListener('animationend', () => particle.remove(), { once: true });
      setTimeout(() => particle.remove(), 1200);
    }
  }
  mark.querySelectorAll('.wordmark-zone').forEach(zone => {
    zone.addEventListener('pointerenter', sparkle);
    zone.addEventListener('pointermove', sparkle);
  });
})();
