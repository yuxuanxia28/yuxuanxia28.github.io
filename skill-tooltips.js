(() => {
  const tip = document.createElement('div');
  tip.className = 'skill-tooltip';
  tip.id = 'skill-tooltip';
  tip.role = 'tooltip';
  tip.hidden = true;
  document.body.append(tip);
  let current;
  function hide() {
    current?.removeAttribute('aria-describedby');
    current = null;
    tip.hidden = true;
  }
  function show(target) {
    hide();
    current = target;
    tip.textContent = target.getAttribute('aria-label');
    target.setAttribute('aria-describedby', tip.id);
    tip.hidden = false;
    const rect = target.getBoundingClientRect();
    const box = tip.getBoundingClientRect();
    tip.style.left = `${Math.max(12, Math.min(innerWidth - box.width - 12, rect.left + rect.width / 2 - box.width / 2))}px`;
    tip.style.top = `${rect.bottom + box.height + 10 < innerHeight ? rect.bottom + 8 : Math.max(8, rect.top - box.height - 8)}px`;
  }
  document.querySelectorAll('.skill-tooltip-trigger').forEach(target => {
    target.addEventListener('pointerenter', () => show(target));
    target.addEventListener('pointerleave', hide);
    target.addEventListener('focus', () => show(target));
    target.addEventListener('blur', hide);
  });
  addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  addEventListener('scroll', hide, { passive: true });
  addEventListener('resize', hide);
})();
