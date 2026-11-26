# Cerniera studio

The website for Cerniera's apps for the Galaxy Z Fold: https://cerniera-studio.github.io/

Plain static HTML, served by GitHub Pages from `main`.

## Changing it

Every app page and privacy policy is generated from one file:

1. Edit `content/apps.js` (an app's copy, features, permissions, what it sends and keeps).
   Contact address and policy date are at the top of `build.js`.
2. Run `node build.js` (Node 18 or later, no dependencies).
3. Commit the changed `.html` files along with your edit.

To add an app, add an entry to `content/apps.js`; it appears on the home page, gets its own page
at `apps/<slug>.html` and a policy at `privacy/<slug>.html`.

## Files

| Path | What it is |
|---|---|
| `index.html`, `script.js` | The home page: the book that unfolds as you scroll |
| `apps/*.html` | One page per app |
| `privacy/*.html`, `privacy.html` | Each app's privacy policy, and the overview |
| `styles.css` | Every page's styles |
