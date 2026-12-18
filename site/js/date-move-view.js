// The "move your interview date?" card on Home, for a visitor who already has a plan and opened a guide's date form.
//
// Where this fits: a view helper called by app.js after Home is drawn. The decision is guide-link.js's pure
// dateMoveOffer; the save is prep.js's setInterviewDate, the same rule Settings uses, through the store.
//
// Constraint: this file takes strings and never reads `location`. The card is added with insertAdjacentHTML so the
// dashboard's own listeners survive; it is not part of views.js.

import { dateMoveOffer } from "./guide-link.js";
import { prepOf, setInterviewDate } from "./prep.js";
import { exactDayOf } from "./logic.js";
import { esc, fmtDate } from "./ui.js";

const MOVE_LEDGER = "Ledger: prep — interview date from a guide";
const OFFER_TESTID = "date-move-offer";
const ACCEPT_TESTID = "date-move-accept";
const KEEP_TESTID = "date-move-keep";
const ACCEPT_LABEL = "Move it";
const NOT_NOW_LABEL = "Not now";

const questionText = (day, hasSaved) => (hasSaved ? `Move your interview to ${fmtDate(day)}?` : `Set your interview date to ${fmtDate(day)}?`);
const keepLabel = (saved) => (saved ? `Keep ${fmtDate(saved)}` : NOT_NOW_LABEL);
const movedMessage = (day) => `Interview moved to ${fmtDate(day)}.`;

/**
 * Remembers, for one page load, whether the offer has been answered (or made pointless). `search` is the page's query
 * string, passed in so tests need no browser.
 */
export function createDateMove(search) {
  let closed = false;
  return {
    offerFor: (savedDate, today) => (closed ? null : dateMoveOffer(search, savedDate, today)),
    close() { closed = true; },
  };
}

/** Draws the card at the top of `root` and wires its two buttons, or does nothing when there is no offer. */
export function showDateMove(root, { offer, store, today, rerender, notify }) {
  // The strict reading dateMoveOffer uses, so the wording and the decision cannot disagree about a damaged date.
  const saved = exactDayOf(prepOf(store.state).targetDate);
  const found = offer.offerFor(saved, today);
  if (!found) return;
  const hasSaved = saved !== null;
  root.insertAdjacentHTML("afterbegin", `
    <section class="card" data-testid="${OFFER_TESTID}" aria-label="Interview date from the link">
      <p>${esc(questionText(found.day, hasSaved))}</p>
      <div class="row gap-sm">
        <button type="button" class="btn btn-primary" data-testid="${ACCEPT_TESTID}">${ACCEPT_LABEL}</button>
        <button type="button" class="btn btn-ghost" data-testid="${KEEP_TESTID}">${esc(keepLabel(saved))}</button>
      </div>
    </section>`);
  root.querySelector(`[data-testid="${ACCEPT_TESTID}"]`)?.addEventListener("click", () => {
    // Closed first: the mutate re-renders through the store, and the card must not come back.
    offer.close();
    store.mutate((s) => setInterviewDate(s, found.day, today), MOVE_LEDGER);
    notify(movedMessage(found.day));
  });
  root.querySelector(`[data-testid="${KEEP_TESTID}"]`)?.addEventListener("click", () => {
    offer.close();
    rerender();
  });
}
