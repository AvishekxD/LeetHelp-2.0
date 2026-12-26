
(function () {
  "use strict";

  const S = globalThis.LEETHELP_SHARED;

  const apiKeyInput = document.getElementById("apiKeyInput");
  const toggleKeyBtn = document.getElementById("toggleKeyBtn");
  const saveKeyBtn = document.getElementById("saveKeyBtn");
  const removeKeyBtn = document.getElementById("removeKeyBtn");
  const keyStatus = document.getElementById("keyStatus");

  const languageSelect = document.getElementById("languageSelect");
  const defaultModeSelect = document.getElementById("defaultModeSelect");
  const displayModeSelect = document.getElementById("displayModeSelect");
  const modelSelect = document.getElementById("modelSelect");
  const modelDesc = document.getElementById("modelDesc");
  const toneSelect = document.getElementById("toneSelect");
  const toneDesc = document.getElementById("toneDesc");
  const optTranslatePill = document.getElementById("optTranslatePill");
  const optBoardPill = document.getElementById("optBoardPill");
  const optComplexity = document.getElementById("optComplexity");
  const optHighlight = document.getElementById("optHighlight");
  const optBlindMode = document.getElementById("optBlindMode");
  const prefStatus = document.getElementById("prefStatus");

  // Default Whiteboard Settings DOM refs
  const optBoardTool = document.getElementById("optBoardTool");
  const optBoardFont = document.getElementById("optBoardFont");
  const optBoardLaser = document.getElementById("optBoardLaser");
  const optBoardBg = document.getElementById("optBoardBg");
  const optBoardSmartGuides = document.getElementById("optBoardSmartGuides");
  const optBoardAutoShape = document.getElementById("optBoardAutoShape");
  const boardPrefStatus = document.getElementById("boardPrefStatus");

  // Custom Tags DOM refs
  const customTagCount = document.getElementById("customTagCount");
  const customTagInput = document.getElementById("customTagInput");
  const addCustomTagBtn = document.getElementById("addCustomTagBtn");
  const customTagsWrap = document.getElementById("customTagsWrap");
  const quickTagSuggestions = document.getElementById("quickTagSuggestions");
  const customTagStatus = document.getElementById("customTagStatus");

  // Storage Quota & Workspace Backup DOM refs
  const cacheCountLabel = document.getElementById("cacheCountLabel");
  const cacheProgressFill = document.getElementById("cacheProgressFill");
  const quotaUsageLabel = document.getElementById("quotaUsageLabel");
  const quotaSegBoards = document.getElementById("quotaSegBoards");
  const quotaSegCache = document.getElementById("quotaSegCache");
  const quotaSegNotes = document.getElementById("quotaSegNotes");
  const quotaBoardsBytes = document.getElementById("quotaBoardsBytes");
  const quotaCacheBytes = document.getElementById("quotaCacheBytes");
  const quotaNotesBytes = document.getElementById("quotaNotesBytes");
  const clearCacheBtn = document.getElementById("clearCacheBtn");
  const clearBoardsBtn = document.getElementById("clearBoardsBtn");
  const clearNotesBtn = document.getElementById("clearNotesBtn");
  const exportWorkspaceBtn = document.getElementById("exportWorkspaceBtn");
  const exportNotesBtn = document.getElementById("exportNotesBtn");
  const importModeSelect = document.getElementById("importModeSelect");
  const importNotesBtn = document.getElementById("importNotesBtn");
  const storageWarnBanner = document.getElementById("storageWarnBanner");
  const storageWarnTitle = document.getElementById("storageWarnTitle");
  const storageWarnDesc = document.getElementById("storageWarnDesc");
  const warnDeleteImagesBtn = document.getElementById("warnDeleteImagesBtn");
  const warnScrollBoardsBtn = document.getElementById("warnScrollBoardsBtn");
  const compressBoardsBtn = document.getElementById("compressBoardsBtn");
  const deleteBoardImagesBtn = document.getElementById("deleteBoardImagesBtn");
  const importFileInput = document.getElementById("importFileInput");
  const backupStatus = document.getElementById("backupStatus");

  // Data Manager DOM refs
  const dmTabBoards = document.getElementById("dmTabBoards");
  const dmTabNotes = document.getElementById("dmTabNotes");
  const dmTabCache = document.getElementById("dmTabCache");
  const dmCountBoards = document.getElementById("dmCountBoards");
  const dmCountNotes = document.getElementById("dmCountNotes");
  const dmCountCache = document.getElementById("dmCountCache");
  const dmSearchInput = document.getElementById("dmSearchInput");
  const dmAddNoteBtn = document.getElementById("dmAddNoteBtn");
  const dmClearTabBtn = document.getElementById("dmClearTabBtn");
  const dmNewNoteWrap = document.getElementById("dmNewNoteWrap");
  const dmNewSlug = document.getElementById("dmNewSlug");
  const dmNewTitle = document.getElementById("dmNewTitle");
  const dmNewTags = document.getElementById("dmNewTags");
  const dmNewText = document.getElementById("dmNewText");
  const dmSaveNewNoteBtn = document.getElementById("dmSaveNewNoteBtn");
  const dmCancelNewNoteBtn = document.getElementById("dmCancelNewNoteBtn");
  const dmStatus = document.getElementById("dmStatus");
  const dmList = document.getElementById("dmList");

  let dmActiveTab = "boards";
  let dmBoardsMap = Object.create(null);
  let dmNotesMap = Object.create(null);
  let dmCacheEntries = [];
  let dmEditingKey = null;
  let dmNewSelectedTags = new Set();
  let customTags = [];
  let isWritingPrefSelf = false;
  let dmRefreshTimer = null;

  function scheduleRefreshAllLocalData() {
    if (dmRefreshTimer) clearTimeout(dmRefreshTimer);
    dmRefreshTimer = setTimeout(() => {
      dmRefreshTimer = null;
      if (!dmEditingKey && dmNewNoteWrap.hidden) {
        refreshAllLocalData();
      }
    }, 600);
  }
  const SUGGESTED_CUSTOM_TAGS = ["Blind 75", "NeetCode 150", "Trie", "Segment Tree", "Union-Find", "Monotonic Stack", "Hard Revisit"];

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-lc-theme", theme === "light" ? "light" : "dark");
  }


  // Atomic read-modify-write helpers so external LeetCode tabs are never overwritten
  function mutateBoardsStorage(mutator, onDone) {
    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
      const fresh = data[S.BOARDS_STORAGE_KEY] && typeof data[S.BOARDS_STORAGE_KEY] === "object"
        ? { ...data[S.BOARDS_STORAGE_KEY] }
        : Object.create(null);
      mutator(fresh);
      dmBoardsMap = fresh;
      chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: fresh }, () => {
        if (onDone) onDone(fresh);
      });
    });
  }

  function mutateNotesStorage(mutator, onDone) {
    chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
      const fresh = data[S.NOTES_STORAGE_KEY] && typeof data[S.NOTES_STORAGE_KEY] === "object"
        ? { ...data[S.NOTES_STORAGE_KEY] }
        : Object.create(null);
      mutator(fresh);
      const keys = Object.keys(fresh);
      if (keys.length > S.MAX_NOTES_SIZE) {
        keys.sort((a, b) => (fresh[a]?.updatedAt || 0) - (fresh[b]?.updatedAt || 0));
        keys.slice(0, keys.length - S.MAX_NOTES_SIZE).forEach((k) => delete fresh[k]);
      }
      dmNotesMap = fresh;
      chrome.storage.local.set({ [S.NOTES_STORAGE_KEY]: fresh }, () => {
        if (onDone) onDone(fresh);
      });
    });
  }

  function setStatus(el, text, kind) {
    if (!el) return;
    el.textContent = text;
    el.className = "status-msg" + (kind ? ` status-${kind}` : "");
  }

  function formatDateShort(ts) {
    if (!ts) return "—";
    try {
      return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch (_) {
      return "—";
    }
  }

  function downloadJsonFile(filename, dataObj) {
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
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

    renderManualAddTagButtons();
    renderCustomTagsManager();
  }

  function renderManualAddTagButtons() {
    dmNewTags.textContent = "";
    S.getAllTags(customTags).forEach((tag) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "dm-tag-toggle" + (dmNewSelectedTags.has(tag) ? " selected" : "");
      b.textContent = tag;
      b.addEventListener("click", () => {
        if (dmNewSelectedTags.has(tag)) dmNewSelectedTags.delete(tag);
        else dmNewSelectedTags.add(tag);
        b.classList.toggle("selected", dmNewSelectedTags.has(tag));
      });
      dmNewTags.appendChild(b);
    });
  }

  function renderCustomTagsManager() {
    customTagCount.textContent = `${customTags.length} custom`;
    customTagsWrap.textContent = "";
    if (customTags.length === 0) {
      const empty = document.createElement("span");
      empty.className = "hint-text";
      empty.textContent = "No custom tags yet — add one above or click a quick suggestion below.";
      customTagsWrap.appendChild(empty);
    } else {
      customTags.forEach((tag) => {
        const chip = document.createElement("span");
        chip.className = "dm-chip";
        const lbl = document.createElement("span");
        lbl.textContent = tag;
        const x = document.createElement("button");
        x.type = "button";
        x.className = "dm-chip-x";
        x.textContent = "×";
        x.title = `Remove "${tag}"`;
        x.addEventListener("click", () => {
          customTags = customTags.filter((t) => t !== tag);
          chrome.storage.local.set({ customTags }, () => {
            renderCustomTagsManager();
            renderManualAddTagButtons();
            setStatus(customTagStatus, `Removed "${tag}".`, "warn");
          });
        });
        chip.appendChild(lbl);
        chip.appendChild(x);
        customTagsWrap.appendChild(chip);
      });
    }

    quickTagSuggestions.textContent = "";
    const existingLower = new Set(S.getAllTags(customTags).map((t) => t.toLowerCase()));
    SUGGESTED_CUSTOM_TAGS.forEach((sTag) => {
      if (existingLower.has(sTag.toLowerCase())) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dm-tag-toggle";
      btn.textContent = `+ ${sTag}`;
      btn.addEventListener("click", () => addCustomTag(sTag));
      quickTagSuggestions.appendChild(btn);
    });
  }

  function addCustomTag(rawVal) {
    const clean = String(rawVal || "").trim().replace(/\s+/g, " ").slice(0, 28);
    if (clean.length < 2) {
      setStatus(customTagStatus, "Enter at least 2 characters.", "err");
      return;
    }
    const existingLower = new Set(S.getAllTags(customTags).map((t) => t.toLowerCase()));
    if (existingLower.has(clean.toLowerCase())) {
      setStatus(customTagStatus, `"${clean}" already exists.`, "warn");
      return;
    }
    if (customTags.length >= 24) {
      setStatus(customTagStatus, "Maximum 24 custom tags reached.", "warn");
      return;
    }
    customTags = [...customTags, clean];
    chrome.storage.local.set({ customTags }, () => {
      customTagInput.value = "";
      renderCustomTagsManager();
      renderManualAddTagButtons();
      setStatus(customTagStatus, `Added "${clean}" — synced to Side Panel Notes.`, "ok");
    });
  }

  function updateModelDesc() {
    const meta = S.getModelMeta(modelSelect.value);
    modelDesc.textContent = `${meta.label}: ${meta.description}`;
  }

  function updateToneDesc() {
    const meta = S.TONE_PRESETS.find((t) => t.id === toneSelect.value) || S.TONE_PRESETS[0];
    toneDesc.textContent = meta.desc;
  }

  function formatBytes(bytes) {
    const b = Math.max(0, Number(bytes) || 0);
    if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    if (b >= 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${b} B`;
  }

  function estimateObjBytes(val) {
    if (val === undefined || val === null) return 0;
    try { return new Blob([JSON.stringify(val)]).size; } catch (_) { return String(val).length; }
  }

  function parseCacheKeyInfo(key, entry) {
    if (key.startsWith(S.CACHE_PREFIX)) {
      const rest = key.slice(S.CACHE_PREFIX.length);
      const parts = rest.split("__");
      const slug = (parts[0] || "unknown").replace(/_/g, "-");
      const mode = parts[1] || "translate";
      const language = (parts[2] || "").replace(/_/g, " ");
      const rawPart3 = parts[3] || "";
      const tone = rawPart3.startsWith("m_") ? "" : rawPart3.replace(/_/g, " ");
      const langLabel = language ? language.replace(/\b\w/g, (c) => c.toUpperCase()) : "—";
      const toneSuffix = tone ? ` · ${tone.replace(/\b\w/g, (c) => c.toUpperCase())}` : "";
      return {
        key,
        slug,
        mode,
        modeLabel: S.MODES[mode]?.shortLabel || mode,
        language: `${langLabel}${toneSuffix}`,
        model: entry?.model ? S.getModelMeta(entry.model).shortLabel : "",
        timestamp: Number(entry?.timestamp) || 0,
        isLegacy: false
      };
    }
    const slug = key.slice(S.LEGACY_CACHE_PREFIX.length).replace(/_/g, "-");
    return {
      key,
      slug: slug || key,
      mode: "translate",
      modeLabel: "Legacy",
      language: "Legacy",
      model: "",
      timestamp: Number(entry?.timestamp) || 0,
      isLegacy: true
    };
  }

  function refreshAllLocalData() {
    chrome.storage.local.get(null, (all) => {
      const notesMap = all[S.NOTES_STORAGE_KEY] && typeof all[S.NOTES_STORAGE_KEY] === "object"
        ? all[S.NOTES_STORAGE_KEY]
        : Object.create(null);
      const boardsMap = all[S.BOARDS_STORAGE_KEY] && typeof all[S.BOARDS_STORAGE_KEY] === "object"
        ? all[S.BOARDS_STORAGE_KEY]
        : Object.create(null);

      dmNotesMap = { ...notesMap };
      dmBoardsMap = { ...boardsMap };

      const cacheKeys = Object.keys(all).filter(
        (k) => k.startsWith(S.CACHE_PREFIX) || k.startsWith(S.LEGACY_CACHE_PREFIX)
      );
      dmCacheEntries = cacheKeys
        .map((k) => parseCacheKeyInfo(k, all[k]))
        .sort((a, b) => b.timestamp - a.timestamp);

      const v2Count = cacheKeys.filter((k) => k.startsWith(S.CACHE_PREFIX)).length;
      const notesCount = Object.keys(dmNotesMap).length;
      const boardsCount = Object.keys(dmBoardsMap).length;

      const pct = Math.min(100, Math.round((v2Count / S.MAX_CACHE_SIZE) * 100));
      cacheCountLabel.textContent = `${v2Count} / ${S.MAX_CACHE_SIZE} cached · ${notesCount} note${notesCount === 1 ? "" : "s"} · ${boardsCount} board${boardsCount === 1 ? "" : "s"}`;
      cacheProgressFill.style.width = `${pct}%`;

      // Storage Quota Breakdown (out of Chrome's 10 MB chrome.storage.local quota)
      const QUOTA_LIMIT = 10 * 1024 * 1024;
      const bBytes = estimateObjBytes(boardsMap);
      const nBytes = estimateObjBytes(notesMap);
      let cBytes = 0;
      cacheKeys.forEach((k) => { cBytes += k.length + estimateObjBytes(all[k]); });
      const totalEst = bBytes + nBytes + cBytes;

      const WARN_LIMIT = S.STORAGE_WARN_BYTES || 5 * 1024 * 1024;
      const applyQuotaUi = (totalUsed) => {
        const used = Math.max(totalUsed, totalEst);
        quotaUsageLabel.textContent = `${formatBytes(used)} / 10 MB`;
        quotaUsageLabel.className = "quota-pill" + (used > QUOTA_LIMIT * 0.8 ? " is-danger" : used >= WARN_LIMIT ? " is-warn" : "");
        quotaBoardsBytes.textContent = formatBytes(bBytes);
        quotaCacheBytes.textContent = formatBytes(cBytes);
        quotaNotesBytes.textContent = formatBytes(nBytes);
        quotaSegBoards.style.width = `${Math.min(100, (bBytes / QUOTA_LIMIT) * 100).toFixed(2)}%`;
        quotaSegCache.style.width = `${Math.min(100, (cBytes / QUOTA_LIMIT) * 100).toFixed(2)}%`;
        quotaSegNotes.style.width = `${Math.min(100, (nBytes / QUOTA_LIMIT) * 100).toFixed(2)}%`;

        if (used >= WARN_LIMIT) {
          storageWarnBanner.hidden = false;
          storageWarnBanner.classList.toggle("is-critical", used >= QUOTA_LIMIT * 0.8);
          storageWarnTitle.textContent = `⚠ Local Storage is ${formatBytes(used)} / 10 MB`;
          storageWarnDesc.textContent = bBytes > 1024 * 1024
            ? `Whiteboards currently use ${formatBytes(bBytes)}. Clear old boards or delete ONLY board images below to free space immediately.`
            : "Storage exceeded 5 MB. Clear old boards, delete board images, or prune cached views to keep saving smoothly.";
        } else {
          storageWarnBanner.hidden = true;
        }
      };

      if (chrome.storage.local.getBytesInUse) {
        chrome.storage.local.getBytesInUse(null, (bytes) => applyQuotaUi(Number(bytes) || totalEst));
      } else {
        applyQuotaUi(totalEst);
      }

      dmCountBoards.textContent = String(boardsCount);
      dmCountNotes.textContent = String(notesCount);
      dmCountCache.textContent = String(dmCacheEntries.length);

      renderDataManagerList();
    });
  }

  // =========================================================================
  // Data Manager Rendering: Boards / Notes / Cached Questions
  // =========================================================================
  function switchDmTab(tab) {
    dmActiveTab = tab;
    dmEditingKey = null;
    dmNewNoteWrap.hidden = true;
    [
      { id: "boards", el: dmTabBoards },
      { id: "notes", el: dmTabNotes },
      { id: "cache", el: dmTabCache }
    ].forEach((t) => {
      const active = t.id === tab;
      t.el.classList.toggle("active", active);
      t.el.setAttribute("aria-selected", String(active));
    });
    dmAddNoteBtn.hidden = tab !== "notes";
    dmClearTabBtn.textContent = tab === "boards"
      ? "Clear Shown Boards"
      : tab === "notes"
      ? "Clear Shown Notes"
      : "Clear Shown Cache";
    setStatus(dmStatus, "", "");
    renderDataManagerList();
  }

  function getFilteredBoards() {
    const q = (dmSearchInput.value || "").trim().toLowerCase();
    return Object.values(dmBoardsMap)
      .filter((b) => {
        if (!q) return true;
        return `${b.title || ""} ${b.slug || ""}`.toLowerCase().includes(q);
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function getFilteredNotes() {
    const q = (dmSearchInput.value || "").trim().toLowerCase();
    return Object.values(dmNotesMap)
      .filter((n) => {
        if (!q) return true;
        const hay = `${n.title || ""} ${n.slug || ""} ${n.text || ""} ${(n.tags || []).join(" ")}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  function getFilteredCacheEntries() {
    const q = (dmSearchInput.value || "").trim().toLowerCase();
    return dmCacheEntries.filter((c) => {
      if (!q) return true;
      const hay = `${c.slug} ${c.mode} ${c.modeLabel} ${c.language} ${c.model}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function renderDataManagerList() {
    dmList.textContent = "";
    if (dmActiveTab === "boards") renderBoardsTab();
    else if (dmActiveTab === "notes") renderNotesTab();
    else renderCacheTab();
  }

  function renderBoardsTab() {
    const list = getFilteredBoards();
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "dm-empty";
      empty.textContent = dmSearchInput.value.trim()
        ? "No saved boards match your search."
        : "No saved DSA whiteboards yet. Open any LeetCode problem and press Alt+B to sketch.";
      dmList.appendChild(empty);
      return;
    }

    list.forEach((board) => {
      const card = document.createElement("div");
      card.className = "dm-item";

      const framesArr = Array.isArray(board.frames) && board.frames.length > 0
        ? board.frames
        : [{ id: "f1", items: Array.isArray(board.items) ? board.items : [] }];
      const totalItems = framesArr.reduce((acc, f) => acc + ((f.items && f.items.length) || 0), 0);
      const imgCount = framesArr.reduce((acc, f) => acc + (Array.isArray(f.items) ? f.items.filter((it) => it && it.type === "image").length : 0), 0);

      const top = document.createElement("div");
      top.className = "dm-item-top";

      const info = document.createElement("div");
      info.className = "dm-item-info";

      const titleEl = document.createElement("div");
      titleEl.className = "dm-item-title";
      titleEl.textContent = board.title || board.slug;

      const metaEl = document.createElement("div");
      metaEl.className = "dm-item-meta";
      const imgPart = imgCount > 0 ? ` · ${imgCount} img${imgCount === 1 ? "" : "s"}` : "";
      metaEl.textContent = `${board.slug} · ${framesArr.length} frame${framesArr.length === 1 ? "" : "s"} · ${totalItems} item${totalItems === 1 ? "" : "s"}${imgPart} · Updated ${formatDateShort(board.updatedAt)}`;

      info.appendChild(titleEl);
      info.appendChild(metaEl);

      const actions = document.createElement("div");
      actions.className = "dm-item-actions";

      const openLink = document.createElement("a");
      openLink.className = "dm-link-btn";
      openLink.href = `https://leetcode.com/problems/${encodeURIComponent(board.slug)}/`;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open ↗";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-secondary btn-sm";
      editBtn.textContent = dmEditingKey === `board:${board.slug}` ? "Close" : "Edit";
      editBtn.addEventListener("click", () => {
        dmEditingKey = dmEditingKey === `board:${board.slug}` ? null : `board:${board.slug}`;
        renderDataManagerList();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-danger-ghost btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        mutateBoardsStorage((fresh) => {
          delete fresh[board.slug];
        }, () => {
          if (dmEditingKey === `board:${board.slug}`) dmEditingKey = null;
          setStatus(dmStatus, `Deleted board "${board.title || board.slug}".`, "warn");
          refreshAllLocalData();
        });
      });

      actions.appendChild(openLink);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      top.appendChild(info);
      top.appendChild(actions);
      card.appendChild(top);

      // Expand inline Board Editor
      if (dmEditingKey === `board:${board.slug}`) {
        const ed = document.createElement("div");
        ed.className = "dm-editor-box";

        const edTitle = document.createElement("div");
        edTitle.className = "dm-editor-title";
        edTitle.textContent = "Edit Whiteboard Metadata & Frames";
        ed.appendChild(edTitle);

        const titleField = document.createElement("div");
        titleField.className = "field";
        const lbl = document.createElement("label");
        lbl.className = "field-label";
        lbl.textContent = "Board Title";
        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.className = "input";
        titleInput.value = board.title || board.slug;
        titleField.appendChild(lbl);
        titleField.appendChild(titleInput);
        ed.appendChild(titleField);

        // Per-frame management list
        framesArr.forEach((fr, fIdx) => {
          const fRow = document.createElement("div");
          fRow.className = "dm-frame-row";

          const fMeta = document.createElement("span");
          fMeta.className = "dm-frame-meta";
          const count = (fr.items && fr.items.length) || 0;
          fMeta.textContent = `Frame ${fIdx + 1} · ${count} drawing object${count === 1 ? "" : "s"}`;

          const fBtns = document.createElement("div");
          fBtns.className = "dm-item-actions";

          const clrFrameBtn = document.createElement("button");
          clrFrameBtn.type = "button";
          clrFrameBtn.className = "btn-secondary btn-sm";
          clrFrameBtn.textContent = "Clear Frame";
          clrFrameBtn.disabled = count === 0;
          clrFrameBtn.addEventListener("click", () => {
            mutateBoardsStorage((fresh) => {
              const cur = fresh[board.slug] || board;
              const copy = JSON.parse(JSON.stringify(cur));
              if (!Array.isArray(copy.frames)) copy.frames = JSON.parse(JSON.stringify(framesArr));
              delete copy.items;
              if (copy.frames[fIdx]) copy.frames[fIdx].items = [];
              copy.updatedAt = Date.now();
              fresh[board.slug] = copy;
            }, () => {
              setStatus(dmStatus, `Cleared Frame ${fIdx + 1} of "${board.title || board.slug}".`, "ok");
              refreshAllLocalData();
            });
          });

          fBtns.appendChild(clrFrameBtn);

          if (framesArr.length > 1) {
            const rmFrameBtn = document.createElement("button");
            rmFrameBtn.type = "button";
            rmFrameBtn.className = "btn-danger-ghost btn-sm";
            rmFrameBtn.textContent = "Remove";
            rmFrameBtn.addEventListener("click", () => {
              mutateBoardsStorage((fresh) => {
                const cur = fresh[board.slug] || board;
                const copy = JSON.parse(JSON.stringify(cur));
                if (!Array.isArray(copy.frames)) copy.frames = JSON.parse(JSON.stringify(framesArr));
                delete copy.items;
                if (copy.frames.length > 1 && fIdx < copy.frames.length) {
                  copy.frames.splice(fIdx, 1);
                  copy.activeFrameIndex = Math.min(copy.activeFrameIndex || 0, copy.frames.length - 1);
                }
                copy.updatedAt = Date.now();
                fresh[board.slug] = copy;
              }, () => {
                setStatus(dmStatus, `Removed Frame ${fIdx + 1}.`, "warn");
                refreshAllLocalData();
              });
            });
            fBtns.appendChild(rmFrameBtn);
          }

          fRow.appendChild(fMeta);
          fRow.appendChild(fBtns);
          ed.appendChild(fRow);
        });

        const btnRow = document.createElement("div");
        btnRow.className = "btn-row";

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "btn-green btn-sm";
        saveBtn.textContent = "Save Title";
        saveBtn.addEventListener("click", () => {
          const nextTitle = titleInput.value.trim().slice(0, 140) || board.slug;
          mutateBoardsStorage((fresh) => {
            const cur = fresh[board.slug] || board;
            fresh[board.slug] = { ...cur, title: nextTitle, updatedAt: Date.now() };
          }, () => {
            dmEditingKey = null;
            setStatus(dmStatus, `Updated board "${nextTitle}".`, "ok");
            refreshAllLocalData();
          });
        });

        const expBtn = document.createElement("button");
        expBtn.type = "button";
        expBtn.className = "btn-secondary btn-sm";
        expBtn.textContent = "Export Board (.json)";
        expBtn.addEventListener("click", () => {
          downloadJsonFile(`leethelp-board-${board.slug}.json`, board);
          setStatus(dmStatus, `Exported board "${board.slug}".`, "ok");
        });

        btnRow.appendChild(saveBtn);
        btnRow.appendChild(expBtn);
        if (imgCount > 0) {
          const stripOneBtn = document.createElement("button");
          stripOneBtn.type = "button";
          stripOneBtn.className = "btn-danger-ghost btn-sm";
          stripOneBtn.textContent = `Delete Images Only (${imgCount})`;
          stripOneBtn.addEventListener("click", () => {
            mutateBoardsStorage((fresh) => {
              const res = S.stripImagesFromBoards(fresh, board.slug);
              if (res.boards[board.slug]) fresh[board.slug] = res.boards[board.slug];
            }, () => {
              setStatus(dmStatus, `Deleted ${imgCount} image${imgCount === 1 ? "" : "s"} from "${board.title || board.slug}" (drawings kept).`, "ok");
              refreshAllLocalData();
            });
          });
          btnRow.appendChild(stripOneBtn);
        }
        ed.appendChild(btnRow);
        card.appendChild(ed);
      }

      dmList.appendChild(card);
    });
  }

  function renderNotesTab() {
    const list = getFilteredNotes();
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "dm-empty";
      empty.textContent = dmSearchInput.value.trim()
        ? "No saved notes match your search."
        : "No saved notes yet. Click '+ New Note' above or write notes from the Side Panel on LeetCode.";
      dmList.appendChild(empty);
      return;
    }

    const now = Date.now();
    list.forEach((note) => {
      const card = document.createElement("div");
      card.className = "dm-item";

      const top = document.createElement("div");
      top.className = "dm-item-top";

      const info = document.createElement("div");
      info.className = "dm-item-info";

      const titleEl = document.createElement("div");
      titleEl.className = "dm-item-title";
      titleEl.textContent = note.title || note.slug;

      const metaEl = document.createElement("div");
      metaEl.className = "dm-item-meta";
      const revStr = note.nextReviewAt
        ? (note.nextReviewAt <= now ? " · Due for review" : ` · Review ${formatDateShort(note.nextReviewAt)}`)
        : "";
      metaEl.textContent = `${note.slug} · Updated ${formatDateShort(note.updatedAt)}${revStr}`;

      info.appendChild(titleEl);
      info.appendChild(metaEl);

      const actions = document.createElement("div");
      actions.className = "dm-item-actions";

      const openLink = document.createElement("a");
      openLink.className = "dm-link-btn";
      openLink.href = `https://leetcode.com/problems/${encodeURIComponent(note.slug)}/`;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open ↗";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-secondary btn-sm";
      editBtn.textContent = dmEditingKey === `note:${note.slug}` ? "Close" : "Edit";
      editBtn.addEventListener("click", () => {
        dmEditingKey = dmEditingKey === `note:${note.slug}` ? null : `note:${note.slug}`;
        renderDataManagerList();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-danger-ghost btn-sm";
      delBtn.textContent = "Delete";
      delBtn.addEventListener("click", () => {
        mutateNotesStorage((fresh) => {
          delete fresh[note.slug];
        }, () => {
          if (dmEditingKey === `note:${note.slug}`) dmEditingKey = null;
          setStatus(dmStatus, `Deleted note "${note.title || note.slug}".`, "warn");
          refreshAllLocalData();
        });
      });

      actions.appendChild(openLink);
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      top.appendChild(info);
      top.appendChild(actions);
      card.appendChild(top);

      if (dmEditingKey !== `note:${note.slug}`) {
        if (Array.isArray(note.tags) && note.tags.length > 0) {
          const chips = document.createElement("div");
          chips.className = "dm-chips";
          note.tags.forEach((t) => {
            const c = document.createElement("span");
            c.className = "dm-chip";
            c.textContent = t;
            chips.appendChild(c);
          });
          if (note.nextReviewAt && note.nextReviewAt <= now) {
            const dueC = document.createElement("span");
            dueC.className = "dm-chip dm-chip-due";
            dueC.textContent = "Due now";
            chips.appendChild(dueC);
          }
          card.appendChild(chips);
        }
        if (note.text) {
          const prev = document.createElement("div");
          prev.className = "dm-preview";
          prev.textContent = note.text;
          card.appendChild(prev);
        }
      } else {
        // Inline Note Editor
        const ed = document.createElement("div");
        ed.className = "dm-editor-box";

        const edTitle = document.createElement("div");
        edTitle.className = "dm-editor-title";
        edTitle.textContent = `Editing Note — ${note.slug}`;
        ed.appendChild(edTitle);

        const titleInput = document.createElement("input");
        titleInput.type = "text";
        titleInput.className = "input";
        titleInput.value = note.title || note.slug;
        titleInput.placeholder = "Display title";
        ed.appendChild(titleInput);

        const editTags = new Set(Array.isArray(note.tags) ? note.tags : []);
        const tagsWrap = document.createElement("div");
        tagsWrap.className = "dm-tags-grid";
        S.getAllTags(customTags).forEach((t) => {
          const tb = document.createElement("button");
          tb.type = "button";
          tb.className = "dm-tag-toggle" + (editTags.has(t) ? " selected" : "");
          tb.textContent = t;
          tb.addEventListener("click", () => {
            if (editTags.has(t)) editTags.delete(t); else editTags.add(t);
            tb.classList.toggle("selected", editTags.has(t));
          });
          tagsWrap.appendChild(tb);
        });
        ed.appendChild(tagsWrap);

        const ta = document.createElement("textarea");
        ta.className = "dm-textarea";
        ta.rows = 4;
        ta.value = note.text || "";
        ta.placeholder = "Write intuition, complexity, or edge-case reminders...";
        ed.appendChild(ta);

        let editConf = note.confidence || null;
        let editNextRev = note.nextReviewAt || null;

        const srRow = document.createElement("div");
        srRow.className = "btn-row";
        const srLbl = document.createElement("span");
        srLbl.className = "field-label";
        srLbl.textContent = "Spaced Repetition:";
        srRow.appendChild(srLbl);

        const srBtns = [];
        S.REVIEW_INTERVALS.forEach((iv) => {
          const sb = document.createElement("button");
          sb.type = "button";
          sb.className = "dm-tag-toggle" + (editConf === iv.id ? " selected" : "");
          sb.textContent = `${iv.label} (${iv.tag})`;
          sb.addEventListener("click", () => {
            editConf = iv.id;
            editNextRev = Date.now() + iv.days * S.DAY_MS;
            srBtns.forEach((x) => x.classList.toggle("selected", x === sb));
          });
          srBtns.push(sb);
          srRow.appendChild(sb);
        });

        const clearSrBtn = document.createElement("button");
        clearSrBtn.type = "button";
        clearSrBtn.className = "dm-tag-toggle";
        clearSrBtn.textContent = "Unschedule";
        clearSrBtn.addEventListener("click", () => {
          editConf = null;
          editNextRev = null;
          srBtns.forEach((x) => x.classList.remove("selected"));
        });
        srRow.appendChild(clearSrBtn);
        ed.appendChild(srRow);

        const btnRow = document.createElement("div");
        btnRow.className = "btn-row";

        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "btn-green btn-sm";
        saveBtn.textContent = "Save Changes";
        saveBtn.addEventListener("click", () => {
          const nextTitle = titleInput.value.trim().slice(0, 160) || note.slug;
          const nextText = ta.value.trim().slice(0, 4000);
          const nextTags = Array.from(editTags);
          mutateNotesStorage((fresh) => {
            if (!nextText && nextTags.length === 0 && !editNextRev) {
              delete fresh[note.slug];
            } else {
              fresh[note.slug] = {
                slug: note.slug,
                title: nextTitle,
                text: nextText,
                tags: nextTags,
                mistakes: Array.isArray(note.mistakes) ? note.mistakes : [],
                confidence: editConf,
                nextReviewAt: editNextRev,
                updatedAt: Date.now()
              };
            }
          }, () => {
            dmEditingKey = null;
            setStatus(dmStatus, `Saved note "${nextTitle}".`, "ok");
            refreshAllLocalData();
          });
        });

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "btn-secondary btn-sm";
        cancelBtn.textContent = "Cancel";
        cancelBtn.addEventListener("click", () => {
          dmEditingKey = null;
          renderDataManagerList();
        });

        btnRow.appendChild(saveBtn);
        btnRow.appendChild(cancelBtn);
        ed.appendChild(btnRow);
        card.appendChild(ed);
      }

      dmList.appendChild(card);
    });
  }

  function renderCacheTab() {
    const entries = getFilteredCacheEntries();
    if (entries.length === 0) {
      const empty = document.createElement("div");
      empty.className = "dm-empty";
      empty.textContent = dmSearchInput.value.trim()
        ? "No cached question views match your filter."
        : "Question cache is empty. Translate, ELI5, Dry-Run, Hints, or Edge Cases on any LeetCode problem to cache it locally.";
      dmList.appendChild(empty);
      return;
    }

    // Group cached views cleanly by problem slug
    const bySlug = new Map();
    entries.forEach((c) => {
      if (!bySlug.has(c.slug)) bySlug.set(c.slug, []);
      bySlug.get(c.slug).push(c);
    });

    bySlug.forEach((group, slug) => {
      const card = document.createElement("div");
      card.className = "dm-item";

      const latestTs = Math.max(...group.map((g) => g.timestamp || 0));

      const top = document.createElement("div");
      top.className = "dm-item-top";

      const info = document.createElement("div");
      info.className = "dm-item-info";

      const titleEl = document.createElement("div");
      titleEl.className = "dm-item-title";
      titleEl.textContent = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      const metaEl = document.createElement("div");
      metaEl.className = "dm-item-meta";
      metaEl.textContent = `${slug} · ${group.length} cached view${group.length === 1 ? "" : "s"} · Last cached ${formatDateShort(latestTs)}`;

      info.appendChild(titleEl);
      info.appendChild(metaEl);

      const actions = document.createElement("div");
      actions.className = "dm-item-actions";

      const openLink = document.createElement("a");
      openLink.className = "dm-link-btn";
      openLink.href = `https://leetcode.com/problems/${encodeURIComponent(slug)}/`;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Open ↗";

      const removeCacheKeysAndPruneIndex = (keysToRemove, onDone) => {
        chrome.storage.local.remove(keysToRemove, () => {
          chrome.storage.local.get(S.CACHE_INDEX_KEY, (idxData) => {
            const idx = idxData[S.CACHE_INDEX_KEY];
            if (idx && typeof idx === "object") {
              const nextIdx = { ...idx };
              keysToRemove.forEach((k) => delete nextIdx[k]);
              chrome.storage.local.set({ [S.CACHE_INDEX_KEY]: nextIdx }, onDone);
            } else {
              onDone();
            }
          });
        });
      };

      const clearProbBtn = document.createElement("button");
      clearProbBtn.type = "button";
      clearProbBtn.className = "btn-danger-ghost btn-sm";
      clearProbBtn.textContent = "Clear Problem";
      clearProbBtn.addEventListener("click", () => {
        const keys = group.map((g) => g.key);
        removeCacheKeysAndPruneIndex(keys, () => {
          setStatus(dmStatus, `Cleared ${keys.length} cached view${keys.length === 1 ? "" : "s"} for "${slug}".`, "warn");
          refreshAllLocalData();
        });
      });

      actions.appendChild(openLink);
      actions.appendChild(clearProbBtn);

      top.appendChild(info);
      top.appendChild(actions);
      card.appendChild(top);

      // Per-mode removable chips (delete individual mode cache!)
      const chips = document.createElement("div");
      chips.className = "dm-chips";
      group.forEach((c) => {
        const chip = document.createElement("span");
        chip.className = "dm-chip";

        const txt = document.createElement("span");
        txt.textContent = `${c.modeLabel} · ${c.language}${c.model ? ` (${c.model})` : ""}`;

        const xBtn = document.createElement("button");
        xBtn.type = "button";
        xBtn.className = "dm-chip-x";
        xBtn.textContent = "×";
        xBtn.title = `Delete cached ${c.modeLabel} (${c.language}) for ${slug}`;
        xBtn.addEventListener("click", () => {
          removeCacheKeysAndPruneIndex([c.key], () => {
            setStatus(dmStatus, `Removed ${c.modeLabel} (${c.language}) cache for "${slug}".`, "ok");
            refreshAllLocalData();
          });
        });

        chip.appendChild(txt);
        chip.appendChild(xBtn);
        chips.appendChild(chip);
      });

      card.appendChild(chips);
      dmList.appendChild(card);
    });
  }

  // Data Manager event listeners
  [dmTabBoards, dmTabNotes, dmTabCache].forEach((btn) => {
    btn.addEventListener("click", () => switchDmTab(btn.dataset.tab));
  });

  dmSearchInput.addEventListener("input", renderDataManagerList);

  dmAddNoteBtn.addEventListener("click", () => {
    dmNewNoteWrap.hidden = !dmNewNoteWrap.hidden;
    if (!dmNewNoteWrap.hidden) dmNewSlug.focus();
  });

  dmCancelNewNoteBtn.addEventListener("click", () => {
    dmNewNoteWrap.hidden = true;
  });

  dmSaveNewNoteBtn.addEventListener("click", () => {
    const rawSlug = dmNewSlug.value.trim().toLowerCase()
      .replace(/^https?:\/\/(?:www\.)?leetcode\.com\/problems\//, "")
      .replace(/[/?#].*$/, "")
      .replace(/[^a-z0-9-]/g, "");
    if (!rawSlug) {
      setStatus(dmStatus, "Enter a valid LeetCode problem slug (e.g. two-sum).", "err");
      return;
    }
    const title = dmNewTitle.value.trim().slice(0, 160) || rawSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const text = dmNewText.value.trim().slice(0, 4000);
    const tags = Array.from(dmNewSelectedTags);
    if (!text && tags.length === 0) {
      setStatus(dmStatus, "Write a note or pick at least one pattern tag.", "err");
      return;
    }
    mutateNotesStorage((fresh) => {
      fresh[rawSlug] = {
        slug: rawSlug,
        title,
        text,
        tags,
        mistakes: [],
        confidence: null,
        nextReviewAt: null,
        updatedAt: Date.now()
      };
    }, () => {
      dmNewSlug.value = "";
      dmNewTitle.value = "";
      dmNewText.value = "";
      dmNewSelectedTags.clear();
      dmNewTags.querySelectorAll(".dm-tag-toggle").forEach((b) => b.classList.remove("selected"));
      dmNewNoteWrap.hidden = true;
      setStatus(dmStatus, `Saved note "${title}".`, "ok");
      refreshAllLocalData();
    });
  });

  dmClearTabBtn.addEventListener("click", () => {
    if (dmActiveTab === "boards") {
      const shown = getFilteredBoards();
      if (shown.length === 0) return;
      mutateBoardsStorage((fresh) => {
        shown.forEach((b) => delete fresh[b.slug]);
      }, () => {
        dmEditingKey = null;
        setStatus(dmStatus, `Deleted ${shown.length} board${shown.length === 1 ? "" : "s"}.`, "warn");
        refreshAllLocalData();
      });
    } else if (dmActiveTab === "notes") {
      const shown = getFilteredNotes();
      if (shown.length === 0) return;
      mutateNotesStorage((fresh) => {
        shown.forEach((n) => delete fresh[n.slug]);
      }, () => {
        dmEditingKey = null;
        setStatus(dmStatus, `Deleted ${shown.length} note${shown.length === 1 ? "" : "s"}.`, "warn");
        refreshAllLocalData();
      });
    } else {
      const shown = getFilteredCacheEntries();
      if (shown.length === 0) return;
      const keys = shown.map((c) => c.key);
      chrome.storage.local.remove(keys, () => {
        chrome.storage.local.get(S.CACHE_INDEX_KEY, (idxData) => {
          const idx = idxData[S.CACHE_INDEX_KEY];
          const done = () => {
            setStatus(dmStatus, `Cleared ${keys.length} cached question view${keys.length === 1 ? "" : "s"}.`, "warn");
            refreshAllLocalData();
          };
          if (idx && typeof idx === "object") {
            const nextIdx = { ...idx };
            keys.forEach((k) => delete nextIdx[k]);
            chrome.storage.local.set({ [S.CACHE_INDEX_KEY]: nextIdx }, done);
          } else {
            done();
          }
        });
      });
    }
  });

  // =========================================================================
  // Core Settings Listeners
  // =========================================================================
  function savePreferences() {
    const payload = {
      selectedLanguage: languageSelect.value,
      defaultMode: defaultModeSelect.value,
      displayMode: displayModeSelect.value,
      selectedModel: modelSelect.value,
      tonePreset: toneSelect.value,
      showTranslatePill: optTranslatePill.checked,
      showBoardPill: optBoardPill.checked,
      showComplexityDecoder: optComplexity.checked,
      enableHighlightExplain: optHighlight.checked,
      blindMode: optBlindMode.checked
    };
    isWritingPrefSelf = true;
    chrome.storage.local.set(payload, () => {
      setTimeout(() => { isWritingPrefSelf = false; }, 120);
      updateModelDesc();
      updateToneDesc();
      setStatus(prefStatus, "Preferences saved and synced to open LeetCode tabs.", "ok");
      setTimeout(() => setStatus(prefStatus, "", ""), 2400);
    });
  }

  function saveBoardPreferences() {
    const payload = {
      boardDefaultTool: optBoardTool.value,
      boardDefaultFont: optBoardFont.value,
      boardDefaultLaser: optBoardLaser.value,
      boardDefaultBg: optBoardBg.value,
      boardSmartGuides: optBoardSmartGuides.checked,
      boardDefaultAutoShape: optBoardAutoShape.checked
    };
    isWritingPrefSelf = true;
    chrome.storage.local.set(payload, () => {
      setTimeout(() => { isWritingPrefSelf = false; }, 120);
      setStatus(boardPrefStatus, "Whiteboard defaults saved & synced.", "ok");
      setTimeout(() => setStatus(boardPrefStatus, "", ""), 2200);
    });
  }

  toggleKeyBtn.addEventListener("click", () => {
    const isHidden = apiKeyInput.type === "password";
    apiKeyInput.type = isHidden ? "text" : "password";
    toggleKeyBtn.textContent = isHidden ? "Hide" : "Show";
  });

  saveKeyBtn.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
      setStatus(keyStatus, "Please paste a Gemini API key first.", "err");
      return;
    }

    saveKeyBtn.disabled = true;
    setStatus(keyStatus, "Validating API key with Google Gemini API...", "warn");

    chrome.runtime.sendMessage({ action: "validateApiKey", apiKey: key }, (res) => {
      saveKeyBtn.disabled = false;
      if (chrome.runtime.lastError || !res) {
        setStatus(keyStatus, "Extension background worker did not respond. Try again.", "err");
        return;
      }

      if (res.ok) {
        chrome.storage.local.set({ geminiApiKey: key }, () => {
          setStatus(
            keyStatus,
            res.message || "API key verified and saved.",
            res.quotaExceeded ? "warn" : "ok"
          );
        });
      } else {
        setStatus(keyStatus, res.message || "Invalid API key.", "err");
      }
    });
  });

  removeKeyBtn.addEventListener("click", () => {
    chrome.storage.local.remove("geminiApiKey", () => {
      apiKeyInput.value = "";
      setStatus(keyStatus, "API key removed from local storage.", "warn");
    });
  });

  [languageSelect, defaultModeSelect, displayModeSelect, modelSelect, toneSelect, optTranslatePill, optBoardPill, optComplexity, optHighlight, optBlindMode].forEach((el) => {
    el.addEventListener("change", savePreferences);
  });

  [optBoardTool, optBoardFont, optBoardLaser, optBoardBg, optBoardSmartGuides, optBoardAutoShape].forEach((el) => {
    el.addEventListener("change", saveBoardPreferences);
  });

  addCustomTagBtn.addEventListener("click", () => addCustomTag(customTagInput.value));
  customTagInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); addCustomTag(customTagInput.value); }
  });

  clearCacheBtn.addEventListener("click", () => {
    clearCacheBtn.disabled = true;
    chrome.runtime.sendMessage({ action: "clearCache" }, (res) => {
      clearCacheBtn.disabled = false;
      refreshAllLocalData();
      if (res && res.ok) {
        setStatus(backupStatus, `Cleared ${res.cleared} cached entr${res.cleared === 1 ? "y" : "ies"}.`, "ok");
        setTimeout(() => setStatus(backupStatus, "", ""), 2500);
      }
    });
  });

  clearBoardsBtn.addEventListener("click", () => {
    chrome.storage.local.remove(S.BOARDS_STORAGE_KEY, () => {
      refreshAllLocalData();
      setStatus(backupStatus, "All saved DSA whiteboards cleared.", "warn");
      setTimeout(() => setStatus(backupStatus, "", ""), 2500);
    });
  });

  clearNotesBtn.addEventListener("click", () => {
    chrome.storage.local.remove(S.NOTES_STORAGE_KEY, () => {
      refreshAllLocalData();
      setStatus(backupStatus, "All saved problem notes cleared.", "warn");
      setTimeout(() => setStatus(backupStatus, "", ""), 2500);
    });
  });

  exportWorkspaceBtn.addEventListener("click", () => {
    chrome.storage.local.get(null, (all) => {
      const notes = all[S.NOTES_STORAGE_KEY] || {};
      const boards = all[S.BOARDS_STORAGE_KEY] || {};
      const streak = all[S.STREAK_STORAGE_KEY] || {};
      const customSheets = S.sanitizeCustomSheets(all[S.CUSTOM_SHEETS_STORAGE_KEY]);
      const preferences = {};
      Object.keys(S.DEFAULT_SETTINGS).forEach((k) => {
        if (all[k] !== undefined) preferences[k] = all[k];
      });
      const bundle = {
        app: "LeetHelp",
        kind: "workspace",
        schemaVersion: 3,
        exportedAt: new Date().toISOString(),
        preferences,
        customTags: S.sanitizeCustomTags(all.customTags),
        customSheets,
        streak,
        notes,
        boards
      };
      const dateStamp = new Date().toISOString().slice(0, 10);
      downloadJsonFile(`leethelp-workspace-${dateStamp}.json`, bundle);
      setStatus(
        backupStatus,
        `Exported full workspace (${Object.keys(notes).length} notes, ${Object.keys(boards).length} boards, ${customSheets.length} custom sheets & preferences).`,
        "ok"
      );
    });
  });

  exportNotesBtn.addEventListener("click", () => {
    chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
      const notes = data[S.NOTES_STORAGE_KEY] || {};
      const count = Object.keys(notes).length;
      if (count === 0) {
        setStatus(backupStatus, "No saved notes to export yet.", "warn");
        return;
      }
      const bundle = {
        app: "LeetHelp",
        kind: "notes",
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        notes
      };
      const dateStamp = new Date().toISOString().slice(0, 10);
      downloadJsonFile(`leethelp-notes-${dateStamp}.json`, bundle);
      setStatus(backupStatus, `Exported ${count} note${count === 1 ? "" : "s"} to JSON.`, "ok");
    });
  });

  function compressDataUrlImage(dataUrl, maxSide = 880, quality = 0.72) {
    return new Promise((resolve) => {
      if (typeof dataUrl !== "string" || !dataUrl.startsWith("data:image/")) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        let w = img.naturalWidth || 320, h = img.naturalHeight || 240;
        if (w > maxSide || h > maxSide) {
          const sc = Math.min(maxSide / w, maxSide / h);
          w = Math.round(w * sc); h = Math.round(h * sc);
        }
        const off = document.createElement("canvas");
        off.width = w; off.height = h;
        off.getContext("2d").drawImage(img, 0, 0, w, h);
        let out = "";
        try { out = off.toDataURL("image/webp", quality); } catch (_) {}
        if (!out || !out.startsWith("data:image/webp")) out = off.toDataURL("image/jpeg", quality);
        resolve(out.length < dataUrl.length ? out : dataUrl);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  compressBoardsBtn.addEventListener("click", async () => {
    compressBoardsBtn.disabled = true;
    setStatus(backupStatus, "Scanning whiteboards for large images...", "warn");
    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, async (data) => {
      const boards = data[S.BOARDS_STORAGE_KEY] && typeof data[S.BOARDS_STORAGE_KEY] === "object"
        ? JSON.parse(JSON.stringify(data[S.BOARDS_STORAGE_KEY]))
        : null;
      if (!boards || Object.keys(boards).length === 0) {
        compressBoardsBtn.disabled = false;
        setStatus(backupStatus, "No saved whiteboards to compress.", "warn");
        return;
      }
      const beforeBytes = estimateObjBytes(boards);
      let compressedImgs = 0;
      for (const slug of Object.keys(boards)) {
        const b = boards[slug];
        const frameList = Array.isArray(b.frames) ? b.frames : [];
        for (const f of frameList) {
          if (!Array.isArray(f.items)) continue;
          for (const it of f.items) {
            if (it && it.type === "image" && typeof it.src === "string" && it.src.length > 18000) {
              const nextSrc = await compressDataUrlImage(it.src, 880, 0.72);
              if (nextSrc.length < it.src.length) {
                it.src = nextSrc;
                compressedImgs++;
              }
            }
          }
        }
      }
      const afterBytes = estimateObjBytes(boards);
      const savedBytes = Math.max(0, beforeBytes - afterBytes);
      if (compressedImgs === 0) {
        compressBoardsBtn.disabled = false;
        setStatus(backupStatus, "All saved whiteboards are already compact.", "ok");
        return;
      }
      chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: boards }, () => {
        compressBoardsBtn.disabled = false;
        refreshAllLocalData();
        setStatus(backupStatus, `Compressed ${compressedImgs} board image${compressedImgs === 1 ? "" : "s"} — reclaimed ${formatBytes(savedBytes)}.`, "ok");
      });
    });
  });

  function runDeleteAllBoardImages() {
    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
      const boards = data[S.BOARDS_STORAGE_KEY];
      if (!boards || Object.keys(boards).length === 0) {
        setStatus(backupStatus, "No saved whiteboards found.", "warn");
        return;
      }
      const beforeBytes = estimateObjBytes(boards);
      const res = S.stripImagesFromBoards(boards);
      if (res.removedImages === 0) {
        setStatus(backupStatus, "No embedded images found inside your saved boards.", "ok");
        return;
      }
      const afterBytes = estimateObjBytes(res.boards);
      const freed = Math.max(0, beforeBytes - afterBytes);
      chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: res.boards }, () => {
        refreshAllLocalData();
        setStatus(
          backupStatus,
          `Deleted ${res.removedImages} image${res.removedImages === 1 ? "" : "s"} across ${res.affectedBoards} board${res.affectedBoards === 1 ? "" : "s"} (all drawings & notes kept) — freed ${formatBytes(freed)}.`,
          "ok"
        );
      });
    });
  }

  deleteBoardImagesBtn.addEventListener("click", runDeleteAllBoardImages);
  warnDeleteImagesBtn.addEventListener("click", runDeleteAllBoardImages);
  warnScrollBoardsBtn.addEventListener("click", () => {
    switchDmTab("boards");
    const dmCard = document.getElementById("dataManagerCard");
    if (dmCard && dmCard.scrollIntoView) dmCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  importNotesBtn.addEventListener("click", () => {
    importFileInput.value = "";
    importFileInput.click();
  });

  importFileInput.addEventListener("change", async () => {
    const file = importFileInput.files && importFileInput.files[0];
    if (!file) return;
    if (file.size > 9 * 1024 * 1024) {
      setStatus(backupStatus, "Backup file is too large (max 9 MB).", "err");
      return;
    }

    const mode = importModeSelect.value === "replace" ? "replace" : "merge";

    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const isWorkspace = parsed && (parsed.kind === "workspace" || Number(parsed.schemaVersion) >= 2 || parsed.boards || parsed.preferences);

      chrome.storage.local.get(null, (existingAll) => {
        const updates = {};
        const summaryParts = [];

        // 1. Custom Tags
        const incomingTags = S.sanitizeCustomTags(parsed.customTags || (parsed.preferences && parsed.preferences.customTags));
        if (incomingTags.length > 0 || (isWorkspace && mode === "replace")) {
          const baseTags = mode === "replace" ? [] : S.sanitizeCustomTags(existingAll.customTags);
          const mergedTags = S.sanitizeCustomTags([...baseTags, ...incomingTags]);
          updates.customTags = mergedTags;
          customTags = mergedTags;
        }

        // 2. Notes
        const incomingNotesRaw = parsed && parsed.notes ? parsed.notes : (!isWorkspace ? parsed : null);
        if (incomingNotesRaw && typeof incomingNotesRaw === "object") {
          const sanitizedNotes = S.sanitizeNotesBundle(incomingNotesRaw, customTags);
          const inCount = Object.keys(sanitizedNotes).length;
          if (inCount > 0 || (isWorkspace && mode === "replace")) {
            const existingNotes = mode === "replace" ? Object.create(null) : (existingAll[S.NOTES_STORAGE_KEY] || {});
            const mergedNotes = { ...existingNotes, ...sanitizedNotes };
            const nKeys = Object.keys(mergedNotes);
            if (nKeys.length > S.MAX_NOTES_SIZE) {
              nKeys.sort((a, b) => (mergedNotes[a]?.updatedAt || 0) - (mergedNotes[b]?.updatedAt || 0));
              nKeys.slice(0, nKeys.length - S.MAX_NOTES_SIZE).forEach((k) => delete mergedNotes[k]);
            }
            updates[S.NOTES_STORAGE_KEY] = mergedNotes;
            summaryParts.push(`${inCount} note${inCount === 1 ? "" : "s"}`);
          }
        }

        // 3. Whiteboards (Full Workspace backup)
        if (parsed && parsed.boards && typeof parsed.boards === "object" && !Array.isArray(parsed.boards)) {
          const cleanBoards = Object.create(null);
          for (const [rawSlug, b] of Object.entries(parsed.boards).slice(0, S.MAX_BOARDS_SIZE)) {
            if (!b || typeof b !== "object") continue;
            const slug = String(b.slug || rawSlug || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 120);
            if (!slug || !Array.isArray(b.frames)) continue;
            const framesSlice = b.frames.slice(0, 12);
            const rawIdx = Math.trunc(Number(b.activeFrameIndex) || 0);
            cleanBoards[slug] = {
              slug,
              title: String(b.title || slug).slice(0, 160),
              bgStyle: ["dots", "grid", "iso", "blank"].includes(b.bgStyle) ? b.bgStyle : "dots",
              cameraLocked: Boolean(b.cameraLocked),
              frames: framesSlice,
              activeFrameIndex: Math.max(0, Math.min(Math.max(0, framesSlice.length - 1), rawIdx)),
              updatedAt: Number(b.updatedAt) || Date.now()
            };
          }
          const bCount = Object.keys(cleanBoards).length;
          if (bCount > 0 || mode === "replace") {
            const existingBoards = mode === "replace" ? Object.create(null) : (existingAll[S.BOARDS_STORAGE_KEY] || {});
            const mergedBoards = { ...existingBoards, ...cleanBoards };
            const bKeys = Object.keys(mergedBoards);
            if (bKeys.length > S.MAX_BOARDS_SIZE) {
              bKeys.sort((a, b) => (mergedBoards[a]?.updatedAt || 0) - (mergedBoards[b]?.updatedAt || 0));
              bKeys.slice(0, bKeys.length - S.MAX_BOARDS_SIZE).forEach((k) => delete mergedBoards[k]);
            }
            updates[S.BOARDS_STORAGE_KEY] = mergedBoards;
            summaryParts.push(`${bCount} board${bCount === 1 ? "" : "s"}`);
          }
        }

        // 3b. Custom User Cheat-Sheets
        if (Array.isArray(parsed.customSheets)) {
          const incomingSheets = S.sanitizeCustomSheets(parsed.customSheets);
          const existingSheets = mode === "replace" ? [] : S.sanitizeCustomSheets(existingAll[S.CUSTOM_SHEETS_STORAGE_KEY]);
          const seenIds = new Set(existingSheets.map((s) => s.id));
          const mergedSheets = [...existingSheets];
          for (const shItem of incomingSheets) {
            if (!seenIds.has(shItem.id)) { mergedSheets.push(shItem); seenIds.add(shItem.id); }
          }
          updates[S.CUSTOM_SHEETS_STORAGE_KEY] = mergedSheets.slice(0, S.MAX_CUSTOM_SHEETS);
          if (incomingSheets.length > 0) summaryParts.push(`${incomingSheets.length} custom sheet${incomingSheets.length === 1 ? "" : "s"}`);
        }

        // 4. Streak History
        if (parsed && parsed.streak && typeof parsed.streak === "object" && !Array.isArray(parsed.streak)) {
          const baseStreak = mode === "replace" ? Object.create(null) : { ...(existingAll[S.STREAK_STORAGE_KEY] || {}) };
          for (const [dk, cnt] of Object.entries(parsed.streak)) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(dk) && Number.isFinite(Number(cnt))) {
              baseStreak[dk] = mode === "replace" ? Number(cnt) : Math.max(Number(baseStreak[dk]) || 0, Number(cnt));
            }
          }
          updates[S.STREAK_STORAGE_KEY] = baseStreak;
        }

        // 5. Preferences (strictly allowlisted keys, never overwrites API key!)
        if (parsed && parsed.preferences && typeof parsed.preferences === "object") {
          const allowedPrefs = Object.keys(S.DEFAULT_SETTINGS);
          allowedPrefs.forEach((k) => {
            if (k !== "customTags" && parsed.preferences[k] !== undefined) {
              updates[k] = parsed.preferences[k];
            }
          });
          summaryParts.push("preferences");
        }

        if (Object.keys(updates).length === 0) {
          setStatus(backupStatus, "No valid LeetHelp backup data found in that JSON file.", "err");
          return;
        }

        chrome.storage.local.set(updates, () => {
          if (chrome.runtime.lastError) {
            setStatus(
              backupStatus,
              `Import failed (storage quota exceeded): ${chrome.runtime.lastError.message}. Delete old boards or board images first.`,
              "err"
            );
            return;
          }
          loadInitialSettings();
          refreshAllLocalData();
          setStatus(
            backupStatus,
            `Restored (${mode}): ${summaryParts.join(", ") || "workspace settings"}.`,
            "ok"
          );
        });
      });
    } catch (_) {
      setStatus(backupStatus, "Could not parse JSON file. Select a valid LeetHelp backup.", "err");
    }
  });

  const PREF_SYNC_KEYS = new Set(Object.keys(S.DEFAULT_SETTINGS));
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    const keys = Object.keys(changes);
    if (changes.lastKnownTheme) applyTheme(changes.lastKnownTheme.newValue);
    const hasPrefChange = keys.some((k) => k !== "lastKnownTheme" && PREF_SYNC_KEYS.has(k));
    if (hasPrefChange) {
      if (!isWritingPrefSelf) loadInitialSettings(true);
      return;
    }
    if (!dmEditingKey && dmNewNoteWrap.hidden && keys.some((k) => k !== "lastKnownTheme")) {
      scheduleRefreshAllLocalData();
    }
  });

  populateSelects();
  dmClearTabBtn.textContent = "Clear Shown Boards";

  function loadInitialSettings(fromSync = false) {
    chrome.storage.local.get(
      [
        "geminiApiKey",
        "selectedLanguage",
        "defaultMode",
        "displayMode",
        "selectedModel",
        "tonePreset",
        "showTranslatePill",
        "showBoardPill",
        "showComplexityDecoder",
        "enableHighlightExplain",
        "blindMode",
        "boardDefaultTool",
        "boardDefaultFont",
        "boardDefaultLaser",
        "boardDefaultBg",
        "boardSmartGuides",
        "boardDefaultAutoShape",
        "customTags",
        "lastKnownTheme"
      ],
      (data) => {
        if (data.lastKnownTheme) applyTheme(data.lastKnownTheme);
        if (data.geminiApiKey && document.activeElement !== apiKeyInput) {
          apiKeyInput.value = data.geminiApiKey;
          if (!fromSync) setStatus(keyStatus, "Saved API key loaded from local storage.", "ok");
        }
        languageSelect.value = S.resolveLanguage(data.selectedLanguage);
        defaultModeSelect.value = data.defaultMode || S.DEFAULT_SETTINGS.defaultMode;
        displayModeSelect.value = data.displayMode || S.DEFAULT_SETTINGS.displayMode;
        modelSelect.value = S.resolveModelId(data.selectedModel);
        toneSelect.value = data.tonePreset || S.DEFAULT_SETTINGS.tonePreset;
        optTranslatePill.checked = data.showTranslatePill !== undefined ? Boolean(data.showTranslatePill) : S.DEFAULT_SETTINGS.showTranslatePill;
        optBoardPill.checked = data.showBoardPill !== undefined ? Boolean(data.showBoardPill) : S.DEFAULT_SETTINGS.showBoardPill;
        optComplexity.checked = data.showComplexityDecoder !== undefined ? Boolean(data.showComplexityDecoder) : S.DEFAULT_SETTINGS.showComplexityDecoder;
        optHighlight.checked = data.enableHighlightExplain !== undefined ? Boolean(data.enableHighlightExplain) : S.DEFAULT_SETTINGS.enableHighlightExplain;
        optBlindMode.checked = data.blindMode !== undefined ? Boolean(data.blindMode) : S.DEFAULT_SETTINGS.blindMode;

        optBoardTool.value = data.boardDefaultTool || S.DEFAULT_SETTINGS.boardDefaultTool;
        optBoardFont.value = data.boardDefaultFont || S.DEFAULT_SETTINGS.boardDefaultFont;
        optBoardLaser.value = data.boardDefaultLaser || S.DEFAULT_SETTINGS.boardDefaultLaser;
        optBoardBg.value = data.boardDefaultBg || S.DEFAULT_SETTINGS.boardDefaultBg;
        optBoardSmartGuides.checked = data.boardSmartGuides !== undefined ? Boolean(data.boardSmartGuides) : S.DEFAULT_SETTINGS.boardSmartGuides;
        optBoardAutoShape.checked = data.boardDefaultAutoShape !== undefined ? Boolean(data.boardDefaultAutoShape) : S.DEFAULT_SETTINGS.boardDefaultAutoShape;

        customTags = S.sanitizeCustomTags(data.customTags);
        renderCustomTagsManager();
        renderManualAddTagButtons();
        updateModelDesc();
        updateToneDesc();
        if (!fromSync || (!dmEditingKey && dmNewNoteWrap.hidden)) {
          refreshAllLocalData();
        }
      }
    );
  }

  loadInitialSettings();
})();
