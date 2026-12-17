# Binary search pattern for coding interviews

This guide is also on the web: [read it on the live site](https://jeremyahflowers.github.io/interview-prep-coach/binary-search-pattern.html) · [open Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), free in your browser.

Updated 2026-12-16

[Back to Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/)

Guess the middle, and let 'too high' or 'too low' throw away half the remaining guesses every time.

Halve the search space using a monotonic predicate — 'is this value good enough' — even when the input doesn't look sorted at first glance.

[Practise binary search in Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/?pattern=binary-search)

Opens this pattern in the coach. New here? Answer three short questions first, and it opens straight after.

## Checklist

### When to reach for it

- sorted
- minimize the maximum / maximize the minimum
- a boundary between a false region and a true region
- answer needs to be O(log n)

### The invariant

lo and hi always bracket a range that contains the answer, and the predicate flips exactly once inside it.

### Common mistakes

- Infinite loops when mid doesn't actually shrink the range on every iteration.
- Mixing up lo \<= hi (searching for an exact index) with lo \< hi (searching for a boundary).
- mid = (lo + hi) / 2 overflowing — use lo + (hi - lo) / 2 in fixed-width integer languages.

## Worked examples

### Classic search — halving the space each step

Input: 1, 3, 5, 7, 9, 11, 13

| Step | lo | mid | hi | What happens |
| --- | --- | --- | --- | --- |
| 1 | 0 | 3 | 6 | lo=0, hi=6, mid=3 → value 7. Target 9 is bigger, so it can't be on the left — discard that half. |
| 2 | 4 | 5 | 6 | lo=4, hi=6, mid=5 → value 11. Target 9 is smaller — discard the right half. |
| 3 | 4 | 4 | 4 | lo=hi=mid=4 → value 9. Found — 7 elements searched in 2 comparisons. |

### Binary search on the answer — find the first value that works

Input: ✗, ✗, ✗, ✗, ✓, ✓, ✓, ✓

| Step | lo | mid | hi | What happens |
| --- | --- | --- | --- | --- |
| 1 | 0 | — | 7 | Each box is a candidate answer, marked with whether it's good enough. The marks are never all computed — you test one at a time. |
| 2 | 0 | 3 | 7 | Test the middle: index 3 fails. Everything left of it fails too, since the test only flips once. Discard that half. |
| 3 | 4 | 5 | 7 | Test 5: it works. So the first working answer is 5 or earlier — keep 5 as a candidate and search left. |
| 4 | 4 | 4 | 5 | Test 4: works. Search left again. |
| 5 | 4 | — | 4 | Range is one wide. Answer: 4 — the first value that works. Four tests instead of eight, and the array was never sorted by value at all. |

[Next guide: 4-week coding interview study plan](https://jeremyahflowers.github.io/interview-prep-coach/study-plan-4-weeks.html)
