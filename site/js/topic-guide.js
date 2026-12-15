// Which patterns have a built guide page, so the Topics page can link to it.
// Sits beside js/guide-link.js (links INTO the app) as the app → guide direction; pure, no imports, no DOM.
// The file-name rule is copied from scripts/lib/pattern-guides.mjs and binary-search-guide.mjs because only js/ ships;
// test/integration/topic-guide-build.integration.test.js fails if the copy and the build drift apart.

const GUIDED_PATTERN_IDS = Object.freeze(["sliding-window", "two-pointers", "binary-search", "graphs-bfs-dfs"]);

const guideFileName = (id) => `${id}-pattern.html`;

/**
 * Relative file name of the built guide for a pattern id, or null when no guide is built for it.
 * State is untrusted (restored backups), so this uses a list lookup and never throws on odd ids.
 */
export function guidePageFor(id) {
  return typeof id === "string" && GUIDED_PATTERN_IDS.includes(id) ? guideFileName(id) : null;
}
