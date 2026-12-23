#!/usr/bin/env node
// Google Play, fed from the same words as the site (23 Dec 2026).
//
// content/apps.js is the one place an app is described. The site's pages, apps.json (which Officina
// reads) and the Play listing are all made from it, so a change there reaches every destination.
// An app goes to Play only when its entry in apps.js has a `play` block:
//
//   play: {
//     package: 'com.fergusonconsultancy.cielo',   // the applicationId, exactly as in the Console
//     short: '…',     // optional: Play's 80-character line, when the site's `line` is longer
//     whatsNew: '…',  // optional: release notes for the next upload (500 characters at most)
//   }
//
// Commands (Node 20, no dependencies):
//   node tools/play.js check                 every listing is within Play's limits (no network)
//   node tools/play.js listing [slug]        send the listing text to Play
//   node tools/play.js upload <slug> <aab> <versionCode>   put a bundle on the internal track
//   node tools/play.js release <slug>        promote the newest internal release to production
//
// Credentials: PLAY_SERVICE_ACCOUNT holds the service account's JSON key (a repository secret).
// Without it, listing/upload/release say so and stop without failing: the link stays switched off.

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const apps = require(path.join(__dirname, '..', 'content', 'apps.js'));
const SITE_URL = 'https://cerniera-studio.github.io';
const CONTACT = 'cernierastudio@gmail.com';
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
const UPLOAD = 'https://androidpublisher.googleapis.com/upload/androidpublisher/v3/applications';

// Play's limits (Console, Store listing): title 30, short description 80, full description 4000,
// release notes 500 per language.
const LIMITS = { title: 30, short: 80, full: 4000, whatsNew: 500 };

const onPlay = () => apps.filter((a) => a.play && a.play.package);
const bySlug = (slug) => {
  const a = apps.find((x) => x.slug === slug);
  if (!a) throw new Error(`No app "${slug}" in content/apps.js`);
  if (!a.play || !a.play.package) throw new Error(`${a.name} has no play block in content/apps.js, so it isn't on Play yet`);
  return a;
};

/* ------------------------------------------------------------------ the listing, from apps.js */
function listing(a) {
  const parts = [a.intro];
  if (a.features && a.features.length) {
    parts.push(a.features.map(([name, text]) => `• ${name}: ${text}`).join('\n'));
  }
  const sends = a.sent && a.sent.length
    ? `It sends only what it needs to ${a.sent.map((s) => s.to.name).join(' and ')}.`
    : 'Nothing leaves the phone.';
  parts.push(`${sends} No accounts, adverts or analytics.`);
  parts.push(`Made by Cerniera studio, Leeds, for every shape of the Galaxy Z Fold: the cover screen and the main screen, both ways round.\n${SITE_URL}/apps/${a.slug}.html`);
  return {
    title: a.name,
    shortDescription: (a.play && a.play.short) || a.line,
    fullDescription: parts.join('\n\n'),
  };
}

function problems(a) {
  const l = listing(a);
  const out = [];
  if (l.title.length > LIMITS.title) out.push(`title is ${l.title.length} characters (Play allows ${LIMITS.title})`);
  if (l.shortDescription.length > LIMITS.short) out.push(`short description is ${l.shortDescription.length} characters (Play allows ${LIMITS.short}): add play.short`);
  if (l.fullDescription.length > LIMITS.full) out.push(`full description is ${l.fullDescription.length} characters (Play allows ${LIMITS.full})`);
  if (a.play.whatsNew && a.play.whatsNew.length > LIMITS.whatsNew) out.push(`whatsNew is ${a.play.whatsNew.length} characters (Play allows ${LIMITS.whatsNew})`);
  if (!/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/i.test(a.play.package)) out.push(`package "${a.play.package}" isn't a valid applicationId`);
  return out;
}

/* ------------------------------------------------------------------ auth: service account → token */
async function token() {
  const raw = process.env.PLAY_SERVICE_ACCOUNT;
  if (!raw) return null;
  const key = JSON.parse(raw);
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const unsigned = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({
    iss: key.client_email,
    scope: 'https://www.googleapis.com/auth/androidpublisher',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: now + 3600,
  })}`;
  const sig = crypto.createSign('RSA-SHA256').update(unsigned).sign(key.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${sig}` }),
  });
  if (!res.ok) throw new Error(`Google sign-in failed: ${res.status} ${await res.text()}`);
  return (await res.json()).access_token;
}

