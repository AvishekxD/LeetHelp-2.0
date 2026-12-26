importScripts("shared.js");

const S = globalThis.LEETHELP_SHARED;
const API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1500;
const FETCH_TIMEOUT_MS = 25000;
const TOTAL_DEADLINE_MS = 45000;

function getThinkingLevelForModel(modelId) {
  // Canonical uppercase Proto3 enum for REST generateContent:
  // gemini-helium defaults to HIGH and gemini-3.8-flash defaults to MEDIUM — use LOW for fast responses
  if (modelId === "gemini-helium" || modelId === "gemini-3.8-flash") {
    return "LOW";
  }
  // gemini-3.5-flash-lite already defaults to MINIMAL
  return null;
}

// Track active in-flight AbortControllers per (tab + action) so newer requests cancel stale fetches
const activeControllers = new Map();

function controllerKey(sender, action) {
  const tabKey = sender && sender.tab && sender.tab.id !== undefined ? String(sender.tab.id) : "ext";
  return `${tabKey}:${action}`;
}

function acquireController(sender, action) {
  const key = controllerKey(sender, action);
  const prev = activeControllers.get(key);
  if (prev) {
    try { prev.abort(); } catch (_) {}
  }
  const ctrl = new AbortController();
  activeControllers.set(key, ctrl);
  return { key, ctrl };
}

function releaseController(key, ctrl) {
  if (activeControllers.get(key) === ctrl) {
    activeControllers.delete(key);
  }
}

function abortController(sender, action) {
  const key = controllerKey(sender, action);
  const prev = activeControllers.get(key);
  if (prev) {
    activeControllers.delete(key);
    try { prev.abort(); } catch (_) {}
  }
}

function parseRetryAfterMs(headerVal) {
  if (!headerVal) return null;
  const trimmed = String(headerVal).trim();
  if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
    const secs = Number(trimmed);
    return Number.isFinite(secs) && secs >= 0 ? Math.round(secs * 1000) : null;
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    return Math.max(0, dateMs - Date.now());
  }
  return null;
}

