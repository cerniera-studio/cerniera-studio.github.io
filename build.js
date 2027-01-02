#!/usr/bin/env node
// Builds the Cerniera site from content/apps.js. Run: node build.js
//   node build.js --fetch   first reads each app's newest release from GitHub (the same releases
//                           Officina installs from) into content/builds.json, then builds.
// Output is plain static HTML at the repository root, ready for GitHub Pages or any host,
// plus apps.json: the portfolio as data, for Officina and anything else that wants it.

const fs = require('fs');
const path = require('path');

const ROLE_ORDER = { cornerstone: 0, complementary: 1 };
const ROLE_NAME = { cornerstone: 'Cornerstone', complementary: 'Complementary' };
const everyApp = require('./content/apps').slice().sort((a, b) =>
  ((ROLE_ORDER[a.role] ?? 2) - (ROLE_ORDER[b.role] ?? 2)) || a.name.localeCompare(b.name, 'en'));
// The apps with a page here. An unlisted one has only its privacy policy (26 Dec 2026).
const apps = everyApp.filter((a) => !a.unlisted);
const BUILDS_FILE = path.join(__dirname, 'content', 'builds.json');
let builds = {};

const SITE = {
  studio: 'Cerniera studio',
  place: 'Leeds',
  // Public contact address for privacy questions. Google Play needs one on every policy.
  contact: 'cernierastudio@gmail.com',
  policyDate: '26 November 2026',
};

const ROOT = __dirname;
const ORG = 'cerniera-studio';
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
  <span>Made in ${esc(SITE.place)}, UK · For the Galaxy Z Fold 8 Ultra</span>
  <nav aria-label="Site"><a href="${base}index.html">Home</a><a href="${base}privacy.html">Privacy</a><a href="https://github.com/cerniera-studio">GitHub</a></nav>
</footer>`;
}

/* ------------------------------------------------------------------ quotes */
// The doctrine's two sources, in their own words: an odd one on the main screen and on each app page.
// Each is checked against a published source (4 Dec 2026).
const QUOTES = [
  { text: 'Originality consists in returning to the origin.', who: 'Antoni Gaudí' },
  // The Bauhaus manifesto, Weimar, April 1919
  { text: 'Architects, sculptors, painters, we all must return to craftsmanship!', who: 'Walter Gropius, Bauhaus manifesto, 1919' },
  { text: 'The straight line belongs to men, the curved one to God.', who: 'Antoni Gaudí' },
  { text: 'The ultimate aim of all visual arts is the complete building!', who: 'Walter Gropius, Bauhaus manifesto, 1919' },
];
const quote = (k) => {
  const q = QUOTES[k % QUOTES.length];
  return `<figure class="quote"><blockquote>${esc(q.text)}</blockquote><figcaption class="caps">${esc(q.who)}</figcaption></figure>`;
};

/* ------------------------------------------------------------------ list rows */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const longDate = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const shortDate = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}`; };

function appRows(list) {
  return list.map((a) => `<li><a class="app" href="apps/${a.slug}.html">
  <span class="app-head"><span class="app-name">${esc(a.name)}</span></span>
  <span class="app-kind">${esc(a.kind)}</span>
  <span class="app-line">${esc(a.line)}</span>
</a></li>`).join('\n');
}

const tenets = `<ol class="tenets">
  <li><span class="numeral" aria-hidden="true">I</span><div class="stack-4"><span class="tenet-name">The membrane</span><span class="tenet-line">The screen is one surface. Move one thing and the rest makes way.</span></div></li>
  <li><span class="numeral" aria-hidden="true">II</span><div class="stack-4"><span class="tenet-name">Concentrato</span><span class="tenet-line">The faster you move, the more falls away, until only what you’re reaching for is left.</span></div></li>
  <li><span class="numeral" aria-hidden="true">III</span><div class="stack-4"><span class="tenet-name">The Giulietta principle</span><span class="tenet-line">Controls stay out of sight until your hand reaches for them, then step back.</span></div></li>
</ol>`;

