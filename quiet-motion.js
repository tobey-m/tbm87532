(() => {
  'use strict';
  const covers = Array.from(document.querySelectorAll('[data-quiet-reveal]'));
  if (!covers.length || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const visible = new Set();
  const root = document.documentElement;
  let pending = false;
  function render() {
    pending = false;
    const h = window.innerHeight || 1;
    visible.forEach(cover => {
      const g = cover.querySelector('.quiet-graphic');
      if (!g) return;
      const rect = cover.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, (h / 2 - rect.top - rect.height / 2) / h));
      g.style.setProperty('--quiet-offset', (progress * 12).toFixed(2) + 'px');
      g.style.setProperty('--quiet-turn', (progress * 45).toFixed(2) + 'deg');
    });
  }
  function schedule() {
    if (!pending) { pending = true; window.requestAnimationFrame(render); }
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('quiet-visible');
        visible.add(entry.target);
      } else visible.delete(entry.target);
    });
    schedule();
  }, {rootMargin:'0px 0px 0px 0px',threshold:0.05});
  covers.forEach(cover => {
    if (cover.getBoundingClientRect().top < window.innerHeight) cover.classList.add('quiet-visible');
    observer.observe(cover);
  });
  root.classList.add('quiet-motion-ready');
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('pageshow', schedule);
})();