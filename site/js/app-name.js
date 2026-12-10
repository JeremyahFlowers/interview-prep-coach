// The app's public name, in one place.
//
// Where this fits: a constant with no imports, read by every view that writes a sentence naming the app, so a rename is
// one edit. The static pages (index.html, interview.html) and manifest.json cannot import it, so they spell the name
// out and test/one-app-name.test.js keeps them in step with this value.
//
// Constraint: storage keys (`ledger.*`) and the service worker cache name are deliberately NOT derived from this;
// renaming them would orphan a returning visitor's saved work.

/** The name shown in the page header, the tab, Settings and every sentence that names the app. */
export const APP_NAME = "Interview Prep Coach";
