# Changelog

All notable changes to **LeetHelp** (repository: [`AvishekxD/LeetHelp-2.0`](https://github.com/AvishekxD/LeetHelp-2.0)) are documented in this file.

---

## [3.6.6] — 2026-12-26
### Improved
- **Native LeetCode Problem Formatting:** Restored bullet dots (`disc`) and numbered lists (`decimal`) against LeetCode's Tailwind Preflight reset, preserved `.example-block` vertical left bars and monospace `.example-io` values, refined `<code>`, `<sup>`, and `<sub>` spacing, and upgraded ELI5 walkthroughs into native left-bar example blocks.
- **Automatic Formatting Normalizer:** Added `enhanceLeetCodeFormatting()` in `src/content.js` so existing cached translations automatically gain left-bar `.lh-example-block` containers and monospace `Input:` / `Output:` rendering.

## [3.6.5] — 2026-12-26
### Fixed
- Restored `25s` per-fetch timeout and `45s` total deadline in `src/background.js` so `gemini-3.8-flash` and `gemini-helium` are not aborted prematurely.
- Added 1 retry (`1.2s` backoff) on `503` / `5xx` responses before falling back to `gemini-3.5-flash-lite`.
- Standardized `thinkingConfig.thinkingLevel` to canonical uppercase `"LOW"` for `gemini-3.8-flash` and `gemini-helium`.
- Surfaced explicit fallback reasons (`503 Busy`, `429 Quota`, `Timeout`, `HTTP 404`) in the in-page panel footer, Side Panel Coach/Diff/Big-O badges, and Whiteboard Sketch Coach header.

## [3.6.4] — 2026-12-26
### Improved
- Added model-specific `thinkingConfig` latency tuning for `gemini-helium` and `gemini-3.8-flash` (with an automatic `400` strip-and-retry safety net).
- Extended automatic fallback to `gemini-3.5-flash-lite` to cover `503`/5xx spikes and timeouts, storing fallback output under Flash-Lite's cache key so the primary model's 30-day cache stays clean.

## [3.6.3] — 2026-12-26
### Changed
- Upgraded the advanced model tier from `gemini-4-hydrogen` to **`gemini-helium`** (`Gemini Helium`) with automatic migration for existing saved settings.
### Fixed
- **API & Request-Storm Hardening:** Added per-tab `AbortController` cancellation (`abortAction`), `inFlightMemKey` deduplication, per-problem `snippetCache` (40-entry cap), visibility-aware multi-tab syncing (`pendingAutoRefresh`), model-scoped cache keys, strict thinking-token filtering (`!p.thought`), `MAX_TOKENS` truncation cache guard, `Retry-After` header parsing, and broadened `403` invalid/disabled key checks.
- **Loops, Timers & Guards:** Paused hidden-tab Laser Dot `requestAnimationFrame` loops and 1.5s route polling, converted `rdpSimplify()` to an iterative stack-based Douglas-Peucker implementation, debounced Options `storage.onChanged` reloads with self-write guards, added stale-request & slug guards to all Whiteboard and Side Panel AI callers, and upgraded Big-O regex extraction to handle nested parentheses (`O(N log(N))`, `O(2^(m*n))`).

## [3.6.2] — 2026-12-26
### Changed
- Updated extension title to `LeetHelp - LeetCode Study & DSA Whiteboard` and cleaned up external footer metadata for Chrome Web Store submission.
### Fixed
- Hardened Monaco DOM fallback in `src/editor-bridge.js` and `src/content.js` to score visible/focused `.monaco-editor` containers independently.
- Added pointer-index clamping and thought-part filtering in `src/background.js`.
- Added request-sequence guards (`coachReqSeq`, `diffReqSeq`, `bigOReqSeq`) and quiz-timer cleanup on tab switch in `src/sidepanel.js`.
- Guarded workspace import frame indices, `cameraLocked` restoration, and `lastKnownTheme`-only storage events in `src/options.js`.

## [3.6.1] — 2026-12-25
### Fixed
- **Offline JS Debugger Hardening:** Added infinite-loop parser guards, full `if / else if / else` branching, nested `[nums[l], nums[r]]` destructuring swap support, and Python `//` floor-division preservation.
- **Whiteboard & Multi-Tab Reliability:** Fixed multi-tab storage sync clobbering, Divergence Frame load race condition, Minimap drag stabilization, DFS initial stack ordering, and per-board Camera-Lock persistence.
- **Gemini API & Cache Performance:** Removed deprecated `temperature` parameter for Gemini 3.5+/4 compatibility, improved transient `429` retry handling, added lightweight cache index (`lh_cache_index_v2`), and upgraded `src/editor-bridge.js` to target the active visible Monaco editor with strict origin checks.

## [3.6.0] — 2026-12-25
### Added
- **Zero-API Offline JS Step-Debugger:** Safe zero-`eval()` JavaScript trace engine executing loops, conditionals, pointers, and array mutations locally to build animated multi-frame traces with zero API usage.
- **Offline Graph BFS / DFS Auto-Stepper:** Click `Step BFS →` or `Step DFS →` on any node to duplicate frames, stamp `✓ Visited`, update `d=k` distance badges, highlight traversed edges, and animate a linked `QUEUE` or `STACK`.
- **Magnetic Pointer-Snap & Array `⇄ Swap`:** Pointers snap magnetically to array cell centers displaying live `nums[i]=val` readouts, plus 1-click animated `Swap(L, R)`.
- **Live Camera-Lock (`🔒 Cam`):** Syncs pan & zoom identically across all frames of a board.
- **10-Second Pattern Recognition Warmup:** Zero-API local classifier & timed 4-choice drill inside the Side Panel before coding.
- **1-Click LeetCode Discuss Markdown Export:** Exports problem link, pattern tags, intuition notes, Big-O estimate, whiteboard trace summary, and grabbed Monaco code as ready-to-paste Markdown.

## [3.5.0] — 2026-12-25
### Added
- **Excalidraw-Style Interactive Board Minimap (`🗺 Map`):** Live miniature overview of the canvas with click/drag viewport panning.
- **Locked 3-Column Code Visual Trace + Red Active-Line Highlight:** Renders a grabbed `Code Block` on the left, editable flowchart in the center, and data structures/variables on the right with synchronized frame coordinates.
- **Categorized DSA Templates & Dedicated Toolbar Controls:** Split out dedicated `▶ Trace`, `▣ Image`, and `◈ Mermaid` toolbar buttons and added **Intervals Timeline** (with Sort & animated Merge), **DSU / Union-Find**, **Monotonic Stack Combo**, **Code Block**, and **2D Pathfinding Grid** templates.

## [3.4.0] — 2026-12-25
### Added
- **Constraint Overflow & Modulo Radar (Zero-API Local):** Detects 32-bit `int` overflow, 64-bit bounds (`10^18`), accumulated sum/product traps, and `MOD 10^9+7` requirements right beside the Complexity Decoder pill and in the Side Panel.
- **1-Click "Diff vs. Brute Force" Dry-Run:** Pinpoints the exact diverging iteration/state against expected invariants without spoilers and loads the divergence directly into a Whiteboard frame.
- **Personalized Pre-Submit Trap Checklist:** Combines active problem overflow warnings with your top recurring mistake tags into a checkable pre-submit gate.
- **30-Second Cold Recall Flashcard Quiz:** Timed active-recall drill for due spaced-repetition notes that hides notes until you click Reveal.
- **Mock Interview Replay Scorecard:** Summarizes time spent, hints used, target Big-O, bug traps, and whiteboard summary with 1-click save to Note.
- **Whiteboard Algorithmic Steppers & Auto-Tidy:** Added **Binary Search Range Stepper** (`lo`/`mid`/`hi`), **DP Table Formula Auto-Fill Stepper** (Grid Paths, 2D Prefix, Min Path, LCS with dependency arrows `← ↑ ↖`), **Call-Stack Visualizer** linked to Recursion Trees, and **Smart Auto-Tidy** (Circle & BFS Tree layout).

## [3.3.0] — 2026-12-24
### Added
- **Read-Only Monaco Editor Bridge (`src/editor-bridge.js`):** Strictly read-only `MAIN`-world bridge powering 1-click **Grab Editor Code** for Coach, Big-O checks, and Code Visual Trace.
- **Recursion Tree Auto-Builder:** Zero-API offline recursion tree generator (`fib`, `tri`, `coin`, `subsets`, `knapsack`, `mergesort`) that highlights overlapping DP subproblems in amber and reports memoization call savings.
- **Offline WebM Video Replay Export (`⏺ WebM`):** Records multi-frame whiteboard walkthroughs directly to `.webm` video in the browser.
- **Interactive Sliding-Window Array Stepper (`Step R →` / `Step L →`):** Auto-duplicates frames, advances `L`/`R` pointers, tints active subarrays, and recalculates window sums.
- **Weak-Pattern Radar, Mistake Post-Mortem Tags & Custom Cheat-Sheets:** Tracks mastery % per pattern, logs recurring bug traps (`Off-by-one`, `Overflow`, `Wrong Base Case`, etc.), and lets users create, save, and back up custom cheat-sheet templates.

## [3.2.0] — 2026-12-24
### Added
- **Expanded to 35+ Language Blends:** Added Indian regional blends (`Haryanvish`, `Gujlish`, `Rajasthanglish`, `Marathinglish`, `Benglish`, `Tanglish`, `Tenglish`, `Manglish`, `Kanglish`, `Odishlish`, `Assamglish`, `Urdulish`) and international developer blends (`Spanglish`, `Portinglish`, `Franglais`, `Gernglish`, `Itanglish`, `Dutchlish`, `Polglish`, `Swedlish`, `Runglish`, `Turkglish`, `Arabish`, `Persglish`, `Swahilish`, `Konglish`, `Japlish`, `Chinglish`, `Taglish`, `Vienglish`, `Indoglish`, `Malayglish`, `Thainglish`).
- **Expanded Offline Cheat-Sheets (23 Cards):** Added Master Theorem, Series/Summations, Modular Arithmetic & Combinatorics, GCD/Fast Power/Sieve, 2D Prefix Sum & Grid Geometry, Two Pointers, Kadane's, Merge Intervals, Backtracking, Tree DFS, 0/1 vs Unbounded Knapsack, LIS/LCS, Trie, Dijkstra, and Kahn's Topological Sort.
- **Code-to-Visual-Trace Modal:** Added Code Trace tab inside the Mermaid modal for local structural flowcharts and AI step-by-step animated traces.
- **>5 MB Storage Quota Warning System:** Added non-intrusive storage warning bars/banners in the Whiteboard, Side Panel, and Settings with 1-click **Delete Board Images Only** (preserving drawings & notes).

## [3.1.0] — 2026-12-24
### Added
- **4-Tab Side Panel (`Controls`, `Coach`, `Notes`, `Sheets`):** Added offline **DSA Cheat-Sheets** tab with search, category filters, and 1-click copy.
- **Revision Streak & 7-Day Activity Heatmap:** Local daily streak counter, 7-day review heatmap, and **Next Due Problem →** quick launcher.
- **Code Complexity Self-Check (Local + AI):** Zero-API heuristic Big-O estimator comparing code against Constraint Decoder targets, plus optional AI verification.
- **Whiteboard Story Controls:** Added per-frame **Captions**, canvas **Background Switcher** (`Dots`, `Grid`, `Iso`, `Blank`), **All-Frames Story Strip PNG** export, **→ Note** summary export, and **Smart Alignment Guides**.
- **Settings Power Tools:** Added **Storage Quota Breakdown Meter** (Boards / Cache / Notes), **Custom Pattern Tags**, **Default Whiteboard Preferences**, **Mentor Tone Presets** (`Concise`, `Detailed Mentor`, `Interview-Style`, `Fun / Casual`), **Board Image Compression**, and **Full Workspace JSON Export/Import** (`Merge` or `Replace`).

## [3.0.0] — 2026-12-24
### Added
- **Offline Mermaid-to-Whiteboard Engine:** Split-pane Mermaid editor (`flowchart TD`, `graph LR`, `sequenceDiagram`, `stateDiagram-v2`) with live canvas preview that inserts fully editable whiteboard objects and sticky connectors.
- **Smart Auto-Shape Recognizer:** Automatically converts freehand pen strokes into crisp Circles, Ellipses, Squares, Rectangles, Diamonds, Triangles, and straight Lines.
- **Item Locking & Vector Padlock Badges:** Lock/unlock any whiteboard item to prevent accidental drags or erasures.
- **Expanded Whiteboard Primitives:** Added **Bitmask / Binary Register** (with live decimal/hex readout, bit-toggle, `<< 1`, `>> 1`, `~NOT`), **Embedded Image Paste/Upload/Drag-Drop**, **Curved & Elbow Connectors** with automatic parallel-edge bending, **Flip H/V**, and **Export Selection PNG**.

## [2.9.0 – 2.9.2] — 2026-12-23
### Added
- **Settings Data Manager:** Full searchable CRUD manager in Options to inspect, rename, edit, export, or delete individual **Boards**, **Notes**, and **Cached Question Views** (including per-mode cache chip removal).
- **Dual Eraser Modes (`Object` vs `Spot`):** Vector polyline slicing for partial pen/highlighter erasing and single-cell value/tint clearing on templates.
- **Cell Tint Swatches & Keyboard Shortcuts Cheatsheet (`?`):** Right-click cell tinting on Arrays and DP Grids, plus an in-board shortcuts overlay.
- **Enhanced Laser Pointer (`Trail` / `Hold` / `Dot` + Rainbow):** GoodNotes/iPad-style hold-to-highlight laser, spotlight dot, and comet trail.
- **Live Inline Math Evaluator & Shorthands:** Type `2^10=` or `log2(1024)=` inside board text for instant evaluation, plus `-->` → `→`, `\inf` → `∞`, `[]` → `☐`.

## [2.8.0] — 2026-12-23
### Added
- **Whiteboard Right-Click Context Menu:** Quick access to Copy, Duplicate, Layering (Front/Back), Flip, Lock, Cell Tints, and Delete.
- **1-Click Copy 2K PNG to Clipboard:** Instant high-resolution clipboard copy with visual `Copied ✓` confirmation.
- **Bulk Data Import on Templates:** Paste comma-separated arrays, 2D matrices, linked lists, level-order trees, key:value maps, heaps, and adjacency lists directly into templates.

## [2.7.0] — 2026-12-23
### Added
- **Zero-Slam Floating Inspector Pill:** Frosted translucent selection bar overlaid inside the canvas so selecting items never shifts canvas layout.
- **Seamless Excalidraw-Style Inline Text & Cell Editing:** Borderless live text typing on canvas double-click, dynamic wrap-width handles, and centered in-cell/in-node inputs.
- **Template Steppers & Crisp SVG Window Controls:** `- / +` steppers for array cells, grid rows/cols, tree depth, stack/queue slots, and clean vector minimize/maximize/restore/close controls.

## [2.6.0] — 2026-12-23
### Added
- **Multi-Frame Whiteboard Playback & Zoom Bar:** Up to 12 frames per problem with Duplicate Frame, Blank Frame, `▶ Play / ⏸ Pause` animation (`0.5x` / `1x` / `2x`), Zoom controls (`25%–300%`), Fit-to-View, and Snap-to-Grid.
- **Example 1 Auto-Loaders (Zero-API):** Automatically parses Example 1 arrays, level-order binary trees, and graph edge/adjacency lists from the active LeetCode problem into editable whiteboard templates.
- **Sticky Connectors & Smart Node Spawners:** Arrows/lines magnetically attach to nodes, shapes, and array cells and stay connected when dragged.

## [2.5.0] — 2026-12-23
### Added
- **DSA Whiteboard Scratchpad (`Alt+B`):** Built-in floating/maximizable/minimizable canvas overlay with Pen, Highlighter, Arrow, Line, Rect, Circle, Text, Node, Eraser, Pan, DSA Templates (Array, DP Grid, Linked List, Binary Tree, Stack, Queue, HashMap, Heap, Adjacency List, Sliding Window, Sticky Note, Pointer, Trie), Undo/Redo, 2K PNG export, and **Coach My Sketch** multimodal Gemini review.

## [2.3.0 – 2.4.1] — 2026-12-22
### Added
- **Edge-Case Test Inputs Mode:** Generates 4–5 constraint-valid boundary testcases formatted for 1-click copy into LeetCode's Custom Testcase tab.
- **Socratic Coach ("Check My Approach"):** Reviews pasted code/approaches by issue type (`Wrong Answer`, `TLE`, `Runtime Error`, `Logic Stuck`) and gives a no-spoiler Socratic nudge.
- **Interview Pacing Timer:** Built-in `15m / 25m / 40m` countdown timer with halfway and time-up nudges.
- **Spaced-Repetition Notes Queue:** Rate problems (`Again 1d`, `Shaky 3d`, `Good 7d`, `Easy 21d`) with a **Due for Review** queue and JSON Notes backup/import.
- **Automatic `429` Model Fallback:** Seamless fallback to `gemini-3.5-flash-lite` on free-tier quota limits.

## [2.0.0 – 2.2.0] — 2026-12-21
### Added
- **Chrome Side Panel Architecture (`chrome.sidePanel`):** Full Side Panel companion with live sync to active LeetCode tabs, Dark/Light auto-theme detection, and minimal MV3 permissions (`storage`, `sidePanel`).
- **Multi-Mode Study Panel (`Alt+L`):** Added **ELI5 Breakdown**, **Visual Dry-Run**, and **3 Progressive No-Spoiler Hints** alongside **Blended Translation**, with `Replace` vs `Show Below` layout toggle.
- **Zero-API Constraint → Complexity Decoder:** Locally parses LeetCode constraints (`10^5`, `10^9`, `2D grids`, etc.) into target Big-O badges and pattern hints.
- **Highlight-to-Explain Micro-Clarifier:** Highlight any phrase in a problem statement for an instant inline contextual explanation.
- **Interview / Blind Mode:** Hides Difficulty badges, Topics, Companies, Similar Questions, and native Hint spoilers for realistic mock-interview practice.
- **Strict DOMParser HTML Sanitizer & 30-Day Local Cache:** Safe tag/attribute allowlist and automatic LRU eviction up to 500 cached views.

## [1.0.0] — 2026-12-20
### Added
- **Initial Release:** Lightweight Chrome Manifest V3 extension translating LeetCode problem statements into conversational Hinglish using a user-supplied Google Gemini API key (BYOK) while preserving code blocks, formulas, and examples intact.