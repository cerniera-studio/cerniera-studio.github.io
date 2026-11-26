#!/usr/bin/env node
// Builds the Cerniera site from content/apps.js. Run: node build.js
// Output is plain static HTML at the repository root, ready for GitHub Pages or any host.

const fs = require('fs');
const path = require('path');
const apps = require('./content/apps');

const SITE = {
  studio: 'Cerniera studio',
  place: 'Leeds',
  // Public contact address for privacy questions. Google Play needs one on every policy.
  contact: 'cernierastudio@gmail.com',
  policyDate: '26 November 2026',
};

const ROOT = __dirname;
const esc = (s) => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (i) => String(i + 1).padStart(2, '0');
const count = apps.length;
const countWord = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'][count] || String(count);

function write(rel, html) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log('wrote', rel);
}

function head({ title, description, base }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Italiana&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}styles.css">
</head>`;
}

const contactHtml = () => SITE.contact
  ? `<a href="mailto:${esc(SITE.contact)}">${esc(SITE.contact)}</a>`
  : '<span class="todo">[contact email to add]</span>';

function siteFooter(base) {
  return `<footer class="site-foot">
  <span>Made in ${esc(SITE.place)}, for the Galaxy Z Fold</span>
  <nav aria-label="Site"><a href="${base}index.html">Home</a><a href="${base}privacy.html">Privacy</a><a href="https://github.com/cerniera-studio">GitHub</a></nav>
</footer>`;
}

/* ------------------------------------------------------------------ list rows */
function appRows(base) {
  return apps.map((a, i) => `<li><a class="app" href="${base}apps/${a.slug}.html" data-id="${a.slug}" aria-describedby="line-${a.slug}-${base ? 'b' : 'a'}">
  <span class="app-head"><span class="app-num">${num(i)}</span><span class="app-name">${esc(a.name)}</span></span>
  <span class="app-line" id="line-${a.slug}-${base ? 'b' : 'a'}">${esc(a.line)}</span>
</a></li>`).join('\n');
}

const tenets = `<ol class="tenets">
  <li><span class="numeral" aria-hidden="true">I</span><div class="stack-4"><span class="tenet-name">The membrane</span><span class="tenet-line">One continuous surface. Move one thing and its neighbours yield.</span></div></li>
  <li><span class="numeral" aria-hidden="true">II</span><div class="stack-4"><span class="tenet-name">Concentrato</span><span class="tenet-line">The faster you move, the emptier the space.</span></div></li>
  <li><span class="numeral" aria-hidden="true">III</span><div class="stack-4"><span class="tenet-name">The Giulietta principle</span><span class="tenet-line">Controls hide in the trim until the hand reaches for them.</span></div></li>
</ol>`;

/* ------------------------------------------------------------------ home */
function home() {
  const lede = `Apps made for the fold. ${countWord} of them, so far.`;
  return `${head({ title: SITE.studio, description: `${SITE.studio}, ${SITE.place}. ${lede}`, base: '' })}
<body class="home">

<main class="desktop" id="fold">
  <div class="stage-wrap">
    <div class="stage" id="stage">
      <header class="topbar">
        <span>${esc(SITE.studio)}</span>
        <span><span id="counter">01</span> / 03</span>
      </header>

      <div class="aura" id="aura" aria-hidden="true"></div>

      <div class="book" id="book">
        <div class="leaf leaf-left" id="leafLeft">
          <div class="layer cover" id="cover">
            <div class="stack-14">
              <span class="eyebrow">Studio · ${esc(SITE.place)}</span>
              <h1 class="display cover-title">Cerniera</h1>
            </div>
            <div class="stack-18">
              <div class="rule" aria-hidden="true"></div>
              <p class="lede">${esc(lede)}</p>
            </div>
          </div>

          <section class="layer doctrine" id="doctrine" aria-labelledby="doctrine-title">
            <div class="stack-16">
              <span class="eyebrow">The doctrine</span>
              <h2 class="display doctrine-title" id="doctrine-title">Bellezza Necessaria</h2>
              <p class="doctrine-lede">Beauty as the inevitable by-product of motion, never a decorative overlay.</p>
            </div>
            ${tenets}
            <span class="caps">Bauhaus · Gaudí · Alfa Romeo</span>
          </section>
        </div>

        <div class="leaf leaf-right" id="leafRight">
          <div class="layer teaser" id="teaser" aria-hidden="true">
            <span class="eyebrow">The doctrine</span>
            <span class="display teaser-title">Bellezza Necessaria</span>
          </div>

          <section class="layer cornerstones" id="cornerstones" aria-labelledby="cornerstones-title">
            <h2 class="eyebrow" id="cornerstones-title">The cornerstones</h2>
            <ul class="apps" data-apps>
