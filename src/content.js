(function () {
  "use strict";

  const S = globalThis.LEETHELP_SHARED;
  const WB = globalThis.LEETHELP_WHITEBOARD;

  const PROBLEM_SELECTORS = [
    'div[data-track-load="description_content"]',
    ".elfjS",
    ".content__u3I1.question-content__JfgR",
    ".description__2b0c",
    ".question-description"
  ];

  const ALLOWED_TAGS = new Set([
    "P", "DIV", "SPAN", "STRONG", "B", "EM", "I", "U",
    "CODE", "PRE", "UL", "OL", "LI",
    "TABLE", "THEAD", "TBODY", "TR", "TH", "TD",
    "H1", "H2", "H3", "H4", "H5", "H6",
    "BLOCKQUOTE", "BR", "HR", "SUP", "SUB", "IMG", "A"
  ]);

  const DROP_CONTENT_TAGS = new Set([
    "SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "SVG", "FORM", "INPUT", "BUTTON", "TEXTAREA", "NOSCRIPT"
  ]);

  let settings = { ...S.DEFAULT_SETTINGS };
  let activeSlug = null;
  let activeMode = S.DEFAULT_SETTINGS.defaultMode;
  let isPanelOpen = false;
  let isLoading = false;
  let currentProblemEl = null;
  let resultsByKey = Object.create(null);
  let decodedComplexity = null;
  let decodedOverflow = null;
  let decodedWarmup = null;
  let hintsRevealedCount = 0;
  let currentDomSig = null;
  let lastRawSig = null;
  let staleDomSig = null;
  let scanTimer = null;
  let requestSeq = 0;
  let inFlightMemKey = null;
  let pendingAutoRefresh = false;
  let snippetCache = Object.create(null);
  let snippetReqSeq = 0;
  let snippetInFlightKey = null;
  let lastBroadcastTheme = null;

  function abortBackgroundAction(targetAction) {
    try {
      chrome.runtime.sendMessage({ action: "abortAction", targetAction }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_) {}
  }

  function getProblemSlug() {
    const match = window.location.pathname.match(/^\/problems\/([^/?#]+)/);
    return match ? match[1] : null;
  }

  function isDescriptionSubroute() {
    return /^\/problems\/[^/?#]+(?:\/description)?\/?$/i.test(window.location.pathname);
  }

  function detectTheme() {
    const html = document.documentElement;
    if (html.classList.contains("dark") || html.getAttribute("data-theme") === "dark") {
      return "dark";
    }
    if (html.classList.contains("light") || html.getAttribute("data-theme") === "light") {
      return "light";
    }
    try {
      const bg = window.getComputedStyle(document.body).backgroundColor;
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
        return lum < 0.5 ? "dark" : "light";
      }
    } catch (_) {
      // Fallback dark
    }
    return "dark";
  }

  function applyThemeToNodes() {
    const theme = detectTheme();
    [
      "leethelp-trigger-btn",
      "leethelp-complexity-pill",
      "leethelp-overflow-pill",
      "leethelp-board-pill",
      "leethelp-blind-pill",
      "leethelp-complexity-popover",
      "leethelp-overflow-popover",
      "leethelp-sel-trigger",
      "leethelp-sel-popover",
      "leethelp-panel",
      "leethelp-fallback-bar"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute("data-lh-theme", theme);
    });

    if (WB && WB.setTheme) WB.setTheme(theme);

    if (theme !== lastBroadcastTheme) {
      lastBroadcastTheme = theme;
      chrome.storage.local.set({ lastKnownTheme: theme });
      notifySidePanel();
    }
  }

  function createTranslateSvg(className) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);

    const p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M7 8L3 12L7 16");
    p1.setAttribute("stroke", "currentColor");
    p1.setAttribute("stroke-width", "2");
    p1.setAttribute("stroke-linecap", "round");
    p1.setAttribute("stroke-linejoin", "round");

    const p2 = document.createElementNS(ns, "path");
    p2.setAttribute("d", "M17 8L21 12L17 16");
    p2.setAttribute("stroke", "currentColor");
    p2.setAttribute("stroke-width", "2");
    p2.setAttribute("stroke-linecap", "round");
    p2.setAttribute("stroke-linejoin", "round");

    const spark = document.createElementNS(ns, "path");
    spark.setAttribute("d", "M12 7L13 11L16 12L13 13L12 17L11 13L8 12L11 11L12 7Z");
    spark.setAttribute("fill", "currentColor");

    svg.appendChild(p1);
    svg.appendChild(p2);
    svg.appendChild(spark);
    return svg;
  }

  function createGaugeSvg(className) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);

    const arc = document.createElementNS(ns, "path");
    arc.setAttribute("d", "M4 17a8 8 0 1 1 16 0");
    arc.setAttribute("stroke", "currentColor");
    arc.setAttribute("stroke-width", "2");
    arc.setAttribute("stroke-linecap", "round");

    const needle = document.createElementNS(ns, "path");
    needle.setAttribute("d", "M12 15l4-5");
    needle.setAttribute("stroke", "currentColor");
    needle.setAttribute("stroke-width", "2");
    needle.setAttribute("stroke-linecap", "round");

    svg.appendChild(arc);
    svg.appendChild(needle);
    return svg;
  }


  function createBoardSvg(className) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);

    const frame = document.createElementNS(ns, "rect");
    frame.setAttribute("x", "3");
    frame.setAttribute("y", "4");
    frame.setAttribute("width", "18");
    frame.setAttribute("height", "13");
    frame.setAttribute("rx", "2");
    frame.setAttribute("stroke", "currentColor");
    frame.setAttribute("stroke-width", "2");

    const pen = document.createElementNS(ns, "path");
    pen.setAttribute("d", "M8 12l2.5-2.5L13 12l3-3");
    pen.setAttribute("stroke", "currentColor");
    pen.setAttribute("stroke-width", "1.8");
    pen.setAttribute("stroke-linecap", "round");
    pen.setAttribute("stroke-linejoin", "round");

    const leg1 = document.createElementNS(ns, "path");
    leg1.setAttribute("d", "M9 20l2-3M15 20l-2-3");
    leg1.setAttribute("stroke", "currentColor");
    leg1.setAttribute("stroke-width", "1.8");
    leg1.setAttribute("stroke-linecap", "round");

    svg.appendChild(frame);
    svg.appendChild(pen);
    svg.appendChild(leg1);
    return svg;
  }

  function updateBoardPillState() {
    const bp = document.getElementById("leethelp-board-pill");
    if (!bp) return;
    bp.classList.toggle("lh-btn-active", Boolean(WB && WB.isOpen()));
  }

  function requestEditorCodeFromPage() {
    return new Promise((resolve) => {
      const reqId = `ed_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      let settled = false;

      const finish = (res) => {
        if (settled) return;
        settled = true;
        window.removeEventListener("message", onMsg);
        clearTimeout(timer);
        if (res && res.ok && res.code && res.code.trim()) {
          resolve({ ok: true, code: res.code, language: res.language || "" });
          return;
        }
        // Fallback DOM scan if MAIN bridge didn't mount yet (scan per .monaco-editor so widgets never interleave)
        try {
          const editors = document.querySelectorAll(".monaco-editor");
          let bestDom = null;
          for (const ed of editors) {
            const rect = ed.getBoundingClientRect();
            if (rect.width <= 20 || rect.height <= 20) continue;
            const lineEls = ed.querySelectorAll(".view-lines .view-line");
            if (lineEls.length === 0) continue;
            const rows = Array.from(lineEls).map((el) => ({
              top: parseFloat(el.style.top || "0") || 0,
              text: (el.textContent || "").replace(/\u00a0/g, " ")
            }));
            rows.sort((a, b) => a.top - b.top);
            const joined = rows.map((r) => r.text).join("\n").replace(/^(?:[ \t]*\n)+/, "").trimEnd();
            if (joined.trim().length < 6) continue;
            const focused = Boolean(document.activeElement && ed.contains(document.activeElement));
            const score = (focused ? 10000 : 0) + Math.min((rect.width * rect.height) / 100, 4000) + Math.min(joined.length, 2000);
            if (!bestDom || score > bestDom.score) {
              bestDom = { code: joined, score };
            }
          }
          if (bestDom) {
            resolve({ ok: true, code: bestDom.code, language: "" });
            return;
          }
        } catch (_) {}
        resolve({ ok: false, message: "No code found in LeetCode's editor yet. Type or paste code in the editor first." });
      };

      const onMsg = (event) => {
        if (
          event.source !== window ||
          event.origin !== window.location.origin ||
          !event.data ||
          event.data.type !== "LEETHELP_EDITOR_CODE_RES" ||
          event.data.reqId !== reqId
        ) {
          return;
        }
        finish(event.data);
      };

      const timer = setTimeout(() => finish(null), 650);
      window.addEventListener("message", onMsg);
      window.postMessage({ type: "LEETHELP_GET_EDITOR_CODE", reqId }, window.location.origin);
    });
  }

  globalThis.LEETHELP_GRAB_EDITOR_CODE = requestEditorCodeFromPage;

  function toggleWhiteboard() {
    if (!WB) return;
    const slug = getProblemSlug();
    if (!slug) return;
    const container = findProblemContainer();
    const plainText = container ? extractNormalizedTextForDecoder(container).trim() : "";
    WB.toggle({
      slug,
      title: getProblemTitle(slug),
      plainText,
      theme: detectTheme(),
      onStateChange: () => {
        updateBoardPillState();
        notifySidePanel();
      }
    });
    updateBoardPillState();
    notifySidePanel();
  }

  function findProblemContainer() {
    if (!isDescriptionSubroute()) return null;
    for (const selector of PROBLEM_SELECTORS) {
      const el = document.querySelector(selector);
      if (el && !el.closest("[data-leethelp]") && el.innerText.trim().length > 40) {
        return el;
      }
    }
    return null;
  }

  function getProblemTitle(slug) {
    const titleLink = document.querySelector('div.text-title-large a, a[href*="/problems/"].no-underline');
    if (titleLink && titleLink.textContent.trim().length > 2) {
      return titleLink.textContent.trim();
    }
    const docTitle = document.title.replace(/\s*-\s*LeetCode\s*$/i, "").trim();
    if (docTitle && !/^leetcode$/i.test(docTitle)) {
      return docTitle;
    }
    return slug ? slug.replace(/-/g, " ") : "LeetCode Problem";
  }

  function extractNormalizedTextForDecoder(container) {
    const clone = container.cloneNode(true);
    clone.querySelectorAll("[data-leethelp]").forEach((n) => n.remove());
    // Convert 10<sup>9</sup> -> 10^9 so innerText doesn't flatten to "109"
    clone.querySelectorAll("sup").forEach((sup) => {
      const txt = (sup.textContent || "").trim();
      if (txt) {
        sup.replaceWith(document.createTextNode(`^${txt}`));
      }
    });
    // Ensure list items & paragraphs break onto separate lines cleanly
    clone.querySelectorAll("li, p, br").forEach((el) => {
      el.appendChild(document.createTextNode("\n"));
    });
    return (clone.textContent || "").replace(/\r/g, "");
  }

  function extractProblemPayload(container) {
    const clone = container.cloneNode(true);
    clone.querySelectorAll("[data-leethelp]").forEach((n) => n.remove());
    return {
      html: clone.innerHTML,
      plainText: extractNormalizedTextForDecoder(container).trim()
    };
  }

  function buildPageState() {
    const slug = getProblemSlug();
    return {
      ok: true,
      isProblemPage: Boolean(slug),
      slug,
      title: slug ? getProblemTitle(slug) : null,
      isPanelOpen,
      isLoading,
      activeMode,
      displayMode: settings.displayMode,
      selectedLanguage: settings.selectedLanguage,
      blindMode: Boolean(settings.blindMode),
      isBoardOpen: Boolean(WB && WB.isOpen()),
      complexity: decodedComplexity,
      overflow: decodedOverflow,
      warmup: decodedWarmup,
      hintsUsed: hintsRevealedCount,
      theme: detectTheme()
    };
  }

  function notifySidePanel() {
    try {
      chrome.runtime.sendMessage({ action: "pageStateUpdated", state: buildPageState() }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_) {
      // Side panel may not be open
    }
  }

  // ---- Strict DOMParser HTML Sanitizer ----
  function isSafeUrl(url, allowRelative) {
    if (!url) return false;
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) return true;
    if (allowRelative && trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
    return false;
  }

  function sanitizeNode(node, doc) {
    if (node.nodeType === Node.TEXT_NODE) {
      return doc.createTextNode(node.nodeValue || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const tag = node.tagName.toUpperCase();
    if (DROP_CONTENT_TAGS.has(tag)) {
      return null;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      const frag = doc.createDocumentFragment();
      for (const child of node.childNodes) {
        const cleanChild = sanitizeNode(child, doc);
        if (cleanChild) frag.appendChild(cleanChild);
      }
      return frag;
    }

    const el = doc.createElement(tag.toLowerCase());

    // Preserve strictly allowlisted LeetCode semantic formatting classes (mapped to scoped lh-* classes)
    const rawClass = node.getAttribute("class") || "";
    if (rawClass) {
      const clsTokens = rawClass.split(/\s+/);
      if (tag === "DIV" && (clsTokens.includes("example-block") || clsTokens.includes("lh-example-block"))) {
        el.classList.add("lh-example-block");
      }
      if (tag === "SPAN" && (clsTokens.includes("example-io") || clsTokens.includes("lh-example-io"))) {
        el.classList.add("lh-example-io");
      }
      if ((tag === "STRONG" || tag === "B") && (clsTokens.includes("example") || clsTokens.includes("lh-example-title"))) {
        el.classList.add("lh-example-title");
      }
    }

    if (tag === "IMG") {
      const src = node.getAttribute("src");
      if (!isSafeUrl(src, true)) return null;
      el.setAttribute("src", src.trim());
      const alt = node.getAttribute("alt");
      if (alt) el.setAttribute("alt", alt);
      const w = node.getAttribute("width");
      const h = node.getAttribute("height");
      if (w && /^\d+$/.test(w)) el.setAttribute("width", w);
      if (h && /^\d+$/.test(h)) el.setAttribute("height", h);
      return el;
    }

    if (tag === "A") {
      const href = node.getAttribute("href");
      if (isSafeUrl(href, false)) {
        el.setAttribute("href", href.trim());
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    }

    if (tag === "TD" || tag === "TH") {
      const cs = node.getAttribute("colspan");
      const rs = node.getAttribute("rowspan");
      if (cs && /^\d+$/.test(cs)) el.setAttribute("colspan", cs);
      if (rs && /^\d+$/.test(rs)) el.setAttribute("rowspan", rs);
    }

    for (const child of node.childNodes) {
      const cleanChild = sanitizeNode(child, doc);
      if (cleanChild) el.appendChild(cleanChild);
    }

    return el;
  }

  function enhanceLeetCodeFormatting(rootEl, mode) {
    // 1. Remove empty whitespace-only spacer paragraphs (e.g. LeetCode's <p>&nbsp;</p>) so CSS margins stay uniform
    Array.from(rootEl.children).forEach((child) => {
      if (
        child.tagName === "P" &&
        !child.querySelector("img") &&
        (child.textContent || "").replace(/\u00a0/g, "").trim() === ""
      ) {
        child.remove();
      }
    });

    const isSectionHeadingEl = (el) => {
      if (!el || el.tagName !== "P") return false;
      if (el.querySelector(".lh-example-title")) return true;
      const t = (el.textContent || "").trim();
      return /^(?:Example\s*\d*|Constraints|Follow[\s-]*up)\s*:?$/i.test(t);
    };

    const isInputParaEl = (el) => {
      if (!el || el.tagName !== "P") return false;
      return /^Input\s*:/i.test((el.textContent || "").trim());
    };

    // 2. Mark Example N: / Constraints: / Follow-up: headings for LeetCode spacing rhythm
    Array.from(rootEl.children).forEach((child) => {
      if (isSectionHeadingEl(child)) {
        child.classList.add("lh-section-heading");
      }
    });

    // 3. Auto-wrap unwrapped Input:/Output:/Explanation: sequences into native .lh-example-block
    if (mode === "translate") {
      const children = Array.from(rootEl.children);
      let i = 0;
      while (i < children.length) {
        const el = children[i];
        if (isInputParaEl(el)) {
          const wrapper = document.createElement("div");
          wrapper.className = "lh-example-block";
          el.parentNode.insertBefore(wrapper, el);
          let j = i;
          while (j < children.length) {
            const cur = children[j];
            if (
              j > i &&
              (isSectionHeadingEl(cur) ||
                isInputParaEl(cur) ||
                cur.tagName === "H4" ||
                cur.tagName === "HR" ||
                cur.tagName === "PRE" ||
                cur.classList.contains("lh-example-block"))
            ) {
              break;
            }
            wrapper.appendChild(cur);
            j++;
          }
          i = j;
        } else {
          i++;
        }
      }
    }

    // 4. Ensure Input:/Output: values inside .lh-example-block render in crisp monospace (.lh-example-io)
    rootEl.querySelectorAll(".lh-example-block > p").forEach((p) => {
      const firstEl = p.firstElementChild;
      if (!firstEl || (firstEl.tagName !== "STRONG" && firstEl.tagName !== "B")) return;
      if (!/^(?:Input|Output)\s*:$/i.test((firstEl.textContent || "").trim())) return;
      if (p.querySelector(".lh-example-io, code")) return;

      const restNodes = [];
      let cur = firstEl.nextSibling;
      while (cur) {
        const next = cur.nextSibling;
        restNodes.push(cur);
        cur = next;
      }
      const hasVal = restNodes.some((n) => (n.textContent || "").trim().length > 0);
      if (!hasVal) return;

      // Keep a single leading space outside the monospace span
      if (restNodes[0] && restNodes[0].nodeType === Node.TEXT_NODE && /^\s+/.test(restNodes[0].nodeValue)) {
        restNodes[0].nodeValue = restNodes[0].nodeValue.replace(/^\s+/, "");
      }
      p.appendChild(document.createTextNode(" "));
      const ioSpan = document.createElement("span");
      ioSpan.className = "lh-example-io";
      restNodes.forEach((n) => ioSpan.appendChild(n));
      p.appendChild(ioSpan);
    });
  }

  function sanitizeHtmlToFragment(rawHtml) {
    const parser = new DOMParser();
    const parsed = parser.parseFromString(rawHtml || "", "text/html");
    const frag = document.createDocumentFragment();
    for (const child of parsed.body.childNodes) {
      const clean = sanitizeNode(child, document);
      if (clean) frag.appendChild(clean);
    }
    return frag;
  }

  function appendFormattedInlineText(container, text) {
    const parts = String(text || "").split(/(`[^`]+`)/g);
    parts.forEach((part) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        const code = document.createElement("code");
        code.textContent = part.slice(1, -1);
        container.appendChild(code);
      } else if (part) {
        container.appendChild(document.createTextNode(part));
      }
    });
  }

  // ---- Blind Practice Mode (Pure Local CSS / DOM Tagging) ----
  function restoreBlindHiddenNodes() {
    document.querySelectorAll("[data-lh-blind-hidden]").forEach((el) => {
      el.classList.remove("lh-blind-hidden");
      el.removeAttribute("data-lh-blind-hidden");
    });
  }

  function markBlindHidden(el) {
    if (!el || el.closest("[data-leethelp]")) return;
    el.setAttribute("data-lh-blind-hidden", "true");
    el.classList.add("lh-blind-hidden");
  }

  function applyBlindMode() {
    if (!settings.blindMode || !getProblemSlug()) {
      restoreBlindHiddenNodes();
      const blindPill = document.getElementById("leethelp-blind-pill");
      if (blindPill) blindPill.remove();
      return;
    }

    // 1. Hide Difficulty pill (Easy / Medium / Hard)
    document.querySelectorAll('div[class*="text-difficulty-"]').forEach((el) => markBlindHidden(el));

    // 2. Hide top pill row spoilers (Topics, Companies, Hint)
    const pillRow = findPillRow();
    if (pillRow) {
      Array.from(pillRow.children).forEach((child) => {
        if (child.hasAttribute("data-leethelp")) return;
        const txt = (child.textContent || "").trim().toLowerCase();
        if (
          txt === "topics" ||
          txt === "companies" ||
          txt === "hint" ||
          txt === "hints" ||
          txt === "easy" ||
          txt === "medium" ||
          txt === "hard"
        ) {
          markBlindHidden(child);
        }
      });
    }

    // 3. Hide bottom spoiler accordion rows (Topics, Similar Questions, Hint 1/2/3)
    const descContainer = findProblemContainer();
    const scrollRoot = descContainer ? descContainer.parentElement?.parentElement : null;
    if (scrollRoot) {
      scrollRoot.querySelectorAll("div.flex.cursor-pointer, div[class*='cursor-pointer']").forEach((row) => {
        if (row.closest("[data-leethelp]")) return;
        const txt = (row.textContent || "").trim();
        if (/^(Topics|Similar Questions|Hint\s*\d*)$/i.test(txt)) {
          const wrapper = row.closest("div.flex.flex-col") || row;
          if (wrapper && !wrapper.contains(descContainer)) {
            markBlindHidden(wrapper);
          } else {
            markBlindHidden(row);
          }
        }
      });
    }
  }

  // ---- Complexity Decoder Pill & Popover ----
  function closeComplexityPopover() {
    const existing = document.getElementById("leethelp-complexity-popover");
    if (existing) existing.remove();
    const pill = document.getElementById("leethelp-complexity-pill");
    if (pill) pill.classList.remove("lh-btn-active");
    const ovPop = document.getElementById("leethelp-overflow-popover");
    if (ovPop) ovPop.remove();
    const ovPill = document.getElementById("leethelp-overflow-pill");
    if (ovPill) ovPill.classList.remove("lh-btn-active");
  }

  function toggleOverflowPopover(pillEl) {
    const existing = document.getElementById("leethelp-overflow-popover");
    if (existing) {
      closeComplexityPopover();
      return;
    }
    closeComplexityPopover();
    if (!decodedOverflow) return;

    pillEl.classList.add("lh-btn-active");
    const pop = document.createElement("div");
    pop.id = "leethelp-overflow-popover";
    pop.setAttribute("data-leethelp", "true");
    pop.setAttribute("data-lh-theme", detectTheme());

    const head = document.createElement("div");
    head.className = "lh-pop-head";
    const title = document.createElement("span");
    title.className = "lh-pop-title";
    title.textContent = "Constraint Overflow Radar (Zero-API Local)";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lh-pop-close";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", closeComplexityPopover);
    head.appendChild(title);
    head.appendChild(closeBtn);
    pop.appendChild(head);

    decodedOverflow.warnings.forEach((w) => {
      const box = document.createElement("div");
      box.className = "lh-pop-constraint";
      const strong = document.createElement("strong");
      strong.textContent = `${w.tag}: `;
      box.appendChild(strong);
      box.appendChild(document.createTextNode(w.detail));
      pop.appendChild(box);
    });

    const tip = document.createElement("div");
    tip.className = "lh-pop-note";
    tip.style.marginBottom = "0";
    tip.textContent = "Python has arbitrary-precision ints, while C++ (long long), Java (long), and JS (BigInt > 2^53) need explicit widening.";
    pop.appendChild(tip);

    document.body.appendChild(pop);
    const rect = pillEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - popRect.width - 12));
    const top = Math.min(rect.bottom + 8, window.innerHeight - popRect.height - 12);
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(12, top)}px`;
  }

  function toggleComplexityPopover(pillEl) {
    const existing = document.getElementById("leethelp-complexity-popover");
    if (existing) {
      closeComplexityPopover();
      return;
    }
    if (!decodedComplexity) return;

    pillEl.classList.add("lh-btn-active");
    const pop = document.createElement("div");
    pop.id = "leethelp-complexity-popover";
    pop.setAttribute("data-leethelp", "true");
    pop.setAttribute("data-lh-theme", detectTheme());

    const head = document.createElement("div");
    head.className = "lh-pop-head";

    const title = document.createElement("span");
    title.className = "lh-pop-title";
    title.textContent = "Constraint → Complexity Decoder (Local)";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lh-pop-close";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", closeComplexityPopover);

    head.appendChild(title);
    head.appendChild(closeBtn);

    const target = document.createElement("div");
    target.className = "lh-pop-target";
    target.textContent = `Target: ${decodedComplexity.target}`;

    const constraint = document.createElement("div");
    constraint.className = "lh-pop-constraint";
    constraint.textContent = `Detected: ${decodedComplexity.matchedLine}`;

    const note = document.createElement("div");
    note.className = "lh-pop-note";
    note.textContent = decodedComplexity.note;

    const chips = document.createElement("div");
    chips.className = "lh-chip-row";
    decodedComplexity.patterns.forEach((p) => {
      const chip = document.createElement("span");
      chip.className = "lh-chip";
      chip.textContent = p;
      chips.appendChild(chip);
    });

    pop.appendChild(head);
    pop.appendChild(target);
    pop.appendChild(constraint);
    pop.appendChild(note);
    pop.appendChild(chips);

    document.body.appendChild(pop);

    // Position right below the pill, clamped to viewport
    const rect = pillEl.getBoundingClientRect();
    const popRect = pop.getBoundingClientRect();
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - popRect.width - 12));
    const top = Math.min(rect.bottom + 8, window.innerHeight - popRect.height - 12);
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(12, top)}px`;
  }

  // ---- Highlight-to-Explain Micro-Clarifier ----
  function dismissSelectionUi() {
    const trig = document.getElementById("leethelp-sel-trigger");
    if (trig) trig.remove();
    const pop = document.getElementById("leethelp-sel-popover");
    if (pop) {
      pop.remove();
      if (snippetInFlightKey) {
        snippetReqSeq++;
        snippetInFlightKey = null;
        abortBackgroundAction("explainSnippet");
      }
    }
  }

  function isNodeInsideReadableProblem(node) {
    const el = node && node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
    if (!el || !el.closest) return false;
    if (el.closest("#leethelp-sel-popover, #leethelp-sel-trigger, #leethelp-complexity-popover")) return false;
    if (el.closest(".monaco-editor, input, textarea")) return false;
    const panel = document.getElementById("leethelp-panel");
    if (panel && panel.contains(el)) return true;
    const container = findProblemContainer();
    if (container && container.contains(el)) return true;
    return false;
  }

  function openSnippetPopover(snippet, anchorRect) {
    const slug = getProblemSlug();
    const cacheKey = `${slug || ""}__${settings.selectedLanguage}__${settings.tonePreset || "concise"}__${settings.selectedModel}__${snippet}`;
    if (snippetInFlightKey === cacheKey && document.getElementById("leethelp-sel-popover")) {
      return;
    }
    dismissSelectionUi();

    const pop = document.createElement("div");
    pop.id = "leethelp-sel-popover";
    pop.setAttribute("data-leethelp", "true");
    pop.setAttribute("data-lh-theme", detectTheme());

    const head = document.createElement("div");
    head.className = "lh-pop-head";

    const title = document.createElement("span");
    title.className = "lh-pop-title";
    title.textContent = `LeetHelp · Clarify (${settings.selectedLanguage})`;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lh-pop-close";
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", dismissSelectionUi);

    head.appendChild(title);
    head.appendChild(closeBtn);

    const quote = document.createElement("div");
    quote.className = "lh-sel-quote";
    quote.textContent = `"${snippet.length > 120 ? snippet.slice(0, 120) + "…" : snippet}"`;

    const body = document.createElement("div");
    body.className = "lh-sel-answer";

    const loadingBox = document.createElement("div");
    loadingBox.className = "lh-loading-box";
    ["lh-w-90", "lh-w-75", "lh-w-60"].forEach((cls) => {
      const line = document.createElement("div");
      line.className = `lh-skeleton-line ${cls}`;
      loadingBox.appendChild(line);
    });
    body.appendChild(loadingBox);

    pop.appendChild(head);
    pop.appendChild(quote);
    pop.appendChild(body);
    document.body.appendChild(pop);

    // Position near selection, clamped cleanly
    const popRect = pop.getBoundingClientRect();
    let left = anchorRect.left + anchorRect.width / 2 - popRect.width / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - popRect.width - 12));
    let top = anchorRect.bottom + 10;
    if (top + popRect.height > window.innerHeight - 12) {
      top = Math.max(12, anchorRect.top - popRect.height - 10);
    }
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;

    if (snippetCache[cacheKey]) {
      body.textContent = "";
      appendFormattedInlineText(body, snippetCache[cacheKey]);
      return;
    }

    const container = findProblemContainer();
    const contextText = container ? extractNormalizedTextForDecoder(container).slice(0, 1200) : "";
    const mySnippetSeq = ++snippetReqSeq;
    snippetInFlightKey = cacheKey;

    chrome.runtime.sendMessage(
      {
        action: "explainSnippet",
        title: getProblemTitle(slug),
        snippet,
        contextText
      },
      (res) => {
        if (snippetInFlightKey === cacheKey) snippetInFlightKey = null;
        if (mySnippetSeq !== snippetReqSeq || !pop.isConnected || slug !== getProblemSlug()) return;
        if (res && res.code === "ABORTED") return;
        body.textContent = "";
        if (chrome.runtime.lastError || !res || !res.ok) {
          const msg = document.createElement("div");
          msg.textContent = res?.message || "Could not explain snippet. Check your API key in Settings.";
          body.appendChild(msg);
          if (res?.code === "MISSING_KEY" || res?.code === "INVALID_KEY") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "lh-primary-btn";
            btn.style.marginTop = "8px";
            btn.textContent = "Open Settings";
            btn.addEventListener("click", () => chrome.runtime.sendMessage({ action: "openOptions" }));
            body.appendChild(btn);
          }
          return;
        }
        const keys = Object.keys(snippetCache);
        if (keys.length >= 40) delete snippetCache[keys[0]];
        snippetCache[cacheKey] = res.text;
        appendFormattedInlineText(body, res.text);
      }
    );
  }

  document.addEventListener("mouseup", (e) => {
    if (!settings.enableHighlightExplain || !getProblemSlug() || !isDescriptionSubroute()) return;
    if (e.target && e.target.closest && e.target.closest("#leethelp-sel-trigger, #leethelp-sel-popover")) {
      return;
    }

    setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        const trig = document.getElementById("leethelp-sel-trigger");
        if (trig) trig.remove();
        return;
      }

      const text = sel.toString().trim().replace(/\s+/g, " ");
      if (text.length < 4 || text.length > 360) {
        const trig = document.getElementById("leethelp-sel-trigger");
        if (trig) trig.remove();
        return;
      }

      if (!isNodeInsideReadableProblem(sel.anchorNode) || !isNodeInsideReadableProblem(sel.focusNode)) {
        return;
      }

      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return;

      const oldTrig = document.getElementById("leethelp-sel-trigger");
      if (oldTrig) oldTrig.remove();

      const btn = document.createElement("button");
      btn.type = "button";
      btn.id = "leethelp-sel-trigger";
      btn.setAttribute("data-leethelp", "true");
      btn.setAttribute("data-lh-theme", detectTheme());
      btn.appendChild(createTranslateSvg(""));
      const lbl = document.createElement("span");
      lbl.textContent = "Explain";
      btn.appendChild(lbl);

      btn.addEventListener("mousedown", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
      });
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openSnippetPopover(text, rect);
      });

      document.body.appendChild(btn);
      const bRect = btn.getBoundingClientRect();
      const left = Math.max(10, Math.min(rect.left + rect.width / 2 - bRect.width / 2, window.innerWidth - bRect.width - 10));
      const top = Math.max(10, rect.top - bRect.height - 8);
      btn.style.left = `${left}px`;
      btn.style.top = `${top}px`;
    }, 15);
  });

  document.addEventListener("mousedown", (e) => {
    const t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest("#leethelp-complexity-popover, #leethelp-complexity-pill, #leethelp-overflow-popover, #leethelp-overflow-pill")) {
      closeComplexityPopover();
    }
    if (!t.closest("#leethelp-sel-trigger, #leethelp-sel-popover")) {
      dismissSelectionUi();
    }
  });

  // ---- Main Panel Rendering ----
  function syncOriginalVisibility() {
    const container = currentProblemEl && currentProblemEl.isConnected
      ? currentProblemEl
      : findProblemContainer();
    if (!container) return;
    currentProblemEl = container;

    const panel = document.getElementById("leethelp-panel");
    const shouldHideOriginal = isPanelOpen && settings.displayMode === "replace";
    container.classList.toggle("lh-hide-original", shouldHideOriginal);

    if (panel) {
      panel.classList.toggle("lh-panel-below", settings.displayMode === "below");
      panel.hidden = !isPanelOpen;
    }
  }

  function updateTriggerButton() {
    const btn = document.getElementById("leethelp-trigger-btn");
    if (!btn) return;

    btn.classList.toggle("lh-btn-active", isPanelOpen);
    btn.classList.toggle("lh-btn-loading", isLoading);
    btn.disabled = isLoading;

    let label = settings.selectedLanguage;
    if (isLoading) {
      label = activeMode === "hints"
        ? "Hints..."
        : activeMode === "eli5"
        ? "ELI5..."
        : activeMode === "dryrun"
        ? "Dry-Run..."
        : activeMode === "edgecases"
        ? "Edge Cases..."
        : "Translating...";
    } else if (isPanelOpen) {
      label = settings.displayMode === "replace" ? "Original" : "Hide LeetHelp";
    }

    const span = btn.querySelector(".lh-btn-label");
    if (span) span.textContent = label;
    btn.title = "LeetHelp · Toggle translation, ELI5, Dry-Run & Hints (Alt+L)";
  }

  function ensurePanelMounted() {
    const container = findProblemContainer();
    if (!container || !container.parentNode) return null;
    currentProblemEl = container;

    let panel = document.getElementById("leethelp-panel");
    if (panel && panel.parentNode === container.parentNode) {
      return panel;
    }
    if (panel) panel.remove();

    panel = document.createElement("section");
    panel.id = "leethelp-panel";
    panel.setAttribute("data-leethelp", "true");
    panel.setAttribute("data-lh-theme", detectTheme());
    panel.hidden = !isPanelOpen;

    const header = document.createElement("div");
    header.className = "lh-header";

    const headerLeft = document.createElement("div");
    headerLeft.className = "lh-header-left";

    const tabs = document.createElement("div");
    tabs.className = "lh-tabs";
    tabs.setAttribute("role", "tablist");

    [
      { id: "translate", label: settings.selectedLanguage },
      { id: "eli5", label: "ELI5" },
      { id: "dryrun", label: "Dry-Run" },
      { id: "hints", label: "Hints" },
      { id: "edgecases", label: "Edge Cases" }
    ].forEach((tab) => {
      const tabBtn = document.createElement("button");
      tabBtn.type = "button";
      tabBtn.className = "lh-tab-btn";
      tabBtn.dataset.mode = tab.id;
      tabBtn.textContent = tab.label;
      tabBtn.addEventListener("click", () => runMode(tab.id, false));
      tabs.appendChild(tabBtn);
    });
    headerLeft.appendChild(tabs);

    const actions = document.createElement("div");
    actions.className = "lh-header-actions";

    const displayBtn = document.createElement("button");
    displayBtn.type = "button";
    displayBtn.id = "lh-display-toggle";
    displayBtn.className = "lh-icon-btn";
    displayBtn.addEventListener("click", () => {
      const next = settings.displayMode === "replace" ? "below" : "replace";
      settings.displayMode = next;
      chrome.storage.local.set({ displayMode: next });
      updatePanelChrome();
      syncOriginalVisibility();
      updateTriggerButton();
      notifySidePanel();
    });

    const regenBtn = document.createElement("button");
    regenBtn.type = "button";
    regenBtn.id = "lh-regen-btn";
    regenBtn.className = "lh-icon-btn";
    regenBtn.textContent = "↻ Refresh";
    regenBtn.title = "Bypass cache and regenerate";
    regenBtn.addEventListener("click", () => runMode(activeMode, true));

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.id = "lh-close-btn";
    closeBtn.className = "lh-icon-btn";
    closeBtn.textContent = "Original";
    closeBtn.title = "Restore original view (Alt+L)";
    closeBtn.addEventListener("click", () => closePanel());

    actions.appendChild(displayBtn);
    actions.appendChild(regenBtn);
    actions.appendChild(closeBtn);

    header.appendChild(headerLeft);
    header.appendChild(actions);

    const body = document.createElement("div");
    body.className = "lh-body";
    body.id = "lh-panel-body";

    const footer = document.createElement("div");
    footer.className = "lh-footer";
    footer.id = "lh-panel-footer";

    panel.appendChild(header);
    panel.appendChild(body);
    panel.appendChild(footer);

    container.insertAdjacentElement("afterend", panel);
    updatePanelChrome();
    return panel;
  }

  function updatePanelChrome() {
    const panel = document.getElementById("leethelp-panel");
    if (!panel) return;

    panel.querySelectorAll(".lh-tab-btn").forEach((btn) => {
      const m = btn.dataset.mode;
      btn.classList.toggle("lh-tab-active", m === activeMode);
      if (m === "translate") {
        btn.textContent = settings.selectedLanguage;
      }
    });

    const displayBtn = document.getElementById("lh-display-toggle");
    if (displayBtn) {
      displayBtn.textContent = settings.displayMode === "replace" ? "Split Below" : "Replace View";
      displayBtn.title = "Switch between Replace Original and Show Below Original";
    }

    const regenBtn = document.getElementById("lh-regen-btn");
    if (regenBtn) {
      regenBtn.disabled = isLoading;
    }

    const closeBtn = document.getElementById("lh-close-btn");
    if (closeBtn) {
      closeBtn.textContent = settings.displayMode === "replace" ? "Original" : "Hide";
    }
  }

  function renderLoading(mode) {
    const body = document.getElementById("lh-panel-body");
    const footer = document.getElementById("lh-panel-footer");
    if (!body) return;
    body.textContent = "";

    const box = document.createElement("div");
    box.className = "lh-loading-box";

    const label = document.createElement("div");
    label.className = "lh-loading-label";
    label.textContent = mode === "hints"
      ? `Generating 3 progressive no-spoiler hints (${settings.selectedLanguage})...`
      : mode === "eli5"
      ? `Building ELI5 breakdown (${settings.selectedLanguage})...`
      : mode === "dryrun"
      ? `Tracing Example 1 step-by-step (${settings.selectedLanguage})...`
      : mode === "edgecases"
      ? `Crafting constraint-valid edge-case inputs (${settings.selectedLanguage})...`
      : `Translating problem into ${settings.selectedLanguage}...`;
    box.appendChild(label);

    ["lh-w-90", "lh-w-75", "lh-w-90", "lh-w-60"].forEach((cls) => {
      const line = document.createElement("div");
      line.className = `lh-skeleton-line ${cls}`;
      box.appendChild(line);
    });

    body.appendChild(box);
    if (footer) footer.textContent = "";
  }

  function renderAlert(res) {
    const body = document.getElementById("lh-panel-body");
    const footer = document.getElementById("lh-panel-footer");
    if (!body) return;
    body.textContent = "";

    const isSetup = res.code === "MISSING_KEY" || res.code === "INVALID_KEY";
    const card = document.createElement("div");
    card.className = isSetup ? "lh-alert lh-alert-setup" : "lh-alert";

    const title = document.createElement("div");
    title.className = "lh-alert-title";
    title.textContent = res.code === "MISSING_KEY"
      ? "Set up your free Gemini API key"
      : res.code === "INVALID_KEY"
      ? "Gemini API key needs attention"
      : res.code === "QUOTA_DAILY"
      ? "Daily free-tier quota reached"
      : "Could not process problem";

    const msg = document.createElement("div");
    msg.className = "lh-alert-msg";
    msg.textContent = res.message || "An unexpected error occurred.";

    const actions = document.createElement("div");
    actions.className = "lh-alert-actions";

    if (isSetup || res.code === "QUOTA_DAILY") {
      const settingsBtn = document.createElement("button");
      settingsBtn.type = "button";
      settingsBtn.className = "lh-primary-btn";
      settingsBtn.textContent = isSetup ? "Open Settings" : "Switch Model";
      settingsBtn.addEventListener("click", () => {
        chrome.runtime.sendMessage({ action: "openOptions" });
      });
      actions.appendChild(settingsBtn);
    }

    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "lh-icon-btn";
    retryBtn.textContent = "↻ Retry";
    retryBtn.addEventListener("click", () => runMode(activeMode, true));
    actions.appendChild(retryBtn);

    card.appendChild(title);
    card.appendChild(msg);
    card.appendChild(actions);
    body.appendChild(card);

    if (footer) footer.textContent = "";
  }

  function renderHints(hints) {
    const body = document.getElementById("lh-panel-body");
    if (!body) return;
    body.textContent = "";

    const toolbar = document.createElement("div");
    toolbar.className = "lh-hints-toolbar";

    const note = document.createElement("span");
    note.className = "lh-hints-note";
    note.textContent = "Progressive nudges — no solution code.";

    const toggleAllBtn = document.createElement("button");
    toggleAllBtn.type = "button";
    toggleAllBtn.className = "lh-icon-btn";
    toggleAllBtn.textContent = "Reveal All";

    toolbar.appendChild(note);
    toolbar.appendChild(toggleAllBtn);
    body.appendChild(toolbar);

    const list = document.createElement("div");
    list.className = "lh-hints-list";

    const contentEls = [];
    const chevrons = [];

    hints.forEach((hint, idx) => {
      const card = document.createElement("div");
      card.className = "lh-hint-card";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lh-hint-toggle";
      btn.setAttribute("aria-expanded", "false");

      const titleWrap = document.createElement("span");
      titleWrap.className = "lh-hint-title-wrap";

      const badge = document.createElement("span");
      badge.className = "lh-hint-badge";
      badge.textContent = `Hint ${hint.level || idx + 1}`;

      const lbl = document.createElement("span");
      lbl.textContent = hint.label || `Step ${idx + 1}`;

      titleWrap.appendChild(badge);
      titleWrap.appendChild(lbl);

      const chev = document.createElement("span");
      chev.className = "lh-hint-chevron";
      chev.textContent = "▾";

      btn.appendChild(titleWrap);
      btn.appendChild(chev);

      const content = document.createElement("div");
      content.className = "lh-hint-content";
      content.hidden = true;
      appendFormattedInlineText(content, hint.text);

      contentEls.push(content);
      chevrons.push({ chev, btn });

      btn.addEventListener("click", () => {
        const nextOpen = content.hidden;
        content.hidden = !nextOpen;
        btn.setAttribute("aria-expanded", String(nextOpen));
        chev.textContent = nextOpen ? "▴" : "▾";
        const openedCount = contentEls.filter((el) => !el.hidden).length;
        if (openedCount > hintsRevealedCount) {
          hintsRevealedCount = openedCount;
          notifySidePanel();
        }
        const allOpen = contentEls.every((el) => !el.hidden);
        toggleAllBtn.textContent = allOpen ? "Hide All" : "Reveal All";
      });

      card.appendChild(btn);
      card.appendChild(content);
      list.appendChild(card);
    });

    toggleAllBtn.addEventListener("click", () => {
      const shouldOpen = contentEls.some((el) => el.hidden);
      contentEls.forEach((el, i) => {
        el.hidden = !shouldOpen;
        chevrons[i].btn.setAttribute("aria-expanded", String(shouldOpen));
        chevrons[i].chev.textContent = shouldOpen ? "▴" : "▾";
      });
      if (shouldOpen && contentEls.length > hintsRevealedCount) {
        hintsRevealedCount = contentEls.length;
        notifySidePanel();
      }
      toggleAllBtn.textContent = shouldOpen ? "Hide All" : "Reveal All";
    });

    body.appendChild(list);
  }

  async function copyTextSafely(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {
      // Fallback below
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function renderEdgeCases(cases) {
    const body = document.getElementById("lh-panel-body");
    if (!body) return;
    body.textContent = "";

    const toolbar = document.createElement("div");
    toolbar.className = "lh-hints-toolbar";

    const note = document.createElement("span");
    note.className = "lh-hints-note";
    note.textContent = "Constraint-valid boundary inputs — paste directly into LeetCode's Custom Testcase tab.";

    toolbar.appendChild(note);
    body.appendChild(toolbar);

    const list = document.createElement("div");
    list.className = "lh-edge-list";

    cases.forEach((tc, idx) => {
      const card = document.createElement("div");
      card.className = "lh-edge-card";

      const head = document.createElement("div");
      head.className = "lh-edge-head";

      const title = document.createElement("span");
      title.className = "lh-edge-title";
      title.textContent = `${idx + 1}. ${tc.title || "Edge Case"}`;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "lh-edge-copy";
      copyBtn.textContent = "Copy Input";
      copyBtn.addEventListener("click", async () => {
        const ok = await copyTextSafely(tc.input);
        copyBtn.textContent = ok ? "Copied ✓" : "Copy failed";
        if (ok) copyBtn.classList.add("lh-copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy Input";
          copyBtn.classList.remove("lh-copied");
        }, 1600);
      });

      head.appendChild(title);
      head.appendChild(copyBtn);
      card.appendChild(head);

      if (tc.why) {
        const why = document.createElement("div");
        why.className = "lh-edge-why";
        appendFormattedInlineText(why, tc.why);
        card.appendChild(why);
      }

      const pre = document.createElement("pre");
      pre.className = "lh-edge-pre";
      pre.textContent = tc.input;
      card.appendChild(pre);

      list.appendChild(card);
    });

    body.appendChild(list);
  }

  function renderFooter(res) {
    const footer = document.getElementById("lh-panel-footer");
    if (!footer) return;
    footer.textContent = "";

    const meta = document.createElement("div");
    meta.className = "lh-footer-meta";

    const modelMeta = S.getModelMeta(res.model || settings.selectedModel);
    const statusText = res.truncated
      ? "Truncated (not cached)"
      : res.cached
      ? "Cached"
      : res.fallbackFrom
      ? (res.fallbackReason ? `Auto-fallback (${res.fallbackReason})` : "Auto-fallback")
      : "Live";

    const leftText = document.createElement("span");
    leftText.textContent = `${res.language || settings.selectedLanguage} · ${modelMeta.shortLabel} · `;

    const statusSpan = document.createElement("span");
    statusSpan.textContent = statusText;
    if (res.cached) statusSpan.className = "lh-status-dot-cached";
    if (res.fallbackFrom) statusSpan.className = "lh-status-dot-fallback";

    meta.appendChild(leftText);
    meta.appendChild(statusSpan);

    const hint = document.createElement("span");
    hint.textContent = settings.enableHighlightExplain ? "Highlight text to clarify · Alt+L" : "Alt+L";

    footer.appendChild(meta);
    footer.appendChild(hint);
  }

  function renderResult(res) {
    const body = document.getElementById("lh-panel-body");
    if (!body) return;

    if (!res || !res.ok) {
      renderAlert(res || { code: "API_ERROR", message: "No response received." });
      return;
    }

    body.dataset.lhMode = res.mode || activeMode || "translate";

    if (res.mode === "hints" && Array.isArray(res.hints)) {
      renderHints(res.hints);
    } else if (res.mode === "edgecases" && Array.isArray(res.cases)) {
      renderEdgeCases(res.cases);
    } else {
      body.textContent = "";
      body.appendChild(sanitizeHtmlToFragment(res.html || ""));
      enhanceLeetCodeFormatting(body, res.mode || activeMode || "translate");
    }

    renderFooter(res);
  }

  function closePanel() {
    if (isLoading) {
      requestSeq++;
      isLoading = false;
      inFlightMemKey = null;
      abortBackgroundAction("processProblem");
    }
    pendingAutoRefresh = false;
    isPanelOpen = false;
    syncOriginalVisibility();
    updatePanelChrome();
    updateTriggerButton();
    notifySidePanel();
  }

  async function runMode(mode, forceRefresh = false) {
    const slug = getProblemSlug();
    if (!slug) return;

    const container = findProblemContainer();
    if (!container) return;

    activeMode = S.MODES[mode] ? mode : settings.defaultMode;
    const panel = ensurePanelMounted();
    if (!panel) return;

    isPanelOpen = true;
    updatePanelChrome();
    syncOriginalVisibility();

    const memKey = `${activeMode}__${settings.selectedLanguage}__${settings.tonePreset || "concise"}__${settings.selectedModel}`;
    pendingAutoRefresh = false;

    if (!forceRefresh && isLoading && inFlightMemKey === memKey) {
      return;
    }

    if (!forceRefresh && resultsByKey[memKey]) {
      if (isLoading) abortBackgroundAction("processProblem");
      requestSeq++;
      isLoading = false;
      inFlightMemKey = null;
      renderResult(resultsByKey[memKey]);
      updatePanelChrome();
      updateTriggerButton();
      notifySidePanel();
      return;
    }

    isLoading = true;
    inFlightMemKey = memKey;
    updatePanelChrome();
    updateTriggerButton();
    renderLoading(activeMode);
    notifySidePanel();

    const payload = extractProblemPayload(container);
    const title = getProblemTitle(slug);
    const mySeq = ++requestSeq;

    chrome.runtime.sendMessage(
      {
        action: "processProblem",
        slug,
        title,
        html: payload.html,
        plainText: payload.plainText,
        mode: activeMode,
        language: settings.selectedLanguage,
        forceRefresh
      },
      (response) => {
        if (mySeq !== requestSeq || slug !== getProblemSlug()) {
          return;
        }
        isLoading = false;
        inFlightMemKey = null;
        if (response && response.code === "ABORTED") {
          updatePanelChrome();
          updateTriggerButton();
          notifySidePanel();
          return;
        }
        const lastErr = chrome.runtime.lastError;
        if (lastErr) {
          renderAlert({
            code: "RUNTIME_ERROR",
            message: "Extension background worker was reloaded. Refresh this tab once and retry."
          });
          updatePanelChrome();
          updateTriggerButton();
          notifySidePanel();
          return;
        }

        if (response && response.ok && !response.truncated) {
          resultsByKey[memKey] = response;
        }
        renderResult(response);
        updatePanelChrome();
        updateTriggerButton();
        notifySidePanel();
      }
    );
  }

  function handleTriggerClick() {
    if (isLoading) return;
    if (isPanelOpen) {
      closePanel();
    } else {
      runMode(activeMode || settings.defaultMode, false);
    }
  }

  function findPillRow() {
    const diffBadge = document.querySelector('div[class*="text-difficulty-"]');
    if (diffBadge && diffBadge.parentNode) return diffBadge.parentNode;
    const hintIcon = document.querySelector('svg[data-icon="lightbulb"]');
    if (hintIcon) {
      const pill = hintIcon.closest("div.inline-flex, button");
      if (pill && pill.parentNode) return pill.parentNode;
    }
    return null;
  }

  function findPillInjectionTarget() {
    const hintIcon = document.querySelector('svg[data-icon="lightbulb"]');
    if (hintIcon) {
      const pill = hintIcon.closest("div.inline-flex, button");
      if (pill && pill.parentNode) return { anchor: pill, row: pill.parentNode };
    }
    const diffBadge = document.querySelector('div[class*="text-difficulty-"]');
    if (diffBadge && diffBadge.parentNode) {
      return { anchor: diffBadge, row: diffBadge.parentNode };
    }
    return null;
  }

  function ensurePillsInjected() {
    const slug = getProblemSlug();
    if (!slug || !isDescriptionSubroute()) return;
    const container = findProblemContainer();
    if (!container) return;

    const rawSig = (container.textContent || "").trim().slice(0, 160);
    const sameUnchangedContainer = container === currentProblemEl && currentDomSig !== null && rawSig === lastRawSig;

    if (!sameUnchangedContainer) {
      const normText = extractNormalizedTextForDecoder(container).trim();
      const sig = normText.slice(0, 180);

      // Wait for LeetCode SPA React router to swap out previous problem's DOM
      if (staleDomSig && sig === staleDomSig) {
        return;
      }

      currentProblemEl = container;
      lastRawSig = rawSig;
      if (staleDomSig) {
        staleDomSig = null;
      }

      if (sig !== currentDomSig) {
        currentDomSig = sig;
        decodedComplexity = S.decodeConstraints(normText);
        decodedOverflow = S.detectOverflowRisks ? S.detectOverflowRisks(normText) : null;
        decodedWarmup = S.classifyProblemPatterns ? S.classifyProblemPatterns(normText, decodedComplexity) : null;
        if (WB && WB.updateProblemContext) {
          WB.updateProblemContext({
            slug,
            title: getProblemTitle(slug),
            plainText: normText
          });
        }
        notifySidePanel();
      }
    }

    // If LeetCode's React router unmounted our panel, reset phantom open state cleanly
    if (isPanelOpen && !isLoading && !document.getElementById("leethelp-panel")) {
      isPanelOpen = false;
      container.classList.remove("lh-hide-original");
      notifySidePanel();
    }

    const wantAnyPill = Boolean(
      settings.showTranslatePill ||
      (settings.showComplexityDecoder && (decodedComplexity || decodedOverflow)) ||
      settings.showBoardPill ||
      settings.blindMode
    );

    const target = findPillInjectionTarget();
    let mountRow = target ? target.row : null;

    if (!mountRow && wantAnyPill && container.parentNode) {
      let bar = document.getElementById("leethelp-fallback-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "leethelp-fallback-bar";
        bar.setAttribute("data-leethelp", "true");
        bar.setAttribute("data-lh-theme", detectTheme());
        container.parentNode.insertBefore(bar, container);
      }
      mountRow = bar;
    } else if (mountRow || !wantAnyPill) {
      const oldFallback = document.getElementById("leethelp-fallback-bar");
      if (oldFallback) oldFallback.remove();
    }

    if (!mountRow) {
      ["leethelp-trigger-btn", "leethelp-complexity-pill", "leethelp-overflow-pill", "leethelp-board-pill", "leethelp-blind-pill"].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
      closeComplexityPopover();
      applyBlindMode();
      return;
    }

    let lastAnchor = target ? target.anchor : null;
    const placeAfterAnchor = (el) => {
      if (lastAnchor && lastAnchor.parentNode === mountRow) {
        if (lastAnchor.nextSibling !== el) mountRow.insertBefore(el, lastAnchor.nextSibling);
      } else if (el.parentNode !== mountRow) {
        mountRow.appendChild(el);
      }
      lastAnchor = el;
    };

    // 2. Primary LeetHelp Translate Pill
    let btn = document.getElementById("leethelp-trigger-btn");
    if (settings.showTranslatePill) {
      if (!btn) {
        btn = document.createElement("button");
        btn.type = "button";
        btn.id = "leethelp-trigger-btn";
        btn.setAttribute("data-leethelp", "true");
        btn.setAttribute("data-lh-theme", detectTheme());
        btn.appendChild(createTranslateSvg("lh-btn-icon"));
        const lbl = document.createElement("span");
        lbl.className = "lh-btn-label";
        btn.appendChild(lbl);
        btn.addEventListener("click", handleTriggerClick);
      }
      placeAfterAnchor(btn);
      updateTriggerButton();
    } else if (btn) {
      btn.remove();
    }

    // 3. Zero-API Complexity Decoder Pill
    let compPill = document.getElementById("leethelp-complexity-pill");
    if (settings.showComplexityDecoder && decodedComplexity) {
      if (!compPill) {
        compPill = document.createElement("button");
        compPill.type = "button";
        compPill.id = "leethelp-complexity-pill";
        compPill.setAttribute("data-leethelp", "true");
        compPill.setAttribute("data-lh-theme", detectTheme());
        compPill.appendChild(createGaugeSvg("lh-btn-icon"));
        const lbl = document.createElement("span");
        lbl.className = "lh-comp-label";
        compPill.appendChild(lbl);
        compPill.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleComplexityPopover(compPill);
        });
      }
      const lbl = compPill.querySelector(".lh-comp-label");
      if (lbl) lbl.textContent = decodedComplexity.pill;
      compPill.title = `Expected Complexity: ${decodedComplexity.target} (Click for constraint breakdown)`;
      placeAfterAnchor(compPill);
    } else if (compPill) {
      compPill.remove();
      closeComplexityPopover();
    }

    // 3a. Zero-API Overflow / Modulo Radar Pill
    let ovPill = document.getElementById("leethelp-overflow-pill");
    if (settings.showComplexityDecoder && decodedOverflow) {
      if (!ovPill) {
        ovPill = document.createElement("button");
        ovPill.type = "button";
        ovPill.id = "leethelp-overflow-pill";
        ovPill.setAttribute("data-leethelp", "true");
        ovPill.setAttribute("data-lh-theme", detectTheme());
        ovPill.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleOverflowPopover(ovPill);
        });
      }
      ovPill.textContent = decodedOverflow.pill;
      ovPill.classList.toggle("lh-ov-danger", decodedOverflow.severity === "danger");
      ovPill.title = `${decodedOverflow.summary} (Click for C++/Java/JS type-safety details)`;
      placeAfterAnchor(ovPill);
    } else if (ovPill) {
      ovPill.remove();
    }

    // 3b. Native LeetCode DSA Whiteboard Pill (Zero API · Alt+B)
    let boardPill = document.getElementById("leethelp-board-pill");
    if (settings.showBoardPill) {
      if (!boardPill) {
        boardPill = document.createElement("button");
        boardPill.type = "button";
        boardPill.id = "leethelp-board-pill";
        boardPill.setAttribute("data-leethelp", "true");
        boardPill.setAttribute("data-lh-theme", detectTheme());
        boardPill.appendChild(createBoardSvg("lh-btn-icon"));
        const lbl = document.createElement("span");
        lbl.textContent = "Board";
        boardPill.appendChild(lbl);
        boardPill.title = "Open DSA Whiteboard Scratchpad (Alt+B)";
        boardPill.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleWhiteboard();
        });
      }
      placeAfterAnchor(boardPill);
      updateBoardPillState();
    } else if (boardPill) {
      boardPill.remove();
    }

    // 4. Subtle Blind Mode indicator pill (clickable to exit Blind Mode)
    let blindPill = document.getElementById("leethelp-blind-pill");
    if (settings.blindMode) {
      if (!blindPill) {
        blindPill = document.createElement("button");
        blindPill.type = "button";
        blindPill.id = "leethelp-blind-pill";
        blindPill.setAttribute("data-leethelp", "true");
        blindPill.setAttribute("data-lh-theme", detectTheme());
        blindPill.textContent = "Blind Mode";
        blindPill.title = "Interview Blind Mode active (Difficulty & Topics hidden). Click to disable.";
        blindPill.addEventListener("click", () => {
          settings.blindMode = false;
          chrome.storage.local.set({ blindMode: false });
          applyBlindMode();
          notifySidePanel();
        });
      }
      placeAfterAnchor(blindPill);
    } else if (blindPill) {
      blindPill.remove();
    }

    applyBlindMode();
  }

  function teardownProblemState() {
    if (isLoading) abortBackgroundAction("processProblem");
    requestSeq++;
    isPanelOpen = false;
    isLoading = false;
    inFlightMemKey = null;
    pendingAutoRefresh = false;
    lastRawSig = null;
    snippetCache = Object.create(null);
    resultsByKey = Object.create(null);
    decodedComplexity = null;
    decodedOverflow = null;
    decodedWarmup = null;
    hintsRevealedCount = 0;
    closeComplexityPopover();
    dismissSelectionUi();
    restoreBlindHiddenNodes();

    document.querySelectorAll(".lh-hide-original").forEach((el) => {
      el.classList.remove("lh-hide-original");
    });

    [
      "leethelp-panel",
      "leethelp-trigger-btn",
      "leethelp-complexity-pill",
      "leethelp-overflow-pill",
      "leethelp-board-pill",
      "leethelp-blind-pill",
      "leethelp-fallback-bar"
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.remove();
    });
    currentProblemEl = null;
  }

  function checkRouteAndMount() {
    const slug = getProblemSlug();
    if (!slug) {
      if (activeSlug !== null) {
        activeSlug = null;
        staleDomSig = null;
        currentDomSig = null;
        teardownProblemState();
        if (WB && WB.switchProblem) WB.switchProblem({ slug: null });
        notifySidePanel();
      }
      return;
    }

    if (slug !== activeSlug) {
      const prevSig = currentDomSig;
      teardownProblemState();
      staleDomSig = prevSig;
      currentDomSig = null;
      activeSlug = slug;
      activeMode = settings.defaultMode;
      if (WB && WB.switchProblem) {
        WB.switchProblem({
          slug,
          title: getProblemTitle(slug),
          plainText: ""
        });
      }
      notifySidePanel();
    }

    if (!isDescriptionSubroute()) {
      closeComplexityPopover();
      dismissSelectionUi();
      if (isPanelOpen || isLoading) {
        if (isLoading) abortBackgroundAction("processProblem");
        requestSeq++;
        isPanelOpen = false;
        isLoading = false;
        inFlightMemKey = null;
        pendingAutoRefresh = false;
        notifySidePanel();
      }
      const fb = document.getElementById("leethelp-fallback-bar");
      if (fb) fb.remove();
      applyThemeToNodes();
      return;
    }

    ensurePillsInjected();
    applyThemeToNodes();
  }

  function scheduleCheck() {
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      scanTimer = null;
      checkRouteAndMount();
    }, 220);
  }

  function isEditableTarget(el) {
    if (!el) return false;
    const tag = el.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (el.isContentEditable) return true;
    if (el.closest && el.closest(".monaco-editor, [contenteditable='true'], [role='textbox']")) return true;
    return false;
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeComplexityPopover();
      dismissSelectionUi();
      return;
    }
    if (!e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const key = e.key.toLowerCase();
    if (key !== "l" && key !== "b") return;
    if (!getProblemSlug()) return;
    if (isEditableTarget(e.target)) return;

    e.preventDefault();
    if (key === "b") {
      toggleWhiteboard();
    } else {
      handleTriggerClick();
    }
  });

  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !msg.action) return;

    if (msg.action === "getPageState") {
      sendResponse(buildPageState());
      return;
    }

    if (msg.action === "getEditorCode") {
      requestEditorCodeFromPage().then(sendResponse);
      return true;
    }

    if (msg.action === "getProblemContext") {
      const slug = getProblemSlug();
      const container = findProblemContainer();
      if (!slug) {
        sendResponse({ ok: false, message: "Open a LeetCode problem page first." });
        return;
      }
      if (!container) {
        sendResponse({ ok: false, message: "Switch back to LeetCode's Description tab so Coach can read the problem statement." });
        return;
      }
      sendResponse({
        ok: true,
        slug,
        title: getProblemTitle(slug),
        plainText: extractNormalizedTextForDecoder(container).trim().slice(0, 3500)
      });
      return;
    }

    if (msg.action === "runMode") {
      if (!getProblemSlug()) {
        sendResponse({ ok: false, message: "Open a LeetCode problem page first." });
        return;
      }
      if (!findProblemContainer()) {
        sendResponse({ ok: false, message: "Switch to LeetCode's Description tab first." });
        return;
      }
      runMode(msg.mode || settings.defaultMode, Boolean(msg.forceRefresh));
      sendResponse({ ok: true, state: buildPageState() });
      return;
    }

    if (msg.action === "togglePanel") {
      if (!getProblemSlug()) {
        sendResponse({ ok: false, message: "Open a LeetCode problem page first." });
        return;
      }
      if (!isPanelOpen && !findProblemContainer()) {
        sendResponse({ ok: false, message: "Switch to LeetCode's Description tab first." });
        return;
      }
      handleTriggerClick();
      sendResponse({ ok: true, state: buildPageState() });
      return;
    }

    if (msg.action === "toggleBoard") {
      if (!getProblemSlug()) {
        sendResponse({ ok: false });
        return;
      }
      toggleWhiteboard();
      sendResponse({ ok: true, state: buildPageState() });
      return;
    }

    if (msg.action === "loadDivergenceOnBoard") {
      const slug = getProblemSlug();
      if (!slug || !WB || typeof WB.insertDivergenceFrame !== "function") {
        sendResponse({ ok: false, message: "Open a LeetCode problem page first." });
        return;
      }
      const container = findProblemContainer();
      const plainText = container ? extractNormalizedTextForDecoder(container).trim() : "";
      WB.open({
        slug,
        title: getProblemTitle(slug),
        plainText,
        theme: detectTheme(),
        pendingDivergence: msg.diff,
        onStateChange: () => {
          updateBoardPillState();
          notifySidePanel();
        }
      });
      updateBoardPillState();
      notifySidePanel();
      sendResponse({ ok: true, state: buildPageState() });
      return;
    }

    if (msg.action === "getBoardSummary") {
      const slug = getProblemSlug();
      const liveSummary = WB && typeof WB.getBoardSummary === "function" ? WB.getBoardSummary(slug) : "";
      if (liveSummary) {
        sendResponse({ ok: true, summary: liveSummary });
        return;
      }
      if (!slug || !WB || typeof WB.summarizeFrames !== "function") {
        sendResponse({ ok: true, summary: "" });
        return;
      }
      chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
        const saved = data && data[S.BOARDS_STORAGE_KEY] && data[S.BOARDS_STORAGE_KEY][slug];
        const savedFrames = saved && Array.isArray(saved.frames)
          ? saved.frames
          : (saved && Array.isArray(saved.items) ? [{ items: saved.items, caption: "" }] : []);
        sendResponse({ ok: true, summary: WB.summarizeFrames(savedFrames) });
      });
      return true;
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;

    // Clear in-memory results cache if any cached entry was deleted in Settings or Side Panel
    for (const k of Object.keys(changes)) {
      if ((k.startsWith(S.CACHE_PREFIX) || k.startsWith(S.LEGACY_CACHE_PREFIX)) && changes[k].newValue === undefined) {
        resultsByKey = Object.create(null);
        break;
      }
    }

    let prefChanged = false;
    let languageChanged = false;
    let displayChanged = false;

    if (changes.selectedLanguage && changes.selectedLanguage.newValue) {
      settings.selectedLanguage = S.resolveLanguage(changes.selectedLanguage.newValue);
      languageChanged = true;
      prefChanged = true;
    }
    if (changes.displayMode && changes.displayMode.newValue) {
      settings.displayMode = changes.displayMode.newValue;
      displayChanged = true;
      prefChanged = true;
    }
    if (changes.defaultMode && changes.defaultMode.newValue) {
      settings.defaultMode = changes.defaultMode.newValue;
      prefChanged = true;
    }
    if (changes.selectedModel && changes.selectedModel.newValue) {
      settings.selectedModel = S.resolveModelId(changes.selectedModel.newValue);
      languageChanged = true;
      prefChanged = true;
    }
    if (changes.tonePreset && changes.tonePreset.newValue) {
      settings.tonePreset = changes.tonePreset.newValue;
      languageChanged = true;
      prefChanged = true;
    }
    if (changes.showTranslatePill) {
      settings.showTranslatePill = Boolean(changes.showTranslatePill.newValue);
      prefChanged = true;
    }
    if (changes.showBoardPill) {
      settings.showBoardPill = Boolean(changes.showBoardPill.newValue);
      prefChanged = true;
    }
    if (changes.showComplexityDecoder) {
      settings.showComplexityDecoder = Boolean(changes.showComplexityDecoder.newValue);
      prefChanged = true;
    }
    if (changes.enableHighlightExplain) {
      settings.enableHighlightExplain = Boolean(changes.enableHighlightExplain.newValue);
      if (!settings.enableHighlightExplain) dismissSelectionUi();
      prefChanged = true;
    }
    if (changes.blindMode) {
      settings.blindMode = Boolean(changes.blindMode.newValue);
      prefChanged = true;
    }

    if (!prefChanged) return;

    ensurePillsInjected();
    updateTriggerButton();
    updatePanelChrome();

    if (displayChanged && isPanelOpen) {
      syncOriginalVisibility();
    }
    if (languageChanged && isPanelOpen) {
      if (document.visibilityState === "visible") {
        runMode(activeMode, false);
      } else {
        pendingAutoRefresh = true;
      }
    }
    notifySidePanel();
  });

  chrome.storage.local.get(Object.keys(S.DEFAULT_SETTINGS), (stored) => {
    settings = {
      selectedLanguage: S.resolveLanguage(stored.selectedLanguage),
      defaultMode: stored.defaultMode || S.DEFAULT_SETTINGS.defaultMode,
      displayMode: stored.displayMode || S.DEFAULT_SETTINGS.displayMode,
      selectedModel: S.resolveModelId(stored.selectedModel),
      tonePreset: stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset,
      showTranslatePill: stored.showTranslatePill !== undefined
        ? Boolean(stored.showTranslatePill)
        : S.DEFAULT_SETTINGS.showTranslatePill,
      showBoardPill: stored.showBoardPill !== undefined
        ? Boolean(stored.showBoardPill)
        : S.DEFAULT_SETTINGS.showBoardPill,
      showComplexityDecoder: stored.showComplexityDecoder !== undefined
        ? Boolean(stored.showComplexityDecoder)
        : S.DEFAULT_SETTINGS.showComplexityDecoder,
      enableHighlightExplain: stored.enableHighlightExplain !== undefined
        ? Boolean(stored.enableHighlightExplain)
        : S.DEFAULT_SETTINGS.enableHighlightExplain,
      blindMode: stored.blindMode !== undefined
        ? Boolean(stored.blindMode)
        : S.DEFAULT_SETTINGS.blindMode,
      lastKnownTheme: stored.lastKnownTheme || "dark"
    };
    activeMode = settings.defaultMode;
    checkRouteAndMount();
  });

  function isOnlyLeetHelpMutation(m) {
    if (m.target && m.target.closest && m.target.closest("[data-leethelp]")) return true;
    const nodes = [...Array.from(m.addedNodes || []), ...Array.from(m.removedNodes || [])];
    if (nodes.length > 0 && nodes.every((n) => n.nodeType === Node.ELEMENT_NODE && n.hasAttribute("data-leethelp"))) {
      return true;
    }
    return false;
  }

  const domObserver = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (isOnlyLeetHelpMutation(m)) continue;
      scheduleCheck();
      break;
    }
  });
  domObserver.observe(document.documentElement, { childList: true, subtree: true });

  const themeObserver = new MutationObserver(() => applyThemeToNodes());
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class", "data-theme"]
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkRouteAndMount();
      if (pendingAutoRefresh && isPanelOpen && getProblemSlug() && isDescriptionSubroute()) {
        pendingAutoRefresh = false;
        runMode(activeMode, false);
      }
    }
  });

  window.addEventListener("popstate", scheduleCheck);
  setInterval(() => {
    if (!document.hidden) checkRouteAndMount();
  }, 1500);
})();