/* ------------------------------------------------------------------ home */
// Closed, the page is the cover screen. Opening it (a tap, a scroll, or unfolding the phone
// itself) opens it like a book, on the spine at its left edge, and lands on the main screen:
// the apps, and the doctrine beside them.
function home() {
  const corner = apps.filter((a) => a.role === 'cornerstone');
  const comp = apps.filter((a) => a.role === 'complementary');
  const lede = `Apps made for the fold. ${countWord} of them, so far.`;
  return `${head({ title: SITE.studio, description: `${SITE.studio}, ${SITE.place}. ${lede}`, base: '' })}
<body class="home">
<script>document.documentElement.classList.add('js');</script>

<header class="topbar">
  <span class="caps">${esc(SITE.studio)}</span>
  <button class="fold-toggle caps" id="toggle" type="button" aria-controls="device" aria-expanded="false">Unfold</button>
</header>

<main class="device" id="device" data-state="closed">
  <div class="book" id="book" aria-hidden="true">
    <div class="pages" id="pages">
      <div class="leaf leaf-b" id="leafB"></div>
      <div class="leaf leaf-a" id="leafA">
        <div class="face face-front" id="faceFront"></div>
        <div class="face face-back"><div class="leaf-shade" id="leafShade"></div></div>
      </div>
      <div class="crease" id="crease"></div>
    </div>
  </div>

  <section class="screen cover" id="cover" aria-labelledby="studio-title">
    <span class="camera" aria-hidden="true"></span>
    <div class="stack-14">
      <span class="eyebrow">Studio · ${esc(SITE.place)}</span>
      <h1 class="display cover-title" id="studio-title">Cerniera</h1>
    </div>
    <button class="unfold" id="openCue" type="button" aria-controls="device" aria-label="Unfold: open the studio">
      <span class="unfold-words" aria-hidden="true"><span class="unfold-word"><span class="unfold-arrow">←</span> Unfold</span><span class="unfold-hint unfold-touch">swipe left</span><span class="unfold-hint unfold-pointer">drag left</span></span>
      <span class="unfold-grip" aria-hidden="true"></span>
    </button>
  </section>

  <div class="screen inner" id="inner">
    <section class="pane pane-apps" aria-labelledby="corner-title">
      <h2 class="eyebrow" id="corner-title">The cornerstones</h2>
      <ul class="apps">
${appRows(corner)}
      </ul>
      <h2 class="eyebrow eyebrow-second" id="comp-title">Complementary</h2>
      <ul class="apps apps-small" aria-labelledby="comp-title">
${appRows(comp)}
      </ul>
    </section>

    <div class="inner-crease" aria-hidden="true"></div>

    <section class="pane pane-doctrine" aria-labelledby="doctrine-title">
      <div class="stack-14">
        <span class="eyebrow">The doctrine</span>
        <h2 class="display doctrine-title" id="doctrine-title">Bellezza Necessaria</h2>
        <p class="doctrine-lede">Why the apps behave as they do.</p>
      </div>
      ${tenets}
      ${quote(0)}
    </section>
  </div>
</main>

${siteFooter('')}

<script src="script.js"></script>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ app page */
function downloadBlock(a) {
  const b = builds[a.slug];
  const d = a.download;
  let primary;
  if (b && b.apk) {
    primary = `<a class="btn btn-primary" href="${esc(b.apk)}">Download the APK</a>
       <p class="fine">The newest version, ${esc(longDate(b.published))}. Open it on the phone and allow the install. <a href="${esc(b.page)}">What's new</a></p>`;
  } else if (d.kind === 'release' || (b && b.page)) {
    primary = `<a class="btn btn-primary" href="${esc(b && b.page ? b.page : d.url)}">Download the latest APK</a>
       <p class="fine">From GitHub Releases. Open it on the phone and allow the install.</p>`;
  } else {
    primary = `<a class="btn btn-primary" href="${d.url}">Latest build on GitHub</a>
       <p class="fine">Built by GitHub Actions on every change: open the newest green run and download the APK (a GitHub sign-in is needed; it comes zipped).</p>`;
  }
  return `${primary}
    <a class="btn" href="https://github.com/${ORG}/${a.repo}">Source on GitHub</a>
    <p class="soon"><span class="lamp" aria-hidden="true"></span>Google Play: coming soon</p>`;
}

