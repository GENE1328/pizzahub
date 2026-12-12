/* Hero pizza: scroll-scrubbed. Scrolling through the pinned hero moves the Hawaiian pizza
   from raw dough to baked, frame by frame. Scrolling back up rewinds it. */
(() => {
  const wrap = document.querySelector('[data-pizza-scroll]');
  const box = document.querySelector('[data-pizza-seq]');
  if (!wrap || !box) return;
  const canvas = box.querySelector('[data-pz-canvas]');
  const poster = box.querySelector('.pz-poster');
  const bar = box.querySelector('[data-pz-progress]');
  const hint = box.querySelector('[data-pz-hint]');
  const total = parseInt(box.dataset.frames, 10) || 0;
  const path = box.dataset.path;
  const ext = box.dataset.ext || '.webp';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  if (!ctx || !total || reduce) { wrap.classList.add('pz-static'); return; } // baked-pizza poster only

  const stage = wrap.querySelector('.hero');
  const frames = new Array(total);
  let next = 0, shown = -1, ticking = false, started = false;

  const loadNext = () => {
    if (next >= total) return;
    const i = next++;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { frames[i] = img; loadNext(); request(); };
    img.onerror = () => { frames[i] = null; loadNext(); };
    img.src = path + String(i + 1).padStart(3, '0') + ext;
  };
  for (let k = 0; k < 6; k++) loadNext();

  const clamp = (v) => Math.min(1, Math.max(0, v));

  const update = () => {
    ticking = false;
    const rect = wrap.getBoundingClientRect();
    const span = Math.max(1, rect.height - (stage ? stage.offsetHeight : window.innerHeight));
    const p = clamp(-rect.top / span);
    const target = Math.round(clamp(p / 0.88) * (total - 1)); // last 12% of the scroll holds the finished pizza
    bar.style.transform = 'scaleX(' + (target / (total - 1)).toFixed(4) + ')';
    if (hint) hint.style.opacity = p < 0.04 ? '1' : '0';
    // draw the closest loaded frame at or before the target
    let i = target;
    while (i >= 0 && !frames[i]) i--;
    if (i < 0) return;
    if (!started) { started = true; canvas.hidden = false; poster.style.visibility = 'hidden'; }
    if (i !== shown) { ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height); shown = i; }
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  update();
})();