function sleepAbortable(ms, signal) {
  if (!signal) return new Promise((r) => setTimeout(r, ms));
  if (signal.aborted) return Promise.resolve(false);
  return new Promise((resolve) => {
    const onAbort = () => {
      clearTimeout(t);
      resolve(false);
    };
    const t = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve(true);
    }, ms);
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function setupSidePanelBehavior() {
  if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
}

setupSidePanelBehavior();
chrome.runtime.onInstalled.addListener(setupSidePanelBehavior);
chrome.runtime.onStartup.addListener(setupSidePanelBehavior);

function sanitizeSlug(raw) {
  return String(raw || "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_")
    .slice(0, 90);
}

function buildCacheKey(slug, mode, language, tonePreset = "concise", modelId = S.DEFAULT_MODEL) {
  const safeSlug = sanitizeSlug(slug);
  const safeMode = sanitizeSlug(mode);
  const safeLang = sanitizeSlug(language);
  const safeTone = sanitizeSlug(tonePreset || "concise");
  const resolvedModel = S.resolveModelId(modelId);
  const safeModel = sanitizeSlug(resolvedModel);
  const toneSuffix = safeTone === "concise" ? "" : `__${safeTone}`;
  const modelSuffix = resolvedModel === S.DEFAULT_MODEL ? "" : `__m_${safeModel}`;
  return `${S.CACHE_PREFIX}${safeSlug}__${safeMode}__${safeLang}${toneSuffix}${modelSuffix}`;
}

function toneGuidance(tonePreset) {
  if (tonePreset === "detailed") {
    return "TONE: Detailed Mentor — explain intuition thoroughly with clear step-by-step reasoning and relatable analogies.";
  }
  if (tonePreset === "interview") {
    return "TONE: FAANG Interviewer — sharp, structured, professional focus on problem invariants, boundary constraints, and precision.";
  }
  if (tonePreset === "casual") {
    return "TONE: Fun & Casual — upbeat, friendly developer-peer energy with memorable everyday metaphors while staying technically accurate.";
  }
  return "TONE: Concise — crisp, direct, scannable explanations with zero unnecessary filler.";
}

function languageGuidance(language) {
  const meta = S.getLanguageMeta(language);
  if (meta.englishOnly) {
    return "Write in ultra-clear, simple, everyday English. Avoid jargon and convoluted phrasing.";
  }
  return `Write in natural, conversational ${meta.value} (a blend of ${meta.nativeName} and English used by developers) using ONLY Roman/English alphabet letters (never use non-Latin scripts like Devanagari, Tamil, Cyrillic, Hangul, Kanji, etc.). Keep standard CS/programming terms (array, index, substring, binary tree, node, graph, return, integer, null, sorted, etc.) in English.`;
}

function buildRequestSpec(mode, language, title, htmlContent, plainText, tonePreset = "concise") {
  const langRule = `${languageGuidance(language)}\n${toneGuidance(tonePreset)}`;

  if (mode === "eli5") {
    const systemInstruction = `You are a patient coding mentor who explains LeetCode problem statements clearly WITHOUT spoiling the solution.
${langRule}

STRICT RULES:
1. Explain ONLY what the problem is asking — NEVER reveal the algorithm, data structure trick, DP state, time complexity target, or code solution.
2. Output clean HTML ONLY (no markdown, no \`\`\`html fences, no intro/outro chatter).
3. Use ONLY these tags: <h4>, <p>, <div class="example-block">, <ul>, <ol>, <li>, <code>, <strong>, <em>, <sup>.
4. Follow this exact 4-part structure:
   <h4>In Plain Words</h4>
   <p>1–2 crisp sentences explaining the core goal.</p>
   <h4>What You're Given & What to Return</h4>
   <ul><li><strong>Input:</strong> ...</li><li><strong>Output:</strong> ...</li></ul>
   <h4>Key Rules to Watch</h4>
   <ul><li>2–4 concise bullets covering the important rules/constraints.</li></ul>
   <h4>Simple Walkthrough</h4>
   <div class="example-block"><p><strong>Example:</strong> <code>...</code></p><ul><li>2–4 crisp step bullets walking through the tiny example.</li></ul><p><strong>Result:</strong> <code>...</code></p></div>`;

    return {
      systemInstruction,
      userText: `Problem Title: ${title || "LeetCode Problem"}\n\nProblem Statement:\n${plainText}`,
      jsonMode: false,
      fastTask: true
    };
  }

  if (mode === "dryrun") {
    const systemInstruction = `You are a whiteboard coding tutor who creates a clear visual step-by-step DRY-RUN of Example 1 from a LeetCode problem to make the problem rules 100% concrete WITHOUT spoiling the optimal algorithm or formula.
${langRule}

STRICT RULES:
1. Trace ONLY the problem's rules on Example 1 (or a tiny input if Example 1 is huge) step-by-step — NEVER reveal the final optimal algorithm, shortcut formula, or code solution.
2. Output clean HTML ONLY (no markdown, no \`\`\`html fences, no intro/outro chatter).
3. Use ONLY these tags: <h4>, <p>, <ul>, <ol>, <li>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <code>, <pre>, <strong>, <em>.
4. Follow this clean structure:
   <h4>Starting State</h4>
   <p>Show the exact Input from Example 1 in <code> tags and what initial state looks like.</p>
   <h4>Step-by-Step Trace</h4>
   Use either a compact HTML <table> (columns like Step, Action, State After) OR an ordered <ol> showing each concrete transition clearly.
   <h4>Why the Output Matches</h4>
   <p>1–2 sentences tying the final traced state directly to the expected Output.</p>`;

    return {
      systemInstruction,
      userText: `Problem Title: ${title || "LeetCode Problem"}\n\nProblem Statement:\n${plainText}`,
      jsonMode: false
    };
  }

  if (mode === "hints") {
    const systemInstruction = `You are a Socratic competitive-programming coach giving progressive, NO-SPOILER hints for a LeetCode problem.
${langRule}

STRICT RULES:
1. NEVER write code or pseudocode, and NEVER give away the complete step-by-step solution.
2. Return strictly valid JSON matching this exact shape:
{
  "hints": [
    { "level": 1, "label": "Key Observation", "text": "..." },
    { "level": 2, "label": "Pattern & Data Structure", "text": "..." },
    { "level": 3, "label": "Edge Cases & Efficiency", "text": "..." }
  ]
}
3. Hint 1 (Key Observation): Gently point out what makes the naive/brute-force approach slow or what hidden property exists in the problem — do NOT name the final data structure or algorithm yet.
4. Hint 2 (Pattern & Data Structure): Suggest the mental model, algorithmic pattern, or data structure family to explore — still NO code.
5. Hint 3 (Edge Cases & Efficiency): Highlight tricky boundary cases, constraint clues (e.g. what N <= 10^5 implies), or common pitfalls to avoid — still NO full solution code.
6. Keep each hint concise (2–4 sentences max) and plain text (you may wrap variable names in backticks).`;

    return {
      systemInstruction,
      userText: `Problem Title: ${title || "LeetCode Problem"}\n\nProblem Statement:\n${plainText}`,
      jsonMode: true
    };
  }

  if (mode === "edgecases") {
    const systemInstruction = `You are a QA & competitive-programming test engineer generating 4 to 5 tricky, constraint-valid EDGE-CASE test inputs for a LeetCode problem so the developer can catch bugs BEFORE clicking Submit.
${langRule}

STRICT RULES:
1. NEVER reveal the solution code, optimal algorithm, or formula — focus purely on boundary/tricky test inputs.
2. Every test case MUST strictly obey ALL problem constraints (valid bounds, sortedness if required, uniqueness if required, valid types).
3. Format the "input" field EXACTLY for LeetCode's Custom Testcase box:
   - Put each function parameter value on its own newline (\\n) in the exact order shown in Example 1.
   - Do NOT include parameter names like "nums = " or "target = " inside "input" — ONLY the raw values (e.g. "[1,1,1]\\n2" or "0" or "\\"a\\"").
   - Keep inputs compact so they are easy to read and paste.
4. Return strictly valid JSON matching this exact shape:
{
  "cases": [
    {
      "title": "Short trap name (e.g., Minimum Bound)",
      "why": "1 concise sentence explaining what bug this case catches.",
      "input": "raw custom testcase lines separated by \\n"
    }
  ]
}`;

    return {
      systemInstruction,
      userText: `Problem Title: ${title || "LeetCode Problem"}\n\nProblem Statement:\n${plainText}`,
      jsonMode: true
    };
  }

  const systemInstruction = `You are an expert technical translator helping developers understand LeetCode problems faster.
${langRule}

STRICT RULES:
1. Translate ONLY the descriptive narrative sentences and explanations in the provided HTML.
2. Preserve the complete HTML structure faithfully: keep ALL <div class="example-block">, <span class="example-io">, <strong class="example">, <img> (with exact src/alt attributes untouched), <pre>, <code>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <ul>, <ol>, <li>, <sup>, <sub>, <strong>, <em>, <p>, and heading tags intact.
3. NEVER modify or translate anything inside <code> tags, <span class="example-io">, <pre> Input/Output/Constraint values, mathematical formulas, variable names, or HTML attributes.
4. Keep "Example 1:", "Input:", "Output:", "Explanation:", and "Constraints:" labels clean and recognizable (you may translate the narrative text inside Explanation).
5. Output ONLY valid HTML — NO markdown syntax (no **bold**, no \`code\`, no \`\`\`html fences), and NO intro or outro sentences.`;

  return {
    systemInstruction,
    userText: htmlContent || plainText,
    jsonMode: false,
    fastTask: true
  };
}

function buildSnippetSpec(language, title, snippet, contextText, tonePreset = "concise") {
  const langRule = `${languageGuidance(language)}\n${toneGuidance(tonePreset)}`;
  const systemInstruction = `You are a concise coding tutor clarifying one highlighted phrase or sentence from a LeetCode problem statement.
${langRule}

STRICT RULES:
1. Explain ONLY what the highlighted phrase means in the context of this problem — in 2 to 3 crisp sentences max.
2. Include a tiny inline example if helpful (wrap variables/values in backticks like \`nums[i]\`).
3. NEVER spoil the solution algorithm, time complexity trick, or code.
4. Return plain text only (no HTML tags, no bullet lists, no preamble).`;

  return {
    systemInstruction,
    userText: `Problem: ${title || "LeetCode Problem"}\nHighlighted text: "${snippet}"\n\nBrief problem context:\n${String(contextText || "").slice(0, 1200)}`,
    jsonMode: false,
    fastTask: true
  };
}

function buildCoachSpec(language, title, problemText, userAttempt, issueType, failingCase, tonePreset = "concise") {
  const langRule = `${languageGuidance(language)}\n${toneGuidance(tonePreset)}`;
  const systemInstruction = `You are a Socratic debugging coach helping a developer fix their own LeetCode attempt WITHOUT spoiling or writing the solution code.
${langRule}

STRICT RULES:
1. NEVER write corrected code, NEVER output code blocks, and NEVER give away the full step-by-step working solution.
2. Identify the single biggest logical bug, missed edge case, off-by-one trap, or time-complexity bottleneck in the user's attempt.
3. Keep your response concise (3 to 5 sentences max, plain text with optional inline \`code\` variable names).
4. End with ONE sharp guiding question that helps the user discover the fix themselves.`;

  const parts = [
    `Problem: ${title || "LeetCode Problem"}`,
    `Issue reported: ${issueType || "Wrong Answer / Stuck"}`
  ];
  if (failingCase) {
    parts.push(`Failing input / error: ${failingCase.slice(0, 400)}`);
  }
  parts.push(`Problem Statement:\n${String(problemText || "").slice(0, 2200)}`);
  parts.push(`User's current code or approach:\n${String(userAttempt || "").slice(0, 4000)}`);

  return {
    systemInstruction,
    userText: parts.join("\n\n"),
    jsonMode: false
  };
}


function buildSketchCoachSpec(language, title, problemText, imageBase64, imageMimeType, tonePreset = "concise") {
  const langRule = `${languageGuidance(language)}\n${toneGuidance(tonePreset)}`;
  const systemInstruction = `You are a Socratic DSA whiteboard mentor reviewing a developer's hand-drawn sketch/diagram for a LeetCode problem WITHOUT spoiling the full solution.
${langRule}

STRICT RULES:
1. NEVER write solution code, pseudocode, or give away the complete final algorithm.
2. Look closely at the whiteboard diagram (arrays, pointers, trees, graphs, DP table, or notes drawn by the user).
3. Acknowledge what looks right in their visualization, then point out ONE key flaw, missing edge case, or next question to think about in 3 to 4 crisp sentences max.
4. Return plain text only (optional inline \`code\` variable names, no HTML tags, no code blocks).`;

  return {
    systemInstruction,
    userText: `Problem Title: ${title || "LeetCode Problem"}\n\nProblem Statement:\n${String(problemText || "").slice(0, 2200)}\n\nPlease review my whiteboard sketch attached below and give me a concise no-spoiler Socratic nudge.`,
    imageBase64,
    imageMimeType,
    jsonMode: false
  };
}

function stripCodeFences(text) {
  if (!text) return "";
  let cleaned = text.trim();
  const fenceMatch = cleaned.match(/^```(?:html|json|markdown|md)?\s*\n?([\s\S]*?)\n?```$/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }
  return cleaned;
}

function safeParseJsonObject(rawText) {
  const cleaned = stripCodeFences(rawText);
  try {
    return JSON.parse(cleaned);
  } catch (_) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch (__) {
        return null;
      }
    }
    return null;
  }
}