function previewStrip(a) {
  const p = previews[a.slug];
  if (!p || !p.shots || !p.shots.length) return '';
  // Labels are read from apps.js as it is now, so a wording change needn't wait for new pictures
  const labelOf = (s) => { const m = (a.previews || []).find((x) => s.from && s.from.endsWith(x.path)); return m ? m.label : s.label; };
  return `
  <section class="previews" aria-labelledby="previews-title">
    <h2 class="eyebrow" id="previews-title">On the screen</h2>
    <ul class="preview-row">
${p.shots.map((s) => `      <li><figure class="preview ${s.bare ? 'is-bare' : s.w > s.h * 1.2 ? 'is-wide' : s.w > s.h * 0.8 ? 'is-square' : 'is-tall'}">
        <a href="../${esc(s.src)}" class="preview-glass"><img src="../${esc(s.src)}" width="${s.w}" height="${s.h}" loading="lazy" alt="${esc(a.name)}: ${esc(labelOf(s))}"></a>
        <figcaption class="caps">${esc(labelOf(s))}</figcaption>
      </figure></li>`).join('\n')}
    </ul>
  </section>
`;
}

function appPage(a, i) {
  const prev = apps[(i - 1 + count) % count];
  const next = apps[(i + 1) % count];
  return `${head({ title: `${a.name} · ${SITE.studio}`, description: a.line, base: '../' })}
<body class="page">
<header class="page-top">
  <a href="../index.html#apps" class="back"><span aria-hidden="true">←</span> ${esc(SITE.studio)}</a>
  <span>${num(i)} / ${String(count).padStart(2, '0')}</span>
</header>

<main class="app-page">
  <div class="main-device">
    <span class="camera main-camera" aria-hidden="true"></span>
    <div class="main-glass">
      <div class="main-pane main-left">
        <section class="app-hero">
          <span class="eyebrow">${ROLE_NAME[a.role]} · ${esc(a.kind)}</span>
          <h1 class="display app-title">${esc(a.name)}</h1>
          <p class="app-tagline">${esc(a.line)}</p>
          <div class="rule" aria-hidden="true"></div>
          <p class="app-intro">${esc(a.intro)}</p>
        </section>

        <section aria-labelledby="features">
          <h2 class="eyebrow" id="features">On the fold</h2>
          <ol class="tenets">
${a.features.map(([t, d], k) => `            <li><span class="numeral" aria-hidden="true">${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][k]}</span><div class="stack-4"><span class="tenet-name">${esc(t)}</span><span class="tenet-line">${esc(d)}</span></div></li>`).join('\n')}
          </ol>
        </section>
        ${quote(i + 1)}
      </div>

      <div class="main-crease" aria-hidden="true"></div>

      <div class="main-pane main-right">
${previewStrip(a)}
        <section class="panel" aria-labelledby="get">
          <h2 class="eyebrow" id="get">Get ${esc(a.name)}</h2>
          ${downloadBlock(a)}
          <p class="fine">Made for the Samsung Galaxy Z Fold. Android 12 or later.</p>
        </section>

        <section aria-labelledby="asks">
          <h2 class="eyebrow" id="asks">What it asks for</h2>
          <dl class="perms">
${a.permissions.map(([p, why]) => `            <div><dt>${esc(p)}</dt><dd>${esc(why)}</dd></div>`).join('\n')}
          </dl>
          <p class="fine">${a.sent.length ? `Sends only what it needs to ${a.sent.map((s) => esc(s.to.name)).join(' and ')}.` : 'Nothing leaves the phone.'} No accounts, adverts or analytics. <a href="../privacy/${a.slug}.html">Privacy policy</a></p>
        </section>
      </div>
    </div>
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
${a.sent.map((s) => `  <li><strong>${s.to.url ? `<a href="${s.to.url}">${esc(s.to.name)}</a>` : esc(s.to.name)}:</strong> ${esc(s.what)}${s.to.policy ? ` <a href="${s.to.policy}">Their terms and privacy</a>.` : ''}</li>`).join('\n')}
</ul>`
    : `<p>Nothing. ${esc(a.name)} has no internet access and does not send any information off your phone.</p>`;

  return `${head({ title: `${a.name} privacy policy · ${SITE.studio}`, description: `How ${a.name} handles your information.`, base: '../' })}
<body class="page">
<header class="page-top">
  ${a.unlisted ? `<a href="../privacy.html" class="back"><span aria-hidden="true">←</span> Privacy</a>` : `<a href="../apps/${a.slug}.html" class="back"><span aria-hidden="true">←</span> ${esc(a.name)}</a>`}
  <span>${a.unlisted ? esc(a.name) : 'Privacy'}</span>
</header>

<main class="doc">
  <span class="eyebrow">Privacy policy</span>
  <h1 class="display doc-title">${esc(a.name)}</h1>
  <p class="fine">Last updated ${esc(a.policyDate || SITE.policyDate)}</p>

  <h2>In short</h2>
  <ul class="short">
    <li>No account, no adverts, no analytics, no tracking.</li>
    <li>${a.sent.length ? `The only things that leave your phone are listed under “What leaves your phone”.` : 'Nothing leaves your phone.'}</li>
    <li>Everything else stays on your phone${a.backup ? ', apart from Android’s own backup if you keep one' : ''}, and goes when you uninstall the app.</li>
  </ul>

  <h2>Who we are</h2>
  <p>${esc(a.name)} is made by ${esc(SITE.studio)}, ${esc(SITE.place)}, United Kingdom. Questions about this policy: ${contactHtml()}.</p>

  <h2>What ${esc(a.name)} asks for, and why</h2>
  <dl class="perms">
${a.permissions.map(([p, why]) => `    <div><dt>${esc(p)}</dt><dd>${esc(why)}</dd></div>`).join('\n')}
  </dl>
  ${!a.installOnly
    ? `<p>Anything marked optional is asked for only when you turn on the feature that needs it, and the rest of the app works without it. You can withdraw any permission at any time in Android’s Settings.</p>`
    : `<p>${esc(a.name)} asks for nothing while it runs: these are granted when the app is installed, and none of them reaches anything personal.</p>`}

  <h2>What leaves your phone</h2>
  ${sent}

  <h2>What stays on your phone</h2>
  <ul>
${a.kept.map((k) => `    <li>${esc(k)}</li>`).join('\n')}
  </ul>
  ${a.notes ? `<p>${esc(a.notes)}</p>` : ''}
  <p>We never receive any of this. To delete it, clear ${esc(a.name)}${a.name.endsWith('s') ? '’' : '’s'} storage in Android’s Settings, or uninstall the app.</p>
${a.backup ? `
  <h2>Android’s backup</h2>
  <p>${esc(a.backup)} You can turn the backup off, or delete it, in Android’s Settings.</p>
