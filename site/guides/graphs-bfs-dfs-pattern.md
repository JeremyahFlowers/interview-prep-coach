# Graph Traversal pattern for coding interviews

This guide is also on the web: [read it on the live site](https://jeremyahflowers.github.io/interview-prep-coach/graphs-bfs-dfs-pattern.html) · [open Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/), free in your browser.

Updated 2026-12-18

[Back to Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/)

[Practise Graph Traversal in Interview Prep Coach](https://jeremyahflowers.github.io/interview-prep-coach/?pattern=graphs-bfs-dfs)

Opens this pattern in the coach. New here? Answer three short questions first, and it opens straight after.

Explore a maze — either go as deep as you can before backing up, or check every neighbor before going further.

Explore a graph node by node, marking each visited exactly once — DFS dives depth-first via recursion or an explicit stack, BFS spreads outward level by level via a queue. The same idea as tree traversal, generalized to structures that can have cycles and multiple paths to a node.

## How to recognize it

- number of islands / connected components
- clone a graph
- shortest path in an unweighted graph
- does a path exist between A and B
- flood fill

## The invariant

A node is only ever processed once — the visited set is what turns a graph (which can have cycles) into something as safe to walk as a tree.

## Common pitfalls

- Forgetting the visited set entirely — infinite loop on any cycle.
- Marking a node visited when it's dequeued instead of when it's enqueued in BFS — lets it enter the queue multiple times before being processed.
- Using DFS to find a shortest path — DFS finds some path, not the shortest one; that needs BFS (unweighted) or Dijkstra (weighted).

## Worked example: Number of Islands — flood fill each connected blob

1. Scan for an unvisited '1'. Found one at (0,0) — start a DFS flood-fill. Islands so far: 1.
2. Flood fill spreads to every connected land cell: (0,1) and (1,0). All marked visited — this whole blob is one island.
3. Continue scanning — next unvisited '1' is at (2,2). New flood-fill, islands so far: 2. It spreads to (2,3).
4. No unvisited land left. Total islands: 2 — the number of separate flood-fills it took, not the number of land cells.

## Worked example: BFS explores in rings — which is why it finds shortest paths

1. Start at A. Distance 0. The queue holds everything at the current distance and nothing further.
2. Take everything one edge away before anything two edges away: B and C, both distance 1.
3. D is reachable from both, but it's first reached at distance 2 — and that first arrival is the shortest, so it's never revisited.
4. E at distance 3. Because the rings are finished in order, the first time you see a node is always by a shortest route — no weights, no priority queue, no relaxation.

[Next guide: Binary search pattern for coding interviews](https://jeremyahflowers.github.io/interview-prep-coach/binary-search-pattern.html)
