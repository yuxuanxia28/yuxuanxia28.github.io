(() => {
  const icon = `<svg width="22" height="22" viewBox="0 0 34 34" fill="currentColor" aria-hidden="true"><g class="pause-lines"><circle cx="8.25" cy="3.0" r="1.25"/><circle cx="11.75" cy="3.0" r="1.25"/><circle cx="22.25" cy="3.0" r="1.25"/><circle cx="25.75" cy="3.0" r="1.25"/><circle cx="8.25" cy="6.5" r="1.25"/><circle cx="11.75" cy="6.5" r="1.25"/><circle cx="22.25" cy="6.5" r="1.25"/><circle cx="25.75" cy="6.5" r="1.25"/><circle cx="8.25" cy="10.0" r="1.25"/><circle cx="11.75" cy="10.0" r="1.25"/><circle cx="22.25" cy="10.0" r="1.25"/><circle cx="25.75" cy="10.0" r="1.25"/><circle cx="8.25" cy="13.5" r="1.25"/><circle cx="11.75" cy="13.5" r="1.25"/><circle cx="22.25" cy="13.5" r="1.25"/><circle cx="25.75" cy="13.5" r="1.25"/><circle cx="8.25" cy="17.0" r="1.25"/><circle cx="11.75" cy="17.0" r="1.25"/><circle cx="22.25" cy="17.0" r="1.25"/><circle cx="25.75" cy="17.0" r="1.25"/><circle cx="8.25" cy="20.5" r="1.25"/><circle cx="11.75" cy="20.5" r="1.25"/><circle cx="22.25" cy="20.5" r="1.25"/><circle cx="25.75" cy="20.5" r="1.25"/><circle cx="8.25" cy="24.0" r="1.25"/><circle cx="11.75" cy="24.0" r="1.25"/><circle cx="22.25" cy="24.0" r="1.25"/><circle cx="25.75" cy="24.0" r="1.25"/><circle cx="8.25" cy="27.5" r="1.25"/><circle cx="11.75" cy="27.5" r="1.25"/><circle cx="22.25" cy="27.5" r="1.25"/><circle cx="25.75" cy="27.5" r="1.25"/><circle cx="8.25" cy="31.0" r="1.25"/><circle cx="11.75" cy="31.0" r="1.25"/><circle cx="22.25" cy="31.0" r="1.25"/><circle cx="25.75" cy="31.0" r="1.25"/></g><g class="play-line"><circle cx="8.0" cy="3.0" r="1.25"/><circle cx="8.0" cy="6.5" r="1.25"/><circle cx="11.5" cy="6.5" r="1.25"/><circle cx="8.0" cy="10.0" r="1.25"/><circle cx="11.5" cy="10.0" r="1.25"/><circle cx="15.0" cy="10.0" r="1.25"/><circle cx="18.5" cy="10.0" r="1.25"/><circle cx="8.0" cy="13.5" r="1.25"/><circle cx="11.5" cy="13.5" r="1.25"/><circle cx="15.0" cy="13.5" r="1.25"/><circle cx="18.5" cy="13.5" r="1.25"/><circle cx="22.0" cy="13.5" r="1.25"/><circle cx="25.5" cy="13.5" r="1.25"/><circle cx="8.0" cy="17.0" r="1.25"/><circle cx="11.5" cy="17.0" r="1.25"/><circle cx="15.0" cy="17.0" r="1.25"/><circle cx="18.5" cy="17.0" r="1.25"/><circle cx="22.0" cy="17.0" r="1.25"/><circle cx="25.5" cy="17.0" r="1.25"/><circle cx="29.0" cy="17.0" r="1.25"/><circle cx="8.0" cy="20.5" r="1.25"/><circle cx="11.5" cy="20.5" r="1.25"/><circle cx="15.0" cy="20.5" r="1.25"/><circle cx="18.5" cy="20.5" r="1.25"/><circle cx="22.0" cy="20.5" r="1.25"/><circle cx="25.5" cy="20.5" r="1.25"/><circle cx="8.0" cy="24.0" r="1.25"/><circle cx="11.5" cy="24.0" r="1.25"/><circle cx="15.0" cy="24.0" r="1.25"/><circle cx="18.5" cy="24.0" r="1.25"/><circle cx="8.0" cy="27.5" r="1.25"/><circle cx="11.5" cy="27.5" r="1.25"/><circle cx="8.0" cy="31.0" r="1.25"/></g></svg>`;
  for (const btn of document.querySelectorAll('.project-playback')) btn.innerHTML = icon;
  document.querySelectorAll('video[data-demo]').forEach((video, index) => {
    const wrap = document.createElement('div');
    wrap.className = 'demo-player';
    if (video.dataset.demo === 'quiet') wrap.classList.add('quiet-player');
    video.before(wrap);
    wrap.append(video);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'demo-toggle';
    btn.innerHTML = icon;
    wrap.append(btn);
    const label = video.getAttribute('aria-label') || 'prototype demo ' + (index + 1);
    function sync() {
      btn.setAttribute('aria-label', (video.paused ? 'Play ' : 'Pause ') + label);
    }
    btn.onclick = () => video.paused ? video.play().catch(sync) : video.pause();
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    sync();
  });
})();