` : ''}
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
  <a href="index.html#apps" class="back"><span aria-hidden="true">←</span> ${esc(SITE.studio)}</a>
  <span>Privacy</span>
</header>

<main class="doc">
  <span class="eyebrow">Privacy</span>
  <h1 class="display doc-title">Kept on the phone</h1>
  <p>${esc(SITE.studio)}’s apps have no accounts, adverts, analytics or tracking. What they know about you stays on your phone. Some fetch what you ask for, such as a forecast, a currency rate or an article, and send only what that takes. Each app has its own policy, listed here.</p>

  <table class="ledger">
    <thead><tr><th scope="col">App</th><th scope="col">Leaves your phone</th><th scope="col">Policy</th></tr></thead>
    <tbody>
${everyApp.map((a) => `      <tr><th scope="row">${esc(a.name)}</th><td>${a.sent.length ? a.sent.map((s) => esc(s.to.name)).join(', ') : 'Nothing'}</td><td><a href="privacy/${a.slug}.html">Read<span class="sr"> the ${esc(a.name)} policy</span></a></td></tr>`).join('\n')}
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

/* ------------------------------------------------------------------ previews */
// Each app page shows a few screens from the emulator's pictures of its newest build on main.
// An app can name its own in content/apps.js (previews: ['shot-….png', …]); otherwise the screens
// of the app in its four shapes are preferred, and test pictures (settings, touches, logs) left out.
const PREVIEWS_FILE = path.join(__dirname, 'content', 'previews.json');
const PLAN_FILE = path.join(__dirname, 'content', 'previews-plan.json');
const SHAPES = [['cover-turned', 'Cover screen, turned'], ['cover-landscape', 'Cover screen, turned'], ['main-turned', 'Main screen, turned'], ['main-landscape', 'Main screen, turned'], ['cover', 'Cover screen'], ['main', 'Main screen'], ['unfolded', 'Main screen'], ['folded', 'Cover screen']];
function previewLabel(name) {
  const n = name.toLowerCase();
  for (const [k, words] of SHAPES) if (n.includes(k)) return words;
  return name.replace(/^shot-/, '').replace(/\.png$/i, '').replace(/[-_]+/g, ' ').replace(/^./, (c) => c.toUpperCase());
}
function choosePreviews(a, b) {
  const shots = (b && b.shots) || [];
  if (a.previews) {
    return a.previews.map((p) => {
      if (p.from === 'branch') return { name: `${p.branch}:${p.path}`, url: `https://raw.githubusercontent.com/${ORG}/${a.repo}/${p.branch}/${p.path}`, label: p.label, bare: !!p.bare };
      const s = shots.find((x) => x.name === p.path);
      return s ? { ...s, label: p.label, bare: !!p.bare } : null;
    }).filter(Boolean);
  }
  const bad = /(settings|touch|scroll|after|before|test|log|crash|debug|diag|access|perm|matrix)/i;
  const score = (n) => (/cover|main|fold|shape/i.test(n) ? 3 : 0) + (/shape/i.test(n) ? 1 : 0) - (bad.test(n) ? 10 : 0);
  return shots.filter((s) => score(s.name) > 0)
    .sort((x, y) => (score(y.name) - score(x.name)) || x.name.length - y.name.length)
    .slice(0, 3).map((s) => ({ ...s, label: previewLabel(s.name) }));
}
function writePlan() {
  const plan = {};
  apps.forEach((a) => {
    const b = builds[a.slug];
    plan[a.slug] = { build: b ? b.number : null, shots: choosePreviews(a, b) };
  });
  fs.writeFileSync(PLAN_FILE, JSON.stringify(plan, null, 2) + '\n');
}
let previews = {};

