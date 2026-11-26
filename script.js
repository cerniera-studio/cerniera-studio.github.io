(() => {
  const DEFAULT_PICK = 'sveglia';

  /* ---------- cornerstones lists: the hovered or focused app shows its line ---------- */
  document.querySelectorAll('[data-apps]').forEach((list) => {
    const rows = [...list.querySelectorAll('.app')];
    const pick = (id) => rows.forEach((row) => {
      const on = row.dataset.id === id;
      row.classList.toggle('is-picked', on);
      row.querySelector('.app-line').hidden = !on;
    });
    rows.forEach((row) => {
      const select = () => pick(row.dataset.id);
      row.addEventListener('mouseenter', select);
      row.addEventListener('focus', select);
    });
    pick(rows.some((r) => r.dataset.id === DEFAULT_PICK) ? DEFAULT_PICK : rows[0]?.dataset.id);
  });

  if (!document.getElementById('fold')) return;

  /* ---------- the fold ---------- */
  const fold = document.getElementById('fold');
  const stage = document.getElementById('stage');
  const $ = (id) => document.getElementById(id);
  const book = $('book'), leafL = $('leafLeft'), leafR = $('leafRight');
  const cover = $('cover'), doctrine = $('doctrine'), teaser = $('teaser');
  const corner = $('cornerstones'), shade = $('shade'), hinge = $('hinge'), aura = $('aura');
  const cue = $('cue'), stageFoot = $('stageFoot'), counter = $('counter'), cueText = $('cueText');

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v) => Math.min(1, Math.max(0, v));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  function fit() {
    const s = Math.min(window.innerWidth / 1440, window.innerHeight / 900, 1.25);
    stage.style.setProperty('--s', s.toFixed(4));
  }

  function progress() {
    if (reduce.matches) return 1;
    const range = fold.offsetHeight - window.innerHeight;
    if (range <= 0) return 1;
    return clamp((window.scrollY - fold.offsetTop) / range);
  }

  let lastPhase = '';
  function render(p) {
    const open = ease(seg(p, 0.12, 0.55));     // leaf swings −180° → 0°
    const slide = ease(seg(p, 0.12, 0.45));    // book centres on the hinge
    const grow = ease(seg(p, 0.58, 0.86));     // leaves widen into the spread
    const cornerCut = seg(p, 0.12, 0.25);

    const W = lerp(300, 560, grow);
    const H = lerp(660, 700, grow);
    const top = lerp(100, 96, grow);

    book.style.transform = `translateX(${lerp(150, 0, slide)}px)`;

    Object.assign(leafL.style, {
      left: `${720 - W}px`, top: `${top}px`, width: `${W}px`, height: `${H}px`,
      borderRadius: `30px ${30 * (1 - cornerCut)}px ${30 * (1 - cornerCut)}px 30px`,
      borderRightColor: `rgba(246,241,230,${0.12 * (1 - cornerCut)})`
    });
    Object.assign(leafR.style, {
      top: `${top}px`, width: `${W - 2}px`, height: `${H}px`,
      transform: `rotateY(${-180 * (1 - open)}deg)`,
      boxShadow: `${30 * (1 - grow)}px 30px 60px rgba(0,0,0,${lerp(0.5, 0.3, grow)})`
    });
    shade.style.opacity = (0.9 * (1 - open)).toFixed(3);

    // Layers crossfade: cover → (dimmed) → doctrine; teaser → cornerstones
    cover.style.opacity = ((1 - 0.65 * seg(p, 0.12, 0.5)) * (1 - seg(p, 0.58, 0.68))).toFixed(3);
    doctrine.style.opacity = seg(p, 0.7, 0.88).toFixed(3);
    teaser.style.opacity = (1 - seg(p, 0.58, 0.68)).toFixed(3);
    corner.style.opacity = seg(p, 0.72, 0.9).toFixed(3);

    // Hinge brightens while the leaf is in motion
    const flare = Math.sin(Math.PI * open) * (1 - grow);
    hinge.style.top = `${top + 30 * (1 - flare)}px`;
    hinge.style.height = `${H - 60 * (1 - flare) - 24 * flare}px`;
    hinge.style.setProperty('--hinge-core', flare > 0.05 ? `rgba(247,230,194,${0.9 + 0.1 * flare})` : `rgba(217,187,134,${lerp(0.9, 0.7, grow)})`);
    hinge.style.setProperty('--hinge-blur', `${18 + 10 * flare}px`);
    hinge.style.setProperty('--hinge-spread', `${2 + 4 * flare}px`);
    hinge.style.setProperty('--hinge-alpha', `${lerp(0.35, 0.25, grow) + 0.1 * flare}`);
    aura.style.opacity = flare.toFixed(3);

    const phase = p < 0.12 ? '01' : grow < 0.5 ? '02' : '03';
    if (phase !== lastPhase) {
      lastPhase = phase;
      counter.textContent = phase;
      cueText.textContent = phase === '01' ? 'Scroll to open' : 'Keep going';
      cue.hidden = phase === '03';
      stageFoot.hidden = phase !== '03';
      corner.style.pointerEvents = phase === '03' ? 'auto' : 'none';
    }
  }

  let queued = false;
  function update() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(progress()); });
  }

  // Keyboard users tabbing into the book get it opened for them
  fold.addEventListener('focusin', () => {
    if (progress() < 1) {
      window.scrollTo({ top: fold.offsetTop + fold.offsetHeight - window.innerHeight, behavior: reduce.matches ? 'auto' : 'smooth' });
    }
  });

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => { fit(); update(); });
  reduce.addEventListener?.('change', update);
  fit();
  render(progress());
})();