${appRows('')}
            </ul>
          </section>

          <div class="shade" id="shade" aria-hidden="true"></div>
        </div>

        <div class="hinge" id="hinge" aria-hidden="true"></div>
      </div>

      <div class="cue" id="cue">
        <span id="cueText">Scroll to open</span>
        <div class="cue-line" id="cueLine" aria-hidden="true"></div>
      </div>
      <footer class="stage-foot" id="stageFoot">
        <span>Made in ${esc(SITE.place)}, for the Galaxy Z Fold</span>
        <a href="privacy.html">Privacy</a>
        <a href="https://github.com/cerniera-studio">GitHub</a>
      </footer>
    </div>
  </div>
</main>

<main class="phone">
  <section class="phone-hero">
    <header class="topbar-phone">
      <span>${esc(SITE.studio)}</span>
      <span>01 / 03</span>
    </header>
    <div class="stack-18">
      <span class="eyebrow">Studio · ${esc(SITE.place)}</span>
      <h1 class="display phone-title">Cerniera</h1>
      <div class="rule" aria-hidden="true"></div>
      <p class="lede">${esc(lede)}</p>
    </div>
    <div class="phone-cue">
      <span>Scroll to open</span>
      <div class="hinge-h" aria-hidden="true"></div>
    </div>
  </section>

  <section class="phone-page" aria-labelledby="m-doctrine-title">
    <span class="eyebrow">The doctrine</span>
    <h2 class="display doctrine-title" id="m-doctrine-title">Bellezza Necessaria</h2>
    <p class="doctrine-lede">Beauty as the inevitable by-product of motion, never a decorative overlay.</p>
    ${tenets}
    <span class="caps">Bauhaus · Gaudí · Alfa Romeo</span>
  </section>

  <div class="hinge-h hinge-h-wide" aria-hidden="true"></div>

  <section class="phone-page" aria-labelledby="m-cornerstones-title">
    <h2 class="eyebrow" id="m-cornerstones-title">The cornerstones</h2>
    <ul class="apps" data-apps>
${appRows('./')}
    </ul>
  </section>

  ${siteFooter('')}
</main>

<script src="script.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ app page */
function downloadBlock(a) {
  const d = a.download;
  const primary = d.kind === 'release'
    ? `<a class="btn btn-primary" href="${d.url}">Download the latest APK</a>
       <p class="fine">From GitHub Releases. Open it on the phone and allow the install.</p>`
    : `<a class="btn btn-primary" href="${d.url}">Latest build on GitHub</a>
       <p class="fine">Built by GitHub Actions on every change: open the newest green run and download the APK (a GitHub sign-in is needed; it comes zipped).</p>`;
  return `${primary}
    <a class="btn" href="https://github.com/cerniera-studio/${a.repo}">Source on GitHub</a>
    <p class="soon"><span class="lamp" aria-hidden="true"></span>Google Play: coming soon</p>`;
}

