(function (root) {
  "use strict";

  const DEFAULT_MODEL = "gemini-3.5-flash-lite";
  const SUPPORT_URL = "https://ko-fi.com/avishekk_";

  const MODELS = [
    {
      id: "gemini-3.5-flash-lite",
      label: "Gemini 3.5 Flash-Lite",
      shortLabel: "3.5 Flash-Lite",
      badge: "Fast · Default",
      description: "Lowest latency, highest free-tier quota, and automatic 429/503/timeout fallback target."
    },
    {
      id: "gemini-3.8-flash",
      label: "Gemini 3.8 Flash",
      shortLabel: "3.8 Flash",
      badge: "Balanced",
      description: "Richer ELI5 breakdowns, visual dry-runs, edge cases, and Socratic coaching."
    },
    {
      id: "gemini-helium",
      label: "Gemini Helium",
      shortLabel: "Helium",
      badge: "Advanced",
      description: "Latest frontier speed + reasoning (low/minimal thinking) with automatic Flash-Lite fallback."
    }
  ];

  const LANGUAGES = [
    // Popular & Indian Regional Blends
    { value: "Hinglish", label: "Hinglish (Hindi + English)", nativeName: "Hindi", englishOnly: false },
    { value: "Simple English", label: "Simple English (Plain & Clear)", nativeName: "English", englishOnly: true },
    { value: "Haryanvish", label: "Haryanvish (Haryanvi + English)", nativeName: "Haryanvi", englishOnly: false },
    { value: "Gujlish", label: "Gujlish (Gujarati + English)", nativeName: "Gujarati", englishOnly: false },
    { value: "Rajasthanglish", label: "Rajasthanglish (Rajasthani / Marwari + English)", nativeName: "Rajasthani (Marwari)", englishOnly: false },
    { value: "Marathinglish", label: "Marathinglish (Marathi + English)", nativeName: "Marathi", englishOnly: false },
    { value: "Benglish", label: "Benglish (Bengali + English)", nativeName: "Bengali", englishOnly: false },
    { value: "Tanglish", label: "Tanglish (Tamil + English)", nativeName: "Tamil", englishOnly: false },
    { value: "Tenglish", label: "Tenglish (Telugu + English)", nativeName: "Telugu", englishOnly: false },
    { value: "Manglish", label: "Manglish (Malayalam + English)", nativeName: "Malayalam", englishOnly: false },
    { value: "Kanglish", label: "Kanglish (Kannada + English)", nativeName: "Kannada", englishOnly: false },
    { value: "Odishlish", label: "Odishlish (Odia + English)", nativeName: "Odia", englishOnly: false },
    { value: "Assamglish", label: "Assamglish (Assamese + English)", nativeName: "Assamese", englishOnly: false },
    { value: "Urdulish", label: "Urdulish (Urdu + English)", nativeName: "Urdu", englishOnly: false },
    // International Blends
    { value: "Spanglish", label: "Spanglish (Spanish + English)", nativeName: "Spanish", englishOnly: false },
    { value: "Portinglish", label: "Portinglish (Portuguese + English)", nativeName: "Portuguese", englishOnly: false },
    { value: "Franglais", label: "Franglais (French + English)", nativeName: "French", englishOnly: false },
    { value: "Gernglish", label: "Gernglish (German + English)", nativeName: "German", englishOnly: false },
    { value: "Itanglish", label: "Itanglish (Italian + English)", nativeName: "Italian", englishOnly: false },
    { value: "Dutchlish", label: "Dutchlish (Dutch + English)", nativeName: "Dutch", englishOnly: false },
    { value: "Polglish", label: "Polglish (Polish + English)", nativeName: "Polish", englishOnly: false },
    { value: "Swedlish", label: "Swedlish (Swedish + English)", nativeName: "Swedish", englishOnly: false },
    { value: "Runglish", label: "Runglish (Russian + English)", nativeName: "Russian", englishOnly: false },
    { value: "Turkglish", label: "Turkglish (Turkish + English)", nativeName: "Turkish", englishOnly: false },
    { value: "Arabish", label: "Arabish (Arabic + English)", nativeName: "Arabic", englishOnly: false },
    { value: "Persglish", label: "Persglish (Persian / Farsi + English)", nativeName: "Persian (Farsi)", englishOnly: false },
    { value: "Swahilish", label: "Swahilish (Swahili + English)", nativeName: "Swahili", englishOnly: false },
    { value: "Konglish", label: "Konglish (Korean + English)", nativeName: "Korean", englishOnly: false },
    { value: "Japlish", label: "Japlish (Japanese + English)", nativeName: "Japanese", englishOnly: false },
    { value: "Chinglish", label: "Chinglish (Chinese + English)", nativeName: "Chinese", englishOnly: false },
    { value: "Taglish", label: "Taglish (Tagalog + English)", nativeName: "Tagalog", englishOnly: false },
    { value: "Vienglish", label: "Vienglish (Vietnamese + English)", nativeName: "Vietnamese", englishOnly: false },
    { value: "Indoglish", label: "Indoglish (Indonesian + English)", nativeName: "Indonesian", englishOnly: false },
    { value: "Malayglish", label: "Malayglish (Malay + English)", nativeName: "Malay", englishOnly: false },
    { value: "Thainglish", label: "Thainglish (Thai + English)", nativeName: "Thai", englishOnly: false }
  ];

  const MODES = {
    translate: { id: "translate", label: "Translate", shortLabel: "Translate" },
    eli5: { id: "eli5", label: "ELI5 Breakdown", shortLabel: "ELI5" },
    dryrun: { id: "dryrun", label: "Visual Dry-Run", shortLabel: "Dry-Run" },
    hints: { id: "hints", label: "No-Spoiler Hints", shortLabel: "Hints" },
    edgecases: { id: "edgecases", label: "Edge Cases", shortLabel: "Edge Cases" }
  };

  const REVIEW_INTERVALS = [
    { id: "again", label: "Again", days: 1, tag: "1d" },
    { id: "shaky", label: "Shaky", days: 3, tag: "3d" },
    { id: "good", label: "Good", days: 7, tag: "7d" },
    { id: "easy", label: "Easy", days: 21, tag: "21d" }
  ];

  const PATTERN_TAGS = [
    "Two Pointers",
    "Sliding Window",
    "Binary Search",
    "Hash Map",
    "DP",
    "Greedy",
    "Stack / Queue",
    "Heap",
    "Tree / DFS",
    "Graph / BFS",
    "Backtracking",
    "Math / Bits"
  ];

  const MISTAKE_TAGS = [
    "Off-by-one",
    "Edge Case",
    "Overflow",
    "Wrong Base Case",
    "TLE / Brute",
    "Null / Empty",
    "State Mutation",
    "Wrong DS"
  ];

  const MISTAKE_CHECKLIST_PROMPTS = {
    "Off-by-one": "Check loop bounds (< vs <=), hi = n vs n - 1, and mid = lo + (hi - lo) / 2.",
    "Edge Case": "Dry-run minimum input (n = 0 or n = 1), all-equal values, negatives, and sorted/reversed arrays.",
    "Overflow": "Check 32-bit int sums/products — widen to long long (C++) / long (Java) and apply MOD safely.",
    "Wrong Base Case": "Verify recursion/DP base cases (dp[0], empty node, target == 0) before transitions.",
    "TLE / Brute": "Confirm worst-case Time Complexity fits the Constraint Decoder target (no hidden O(N^2) ops).",
    "Null / Empty": "Guard null pointers, empty strings/arrays, and single-node linked lists/trees.",
    "State Mutation": "Check whether backtracking pops/restores state and visited sets mark before pushing to queue.",
    "Wrong DS": "Verify your chosen data structure supports the required O(1)/O(log N) lookups or updates."
  };

  const TONE_PRESETS = [
    { id: "concise", label: "Concise (Default)", desc: "Direct, crisp explanations with minimal fluff." },
    { id: "detailed", label: "Detailed Mentor", desc: "Thorough intuition, step-by-step clarity & helpful analogies." },
    { id: "interview", label: "Interview-Style", desc: "Structured FAANG interview framing: invariants, edge cases & Big-O." },
    { id: "casual", label: "Fun / Casual", desc: "Lighthearted developer-friend style with memorable mental hooks." }
  ];

  const CHEAT_SHEETS = [
    // ---- BIG-O ----
    {
      id: "bigo",
      category: "Big-O",
      title: "Constraints → Target Big-O",
      tags: ["Complexity", "Math"],
      code:
        "N <= 10      -> O(N!)      Permutations / Backtracking\n" +
        "N <= 22      -> O(2^N)     Bitmask DP / Subsets\n" +
        "N <= 120     -> O(N^3)     Floyd-Warshall / Interval DP\n" +
        "N <= 5,000   -> O(N^2)     2D DP / Nested Loops\n" +
        "N <= 2*10^5  -> O(N log N) Sort / Heap / Binary Search\n" +
        "N <= 10^7    -> O(N)       Two Pointers / Sliding Window\n" +
        "N >= 10^9    -> O(log N)   Binary Search on Answer / Math"
    },
    {
      id: "master_theorem",
      category: "Big-O",
      title: "Recurrences & Master Theorem",
      tags: ["Complexity", "Recursion", "Divide & Conquer"],
      code:
        "T(n) = a*T(n/b) + O(n^d),  c = log_b(a)\n" +
        "  if d < c  -> O(n^c)\n" +
        "  if d == c -> O(n^d * log n)\n" +
        "  if d > c  -> O(n^d)\n\n" +
        "Quick Reference:\n" +
        "  T(n) = T(n/2) + O(1)    -> O(log n)    Binary Search\n" +
        "  T(n) = 2T(n/2) + O(1)   -> O(n)        Tree DFS\n" +
        "  T(n) = 2T(n/2) + O(n)   -> O(n log n)  Merge Sort\n" +
        "  T(n) = 2T(n-1) + O(1)   -> O(2^n)      Unmemoized Fib"
    },
    // ---- FORMULAS ----
    {
      id: "series_powers",
      category: "Formulas",
      title: "Series, Summations & Powers of 2",
      tags: ["Math", "Formulas", "Sum"],
      code:
        "1 + 2 + ... + n         = n * (n + 1) / 2\n" +
        "1^2 + 2^2 + ... + n^2   = n(n + 1)(2n + 1) / 6\n" +
        "a + ar + ... + ar^(n-1) = a * (r^n - 1) / (r - 1)\n" +
        "Subarrays of len n      = n * (n + 1) / 2\n" +
        "Pairs (i < j) in len n  = n * (n - 1) / 2\n\n" +
        "Handy Benchmarks:\n" +
        "  2^10 = 1,024 (~10^3)       2^20 ~ 10^6\n" +
        "  2^31 - 1 = 2,147,483,647   (32-bit signed INT_MAX)\n" +
        "  log2(10^5) ~ 17            log2(10^9) ~ 30"
    },
    {
      id: "modular_combinatorics",
      category: "Formulas",
      title: "Modular Arithmetic & Combinatorics",
      tags: ["Math", "MOD", "nCr", "Catalan"],
      code:
        "MOD = 1_000_000_007 (prime)\n" +
        "(a + b) % M = ((a % M) + (b % M)) % M\n" +
        "(a - b) % M = ((a - b) % M + M) % M   // negative-safe!\n" +
        "(a * b) % M = ((a % M) * (b % M)) % M\n" +
        "a^(-1) % M  = modPow(a, M - 2, M)     // Fermat (M prime)\n\n" +
        "Combinatorics:\n" +
        "  nCr = n! / (r! * (n - r)!),   nCr = (n-1)C(r-1) + (n-1)Cr\n" +
        "  Catalan C_n = (2n C n) / (n + 1)  // Valid parens / BSTs\n" +
        "  |A U B| = |A| + |B| - |A ∩ B|     // Inclusion-Exclusion"
    },
    {
      id: "gcd_primes",
      category: "Formulas",
      title: "GCD, LCM, Fast Power & Sieve",
      tags: ["Math", "Primes", "Number Theory"],
      code:
        "const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));\n" +
        "const lcm = (a, b) => (a / gcd(a, b)) * b;\n\n" +
        "// Fast Modular Power O(log e)\n" +
        "function modPow(base, exp, mod) {\n" +
        "  let res = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp);\n" +
        "  while (e > 0n) {\n" +
        "    if (e & 1n) res = (res * b) % BigInt(mod);\n" +
        "    b = (b * b) % BigInt(mod); e >>= 1n;\n" +
        "  }\n" +
        "  return Number(res);\n" +
        "}\n" +
        "// Sieve of Eratosthenes: O(N log log N) for primes <= N"
    },
    {
      id: "grid_geometry",
      category: "Formulas",
      title: "2D Grid, Prefix Sum & Matrix Formulas",
      tags: ["Matrix", "Grid", "Geometry", "Prefix Sum"],
      code:
        "2D Prefix Sum (1-indexed P[r][c]):\n" +
        "  P[r][c] = grid[r-1][c-1] + P[r-1][c] + P[r][c-1] - P[r-1][c-1]\n" +
        "  RectSum(r1,c1..r2,c2) = P[r2][c2]-P[r1-1][c2]-P[r2][c1-1]+P[r1-1][c1-1]\n\n" +
        "Distances & Diagonals:\n" +
        "  Manhattan: |x1-x2| + |y1-y2|   Chebyshev: max(|dx|,|dy|)\n" +
        "  Main diag key: (r - c)         Anti-diag key: (r + c)\n" +
        "  Rotate 90° CW: (r, c) -> (c, n - 1 - r)  // transpose + rev rows\n" +
        "  Flatten 2D->1D: idx = r * cols + c"
    },
    // ---- TEMPLATES ----
    {
      id: "sliding_window",
      category: "Templates",
      title: "Variable Sliding Window",
      tags: ["Sliding Window", "Two Pointers"],
      code:
        "let left = 0, best = 0;\n" +
        "for (let right = 0; right < n; right++) {\n" +
        "  // 1. Add nums[right] to window state\n" +
        "  while (windowIsInvalid()) {\n" +
        "    // 2. Remove nums[left] from window state\n" +
        "    left++;\n" +
        "  }\n" +
        "  best = Math.max(best, right - left + 1);\n" +
        "}"
    },
    {
      id: "two_pointers",
      category: "Templates",
      title: "Two Pointers (Converging & Fast/Slow)",
      tags: ["Two Pointers", "Linked List"],
      code:
        "// 1. Converging on sorted array\n" +
        "let l = 0, r = nums.length - 1;\n" +
        "while (l < r) {\n" +
        "  const s = nums[l] + nums[r];\n" +
        "  if (s === target) return [l, r];\n" +
        "  s < target ? l++ : r--;\n" +
        "}\n" +
        "// 2. Floyd Cycle Detection (Linked List)\n" +
        "let slow = head, fast = head;\n" +
        "while (fast && fast.next) {\n" +
        "  slow = slow.next; fast = fast.next.next;\n" +
        "  if (slow === fast) return true;\n" +
        "}"
    },
    {
      id: "binary_search",
      category: "Templates",
      title: "Binary Search (Lower Bound / On Answer)",
      tags: ["Binary Search"],
      code:
        "let lo = minAns, hi = maxAns;\n" +
        "while (lo < hi) {\n" +
        "  const mid = lo + Math.floor((hi - lo) / 2);\n" +
        "  if (feasible(mid)) hi = mid;\n" +
        "  else lo = mid + 1;\n" +
        "}\n" +
        "return lo; // first value where feasible(x) is true"
    },
    {
      id: "monotonic_stack",
      category: "Templates",
      title: "Monotonic Stack (Next Greater)",
      tags: ["Stack / Queue"],
      code:
        "const st = [], ans = Array(n).fill(-1);\n" +
        "for (let i = 0; i < n; i++) {\n" +
        "  while (st.length && nums[st[st.length - 1]] < nums[i]) {\n" +
        "    ans[st.pop()] = nums[i];\n" +
        "  }\n" +
        "  st.push(i);\n" +
        "}"
    },
    {
      id: "prefix_hashmap",
      category: "Templates",
      title: "Prefix Sum + HashMap (Subarray Sum = K)",
      tags: ["Hash Map", "Prefix Sum"],
      code:
        "const seen = new Map([[0, 1]]);\n" +
        "let sum = 0, count = 0;\n" +
        "for (const x of nums) {\n" +
        "  sum += x;\n" +
        "  count += seen.get(sum - k) || 0;\n" +
        "  seen.set(sum, (seen.get(sum) || 0) + 1);\n" +
        "}"
    },
    {
      id: "kadane",
      category: "Templates",
      title: "Kadane's Algorithm (Max Subarray Sum)",
      tags: ["DP", "Greedy", "Array"],
      code:
        "let cur = nums[0], best = nums[0];\n" +
        "for (let i = 1; i < nums.length; i++) {\n" +
        "  cur = Math.max(nums[i], cur + nums[i]);\n" +
        "  best = Math.max(best, cur);\n" +
        "}\n" +
        "return best;"
    },
    {
      id: "merge_intervals",
      category: "Templates",
      title: "Merge Overlapping Intervals",
      tags: ["Intervals", "Sorting", "Greedy"],
      code:
        "intervals.sort((a, b) => a[0] - b[0]);\n" +
        "const res = [intervals[0]];\n" +
        "for (let i = 1; i < intervals.length; i++) {\n" +
        "  const last = res[res.length - 1];\n" +
        "  if (intervals[i][0] <= last[1])\n" +
        "    last[1] = Math.max(last[1], intervals[i][1]);\n" +
        "  else res.push(intervals[i]);\n" +
        "}"
    },
    {
      id: "backtracking",
      category: "Templates",
      title: "Backtracking (Subsets / Combinations)",
      tags: ["Backtracking", "Recursion"],
      code:
        "const res = [], path = [];\n" +
        "function dfs(start) {\n" +
        "  res.push([...path]);\n" +
        "  for (let i = start; i < nums.length; i++) {\n" +
        "    if (i > start && nums[i] === nums[i - 1]) continue; // skip dup\n" +
        "    path.push(nums[i]);\n" +
        "    dfs(i + 1);\n" +
        "    path.pop();\n" +
        "  }\n" +
        "}"
    },
    // ---- TREES & DP ----
    {
      id: "tree_dfs",
      category: "Trees/DP",
      title: "Binary Tree DFS (Recursive & Iterative Inorder)",
      tags: ["Tree / DFS", "Stack"],
      code:
        "// Iterative Inorder (Left -> Node -> Right)\n" +
        "const st = [], out = [];\n" +
        "let cur = root;\n" +
        "while (cur || st.length) {\n" +
        "  while (cur) { st.push(cur); cur = cur.left; }\n" +
        "  cur = st.pop();\n" +
        "  out.push(cur.val);\n" +
        "  cur = cur.right;\n" +
        "}"
    },
    {
      id: "knapsack_dp",
      category: "Trees/DP",
      title: "0/1 Knapsack vs Unbounded Knapsack (1D DP)",
      tags: ["DP", "Knapsack"],
      code:
        "// 0/1 Knapsack (each item ONCE -> iterate capacity BACKWARD)\n" +
        "for (const [w, val] of items)\n" +
        "  for (let c = W; c >= w; c--)\n" +
        "    dp[c] = Math.max(dp[c], dp[c - w] + val);\n\n" +
        "// Unbounded (unlimited uses -> iterate capacity FORWARD)\n" +
        "for (const [w, val] of items)\n" +
        "  for (let c = w; c <= W; c++)\n" +
        "    dp[c] = Math.max(dp[c], dp[c - w] + val);"
    },
    {
      id: "lis_lcs",
      category: "Trees/DP",
      title: "LIS O(N log N) & LCS 2D Recurrence",
      tags: ["DP", "Binary Search"],
      code:
        "// Longest Increasing Subsequence (Patience Sorting)\n" +
        "const tails = [];\n" +
        "for (const x of nums) {\n" +
        "  let l = 0, r = tails.length;\n" +
        "  while (l < r) { const m = (l + r) >> 1; tails[m] < x ? (l = m + 1) : (r = m); }\n" +
        "  tails[l] = x;\n" +
        "} // answer = tails.length\n\n" +
        "// LCS: if a[i]==b[j] dp[i][j]=1+dp[i-1][j-1] else max(dp[i-1][j],dp[i][j-1])"
    },
    {
      id: "trie_template",
      category: "Trees/DP",
      title: "Trie (Prefix Tree) Insert & Search",
      tags: ["Trie", "Strings"],
      code:
        "class Trie {\n" +
        "  constructor() { this.root = {}; }\n" +
        "  insert(w) {\n" +
        "    let n = this.root;\n" +
        "    for (const c of w) n = n[c] || (n[c] = {});\n" +
        "    n.end = true;\n" +
        "  }\n" +
        "  search(w) {\n" +
        "    let n = this.root;\n" +
        "    for (const c of w) { if (!n[c]) return false; n = n[c]; }\n" +
        "    return Boolean(n.end);\n" +
        "  }\n" +
        "}"
    },
    // ---- GRAPHS ----
    {
      id: "bfs_grid",
      category: "Graphs",
      title: "Shortest Path BFS (Level-by-Level)",
      tags: ["Graph / BFS"],
      code:
        "const q = [[sr, sc]], vis = new Set([`${sr},${sc}`]);\n" +
        "let dist = 0;\n" +
        "while (q.length) {\n" +
        "  for (let sz = q.length; sz > 0; sz--) {\n" +
        "    const [r, c] = q.shift();\n" +
        "    if (isGoal(r, c)) return dist;\n" +
        "    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {\n" +
        "      const nr = r + dr, nc = c + dc, key = `${nr},${nc}`;\n" +
        "      if (inBounds(nr, nc) && !vis.has(key)) {\n" +
        "        vis.add(key); q.push([nr, nc]);\n" +
        "      }\n" +
        "    }\n" +
        "  }\n" +
        "  dist++;\n" +
        "}"
    },
    {
      id: "union_find",
      category: "Graphs",
      title: "Union-Find / DSU (Path Compression + Rank)",
      tags: ["Graph / BFS", "Union-Find"],
      code:
        "const p = Array.from({ length: n }, (_, i) => i);\n" +
        "const r = Array(n).fill(0);\n" +
        "const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));\n" +
        "const unite = (a, b) => {\n" +
        "  let ra = find(a), rb = find(b);\n" +
        "  if (ra === rb) return false;\n" +
        "  if (r[ra] < r[rb]) [ra, rb] = [rb, ra];\n" +
        "  p[rb] = ra; if (r[ra] === r[rb]) r[ra]++;\n" +
        "  return true;\n" +
        "};"
    },
    {
      id: "dijkstra",
      category: "Graphs",
      title: "Dijkstra's Shortest Path (Non-Negative Weights)",
      tags: ["Graph / BFS", "Heap", "Shortest Path"],
      code:
        "const dist = Array(n).fill(Infinity); dist[src] = 0;\n" +
        "// Push [0, src] into Min-Heap ordered by distance\n" +
        "while (!pq.isEmpty()) {\n" +
        "  const [d, u] = pq.pop();\n" +
        "  if (d > dist[u]) continue; // skip stale entry\n" +
        "  for (const [v, w] of adj[u]) {\n" +
        "    if (d + w < dist[v]) {\n" +
        "      dist[v] = d + w; pq.push([dist[v], v]);\n" +
        "    }\n" +
        "  }\n" +
        "}"
    },
    {
      id: "topo_sort",
      category: "Graphs",
      title: "Topological Sort (Kahn's BFS Indegree)",
      tags: ["Graph / BFS", "DAG", "Cycle"],
      code:
        "const q = [], order = [];\n" +
        "for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);\n" +
        "while (q.length) {\n" +
        "  const u = q.shift(); order.push(u);\n" +
        "  for (const v of adj[u]) {\n" +
        "    if (--indeg[v] === 0) q.push(v);\n" +
        "  }\n" +
        "}\n" +
        "// Cycle exists iff order.length < n"
    },
    // ---- BITS ----
    {
      id: "bit_tricks",
      category: "Bits",
      title: "Bit Manipulation & Submask Enumeration",
      tags: ["Math / Bits", "Bitmask"],
      code:
        "Check bit k:    (x >> k) & 1\n" +
        "Set bit k:      x | (1 << k)\n" +
        "Clear bit k:    x & ~(1 << k)\n" +
        "Toggle bit k:   x ^ (1 << k)\n" +
        "Clear lowest 1: x & (x - 1)   // Power of 2 if x>0 && ==0\n" +
        "Isolate low 1:  x & -x\n" +
        "XOR cancel:     a ^ a = 0,  a ^ 0 = a\n\n" +
        "// Iterate all non-empty submasks of mask (O(3^n) total):\n" +
        "for (let sub = mask; sub > 0; sub = (sub - 1) & mask) { ... }"
    }
  ];

  const DEFAULT_SETTINGS = {
    selectedLanguage: "Hinglish",
    defaultMode: "translate",
    displayMode: "replace",
    selectedModel: DEFAULT_MODEL,
    tonePreset: "concise",
    showTranslatePill: true,
    showBoardPill: true,
    showComplexityDecoder: true,
    enableHighlightExplain: true,
    blindMode: false,
    boardDefaultTool: "pen",
    boardDefaultFont: "mono",
    boardDefaultLaser: "trail",
    boardDefaultBg: "dots",
    boardDefaultAutoShape: false,
    boardSmartGuides: true,
    customTags: [],
    lastKnownTheme: "dark"
  };

  const CACHE_PREFIX = "lh_cache_v2_";
  const CACHE_INDEX_KEY = "lh_cache_index_v2";
  const LEGACY_CACHE_PREFIX = "trans_";
  const NOTES_STORAGE_KEY = "lh_notes_v1";
  const BOARDS_STORAGE_KEY = "lh_boards_v1";
  const STREAK_STORAGE_KEY = "lh_streak_v1";
  const CUSTOM_SHEETS_STORAGE_KEY = "lh_custom_sheets_v1";
  const MAX_CACHE_SIZE = 500;
  const MAX_NOTES_SIZE = 300;
  const MAX_BOARDS_SIZE = 100;
  const MAX_CUSTOM_SHEETS = 40;
  const STORAGE_WARN_BYTES = 5 * 1024 * 1024;
  const STORAGE_QUOTA_BYTES = 10 * 1024 * 1024;
  const CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;
  const DAY_MS = 24 * 60 * 60 * 1000;

  function stripImagesFromBoards(boardsMap, targetSlug = null) {
    if (!boardsMap || typeof boardsMap !== "object") {
      return { boards: Object.create(null), removedImages: 0, affectedBoards: 0 };
    }
    const next = JSON.parse(JSON.stringify(boardsMap));
    let removedImages = 0;
    let affectedBoards = 0;
    const slugs = targetSlug ? [targetSlug] : Object.keys(next);
    for (const slug of slugs) {
      const b = next[slug];
      if (!b || typeof b !== "object") continue;
      let boardChanged = false;
      if (Array.isArray(b.frames)) {
        for (const f of b.frames) {
          if (!Array.isArray(f.items)) continue;
          const before = f.items.length;
          f.items = f.items.filter((it) => !it || it.type !== "image");
          const diff = before - f.items.length;
          if (diff > 0) {
            removedImages += diff;
            boardChanged = true;
          }
        }
      } else if (Array.isArray(b.items)) {
        const before = b.items.length;
        b.items = b.items.filter((it) => !it || it.type !== "image");
        const diff = before - b.items.length;
        if (diff > 0) {
          removedImages += diff;
          boardChanged = true;
        }
      }
      if (boardChanged) {
        b.updatedAt = Date.now();
        affectedBoards++;
      }
    }
    return { boards: next, removedImages, affectedBoards };
  }

  function resolveModelId(modelId) {
    if (modelId === "gemini-4-hydrogen") return "gemini-helium";
    const valid = MODELS.some((m) => m.id === modelId);
    return valid ? modelId : DEFAULT_MODEL;
  }

  function resolveLanguage(langValue) {
    const match = LANGUAGES.find((l) => l.value === langValue);
    return match ? match.value : DEFAULT_SETTINGS.selectedLanguage;
  }

  function getLanguageMeta(langValue) {
    return LANGUAGES.find((l) => l.value === langValue) || LANGUAGES[0];
  }

  function getModelMeta(modelId) {
    return MODELS.find((m) => m.id === modelId) || MODELS[0];
  }

  // ---- Zero-API Local Constraint -> Complexity Decoder ----
  function parseUpperBoundValue(raw) {
    if (!raw) return null;
    const s = raw
      .replace(/,/g, "")
      .replace(/\s+/g, "")
      .replace(/×|·/g, "*")
      .replace(/−|–/g, "-");

    let m = s.match(/^(\d+(?:\.\d+)?)\*10\^(\d+)$/);
    if (m) return Number(m[1]) * Math.pow(10, Number(m[2]));

    m = s.match(/^10\^(\d+)$/);
    if (m) return Math.pow(10, Number(m[1]));

    m = s.match(/^2\^(\d+)(?:-1)?$/);
    if (m) return Math.pow(2, Number(m[1]));

    m = s.match(/^(\d+)$/);
    if (m) return Number(m[1]);

    return null;
  }

  function formatCompactBound(val) {
    if (!Number.isFinite(val) || val <= 0) return "";
    if (val >= 1e9) {
      const exp = Math.round(Math.log10(val));
      const coeff = val / Math.pow(10, exp);
      if (Math.abs(coeff - 1) < 0.05) return `10^${exp}`;
      if (Math.abs(val - Math.pow(2, 31)) < 5) return "2^31";
      return `${coeff.toFixed(1).replace(/\.0$/, "")}×10^${exp}`;
    }
    if (val >= 1e4) {
      const exp = Math.floor(Math.log10(val));
      const coeff = val / Math.pow(10, exp);
      if (Math.abs(coeff - Math.round(coeff)) < 0.05) {
        const c = Math.round(coeff);
        return c === 1 ? `10^${exp}` : `${c}×10^${exp}`;
      }
    }
    return val.toLocaleString("en-US");
  }

  function mapComplexityForSize(nVal, is2DGrid) {
    if (is2DGrid) {
      if (nVal <= 20) {
        return {
          pill: "~O(2^(m·n))",
          target: "O(m·n) to Backtracking",
          patterns: ["DFS / BFS", "Backtracking", "Bitmask DP"],
          note: "Small 2D grid — DFS/BFS, backtracking, or state-space search fits comfortably."
        };
      }
      if (nVal <= 1000) {
        return {
          pill: "~O(m·n)",
          target: "O(m·n) or O(m·n log(m·n))",
          patterns: ["2D DP", "Grid BFS / DFS", "Union-Find", "Dijkstra"],
          note: "Grid dimensions up to ~10^3 allow linear grid traversal or 2D DP across cells."
        };
      }
    }

    if (nVal <= 12) {
      return {
        pill: "~O(N!) / O(2^N)",
        target: "O(N!) or O(2^N)",
        patterns: ["Permutations", "Backtracking", "Brute-Force Search"],
        note: "Tiny input size (N ≤ 12) strongly hints at exhaustive backtracking or permutation search."
      };
    }
    if (nVal <= 24) {
      return {
        pill: "~O(2^N)",
        target: "O(2^N) or O(N · 2^N)",
        patterns: ["Bitmask DP", "Subsets / Backtracking", "Meet in the Middle"],
        note: "N ≤ 24 is the classic signature of exponential subset search or bitmask DP."
      };
    }
    if (nVal <= 120) {
      return {
        pill: "~O(N³)",
        target: "O(N³) or O(N⁴)",
        patterns: ["3D / Interval DP", "Floyd-Warshall", "Nested Loops"],
        note: "Small N allows cubic algorithms like interval DP or all-pairs shortest paths."
      };
    }
    if (nVal <= 600) {
      return {
        pill: "~O(N³) / O(N²)",
        target: "O(N³) tight or O(N²)",
        patterns: ["2D / 3D DP", "Matrix Loops", "Graph Adjacency"],
        note: "N ≤ 600 comfortably supports O(N²) and carefully optimized O(N³)."
      };
    }
    if (nVal <= 5000) {
      return {
        pill: "~O(N²)",
        target: "O(N²) or O(N² log N)",
        patterns: ["2D DP", "Pairwise Comparison", "Nested Iteration"],
        note: "Quadratic O(N²) (~2.5×10^7 ops) passes comfortably; O(N³) will TLE."
      };
    }
    if (nVal <= 500000) {
      return {
        pill: "~O(N log N)",
        target: "O(N) or O(N log N)",
        patterns: ["Sorting", "Binary Search", "Two Pointers", "Hash Map", "Heap / Monotonic Stack"],
        note: "O(N²) will TLE here — aim for linear O(N) or O(N log N)."
      };
    }
    if (nVal <= 10000000) {
      return {
        pill: "~O(N)",
        target: "O(N) Linear",
        patterns: ["Single Pass", "Sliding Window", "Prefix Sum", "Greedy"],
        note: "Large N requires a clean O(N) pass with minimal constant overhead."
      };
    }
    return {
      pill: "~O(log N) / O(√N)",
      target: "O(1), O(log N), or O(√N)",
      patterns: ["Binary Search on Answer", "Math / Number Theory", "Bit Manipulation", "Fast Power"],
      note: "Huge bound (N ≥ 10^8) means even O(N) will TLE — look for math, binary search, or O(√N)."
    };
  }

  function decodeConstraints(normalizedText) {
    if (!normalizedText) return null;
    const idx = normalizedText.search(/constraints\s*:/i);
    if (idx === -1) return null;

    const section = normalizedText.slice(idx).slice(0, 1400);
    const lines = section
      .split(/\n+/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && !/^constraints\s*:?$/i.test(l) && !/^follow[\s-]*up/i.test(l))
      .slice(0, 10);

    const sizeCandidates = [];
    const fallbackCandidates = [];
    let gridHint = false;

    const boundRe = /(?:<=|≤|<)\s*((?:\d+(?:\.\d+)?\s*\*\s*)?10\^\d+|2\^\d+(?:\s*-\s*1)?|\d[\d,]*)/g;
    const valueIndicators = /\[\s*[ijk0-9]+\s*\]|\.(?:val|value)\b|\b(?:val|value|values|price|prices|cost|weight|height|target|amount|sum|score|nums\[|arr\[|s\[|t\[|word\[|grid\[i\]\[j\]|matrix\[i\]\[j\])/i;
    const sizeIndicators = /\.(?:length|size)\b|\b(?:length|size|nodes|vertices|edges|rows|cols|columns|words|queries|operations|intervals|people|houses|stones|coins|items)\b/i;

    for (const rawLine of lines) {
      const line = rawLine
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/×|·/g, "*")
        .replace(/−|–/g, "-");

      if (/\b(?:m|rows)\s*,\s*(?:n|cols)\b|grid\.length|matrix\.length/i.test(line)) {
        gridHint = true;
      }

      if (!/[<=<]/.test(line)) continue;

      const matches = [];
      let m;
      boundRe.lastIndex = 0;
      while ((m = boundRe.exec(line)) !== null) {
        const val = parseUpperBoundValue(m[1]);
        if (val && val > 1) {
          matches.push({ raw: m[1].trim(), val });
        }
      }
      if (matches.length === 0) continue;

      const maxHit = matches.reduce((a, b) => (b.val > a.val ? b : a), matches[0]);
      const isValueLine = valueIndicators.test(line) && !sizeIndicators.test(line);
      const isSizeLine = sizeIndicators.test(line) || /\b[nmk]\b/.test(line);

      const entry = {
        line: rawLine.slice(0, 90),
        val: maxHit.val,
        boundStr: formatCompactBound(maxHit.val)
      };

      if (!isValueLine && isSizeLine) {
        sizeCandidates.push(entry);
      } else if (!isValueLine) {
        fallbackCandidates.push(entry);
      }
    }

    const pool = sizeCandidates.length > 0 ? sizeCandidates : fallbackCandidates;
    if (pool.length === 0) return null;

    const primary = pool.reduce((a, b) => (b.val > a.val ? b : a), pool[0]);
    const is2D = gridHint && primary.val <= 1000;
    const decoded = mapComplexityForSize(primary.val, is2D);

    return {
      pill: decoded.pill,
      target: decoded.target,
      patterns: decoded.patterns,
      note: decoded.note,
      boundStr: primary.boundStr,
      matchedLine: primary.line,
      is2D
    };
  }

  function sanitizeCustomTags(rawList) {
    if (!Array.isArray(rawList)) return [];
    const seen = new Set(PATTERN_TAGS.map((t) => t.toLowerCase()));
    const out = [];
    for (const raw of rawList) {
      const clean = String(raw || "").trim().replace(/\s+/g, " ").slice(0, 28);
      if (!clean || clean.length < 2) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
      if (out.length >= 24) break;
    }
    return out;
  }

  function getAllTags(customTags) {
    return [...PATTERN_TAGS, ...sanitizeCustomTags(customTags)];
  }

  function getLocalDateKey(ts = Date.now()) {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function computeStreakStats(streakMap) {
    const map = streakMap && typeof streakMap === "object" ? streakMap : {};
    const todayKey = getLocalDateKey();
    const todayCount = Number(map[todayKey]) || 0;

    let streak = 0;
    const now = new Date();
    const startOffset = todayCount > 0 ? 0 : 1;
    for (let i = startOffset; i < 365; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const k = getLocalDateKey(d.getTime());
      if ((Number(map[k]) || 0) > 0) streak++;
      else break;
    }

    const last7 = [];
    const dayLetters = ["S", "M", "T", "W", "T", "F", "S"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const k = getLocalDateKey(d.getTime());
      last7.push({ key: k, label: dayLetters[d.getDay()], count: Number(map[k]) || 0, isToday: i === 0 });
    }
    return { todayKey, todayCount, streak, last7 };
  }

  // ---- Zero-API Local Code Complexity Heuristic Estimator ----
  function estimateCodeComplexity(rawCode, targetComp) {
    const src = String(rawCode || "");
    if (src.trim().length < 8) return null;

    // Strip single-line, multi-line comments & string literals for accurate structural scan
    const stripped = src
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/\/\/[^\n]*/g, " ")
      .replace(/#[^\n]*/g, " ")
      .replace(/(["'`])(?:\\.|(?!\1)[^\\\n])*\1/g, '""');

    const lines = stripped.split("\n").map((l) => l.replace(/\r/g, "")).filter((l) => l.trim().length > 0);
    const signals = [];

    // Detect braces vs indentation-based language (Python)
    const isBraceLang = (stripped.match(/[{}]/g) || []).length >= 2;
    let maxLoopDepth = 0;
    let loopCount = 0;

    if (isBraceLang) {
      const loopBraceDepths = [];
      let braceDepth = 0;
      let pendingLoop = false;
      for (const line of lines) {
        const isLoop = /\b(?:for|while)\s*\(/.test(line);
        if (isLoop) {
          loopCount++;
          pendingLoop = true;
        }
        const opens = (line.match(/\{/g) || []).length;
        const closes = (line.match(/\}/g) || []).length;
        if (pendingLoop && opens > 0) {
          loopBraceDepths.push(braceDepth + 1);
          maxLoopDepth = Math.max(maxLoopDepth, loopBraceDepths.length);
          pendingLoop = false;
        } else if (pendingLoop && /;\s*$/.test(line.trim())) {
          // Single-line loop without braces
          maxLoopDepth = Math.max(maxLoopDepth, loopBraceDepths.length + 1);
          pendingLoop = false;
        }
        braceDepth = Math.max(0, braceDepth + opens - closes);
        while (loopBraceDepths.length > 0 && braceDepth < loopBraceDepths[loopBraceDepths.length - 1]) {
          loopBraceDepths.pop();
        }
      }
    } else {
      // Python / indentation-based depth tracker
      const indentStack = [];
      for (const line of lines) {
        const trimmed = line.trim();
        const indent = line.search(/\S/);
        while (indentStack.length > 0 && indent <= indentStack[indentStack.length - 1]) {
          indentStack.pop();
        }
        if (/^(?:for|while)\b/.test(trimmed)) {
          loopCount++;
          indentStack.push(indent);
          maxLoopDepth = Math.max(maxLoopDepth, indentStack.length);
        }
      }
    }

    const hasSort = /(?:\.sort\s*\(|\bsorted\s*\(|\bArrays\.sort|\bCollections\.sort|\bstd::sort|\bsort\s*\()/.test(stripped);
    const hasHeap = /\b(?:heapq|PriorityQueue|priority_queue|MinPriorityQueue|MaxPriorityQueue)\b/.test(stripped);
    const hasBinSearch = /\b(?:bisect|lower_bound|upper_bound)\b|>>\s*1|\/\/\s*2|Math\.floor\([^)]*\/\s*2/.test(stripped) && /\bwhile\b/.test(stripped);
    const hasMemo = /\b(?:memo|cache|lru_cache|@cache|dp\s*\[)\b/.test(stripped);
    const has2dSpace = /new\s+\w+\s*\[[^\]]+\]\s*\[|Array\.from\([^)]*Array|\[\[[^\]]*\]\s*for\s+/.test(stripped);
    const has1dSpace = /\b(?:new\s+Map|new\s+Set|HashMap|HashSet|unordered_map|unordered_set|defaultdict|Counter|dict\(|set\(|deque|stack|queue|dp\s*=)\b/i.test(stripped);

    // Detect self-recursion
    let recCalls = 0;
    const fnMatch = stripped.match(/(?:function|def)\s+([a-zA-Z_]\w*)\s*\(/);
    if (fnMatch) {
      const fnName = fnMatch[1];
      const occurrences = (stripped.match(new RegExp(`\\b${fnName}\\s*\\(`, "g")) || []).length;
      recCalls = Math.max(0, occurrences - 1);
    }

    // Time Complexity estimation & rank (1..7)
    let time = "O(1)";
    let timeRank = 1; // 1=O(1), 2=O(log N), 3=O(N), 4=O(N log N), 5=O(N^2), 6=O(N^3), 7=O(2^N)

    if (recCalls >= 2 && !hasMemo) {
      time = "O(2^N)";
      timeRank = 7;
      signals.push(`Branching recursion (${recCalls} calls, no memo)`);
    } else if (maxLoopDepth >= 3) {
      time = "O(N³)";
      timeRank = 6;
      signals.push(`Nested loops (depth ${maxLoopDepth})`);
    } else if (maxLoopDepth === 2) {
      // Check for two-pointer / sliding-window linear while inside for
      const looksSliding = /\bfor\b/.test(stripped) && /\bwhile\b/.test(stripped) && /\b(?:left|l|start)\s*(?:\+\+|\+=\s*1)/.test(stripped);
      if (looksSliding) {
        time = "O(N)";
        timeRank = 3;
        signals.push("Amortized sliding window / two pointers");
      } else {
        time = "O(N²)";
        timeRank = 5;
        signals.push("Nested loops (depth 2)");
      }
    } else if (hasSort || (hasHeap && loopCount >= 1)) {
      time = "O(N log N)";
      timeRank = 4;
      if (hasSort) signals.push("Sorting call");
      if (hasHeap) signals.push("Heap / Priority Queue");
    } else if (maxLoopDepth === 1 && hasBinSearch && !/\bfor\b/.test(stripped)) {
      time = "O(log N)";
      timeRank = 2;
      signals.push("Halving while-loop (Binary Search)");
    } else if (maxLoopDepth === 1 || recCalls === 1) {
      time = "O(N)";
      timeRank = 3;
      signals.push(recCalls === 1 ? "Linear recursion" : `Single-pass loop (${loopCount})`);
    } else if (hasBinSearch) {
      time = "O(log N)";
      timeRank = 2;
      signals.push("Binary search");
    } else {
      signals.push("Constant-time operations");
    }

    if (hasMemo) signals.push("Memoization / DP table");

    // Space Complexity estimation
    let space = "O(1)";
    if (has2dSpace) { space = "O(N²)"; signals.push("2D matrix / DP allocation"); }
    else if (has1dSpace || hasMemo || recCalls >= 1) { space = "O(N)"; }

    // Compare against target complexity from Constraint Decoder
    let verdict = "ok";
    let verdictText = "Estimate ready — verify with AI if your loop shrinks variables non-trivially.";
    if (targetComp && targetComp.pill) {
      const p = targetComp.pill;
      let targetRank = 4;
      if (p.includes("N!") || p.includes("2^")) targetRank = 7;
      else if (p.includes("N³")) targetRank = 6;
      else if (p.includes("N²")) targetRank = 5;
      else if (p.includes("N log N") || p.includes("m·n")) targetRank = 4;
      else if (p.includes("O(N)")) targetRank = 3;
      else if (p.includes("log N") || p.includes("√N")) targetRank = 2;

      if (timeRank > targetRank) {
        verdict = "danger";
        verdictText = `Likely TLE: Estimated ${time} exceeds constraint target ${targetComp.target}.`;
      } else if (timeRank === targetRank) {
        verdict = "ok";
        verdictText = `Matches target ${targetComp.target} cleanly.`;
      } else {
        verdict = "ok";
        verdictText = `Faster than or within target ${targetComp.target}.`;
      }
    }

    return { time, space, signals, verdict, verdictText };
  }

  // ---- Safe Notes Import Sanitizer ----
  function sanitizeNotesBundle(rawNotesObj, extraCustomTags = []) {
    const clean = Object.create(null);
    if (!rawNotesObj || typeof rawNotesObj !== "object" || Array.isArray(rawNotesObj)) {
      return clean;
    }
    const validConfidence = new Set(REVIEW_INTERVALS.map((r) => r.id));
    const allowedTags = new Set(getAllTags(extraCustomTags));
    const entries = Object.values(rawNotesObj).slice(0, MAX_NOTES_SIZE);

    for (const item of entries) {
      if (!item || typeof item !== "object") continue;
      const slug = String(item.slug || "")
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
        .slice(0, 120);
      if (!slug) continue;

      const title = String(item.title || slug).trim().slice(0, 160);
      const text = String(item.text || "").trim().slice(0, 4000);
      const tags = Array.isArray(item.tags)
        ? item.tags.filter((t) => typeof t === "string" && (allowedTags.has(t) || t.trim().length >= 2)).map((t) => t.trim().slice(0, 28)).slice(0, 8)
        : [];
      const confidence = validConfidence.has(item.confidence) ? item.confidence : null;
      const updatedAt = Number.isFinite(Number(item.updatedAt)) ? Number(item.updatedAt) : Date.now();
      const nextReviewAt = Number.isFinite(Number(item.nextReviewAt)) && Number(item.nextReviewAt) > 0
        ? Number(item.nextReviewAt)
        : null;

      const allowedMistakes = new Set(MISTAKE_TAGS);
      const mistakes = Array.isArray(item.mistakes)
        ? item.mistakes.filter((m) => typeof m === "string" && allowedMistakes.has(m)).slice(0, 6)
        : [];

      if (!text && tags.length === 0 && mistakes.length === 0 && !nextReviewAt) continue;

      clean[slug] = {
        slug,
        title,
        text,
        tags,
        mistakes,
        confidence,
        updatedAt,
        nextReviewAt
      };
    }
    return clean;
  }

  function sanitizeCustomSheets(rawList) {
    if (!Array.isArray(rawList)) return [];
    const allowedCats = new Set(["Custom", "Big-O", "Formulas", "Templates", "Trees/DP", "Graphs", "Bits"]);
    const out = [];
    const seenIds = new Set();
    for (const item of rawList) {
      if (!item || typeof item !== "object") continue;
      const title = String(item.title || "").trim().slice(0, 72);
      const code = String(item.code || "").replace(/\r\n/g, "\n").trim().slice(0, 2600);
      if (!title || !code) continue;
      let id = String(item.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48);
      if (!id || seenIds.has(id)) id = `cs_${Date.now().toString(36)}_${out.length}`;
      seenIds.add(id);
      const category = allowedCats.has(item.category) ? item.category : "Custom";
      out.push({
        id,
        category,
        title,
        tags: ["Custom", category],
        code,
        isCustom: true,
        updatedAt: Number.isFinite(Number(item.updatedAt)) ? Number(item.updatedAt) : Date.now()
      });
      if (out.length >= MAX_CUSTOM_SHEETS) break;
    }
    return out;
  }

  // ---- Zero-API Constraint-to-Language Overflow & Modulo Radar ----
  function detectOverflowRisks(normalizedText) {
    if (!normalizedText) return null;
    const text = String(normalizedText)
      .replace(/≤/g, "<=")
      .replace(/≥/g, ">=")
      .replace(/×|·/g, "*")
      .replace(/−|–/g, "-");

    const warnings = [];
    let pill = null;
    let severity = "warn";

    // 1. Explicit Modulo requirement (10^9 + 7, 10^9 + 9, 998244353)
    const modMatch = text.match(/modulo\s+(10\^9\s*\+\s*[79]|998244353|1000000007)/i);
    if (modMatch) {
      warnings.push({
        tag: "MOD Required",
        detail: `Return answer modulo ${modMatch[1].replace(/\s+/g, "")}. Apply % MOD on every add/mul and use ((a - b) % M + M) % M for subtraction.`
      });
      pill = "⚠ MOD";
    }

    // 2. 64-bit / extreme bounds (10^15..10^18, 2^50..2^63)
    const has64Bound = /(?:10\^(?:1[3-9]|2\d)|2\^(?:5\d|6[0-3]))/.test(text);
    // 3. 32-bit value bounds (10^9, 10^8, 2^31)
    const has32ValBound = /(?:10\^(?:9|10|11|12)|2\^31|2147483647)/.test(text);
    // 4. Accumulation / product risk: N >= 10^5 with values >= 10^5 (10^5 * 10^5 = 10^10 > INT_MAX)
    const hasLargeN = /(?:length|size|\bn\b)[^\n]{0,40}<=\s*(?:\d+\s*\*\s*)?10\^[5-9]/i.test(text);
    const hasMidVal = /(?:nums\[|arr\[|val|price|cost|weight|height|score|grid\[|matrix\[)[^\n]{0,40}<=\s*(?:\d+\s*\*\s*)?10\^[5-9]/i.test(text);
    const hasSumOrProdWords = /\b(?:sum|total|product|multiply|area|distance|subarray|prefix|pairs|count|ways|cost|profit)\b/i.test(text);

    if (has64Bound) {
      warnings.push({
        tag: "64-bit Boundary",
        detail: "Constraints reach ≥ 10^13 / 10^18: C++/Java MUST use long long / long, and watch intermediate products (use __int128 or BigInteger; JS needs BigInt beyond 2^53 - 1)."
      });
      pill = pill ? "⚠ int64/MOD" : "⚠ int64+";
      severity = "danger";
    } else if (has32ValBound) {
      warnings.push({
        tag: "32-bit int Overflow",
        detail: "Values reach ~10^9 (or 2^31): adding two values or mid = (l+r)/2 overflows 32-bit signed int in C++/Java. Use long long / long and lo + (hi - lo) / 2."
      });
      pill = pill ? "⚠ i64/MOD" : "⚠ long long";
    } else if (hasLargeN && hasMidVal && hasSumOrProdWords) {
      warnings.push({
        tag: "Accumulated Sum/Product Overflow",
        detail: "N ≥ 10^5 with element values ≥ 10^5 means sums or products can reach 10^10 (> 2.14×10^9 INT_MAX). Use long long (C++) / long (Java) for accumulators."
      });
      pill = pill ? "⚠ i64/MOD" : "⚠ long long";
    }

    if (warnings.length === 0) return null;

    return {
      pill,
      severity,
      warnings,
      summary: warnings.map((w) => `${w.tag}: ${w.detail}`).join(" ")
    };
  }

  // ---- Personalized Pre-Submit Checklist Generator (Top 3 Personal Traps + Active Overflow) ----
  function buildPreSubmitChecklist(notesMap, overflowInfo) {
    const items = [];
    const seenTags = new Set();

    if (overflowInfo && Array.isArray(overflowInfo.warnings) && overflowInfo.warnings.length > 0) {
      items.push({
        id: "chk_overflow_live",
        tag: overflowInfo.warnings[0].tag,
        text: overflowInfo.warnings[0].detail,
        source: "active"
      });
      seenTags.add("Overflow");
    }

    const stats = computeWeakPatternStats(notesMap);
    for (const m of stats.topMistakes) {
      if (items.length >= 4) break;
      if (seenTags.has(m.tag)) continue;
      seenTags.add(m.tag);
      items.push({
        id: `chk_m_${m.tag.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
        tag: `${m.tag} (×${m.count})`,
        text: MISTAKE_CHECKLIST_PROMPTS[m.tag] || `Double-check for ${m.tag} before submitting.`,
        source: "personal"
      });
    }

    // Pad to at least 3 high-leverage checks for brand-new users
    const defaults = ["Edge Case", "Off-by-one", "TLE / Brute"];
    for (const dTag of defaults) {
      if (items.length >= 3) break;
      if (seenTags.has(dTag)) continue;
      seenTags.add(dTag);
      items.push({
        id: `chk_d_${dTag.toLowerCase().replace(/[^a-z0-9]/g, "_")}`,
        tag: dTag,
        text: MISTAKE_CHECKLIST_PROMPTS[dTag],
        source: "default"
      });
    }

    return items.slice(0, 4);
  }

  function computeWeakPatternStats(notesMap) {
    const map = notesMap && typeof notesMap === "object" ? notesMap : {};
    const scoreByConf = { again: 15, shaky: 45, good: 80, easy: 100 };
    const patAcc = new Map();
    const mistakeAcc = new Map();
    let totalRated = 0;

    for (const note of Object.values(map)) {
      if (!note || typeof note !== "object") continue;
      const confScore = note.confidence && scoreByConf[note.confidence] !== undefined
        ? scoreByConf[note.confidence]
        : 55;
      if (note.confidence && scoreByConf[note.confidence] !== undefined) totalRated++;

      if (Array.isArray(note.tags)) {
        for (const tag of note.tags) {
          if (!tag) continue;
          const prev = patAcc.get(tag) || { tag, count: 0, sum: 0, againCount: 0 };
          prev.count++;
          prev.sum += confScore;
          if (note.confidence === "again" || note.confidence === "shaky") prev.againCount++;
          patAcc.set(tag, prev);
        }
      }
      if (Array.isArray(note.mistakes)) {
        for (const m of note.mistakes) {
          if (!m) continue;
          mistakeAcc.set(m, (mistakeAcc.get(m) || 0) + 1);
        }
      }
    }

    const patterns = Array.from(patAcc.values())
      .map((p) => ({
        tag: p.tag,
        count: p.count,
        score: Math.round(p.sum / Math.max(1, p.count)),
        againCount: p.againCount
      }))
      .sort((a, b) => (a.score - b.score) || (b.count - a.count));

    const topMistakes = Array.from(mistakeAcc.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    return { patterns, topMistakes, totalRated };
  }


  // ---- Extract Example 1 1D Array for Whiteboard Auto-Loader (Zero API) ----
  function extractExampleArray(plainText) {
    if (!plainText) return null;
    const exIdx = plainText.search(/example\s*1\s*:/i);
    const slice = exIdx !== -1 ? plainText.slice(exIdx, exIdx + 700) : plainText.slice(0, 700);
    const inputMatch = slice.match(/input\s*:\s*([^\n]+)/i);
    const target = inputMatch ? inputMatch[1] : slice;

    // Strip nested 2D arrays [[...],[...]] first so inner matrix rows never leak as a 1D array
    const flatTarget = target.replace(/\[\s*\[[\s\S]*?\]\s*\]/g, " ");
    const arrRe = /(?:([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*)?\[([^\[\]]{1,120})\]/g;
    let m;
    while ((m = arrRe.exec(flatTarget)) !== null) {
      const varName = m[1] || "arr";
      const rawItems = m[2]
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter((s) => s.length > 0 && s.length <= 10);
      if (rawItems.length >= 2 && rawItems.length <= 10) {
        return { label: varName, values: rawItems };
      }
    }
    return null;
  }


  // ---- Extract Example 1 Binary Tree (Level-Order) for Whiteboard (Zero API) ----
  function extractExampleTree(plainText) {
    if (!plainText) return null;
    const isTreeProblem = /\b(?:binary\s+tree|bst|treenode|tree\s+node|root\s*=)\b/i.test(plainText);
    const exIdx = plainText.search(/example\s*1\s*:/i);
    const slice = exIdx !== -1 ? plainText.slice(exIdx, exIdx + 750) : plainText.slice(0, 750);
    const inputMatch = slice.match(/input\s*:\s*([^\n]+)/i);
    const target = inputMatch ? inputMatch[1] : slice;

    const arrRe = /(?:([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*)?\[([^\[\]]{1,180})\]/g;
    let m;
    while ((m = arrRe.exec(target)) !== null) {
      const varName = m[1] || "";
      const rawTokens = m[2].split(",").map((s) => s.trim().replace(/^["']|["']$/g, ""));
      if (rawTokens.length < 2 || rawTokens.length > 31) continue;

      const hasNull = rawTokens.some((t) => /^null$/i.test(t));
      const varIsTree = /^(?:root\d*|tree\d*|subroot|p|q)$/i.test(varName);
      if (!hasNull && !(isTreeProblem && varIsTree)) continue;

      // Build binary tree using LeetCode BFS level-order rules
      const firstVal = rawTokens[0];
      if (!firstVal || /^null$/i.test(firstVal)) continue;

      const nodes = [{ idx: 0, val: firstVal.slice(0, 6), level: 0, slot: 0, parentIdx: -1 }];
      const queue = [0];
      let ptr = 1;

      while (queue.length > 0 && ptr < rawTokens.length && nodes.length < 15) {
        const pIdx = queue.shift();
        const parent = nodes[pIdx];
        if (parent.level >= 3) continue; // cap at 4 levels (0..3) for crisp canvas layout

        // Left child
        if (ptr < rawTokens.length) {
          const lv = rawTokens[ptr++];
          if (lv && !/^null$/i.test(lv) && nodes.length < 15) {
            const ni = nodes.length;
            nodes.push({ idx: ni, val: lv.slice(0, 6), level: parent.level + 1, slot: parent.slot * 2, parentIdx: pIdx });
            queue.push(ni);
          }
        }
        // Right child
        if (ptr < rawTokens.length) {
          const rv = rawTokens[ptr++];
          if (rv && !/^null$/i.test(rv) && nodes.length < 15) {
            const ni = nodes.length;
            nodes.push({ idx: ni, val: rv.slice(0, 6), level: parent.level + 1, slot: parent.slot * 2 + 1, parentIdx: pIdx });
            queue.push(ni);
          }
        }
      }

      if (nodes.length >= 2) {
        return { label: varName || "root", nodes };
      }
    }
    return null;
  }

  // ---- Extract Example 1 Graph (Edge List or Adjacency List) for Whiteboard (Zero API) ----
  function extractExampleGraph(plainText) {
    if (!plainText) return null;
    const exIdx = plainText.search(/example\s*1\s*:/i);
    const slice = exIdx !== -1 ? plainText.slice(exIdx, exIdx + 900) : plainText.slice(0, 900);
    const inputMatch = slice.match(/input\s*:\s*([^\n]+)/i);
    const target = inputMatch ? inputMatch[1] : slice;

    // 1. Edge list / weighted edges: edges = [[0,1],[1,2]], times = [[2,1,1],[2,3,1]], prerequisites = [[1,0]]
    const edgeVarRe = /(edges|connections|roads|prerequisites|flights|times|trust|pairs|routes|pipes)\s*=\s*\[(\s*\[[^\[\]]*\](?:\s*,\s*\[[^\[\]]*\])*)\s*\]/i;
    const em = target.match(edgeVarRe);
    if (em) {
      const varName = em[1];
      const inner = em[2];
      const tupleRe = /\[\s*(-?\d+)\s*,\s*(-?\d+)(?:\s*,\s*(-?\d+))?\s*\]/g;
      const edges = [];
      const nodeSet = new Set();
      let tm;
      while ((tm = tupleRe.exec(inner)) !== null && edges.length < 24) {
        let u = tm[1], v = tm[2], w = tm[3] !== undefined ? tm[3] : null;
        // For prerequisites [a, b] -> b must be taken before a (b -> a)
        if (/^prerequisites$/i.test(varName)) {
          const tmp = u; u = v; v = tmp;
        }
        nodeSet.add(u);
        nodeSet.add(v);
        edges.push({ from: u, to: v, weight: w });
      }
      if (edges.length >= 1 && nodeSet.size >= 2 && nodeSet.size <= 12) {
        const directed = /prerequisites|flights|times|trust|directed/i.test(varName) || /\bdirected\b/i.test(plainText);
        const nodes = Array.from(nodeSet).sort((a, b) => Number(a) - Number(b));
        return { label: varName, nodes, edges, directed };
      }
    }

    // 2. Adjacency list: graph = [[1,2],[3],[3],[]] or adjList = [[2,4],[1,3],...]
    const adjVarRe = /(graph|adjList|adj)\s*=\s*\[(\s*\[[^\[\]]*\](?:\s*,\s*\[[^\[\]]*\])+)\s*\]/i;
    const am = target.match(adjVarRe);
    if (am) {
      const varName = am[1];
      const inner = am[2];
      const listRe = /\[([^\[\]]*)\]/g;
      const lists = [];
      let lm;
      while ((lm = listRe.exec(inner)) !== null && lists.length < 12) {
        const nums = lm[1].split(",").map((s) => s.trim()).filter((s) => /^-?\d+$/.test(s));
        lists.push(nums);
      }
      if (lists.length >= 2) {
        const hasZero = lists.some((arr) => arr.includes("0"));
        const hasN = lists.some((arr) => arr.includes(String(lists.length)));
        const isOneIndexed = !hasZero && (/adjList/i.test(varName) || hasN);
        const offset = isOneIndexed ? 1 : 0;
        const nodes = lists.map((_, i) => String(i + offset));
        const edges = [];
        const directed = !/\bundirected\b/i.test(plainText);
        const seenUndir = new Set();
        lists.forEach((nbrs, i) => {
          const u = String(i + offset);
          nbrs.forEach((v) => {
            if (!nodes.includes(v)) return;
            if (!directed) {
              const key = u < v ? `${u}-${v}` : `${v}-${u}`;
              if (seenUndir.has(key)) return;
              seenUndir.add(key);
            }
            edges.push({ from: u, to: v, weight: null });
          });
        });
        if (edges.length >= 1) {
          return { label: varName, nodes, edges, directed };
        }
      }
    }

    return null;
  }


  // ---- v3.6.0: Zero-API Local Pattern Recognition Warmup Classifier ----
  function classifyProblemPatterns(plainText, complexity) {
    const raw = String(plainText || "");
    if (raw.trim().length < 25) return null;
    const text = raw.toLowerCase();

    const rules = [
      {
        pattern: "Sliding Window",
        score: 0,
        re: [/\bsubarray\b/g, /\bsubstring\b/g, /\bcontiguous\b/g, /\bwindow\b/g, /\bat most k\b/g, /\blongest\b.{0,24}\bwithout repeating\b/g],
        why: "Contiguous subarray/substring constraints with linear O(N) bounds strongly signal a Sliding Window."
      },
      {
        pattern: "Two Pointers",
        score: 0,
        re: [/\bsorted\b/g, /\bpalindrome\b/g, /\bpair\b/g, /\btriplet\b/g, /\bin-place\b/g, /\blinked list\b/g, /\bcycle\b/g],
        why: "Sorted input, palindromes, pairs/triplets, or in-place linked-list scans point to Two Pointers."
      },
      {
        pattern: "Binary Search",
        score: 0,
        re: [/\bsorted\b/g, /\bo\(log\s*n\)/g, /\brotated\b/g, /\bminimum\b.{0,22}\b(?:speed|capacity|days|time|maximum)\b/g, /\bpeak\b/g, /\bk-?th smallest\b/g],
        why: "Sorted search space, O(log N) requirement, or monotonic feasibility ('min possible max') fits Binary Search."
      },
      {
        pattern: "Hash Map",
        score: 0,
        re: [/\bfrequency\b/g, /\banagram\b/g, /\bduplicate\b/g, /\bsum equals\b/g, /\btwo sum\b/g, /\bdistinct\b/g, /\bcount\b.{0,18}\bpairs\b/g],
        why: "Fast O(1) complement lookups, frequencies, anagrams, or prefix-sum counts point to a Hash Map / Set."
      },
      {
        pattern: "DP",
        score: 0,
        re: [/\bnumber of ways\b/g, /\bminimum cost\b/g, /\bmaximum profit\b/g, /\bsubsequence\b/g, /\bpartition\b/g, /\bcoins?\b/g, /\bclimb\b/g, /\bknapsack\b/g, /\brob\b/g],
        why: "Counting ways, optimal subsequence, or overlapping min/max subproblems are classic Dynamic Programming signals."
      },
      {
        pattern: "Tree / DFS",
        score: 0,
        re: [/\bbinary tree\b/g, /\broot\b/g, /\bbst\b/g, /\bsubtree\b/g, /\bleaf\b/g, /\bancestor\b/g, /\bdepth\b/g, /\btreenode\b/g],
        why: "Hierarchical root/leaf/subtree structure is naturally solved via Tree DFS / recursion."
      },
      {
        pattern: "Graph / BFS",
        score: 0,
        re: [/\bgraph\b/g, /\bedges?\b/g, /\bshortest path\b/g, /\bisland\b/g, /\bgrid\b/g, /\bcourse\b/g, /\bprerequisite\b/g, /\bconnected\b/g, /\bnetwork\b/g],
        why: "Nodes, edges, grids, prerequisites, or unweighted shortest-path queries point to Graph BFS / DFS / Union-Find."
      },
      {
        pattern: "Heap",
        score: 0,
        re: [/\bk-?th largest\b/g, /\bk-?th smallest\b/g, /\btop k\b/g, /\bmedian\b/g, /\bmerge k\b/g, /\bpriority\b/g, /\bmeeting rooms?\b/g],
        why: "Repeatedly pulling top-K, min/max, or running median values calls for a Min/Max Heap (Priority Queue)."
      },
      {
        pattern: "Stack / Queue",
        score: 0,
        re: [/\bparenthes[ei]s\b/g, /\bbracket\b/g, /\bnext greater\b/g, /\bhistogram\b/g, /\btemperature\b/g, /\bevaluate\b/g, /\bmonotonic\b/g, /\bvalid\b.{0,18}\bstring\b/g],
        why: "Nested delimiters, next-greater element scans, or LIFO state tracking point to a Stack / Monotonic Stack."
      },
      {
        pattern: "Backtracking",
        score: 0,
        re: [/\ball possible\b/g, /\bcombinations?\b/g, /\bpermutations?\b/g, /\bsubsets?\b/g, /\bn-?queens\b/g, /\bsudoku\b/g, /\bgenerate all\b/g],
        why: "Enumerating all valid combinations, subsets, or permutations (especially with small N <= 20) signals Backtracking."
      },
      {
        pattern: "Greedy",
        score: 0,
        re: [/\bintervals?\b/g, /\boverlapping\b/g, /\bjump\b/g, /\bgas station\b/g, /\bminimum number of\b.{0,22}\b(?:arrows|jumps|swaps|operations)\b/g, /\bschedule\b/g],
        why: "Interval scheduling, jump reachability, or locally optimal sorting choices indicate a Greedy strategy."
      },
      {
        pattern: "Math / Bits",
        score: 0,
        re: [/\bxor\b/g, /\bbitwise\b/g, /\bbinary representation\b/g, /\bpower of two\b/g, /\bprime\b/g, /\bgcd\b/g, /\bsingle number\b/g],
        why: "Bitwise operations, XOR cancellation, or pure number-theory bounds point to Math / Bit Manipulation."
      }
    ];

    for (const r of rules) {
      for (const rx of r.re) {
        const m = text.match(rx);
        if (m) r.score += Math.min(3, m.length) * 2;
      }
    }

    // Boost from local Constraint Decoder patterns if present
    if (complexity && Array.isArray(complexity.patterns)) {
      const compText = complexity.patterns.join(" ").toLowerCase();
      for (const r of rules) {
        if (
          (r.pattern === "Backtracking" && /backtrack|permutation|subset/.test(compText)) ||
          (r.pattern === "DP" && /\bdp\b/.test(compText)) ||
          (r.pattern === "Binary Search" && /binary search/.test(compText)) ||
          (r.pattern === "Sliding Window" && /sliding window/.test(compText)) ||
          (r.pattern === "Two Pointers" && /two pointer/.test(compText)) ||
          (r.pattern === "Hash Map" && /hash map/.test(compText)) ||
          (r.pattern === "Graph / BFS" && /bfs|dfs|union-find|dijkstra/.test(compText)) ||
          (r.pattern === "Heap" && /heap/.test(compText)) ||
          (r.pattern === "Stack / Queue" && /stack/.test(compText)) ||
          (r.pattern === "Greedy" && /greedy/.test(compText)) ||
          (r.pattern === "Math / Bits" && /math|bit/.test(compText))
        ) {
          r.score += 1.5;
        }
      }
    }

    rules.sort((a, b) => b.score - a.score);
    const top = rules[0];
    if (!top || top.score <= 0) return null;

    const acceptedPatterns = rules
      .filter((r) => r.score >= Math.max(2, top.score * 0.65))
      .slice(0, 2)
      .map((r) => r.pattern);

    // Pick 3 plausible distractors cleanly and order deterministically by problem text hash
    const distractors = rules
      .filter((r) => !acceptedPatterns.includes(r.pattern))
      .slice(0, 6);
    let seed = 0;
    for (let i = 0; i < Math.min(80, text.length); i++) seed = (seed * 31 + text.charCodeAt(i)) >>> 0;

    const pickedDistractors = [];
    for (let k = 0; k < 3 && distractors.length > 0; k++) {
      const idx = (seed + k * 5) % distractors.length;
      pickedDistractors.push(distractors.splice(idx, 1)[0].pattern);
    }

    const choices = [top.pattern, ...pickedDistractors];
    // Deterministic Fisher-Yates shuffle
    for (let i = choices.length - 1; i > 0; i--) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const j = seed % (i + 1);
      const tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp;
    }

    const compHint = complexity && complexity.target ? ` Target: ${complexity.target}.` : "";
    return {
      primaryPattern: top.pattern,
      acceptedPatterns,
      choices,
      explanation: `${top.why}${compHint}`
    };
  }

  // ---- v3.6.0: 1-Click LeetCode Discuss / GitHub / Obsidian Markdown Exporter ----
  function buildDiscussMarkdown(opts) {
    const title = String(opts?.title || opts?.slug || "LeetCode Solution").trim();
    const slug = String(opts?.slug || "").trim();
    const noteText = String(opts?.noteText || "").trim();
    const tags = Array.isArray(opts?.tags) ? opts.tags.filter(Boolean) : [];
    const mistakes = Array.isArray(opts?.mistakes) ? opts.mistakes.filter(Boolean) : [];
    const boardSummary = String(opts?.boardSummary || "").trim();
    const code = String(opts?.code || "").trim();
    const langRaw = String(opts?.codeLang || "").toLowerCase().trim();
    const codeLang = /^(?:cpp|c\+\+)$/.test(langRaw) ? "cpp"
      : /^python/.test(langRaw) ? "python"
      : /^java$/.test(langRaw) ? "java"
      : /^(?:js|javascript)$/.test(langRaw) ? "javascript"
      : /^(?:ts|typescript)$/.test(langRaw) ? "typescript"
      : /^(?:go|golang)$/.test(langRaw) ? "go"
      : /^rust$/.test(langRaw) ? "rust"
      : /^(?:c#|csharp)$/.test(langRaw) ? "csharp"
      : /^c$/.test(langRaw) ? "c"
      : /^swift$/.test(langRaw) ? "swift"
      : /^kotlin$/.test(langRaw) ? "kotlin"
      : /^ruby$/.test(langRaw) ? "ruby"
      : /^scala$/.test(langRaw) ? "scala"
      : /^php$/.test(langRaw) ? "php"
      : /^(?:sql|mysql|postgresql|oraclesql|mssql)$/.test(langRaw) ? "sql"
      : /^(?:shell|bash|sh)$/.test(langRaw) ? "bash"
      : /^(?:dart|elixir|erlang|racket)$/.test(langRaw) ? langRaw
      : (langRaw || "text");

    const est = code ? estimateCodeComplexity(code, opts?.complexity || null) : null;
    const timeStr = est ? est.time : (opts?.complexity?.target || "O(?)");
    const spaceStr = est ? est.space : "O(?)";

    const out = [];
    out.push(`# ${title}`);
    if (slug) out.push(`> Problem: https://leetcode.com/problems/${slug}/`);
    if (tags.length > 0) out.push(`**Patterns:** ${tags.map((t) => `\`${t}\``).join(" · ")}`);

    out.push("");
    out.push("## Intuition");
    out.push(noteText || "_Add your core invariant or intuition here._");

    if (mistakes.length > 0) {
      out.push("");
      out.push(`**Edge Cases / Traps Checked:** ${mistakes.join(", ")}`);
    }

    out.push("");
    out.push("## Complexity");
    out.push(`- **Time complexity:** \`${timeStr}\``);
    out.push(`- **Space complexity:** \`${spaceStr}\``);

    if (boardSummary) {
      out.push("");
      out.push("## Visual Trace (Whiteboard)");
      out.push("```text");
      out.push(boardSummary);
      out.push("```");
    }

    if (code) {
      out.push("");
      out.push("## Code");
      out.push(`\`\`\`${codeLang}`);
      out.push(code);
      out.push("```");
    }

    return out.join("\n").trim() + "\n";
  }

  root.LEETHELP_SHARED = {
    DEFAULT_MODEL,
    SUPPORT_URL,
    MODELS,
    LANGUAGES,
    MODES,
    TONE_PRESETS,
    CHEAT_SHEETS,
    REVIEW_INTERVALS,
    PATTERN_TAGS,
    MISTAKE_TAGS,
    MISTAKE_CHECKLIST_PROMPTS,
    DEFAULT_SETTINGS,
    CACHE_PREFIX,
    CACHE_INDEX_KEY,
    LEGACY_CACHE_PREFIX,
    NOTES_STORAGE_KEY,
    BOARDS_STORAGE_KEY,
    STREAK_STORAGE_KEY,
    CUSTOM_SHEETS_STORAGE_KEY,
    MAX_CACHE_SIZE,
    MAX_NOTES_SIZE,
    MAX_BOARDS_SIZE,
    MAX_CUSTOM_SHEETS,
    STORAGE_WARN_BYTES,
    STORAGE_QUOTA_BYTES,
    CACHE_TTL_MS,
    DAY_MS,
    stripImagesFromBoards,
    resolveModelId,
    resolveLanguage,
    getLanguageMeta,
    getModelMeta,
    decodeConstraints,
    detectOverflowRisks,
    buildPreSubmitChecklist,
    sanitizeCustomTags,
    getAllTags,
    getLocalDateKey,
    computeStreakStats,
    estimateCodeComplexity,
    sanitizeNotesBundle,
    sanitizeCustomSheets,
    computeWeakPatternStats,
    extractExampleArray,
    extractExampleTree,
    extractExampleGraph,
    classifyProblemPatterns,
    buildDiscussMarkdown
  };
})(typeof globalThis !== "undefined" ? globalThis : self);