function parseHintsPayload(rawText) {
  const parsed = safeParseJsonObject(rawText);
  if (!parsed || !Array.isArray(parsed.hints) || parsed.hints.length === 0) {
    return null;
  }

  const defaultLabels = [
    "Key Observation",
    "Pattern & Data Structure",
    "Edge Cases & Efficiency"
  ];

  return parsed.hints.slice(0, 3).map((item, idx) => ({
    level: Number(item.level) || idx + 1,
    label: String(item.label || defaultLabels[idx] || `Hint ${idx + 1}`).trim(),
    text: String(item.text || "").trim()
  })).filter((h) => h.text.length > 0);
}

function parseEdgeCasesPayload(rawText) {
  const parsed = safeParseJsonObject(rawText);
  if (!parsed || !Array.isArray(parsed.cases) || parsed.cases.length === 0) {
    return null;
  }

  return parsed.cases.slice(0, 5).map((item, idx) => ({
    title: String(item.title || `Edge Case ${idx + 1}`).trim(),
    why: String(item.why || "").trim(),
    input: String(item.input ?? "").replace(/\r\n/g, "\n").trim()
  })).filter((c) => c.input.length > 0);
}

function parseDiffDryRunPayload(rawText) {
  const parsed = safeParseJsonObject(rawText);
  if (!parsed || typeof parsed !== "object") return null;

  const divergedStep = String(parsed.divergedStep || "").trim().slice(0, 120);
  const expectedState = String(parsed.expectedState || "").trim().slice(0, 220);
  const actualState = String(parsed.actualState || "").trim().slice(0, 220);
  const whyDiverged = String(parsed.whyDiverged || "").trim().slice(0, 480);
  const guidingQuestion = String(parsed.guidingQuestion || "").trim().slice(0, 240);
  if (!whyDiverged && !divergedStep) return null;

  const allowedCols = new Set(["green", "amber", "blue", "red", "purple", "ink"]);
  let boardFrame = null;
  if (parsed.boardFrame && typeof parsed.boardFrame === "object") {
    const bf = parsed.boardFrame;
    let array = null;
    if (bf.array && Array.isArray(bf.array.values) && bf.array.values.length > 0) {
      const vals = bf.array.values.slice(0, 12).map((v) => String(v ?? "").slice(0, 7));
      const hl = {};
      if (bf.array.highlights && typeof bf.array.highlights === "object") {
        Object.entries(bf.array.highlights).forEach(([k, col]) => {
          const ki = Number(k);
          if (Number.isInteger(ki) && ki >= 0 && ki < vals.length && allowedCols.has(col)) hl[ki] = col;
        });
      }
      array = { label: String(bf.array.label || "arr").trim().slice(0, 10), values: vals, highlights: hl };
    }
    const maxDiffIdx = array ? array.values.length - 1 : -1;
    const pointers = array && Array.isArray(bf.pointers)
      ? bf.pointers.slice(0, 4).map((p) => ({
          label: String(p?.label || "i").trim().slice(0, 6),
          index: Math.max(0, Math.min(maxDiffIdx, Math.trunc(Number(p?.index) || 0))),
          color: allowedCols.has(p?.color) ? p.color : "red"
        }))
      : [];
    const vars = Array.isArray(bf.vars)
      ? bf.vars.slice(0, 6).map((pair) => [
          String((Array.isArray(pair) ? pair[0] : pair?.key) ?? "").trim().slice(0, 12),
          String((Array.isArray(pair) ? pair[1] : pair?.val) ?? "").trim().slice(0, 14)
        ]).filter((pair) => pair[0] !== "")
      : [];
    boardFrame = {
      caption: String(bf.caption || divergedStep || "Divergence Step").trim().slice(0, 76),
      array,
      pointers,
      vars,
      note: String(bf.note || whyDiverged).trim().slice(0, 260)
    };
  }

  return { divergedStep, expectedState, actualState, whyDiverged, guidingQuestion, boardFrame };
}

