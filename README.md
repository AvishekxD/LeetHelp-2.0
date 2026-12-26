<p align="center">
  <img src="assets/promo-marquee-1400x560.png" alt="LeetHelp v3.6.6 — Native LeetCode Translator, DSA Whiteboard & Coach" width="100%" />
</p>

<h1 align="center">LeetHelp v3.6.6</h1>

<p align="center">
  <strong>Understand, visualize, debug, and retain LeetCode problems faster — seamlessly blended into LeetCode's native Dark &amp; Light UI.</strong><br />
  100% Local-First · Minimal MV3 Permissions (<code>storage</code> + <code>sidePanel</code>) · Free BYOK Gemini · Zero Tracking
</p>

---

## Showcase

<p align="center">
  <img src="assets/screenshot-1-translate-radar.png" alt="35 Language Blends & Complexity/Overflow Radar" width="100%" />
</p>

<p align="center">
  <img src="assets/screenshot-2-dsa-whiteboard.png" alt="Interactive DSA Whiteboard Pro" width="100%" />
</p>

<p align="center">
  <img src="assets/screenshot-3-coach-radar.png" alt="Socratic Diff Dry-Run, Weak-Pattern Radar & Cold Recall Quiz" width="100%" />
</p>

## Key Highlights

- **100% Offline DSA Whiteboard Pro (`Alt+B`):**
  - Locked 3-column **Code Visual Trace** with grabbed Monaco Code Block & live red executing-line highlight.
  - **Zero-API Offline JS Step-Debugger** capturing live variable values, pointers, and array mutations locally.
  - Excalidraw-style **Interactive Minimap (`🗺 Map`)** & **Live Camera-Lock (`🔒 Cam`)** across frames.
  - **Graph BFS / DFS Auto-Stepper** (marks `✓ Visited`, updates `d=k` badges & populates linked `QUEUE`/`STACK`).
  - **Recursion Tree Auto-Builder** with linked Call-Stack Visualizer, **DP Table Formula Auto-Fill Stepper** (with live dependency arrows), **Binary Search & Sliding-Window Steppers**, **Array `⇄ Swap`**, **Intervals Timeline**, **DSU**, **Monotonic Stack**, **Mermaid-to-Board**, and Offline **WebM Video** + **2K PNG** exports.
- **Zero-API Complexity & Overflow Radar:** Estimates target Big-O locally and warns C++/Java/JS coders about 32-bit `int` / 64-bit overflow and `MOD 10^9+7` traps.
- **35 Language Blends & Native LeetCode Formatting (`Alt+L`):** Hinglish, Simple English, Tanglish, Tenglish, Benglish, Spanglish, Franglais, Japlish, Konglish & more — rendered with native LeetCode bullets, left-bar `.example-block` containers, monospace `Input:`/`Output:`, plus **ELI5**, **Visual Dry-Run**, **3 No-Spoiler Hints**, and **Copy-Ready Edge Cases**.
- **Flexible BYOK Gemini Models:** Choose between **Gemini 3.5 Flash-Lite** (Fast · Default), **Gemini 3.8 Flash** (Balanced), and **Gemini Helium** (Advanced) with `LOW` thinking latency tuning and automatic fallback to Flash-Lite on `429`/`503`/timeout.
- **Socratic Coach & 1-Click Diff vs. Brute Force:** Read-only **Grab Editor Code** from Monaco, no-spoiler divergence pinpointing with 1-click **Load on Whiteboard**, plus Local & AI Big-O verification.
- **Retention & Interview Suite:** **10-Second Pattern Recognition Warmup**, **1-Click LeetCode Discuss Markdown Export**, Weak-Pattern & Mistake Post-Mortem Radar, **30-Second Cold Recall Flashcard Quiz**, personalized **Pre-Submit Trap Checklist**, **Mock Interview Replay Scorecard**, and **Custom User Cheat-Sheets** with full workspace JSON backup.

## Install Locally (Chrome Developer Mode)

1. Download and extract `leethelp-v3.6.6.zip` from the [Releases](https://github.com/AvishekxD/LeetHelp-2.0/releases) page (or clone this repo).
2. Open `chrome://extensions` in Chrome and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Open any problem on `https://leetcode.com/problems/*`, hard-refresh once (`Ctrl+Shift+R`), and click the **LeetHelp** toolbar icon to open the Side Panel.

## Project Structure

```text
├── manifest.json          # Chrome Manifest V3 configuration (storage + sidePanel)
├── icons/                 # Extension icons (16, 48, 128 px)
├── assets/                # Chrome Web Store & README promo graphics
└── src/
    ├── background.js      # MV3 service worker: Gemini API, AbortController, fallback & cache
    ├── shared.js          # Model catalog, 35 languages, complexity/overflow radar & cheat-sheets
    ├── content.js         # Native LeetCode pills, prose formatter, sanitizer & Blind Mode
    ├── content.css        # Scoped Dark/Light native LeetCode & Whiteboard styles
    ├── whiteboard.js      # Offline DSA Whiteboard Pro, JS Debugger & Graph/DP/BS Steppers
    ├── editor-bridge.js   # Strictly read-only MAIN-world Monaco code reader
    ├── sidepanel.html/css/js  # Side Panel Controls, Coach, Notes, Quiz & Cheat-Sheets
    └── options.html/css/js    # Settings, BYOK key validator, Quota Meter & Data Manager
```

## What's New in v3.6.6

- **Native LeetCode Problem Formatting:** Restored Tailwind-proof bullet lists & numbered lists, left-bar `.example-block` containers, monospace `Input:`/`Output:` styling, clean `<code>`/`<sup>` spacing, and left-bar ELI5 walkthroughs.
- **Gemini Helium & Smarter Fallback:** Upgraded advanced tier to `gemini-helium` (with automatic migration from `gemini-4-hydrogen`), tuned `thinkingLevel: "LOW"` for faster responses, retried once on `503` before fallback, and surfaced explicit fallback reasons (`503 Busy`, `429 Quota`, `Timeout`) in UI badges.
- **API & Loop Hardening:** Added per-tab `AbortController` request cancellation, model-scoped caching, strict thinking-token filtering, truncation cache guards, `Retry-After` backoff, visibility-aware multi-tab syncing, iterative Douglas-Peucker auto-shape recognition, and background-tab rAF/polling pauses.

See [CHANGELOG.md](CHANGELOG.md) for full release history.

## Privacy

Read the full [Privacy Policy](PRIVACY.md).

## Support

Built by [AvishekxD](https://github.com/AvishekxD/LeetHelp-2.0). Optional voluntary support on [Ko-fi](https://ko-fi.com/avishekk_).

## License

[MIT](LICENSE)
