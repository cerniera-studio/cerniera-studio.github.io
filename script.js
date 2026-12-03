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
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  const clamp = (v) => Math.min(1, Math.max(0, v));
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const EASE = 'cubic-bezier(.2, 0, 0, 1)';            // the Kit's ease

  // The screen is itself a cover screen when it is narrow (a phone, the Fold folded) or short
  // (the cover turned). There the membrane parts at the crease; elsewhere the book unfolds.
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
    device.dataset.state = 'moving';
    inner.style.visibility = 'hidden';
    const T = rect(inner);
    inner.style.visibility = '';
    device.dataset.state = was;
    T.h = Math.min(T.h, window.innerHeight - T.y - 12);   // the part of it on screen
    return { C, T };
  }

  function place(el, x, y, w, h) {
    el.style.left = `${x}px`; el.style.top = `${y}px`;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
  }

  // t runs 0 (closed) → 1 (open)
  function drawBook(t, C, T) {
    const swing = ease(seg(t, 0.04, 0.62));
    const slide = ease(seg(t, 0.04, 0.56));
    const grow = ease(seg(t, 0.46, 0.96));
    const cut = seg(t, 0, 0.12);

    const hx = lerp(C.x + C.w, T.x + T.w / 2, slide);
    const w = lerp(C.w, T.w / 2, grow);
    const h = lerp(C.h, T.h, grow);
    const y = lerp(C.y, T.y, grow);
    const r = 30 * (1 - cut);

    place(leafA, hx - w, y, w, h);
    leafA.style.borderRadius = `30px ${r}px ${r}px 30px`;
    leafA.style.borderRightColor = `rgba(246,241,230,${0.12 * (1 - cut)})`;
    leafA.style.transform = '';
    leafA.style.opacity = '1';

    place(leafB, hx, y, w, h);
    leafB.style.borderRadius = '0 30px 30px 0';
    leafB.style.borderLeft = 'none';
    leafB.style.transformOrigin = '0% 50%';
    leafB.style.transform = `rotateY(${-180 * (1 - swing)}deg)`;
    leafB.style.opacity = '1';
    shade.style.opacity = (0.75 * (1 - swing)).toFixed(3);

    const flare = Math.sin(Math.PI * swing);
    crease.style.setProperty('--crease-dir', '180deg');
    place(crease, hx - 1, y + h * 0.06, 2, h * 0.88);
    crease.style.opacity = (0.55 + 0.45 * flare).toFixed(3);
    crease.style.boxShadow = `0 0 ${18 + 14 * flare}px ${2 + 5 * flare}px rgba(217,187,134,${0.3 + 0.25 * flare})`;
  }

  // The membrane: a lens of light on the crease, then the cover parts on it.
  function drawMembrane(t, C) {
    const lens = Math.sin(Math.PI * seg(t, 0, 0.5));
    const part = ease(seg(t, 0.22, 1));
    const mid = C.y + C.h / 2;
    const travel = C.h / 2 + 24;

    place(leafA, C.x, C.y, C.w, C.h / 2);
    leafA.style.borderRadius = '26px 26px 0 0';
    leafA.style.borderBottom = 'none';
    leafA.style.transform = `translateY(${-travel * part}px)`;
    leafA.style.opacity = (1 - seg(t, 0.55, 1)).toFixed(3);

    place(leafB, C.x, mid, C.w, C.h / 2);
    leafB.style.borderRadius = '0 0 26px 26px';
    leafB.style.borderTop = 'none';
    leafB.style.borderLeft = '';
    leafB.style.transformOrigin = '50% 0%';
    leafB.style.transform = `translateY(${travel * part}px)`;
    leafB.style.opacity = (1 - seg(t, 0.55, 1)).toFixed(3);
    shade.style.opacity = '0';

    crease.style.setProperty('--crease-dir', '90deg');
    const cw = C.w * (0.5 + 0.38 * lens);
    place(crease, C.x + (C.w - cw) / 2, mid - 1, cw, 2);
    crease.style.opacity = (lens * (1 - part)).toFixed(3);
    crease.style.boxShadow = `0 0 ${18 + 16 * lens}px ${2 + 6 * lens}px rgba(217,187,134,${0.3 + 0.3 * lens})`;

    inner.style.opacity = seg(t, 0.3, 0.9).toFixed(3);
  }

  function resetLeaves() {
    [leafA, leafB].forEach((l) => { l.removeAttribute('style'); });
    crease.removeAttribute('style');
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

    const membrane = coverScreen();
    const { C, T } = measure();
    const duration = membrane ? 900 : 1250;

    const begin = () => {
      setState('moving');
      device.classList.toggle('membrane', membrane);
      if (membrane) inner.style.visibility = 'visible';
      const start = performance.now();
      const frame = (now) => {
        const k = clamp((now - start) / duration);
        const t = forward ? k : 1 - k;
        membrane ? drawMembrane(t, C) : drawBook(t, C, T);
        if (k < 1) { requestAnimationFrame(frame); return; }
        resetLeaves();
        device.classList.remove('membrane');
        setState(target);
        const arriving = forward ? inner : cover;
        if (!membrane || !forward) arriving.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: EASE });
        done(forward);
      };
      membrane ? drawMembrane(forward ? 0 : 1, C) : drawBook(forward ? 0 : 1, C, T);
      requestAnimationFrame(frame);
    };

    // Concentrato: what's on the screen being left falls away first, quickly.
    const leaving = forward ? cover : inner;
    const fade = leaving.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: EASE, fill: 'forwards' });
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

  // Unfolding the phone itself: the screen goes from cover-narrow to main-wide. Play the fold.
  let lastW = window.innerWidth;
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    if (state === 'closed' && lastW <= 600 && w >= 700) open();
    lastW = w;
  });

  // Arriving at #apps (from an app page's back link) lands on the main screen, already open.
  setState(location.hash === '#apps' ? 'open' : 'closed');
})();
