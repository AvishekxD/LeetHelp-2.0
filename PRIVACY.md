# Privacy Policy — LeetHelp

**Last Updated:** December 26, 2026

LeetHelp is a local-first Chrome extension designed for studying on LeetCode. We collect **zero personal data** and operate **zero backend servers**.

## 1. Data Stored Locally on Your Device
All extension data is stored strictly inside Chrome's local storage (`chrome.storage.local`) and never transmitted to the developer:
- Display, language, model & whiteboard preferences
- Optional user-supplied Google Gemini API key (BYOK)
- Local translation/hint cache (30-day TTL, indexed per model/language/tone)
- Local DSA whiteboards, intuition notes, spaced-repetition schedules, mistake tags, review streaks, and custom cheat-sheets

You can inspect, export, or delete any item at any time from **LeetHelp -> Settings -> Data Manager**.

## 2. Optional Third-Party AI Requests (Google Gemini API)
Offline features (DSA Whiteboard, Offline JS Step-Debugger, Complexity & Overflow Radar, Pattern Warmup, Pacing Timer, Blind Mode, Notes, Cold Recall Quiz, and Cheat-Sheets) make **zero network requests**.

If you choose to configure your own Google AI Studio API key and trigger an AI mode (Translate, ELI5, Dry-Run, Hints, Edge Cases, Highlight-to-Explain, Socratic Coach, Diff Dry-Run, Code Visual Trace, or Coach Sketch), LeetHelp sends only the active problem text, optional code snippet, or whiteboard snapshot directly over HTTPS from your browser to `https://generativelanguage.googleapis.com`. Requests are governed by Google's Gemini API Terms of Service.

LeetHelp's use of information received from LeetCode pages adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements.

## 3. Read-Only LeetCode Page Access
- LeetHelp runs only on `https://leetcode.com/*`.
- Its `MAIN`-world helper (`src/editor-bridge.js`) is strictly read-only and only reads the active Monaco editor buffer when you explicitly click **Grab Editor Code** (or open Code Visual Trace / Copy Discuss MD).
- LeetHelp never reads cookies, authentication tokens, or account credentials, and never submits or modifies code on your behalf.

## 4. Zero Analytics & Zero Tracking
LeetHelp contains no analytics SDKs, no telemetry beacons, no ads, and no remote code execution.

## 5. Contact
Questions or issues: open an issue at [github.com/AvishekxD/LeetHelp-2.0](https://github.com/AvishekxD/LeetHelp-2.0/issues).