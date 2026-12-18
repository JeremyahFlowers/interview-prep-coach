# Sliding Window pattern for coding interviews

This guide is also on the web: [read it on the live site](https://jeremyahflowers.github.io/interview-prep-coach/sliding-window-pattern.html) · [open Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), free in your browser.

Updated 2026-12-18

[Back to Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/)

[Practise Sliding Window in Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/?pattern=sliding-window)

Opens this pattern in the coach. New here? Answer three short questions first, and it opens straight after.

A picture frame you slide across a row of numbers, only ever looking at what's inside it.

Maintain a window \[left, right\] over an array or string. Expand right to explore, contract left to restore a violated constraint, and track a running aggregate incrementally instead of recomputing it per window.

## How to recognize it

- substring / subarray
- contiguous
- at most K / exactly K distinct
- longest or shortest satisfying a condition

## The invariant

The window always satisfies — or is actively being brought back to satisfy — the constraint, and the aggregate exactly reflects the window's current contents.

## Common pitfalls

- Using `if` to shrink when the window is variable-size and needs a `while`.
- Updating the aggregate on expand but forgetting to undo it on contract.
- Off-by-one on window length: it's right - left + 1, not right - left.

## Worked example: Longest Substring Without Repeating Characters

Input: a, b, c, a, b, c, b, b

1. Expand R while every character is new. Window "abc", length 3 — current best.
2. R=3 is 'a' — already in the window. Shrink from the left, past the earlier 'a'.
3. L jumps to 1. Window "bca", length 3 — tied for best, not beaten yet.
4. Every later repeat forces another jump the same way. Final answer: length 3 ("abc").

## Worked example: Minimum Window Substring — grow to valid, then shrink

Input: a, a, b, c

1. Expand R until every required character (a, b, c) is in the window. Window "aabc" — formed.
2. Still formed after dropping the extra leading 'a' — shrink again, and record this as the new best: length 3.
3. Dropping the required 'a' breaks it — stop shrinking. R is already at the end. Minimum window: "abc", length 3.

[Next guide: Graph Traversal pattern for coding interviews](https://jeremyahflowers.github.io/interview-prep-coach/graphs-bfs-dfs-pattern.html)
