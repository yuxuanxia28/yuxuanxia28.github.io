/* Local-only additions. Original Framer markup, styles and animations stay intact. */
(() => {
  // The redesigned homepage is standalone; leave Framer's client router on return.
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = new URL(link.href, location.href);
    if (target.origin === location.origin && (target.pathname === '/' || target.pathname === '/index.html')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      location.assign(target.href);
    }
  }, true);
  const homeStyles = document.createElement('link');
  homeStyles.rel = 'stylesheet';
  homeStyles.href = '/home-custom.css';
  document.head.append(homeStyles);
  const homeBio = 'Product designer working across research, complex systems, and coded prototypes.';

  function syncHome() {
    const isHome = location.pathname === '/' || location.pathname === '/index.html';
    if (isHome) {
      location.replace('/?layout=stacked');
      return;
    }
    document.body.classList.toggle('home-exposure', isHome);
    if (!isHome) return;
    for (const heading of document.querySelectorAll('h2')) {
      const text = heading.textContent.replace(/\s+/g, ' ').trim();
      if (!text.startsWith('A UX designer & Creative Engineer with') && text !== homeBio) continue;
      heading.setAttribute('data-home-bio', '');
      if (text === homeBio) continue;
      // Retain React-owned elements and text nodes so later navigation can reconcile them.
      const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      let first = true;
      while (node) {
        node.nodeValue = first ? homeBio : '';
        first = false;
        node = walker.nextNode();
      }
    }
  }
  const cleanPath = location.pathname.replace(/\/+$/, '') || '/';
  if (cleanPath !== location.pathname) {
    history.replaceState(history.state, '', cleanPath + location.search + location.hash);
  }
  let lastPath;
  function syncPlayground() {
    const path = location.pathname.replace(/\/+$/, '') || '/';
    if (path === lastPath) return;
    lastPath = path;
    document.getElementById('local-name-playground')?.remove();
    if (path !== '/playground') return;
    const section = document.createElement('section');
    section.id = 'local-name-playground';
    section.setAttribute('aria-label', 'Interactive Yuxuan Xia name experiment');
    // The original Playground contains its navigation and an empty canvas.
    // Keep that navigation; isolate the experiment below it without CSS bleed.
    section.style.cssText = 'position:absolute;top:48px;left:0;width:100%;height:calc(100svh - 48px);min-height:600px;z-index:1;';
    const frame = document.createElement('iframe');
    frame.src = '/name-interaction.html';
    frame.title = 'Yuxuan Xia — interactive letters';
    frame.style.cssText = 'display:block;width:100%;height:100%;border:0;';
    section.append(frame);
    document.body.append(section);
  }
  function start() {
    syncPlayground();
    syncHome();
    // Framer performs client-side navigation; respond only when its route changes.
    function syncPages() {
      syncPlayground();
      syncHome();
    }
    new MutationObserver(syncPages).observe(document.body, {
      childList: true,
      characterData: true,
      subtree: true
    });
    window.addEventListener('popstate', syncPages);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