function parseVisualTracePayload(rawText) {
  const parsed = safeParseJsonObject(rawText);
  if (!parsed || typeof parsed !== "object") return null;

  const mermaid = String(parsed.mermaid || "").trim();
  const quickTip = String(parsed.quickTip || "").trim().slice(0, 420);
  const complexity = String(parsed.complexity || "").trim().slice(0, 120);
  const allowedCols = new Set(["green", "amber", "blue", "red", "purple", "ink"]);

  const rawFrames = Array.isArray(parsed.frames) ? parsed.frames.slice(0, 6) : [];
  const frames = rawFrames.map((f, idx) => {
    const caption = String(f?.caption || `Step ${idx + 1}`).trim().slice(0, 76);
    const activeNode = String(f?.activeNode || "").trim().slice(0, 24);
    const rawLine = Number(f?.activeLine);
    const activeLine = Number.isInteger(rawLine) && rawLine >= 1 ? rawLine : 0;
    const note = String(f?.note || "").trim().slice(0, 260);
    let array = null;
    if (f?.array && Array.isArray(f.array.values) && f.array.values.length > 0) {
      const vals = f.array.values.slice(0, 12).map((v) => String(v ?? "").slice(0, 7));
      const hl = {};
      if (f.array.highlights && typeof f.array.highlights === "object") {
        Object.entries(f.array.highlights).forEach(([k, col]) => {
          const ki = Number(k);
          if (Number.isInteger(ki) && ki >= 0 && ki < vals.length && allowedCols.has(col)) {
            hl[ki] = col;
          }
        });
      }
      array = {
        label: String(f.array.label || "arr").trim().slice(0, 10),
        values: vals,
        highlights: hl
      };
    }
    const maxPtrIdx = array ? array.values.length - 1 : -1;
    const pointers = array && Array.isArray(f?.pointers)
      ? f.pointers.slice(0, 4).map((p) => ({
          label: String(p?.label || "i").trim().slice(0, 6),
          index: Math.max(0, Math.min(maxPtrIdx, Math.trunc(Number(p?.index) || 0))),
          color: allowedCols.has(p?.color) ? p.color : "green"
        }))
      : [];
    const vars = Array.isArray(f?.vars)
      ? f.vars.slice(0, 6).map((pair) => [
          String((Array.isArray(pair) ? pair[0] : pair?.key) ?? "").trim().slice(0, 10),
          String((Array.isArray(pair) ? pair[1] : pair?.val) ?? "").trim().slice(0, 12)
        ]).filter((pair) => pair[0] !== "")
      : [];
    return { caption, activeNode, activeLine, note, array, pointers, vars };
  });

  if (!mermaid && frames.length === 0) return null;
  return { mermaid, quickTip, complexity, frames };
}

