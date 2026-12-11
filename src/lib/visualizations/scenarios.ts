import type { VisualizationDefinition } from "./types.ts";

type Scenario = readonly [label: string, input: string, lookFor: string];

const scenarios: Readonly<Record<string, readonly Scenario[]>> = {
  bfs: [
    [
      "Cycle",
      "A-B, B-C, C-A, C-D",
      "Watch the visited set stop the walk from looping back through the cycle.",
    ],
    [
      "Disconnected",
      "A-B, B-C, D-E",
      "Nodes in the other component are never reached from the start node.",
    ],
  ],
  dfs: [
    [
      "Cycle",
      "A-B, B-C, C-A, C-D",
      "Watch the visited set stop the walk from looping back through the cycle.",
    ],
    [
      "Disconnected",
      "A-B, B-C, D-E",
      "Nodes in the other component are never reached from the start node.",
    ],
  ],
  "tree-inorder": [
    [
      "Sparse tree",
      "A, B, C, -, D, -, E",
      "Watch how empty slots are skipped while the visit order stays the same.",
    ],
  ],
  "tree-preorder": [
    [
      "Sparse tree",
      "A, B, C, -, D, -, E",
      "Watch how empty slots are skipped while the visit order stays the same.",
    ],
  ],
  "tree-postorder": [
    [
      "Sparse tree",
      "A, B, C, -, D, -, E",
      "Watch how empty slots are skipped while the visit order stays the same.",
    ],
  ],
  "binary-search": [
    [
      "Found target",
      "4 | -3, 0, 4, 8, 12",
      "Follow the range shrink until the midpoint matches the target.",
    ],
    [
      "Absent target",
      "5 | -3, 0, 4, 8, 12",
      "Watch the range become empty, which ends in no match.",
    ],
    [
      "Duplicate values",
      "4 | 1, 4, 4, 4, 4, 4, 9",
      "Several 4s exist, but the search stops at the first midpoint match (index 3), not the first 4.",
    ],
  ],
  "next-greater": [
    ["Descending", "8, 6, 4, 2", "Look at how the stack grows when no later value is greater."],
    [
      "Repeated values",
      "4, 4, 2, 6, 6, 9",
      "Equal values do not pop each other: only a strictly greater value does.",
    ],
  ],
  "two-pointer-sum": [
    [
      "Matching pair",
      "8 | -2, 1, 3, 5, 9",
      "Watch the pointers close in until the two values reach the target sum.",
    ],
    [
      "No pair",
      "12 | -2, 1, 3, 5, 9",
      "Watch the pointers meet without ever hitting the target sum.",
    ],
  ],
  "house-robber": [
    ["One house", "8", "With a single house there is nothing to skip: take it."],
    [
      "Skip larger neighbor",
      "4, 9, 4, 1, 8",
      "Look for the step where skipping a neighbor beats taking it.",
    ],
  ],
  "growth-rates": [
    ["Small input", "2", "Compare how little work each growth rate does at a tiny n."],
    ["Larger input", "12", "Compare how quickly the faster-growing rates pull away as n grows."],
  ],
  "euclidean-gcd": [
    ["Coprime", "35, 12", "Look for the remainder reaching 1, which makes the GCD 1."],
    ["One zero", "72, 0", "Look at how the loop ends immediately when b is already 0."],
  ],
  "maximum-subarray": [
    ["All negative", "-8, -3, -6, -2, -5", "The best subarray is the single largest value, -2."],
    [
      "Mixed signs",
      "4, -1, 2, -7, 5, 1",
      "Look for the step where a negative running sum is dropped to start fresh.",
    ],
  ],
  "run-length-encoding": [
    [
      "Repeat runs",
      "aaaabbbcccc",
      "Each run of equal letters collapses into one letter plus a count.",
    ],
    ["No repeats", "abcdef", "Every run has length 1, so encoding does not shorten the text."],
  ],
  "hash-chains": [
    ["Collisions", "1, 6, 11, 16", "Look for keys landing in the same bucket and forming a chain."],
    [
      "Distinct buckets",
      "0, 1, 2, 3, 4",
      "Each key gets its own bucket, so every chain stays length 1.",
    ],
  ],
  "fixed-window-sum": [
    [
      "Mixed signs",
      "2 | -4, 3, -1, 7, -2",
      "Look for where a negative running sum is dropped to start fresh.",
    ],
    ["Whole array", "4 | 2, 1, 5, 1", "The window covers the whole array, so only one sum exists."],
  ],
  "prefix-range-sum": [
    [
      "Single element",
      "3, -1, 4, 2, 5 | 2, 2",
      "A range with equal ends returns just that one element.",
    ],
    [
      "Full range",
      "3, -1, 4, 2, 5 | 0, 4",
      "The query spans the whole array and equals the last prefix sum.",
    ],
  ],
  "reverse-linked-list": [
    ["Single node", "7", "A one-node list is already reversed: the pointer flip changes nothing."],
    [
      "Six nodes",
      "8, 2, 5, 9, 1, 3",
      "Follow how each pointer flips while the rest of the list stays reachable.",
    ],
  ],
  "factorial-stack": [
    ["Base case", "0", "The recursion stops at once, with no deeper stack frames."],
    ["Deep stack", "8", "Watch the stack grow to its maximum depth before results unwind."],
  ],
  "min-heap-insert": [
    [
      "Descending input",
      "9, 8, 7, 6, 5",
      "Look for each new value bubbling all the way up to the root.",
    ],
    [
      "Ascending input",
      "1, 2, 3, 4, 5",
      "Look for values staying put because the parent is already smaller.",
    ],
  ],
  "interval-scheduling": [
    ["All overlap", "0:6, 1:5, 2:4", "Only one interval fits, so the others are rejected."],
    ["Back to back", "0:2, 2:4, 4:6", "Intervals that only touch at an endpoint do not overlap."],
  ],
  "trie-lookup": [
    [
      "Shared prefix",
      "cat, car, cart, dog | car",
      "Words share the path for their common letters before branching.",
    ],
    [
      "Missing word",
      "cat, car, cart, dog | cab",
      "Look for the walk stopping where the next letter has no branch.",
    ],
  ],
  "count-set-bits": [
    ["Zero", "0", "With no bits set, the loop never runs and the count is 0."],
    ["All bits set", "63", "Every bit is a 1, so the count reaches its maximum."],
  ],
  "spiral-matrix": [
    ["Single row", "1, 2, 3, 4", "With one row, the spiral is just a left-to-right walk."],
    [
      "Square",
      "1, 2, 3; 4, 5, 6; 7, 8, 9",
      "Watch the boundaries shrink after each side of the spiral.",
    ],
  ],
  "kmp-prefix-table": [
    [
      "Repeated letters",
      "aaaaa",
      "Every prefix is also a suffix, so the table counts up steadily.",
    ],
    [
      "Prefix fallback",
      "aabaaab",
      "Look for the fallback jump when a mismatch occurs after a partial match.",
    ],
  ],
  "fenwick-prefix-query": [
    ["First element", "3, 1, 4, 2, 5, 9 | 1", "A prefix of length 1 reads a single tree node."],
    [
      "Full prefix",
      "3, 1, 4, 2, 5, 9 | 6",
      "A full-length prefix jumps across several disjoint ranges.",
    ],
  ],
  "unweighted-shortest-path": [
    [
      "Cycle",
      "A-B, B-C, C-A, C-D",
      "Watch the visited set stop the walk from looping back through the cycle.",
    ],
    [
      "Disconnected",
      "A-B, B-C, D-E",
      "Nodes in the other component are never reached from the start node.",
    ],
  ],
};

const sortingScenarios: readonly Scenario[] = [
  [
    "Already sorted",
    "-3, 0, 2, 4, 7",
    "Look at how little work is needed when the order is already correct.",
  ],
  ["Descending", "7, 4, 2, 0, -3", "Look at how much extra work a fully reversed order causes."],
  [
    "Repeated values",
    "4, 2, 4, -1, 2",
    "Look at how equal values are handled when they meet in a comparison.",
  ],
];

export function getVisualizationScenarios(definition: VisualizationDefinition) {
  return definition.kind === "sorting" ? sortingScenarios : (scenarios[definition.id] ?? []);
}
