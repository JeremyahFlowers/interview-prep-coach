// The one public repository this app is published from and starred on.
//
// Where this fits: pure data read by js/pitch.js (the star link) and scripts/lib/traffic-cli.mjs (the default repo for
// `make traffic`), so the address is written once. Import-free, no DOM, no storage: safe in Node and the browser.
//
// Keys are `slug` and `link`, not `*_URL`: the static reference check reads names ending in `_URL` as app-owned paths.

const SLUG = "JeremyahFlowers/interview-prep-coach";

/** The public repo: `slug` is owner/name for the GitHub API, `link` the page a visitor stars. */
export const PUBLIC_REPO = Object.freeze({ slug: SLUG, link: `https://github.com/${SLUG}` });
