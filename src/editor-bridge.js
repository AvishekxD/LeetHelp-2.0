(function () {
  "use strict";

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 20 && rect.height > 20;
  }

  function scoreLang(lang) {
    return /^(?:cpp|python|python3|java|javascript|typescript|csharp|golang|go|rust|swift|kotlin|ruby|scala|php|c|sql|mysql|postgresql|oraclesql|mssql|dart|elixir|erlang|racket|shell|bash)$/.test(lang) ? 500 : 0;
  }

  function readMonacoCode() {
    try {
      const m = window.monaco;
      if (m && m.editor) {
        // 1. Prefer the active/visible Monaco editor instance directly (avoids stale SPA models)
        if (typeof m.editor.getEditors === "function") {
          const editors = m.editor.getEditors();
          if (Array.isArray(editors) && editors.length > 0) {
            let bestEd = null;
            for (const ed of editors) {
              if (!ed || typeof ed.getModel !== "function") continue;
              const model = ed.getModel();
              if (!model || typeof model.getValue !== "function") continue;
              const val = String(model.getValue() || "");
              if (!val.trim()) continue;
              const lang = typeof model.getLanguageId === "function" ? model.getLanguageId() : "";
              const dom = typeof ed.getDomNode === "function" ? ed.getDomNode() : null;
              const visible = isElementVisible(dom);
              const focused = typeof ed.hasTextFocus === "function" && ed.hasTextFocus();
              const score = (focused ? 10000 : 0) + (visible ? 4000 : 0) + scoreLang(lang) + Math.min(val.length, 2000);
              if (!bestEd || score > bestEd.score) {
                bestEd = { code: val, language: lang, score };
              }
            }
            if (bestEd && bestEd.code.trim()) {
              return { ok: true, code: bestEd.code, language: bestEd.language || "" };
            }
          }
        }

        // 2. Fallback to getModels() if getEditors() is unavailable
        if (typeof m.editor.getModels === "function") {
          const models = m.editor.getModels();
          if (Array.isArray(models) && models.length > 0) {
            let best = null;
            for (const model of models) {
              if (!model || typeof model.getValue !== "function") continue;
              const val = String(model.getValue() || "");
              const lang = typeof model.getLanguageId === "function" ? model.getLanguageId() : "";
              if (!val.trim()) continue;
              const score = val.length + scoreLang(lang);
              if (!best || score > best.score) {
                best = { code: val, language: lang, score };
              }
            }
            if (best && best.code.trim()) {
              return { ok: true, code: best.code, language: best.language || "" };
            }
          }
        }
      }
    } catch (_) {}

    // 3. Safe DOM fallback from rendered visible Monaco view-lines (score containers so main editor wins)
    try {
      const editors = document.querySelectorAll(".monaco-editor");
      let bestDom = null;
      for (const ed of editors) {
        if (!isElementVisible(ed)) continue;
        const lineEls = ed.querySelectorAll(".view-lines .view-line");
        if (lineEls.length === 0) continue;
        const rows = Array.from(lineEls).map((el) => ({
          top: parseFloat(el.style.top || "0") || 0,
          text: (el.textContent || "").replace(/\u00a0/g, " ")
        }));
        rows.sort((a, b) => a.top - b.top);
        const joined = rows.map((r) => r.text).join("\n").replace(/^(?:[ \t]*\n)+/, "").trimEnd();
        if (joined.trim().length < 6) continue;
        const rect = ed.getBoundingClientRect();
        const focused = Boolean(document.activeElement && ed.contains(document.activeElement));
        const score = (focused ? 10000 : 0) + Math.min((rect.width * rect.height) / 100, 4000) + Math.min(joined.length, 2000);
        if (!bestDom || score > bestDom.score) {
          bestDom = { code: joined, score };
        }
      }
      if (bestDom) {
        return { ok: true, code: bestDom.code, language: "" };
      }
    } catch (_) {}

    return { ok: false, code: "", language: "" };
  }

  window.addEventListener("message", (event) => {
    if (
      event.source !== window ||
      event.origin !== window.location.origin ||
      !event.data ||
      event.data.type !== "LEETHELP_GET_EDITOR_CODE"
    ) {
      return;
    }
    const res = readMonacoCode();
    window.postMessage(
      {
        type: "LEETHELP_EDITOR_CODE_RES",
        reqId: event.data.reqId,
        ok: res.ok,
        code: res.code,
        language: res.language
      },
      window.location.origin
    );
  });
})();
