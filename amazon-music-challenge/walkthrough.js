const walkthroughSlides = [
  "walkthrough/01-slide-1-xZz6X2ZoNR9JqZmMNthwXSeyGW4.png",
  "walkthrough/02-slide-2-GkHrluZG0NsHiXJxSHhQWogIibQ.png",
  "walkthrough/03-slide-3-W47eaOQgjE8SDFX9cJh9WoHusQQ.png",
  "walkthrough/04-slide-4-kxEiwJBRKE1XZeLWxCiCOZdx8U.png",
  "walkthrough/05-slide-5-n7gvb6FV2E73K5ZCpuSaAhKi7Uc.png",
  "walkthrough/06-slide-6-eQtRGaSQTEgZ6mRdksUYHCtZlS4.png",
  "walkthrough/07-slide-7-fbCJFMo8uS0CP21d7ip2OXxIA.png"
];
(() => {
  const root = document.getElementById('user-walkthrough').shadowRoot;
  const image = root.querySelector('img');
  const [back, next] = root.querySelectorAll('button');
  let index = 0;
  image.parentElement.setAttribute('aria-live', 'polite');
  function show(i) {
    if (i < 0 || i >= walkthroughSlides.length) return;
    index = i;
    image.src = walkthroughSlides[i];
    image.alt = 'User walkthrough, slide ' + (i + 1) + ' of ' + walkthroughSlides.length;
    back.disabled = i === 0;
    next.disabled = i === walkthroughSlides.length - 1;
  }
  back.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  image.addEventListener('viewer-slide', event => show(event.detail));
  show(0);
})();
