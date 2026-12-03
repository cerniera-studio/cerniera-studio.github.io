(() => {
  const root = document.documentElement;

  /* ---------- Concentrato: fast scrolling lets the labels at the edge step back ---------- */
  let lastY = window.scrollY, lastT = performance.now(), calm = 1, calmFrame = 0;
  function calmTick() {
    calmFrame = 0;
    const now = performance.now(), dt = Math.max(16, now - lastT);
    const v = Math.abs(window.scrollY - lastY) / dt;          // px per ms
    lastY = window.scrollY; lastT = now;
    const target = Math.min(1, Math.max(0.2, 1 - (v - 0.6) / 2.2));
    calm += (target - calm) * 0.25;
    root.style.setProperty('--calm', calm.toFixed(3));
    if (Math.abs(target - calm) > 0.01 || v > 0) calmFrame = requestAnimationFrame(calmTick);
  }
  window.addEventListener('scroll', () => { if (!calmFrame) calmFrame = requestAnimationFrame(calmTick); }, { passive: true });

  const device = document.getElementById('device');
  if (!device) return;

  /* ---------- the fold ---------- */
  const $ = (id) => document.getElementById(id);
  const cover = $('cover'), inner = $('inner'), toggle = $('toggle'), openCue = $('openCue');
  const leafA = $('leafA'), leafB = $('leafB'), shade = $('leafShade'), crease = $('crease');
  const pages = $('pages'), faceFront = $('faceFront');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const EASE = 'cubic-bezier(.2, 0, 0, 1)';            // the Kit's ease

  // The screen is itself a cover screen when it is narrow (a phone, the Fold folded) or short
  // (the cover turned). There the cover opens over the page beneath; elsewhere the opened book
  // then settles into the main screen.
  const coverScreen = () => window.innerWidth <= 600 || window.innerHeight <= 520;

  let state = 'closed', busy = false;

  function setState(s) {
    state = s;
    device.dataset.state = s;
    const open = s === 'open';
    toggle.textContent = open ? 'Close' : 'Open';
    toggle.setAttribute('aria-expanded', String(open));
  }

  function rect(el) { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }

  // Measure the cover (closed) and the main screen (open) without painting either change.
  function measure() {
    const was = device.dataset.state;
    device.dataset.state = 'closed';
    const C = rect(cover);
    const pad = getComputedStyle(cover).padding;
    device.dataset.state = 'moving';
    inner.style.visibility = 'hidden';
    const T = rect(inner);
    inner.style.visibility = '';
    device.dataset.state = was;
    T.h = Math.min(T.h, window.innerHeight - T.y - 12);   // the part of it on screen
    return { C, T, pad };
  }

  function place(el, x, y, w, h) {
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
  }

  // The cover's front, as a face of the turning leaf: what's written on it turns with it.
  function dressCover(pad) {
    faceFront.innerHTML = '';
    [...cover.children].forEach((n) => {
      if (n.classList.contains('camera')) return;
      const c = n.cloneNode(true);
      c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
      faceFront.appendChild(c);
    });
    faceFront.style.padding = pad;
  }

  // t runs 0 (closed) → 1 (open). The cover turns on the spine at its left edge, as a book's front
  // cover does: past upright its back shows, the left-hand page. Where there's room, the opened book
  // then settles into the main screen.
  function drawBook(t, C, T, wide) {
    const swing = ease(seg(t, 0, wide ? 0.72 : 1));
    place(leafA, C.x, C.y, C.w, C.h);
    leafA.style.transformOrigin = '0 50%';
    leafA.style.transform = `rotateY(${-180 * swing}deg)`;
    // Concentrato: what's written on the cover falls away as it starts to move
    const words = (1 - seg(t, 0, wide ? 0.25 : 0.35)).toFixed(3);
    for (const n of faceFront.children) n.style.opacity = words;
    shade.style.opacity = (0.55 * (1 - swing)).toFixed(3);

    const flare = Math.sin(Math.PI * swing);
    place(crease, C.x - 1, C.y + C.h * 0.04, 2, C.h * 0.92);
    crease.style.opacity = (0.35 + 0.65 * flare).toFixed(3);

    if (wide) {
      place(leafB, C.x, C.y, C.w, C.h);
      leafB.style.display = '';
      // The open book settles into the main screen: its spine to the screen's middle
      const k = ease(seg(t, 0.32, 1));
      const ox = C.x, oy = C.y + C.h / 2;
      const dx = (T.x + T.w / 2 - ox) * k, dy = (T.y + T.h / 2 - oy) * k;
      const sx = 1 + (T.w / (2 * C.w) - 1) * k, sy = 1 + (T.h / C.h - 1) * k;
      pages.style.transformOrigin = `${ox}px ${oy}px`;
      pages.style.transform = `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    } else {
      // On a cover screen the cover opens over the page beneath, and turns away off the screen
      leafB.style.display = 'none';
      pages.style.transform = '';
      inner.style.opacity = seg(t, 0.05, 0.4).toFixed(3);
    }
  }

  function resetLeaves() {
    [leafA, leafB, crease, pages, faceFront].forEach((l) => l.removeAttribute('style'));
    faceFront.innerHTML = '';
    shade.style.opacity = '0';
    inner.style.opacity = '';
    inner.style.visibility = '';
  }

  function run(forward) {
    if (busy) return;
    const target = forward ? 'open' : 'closed';
    if (state === target) return;
    busy = true;
    window.scrollTo(0, 0);

    if (reduce.matches) {
      setState(target);
      (forward ? inner : cover).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: EASE });
      done(forward);
      return;
    }

    const wide = !coverScreen();
    const { C, T, pad } = measure();
    const duration = wide ? 1500 : 1300;

    const begin = () => {
      dressCover(pad);
      setState('moving');
      if (!wide) inner.style.visibility = 'visible';
      const start = performance.now();
      const frame = (now) => {
        const k = clamp((now - start) / duration);
        drawBook(forward ? k : 1 - k, C, T, wide);
        if (k < 1) { requestAnimationFrame(frame); return; }
        resetLeaves();
        setState(target);
        const arriving = forward ? inner : cover;
        if (wide || !forward) arriving.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: EASE });
        done(forward);
      };
      drawBook(forward ? 0 : 1, C, T, wide);
      requestAnimationFrame(frame);
    };

    if (forward) { begin(); return; }
    // Closing: the main screen's content falls away first, quickly (Concentrato)
    const fade = inner.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' });
    fade.onfinish = () => { begin(); fade.cancel(); };
  }

  function done(forward) {
    busy = false;
    history.replaceState(null, '', forward ? '#apps' : location.pathname);
    if (forward) {
      const first = inner.querySelector('.eyebrow');
      if (first) { first.setAttribute('tabindex', '-1'); first.focus({ preventScroll: true }); }
    } else {
      openCue.focus({ preventScroll: true });
    }
  }

  const open = () => run(true);
  const close = () => run(false);

  toggle.addEventListener('click', () => (state === 'open' ? close() : open()));
  openCue.addEventListener('click', open);

  // Reaching to scroll the cover opens it.
  window.addEventListener('wheel', (e) => { if (state === 'closed' && e.deltaY > 6) open(); }, { passive: true });
  let touchY = null;
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (state === 'closed' && touchY !== null && touchY - e.touches[0].clientY > 36) { touchY = null; open(); }
  }, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (state !== 'closed' || e.target.closest('button, a, input')) return;
    if (['ArrowDown', 'PageDown', ' ', 'Spacebar'].includes(e.key)) { e.preventDefault(); open(); }
  });

  // Unfolding the phone itself: the screen goes from cover-narrow to main-wide. Open the book.
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    if (state === 'closed' && lastW <= 600 && w >= 700) open();
    lastW = w;
  });

  // Arriving at #apps (from an app page's back link) lands on the main screen, already open.
  setState(location.hash === '#apps' ? 'open' : 'closed');
})();
