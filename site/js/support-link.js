// The one "Support this project" link, shown in a footer that outlives every view swap.
//
// Where this fits: constants and a pure renderer, painted once at boot by app.js (a browser script no test can
// import, so the logic lives here). Reads no storage and makes no network call; the app stays tracker-free.
//
// The footer is shown while SPONSORS_PAGE_LIVE is true: the owner reported the Sponsors page live on 2026-11-21
// (TODO 203). Setting it to false hides and empties the footer again, the fallback if that page ever goes away.
//
// Constraint: the free route only. No prices, tiers or paid wording belong in this file, and this is the only place
// the Sponsors URL may appear. The URL is the owner's report and is not checked by tests, so changing it means changing `SUPPORT.url` alone.

import { esc } from "./ui.js";

/** Everything about the link in one frozen place; `testId` and `footerId` are the stable selectors. */
export const SUPPORT = Object.freeze({
  url: "https://github.com/sponsors/JeremyahFlowers",
  label: "Support this project",
  testId: "support-link",
  footerId: "support-footer",
});

/** Whether the GitHub Sponsors page is live (owner-reported 2026-11-21, TODO 203); `false` hides the footer again. */
const SPONSORS_PAGE_LIVE = true;

/**
 * The link as one anchor. `noopener noreferrer` because the target is a third-party page opened in a new tab.
 *
 * @returns {string} HTML for a single anchor element.
 */
function supportLinkHtml() {
  return `<a href="${esc(SUPPORT.url)}" target="_blank" rel="noopener noreferrer" data-testid="${SUPPORT.testId}">${esc(SUPPORT.label)}</a>`;
}

/**
 * The whole footer element, for the build to write into pages so the link exists without JavaScript. When live it
 * holds the same single anchor paintSupportLink paints; otherwise it is hidden and empty, as index.html's source is.
 *
 * @param {{live?: boolean}} [options] `live` defaults to SPONSORS_PAGE_LIVE, which stays private to this file.
 * @returns {string} HTML for one footer element.
 */
export function supportFooterHtml({ live = SPONSORS_PAGE_LIVE } = {}) {
  const open = `<footer id="${SUPPORT.footerId}" class="support-footer"`;
  return live ? `${open}>${supportLinkHtml()}</footer>` : `${open} hidden></footer>`;
}

/**
 * Fills the footer and unhides it when the Sponsors page is live; otherwise empties and hides it.
 * Quietly does nothing on a page without the footer.
 *
 * @param {{innerHTML: string, hidden: boolean}|null} root the `#support-footer` element, if the page has one.
 * @param {{live?: boolean}} [options] `live` defaults to SPONSORS_PAGE_LIVE; tests pass it to see both states.
 */
export function paintSupportLink(root, { live = SPONSORS_PAGE_LIVE } = {}) {
  if (!root) return;
  root.innerHTML = live ? supportLinkHtml() : "";
  root.hidden = !live;
}
