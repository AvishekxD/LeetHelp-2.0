(function () {
  "use strict";

  const S = globalThis.LEETHELP_SHARED;

  // Header & Tabs
  const keyBadge = document.getElementById("keyBadge");
  const setupBanner = document.getElementById("setupBanner");
  const setupBtn = document.getElementById("setupBtn");
  const spStorageWarnCard = document.getElementById("spStorageWarnCard");
  const spStorageWarnBytes = document.getElementById("spStorageWarnBytes");
  const spDelBoardImgsBtn = document.getElementById("spDelBoardImgsBtn");
  const spManageBoardsBtn = document.getElementById("spManageBoardsBtn");
  const openOptionsBtn = document.getElementById("openOptionsBtn");
  const footerOptionsBtn = document.getElementById("footerOptionsBtn");

  const tabControlsBtn = document.getElementById("tabControlsBtn");
  const tabCoachBtn = document.getElementById("tabCoachBtn");
  const tabNotesBtn = document.getElementById("tabNotesBtn");
  const tabSheetsBtn = document.getElementById("tabSheetsBtn");
  const notesCountBadge = document.getElementById("notesCountBadge");
  const viewControls = document.getElementById("viewControls");
  const viewCoach = document.getElementById("viewCoach");
  const viewNotes = document.getElementById("viewNotes");
  const viewSheets = document.getElementById("viewSheets");

  // Controls View
  const problemTitle = document.getElementById("problemTitle");
  const problemMeta = document.getElementById("problemMeta");
  const problemControls = document.getElementById("problemControls");
  const standbyBox = document.getElementById("standbyBox");
  const actionStatus = document.getElementById("actionStatus");

  const btnTranslateSub = document.getElementById("btnTranslateSub");
  const togglePageBtn = document.getElementById("togglePageBtn");
  const regenPageBtn = document.getElementById("regenPageBtn");
  const toggleBoardBtn = document.getElementById("toggleBoardBtn");
  const toggleBoardLabel = document.getElementById("toggleBoardLabel");

  // Pacing Timer
  const timer15 = document.getElementById("timer15");
  const timer25 = document.getElementById("timer25");
  const timer40 = document.getElementById("timer40");
  const timerDisplay = document.getElementById("timerDisplay");
  const timerStartBtn = document.getElementById("timerStartBtn");
  const timerResetBtn = document.getElementById("timerResetBtn");
  const timerWrapUpBtn = document.getElementById("timerWrapUpBtn");
  const timerNudge = document.getElementById("timerNudge");
  const scorecardBox = document.getElementById("scorecardBox");
  const closeScorecardBtn = document.getElementById("closeScorecardBtn");
  const scorecardMetrics = document.getElementById("scorecardMetrics");
  const scorecardBoardLine = document.getElementById("scorecardBoardLine");
  const saveScorecardBtn = document.getElementById("saveScorecardBtn");

  // Complexity, Overflow Radar & Pre-Submit Checklist
  const complexityCard = document.getElementById("complexityCard");
  const compTarget = document.getElementById("compTarget");
  const compConstraint = document.getElementById("compConstraint");
  const compNote = document.getElementById("compNote");
  const compPatterns = document.getElementById("compPatterns");
  const overflowRadarBox = document.getElementById("overflowRadarBox");
  const patternWarmupCard = document.getElementById("patternWarmupCard");
  const warmupScorePill = document.getElementById("warmupScorePill");
  const warmupStartBtn = document.getElementById("warmupStartBtn");
  const warmupIdleNote = document.getElementById("warmupIdleNote");
  const warmupBody = document.getElementById("warmupBody");
  const warmupClock = document.getElementById("warmupClock");
  const warmupBarFill = document.getElementById("warmupBarFill");
  const warmupChoices = document.getElementById("warmupChoices");
  const warmupResult = document.getElementById("warmupResult");
  const copyDiscussMdBtn = document.getElementById("copyDiscussMdBtn");
  const preSubmitToggleBtn = document.getElementById("preSubmitToggleBtn");
  const preSubmitBody = document.getElementById("preSubmitBody");
  const preSubmitList = document.getElementById("preSubmitList");
  const preSubmitReadyBadge = document.getElementById("preSubmitReadyBadge");

  const toggleBlindMode = document.getElementById("toggleBlindMode");
  const toggleTranslatePill = document.getElementById("toggleTranslatePill");
  const toggleBoardPill = document.getElementById("toggleBoardPill");
  const toggleComplexity = document.getElementById("toggleComplexity");
  const toggleHighlight = document.getElementById("toggleHighlight");

  const languageSelect = document.getElementById("languageSelect");
  const modelSelect = document.getElementById("modelSelect");
  const toneSelect = document.getElementById("toneSelect");
  const dispReplace = document.getElementById("dispReplace");
  const dispBelow = document.getElementById("dispBelow");

  const cacheText = document.getElementById("cacheText");
  const cacheFill = document.getElementById("cacheFill");
  const clearCacheBtn = document.getElementById("clearCacheBtn");

  // Coach View
  const coachProblemTitle = document.getElementById("coachProblemTitle");
  const coachFormWrap = document.getElementById("coachFormWrap");
  const coachStandbyMsg = document.getElementById("coachStandbyMsg");
  const coachIssueRow = document.getElementById("coachIssueRow");
  const coachGrabCodeBtn = document.getElementById("coachGrabCodeBtn");
  const coachAttemptInput = document.getElementById("coachAttemptInput");
  const coachFailingInput = document.getElementById("coachFailingInput");
  const coachRunBtn = document.getElementById("coachRunBtn");
  const coachClearBtn = document.getElementById("coachClearBtn");
  const coachDiffBtn = document.getElementById("coachDiffBtn");
  const coachDiffCard = document.getElementById("coachDiffCard");
  const coachDiffBadge = document.getElementById("coachDiffBadge");
  const coachDiffStep = document.getElementById("coachDiffStep");
  const coachDiffExpected = document.getElementById("coachDiffExpected");
  const coachDiffActual = document.getElementById("coachDiffActual");
  const coachDiffWhy = document.getElementById("coachDiffWhy");
  const coachDiffQ = document.getElementById("coachDiffQ");
  const coachDiffToBoardBtn = document.getElementById("coachDiffToBoardBtn");
  const coachBigOLocalBtn = document.getElementById("coachBigOLocalBtn");
  const coachBigOAiBtn = document.getElementById("coachBigOAiBtn");
  const coachBigOCard = document.getElementById("coachBigOCard");
  const coachBigOModeBadge = document.getElementById("coachBigOModeBadge");
  const coachEstTime = document.getElementById("coachEstTime");
  const coachEstSpace = document.getElementById("coachEstSpace");
  const coachBigOVerdict = document.getElementById("coachBigOVerdict");
  const coachBigOSignals = document.getElementById("coachBigOSignals");
  const coachOutputCard = document.getElementById("coachOutputCard");
  const coachMetaBadge = document.getElementById("coachMetaBadge");
  const coachOutputBody = document.getElementById("coachOutputBody");

  // Notes & Spaced Repetition View
  const streakBadge = document.getElementById("streakBadge");
  const todayReviewCount = document.getElementById("todayReviewCount");
  const streakHeatmap = document.getElementById("streakHeatmap");
  const nextDueBtn = document.getElementById("nextDueBtn");
  const weakRadarCard = document.getElementById("weakRadarCard");
  const radarSummaryLabel = document.getElementById("radarSummaryLabel");
  const weakPatternBars = document.getElementById("weakPatternBars");
  const topMistakesWrap = document.getElementById("topMistakesWrap");
  const topMistakesChips = document.getElementById("topMistakesChips");
  const dueReviewCard = document.getElementById("dueReviewCard");
  const quizModeToggleBtn = document.getElementById("quizModeToggleBtn");
  const coldRecallBox = document.getElementById("coldRecallBox");
  const quizCounter = document.getElementById("quizCounter");
  const quizClock = document.getElementById("quizClock");
  const quizProgressFill = document.getElementById("quizProgressFill");
  const quizTitle = document.getElementById("quizTitle");
  const quizPrompt = document.getElementById("quizPrompt");
  const quizAnswerBox = document.getElementById("quizAnswerBox");
  const quizTagsRow = document.getElementById("quizTagsRow");
  const quizNoteText = document.getElementById("quizNoteText");
  const quizRevealBtn = document.getElementById("quizRevealBtn");
  const quizRateRow = document.getElementById("quizRateRow");

  // Cheat-Sheets View
  const toggleNewSheetBtn = document.getElementById("toggleNewSheetBtn");
  const newSheetForm = document.getElementById("newSheetForm");
  const newSheetTitle = document.getElementById("newSheetTitle");
  const newSheetCat = document.getElementById("newSheetCat");
  const newSheetCode = document.getElementById("newSheetCode");
  const saveNewSheetBtn = document.getElementById("saveNewSheetBtn");
  const cancelNewSheetBtn = document.getElementById("cancelNewSheetBtn");
  const sheetsSearchInput = document.getElementById("sheetsSearchInput");
  const sheetsCatRow = document.getElementById("sheetsCatRow");
  const sheetsList = document.getElementById("sheetsList");
  const dueCountPill = document.getElementById("dueCountPill");
  const dueList = document.getElementById("dueList");
  const noteProblemTitle = document.getElementById("noteProblemTitle");
  const noteSaveState = document.getElementById("noteSaveState");
  const noteEditorWrap = document.getElementById("noteEditorWrap");
  const noteStandbyMsg = document.getElementById("noteStandbyMsg");
  const patternTagsWrap = document.getElementById("patternTagsWrap");
  const mistakeTagsWrap = document.getElementById("mistakeTagsWrap");
  const noteTextarea = document.getElementById("noteTextarea");
  const noteNextReviewLabel = document.getElementById("noteNextReviewLabel");
  const confidenceRow = document.getElementById("confidenceRow");
  const deleteNoteBtn = document.getElementById("deleteNoteBtn");
  const savedNotesTotal = document.getElementById("savedNotesTotal");
  const notesBackupBtn = document.getElementById("notesBackupBtn");
  const notesSearchInput = document.getElementById("notesSearchInput");
  const notesList = document.getElementById("notesList");

  let activeTabId = null;
  let hasApiKey = false;
  let currentState = null;

  // Coach & Diff Dry-Run state
  let selectedIssue = "Wrong Answer";
  let lastCoachSlug = null;
  let lastDiffResult = null;
  let lastScorecardSummary = "";
  let coachReqSeq = 0;
  let diffReqSeq = 0;
  let bigOReqSeq = 0;

  function abortSidePanelAi(targetAction) {
    try {
      chrome.runtime.sendMessage({ action: "abortAction", targetAction }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_) {}
  }

  function resetCoachInFlightUi() {
    coachReqSeq++; diffReqSeq++; bigOReqSeq++;
    abortSidePanelAi("checkApproach");
    abortSidePanelAi("diffDryRun");
    abortSidePanelAi("analyzeComplexity");
    coachRunBtn.disabled = false;
    coachRunBtn.textContent = "Get Socratic Nudge";
    coachDiffBtn.disabled = false;
    coachDiffBtn.textContent = "⇄ Diff vs. Brute Force";
    coachBigOAiBtn.disabled = false;
    coachBigOAiBtn.textContent = "✦ Verify Big-O (AI)";
  }

  // Pattern Recognition Warmup (10s) state
  let warmupTimer = null;
  let warmupSecLeft = 10;
  let warmupCorrect = 0;
  let warmupTotal = 0;
  let warmupAnsweredSlug = null;
  let warmupActiveSlug = null;
  let quotaDebounceTimer = null;

  // Cold Recall Quiz state
  let isQuizMode = false;
  let quizQueue = [];
  let quizIdx = 0;
  let quizSecLeft = 30;
  let quizTimer = null;

  // Notes, Custom Tags, Streak & Sheets state
  let allNotes = Object.create(null);
  let streakMap = Object.create(null);
  let customTagsList = [];
  let customSheetsList = [];
  let activeNoteSlug = null;
  let selectedTags = new Set();
  let selectedMistakes = new Set();
  let activeConfidence = null;
  let activeNextReviewAt = null;
  let saveDebounceTimer = null;
  let isWritingNotesSelf = false;
  let activeSheetCategory = "All";
  let nextDueSlug = null;

  // Pacing Timer state
  let timerTotalSec = 25 * 60;
  let timerRemainingSec = 25 * 60;
  let timerInterval = null;
  let timerRunning = false;

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-lc-theme", theme === "light" ? "light" : "dark");
  }

  function switchTab(tab) {
    if (tab !== "notes" && isQuizMode) {
      stopQuizTimer();
      isQuizMode = false;
      coldRecallBox.hidden = true;
      dueList.hidden = false;
      quizModeToggleBtn.textContent = "🧠 Quiz Me";
      quizModeToggleBtn.classList.remove("active");
    }
    const map = [
      { id: "controls", btn: tabControlsBtn, view: viewControls },
      { id: "coach", btn: tabCoachBtn, view: viewCoach },
      { id: "notes", btn: tabNotesBtn, view: viewNotes },
      { id: "sheets", btn: tabSheetsBtn, view: viewSheets }
    ];
    map.forEach((entry) => {
      const active = entry.id === tab;
      entry.btn.classList.toggle("active", active);
      entry.btn.setAttribute("aria-selected", String(active));
      entry.view.hidden = !active;
    });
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

  function populateSelects() {
    S.LANGUAGES.forEach((lang) => {
      const opt = document.createElement("option");
      opt.value = lang.value;
      opt.textContent = lang.label;
      languageSelect.appendChild(opt);
    });

    S.MODELS.forEach((model) => {
      const opt = document.createElement("option");
      opt.value = model.id;
      opt.textContent = `${model.label} (${model.badge})`;
      modelSelect.appendChild(opt);
    });

    S.TONE_PRESETS.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.id;
      opt.textContent = t.label;
      toneSelect.appendChild(opt);
    });

    renderPatternTagButtons();
    renderMistakeTagButtons();

    S.REVIEW_INTERVALS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sp-sr-btn";
      btn.dataset.conf = item.id;
      const lbl = document.createElement("span");
      lbl.textContent = item.label;
      const sm = document.createElement("small");
      sm.textContent = item.tag;
      btn.appendChild(lbl);
      btn.appendChild(sm);
      btn.addEventListener("click", () => {
        activeConfidence = item.id;
        activeNextReviewAt = Date.now() + item.days * S.DAY_MS;
        syncConfidenceButtons();
        persistCurrentNoteNow();
        recordReviewActivity();
      });
      confidenceRow.appendChild(btn);
    });
  }

  function renderPatternTagButtons() {
    patternTagsWrap.textContent = "";
    const allTags = S.getAllTags(customTagsList);
    allTags.forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sp-tag-btn" + (selectedTags.has(tag) ? " selected" : "");
      btn.dataset.tag = tag;
      btn.textContent = tag;
      btn.addEventListener("click", () => {
        if (selectedTags.has(tag)) selectedTags.delete(tag);
        else selectedTags.add(tag);
        syncPatternTagButtons();
        scheduleNoteSave();
      });
      patternTagsWrap.appendChild(btn);
    });
  }

  function syncPatternTagButtons() {
    patternTagsWrap.querySelectorAll(".sp-tag-btn").forEach((btn) => {
      btn.classList.toggle("selected", selectedTags.has(btn.dataset.tag));
    });
  }

  function renderMistakeTagButtons() {
    mistakeTagsWrap.textContent = "";
    (S.MISTAKE_TAGS || []).forEach((tag) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sp-tag-btn is-mistake" + (selectedMistakes.has(tag) ? " selected" : "");
      btn.dataset.mistake = tag;
      btn.textContent = tag;
      btn.addEventListener("click", () => {
        if (selectedMistakes.has(tag)) selectedMistakes.delete(tag);
        else selectedMistakes.add(tag);
        syncMistakeTagButtons();
        scheduleNoteSave();
      });
      mistakeTagsWrap.appendChild(btn);
    });
  }

  function syncMistakeTagButtons() {
    mistakeTagsWrap.querySelectorAll(".sp-tag-btn").forEach((btn) => {
      btn.classList.toggle("selected", selectedMistakes.has(btn.dataset.mistake));
    });
  }

  function syncConfidenceButtons() {
    confidenceRow.querySelectorAll(".sp-sr-btn").forEach((btn) => {
      btn.classList.toggle("selected", btn.dataset.conf === activeConfidence);
    });
    if (activeNextReviewAt) {
      if (activeNextReviewAt <= Date.now()) {
        noteNextReviewLabel.textContent = "Due now";
      } else {
        noteNextReviewLabel.textContent = `Next: ${formatShortDate(activeNextReviewAt)}`;
      }
    } else {
      noteNextReviewLabel.textContent = "Not scheduled";
    }
  }

  // ---- Interview Pacing Timer ----
  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateTimerUi() {
    timerDisplay.textContent = formatClock(timerRemainingSec);
    timerDisplay.classList.toggle("is-done", timerRemainingSec === 0);
    timerDisplay.classList.toggle(
      "is-warn",
      timerRemainingSec > 0 && timerRemainingSec <= Math.floor(timerTotalSec * 0.25)
    );
    timerStartBtn.textContent = timerRunning ? "Pause" : (timerRemainingSec < timerTotalSec && timerRemainingSec > 0 ? "Resume" : "Start");

    if (timerRemainingSec === 0) {
      timerNudge.textContent = "Time's up! Wrap up your solution or check Edge Cases / Hints to review.";
      timerNudge.hidden = false;
    } else if (timerRunning && timerRemainingSec <= Math.floor(timerTotalSec / 2)) {
      timerNudge.textContent = "Halfway through — if you're still stuck on the approach, try Hint 1.";
      timerNudge.hidden = false;
    } else {
      timerNudge.hidden = true;
    }
  }

  function stopTimerInterval() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerRunning = false;
  }

  function setTimerPreset(mins) {
    stopTimerInterval();
    timerTotalSec = mins * 60;
    timerRemainingSec = timerTotalSec;
    [timer15, timer25, timer40].forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.mins) === mins);
    });
    updateTimerUi();
  }

  function toggleTimer() {
    if (timerRunning) {
      stopTimerInterval();
      updateTimerUi();
      return;
    }
    if (timerRemainingSec <= 0) {
      timerRemainingSec = timerTotalSec;
    }
    timerRunning = true;
    updateTimerUi();
    timerInterval = setInterval(() => {
      if (timerRemainingSec > 0) {
        timerRemainingSec -= 1;
      }
      if (timerRemainingSec <= 0) {
        stopTimerInterval();
        openInterviewScorecard();
      }
      updateTimerUi();
    }, 1000);
  }

  function updateDisplayButtons(mode) {
    dispReplace.classList.toggle("active", mode === "replace");
    dispBelow.classList.toggle("active", mode === "below");
  }

  function showStatus(msg) {
    actionStatus.textContent = msg;
    actionStatus.hidden = !msg;
  }

  function checkSidePanelStorageQuota() {
    const warnLimit = S.STORAGE_WARN_BYTES || 5 * 1024 * 1024;
    const maxLimit = S.STORAGE_QUOTA_BYTES || 10 * 1024 * 1024;
    const apply = (bytes) => {
      if (bytes >= warnLimit) {
        spStorageWarnCard.hidden = false;
        spStorageWarnCard.classList.toggle("is-critical", bytes >= maxLimit * 0.8);
        spStorageWarnBytes.textContent = `${(bytes / (1024 * 1024)).toFixed(2)} MB / 10 MB`;
      } else {
        spStorageWarnCard.hidden = true;
      }
    };
    if (chrome.storage.local.getBytesInUse) {
      chrome.storage.local.getBytesInUse(null, (b) => apply(Number(b) || 0));
    }
  }

  function refreshCacheStats() {
    chrome.runtime.sendMessage({ action: "getCacheStats" }, (res) => {
      if (chrome.runtime.lastError || !res || !res.ok) return;
      const pct = Math.min(100, Math.round((res.count / res.max) * 100));
      cacheText.textContent = `${res.count} / ${res.max} cached problem views`;
      cacheFill.style.width = `${pct}%`;
    });
    checkSidePanelStorageQuota();
  }

  function renderComplexity(comp, overflow) {
    const hasComp = Boolean(comp && toggleComplexity.checked);
    const hasOv = Boolean(overflow && toggleComplexity.checked && Array.isArray(overflow.warnings) && overflow.warnings.length > 0);
    if (!hasComp && !hasOv) {
      complexityCard.hidden = true;
      return;
    }
    complexityCard.hidden = false;
    compTarget.textContent = hasComp ? `Target: ${comp.target}` : "Overflow Warning Detected";
    compConstraint.textContent = hasComp ? comp.matchedLine : "";
    compConstraint.hidden = !hasComp;
    compNote.textContent = hasComp ? comp.note : "";
    compNote.hidden = !hasComp;
    compPatterns.textContent = "";
    if (hasComp) {
      (comp.patterns || []).forEach((p) => {
        const chip = document.createElement("span");
        chip.className = "sp-chip";
        chip.textContent = p;
        compPatterns.appendChild(chip);
      });
    }
    if (hasOv) {
      overflowRadarBox.hidden = false;
      overflowRadarBox.classList.toggle("is-danger", overflow.severity === "danger");
      overflowRadarBox.textContent = "";
      overflow.warnings.forEach((w) => {
        const line = document.createElement("div");
        const st = document.createElement("strong");
        st.textContent = `⚠ ${w.tag}: `;
        line.appendChild(st);
        line.appendChild(document.createTextNode(w.detail));
        overflowRadarBox.appendChild(line);
      });
    } else {
      overflowRadarBox.hidden = true;
    }
  }

  function renderPreSubmitChecklist() {
    const items = S.buildPreSubmitChecklist(allNotes, currentState?.overflow || null);
    preSubmitList.textContent = "";
    preSubmitReadyBadge.hidden = true;

    const checkboxes = [];
    items.forEach((it) => {
      const lbl = document.createElement("label");
      lbl.className = "sp-chk-item";
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.addEventListener("change", () => {
        lbl.classList.toggle("is-checked", cb.checked);
        preSubmitReadyBadge.hidden = !checkboxes.every((x) => x.checked);
      });
      checkboxes.push(cb);

      const copy = document.createElement("span");
      const tag = document.createElement("span");
      tag.className = "sp-chk-tag";
      tag.textContent = it.tag;
      copy.appendChild(tag);
      copy.appendChild(document.createTextNode(it.text));

      lbl.appendChild(cb);
      lbl.appendChild(copy);
      preSubmitList.appendChild(lbl);
    });
  }

  function openInterviewScorecard() {
    const elapsedSec = Math.max(0, timerTotalSec - timerRemainingSec);
    const timeStr = `${formatClock(elapsedSec)} / ${formatClock(timerTotalSec)}`;
    const hintsUsed = Number(currentState?.hintsUsed) || 0;
    const compTargetStr = currentState?.complexity?.target || "—";
    const mistakesStr = selectedMistakes.size > 0 ? Array.from(selectedMistakes).join(", ") : "None logged";

    scorecardBox.hidden = false;
    scorecardMetrics.textContent = "";
    [
      ["Time Spent", timeStr],
      ["Hints Used", `${hintsUsed} / 3`],
      ["Target Big-O", compTargetStr],
      ["Bug Traps", mistakesStr]
    ].forEach(([k, v]) => {
      const cell = document.createElement("div");
      cell.className = "sp-sc-cell";
      const sp = document.createElement("span"); sp.textContent = k;
      const st = document.createElement("strong"); st.textContent = v;
      cell.appendChild(sp); cell.appendChild(st);
      scorecardMetrics.appendChild(cell);
    });

    const finalizeSummary = (boardSummary) => {
      const bLine = boardSummary ? `Board: ${boardSummary.replace(/\n+/g, " | ").slice(0, 140)}` : "Board: No sketch captured";
      scorecardBoardLine.textContent = bLine;
      lastScorecardSummary = `[Mock Interview Scorecard · ${S.getLocalDateKey()}]\nTime: ${timeStr} · Hints: ${hintsUsed}/3 · Target: ${compTargetStr}\nTraps: ${mistakesStr}${boardSummary ? `\n${bLine}` : ""}`;
    };

    if (activeTabId) {
      chrome.tabs.sendMessage(activeTabId, { action: "getBoardSummary" }, (res) => {
        if (chrome.runtime.lastError || !res || !res.ok) finalizeSummary("");
        else finalizeSummary(res.summary || "");
      });
    } else {
      finalizeSummary("");
    }
  }

  // ---- v3.6.0: 10-Second Pattern Recognition Warmup ----
  function stopWarmupTimer() {
    if (warmupTimer) { clearInterval(warmupTimer); warmupTimer = null; }
  }

  function finishWarmupAttempt(pickedPattern) {
    stopWarmupTimer();
    const w = currentState && currentState.warmup;
    if (!w) return;
    const slug = currentState.slug || "";
    const isHit = pickedPattern && Array.isArray(w.acceptedPatterns) && w.acceptedPatterns.includes(pickedPattern);
    if (warmupAnsweredSlug !== slug) {
      warmupTotal++;
      if (isHit) warmupCorrect++;
      warmupAnsweredSlug = slug;
    }
    warmupScorePill.textContent = `${warmupCorrect}/${warmupTotal}`;
    warmupChoices.querySelectorAll(".sp-warmup-choice").forEach((b) => {
      b.disabled = true;
      const p = b.dataset.pat;
      if (w.acceptedPatterns.includes(p)) b.classList.add("is-correct");
      else if (p === pickedPattern) b.classList.add("is-wrong");
    });
    warmupResult.hidden = false;
    warmupResult.classList.toggle("is-miss", !isHit);
    warmupResult.textContent = isHit
      ? `✓ Spot on (${pickedPattern})! ${w.explanation}`
      : `${pickedPattern ? `Close (${pickedPattern})` : "Time's up"} — Best fit: ${w.primaryPattern}. ${w.explanation}`;
    warmupStartBtn.textContent = "Retry";
  }

  function startPatternWarmup() {
    const w = currentState && currentState.warmup;
    if (!w) return;
    stopWarmupTimer();
    warmupIdleNote.hidden = true;
    warmupBody.hidden = false;
    warmupResult.hidden = true;
    warmupStartBtn.textContent = "Restart";

    warmupChoices.textContent = "";
    (w.choices || []).forEach((pat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sp-warmup-choice";
      btn.dataset.pat = pat;
      btn.textContent = pat;
      btn.addEventListener("click", () => finishWarmupAttempt(pat));
      warmupChoices.appendChild(btn);
    });

    warmupSecLeft = 10;
    const syncClock = () => {
      warmupClock.textContent = `${warmupSecLeft}s`;
      warmupBarFill.style.width = `${Math.round((warmupSecLeft / 10) * 100)}%`;
    };
    syncClock();
    warmupTimer = setInterval(() => {
      warmupSecLeft = Math.max(0, warmupSecLeft - 1);
      syncClock();
      if (warmupSecLeft <= 0) finishWarmupAttempt(null);
    }, 1000);
  }

  function syncPatternWarmupCard(state) {
    if (!state || !state.isProblemPage || !state.warmup) {
      stopWarmupTimer();
      warmupActiveSlug = null;
      warmupBody.hidden = true;
      warmupIdleNote.hidden = false;
      warmupStartBtn.textContent = "Start Drill";
      patternWarmupCard.hidden = true;
      return;
    }
    patternWarmupCard.hidden = false;
    warmupScorePill.textContent = warmupTotal > 0 ? `${warmupCorrect}/${warmupTotal}` : "10s";
    if (warmupActiveSlug !== state.slug) {
      stopWarmupTimer();
      warmupActiveSlug = state.slug;
      warmupBody.hidden = true;
      warmupResult.hidden = true;
      warmupIdleNote.hidden = false;
      warmupStartBtn.textContent = "Start Drill";
    }
  }

  // ---- v3.6.0: 1-Click LeetCode Discuss Markdown Export ----
  async function copyLeetCodeDiscussMarkdown() {
    if (!currentState || !currentState.slug) return;
    copyDiscussMdBtn.disabled = true;
    copyDiscussMdBtn.textContent = "Building MD...";

    const getBoardSummary = () => new Promise((resolve) => {
      if (!activeTabId) return resolve("");
      chrome.tabs.sendMessage(activeTabId, { action: "getBoardSummary" }, (res) => {
        if (chrome.runtime.lastError || !res || !res.ok) resolve("");
        else resolve(res.summary || "");
      });
    });

    const getCodeInfo = () => new Promise((resolve) => {
      if (!activeTabId) return resolve({ code: "", language: "" });
      chrome.tabs.sendMessage(activeTabId, { action: "getEditorCode" }, (res) => {
        if (chrome.runtime.lastError || !res || !res.ok) resolve({ code: "", language: "" });
        else resolve({ code: res.code || "", language: res.language || "" });
      });
    });

    const [boardSummary, codeInfo] = await Promise.all([getBoardSummary(), getCodeInfo()]);
    const md = S.buildDiscussMarkdown({
      title: currentState.title || currentState.slug,
      slug: currentState.slug,
      noteText: noteTextarea.value.trim(),
      tags: Array.from(selectedTags),
      mistakes: Array.from(selectedMistakes),
      complexity: currentState.complexity || null,
      boardSummary,
      code: codeInfo.code,
      codeLang: codeInfo.language
    });

    let copied = false;
    try {
      await navigator.clipboard.writeText(md);
      copied = true;
    } catch (_) {
      try {
        const ta = document.createElement("textarea");
        ta.value = md;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch (__) {
        copied = false;
      }
    }
    copyDiscussMdBtn.textContent = copied ? "Copied MD ✓" : "Copy Failed";
    setTimeout(() => {
      copyDiscussMdBtn.disabled = false;
      copyDiscussMdBtn.textContent = "📋 Copy Discuss MD";
    }, 1800);
  }

  function renderPageState(state) {
    currentState = state;
    if (!state || !state.isProblemPage) {
      problemTitle.textContent = "No active LeetCode problem";
      problemMeta.textContent = "Standby · Waiting for leetcode.com/problems/*";
      problemControls.hidden = true;
      standbyBox.hidden = false;
      complexityCard.hidden = true;
      syncPatternWarmupCard(null);

      coachProblemTitle.textContent = "No active LeetCode problem";
      coachFormWrap.hidden = true;
      coachStandbyMsg.hidden = false;
      if (lastCoachSlug !== null) {
        lastCoachSlug = null;
        resetCoachInFlightUi();
        coachOutputCard.hidden = true;
        coachDiffCard.hidden = true;
        coachBigOCard.hidden = true;
        lastDiffResult = null;
      }

      syncNoteEditorForProblem(null, null);
      return;
    }

    if (state.theme) applyTheme(state.theme);

    const displayTitle = state.title || state.slug;
    problemTitle.textContent = displayTitle;
    const blindPrefix = state.blindMode ? "Blind Mode · " : "";
    problemMeta.textContent = state.isLoading
      ? `${blindPrefix}Generating with Gemini...`
      : state.isPanelOpen
      ? `${blindPrefix}Showing ${S.MODES[state.activeMode]?.label || state.activeMode} (${state.selectedLanguage})`
      : `${blindPrefix}Original English visible · Ready`;

    problemControls.hidden = false;
    standbyBox.hidden = true;

    if (state.slug && state.slug !== lastCoachSlug) {
      lastCoachSlug = state.slug;
      resetCoachInFlightUi();
      coachAttemptInput.value = "";
      coachFailingInput.value = "";
      coachOutputCard.hidden = true;
      coachDiffCard.hidden = true;
      coachBigOCard.hidden = true;
      lastDiffResult = null;
      coachOutputBody.textContent = "";
    }
    coachProblemTitle.textContent = displayTitle;
    coachFormWrap.hidden = false;
    coachStandbyMsg.hidden = true;

    document.querySelectorAll(".sp-mode-btn").forEach((btn) => {
      btn.classList.toggle("active", state.isPanelOpen && btn.dataset.mode === state.activeMode);
    });

    togglePageBtn.textContent = state.isPanelOpen ? "Show Original" : "Show on Page";
    regenPageBtn.disabled = Boolean(state.isLoading);
    toggleBoardBtn.classList.toggle("active", Boolean(state.isBoardOpen));
    toggleBoardLabel.textContent = state.isBoardOpen ? "Close DSA Whiteboard" : "Open DSA Whiteboard";

    renderComplexity(state.complexity || null, state.overflow || null);
    syncPatternWarmupCard(state);
    if (!preSubmitBody.hidden) renderPreSubmitChecklist();
    syncNoteEditorForProblem(state.slug, displayTitle);
  }

  // ---- Socratic Coach ("Check My Approach") ----
  function runSocraticCoach() {
    if (!hasApiKey) {
      chrome.runtime.openOptionsPage();
      return;
    }
    const attempt = coachAttemptInput.value.trim();
    if (attempt.length < 8) {
      coachOutputCard.hidden = false;
      coachMetaBadge.textContent = "Input needed";
      coachOutputBody.textContent = "Paste your code snippet or briefly describe your logic before requesting a nudge.";
      coachOutputBody.classList.add("sp-coach-error");
      return;
    }
    if (!activeTabId) return;

    const reqId = ++coachReqSeq;
    const reqSlug = currentState?.slug || null;
    coachRunBtn.disabled = true;
    coachRunBtn.textContent = "Reviewing...";
    coachOutputCard.hidden = false;
    coachMetaBadge.textContent = "Analyzing...";
    coachOutputBody.classList.remove("sp-coach-error");
    coachOutputBody.textContent = "Reading active problem constraints and reviewing your approach (no spoilers)...";

    chrome.tabs.sendMessage(activeTabId, { action: "getProblemContext" }, (ctx) => {
      if (reqId !== coachReqSeq || (reqSlug && currentState?.slug !== reqSlug)) {
        coachRunBtn.disabled = false;
        coachRunBtn.textContent = "Get Socratic Nudge";
        return;
      }
      if (chrome.runtime.lastError || !ctx || !ctx.ok) {
        coachRunBtn.disabled = false;
        coachRunBtn.textContent = "Get Socratic Nudge";
        coachMetaBadge.textContent = "Tab disconnected";
        coachOutputBody.textContent = "Refresh your LeetCode tab once so LeetHelp can read the active problem statement.";
        coachOutputBody.classList.add("sp-coach-error");
        return;
      }

      chrome.runtime.sendMessage(
        {
          action: "checkApproach",
          slug: ctx.slug,
          title: ctx.title,
          plainText: ctx.plainText,
          userAttempt: attempt,
          issueType: selectedIssue,
          failingCase: coachFailingInput.value.trim()
        },
        (res) => {
          if (reqId !== coachReqSeq || (ctx.slug && currentState?.slug !== ctx.slug)) return;
          coachRunBtn.disabled = false;
          coachRunBtn.textContent = "Get Socratic Nudge";
          if (res && res.code === "ABORTED") return;

          if (chrome.runtime.lastError || !res || !res.ok) {
            coachMetaBadge.textContent = "Error";
            coachOutputBody.textContent = res?.message || "Could not analyze approach. Please try again.";
            coachOutputBody.classList.add("sp-coach-error");
            return;
          }

          const modelMeta = S.getModelMeta(res.model);
          coachMetaBadge.textContent = res.fallbackFrom
            ? `${modelMeta.shortLabel} (Fallback${res.fallbackReason ? `: ${res.fallbackReason}` : ""})`
            : `${res.language} · ${modelMeta.shortLabel}`;
          coachOutputBody.classList.remove("sp-coach-error");
          coachOutputBody.textContent = "";
          appendFormattedInlineText(coachOutputBody, res.text);
        }
      );
    });
  }

  // ---- 1-Click "Diff My Code vs. Brute Force" Dry-Run (No Spoilers + Load on Whiteboard) ----
  function runDiffDryRun() {
    if (!hasApiKey) {
      chrome.runtime.openOptionsPage();
      return;
    }
    const code = coachAttemptInput.value.trim();
    if (code.length < 8) {
      coachDiffCard.hidden = false;
      coachDiffBadge.textContent = "Input needed";
      coachDiffStep.textContent = "Grab or paste your code first";
      coachDiffExpected.textContent = "—";
      coachDiffActual.textContent = "—";
      coachDiffWhy.textContent = "Click '⬇ Grab Editor Code' or paste your code above, then click Diff vs. Brute Force.";
      coachDiffQ.textContent = "";
      coachDiffToBoardBtn.hidden = true;
      return;
    }
    if (!activeTabId) return;

    const reqId = ++diffReqSeq;
    const reqSlug = currentState?.slug || null;
    coachDiffBtn.disabled = true;
    coachDiffBtn.textContent = "Tracing...";
    coachDiffCard.hidden = false;
    coachDiffBadge.textContent = "Tracing...";
    coachDiffStep.textContent = "Comparing your code step-by-step against expected invariant...";
    coachDiffExpected.textContent = "…";
    coachDiffActual.textContent = "…";
    coachDiffWhy.textContent = "";
    coachDiffQ.textContent = "";
    coachDiffToBoardBtn.hidden = true;

    chrome.tabs.sendMessage(activeTabId, { action: "getProblemContext" }, (ctx) => {
      if (reqId !== diffReqSeq || (reqSlug && currentState?.slug !== reqSlug)) {
        coachDiffBtn.disabled = false;
        coachDiffBtn.textContent = "⇄ Diff vs. Brute Force";
        return;
      }
      if (chrome.runtime.lastError || !ctx || !ctx.ok) {
        coachDiffBtn.disabled = false;
        coachDiffBtn.textContent = "⇄ Diff vs. Brute Force";
        coachDiffBadge.textContent = "Tab disconnected";
        coachDiffStep.textContent = "Switch to LeetCode Description tab or refresh once.";
        return;
      }

      chrome.runtime.sendMessage(
        {
          action: "diffDryRun",
          title: ctx.title,
          plainText: ctx.plainText,
          userCode: code,
          failingCase: coachFailingInput.value.trim()
        },
        (res) => {
          if (reqId !== diffReqSeq || (ctx.slug && currentState?.slug !== ctx.slug)) return;
          coachDiffBtn.disabled = false;
          coachDiffBtn.textContent = "⇄ Diff vs. Brute Force";
          if (res && res.code === "ABORTED") return;
          if (chrome.runtime.lastError || !res || !res.ok || !res.diff) {
            coachDiffBadge.textContent = "Error";
            coachDiffStep.textContent = res?.message || "Could not run divergence dry-run.";
            return;
          }

          lastDiffResult = res.diff;
          const modelMeta = S.getModelMeta(res.model);
          coachDiffBadge.textContent = res.fallbackFrom
            ? `${modelMeta.shortLabel} (Fallback${res.fallbackReason ? `: ${res.fallbackReason}` : ""})`
            : `${res.language} · ${modelMeta.shortLabel}`;
          coachDiffStep.textContent = `Diverged @ ${res.diff.divergedStep || "First Mismatch"}`;
          coachDiffExpected.textContent = res.diff.expectedState || "—";
          coachDiffActual.textContent = res.diff.actualState || "—";
          coachDiffWhy.textContent = "";
          appendFormattedInlineText(coachDiffWhy, res.diff.whyDiverged || "");
          coachDiffQ.textContent = res.diff.guidingQuestion ? `💡 ${res.diff.guidingQuestion}` : "";
          coachDiffToBoardBtn.hidden = false;
        }
      );
    });
  }

  // ---- Code Complexity Self-Check (Local Heuristic + Optional AI) ----
  function runLocalComplexityCheck() {
    const code = coachAttemptInput.value.trim();
    if (code.length < 8) {
      coachBigOCard.hidden = false;
      coachBigOModeBadge.textContent = "Input needed";
      coachEstTime.textContent = "—";
      coachEstSpace.textContent = "—";
      coachBigOVerdict.textContent = "Paste your code snippet above first to estimate Time & Space Big-O.";
      coachBigOVerdict.classList.add("is-danger");
      coachBigOSignals.textContent = "";
      return;
    }
    const res = S.estimateCodeComplexity(code, currentState?.complexity || null);
    if (!res) return;
    coachBigOCard.hidden = false;
    coachBigOModeBadge.textContent = "Zero-API Local";
    coachEstTime.textContent = res.time;
    coachEstSpace.textContent = res.space;
    coachBigOVerdict.textContent = res.verdictText;
    coachBigOVerdict.classList.toggle("is-danger", res.verdict === "danger");
    coachBigOSignals.textContent = "";
    (res.signals || []).forEach((sig) => {
      const chip = document.createElement("span");
      chip.className = "sp-chip";
      chip.textContent = sig;
      coachBigOSignals.appendChild(chip);
    });
  }

  function runAiComplexityCheck() {
    if (!hasApiKey) {
      chrome.runtime.openOptionsPage();
      return;
    }
    const code = coachAttemptInput.value.trim();
    if (code.length < 8) {
      runLocalComplexityCheck();
      return;
    }
    if (!activeTabId) return;

    const reqId = ++bigOReqSeq;
    const reqSlug = currentState?.slug || null;
    coachBigOAiBtn.disabled = true;
    coachBigOAiBtn.textContent = "Checking...";
    coachBigOCard.hidden = false;
    coachBigOModeBadge.textContent = "Analyzing...";
    coachBigOVerdict.classList.remove("is-danger");
    coachBigOVerdict.textContent = "Checking your Time & Space complexity against problem constraints...";

    chrome.tabs.sendMessage(activeTabId, { action: "getProblemContext" }, (ctx) => {
      if (reqId !== bigOReqSeq || (reqSlug && currentState?.slug !== reqSlug)) {
        coachBigOAiBtn.disabled = false;
        coachBigOAiBtn.textContent = "✦ Verify Big-O (AI)";
        return;
      }
      if (chrome.runtime.lastError || !ctx || !ctx.ok) {
        coachBigOAiBtn.disabled = false;
        coachBigOAiBtn.textContent = "✦ Verify Big-O (AI)";
        coachBigOModeBadge.textContent = "Tab disconnected";
        coachBigOVerdict.textContent = "Switch to LeetCode's Description tab or refresh once.";
        coachBigOVerdict.classList.add("is-danger");
        return;
      }

      chrome.runtime.sendMessage(
        {
          action: "analyzeComplexity",
          title: ctx.title,
          plainText: ctx.plainText,
          targetComplexity: currentState?.complexity?.target || "",
          userAttempt: code
        },
        (res) => {
          if (reqId !== bigOReqSeq || (ctx.slug && currentState?.slug !== ctx.slug)) return;
          coachBigOAiBtn.disabled = false;
          coachBigOAiBtn.textContent = "✦ Verify Big-O (AI)";
          if (res && res.code === "ABORTED") return;
          if (chrome.runtime.lastError || !res || !res.ok) {
            coachBigOModeBadge.textContent = "Error";
            coachBigOVerdict.textContent = res?.message || "Could not verify complexity.";
            coachBigOVerdict.classList.add("is-danger");
            return;
          }
          const extractBigO = (line) => {
            const str = String(line || "");
            const m = str.match(/O\(/i);
            if (!m) return null;
            const start = m.index;
            let depth = 0;
            for (let i = start + 1; i < str.length; i++) {
              if (str[i] === "(") depth++;
              else if (str[i] === ")") {
                depth--;
                if (depth === 0) return str.slice(start, i + 1);
              }
            }
            return null;
          };
          const modelMeta = S.getModelMeta(res.model);
          coachBigOModeBadge.textContent = res.fallbackFrom
            ? `AI · ${modelMeta.shortLabel} (Fallback${res.fallbackReason ? `: ${res.fallbackReason}` : ""})`
            : `AI · ${modelMeta.shortLabel}`;
          const lines = String(res.text || "").split("\n").map((l) => l.trim()).filter(Boolean);
          const tLine = lines.find((l) => /^time\s*:/i.test(l));
          const sLine = lines.find((l) => /^space\s*:/i.test(l));
          const vLine = lines.find((l) => /^verdict\s*:/i.test(l));
          if (tLine) {
            const tm = extractBigO(tLine);
            if (tm) coachEstTime.textContent = tm;
          }
          if (sLine) {
            const sm = extractBigO(sLine);
            if (sm) coachEstSpace.textContent = sm;
          }
          const isTle = /likely\s*tle|too\s*slow|exceed/i.test(res.text || "");
          coachBigOVerdict.classList.toggle("is-danger", isTle);
          coachBigOVerdict.textContent = vLine ? lines.join("\n") : res.text;
          coachBigOSignals.textContent = "";
        }
      );
    });
  }

  // ---- Streak & 7-Day Revision Heatmap (100% Local) ----
  function renderStreakDashboard() {
    const stats = S.computeStreakStats(streakMap);
    streakBadge.textContent = stats.streak > 0 ? `🔥 ${stats.streak}d streak` : "0d streak";
    todayReviewCount.textContent = String(stats.todayCount);
    streakHeatmap.textContent = "";
    stats.last7.forEach((d) => {
      const col = document.createElement("div");
      col.className = "sp-hm-day";
      const box = document.createElement("div");
      const lvl = d.count >= 4 ? "lvl-3" : d.count >= 2 ? "lvl-2" : d.count >= 1 ? "lvl-1" : "";
      box.className = `sp-hm-box ${lvl}${d.isToday ? " is-today" : ""}`.trim();
      box.textContent = d.count > 0 ? String(d.count) : "";
      box.title = `${d.key}: ${d.count} review${d.count === 1 ? "" : "s"}`;
      const lbl = document.createElement("span");
      lbl.className = "sp-hm-lbl";
      lbl.textContent = d.label;
      col.appendChild(box);
      col.appendChild(lbl);
      streakHeatmap.appendChild(col);
    });
  }

  function loadStreakData() {
    chrome.storage.local.get(S.STREAK_STORAGE_KEY, (data) => {
      const raw = data[S.STREAK_STORAGE_KEY];
      streakMap = raw && typeof raw === "object" ? { ...raw } : Object.create(null);
      renderStreakDashboard();
    });
  }

  function recordReviewActivity() {
    const todayKey = S.getLocalDateKey();
    chrome.storage.local.get(S.STREAK_STORAGE_KEY, (data) => {
      const fresh = data[S.STREAK_STORAGE_KEY] && typeof data[S.STREAK_STORAGE_KEY] === "object"
        ? { ...data[S.STREAK_STORAGE_KEY] }
        : Object.create(null);
      fresh[todayKey] = (Number(fresh[todayKey]) || 0) + 1;
      // Keep last 120 days bounded
      const keys = Object.keys(fresh).sort();
      if (keys.length > 120) keys.slice(0, keys.length - 120).forEach((k) => delete fresh[k]);
      streakMap = fresh;
      chrome.storage.local.set({ [S.STREAK_STORAGE_KEY]: fresh }, renderStreakDashboard);
    });
  }

  // ---- Custom User Cheat-Sheets Storage + Offline Renderer ----
  function loadCustomSheets() {
    chrome.storage.local.get(S.CUSTOM_SHEETS_STORAGE_KEY, (data) => {
      customSheetsList = S.sanitizeCustomSheets(data[S.CUSTOM_SHEETS_STORAGE_KEY]);
      renderCheatSheets();
    });
  }

  function saveCustomSheets(nextList) {
    customSheetsList = S.sanitizeCustomSheets(nextList);
    chrome.storage.local.set({ [S.CUSTOM_SHEETS_STORAGE_KEY]: customSheetsList }, renderCheatSheets);
  }

  function renderCheatSheets() {
    const q = (sheetsSearchInput.value || "").trim().toLowerCase();
    const combined = [...customSheetsList, ...S.CHEAT_SHEETS];
    const list = combined.filter((item) => {
      if (activeSheetCategory === "Custom") {
        if (!item.isCustom) return false;
      } else if (activeSheetCategory !== "All" && item.category !== activeSheetCategory) {
        return false;
      }
      if (!q) return true;
      return `${item.title} ${item.category} ${(item.tags || []).join(" ")} ${item.code}`.toLowerCase().includes(q);
    });

    sheetsList.textContent = "";
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sp-empty-notes";
      empty.textContent = activeSheetCategory === "Custom"
        ? "No custom cheat-sheets yet. Click '+ Add Sheet' above to save your own C++/Python/Java templates!"
        : "No cheat-sheet cards match your filter.";
      sheetsList.appendChild(empty);
      return;
    }

    list.forEach((item) => {
      const card = document.createElement("section");
      card.className = "sp-sheet-card";

      const head = document.createElement("div");
      head.className = "sp-sheet-head";

      const titleEl = document.createElement("span");
      titleEl.className = "sp-sheet-title";
      titleEl.textContent = item.title;

      const actions = document.createElement("div");
      actions.className = "sp-sheet-actions";

      if (item.isCustom) {
        const badge = document.createElement("span");
        badge.className = "sp-sheet-custom-tag";
        badge.textContent = "Custom";
        actions.appendChild(badge);
      }

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "sp-sheet-copy";
      copyBtn.textContent = "Copy";
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(item.code);
          copyBtn.textContent = "Copied ✓";
          copyBtn.classList.add("is-copied");
          setTimeout(() => {
            copyBtn.textContent = "Copy";
            copyBtn.classList.remove("is-copied");
          }, 1500);
        } catch (_) {}
      });
      actions.appendChild(copyBtn);

      if (item.isCustom) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "sp-sheet-copy sp-text-danger";
        delBtn.textContent = "✕";
        delBtn.title = "Delete custom sheet";
        delBtn.addEventListener("click", () => {
          saveCustomSheets(customSheetsList.filter((s) => s.id !== item.id));
        });
        actions.appendChild(delBtn);
      }

      head.appendChild(titleEl);
      head.appendChild(actions);

      const pre = document.createElement("pre");
      pre.className = "sp-sheet-pre";
      pre.textContent = item.code;

      card.appendChild(head);
      card.appendChild(pre);
      sheetsList.appendChild(card);
    });
  }

  // ---- Notes & Spaced Repetition Queue (100% Local) ----
  function formatShortDate(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch (_) {
      return "";
    }
  }

  function formatDueDelta(nextReviewAt) {
    const diffDays = Math.floor((Date.now() - nextReviewAt) / S.DAY_MS);
    if (diffDays <= 0) return "Due today";
    if (diffDays === 1) return "Overdue 1 day";
    return `Overdue ${diffDays} days`;
  }

  function renderWeakPatternRadar() {
    const stats = S.computeWeakPatternStats(allNotes);
    if (stats.patterns.length === 0 && stats.topMistakes.length === 0) {
      weakRadarCard.hidden = true;
      return;
    }
    weakRadarCard.hidden = false;
    radarSummaryLabel.textContent = stats.totalRated > 0
      ? `${stats.totalRated} rated · click to filter`
      : "Tag & rate notes to track mastery";

    weakPatternBars.textContent = "";
    stats.patterns.slice(0, 6).forEach((p) => {
      const tier = p.score < 50 ? "is-weak" : p.score < 78 ? "is-mid" : "is-good";
      const row = document.createElement("button");
      row.type = "button";
      row.className = "sp-radar-row";
      row.title = `Filter saved notes by "${p.tag}" (${p.count} problem${p.count === 1 ? "" : "s"})`;
      row.addEventListener("click", () => {
        notesSearchInput.value = p.tag;
        renderSavedNotesList();
      });

      const meta = document.createElement("div");
      meta.className = "sp-radar-meta";
      const nm = document.createElement("span");
      nm.textContent = `${p.tag} (${p.count})`;
      const pct = document.createElement("span");
      pct.className = `sp-radar-pct ${tier}`;
      pct.textContent = `${p.score}%`;
      meta.appendChild(nm);
      meta.appendChild(pct);

      const track = document.createElement("div");
      track.className = "sp-radar-track";
      const fill = document.createElement("div");
      fill.className = `sp-radar-fill ${tier}`;
      fill.style.width = `${Math.max(8, p.score)}%`;
      track.appendChild(fill);

      row.appendChild(meta);
      row.appendChild(track);
      weakPatternBars.appendChild(row);
    });

    if (stats.topMistakes.length > 0) {
      topMistakesWrap.hidden = false;
      topMistakesChips.textContent = "";
      stats.topMistakes.forEach((m) => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "sp-tag-btn is-mistake selected";
        chip.textContent = `${m.tag} ×${m.count}`;
        chip.title = `Filter notes with mistake "${m.tag}"`;
        chip.addEventListener("click", () => {
          notesSearchInput.value = m.tag;
          renderSavedNotesList();
        });
        topMistakesChips.appendChild(chip);
      });
    } else {
      topMistakesWrap.hidden = true;
    }
  }

  // ---- 30-Second "Cold Recall" Flashcard Quiz Mode ----
  function stopQuizTimer() {
    if (quizTimer) { clearInterval(quizTimer); quizTimer = null; }
  }

  function renderColdRecallCard() {
    stopQuizTimer();
    const now = Date.now();
    quizQueue = Object.values(allNotes)
      .filter((n) => n.nextReviewAt && n.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);

    if (!isQuizMode || quizQueue.length === 0) {
      isQuizMode = false;
      coldRecallBox.hidden = true;
      dueList.hidden = false;
      quizModeToggleBtn.textContent = "🧠 Quiz Me";
      quizModeToggleBtn.classList.remove("active");
      return;
    }

    coldRecallBox.hidden = false;
    dueList.hidden = true;
    quizModeToggleBtn.textContent = "Exit Quiz";
    quizModeToggleBtn.classList.add("active");

    if (quizIdx >= quizQueue.length) quizIdx = 0;
    const item = quizQueue[quizIdx];
    quizCounter.textContent = `Card ${quizIdx + 1} / ${quizQueue.length}`;
    quizTitle.textContent = item.title || item.slug;
    quizPrompt.hidden = false;
    quizAnswerBox.hidden = true;
    quizRevealBtn.hidden = false;
    quizRateRow.hidden = true;

    quizTagsRow.textContent = "";
    (item.tags || []).forEach((t) => {
      const c = document.createElement("span");
      c.className = "sp-chip";
      c.textContent = t;
      quizTagsRow.appendChild(c);
    });
    (item.mistakes || []).forEach((m) => {
      const mc = document.createElement("span");
      mc.className = "sp-chip sp-chip-mistake";
      mc.textContent = `⚠ ${m}`;
      quizTagsRow.appendChild(mc);
    });
    quizNoteText.textContent = item.text || "(No written note — recall the pattern & complexity!)";

    quizRateRow.textContent = "";
    S.REVIEW_INTERVALS.forEach((iv) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "sp-sr-btn";
      const sp = document.createElement("span"); sp.textContent = iv.label;
      const sm = document.createElement("small"); sm.textContent = iv.tag;
      b.appendChild(sp); b.appendChild(sm);
      b.addEventListener("click", () => {
        const nextAt = Date.now() + iv.days * S.DAY_MS;
        chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
          const fresh = data[S.NOTES_STORAGE_KEY] && typeof data[S.NOTES_STORAGE_KEY] === "object"
            ? { ...data[S.NOTES_STORAGE_KEY] }
            : Object.create(null);
          if (!fresh[item.slug]) return;
          fresh[item.slug] = { ...fresh[item.slug], confidence: iv.id, nextReviewAt: nextAt, updatedAt: Date.now() };
          allNotes = fresh;
          if (activeNoteSlug === item.slug) {
            activeConfidence = iv.id;
            activeNextReviewAt = nextAt;
            syncConfidenceButtons();
          }
          isWritingNotesSelf = true;
          chrome.storage.local.set({ [S.NOTES_STORAGE_KEY]: fresh }, () => {
            isWritingNotesSelf = false;
            recordReviewActivity();
            updateNotesBadgesAndDueList();
            renderSavedNotesList();
            renderColdRecallCard();
          });
        });
      });
      quizRateRow.appendChild(b);
    });

    quizSecLeft = 30;
    const syncQuizClock = () => {
      quizClock.textContent = `${quizSecLeft}s`;
      quizProgressFill.style.width = `${Math.round((quizSecLeft / 30) * 100)}%`;
    };
    syncQuizClock();
    quizTimer = setInterval(() => {
      quizSecLeft = Math.max(0, quizSecLeft - 1);
      syncQuizClock();
      if (quizSecLeft <= 0) {
        stopQuizTimer();
        revealColdRecallAnswer();
      }
    }, 1000);
  }

  function revealColdRecallAnswer() {
    stopQuizTimer();
    quizPrompt.hidden = true;
    quizAnswerBox.hidden = false;
    quizRevealBtn.hidden = true;
    quizRateRow.hidden = false;
  }

  function updateNotesBadgesAndDueList() {
    renderWeakPatternRadar();
    const list = Object.values(allNotes);
    const now = Date.now();
    const dueItems = list
      .filter((n) => n.nextReviewAt && n.nextReviewAt <= now)
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);

    savedNotesTotal.textContent = `${list.length} saved`;
    if (dueItems.length > 0) {
      notesCountBadge.textContent = `${dueItems.length} due`;
      notesCountBadge.classList.add("has-due");
      dueReviewCard.hidden = false;
      dueCountPill.textContent = `${dueItems.length} due`;
      nextDueSlug = dueItems[0].slug;
      nextDueBtn.hidden = false;
      nextDueBtn.textContent = `Next Due: ${dueItems[0].title || dueItems[0].slug} →`;
    } else {
      notesCountBadge.textContent = String(list.length);
      notesCountBadge.classList.remove("has-due");
      dueReviewCard.hidden = true;
      nextDueSlug = null;
      nextDueBtn.hidden = true;
    }

    dueList.textContent = "";
    dueItems.slice(0, 6).forEach((item) => {
      const row = document.createElement("div");
      row.className = "sp-due-row";

      const link = document.createElement("a");
      link.className = "sp-due-link";
      link.href = `https://leetcode.com/problems/${encodeURIComponent(item.slug)}/`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const titleEl = document.createElement("span");
      titleEl.className = "sp-note-item-title";
      titleEl.textContent = item.title || item.slug;

      const subEl = document.createElement("span");
      subEl.className = "sp-due-sub";
      const tagStr = Array.isArray(item.tags) && item.tags.length > 0 ? ` · ${item.tags.slice(0, 2).join(", ")}` : "";
      subEl.textContent = `${formatDueDelta(item.nextReviewAt)}${tagStr}`;

      link.appendChild(titleEl);
      link.appendChild(subEl);

      const doneBtn = document.createElement("button");
      doneBtn.type = "button";
      doneBtn.className = "sp-due-done-btn";
      doneBtn.textContent = "✓ +7d";
      doneBtn.title = "Mark reviewed and schedule next review in 7 days";
      doneBtn.addEventListener("click", () => {
        const nextAt = Date.now() + 7 * S.DAY_MS;
        chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
          const fresh = data[S.NOTES_STORAGE_KEY] && typeof data[S.NOTES_STORAGE_KEY] === "object"
            ? { ...data[S.NOTES_STORAGE_KEY] }
            : Object.create(null);
          if (!fresh[item.slug]) return;
          fresh[item.slug] = { ...fresh[item.slug], confidence: "good", nextReviewAt: nextAt, updatedAt: Date.now() };
          allNotes = fresh;
          if (activeNoteSlug === item.slug) {
            activeConfidence = "good";
            activeNextReviewAt = nextAt;
            syncConfidenceButtons();
          }
          isWritingNotesSelf = true;
          chrome.storage.local.set({ [S.NOTES_STORAGE_KEY]: fresh }, () => {
            isWritingNotesSelf = false;
            updateNotesBadgesAndDueList();
            renderSavedNotesList();
            recordReviewActivity();
          });
        });
      });

      row.appendChild(link);
      row.appendChild(doneBtn);
      dueList.appendChild(row);
    });
  }

  function loadAllNotes(cb) {
    chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
      const map = data[S.NOTES_STORAGE_KEY];
      allNotes = map && typeof map === "object" ? { ...map } : Object.create(null);
      updateNotesBadgesAndDueList();
      renderSavedNotesList();
      if (cb) cb();
    });
  }

  function flushPendingNoteSave() {
    if (saveDebounceTimer) {
      clearTimeout(saveDebounceTimer);
      saveDebounceTimer = null;
      persistCurrentNoteNow();
    }
  }

  function syncNoteEditorForProblem(slug, title) {
    if (!slug) {
      flushPendingNoteSave();
      activeNoteSlug = null;
      activeConfidence = null;
      activeNextReviewAt = null;
      noteProblemTitle.textContent = "No active LeetCode problem";
      noteEditorWrap.hidden = true;
      noteStandbyMsg.hidden = false;
      noteSaveState.textContent = "Standby";
      return;
    }

    noteProblemTitle.textContent = title || slug;
    noteEditorWrap.hidden = false;
    noteStandbyMsg.hidden = true;

    if (slug !== activeNoteSlug) {
      flushPendingNoteSave();
      activeNoteSlug = slug;
      const existing = allNotes[slug];
      noteTextarea.value = existing?.text || "";
      selectedTags = new Set(Array.isArray(existing?.tags) ? existing.tags : []);
      selectedMistakes = new Set(Array.isArray(existing?.mistakes) ? existing.mistakes : []);
      activeConfidence = existing?.confidence || null;
      activeNextReviewAt = existing?.nextReviewAt || null;
      syncPatternTagButtons();
      syncMistakeTagButtons();
      syncConfidenceButtons();
      noteSaveState.textContent = existing ? "Saved" : "Ready";
    }
  }

  function persistCurrentNoteNow() {
    if (!activeNoteSlug) return;
    const text = noteTextarea.value.trim();
    const tags = Array.from(selectedTags);
    const mistakes = Array.from(selectedMistakes);

    if (!text && tags.length === 0 && mistakes.length === 0 && !activeNextReviewAt) {
      delete allNotes[activeNoteSlug];
    } else {
      allNotes[activeNoteSlug] = {
        slug: activeNoteSlug,
        title: currentState?.title || activeNoteSlug,
        text,
        tags,
        mistakes,
        confidence: activeConfidence,
        nextReviewAt: activeNextReviewAt,
        updatedAt: Date.now()
      };

      const keys = Object.keys(allNotes);
      if (keys.length > S.MAX_NOTES_SIZE) {
        keys.sort((a, b) => (allNotes[a]?.updatedAt || 0) - (allNotes[b]?.updatedAt || 0));
        keys.slice(0, keys.length - S.MAX_NOTES_SIZE).forEach((k) => delete allNotes[k]);
      }
    }

    isWritingNotesSelf = true;
    chrome.storage.local.set({ [S.NOTES_STORAGE_KEY]: allNotes }, () => {
      const saveErr = chrome.runtime.lastError;
      isWritingNotesSelf = false;
      if (saveErr) {
        noteSaveState.textContent = "Save failed (storage full)";
        spStorageWarnCard.hidden = false;
        spStorageWarnCard.classList.add("is-critical");
        return;
      }
      noteSaveState.textContent = text || tags.length > 0 || activeNextReviewAt ? "Saved" : "Cleared";
      updateNotesBadgesAndDueList();
      renderSavedNotesList();
    });
  }

  function scheduleNoteSave() {
    noteSaveState.textContent = "Saving...";
    if (saveDebounceTimer) clearTimeout(saveDebounceTimer);
    saveDebounceTimer = setTimeout(() => {
      saveDebounceTimer = null;
      persistCurrentNoteNow();
    }, 450);
  }

  function renderSavedNotesList() {
    const q = (notesSearchInput.value || "").trim().toLowerCase();
    const items = Object.values(allNotes)
      .filter((item) => {
        if (!q) return true;
        const hay = `${item.title || ""} ${item.slug || ""} ${item.text || ""} ${(item.tags || []).join(" ")} ${(item.mistakes || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

    notesList.textContent = "";
    if (items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "sp-empty-notes";
      empty.textContent = q
        ? "No saved notes match your filter."
        : "No intuition notes yet. Open any LeetCode problem to jot down a takeaway and schedule revision.";
      notesList.appendChild(empty);
      return;
    }

    const now = Date.now();
    items.forEach((item) => {
      const link = document.createElement("a");
      link.className = "sp-note-item";
      link.href = `https://leetcode.com/problems/${encodeURIComponent(item.slug)}/`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const head = document.createElement("div");
      head.className = "sp-note-item-head";

      const titleEl = document.createElement("span");
      titleEl.className = "sp-note-item-title";
      titleEl.textContent = item.title || item.slug;

      const rightBadge = document.createElement("span");
      if (item.nextReviewAt) {
        const isDue = item.nextReviewAt <= now;
        rightBadge.className = isDue ? "sp-review-badge is-due" : "sp-review-badge";
        rightBadge.textContent = isDue ? "Due" : `Rev ${formatShortDate(item.nextReviewAt)}`;
      } else {
        rightBadge.className = "sp-note-item-date";
        rightBadge.textContent = formatShortDate(item.updatedAt);
      }

      head.appendChild(titleEl);
      head.appendChild(rightBadge);
      link.appendChild(head);

      const hasTags = Array.isArray(item.tags) && item.tags.length > 0;
      const hasMistakes = Array.isArray(item.mistakes) && item.mistakes.length > 0;
      if (hasTags || hasMistakes) {
        const chipRow = document.createElement("div");
        chipRow.className = "sp-chip-row";
        (item.tags || []).slice(0, 4).forEach((t) => {
          const c = document.createElement("span");
          c.className = "sp-chip";
          c.textContent = t;
          chipRow.appendChild(c);
        });
        (item.mistakes || []).slice(0, 3).forEach((m) => {
          const mc = document.createElement("span");
          mc.className = "sp-chip sp-chip-mistake";
          mc.textContent = `⚠ ${m}`;
          chipRow.appendChild(mc);
        });
        link.appendChild(chipRow);
      }

      if (item.text) {
        const preview = document.createElement("div");
        preview.className = "sp-note-item-preview";
        preview.textContent = item.text;
        link.appendChild(preview);
      }

      notesList.appendChild(link);
    });
  }

  // ---- Tab Inspection & Messaging ----
  async function inspectActiveTab() {
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs && tabs[0];
      if (!tab || !tab.id) {
        activeTabId = null;
        renderPageState(null);
        return;
      }

      const url = tab.url || "";
      if (!/^https:\/\/leetcode\.com\/problems\/[^/?#]+/.test(url)) {
        activeTabId = null;
        renderPageState(null);
        return;
      }

      activeTabId = tab.id;
      chrome.tabs.sendMessage(tab.id, { action: "getPageState" }, (state) => {
        if (chrome.runtime.lastError || !state) {
          problemTitle.textContent = "LeetCode Problem Detected";
          problemMeta.textContent = "Refresh your LeetCode tab once to connect.";
          problemControls.hidden = true;
          standbyBox.hidden = false;
          complexityCard.hidden = true;
          syncPatternWarmupCard(null);
          return;
        }
        renderPageState(state);
      });
    } catch (_) {
      activeTabId = null;
      renderPageState(null);
    }
  }

  function sendToActiveTab(payload) {
    if (!hasApiKey) {
      chrome.runtime.openOptionsPage();
      return;
    }
    if (!activeTabId) return;

    chrome.tabs.sendMessage(activeTabId, payload, (res) => {
      if (chrome.runtime.lastError || !res || !res.ok) {
        showStatus((res && res.message) || "Refresh your LeetCode tab once, then try again.");
        setTimeout(() => showStatus(""), 2800);
        return;
      }
      if (res.state) renderPageState(res.state);
      refreshCacheStats();
    });
  }

  function loadSettings() {
    chrome.storage.local.get(
      [
        "geminiApiKey",
        "selectedLanguage",
        "selectedModel",
        "tonePreset",
        "customTags",
        "displayMode",
        "showTranslatePill",
        "showBoardPill",
        "showComplexityDecoder",
        "enableHighlightExplain",
        "blindMode",
        "lastKnownTheme"
      ],
      (data) => {
        hasApiKey = Boolean(data.geminiApiKey && data.geminiApiKey.trim().length > 0);
        if (hasApiKey) {
          keyBadge.textContent = "Ready";
          keyBadge.className = "sp-status is-ready";
          setupBanner.hidden = true;
        } else {
          keyBadge.textContent = "Setup Key";
          keyBadge.className = "sp-status is-warn";
          setupBanner.hidden = false;
        }

        const lang = S.resolveLanguage(data.selectedLanguage);
        const model = S.resolveModelId(data.selectedModel);
        const display = data.displayMode || S.DEFAULT_SETTINGS.displayMode;

        languageSelect.value = lang;
        btnTranslateSub.textContent = lang;
        modelSelect.value = model;
        toneSelect.value = data.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
        customTagsList = S.sanitizeCustomTags(data.customTags);
        renderPatternTagButtons();
        updateDisplayButtons(display);

        toggleBlindMode.checked = data.blindMode !== undefined ? Boolean(data.blindMode) : S.DEFAULT_SETTINGS.blindMode;
        toggleTranslatePill.checked = data.showTranslatePill !== undefined ? Boolean(data.showTranslatePill) : S.DEFAULT_SETTINGS.showTranslatePill;
        toggleBoardPill.checked = data.showBoardPill !== undefined ? Boolean(data.showBoardPill) : S.DEFAULT_SETTINGS.showBoardPill;
        toggleComplexity.checked = data.showComplexityDecoder !== undefined ? Boolean(data.showComplexityDecoder) : S.DEFAULT_SETTINGS.showComplexityDecoder;
        toggleHighlight.checked = data.enableHighlightExplain !== undefined ? Boolean(data.enableHighlightExplain) : S.DEFAULT_SETTINGS.enableHighlightExplain;

        if (currentState) {
          renderComplexity(currentState.complexity || null, currentState.overflow || null);
        }
        if (data.lastKnownTheme) {
          applyTheme(data.lastKnownTheme);
        }
      }
    );
  }

  // Event Listeners
  tabControlsBtn.addEventListener("click", () => switchTab("controls"));
  tabCoachBtn.addEventListener("click", () => switchTab("coach"));
  tabNotesBtn.addEventListener("click", () => switchTab("notes"));
  tabSheetsBtn.addEventListener("click", () => switchTab("sheets"));

  [setupBtn, openOptionsBtn, footerOptionsBtn, notesBackupBtn, spManageBoardsBtn].forEach((btn) => {
    btn.addEventListener("click", () => chrome.runtime.openOptionsPage());
  });

  spDelBoardImgsBtn.addEventListener("click", () => {
    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
      const res = S.stripImagesFromBoards(data[S.BOARDS_STORAGE_KEY]);
      if (res.removedImages === 0) {
        showStatus("No embedded board images found — clear old boards in Settings.");
        setTimeout(() => showStatus(""), 2800);
        return;
      }
      chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: res.boards }, () => {
        checkSidePanelStorageQuota();
        showStatus(`Removed ${res.removedImages} board image${res.removedImages === 1 ? "" : "s"} (drawings kept).`);
        setTimeout(() => showStatus(""), 2800);
      });
    });
  });

  document.querySelectorAll(".sp-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sendToActiveTab({ action: "runMode", mode: btn.dataset.mode, forceRefresh: false });
    });
  });

  togglePageBtn.addEventListener("click", () => {
    // If panel is already open (e.g. inline setup card), allow closing without forcing Settings
    if (currentState?.isPanelOpen && activeTabId) {
      chrome.tabs.sendMessage(activeTabId, { action: "togglePanel" }, (res) => {
        if (!chrome.runtime.lastError && res && res.ok && res.state) {
          renderPageState(res.state);
        }
      });
      return;
    }
    sendToActiveTab({ action: "togglePanel" });
  });

  // Whiteboard is 100% offline-capable -> never block behind API key check
  toggleBoardBtn.addEventListener("click", () => {
    if (!activeTabId) return;
    chrome.tabs.sendMessage(activeTabId, { action: "toggleBoard" }, (res) => {
      if (chrome.runtime.lastError || !res || !res.ok) {
        showStatus("Refresh your LeetCode tab once, then try again.");
        setTimeout(() => showStatus(""), 2800);
        return;
      }
      if (res.state) renderPageState(res.state);
    });
  });

  regenPageBtn.addEventListener("click", () => {
    const mode = currentState?.activeMode || S.DEFAULT_SETTINGS.defaultMode;
    sendToActiveTab({ action: "runMode", mode, forceRefresh: true });
  });

  // Timer listeners
  [timer15, timer25, timer40].forEach((btn) => {
    btn.addEventListener("click", () => setTimerPreset(Number(btn.dataset.mins)));
  });
  timerStartBtn.addEventListener("click", toggleTimer);
  timerResetBtn.addEventListener("click", () => {
    stopTimerInterval();
    timerRemainingSec = timerTotalSec;
    scorecardBox.hidden = true;
    updateTimerUi();
  });
  timerWrapUpBtn.addEventListener("click", () => {
    stopTimerInterval();
    updateTimerUi();
    openInterviewScorecard();
  });
  closeScorecardBtn.addEventListener("click", () => { scorecardBox.hidden = true; });
  saveScorecardBtn.addEventListener("click", () => {
    if (!activeNoteSlug || !lastScorecardSummary) {
      showStatus("Open a LeetCode problem to save scorecard to its Note.");
      setTimeout(() => showStatus(""), 2200);
      return;
    }
    const existingText = noteTextarea.value.trim();
    noteTextarea.value = existingText ? `${existingText}\n\n${lastScorecardSummary}` : lastScorecardSummary;
    persistCurrentNoteNow();
    saveScorecardBtn.textContent = "Saved to Note ✓";
    setTimeout(() => {
      saveScorecardBtn.textContent = "Save Scorecard to Note";
      scorecardBox.hidden = true;
    }, 1400);
  });

  warmupStartBtn.addEventListener("click", startPatternWarmup);
  copyDiscussMdBtn.addEventListener("click", copyLeetCodeDiscussMarkdown);
  preSubmitToggleBtn.addEventListener("click", () => {
    preSubmitBody.hidden = !preSubmitBody.hidden;
    if (!preSubmitBody.hidden) renderPreSubmitChecklist();
  });

  quizModeToggleBtn.addEventListener("click", () => {
    isQuizMode = !isQuizMode;
    quizIdx = 0;
    renderColdRecallCard();
  });
  quizRevealBtn.addEventListener("click", revealColdRecallAnswer);

  // Study toggles & preferences
  toggleBlindMode.addEventListener("change", () => chrome.storage.local.set({ blindMode: toggleBlindMode.checked }));
  toggleTranslatePill.addEventListener("change", () => chrome.storage.local.set({ showTranslatePill: toggleTranslatePill.checked }));
  toggleBoardPill.addEventListener("change", () => chrome.storage.local.set({ showBoardPill: toggleBoardPill.checked }));
  toggleComplexity.addEventListener("change", () => {
    chrome.storage.local.set({ showComplexityDecoder: toggleComplexity.checked });
    if (currentState) renderComplexity(currentState.complexity || null, currentState.overflow || null);
  });
  toggleHighlight.addEventListener("change", () => chrome.storage.local.set({ enableHighlightExplain: toggleHighlight.checked }));

  languageSelect.addEventListener("change", () => {
    const val = languageSelect.value;
    btnTranslateSub.textContent = val;
    chrome.storage.local.set({ selectedLanguage: val });
  });
  modelSelect.addEventListener("change", () => chrome.storage.local.set({ selectedModel: modelSelect.value }));
  toneSelect.addEventListener("change", () => chrome.storage.local.set({ tonePreset: toneSelect.value }));

  [dispReplace, dispBelow].forEach((btn) => {
    btn.addEventListener("click", () => {
      const val = btn.dataset.display;
      updateDisplayButtons(val);
      chrome.storage.local.set({ displayMode: val });
    });
  });

  clearCacheBtn.addEventListener("click", () => {
    clearCacheBtn.disabled = true;
    chrome.runtime.sendMessage({ action: "clearCache" }, (res) => {
      clearCacheBtn.disabled = false;
      refreshCacheStats();
      if (res && res.ok) {
        showStatus(`Cleared ${res.cleared} cached item${res.cleared === 1 ? "" : "s"}.`);
        setTimeout(() => showStatus(""), 2500);
      }
    });
  });

  // Coach listeners
  coachIssueRow.querySelectorAll(".sp-tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedIssue = btn.dataset.issue || "Wrong Answer";
      coachIssueRow.querySelectorAll(".sp-tag-btn").forEach((b) => {
        b.classList.toggle("selected", b === btn);
      });
    });
  });
  coachGrabCodeBtn.addEventListener("click", () => {
    if (!activeTabId) return;
    coachGrabCodeBtn.disabled = true;
    coachGrabCodeBtn.textContent = "Grabbing...";
    chrome.tabs.sendMessage(activeTabId, { action: "getEditorCode" }, (res) => {
      coachGrabCodeBtn.disabled = false;
      coachGrabCodeBtn.textContent = "⬇ Grab Editor Code";
      if (chrome.runtime.lastError || !res || !res.ok || !res.code) {
        coachOutputCard.hidden = false;
        coachMetaBadge.textContent = "Editor Empty";
        coachOutputBody.textContent = res?.message || "Refresh LeetCode once or type code in the editor first.";
        coachOutputBody.classList.add("sp-coach-error");
        return;
      }
      coachAttemptInput.value = res.code;
      coachAttemptInput.focus();
      coachOutputCard.hidden = true;
    });
  });

  coachRunBtn.addEventListener("click", runSocraticCoach);
  coachDiffBtn.addEventListener("click", runDiffDryRun);
  coachDiffToBoardBtn.addEventListener("click", () => {
    if (!activeTabId || !lastDiffResult) return;
    chrome.tabs.sendMessage(activeTabId, { action: "loadDivergenceOnBoard", diff: lastDiffResult }, (res) => {
      if (!chrome.runtime.lastError && res && res.ok) {
        coachDiffToBoardBtn.textContent = "Loaded on Whiteboard ✓";
        setTimeout(() => { coachDiffToBoardBtn.textContent = "↗ Load Divergence on Whiteboard"; }, 1800);
      }
    });
  });
  coachBigOLocalBtn.addEventListener("click", runLocalComplexityCheck);
  coachBigOAiBtn.addEventListener("click", runAiComplexityCheck);
  coachClearBtn.addEventListener("click", () => {
    coachAttemptInput.value = "";
    coachFailingInput.value = "";
    coachOutputCard.hidden = true;
    coachDiffCard.hidden = true;
    coachBigOCard.hidden = true;
    lastDiffResult = null;
  });

  nextDueBtn.addEventListener("click", () => {
    if (!nextDueSlug) return;
    const url = `https://leetcode.com/problems/${encodeURIComponent(nextDueSlug)}/`;
    if (chrome.tabs && chrome.tabs.create) {
      chrome.tabs.create({ url });
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });

  toggleNewSheetBtn.addEventListener("click", () => {
    newSheetForm.hidden = !newSheetForm.hidden;
    if (!newSheetForm.hidden) newSheetTitle.focus();
  });
  cancelNewSheetBtn.addEventListener("click", () => { newSheetForm.hidden = true; });
  saveNewSheetBtn.addEventListener("click", () => {
    const title = newSheetTitle.value.trim();
    const code = newSheetCode.value.trim();
    if (!title || !code) return;
    const entry = {
      id: `cs_${Date.now().toString(36)}`,
      title,
      category: newSheetCat.value || "Custom",
      code,
      isCustom: true,
      updatedAt: Date.now()
    };
    saveCustomSheets([entry, ...customSheetsList]);
    newSheetTitle.value = "";
    newSheetCode.value = "";
    newSheetForm.hidden = true;
  });

  sheetsSearchInput.addEventListener("input", renderCheatSheets);
  sheetsCatRow.querySelectorAll(".sp-tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSheetCategory = btn.dataset.cat || "All";
      sheetsCatRow.querySelectorAll(".sp-tag-btn").forEach((b) => b.classList.toggle("selected", b === btn));
      renderCheatSheets();
    });
  });

  // Notes listeners
  noteTextarea.addEventListener("input", scheduleNoteSave);
  deleteNoteBtn.addEventListener("click", () => {
    noteTextarea.value = "";
    selectedTags.clear();
    selectedMistakes.clear();
    activeConfidence = null;
    activeNextReviewAt = null;
    syncPatternTagButtons();
    syncMistakeTagButtons();
    syncConfidenceButtons();
    persistCurrentNoteNow();
  });
  notesSearchInput.addEventListener("input", renderSavedNotesList);

  // Flush any pending note edits when Side Panel closes or loses visibility
  window.addEventListener("pagehide", flushPendingNoteSave);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushPendingNoteSave();
  });

  // Reactive sync (strictly scoped to the active tab to prevent multi-tab collisions)
  chrome.runtime.onMessage.addListener((msg, sender) => {
    if (msg && msg.action === "pageStateUpdated") {
      if (sender && sender.tab && activeTabId && sender.tab.id !== activeTabId) {
        return;
      }
      if (sender && sender.tab && !activeTabId) {
        inspectActiveTab();
        return;
      }
      if (msg.state) {
        renderPageState(msg.state);
      } else {
        inspectActiveTab();
      }
      refreshCacheStats();
    }
  });

  const SETTING_WATCH_KEYS = new Set([
    "geminiApiKey", "selectedLanguage", "selectedModel", "tonePreset",
    "customTags", "displayMode", "showTranslatePill", "showBoardPill",
    "showComplexityDecoder", "enableHighlightExplain", "blindMode", "lastKnownTheme"
  ]);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const changedKeys = Object.keys(changes);
    if (changedKeys.some((k) => SETTING_WATCH_KEYS.has(k))) {
      loadSettings();
    }
    if (changedKeys.some((k) => k === S.CACHE_INDEX_KEY || k.startsWith(S.CACHE_PREFIX) || k.startsWith(S.LEGACY_CACHE_PREFIX))) {
      refreshCacheStats();
    } else if (changes[S.BOARDS_STORAGE_KEY] || changes[S.NOTES_STORAGE_KEY]) {
      if (quotaDebounceTimer) clearTimeout(quotaDebounceTimer);
      quotaDebounceTimer = setTimeout(() => {
        quotaDebounceTimer = null;
        checkSidePanelStorageQuota();
      }, 800);
    }
    if (changes[S.STREAK_STORAGE_KEY]) loadStreakData();
    if (changes[S.CUSTOM_SHEETS_STORAGE_KEY]) loadCustomSheets();
    if (changes[S.NOTES_STORAGE_KEY] && !isWritingNotesSelf) {
      loadAllNotes(() => {
        // Sync active note editor when edited or deleted externally (e.g., from Settings Data Manager)
        if (activeNoteSlug && !saveDebounceTimer) {
          const existing = allNotes[activeNoteSlug];
          noteTextarea.value = existing?.text || "";
          selectedTags = new Set(Array.isArray(existing?.tags) ? existing.tags : []);
          selectedMistakes = new Set(Array.isArray(existing?.mistakes) ? existing.mistakes : []);
          activeConfidence = existing?.confidence || null;
          activeNextReviewAt = existing?.nextReviewAt || null;
          syncPatternTagButtons();
          syncMistakeTagButtons();
          syncConfidenceButtons();
          noteSaveState.textContent = existing ? "Synced" : "Ready";
        }
      });
    }
  });

  if (chrome.tabs && chrome.tabs.onActivated) {
    chrome.tabs.onActivated.addListener(() => inspectActiveTab());
  }
  if (chrome.tabs && chrome.tabs.onUpdated) {
    chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
      if (activeTabId && tabId !== activeTabId) return;
      if (changeInfo.status === "complete" || changeInfo.url) {
        inspectActiveTab();
      }
    });
  }
  if (chrome.windows && chrome.windows.onFocusChanged) {
    chrome.windows.onFocusChanged.addListener((windowId) => {
      if (windowId !== chrome.windows.WINDOW_ID_NONE) {
        inspectActiveTab();
      }
    });
  }

  // Init
  populateSelects();
  updateTimerUi();
  loadCustomSheets();
  loadSettings();
  loadStreakData();
  loadAllNotes(() => inspectActiveTab());
  refreshCacheStats();
})();