async function callGemini(
  apiKey,
  modelId,
  spec,
  allowModelFallback = true,
  fallbackFrom = null,
  deadlineAt = Date.now() + TOTAL_DEADLINE_MS,
  externalSignal = null,
  fallbackReason = null
) {
  const url = `${API_BASE}/${encodeURIComponent(modelId)}:generateContent`;
  const userParts = [{ text: spec.userText }];
  if (spec.imageBase64 && spec.imageMimeType) {
    userParts.push({
      inline_data: {
        mime_type: spec.imageMimeType,
        data: spec.imageBase64
      }
    });
  }

  const payload = {
    contents: [{ role: "user", parts: userParts }],
    systemInstruction: { parts: [{ text: spec.systemInstruction }] }
  };

  const generationConfig = {};
  if (spec.jsonMode) {
    generationConfig.responseMimeType = "application/json";
  }
  const thinkingLevel = getThinkingLevelForModel(modelId);
  if (thinkingLevel) {
    generationConfig.thinkingConfig = { thinkingLevel };
  }
  if (Object.keys(generationConfig).length > 0) {
    payload.generationConfig = generationConfig;
  }

  let timeoutRetries = 0;
  let strippedThinkingConfig = false;
  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    if (externalSignal && externalSignal.aborted) {
      return { ok: false, code: "ABORTED", message: "Request cancelled." };
    }
    const remainingMs = deadlineAt - Date.now();
    if (remainingMs <= 1500) {
      return {
        ok: false,
        code: "NETWORK",
        message: "Request timed out while contacting Gemini API. Please retry."
      };
    }

    const perAttemptTimeout = Math.min(FETCH_TIMEOUT_MS, remainingMs);
    const attemptCtrl = new AbortController();
    let timedOut = false;
    const onExternalAbort = () => attemptCtrl.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        return { ok: false, code: "ABORTED", message: "Request cancelled." };
      }
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
    const timeoutId = setTimeout(() => {
      timedOut = true;
      attemptCtrl.abort();
    }, perAttemptTimeout);

    let response;
    let body = {};
    try {
      response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify(payload),
        signal: attemptCtrl.signal
      });
      body = await response.json().catch(() => ({}));
    } catch (err) {
      if (externalSignal && externalSignal.aborted && !timedOut) {
        return { ok: false, code: "ABORTED", message: "Request cancelled." };
      }
      if (timedOut || (err && (err.name === "TimeoutError" || err.name === "AbortError"))) {
        if (allowModelFallback && modelId !== S.DEFAULT_MODEL && deadlineAt - Date.now() > 6000) {
          return callGemini(apiKey, S.DEFAULT_MODEL, spec, false, modelId, deadlineAt, externalSignal, "Timeout");
        }
        if (timeoutRetries < 1 && attempt < MAX_RETRIES - 1 && deadlineAt - Date.now() > 5000) {
          timeoutRetries++;
          const okSleep = await sleepAbortable(BASE_DELAY_MS, externalSignal);
          if (!okSleep) return { ok: false, code: "ABORTED", message: "Request cancelled." };
          continue;
        }
        return {
          ok: false,
          code: "NETWORK",
          message: "Request timed out while contacting Gemini API. Please retry."
        };
      }
      return {
        ok: false,
        code: "NETWORK",
        message: "Network error reaching Gemini API. Check your internet connection and retry."
      };
    } finally {
      clearTimeout(timeoutId);
      if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
    }

    if (response.ok) {
      const candidate = body?.candidates?.[0];
      const finishReason = candidate?.finishReason || body?.promptFeedback?.blockReason || "";
      const rawParts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
      // Strictly exclude internal thinking parts (`thought: true`) so reasoning never leaks into HTML/JSON
      const answerParts = rawParts.filter((p) => p && !p.thought);
      const candidateText = answerParts
        .map((p) => p.text || "")
        .join("")
        .trim();

      if (!candidateText) {
        const hadThoughtOnly = rawParts.some((p) => p && p.thought);
        const reasonTag = finishReason || (hadThoughtOnly ? "THOUGHT_ONLY" : "");
        return {
          ok: false,
          code: "EMPTY_RESPONSE",
          message: reasonTag
            ? `Gemini returned an empty answer (${reasonTag}). Try Refresh or switch to 3.5 Flash-Lite.`
            : "Gemini returned an empty response. Please try again."
        };
      }
      return {
        ok: true,
        text: candidateText,
        modelUsed: modelId,
        fallbackFrom,
        fallbackReason,
        truncated: finishReason === "MAX_TOKENS"
      };
    }

    const errMsg = body?.error?.message || `HTTP ${response.status}`;

    // Explicit invalid API key (never fall back for an invalid key)
    if (response.status === 401 || (response.status === 400 && /api[_ ]?key/i.test(errMsg))) {
      return {
        ok: false,
        code: "INVALID_KEY",
        message: "Your Gemini API key appears invalid. Double-check it in Settings."
      };
    }

    // Safety net: if a model rejects thinkingConfig with 400, retry once without thinkingConfig
    if (
      response.status === 400 &&
      !strippedThinkingConfig &&
      payload.generationConfig &&
      payload.generationConfig.thinkingConfig &&
      /thinking/i.test(errMsg)
    ) {
      strippedThinkingConfig = true;
      delete payload.generationConfig.thinkingConfig;
      if (Object.keys(payload.generationConfig).length === 0) delete payload.generationConfig;
      continue;
    }

    // Automatic fallback on 402 (billing required), 404 (model unavailable), or 403 (model/tier access) -> Flash-Lite
    const isHard403KeyError = /api[_ ]?key.*invalid|invalid.*api[_ ]?key|api[_ ]?key.*not\s+valid|has not been used|disabled/i.test(errMsg);
    if (
      (response.status === 402 || response.status === 404 || response.status === 403) &&
      allowModelFallback &&
      modelId !== S.DEFAULT_MODEL
    ) {
      if (response.status !== 403 || !isHard403KeyError) {
        return callGemini(apiKey, S.DEFAULT_MODEL, spec, false, modelId, deadlineAt, externalSignal, `HTTP ${response.status}`);
      }
    }

    if (response.status === 402) {
      return {
        ok: false,
        code: "QUOTA_DAILY",
        message: "This Gemini model requires billing enabled on your Google AI Studio project. Switch to 3.5 Flash-Lite in Settings."
      };
    }

    if (response.status === 403) {
      return {
        ok: false,
        code: "INVALID_KEY",
        message: "Your Gemini API key lacks permission for this model or is invalid. Check it in Settings."
      };
    }

    // Automatic 429 quota/rate-limit fallback -> Flash-Lite (prevents 1-star BYOK quota frustration)
    if (response.status === 429) {
      if (allowModelFallback && modelId !== S.DEFAULT_MODEL) {
        return callGemini(apiKey, S.DEFAULT_MODEL, spec, false, modelId, deadlineAt, externalSignal, "429 Quota");
      }
      // Only treat explicit daily / zero-cap messages as QUOTA_DAILY so transient RPM 429s retry cleanly
      if (/limit:\s*0|per\s*day|daily|PerDay/i.test(errMsg)) {
        return {
          ok: false,
          code: "QUOTA_DAILY",
          message: "Your Gemini free-tier daily quota is exhausted. Wait for the daily reset or check your quota in Google AI Studio."
        };
      }
      const retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after"));
      const backoff = retryAfterMs !== null
        ? Math.max(BASE_DELAY_MS, retryAfterMs)
        : BASE_DELAY_MS * Math.pow(2, attempt);
      if (attempt < MAX_RETRIES - 1 && deadlineAt - Date.now() > backoff + 2500) {
        const okSleep = await sleepAbortable(backoff, externalSignal);
        if (!okSleep) return { ok: false, code: "ABORTED", message: "Request cancelled." };
        continue;
      }
      const waitHint = retryAfterMs && retryAfterMs >= 2000
        ? ` Retry in ~${Math.ceil(retryAfterMs / 1000)}s.`
        : " Wait a few seconds and retry.";
      return {
        ok: false,
        code: "RATE_LIMIT",
        message: `Gemini API rate limit reached (too many requests per minute).${waitHint}`
      };
    }

    // On 503/5xx: retry selected model ONCE after brief backoff before falling back to Flash-Lite
    if (response.status >= 500) {
      if (allowModelFallback && modelId !== S.DEFAULT_MODEL) {
        if (attempt === 0 && deadlineAt - Date.now() > 14000) {
          const okSleep = await sleepAbortable(1200, externalSignal);
          if (!okSleep) return { ok: false, code: "ABORTED", message: "Request cancelled." };
          continue;
        }
        return callGemini(apiKey, S.DEFAULT_MODEL, spec, false, modelId, deadlineAt, externalSignal, `${response.status} Busy`);
      }
      const retryDelay = BASE_DELAY_MS * Math.pow(2, attempt);
      if (attempt < MAX_RETRIES - 1 && deadlineAt - Date.now() > retryDelay + 2500) {
        const okSleep = await sleepAbortable(retryDelay, externalSignal);
        if (!okSleep) return { ok: false, code: "ABORTED", message: "Request cancelled." };
        continue;
      }
    }

    return {
      ok: false,
      code: "API_ERROR",
      message: `Gemini API error (${response.status}): ${errMsg}`
    };
  }

  return {
    ok: false,
    code: "API_ERROR",
    message: "Failed to get a response from Gemini after multiple retries."
  };
}

let cacheWriteQueue = Promise.resolve();

function enqueueCacheMutation(fn) {
  const run = cacheWriteQueue.then(fn, fn);
  cacheWriteQueue = run.catch(() => {});
  return run;
}