function appPage(a, i) {
  const prev = apps[(i - 1 + count) % count];
  const next = apps[(i + 1) % count];
  return `${head({ title: `${a.name} · ${SITE.studio}`, description: a.line, base: '../' })}
<body class="page">
<header class="page-top">
  <a href="../index.html" class="back"><span aria-hidden="true">←</span> ${esc(SITE.studio)}</a>
  <span>${num(i)} / ${String(count).padStart(2, '0')}</span>
</header>

<main class="app-page">
  <section class="app-hero">
    <span class="eyebrow">Cornerstone ${num(i)} · ${esc(a.kind)}</span>
    <h1 class="display app-title">${esc(a.name)}</h1>
    <p class="app-tagline">${esc(a.line)}</p>
    <div class="rule" aria-hidden="true"></div>
    <p class="app-intro">${esc(a.intro)}</p>
  </section>

  <div class="spread">
    <section class="spread-left" aria-labelledby="features">
      <h2 class="eyebrow" id="features">On the fold</h2>
      <ol class="tenets">
${a.features.map(([t, d], k) => `        <li><span class="numeral" aria-hidden="true">${['I', 'II', 'III', 'IV', 'V', 'VI'][k]}</span><div class="stack-4"><span class="tenet-name">${esc(t)}</span><span class="tenet-line">${esc(d)}</span></div></li>`).join('\n')}
      </ol>
    </section>

    <div class="spread-hinge" aria-hidden="true"></div>

    <aside class="spread-right">
      <section class="panel" aria-labelledby="get">
        <h2 class="eyebrow" id="get">Get ${esc(a.name)}</h2>
        ${downloadBlock(a)}
        <p class="fine">Made for the Samsung Galaxy Z Fold. Android 12 or later.</p>
      </section>

      <section aria-labelledby="asks">
        <h2 class="eyebrow" id="asks">What it asks for</h2>
        <dl class="perms">
${a.permissions.map(([p, why]) => `          <div><dt>${esc(p)}</dt><dd>${esc(why)}</dd></div>`).join('\n')}
        </dl>
        <p class="fine">${a.sent.length ? `Sends only what it needs to ${a.sent.map((s) => esc(s.to.name)).join(' and ')}.` : 'Nothing leaves the phone.'} No accounts, adverts or analytics. <a href="../privacy/${a.slug}.html">Privacy policy</a></p>
      </section>
    </aside>
  </div>

  <nav class="pager" aria-label="More apps">
    <a href="${prev.slug}.html"><span class="caps">Previous</span><span class="display">${esc(prev.name)}</span></a>
    <a href="${next.slug}.html" class="pager-next"><span class="caps">Next</span><span class="display">${esc(next.name)}</span></a>
  </nav>
</main>

${siteFooter('../')}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ privacy */
function privacyPage(a) {
  const sent = a.sent.length
    ? `<p>${esc(a.name)} sends the following, and nothing else. Like any request on the internet, each one also carries your phone’s IP address.</p>
<ul>
${a.sent.map((s) => `  <li><strong><a href="${s.to.url}">${esc(s.to.name)}</a>:</strong> ${esc(s.what)} <a href="${s.to.policy}">Their terms and privacy</a>.</li>`).join('\n')}
</ul>`
    : `<p>Nothing. ${esc(a.name)} has no internet access and does not send any information off your phone.</p>`;

  return `${head({ title: `${a.name} privacy policy · ${SITE.studio}`, description: `How ${a.name} handles your information.`, base: '../' })}
<body class="page">
<header class="page-top">
  <a href="../apps/${a.slug}.html" class="back"><span aria-hidden="true">←</span> ${esc(a.name)}</a>
  <span>Privacy</span>
</header>

<main class="doc">
  <span class="eyebrow">Privacy policy</span>
  <h1 class="display doc-title">${esc(a.name)}</h1>
  <p class="fine">Last updated ${esc(SITE.policyDate)}</p>

  <h2>In short</h2>
  <ul class="short">
    <li>No account, no adverts, no analytics, no tracking.</li>
    <li>${a.sent.length ? `The only things that leave your phone are listed under “What leaves your phone”.` : 'Nothing leaves your phone.'}</li>
    <li>Everything else stays on your phone, and goes when you uninstall the app.</li>
  </ul>

  <h2>Who we are</h2>
  <p>${esc(a.name)} is made by ${esc(SITE.studio)}, ${esc(SITE.place)}, United Kingdom. Questions about this policy: ${contactHtml()}.</p>

  <h2>What ${esc(a.name)} asks for, and why</h2>
  <dl class="perms">
${a.permissions.map(([p, why]) => `    <div><dt>${esc(p)}</dt><dd>${esc(why)}</dd></div>`).join('\n')}
  </dl>
  <p>Anything marked optional is asked for only when you turn on the feature that needs it, and the rest of the app works without it. You can withdraw any permission at any time in Android’s Settings.</p>

  <h2>What leaves your phone</h2>
  ${sent}

  <h2>What stays on your phone</h2>
  <ul>
${a.kept.map((k) => `    <li>${esc(k)}</li>`).join('\n')}
  </ul>
  ${a.notes ? `<p>${esc(a.notes)}</p>` : ''}
  <p>We never receive any of this. To delete it, clear ${esc(a.name)}${a.name.endsWith('s') ? '’' : '’s'} storage in Android’s Settings, or uninstall the app.</p>

  <h2>Crash reports</h2>
  <p>If ${esc(a.name)} crashes, a report of the error is saved on your phone and shown the next time you open the app. It is sent only if you choose to share it, using Android’s share sheet, to whoever you pick.</p>

  <h2>Children</h2>
  <p>${esc(a.name)} is not directed at children under 13 and does not knowingly collect information from anyone.</p>

  <h2>Changes</h2>
  <p>If this policy changes, the new version will be published on this page with a new date.</p>
</main>

${siteFooter('../')}
</body>
</html>
`;
}

function privacyIndex() {
  return `${head({ title: `Privacy · ${SITE.studio}`, description: `How ${SITE.studio}’s apps handle your information.`, base: '' })}
<body class="page">
<header class="page-top">
  <a href="index.html" class="back"><span aria-hidden="true">←</span> ${esc(SITE.studio)}</a>
  <span>Privacy</span>
</header>

<main class="doc">
  <span class="eyebrow">Privacy</span>
  <h1 class="display doc-title">Kept on the phone</h1>
  <p>${esc(SITE.studio)}’s apps have no accounts, adverts, analytics or tracking. What they know about you stays on your phone. A few fetch the weather, and they send only a place to do it. Each app has its own policy, listed here.</p>

  <table class="ledger">
    <thead><tr><th scope="col">App</th><th scope="col">Leaves your phone</th><th scope="col">Policy</th></tr></thead>
    <tbody>
${apps.map((a) => `      <tr><th scope="row">${esc(a.name)}</th><td>${a.sent.length ? a.sent.map((s) => esc(s.to.name)).join(', ') : 'Nothing'}</td><td><a href="privacy/${a.slug}.html">Read<span class="sr"> the ${esc(a.name)} policy</span></a></td></tr>`).join('\n')}
    </tbody>
  </table>

  <h2>This website</h2>
  <p>This site sets no cookies and runs no analytics. Its fonts are loaded from Google Fonts, which sees your IP address when it serves them.</p>

  <h2>Contact</h2>
  <p>${esc(SITE.studio)}, ${esc(SITE.place)}, United Kingdom. ${contactHtml()}.</p>
</main>

${siteFooter('')}
</body>
</html>
`;
}

/* ------------------------------------------------------------------ write */
write('index.html', home());
apps.forEach((a, i) => write(`apps/${a.slug}.html`, appPage(a, i)));
apps.forEach((a) => write(`privacy/${a.slug}.html`, privacyPage(a)));
write('privacy.html', privacyIndex());
