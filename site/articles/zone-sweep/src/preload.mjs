// Preload for `node --test --import`: pins the clock from SWEEP_NOW before the suite loads.
// Side effects only, so its logic lives in pinned-clock.mjs where it can be tested.
import { PINNED_NOW_VARIABLE, installPinnedNow, parsePinnedNow } from "./pinned-clock.mjs";

const nowMs = parsePinnedNow(process.env[PINNED_NOW_VARIABLE]);
if (nowMs !== null) installPinnedNow(globalThis, nowMs, Date.now.bind(Date));
