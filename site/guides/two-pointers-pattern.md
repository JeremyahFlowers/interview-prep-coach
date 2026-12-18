# Two Pointers pattern for coding interviews

This guide is also on the web: [read it on the live site](https://jeremyahflowers.github.io/interview-prep-coach/two-pointers-pattern.html) · [open Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), free in your browser.

Updated 2026-12-17

[Back to Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/)

[Practise Two Pointers in Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/?pattern=two-pointers)

Opens this pattern in the coach. New here? Answer three short questions first, and it opens straight after.

Two fingers on the page, moving toward each other until they meet in the middle.

Two indices move through a linear structure — usually sorted — converging toward each other or advancing at different rates, replacing what would otherwise be a nested loop.

## How to recognize it

- sorted array
- pair or triplet sums to a target
- palindrome check
- merge two sorted structures

## The invariant

Everything the pointers have already passed satisfies a property you can rely on without re-checking it.

## Common pitfalls

- Forgetting to skip duplicates when the problem wants unique results (classic 3Sum bug).
- Advancing both pointers when the comparison says only one should move.
- Off-by-one on the stopping condition — l \< r vs l \<= r changes whether the middle element is revisited.

## Worked example: Container With Most Water — converging from both ends

Input: 1, 8, 6, 2, 5, 4, 8, 3, 7

1. L=0 (h=1), R=8 (h=7). area = min(1,7) × 8 = 8. The shorter side is always the limiter — move it inward.
2. L=1 (h=8), R=8 (h=7). area = min(8,7) × 7 = 49 — new best. Right is now the shorter side.
3. L=1 (h=8), R=7 (h=3). area = 3 × 6 = 18. Worse than 49 — keep moving the shorter side.
4. L=1 (h=8), R=6 (h=8). area = 8 × 5 = 40. Closer, but still short of 49.
5. Pointers keep converging — nothing beats 49 again before they meet. Answer: 49.

## Worked example: 3Sum — fix one index, two-pointer the rest

Input: -4, -1, -1, 0, 1, 2

1. Fix i=1 (value −1). Need L+R = 1 to balance it. L=2 (−1), R=5 (2): sum=1 — match! Triplet (−1,−1,2).
2. Move both pointers inward. L=3 (0), R=4 (1): sum=1 — another match! Triplet (−1,0,1).
3. L and R have crossed — done with i=1. Move on to the next fixed index.

[Next guide: Sliding Window pattern for coding interviews](https://jeremyahflowers.github.io/interview-prep-coach/sliding-window-pattern.html)