async function loadOrBuildCacheIndex() {
  const data = await chrome.storage.local.get(S.CACHE_INDEX_KEY);
  const existing = data[S.CACHE_INDEX_KEY];
  if (existing && typeof existing === "object" && !Array.isArray(existing)) {
    return { ...existing };
  }
  // One-time lightweight migration from existing cache keys
  const all = await chrome.storage.local.get(null);
  const idx = Object.create(null);
  for (const k of Object.keys(all)) {
    if (k.startsWith(S.CACHE_PREFIX)) {
      idx[k] = Number(all[k]?.timestamp) || Date.now();
    }
  }
  try { await chrome.storage.local.set({ [S.CACHE_INDEX_KEY]: idx }); } catch (_) {}
  return idx;
}

function saveToCache(key, entry) {
  return enqueueCacheMutation(async () => {
    try {
      const idx = await loadOrBuildCacheIndex();
      const cacheKeys = Object.keys(idx);

      if (cacheKeys.length >= S.MAX_CACHE_SIZE && !idx[key]) {
        cacheKeys.sort((a, b) => (idx[a] || 0) - (idx[b] || 0));
        const toRemove = cacheKeys.slice(0, Math.max(1, cacheKeys.length - S.MAX_CACHE_SIZE + 1));
        await chrome.storage.local.remove(toRemove);
        toRemove.forEach((k) => delete idx[k]);
      }

      idx[key] = Number(entry?.timestamp) || Date.now();
      await chrome.storage.local.set({ [key]: entry, [S.CACHE_INDEX_KEY]: idx });
    } catch (err) {
      try {
        const idx = await loadOrBuildCacheIndex();
        const cacheKeys = Object.keys(idx).sort((a, b) => (idx[a] || 0) - (idx[b] || 0));
        if (cacheKeys.length > 0) {
          const prune = cacheKeys.slice(0, 40);
          await chrome.storage.local.remove(prune);
          prune.forEach((k) => delete idx[k]);
          idx[key] = Number(entry?.timestamp) || Date.now();
          await chrome.storage.local.set({ [key]: entry, [S.CACHE_INDEX_KEY]: idx });
        }
      } catch (_) {
        // Non-fatal
      }
    }
  });
}

async function validateApiKey(apiKey) {
  const key = String(apiKey || "").trim();
  if (!key) {
    return { ok: false, code: "EMPTY", message: "Please enter a Gemini API key." };
  }

  try {
    const res = await fetch(`${API_BASE}?pageSize=5`, {
      method: "GET",
      headers: { "x-goog-api-key": key },
      signal: AbortSignal.timeout(8000)
    });

    if (res.ok) {
      return { ok: true, message: "API key verified and saved." };
    }

    const body = await res.json().catch(() => ({}));
    const msg = body?.error?.message || `HTTP ${res.status}`;

    if (res.status === 429) {
      return {
        ok: true,
        quotaExceeded: true,
        message: "API key verified and saved, though quota is currently rate-limited."
      };
    }
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      return {
        ok: false,
        code: "INVALID_KEY",
        message: "Invalid API key. Double-check the key copied from Google AI Studio."
      };
    }

    return { ok: false, code: "API_ERROR", message: `Validation error (${res.status}): ${msg}` };
  } catch (err) {
    return {
      ok: false,
      code: "NETWORK",
      message: "Could not reach Google Gemini API. Check your internet connection."
    };
  }
}

async function getCacheStats() {
  const idx = await loadOrBuildCacheIndex();
  return {
    ok: true,
    count: Object.keys(idx).length,
    legacyCount: 0,
    max: S.MAX_CACHE_SIZE
  };
}

function clearCache() {
  return enqueueCacheMutation(async () => {
    const all = await chrome.storage.local.get(null);
    const keys = Object.keys(all).filter(
      (k) => k.startsWith(S.CACHE_PREFIX) || k.startsWith(S.LEGACY_CACHE_PREFIX)
    );
    const toRemove = [...keys, S.CACHE_INDEX_KEY];
    await chrome.storage.local.remove(toRemove);
    return { ok: true, cleared: keys.length };
  });
}