async function call(tok, method, url, body, raw) {
  const res = await fetch(url, {
    method,
    headers: { authorization: `Bearer ${tok}`, ...(raw ? { 'content-type': 'application/octet-stream' } : body ? { 'content-type': 'application/json' } : {}) },
    body: raw || (body ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`${method} ${url.replace(API, '').replace(UPLOAD, '')}: ${res.status} ${text}`);
    err.status = res.status; err.body = text;
    throw err;
  }
  return text ? JSON.parse(text) : {};
}

// One Play "edit": open it, do the work, commit. Play applies nothing until the commit.
async function edit(tok, pkg, work) {
  const { id } = await call(tok, 'POST', `${API}/${pkg}/edits`, {});
  const base = `${API}/${pkg}/edits/${id}`;
  try {
    await work(base, id);
    return await call(tok, 'POST', `${base}:commit`);
  } catch (e) {
    await call(tok, 'DELETE', base).catch(() => {});
    throw e;
  }
}

const switchedOff = (what) => {
  console.log(`::notice::The Play link is switched off (no PLAY_SERVICE_ACCOUNT secret), so ${what} wasn't sent. Nothing failed.`);
};

/* ------------------------------------------------------------------ commands */
function check() {
  let bad = 0;
  const list = onPlay();
  if (!list.length) console.log('No app has a play block yet, so nothing goes to Play.');
  for (const a of list) {
    const p = problems(a);
    const l = listing(a);
    console.log(`${a.name} (${a.play.package}): title ${l.title.length}/${LIMITS.title}, short ${l.shortDescription.length}/${LIMITS.short}, full ${l.fullDescription.length}/${LIMITS.full}`);
    for (const msg of p) { console.log(`::error::${a.name}: ${msg}`); bad++; }
  }
  if (bad) process.exit(1);
}

async function sendListing(slug) {
  check();
  const list = slug ? [bySlug(slug)] : onPlay();
  if (!list.length) return;
  const tok = await token();
  if (!tok) return switchedOff('the listing');
  for (const a of list) {
    const l = listing(a);
    await edit(tok, a.play.package, async (base) => {
      const details = await call(tok, 'GET', `${base}/details`);
      const lang = details.defaultLanguage || 'en-GB';
      await call(tok, 'PUT', `${base}/listings/${lang}`, { language: lang, ...l });
      if (details.contactEmail !== CONTACT || details.contactWebsite !== SITE_URL) {
        await call(tok, 'PUT', `${base}/details`, { ...details, contactEmail: CONTACT, contactWebsite: SITE_URL });
      }
      console.log(`${a.name}: listing sent (${lang})`);
    });
  }
}

// A release on a track. An app still in draft on Play only accepts draft releases, so the first try
// is "completed" and, if Play answers that the app is a draft, the release is made as a draft instead.
async function setTrack(tok, a, track, versionCodes, notes) {
  const make = (status) => edit(tok, a.play.package, async (base) => {
    const details = await call(tok, 'GET', `${base}/details`);
    const lang = details.defaultLanguage || 'en-GB';
    const release = { status, versionCodes: versionCodes.map(String) };
    if (notes) release.releaseNotes = [{ language: lang, text: notes }];
    await call(tok, 'PUT', `${base}/tracks/${track}`, { track, releases: [release] });
  });
  try {
    await make('completed');
    return 'completed';
  } catch (e) {
    if (/draft/i.test(e.body || '')) { await make('draft'); return 'draft'; }
    throw e;
  }
}

async function upload(slug, aab, versionCode) {
  const a = bySlug(slug);
  if (!aab || !fs.existsSync(aab)) throw new Error(`No bundle at ${aab}`);
  const tok = await token();
  if (!tok) return switchedOff(`${a.name}'s bundle`);
  const notes = a.play.whatsNew || '';
  let code = versionCode;
  await edit(tok, a.play.package, async (base) => {
    const up = await call(tok, 'POST', `${UPLOAD}/${a.play.package}/edits/${base.split('/').pop()}/bundles?uploadType=media`, null, fs.readFileSync(aab));
    code = up.versionCode || versionCode;
  });
  const status = await setTrack(tok, a, 'internal', [code], notes);
  console.log(`${a.name}: version ${code} is on the internal track (${status}).`);
}

async function release(slug) {
  const a = bySlug(slug);
  const tok = await token();
  if (!tok) return switchedOff(`${a.name}'s release`);
  let newest;
  await edit(tok, a.play.package, async (base) => {
    const t = await call(tok, 'GET', `${base}/tracks/internal`);
    newest = (t.releases || []).flatMap((r) => (r.versionCodes || []).map((v) => ({ v: Number(v), notes: r.releaseNotes })))
      .sort((x, y) => y.v - x.v)[0];
  });
  if (!newest) throw new Error(`${a.name} has nothing on the internal track to release`);
  const notes = a.play.whatsNew || (newest.notes && newest.notes[0] && newest.notes[0].text) || '';
  await sendListing(a.slug);
  const status = await setTrack(tok, a, 'production', [newest.v], notes);
  console.log(`${a.name}: version ${newest.v} sent to production (${status}). Google reviews it before it goes live.`);
}

/* ------------------------------------------------------------------ main */
if (require.main === module) (async () => {
  const [cmd, ...args] = process.argv.slice(2);
  try {
    if (cmd === 'check') check();
    else if (cmd === 'listing') await sendListing(args[0]);
    else if (cmd === 'upload') await upload(args[0], args[1], args[2]);
    else if (cmd === 'release') await release(args[0]);
    else { console.log('Use: check | listing [slug] | upload <slug> <aab> <versionCode> | release <slug>'); process.exit(2); }
  } catch (e) {
    console.log(`::error::${e.message}`);
    process.exit(1);
  }
})();

module.exports = { listing, problems };