/* ------------------------------------------------------------------ builds */
// The newest release on main for each app: a release, not a pre-release (branch builds are
// pre-releases, and only main is the build). Same source Officina reads.
async function fetchBuilds() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'cerniera-site' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const out = {};
  for (const a of apps) {
    try {
      const res = await fetch(`https://api.github.com/repos/${ORG}/${a.repo}/releases/latest`, { headers });
      if (!res.ok) { console.warn(`  ${a.repo}: no release (${res.status})`); continue; }
      const r = await res.json();
      const apk = (r.assets || []).find((x) => /\.apk$/i.test(x.name));
      const n = /(\d+)$/.exec(r.tag_name || '');
      out[a.slug] = {
        tag: r.tag_name,
        number: n ? Number(n[1]) : null,
        published: r.published_at,
        page: r.html_url,
        apk: apk ? apk.browser_download_url : null,
        // The emulator's pictures from that build: the previews are chosen from these
        shots: (r.assets || []).filter((x) => /\.png$/i.test(x.name)).map((x) => ({ name: x.name, url: x.browser_download_url })),
      };
      console.log(`  ${a.repo}: ${r.tag_name}${apk ? '' : ' (no APK attached)'}`);
    } catch (e) {
      console.warn(`  ${a.repo}: ${e.message}`);
    }
  }
  // Keep what we knew for any app GitHub didn't answer for this time.
  const old = fs.existsSync(BUILDS_FILE) ? JSON.parse(fs.readFileSync(BUILDS_FILE, 'utf8')) : {};
  const merged = { ...old, ...out };
  fs.writeFileSync(BUILDS_FILE, JSON.stringify(merged, null, 2) + '\n');
  return merged;
}

function appsJson() {
  return JSON.stringify(apps.map((a) => ({
    slug: a.slug,
    name: a.name,
    repo: `${ORG}/${a.repo}`,
    role: a.role,
    kind: a.kind,
    line: a.line,
    page: `https://${ORG}.github.io/apps/${a.slug}.html`,
    build: builds[a.slug] || null,
    // On Google Play (23 Dec 2026): the applicationId, from the play block in content/apps.js.
    play: a.play && a.play.package ? { package: a.play.package } : null,
  })), null, 2) + '\n';
}

/* ------------------------------------------------------------------ write */
(async () => {
  if (process.argv.includes('--fetch')) {
    console.log('reading the newest releases');
    builds = await fetchBuilds();
    writePlan();
  } else if (fs.existsSync(BUILDS_FILE)) {
    builds = JSON.parse(fs.readFileSync(BUILDS_FILE, 'utf8'));
  }
  if (fs.existsSync(PREVIEWS_FILE)) previews = JSON.parse(fs.readFileSync(PREVIEWS_FILE, 'utf8'));
  write('index.html', home());
  apps.forEach((a, i) => write(`apps/${a.slug}.html`, appPage(a, i)));
  everyApp.forEach((a) => write(`privacy/${a.slug}.html`, privacyPage(a)));
  write('privacy.html', privacyIndex());
  write('apps.json', appsJson());
})();
