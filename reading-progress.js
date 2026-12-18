/* Reading position for the original case-study layouts, including SPA navigation. */
(() => {
  const aliases = {
    'national-gallery-of-art---specialized-experience-(wip)': 'national-gallery-of-art',
    'amazon-music': 'amazon-music-challenge',
    'thyssen-museum-report': 'thyssen',
  };
  const projects = new Set(['national-gallery-of-art', 'baskit', 'intelligence_indeed', 'amazon-music-challenge', 'thyssen', 'immifamily']);
  function project(path) {
    const slug = decodeURIComponent(path).replace(/\/index\.html$/, "").split("/").filter(Boolean).slice(-1).join("").replace(/^\/+|\/+$/g, '').replace(/^work\//, '');
    return aliases[slug] || slug;
  }
  let entries = [], bar, frame = 0, needsScan = true;
  function queue(scan = false) {
    needsScan ||= scan;
    if (!frame) frame = requestAnimationFrame(update);
  }
  function clearLink(link) {
    link.removeAttribute('data-reading-link');
    link.removeAttribute('data-reading-active');
    if (link.getAttribute('aria-current') === 'location') link.removeAttribute('aria-current');
  }
  function repairSourceLinks(current) {
    const links = [...document.querySelectorAll('#main a[href*="#"]')];
    if (current === 'immifamily') {
      const sections = ['Overview', 'App Demo'].map((label, index) => {
        const heading = [...document.querySelectorAll('#main h2')].find(h => h.textContent.trim() === label);
        if (heading && !heading.id) heading.id = `reading-immifamily-${index}`;
        return {label, heading};
      }).filter(item => item.heading);
      const groups = new Set(links.map(link => link.closest('[data-framer-name="Contents"]')).filter(Boolean));
      for (const group of groups) {
        [...group.querySelectorAll('a[href*="#"]')].forEach((link, index) => {
          const section = sections[index];
          if (!section) { link.parentElement.setAttribute('data-reading-unused', ''); return; }
          const text = link.querySelectorAll('p');
          if (text[0] && text[0].textContent !== section.label) text[0].textContent = section.label;
          if (text[1] && text[1].textContent !== `0${index + 1}`) text[1].textContent = `0${index + 1}`;
          const href = `#${section.heading.id}`;
          if (link.getAttribute('href') !== href) link.setAttribute('href', href);
        });
      }
    } else if (current === 'intelligence_indeed' || current === 'national-gallery-of-art') {
      for (const link of links) {
        const url = new URL(link.href, location.href);
        let id = url.hash.slice(1);
        if (current === 'intelligence_indeed') {
          const label = link.querySelector('p')?.textContent.trim();
          id = ({
            'Context & Scope':'context-scope', 'My Role & Contribution':'my-role-contribution',
            'Research & Analysis':'research-analysis', 'Design & Iterations':'design-iterations',
            'The Launch':'the-launch', 'Design System':'design-system',
            'Measuring Success':'measuring-success', 'Takeaways':'takeaways'
          })[label] || id;
        }
        if (current === 'national-gallery-of-art') {
          id = ({'context-scope':'demo', 'my-role-contribution':'design-system'})[id] || id;
          const label = id === 'demo' ? 'Demo' : id === 'design-system' ? 'Design System' : null;
          const text = link.querySelector('p');
          if (label && text && text.textContent !== label) text.textContent = label;
        }
        if (!document.getElementById(id)) continue;
        const href = `#${id}`;
        if (link.getAttribute('href') !== href) link.setAttribute('href', href);
      }
    }
  }
  function scan() {
    entries.forEach(({link}) => clearLink(link));
    entries = [];
    const current = project(location.pathname);
    if (!projects.has(current)) {
      bar?.remove(); bar = undefined;
      return;
    }
    if (!bar?.isConnected) {
      bar = document.createElement('div');
      bar.id = 'case-reading-progress';
      bar.setAttribute('role', 'progressbar');
      bar.setAttribute('aria-label', 'Project reading progress');
      bar.setAttribute('aria-valuemin', '0');
      bar.setAttribute('aria-valuemax', '100');
      bar.innerHTML = '<span></span>';
      document.body.append(bar);
    }
    repairSourceLinks(current);
    document.querySelectorAll('#main a[href*="#"]').forEach(link => {
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || project(url.pathname) !== current || !url.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      link.setAttribute('data-reading-link', '');
      target.setAttribute('data-reading-section', '');
      if (document.body.classList.contains('case-theme')) {
        let holder = link.parentElement;
        while (holder && holder.id !== 'main') {
          if (['sticky', 'fixed'].includes(getComputedStyle(holder).position)) {
            holder.setAttribute('data-edition-toc', '');
            break;
          }
          holder = holder.parentElement;
        }
      }
      entries.push({link, target});
    });
  }
  function update() {
    frame = 0;
    if (needsScan) { needsScan = false; scan(); }
    if (!bar) return;
    const root = document.scrollingElement;
    const distance = Math.max(0, root.scrollHeight - root.clientHeight);
    const progress = distance ? Math.max(0, Math.min(1, root.scrollTop / distance)) : 1;
    bar.firstElementChild.style.transform = `scaleX(${progress})`;
    const percent = String(Math.round(progress * 100));
    if (bar.getAttribute('aria-valuenow') !== percent) bar.setAttribute('aria-valuenow', percent);
    const targets = [...new Set(entries.map(entry => entry.target))]
      .filter(target => target.getClientRects().length)
      .map(target => ({target, top: target.getBoundingClientRect().top}))
      .sort((a, b) => a.top - b.top);
    const readingLine = Math.min(180, innerHeight * .28);
    let active;
    for (const item of targets) if (item.top <= readingLine) active = item.target;
    if (progress >= .999 && targets.length) active = targets[targets.length - 1].target;
    for (const {link, target} of entries) {
      const selected = target === active;
      link.toggleAttribute('data-reading-active', selected);
      if (selected) link.setAttribute('aria-current', 'location');
      else if (link.getAttribute('aria-current') === 'location') link.removeAttribute('aria-current');
    }
  }
  function start() {
    queue(true);
    document.addEventListener('click', event => {
      const link = event.target.closest?.('a[data-reading-link]');
      if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const entry = entries.find(item => item.link === link);
      if (!entry) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      history.pushState(history.state, '', link.href);
      entry.target.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
      queue();
    }, true);
    window.addEventListener('scroll', () => queue(), {passive:true});
    window.addEventListener('resize', () => queue(true), {passive:true});
    window.addEventListener('popstate', () => queue(true));
    window.addEventListener('hashchange', () => queue());
    document.addEventListener('load', () => queue(), true);
    new ResizeObserver(() => queue()).observe(document.body);
    // Framer can replace both the page and responsive sidebar after hydration.
    new MutationObserver(() => queue(true)).observe(document.getElementById('main'), {
      childList:true, subtree:true, attributes:true, attributeFilter:['href','id']
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once:true});
  else start();
})();