function runSafeAsync(sendResponse, fn) {
  Promise.resolve()
    .then(fn)
    .catch((err) => {
      try {
        sendResponse({
          ok: false,
          code: "INTERNAL_ERROR",
          message: (err && err.message) ? `Unexpected error: ${err.message}` : "Unexpected extension error. Please retry."
        });
      } catch (_) {}
    });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.action) return;

  if (message.action === "openOptions") {
    chrome.runtime.openOptionsPage();
    sendResponse({ ok: true });
    return;
  }

  if (message.action === "abortAction") {
    if (message.targetAction) abortController(sender, message.targetAction);
    sendResponse({ ok: true });
    return;
  }

  if (message.action === "validateApiKey") {
    runSafeAsync(sendResponse, async () => sendResponse(await validateApiKey(message.apiKey)));
    return true;
  }

  if (message.action === "getCacheStats") {
    runSafeAsync(sendResponse, async () => sendResponse(await getCacheStats()));
    return true;
  }

  if (message.action === "clearCache") {
    runSafeAsync(sendResponse, async () => sendResponse(await clearCache()));
    return true;
  }

  if (message.action === "explainSnippet") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings to use Highlight-to-Explain."
        });
        return;
      }

      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const snippet = String(message.snippet || "").trim().slice(0, 360);
      if (!snippet) {
        sendResponse({ ok: false, code: "EMPTY", message: "No text selected." });
        return;
      }

      const spec = buildSnippetSpec(language, message.title, snippet, message.contextText, tonePreset);
      const { key: ctrlKey, ctrl } = acquireController(sender, "explainSnippet");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      sendResponse({
        ok: true,
        text: stripCodeFences(apiRes.text),
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  
  if (message.action === "coachSketch") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings to use Coach My Sketch."
        });
        return;
      }

      const dataUrl = String(message.imageDataUrl || "");
      const m = dataUrl.match(/^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/);
      if (!m || m[2].length < 80) {
        sendResponse({
          ok: false,
          code: "EMPTY",
          message: "Draw a quick diagram on the board first before asking Coach."
        });
        return;
      }

      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const spec = buildSketchCoachSpec(language, message.title, message.plainText, m[2], m[1], tonePreset);
      const { key: ctrlKey, ctrl } = acquireController(sender, "coachSketch");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      sendResponse({
        ok: true,
        text: stripCodeFences(apiRes.text),
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  if (message.action === "checkApproach") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings to use the Socratic Coach."
        });
        return;
      }

      const attempt = String(message.userAttempt || "").trim();
      if (attempt.length < 8) {
        sendResponse({
          ok: false,
          code: "EMPTY",
          message: "Paste your current code or briefly describe your approach first."
        });
        return;
      }

      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;

      const spec = buildCoachSpec(
        language,
        message.title,
        message.plainText,
        attempt,
        message.issueType,
        message.failingCase,
        tonePreset
      );

      const { key: ctrlKey, ctrl } = acquireController(sender, "checkApproach");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      sendResponse({
        ok: true,
        text: stripCodeFences(apiRes.text),
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  if (message.action === "diffDryRun") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings to run Diff vs. Brute Force Dry-Run."
        });
        return;
      }
      const userCode = String(message.userCode || "").trim().slice(0, 4500);
      if (userCode.length < 8) {
        sendResponse({ ok: false, code: "EMPTY", message: "Grab or paste your code first." });
        return;
      }
      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const failingCase = String(message.failingCase || "").trim().slice(0, 350);

      const spec = {
        systemInstruction: `You are a Socratic debugging dry-run assistant. Compare the user's code execution against a correct brute-force / problem-spec invariant on a small failing testcase (or Example 1 if none given) and pinpoint the EXACT first loop iteration or recursion step where the user's code state diverges — WITHOUT giving away replacement solution code.
${languageGuidance(language)}
${toneGuidance(tonePreset)}

STRICT RULES:
1. NEVER write corrected code or replacement snippets.
2. Return strictly valid JSON matching this EXACT schema:
{
  "divergedStep": "Iteration i=2 (or Step where bug triggers)",
  "expectedState": "What the problem invariant expects at this exact step (concise)",
  "actualState": "What the user's code actually holds/does at this exact step (concise)",
  "whyDiverged": "2-3 crisp sentences explaining WHY this step diverged (no spoilers/code).",
  "guidingQuestion": "1 sharp Socratic question guiding the user to fix it themselves.",
  "boardFrame": {
    "caption": "Divergence @ i=2: expected vs actual",
    "array": { "label": "nums", "values": ["2","7","11","15"], "highlights": { "2": "red" } },
    "pointers": [ { "label": "i", "index": 2, "color": "red" } ],
    "vars": [ ["expected", "..."], ["actual", "..."] ],
    "note": "Concise 1-2 line divergence summary for the Whiteboard sticky note."
  }
}
3. Keep array values to <= 8 elements from the failing case (or omit array as null if the problem is non-array). Allowed colors: "green", "amber", "blue", "red", "purple".`,
        userText: `Problem: ${message.title || "LeetCode Problem"}\nFailing Testcase (if provided): ${failingCase || "Infer a tiny edge case where this code fails, or trace Example 1"}\n\nProblem Statement:\n${String(message.plainText || "").slice(0, 2000)}\n\nUser's Code:\n${userCode}`,
        jsonMode: true
      };

      const { key: ctrlKey, ctrl } = acquireController(sender, "diffDryRun");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      const diff = parseDiffDryRunPayload(apiRes.text);
      if (!diff) {
        sendResponse({
          ok: false,
          code: "PARSE_ERROR",
          message: "Could not parse divergence dry-run cleanly. Please retry."
        });
        return;
      }

      sendResponse({
        ok: true,
        diff,
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  if (message.action === "visualizeCode") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings for AI Visual Code Trace (or use Instant Local Flowchart)."
        });
        return;
      }
      const code = String(message.userCode || "")
        .replace(/\r\n/g, "\n")
        .replace(/^(?:[ \t]*\n)+/, "")
        .trimEnd()
        .slice(0, 4500);
      if (code.trim().length < 8) {
        sendResponse({ ok: false, code: "EMPTY", message: "Paste your code first." });
        return;
      }
      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const sampleInput = String(message.sampleInput || "").trim().slice(0, 260);
      const numberedCode = code.split("\n").map((ln, idx) => `${idx + 1}: ${ln}`).join("\n");

      const spec = {
        systemInstruction: `You are a visual DSA whiteboard code tracer. Given a user's numbered code snippet and optional sample input, trace how the user's EXACT code runs and return STRICT JSON so a whiteboard can render the code block with a live red executing-line highlight + flowchart + step-by-step animated frames + highlighter markers + a quick tip.
${languageGuidance(language)}
${toneGuidance(tonePreset)}

STRICT RULES:
1. Trace the user's ACTUAL code faithfully (even if it has a bug — show where it goes!). NEVER output replacement solution code.
2. Return strictly valid JSON with this EXACT schema:
{
  "mermaid": "flowchart TD\\n  A([Start]) --> B[Init vars]\\n  B --> C{Loop cond}\\n  C -->|True| D[Update]\\n  D --> C\\n  C -->|False| E([Return])",
  "complexity": "Time: O(...) · Space: O(...)",
  "quickTip": "1-2 crisp sentences: what this code does well, its key invariant, or one subtle edge case / optimization tip.",
  "frames": [
    {
      "caption": "Step 1: Init L=0, R=3",
      "activeNode": "B",
      "activeLine": 2,
      "array": { "label": "nums", "values": ["2","7","11","15"], "highlights": { "0": "blue", "3": "red" } },
      "pointers": [ { "label": "L", "index": 0, "color": "blue" }, { "label": "R", "index": 3, "color": "red" } ],
      "vars": [ ["sum", "17"], ["best", "0"] ],
      "note": "Brief 1-sentence trace of what happens at this step."
    }
  ]
}
3. Keep mermaid clean with 5 to 8 concise nodes using IDs A, B, C, D, E, F, G, H (single uppercase letters) and standard shapes ([Start]), [Step], {Condition?}.
4. Provide 4 to 6 concrete step frames tracing a small input (use the provided sample input or Example 1). Each frame MUST specify:
   - "activeNode": matching a node ID in "mermaid"
   - "activeLine": exact 1-based integer line number from the numbered User Code currently executing in that step!
5. Allowed highlight/pointer colors: "green", "amber", "blue", "red", "purple".`,
        userText: `Problem: ${message.title || "Algorithm Code"}\nSample Input: ${sampleInput || "Infer a tiny 4-5 element example from the problem or code"}\n\nProblem Context:\n${String(message.plainText || "").slice(0, 1200)}\n\nNumbered User Code:\n${numberedCode}`,
        jsonMode: true
      };

      const { key: ctrlKey, ctrl } = acquireController(sender, "visualizeCode");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      const trace = parseVisualTracePayload(apiRes.text);
      if (!trace) {
        sendResponse({
          ok: false,
          code: "PARSE_ERROR",
          message: "Could not parse visual trace cleanly. Try again or use Local Flowchart."
        });
        return;
      }

      trace.sourceCode = code;
      sendResponse({
        ok: true,
        trace,
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  if (message.action === "analyzeComplexity") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset"
      ]);
      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Add your free Gemini API key in Settings for AI Big-O verification."
        });
        return;
      }
      const code = String(message.userAttempt || "").trim().slice(0, 4000);
      if (code.length < 8) {
        sendResponse({ ok: false, code: "EMPTY", message: "Paste your solution code first." });
        return;
      }
      const language = S.resolveLanguage(stored.selectedLanguage);
      const modelId = S.resolveModelId(stored.selectedModel);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const targetStr = message.targetComplexity ? `Constraint Target: ${message.targetComplexity}` : "";

      const spec = {
        systemInstruction: `You are a concise algorithm complexity analyzer.
${languageGuidance(language)}
${toneGuidance(tonePreset)}

STRICT RULES:
1. Analyze ONLY the Time Complexity and Space Complexity of the user's code and compare it against the problem's constraints.
2. NEVER write corrected solution code or spoil the optimal algorithm.
3. Return strictly plain text in 3 short lines:
Time: O(...) — brief reason
Space: O(...) — brief reason
Verdict: Will Pass / Borderline / Likely TLE — 1 crisp sentence comparing against constraints.`,
        userText: `Problem: ${message.title || "LeetCode Problem"}\n${targetStr}\n\nProblem Constraints:\n${String(message.plainText || "").slice(0, 1500)}\n\nUser Code:\n${code}`,
        jsonMode: false
      };

      const { key: ctrlKey, ctrl } = acquireController(sender, "analyzeComplexity");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }
      sendResponse({
        ok: true,
        text: stripCodeFences(apiRes.text),
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null
      });
    });
    return true;
  }

  if (message.action === "processProblem") {
    runSafeAsync(sendResponse, async () => {
      const stored = await chrome.storage.local.get([
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "defaultMode",
        "tonePreset"
      ]);

      const apiKey = (stored.geminiApiKey || "").trim();
      if (!apiKey) {
        sendResponse({
          ok: false,
          code: "MISSING_KEY",
          message: "Gemini API key not set. Open Settings to paste your free Google AI Studio key."
        });
        return;
      }

      const mode = S.MODES[message.mode] ? message.mode : (stored.defaultMode || S.DEFAULT_SETTINGS.defaultMode);
      const language = S.resolveLanguage(message.language || stored.selectedLanguage);
      const tonePreset = stored.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
      const modelId = S.resolveModelId(stored.selectedModel);
      const slug = message.slug || "problem";
      const forceRefresh = Boolean(message.forceRefresh);
      const cacheKey = buildCacheKey(slug, mode, language, tonePreset, modelId);

      if (!forceRefresh) {
        const cachedData = await chrome.storage.local.get(cacheKey);
        const entry = cachedData[cacheKey];
        if (entry && entry.timestamp && Date.now() - entry.timestamp < S.CACHE_TTL_MS) {
          sendResponse({
            ok: true,
            cached: true,
            mode,
            language,
            model: entry.model || modelId,
            fallbackFrom: null,
            html: entry.html || null,
            hints: entry.hints || null,
            cases: entry.cases || null
          });
          return;
        }
      }

      const spec = buildRequestSpec(
        mode,
        language,
        message.title || slug,
        message.html || "",
        message.plainText || "",
        tonePreset
      );

      const { key: ctrlKey, ctrl } = acquireController(sender, "processProblem");
      let apiRes;
      try {
        apiRes = await callGemini(apiKey, modelId, spec, true, null, Date.now() + TOTAL_DEADLINE_MS, ctrl.signal);
      } finally {
        releaseController(ctrlKey, ctrl);
      }
      if (!apiRes.ok) {
        sendResponse(apiRes);
        return;
      }

      const isTruncated = Boolean(apiRes.truncated);
      const effectiveCacheKey = apiRes.fallbackFrom
        ? buildCacheKey(slug, mode, language, tonePreset, apiRes.modelUsed)
        : cacheKey;

      if (mode === "hints") {
        const hints = parseHintsPayload(apiRes.text);
        if (!hints || hints.length === 0) {
          sendResponse({
            ok: false,
            code: "PARSE_ERROR",
            message: "Could not parse progressive hints cleanly. Click Refresh to try again."
          });
          return;
        }

        if (!isTruncated) {
          await saveToCache(effectiveCacheKey, {
            hints,
            model: apiRes.modelUsed,
            timestamp: Date.now()
          });
        }

        sendResponse({
          ok: true,
          cached: false,
          truncated: isTruncated,
          mode,
          language,
          model: apiRes.modelUsed,
          fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null,
          html: null,
          hints,
          cases: null
        });
        return;
      }

      if (mode === "edgecases") {
        const cases = parseEdgeCasesPayload(apiRes.text);
        if (!cases || cases.length === 0) {
          sendResponse({
            ok: false,
            code: "PARSE_ERROR",
            message: "Could not parse edge-case test inputs cleanly. Click Refresh to try again."
          });
          return;
        }

        if (!isTruncated) {
          await saveToCache(effectiveCacheKey, {
            cases,
            model: apiRes.modelUsed,
            timestamp: Date.now()
          });
        }

        sendResponse({
          ok: true,
          cached: false,
          truncated: isTruncated,
          mode,
          language,
          model: apiRes.modelUsed,
          fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null,
          html: null,
          hints: null,
          cases
        });
        return;
      }

      const html = stripCodeFences(apiRes.text);
      if (!isTruncated) {
        await saveToCache(effectiveCacheKey, {
          html,
          model: apiRes.modelUsed,
          timestamp: Date.now()
        });
      }

      sendResponse({
        ok: true,
        cached: false,
        truncated: isTruncated,
        mode,
        language,
        model: apiRes.modelUsed,
        fallbackFrom: apiRes.fallbackFrom || null,
        fallbackReason: apiRes.fallbackReason || null,
        html,
        hints: null,
        cases: null
      });
    });
    return true;
  }
});
