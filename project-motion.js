(() => {
  const home = new URL('.', document.currentScript.src);
  const family = new URL('immifamily/index.html', home).pathname;
  const isHome = path => path === home.pathname || path === home.pathname + 'index.html';
  const onHome = isHome(location.pathname);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Traverse to the actual list entry, retaining scroll and filter state even after section links.
  if (!onHome && window.navigation) {
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href]');
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target) return;
      if (link.origin !== location.origin || !isHome(link.pathname) || link.hash !== '#work') return;
      const entries = navigation.entries();
      let i = navigation.currentEntry.index - 1;
      while (i >= 0 && new URL(entries[i].url).pathname === location.pathname) i--;
      if (i < 0 || !isHome(new URL(entries[i].url).pathname)) return;
      e.preventDefault();
      navigation.traverseTo(entries[i].key).committed.catch(() => location.assign(link.href));
    });
  }

  const carter = new URL('carter/index.html', home).pathname;
  function syncProfile(other, incoming) {
    if (!other || !matchMedia('(min-width:801px)').matches) return;
    const path = new URL(other).pathname;
    if (!(onHome ? path === carter : location.pathname === carter && isHome(path))) return;
    const button = document.querySelector('.home-bar button,.reader-bar button');
    if (!button) return;
    const key = 'carter-profile-expanded';
    try {
      if (!incoming) sessionStorage.setItem(key,button.getAttribute('aria-expanded'));
      else {
        const expanded = sessionStorage.getItem(key);
        sessionStorage.removeItem(key);
        if (expanded && expanded !== button.getAttribute('aria-expanded')) {
          button.click();
          if (expanded !== button.getAttribute('aria-expanded')) sessionStorage.setItem(key,expanded);
        }
      }
    } catch { /* Navigation still works without session storage. */ }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) syncProfile(link.href, false);
  }, true);
  document.addEventListener('DOMContentLoaded', () => syncProfile(window.navigation?.activation?.from?.url, true));
  // Align each document's animation timeline to the same clock, including BFCache restores.
  function syncWalk() {
    const cat = document.querySelector('.identity .cat-video');
    const walk = cat?.getAnimations().find(a => a.animationName === 'profile-walk');
    if (walk) walk.startTime = -(performance.timeOrigin % 1500);
  }
  addEventListener('pageshow', syncWalk);
  addEventListener('pagereveal', syncWalk);
  document.addEventListener('DOMContentLoaded', syncWalk);
  reduced.addEventListener('change', syncWalk);
  matchMedia('(min-width:801px)').addEventListener('change', syncWalk);
  function prepare(transition, other, incoming) {
    syncProfile(other, incoming);
    if (!transition || !other) return;
    const path = new URL(other).pathname;
    if (onHome === isHome(path)) { transition.skipTransition(); return; }
    const root = document.documentElement;
    if (incoming && !onHome) root.classList.add('enter-case');
    if (!reduced.matches) root.classList.add('profile-motion');
    let cover;
    if (!reduced.matches && (onHome ? path : location.pathname) === family) {
      const el = document.querySelector(onHome ? '.immi-cover' : '.case-opening .opening-art');
      const rect = el?.getBoundingClientRect();
      if (rect && rect.bottom > 0 && rect.top < innerHeight) {
        cover = el;
        cover.style.viewTransitionName = 'family-cover';
      }
    }
    transition.finished.finally(() => {
      root.classList.remove('enter-case','profile-motion');
      if (cover) cover.style.viewTransitionName = '';
    });
  }
  addEventListener('pageswap', e => prepare(e.viewTransition, e.activation?.entry?.url, false));
  addEventListener('pagereveal', e => prepare(e.viewTransition, window.navigation?.activation?.from?.url, true));
})();
