(function (root) {
  "use strict";

  const S = root.LEETHELP_SHARED;

  const COLOR_MAP = {
    dark: {
      ink: "#eff1f6",
      green: "#2cbb5d",
      amber: "#ffc01e",
      blue: "#3b82f6",
      red: "#ef4743",
      purple: "#a855f7",
      bg: "#1e1e1e",
      dot: "rgba(255, 255, 255, 0.11)",
      nodeFill: "#262626",
      cellFill: "rgba(255, 255, 255, 0.035)",
      headFill: "rgba(255, 255, 255, 0.07)",
      muted: "rgba(239, 241, 246, 0.56)",
      selStroke: "#3b82f6",
      selFill: "rgba(59, 130, 246, 0.12)",
      selHandleFill: "#1e1e1e",
      snapStroke: "#2cbb5d"
    },
    light: {
      ink: "#262626",
      green: "#2cbb5d",
      amber: "#d97706",
      blue: "#2563eb",
      red: "#dc2626",
      purple: "#9333ea",
      bg: "#ffffff",
      dot: "rgba(0, 10, 32, 0.11)",
      nodeFill: "#f7f8fa",
      cellFill: "rgba(0, 10, 32, 0.025)",
      headFill: "rgba(0, 10, 32, 0.06)",
      muted: "rgba(38, 38, 38, 0.56)",
      selStroke: "#2563eb",
      selFill: "rgba(37, 99, 235, 0.10)",
      selHandleFill: "#ffffff",
      snapStroke: "#2cbb5d"
    }
  };

  const COLOR_KEYS = [
    { id: "ink", label: "Ink (Auto)" },
    { id: "green", label: "Green" },
    { id: "amber", label: "Amber" },
    { id: "blue", label: "Blue" },
    { id: "red", label: "Red" },
    { id: "purple", label: "Purple" }
  ];

  const WIDTHS = [
    { val: 2, label: "Thin" },
    { val: 3.5, label: "Medium" },
    { val: 5.5, label: "Bold" }
  ];

  const POINTER_PRESETS = [
    { label: "i", color: "green" },
    { label: "j", color: "amber" },
    { label: "L", color: "blue" },
    { label: "R", color: "red" },
    { label: "mid", color: "purple" }
  ];

  const CONNECTABLE_TYPES = new Set([
    "node", "rect", "circle", "array", "stack", "queue", "hashmap", "linkedlist",
    "heap", "adjlist", "note", "window", "image", "bitmask", "codeblock", "intervals"
  ]);

  const GRID_STEP = 22;
  const MIN_ZOOM = 0.25;
  const MAX_ZOOM = 3.0;
  const MAX_HISTORY = 80;
  const MAX_FRAMES = 12;
  const MIN_WIN_W = 480;
  const MIN_WIN_H = 380;

  let idSeq = 1;
  function genId(prefix = "it") {
    return `${prefix}_${Date.now().toString(36)}_${(idSeq++).toString(36)}`;
  }

  // Crisp inline SVG window-control icons (zero innerHTML)
  function createWindowSvg(kind) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "13");
    svg.setAttribute("height", "13");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    if (kind === "minimize") {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", "M3.2 11.2 H12.8");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.7");
      p.setAttribute("stroke-linecap", "round");
      svg.appendChild(p);
    } else if (kind === "maximize") {
      const r = document.createElementNS(ns, "rect");
      r.setAttribute("x", "3");
      r.setAttribute("y", "3");
      r.setAttribute("width", "10");
      r.setAttribute("height", "10");
      r.setAttribute("rx", "2");
      r.setAttribute("stroke", "currentColor");
      r.setAttribute("stroke-width", "1.6");
      svg.appendChild(r);
    } else if (kind === "restore") {
      const back = document.createElementNS(ns, "path");
      back.setAttribute("d", "M5.5 5 V3.6 C5.5 2.9 6 2.5 6.7 2.5 H12.3 C13 2.5 13.5 3 13.5 3.7 V9.3 C13.5 10 13 10.5 12.3 10.5 H11");
      back.setAttribute("stroke", "currentColor");
      back.setAttribute("stroke-width", "1.45");
      back.setAttribute("stroke-linecap", "round");
      const front = document.createElementNS(ns, "rect");
      front.setAttribute("x", "2.5");
      front.setAttribute("y", "5.5");
      front.setAttribute("width", "8");
      front.setAttribute("height", "8");
      front.setAttribute("rx", "1.6");
      front.setAttribute("stroke", "currentColor");
      front.setAttribute("stroke-width", "1.55");
      svg.appendChild(back);
      svg.appendChild(front);
    } else if (kind === "close") {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", "M4 4 L12 12 M12 4 L4 12");
      p.setAttribute("stroke", "currentColor");
      p.setAttribute("stroke-width", "1.7");
      p.setAttribute("stroke-linecap", "round");
      svg.appendChild(p);
    }
    return svg;
  }

  function setButtonSvg(btn, kind) {
    if (!btn) return;
    btn.textContent = "";
    btn.appendChild(createWindowSvg(kind));
  }

  function createLockSvg(locked = true) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("width", "13");
    svg.setAttribute("height", "13");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const body = document.createElementNS(ns, "rect");
    body.setAttribute("x", "3.2");
    body.setAttribute("y", "7.2");
    body.setAttribute("width", "9.6");
    body.setAttribute("height", "6.8");
    body.setAttribute("rx", "1.6");
    body.setAttribute("stroke", "currentColor");
    body.setAttribute("stroke-width", "1.5");

    const shackle = document.createElementNS(ns, "path");
    shackle.setAttribute("d", locked ? "M5.3 7.2 V5.1 a2.7 2.7 0 0 1 5.4 0 V7.2" : "M5.3 7.2 V5.1 a2.7 2.7 0 0 1 5.2 -0.9");
    shackle.setAttribute("stroke", "currentColor");
    shackle.setAttribute("stroke-width", "1.5");
    shackle.setAttribute("stroke-linecap", "round");

    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", "8");
    dot.setAttribute("cy", "10.6");
    dot.setAttribute("r", "1");
    dot.setAttribute("fill", "currentColor");

    svg.appendChild(shackle);
    svg.appendChild(body);
    svg.appendChild(dot);
    return svg;
  }

  // DOM References
  let rootEl = null;
  let minBarEl = null;
  let minTitleEl = null;
  let minCountEl = null;
  let canvas = null;
  let ctx = null;
  let canvasWrap = null;
  let propsBar = null;
  let templateMenu = null;
  let contextMenuEl = null;
  let shortcutsEl = null;
  let mermaidModalEl = null;
  let mermaidCodeEl = null;
  let mermaidPresetsWrap = null;
  let mmTabMermaidBtn = null;
  let mmTabTraceBtn = null;
  let mmTabRecBtn = null;
  let mmTraceWrap = null;
  let mmRecWrap = null;
  let mmRecExprInput = null;
  let mmRecDepthSelect = null;
  let mmRecSummaryEl = null;
  let mmUserCodeEl = null;
  let mmSampleInputEl = null;
  let mmGrabCodeBtn = null;
  let mmLocalFlowBtn = null;
  let mmAiTraceBtn = null;
  let mmTipBox = null;
  let mmInsertBtn = null;
  let mmActiveTab = "mermaid"; // "mermaid" | "trace" | "rec"
  let pendingVisualTrace = null;
  let pendingRecTree = null;
  let frameWebmBtn = null;
  let isRecordingWebm = false;
  let minimapBtn = null;
  let minimapWrap = null;
  let minimapCanvas = null;
  let minimapMetaEl = null;
  let minimapOpen = false;
  let isDraggingMinimap = false;
  let minimapState = null;
  let minimapDragState = null;
  let camLockBtn = null;
  let cameraLocked = false;
  let lastKnownBoardUpdatedAt = 0;
  let pendingDivergenceDiff = null;
  let copyMdBtn = null;
  let mermaidPreviewCanvas = null;
  let mermaidMetaEl = null;
  let quotaWarnBar = null;
  let quotaWarnMsg = null;
  let quotaDismissed = false;
  let imageFileInput = null;
  let copy2kBtn = null;
  let frameBar = null;
  let framePillsWrap = null;
  let framePlayBtn = null;
  let frameSpeedBtn = null;
  let frameCaptionInput = null;
  let bgStyleBtn = null;
  let sendNoteBtn = null;
  let frameDelBtn = null;
  let zoomPctBtn = null;
  let snapBtn = null;
  let autoShapeBtn = null;
  let smartAutoBtn = null;
  let coachDrawer = null;
  let coachBody = null;
  let coachMeta = null;
  let saveLabelEl = null;
  let titleEl = null;
  let minBtn = null;
  let maxBtn = null;
  let coachBtn = null;
  let undoBtn = null;
  let redoBtn = null;
  let arrayBtn = null;
  let activeColorLabel = null;
  let inlineEditor = null;
  let resizeObserver = null;

  // Window & Context State
  let isOpenState = false;
  let isMinimized = false;
  let isMaximized = false;
  let savedFloatRect = null;
  let currentTheme = "dark";
  let currentSlug = null;
  let loadedSlug = null;
  let currentTitle = "";
  let currentPlainText = "";
  let onStateChangeCb = null;

  // Multi-Frame & Background State
  let frames = [{ id: "f_1", items: [], panX: 0, panY: 0, zoom: 1, caption: "" }];
  let activeFrameIndex = 0;
  let boardBgStyle = "dots"; // "dots" | "grid" | "iso" | "blank"
  let defaultBoardBg = "dots";
  let smartGuidesEnabled = true;
  let activeAlignGuides = []; // [{ axis: "x"|"y", pos, from, to }]
  let playSpeed = 1; // 0.5 | 1 | 2

  // Live Active Frame State
  let items = [];
  let undoStack = [];
  let redoStack = [];
  let selectedIds = new Set();
  let clipboardItems = null;
  let editingItemId = null; // hides canvas text while editing inline!

  // Tool & Style State
  let activeTool = "pen";
  let activeColor = "ink";
  let activeWidth = 2;
  let activeTextSize = 16;
  let activeTextBold = false;
  let activeTextItalic = false;
  let activeTextUnderline = false;
  let activeTextAlign = "left";
  let activeTextFont = "mono"; // "mono" | "sans" | "hand"
  let activeTextBg = false;
  let activeShapeFill = false;
  let autoShapeMode = false;
  let eraserMode = "object"; // "object" | "spot"
  let eraserSize = 18;
  let eraserCursorWorld = null;
  let lastEraserWorld = null;
  let isLasering = false;
  let laserMode = "trail"; // "trail" | "hold" | "dot"
  let laserFadeMs = 1500;
  let laserRainbow = false;
  let laserDotWorld = null;
  let laserStrokes = []; // array of { pts: [{x,y,t}], color, rainbow, mode, fadeMs, finishedAt }
  let activeLaserStroke = null;
  let laserRafId = null;
  let renderRafId = null;
  let playTimer = null;
  let snapToGrid = false;
  const imageCache = new Map();
  let nextNodeNum = 1;
  let pointerIdx = 0;
  let stampCascade = 0;

  // Viewport & Pointer Interaction State
  let panX = 0;
  let panY = 0;
  let zoom = 1;
  let spaceHeld = false;
  let isDrawing = false;
  let isPanning = false;
  let isErasing = false;
  let isMovingSelection = false;
  let isResizingSelection = false;
  let isMarqueeSelecting = false;
  let marqueeStart = null;
  let marqueeEnd = null;
  let marqueeBaseSelection = null;
  let activeHandle = null;
  let dragStartWorld = null;
  let dragOrigItemsMap = null;
  let dragOrigGroupBounds = null;
  let movedAnyThisDrag = false;
  let erasedAnyThisDrag = false;
  let panStartScreen = null;
  let panStartOffset = null;
  let draftItem = null;
  let snapPreview = null;
  let saveTimer = null;

  // Floating Window Drag & 8-Edge Resize State
  let isDraggingWin = false;
  let winDragOffset = null;
  let isResizingWin = false;
  let resizeDir = null;
  let resizeStart = null;

  // Storage Write Queue & AI Request Guards
  let writeChain = Promise.resolve();
  let isWritingSelf = false;
  let sketchCoachReqSeq = 0;
  let aiTraceReqSeq = 0;

  function abortBoardAiAction(targetAction) {
    try {
      chrome.runtime.sendMessage({ action: "abortAction", targetAction }, () => {
        void chrome.runtime.lastError;
      });
    } catch (_) {}
  }

  function palette() {
    return COLOR_MAP[currentTheme === "light" ? "light" : "dark"];
  }

  function resolveStrokeColor(colorKey) {
    const pal = palette();
    return pal[colorKey] || pal.ink;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function ensureItemIds(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map((it) => {
      if (!it.id) it.id = genId();
      return it;
    });
  }

  function getItemById(id, arr = items) {
    return arr.find((it) => it.id === id) || null;
  }

  function getSelectedItems() {
    return items.filter((it) => selectedIds.has(it.id));
  }

  function snapVal(v) {
    return snapToGrid ? Math.round(v / GRID_STEP) * GRID_STEP : v;
  }

  function computeNextNodeNum() {
    let maxNum = 0;
    for (const it of items) {
      if (it.type === "node") {
        const n = Number(it.label);
        if (Number.isInteger(n) && n > maxNum) maxNum = n;
      }
    }
    nextNodeNum = maxNum + 1;
  }

  function syncActiveFrameToStoreArray() {
    if (!frames[activeFrameIndex]) {
      frames[activeFrameIndex] = { id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1, caption: "" };
    }
    frames[activeFrameIndex].items = items;
    const rx = Math.round(panX), ry = Math.round(panY), rz = Number(zoom.toFixed(3));
    if (cameraLocked) {
      for (const fr of frames) { fr.panX = rx; fr.panY = ry; fr.zoom = rz; }
    } else {
      frames[activeFrameIndex].panX = rx;
      frames[activeFrameIndex].panY = ry;
      frames[activeFrameIndex].zoom = rz;
    }
    if (frameCaptionInput && document.activeElement === frameCaptionInput) {
      frames[activeFrameIndex].caption = frameCaptionInput.value.slice(0, 80);
    }
    if (minCountEl) {
      const total = frames.reduce((acc, f) => acc + ((f.items && f.items.length) || 0), 0);
      minCountEl.textContent = total > 0 ? `${total}` : "";
      minCountEl.hidden = total === 0;
    }
  }

  function hasAnyBoardContent(frameList = frames) {
    return frameList.some((f) => Array.isArray(f.items) && f.items.length > 0);
  }

  function pushUndoSnapshot() {
    undoStack.push(cloneData(items));
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack = [];
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    if (undoBtn) undoBtn.disabled = undoStack.length === 0;
    if (redoBtn) redoBtn.disabled = redoStack.length === 0;
  }

  function pruneSelectedIds() {
    const valid = new Set(items.map((it) => it.id));
    for (const id of Array.from(selectedIds)) {
      if (!valid.has(id)) selectedIds.delete(id);
    }
  }

  function performUndo() {
    if (undoStack.length === 0) return;
    closeInlineEditor(false);
    redoStack.push(cloneData(items));
    items = ensureItemIds(undoStack.pop());
    syncActiveFrameToStoreArray();
    pruneSelectedIds();
    computeNextNodeNum();
    updateHistoryButtons();
    renderPropsBar();
    renderFrameBar();
    render();
    scheduleSave();
  }

  function performRedo() {
    if (redoStack.length === 0) return;
    closeInlineEditor(false);
    undoStack.push(cloneData(items));
    items = ensureItemIds(redoStack.pop());
    syncActiveFrameToStoreArray();
    pruneSelectedIds();
    computeNextNodeNum();
    updateHistoryButtons();
    renderPropsBar();
    renderFrameBar();
    render();
    scheduleSave();
  }

  function setSaveStatus(txt) {
    if (saveLabelEl) saveLabelEl.textContent = txt;
  }

  function buildBoardSnapshot() {
    syncActiveFrameToStoreArray();
    return {
      slug: currentSlug,
      title: currentTitle || currentSlug,
      bgStyle: boardBgStyle,
      cameraLocked: Boolean(cameraLocked),
      frames: cloneData(frames),
      activeFrameIndex
    };
  }

  function scheduleSave() {
    if (!currentSlug) return;
    syncActiveFrameToStoreArray();
    setSaveStatus("Saving...");
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveTimer = null;
      persistBoardNow();
    }, 450);
  }

  function persistBoardNow(overrideSnapshot = null) {
    const snap = overrideSnapshot || buildBoardSnapshot();
    if (!snap.slug) return;

    writeChain = writeChain.then(() => new Promise((resolve) => {
      chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
        const boards = data[S.BOARDS_STORAGE_KEY] && typeof data[S.BOARDS_STORAGE_KEY] === "object"
          ? { ...data[S.BOARDS_STORAGE_KEY] }
          : Object.create(null);

        const nonEmpty = hasAnyBoardContent(snap.frames);
        const nowTs = Date.now();
        if (!nonEmpty && snap.frames.length <= 1) {
          delete boards[snap.slug];
          if (snap.slug === currentSlug) lastKnownBoardUpdatedAt = 0;
        } else {
          boards[snap.slug] = {
            slug: snap.slug,
            title: snap.title || snap.slug,
            bgStyle: snap.bgStyle || defaultBoardBg || "dots",
            cameraLocked: Boolean(snap.cameraLocked),
            frames: snap.frames,
            activeFrameIndex: Math.max(0, Math.min(snap.activeFrameIndex || 0, snap.frames.length - 1)),
            updatedAt: nowTs
          };
          if (snap.slug === currentSlug) lastKnownBoardUpdatedAt = nowTs;

          const keys = Object.keys(boards);
          if (keys.length > S.MAX_BOARDS_SIZE) {
            keys.sort((a, b) => (boards[a]?.updatedAt || 0) - (boards[b]?.updatedAt || 0));
            keys.slice(0, keys.length - S.MAX_BOARDS_SIZE).forEach((k) => delete boards[k]);
          }
        }

        isWritingSelf = true;
        chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: boards }, () => {
          const saveErr = chrome.runtime.lastError;
          isWritingSelf = false;
          if (saveErr) {
            if (snap.slug === currentSlug) {
              setSaveStatus("Save failed (storage full)");
              quotaDismissed = false;
              if (quotaWarnBar && quotaWarnMsg) {
                quotaWarnMsg.textContent = "⚠ Storage full — board changes could not be saved. Delete board images or old boards now.";
                quotaWarnBar.classList.add("is-critical");
                quotaWarnBar.hidden = false;
              }
            }
          } else {
            if (snap.slug === currentSlug) {
              setSaveStatus(nonEmpty ? "Saved" : "Empty");
            }
            checkBoardStorageQuota();
          }
          if (onStateChangeCb) onStateChangeCb();
          resolve();
        });
      });
    }));
  }

  function updateCamLockButton() {
    if (!camLockBtn) return;
    camLockBtn.textContent = cameraLocked ? "🔒 Cam" : "🔓 Cam";
    camLockBtn.classList.toggle("active", cameraLocked);
    camLockBtn.title = cameraLocked
      ? "Camera Locked across ALL frames (pan/zoom stays synced on every frame)"
      : "Lock Camera across ALL frames so panning/zooming mirrors across steps";
  }

  function toggleCameraLock() {
    cameraLocked = !cameraLocked;
    if (cameraLocked) {
      syncActiveFrameToStoreArray();
      setSaveStatus("Camera locked across frames 🔒");
      setTimeout(() => setSaveStatus("Saved"), 1500);
    } else {
      setSaveStatus("Per-frame camera unlocked");
      setTimeout(() => setSaveStatus("Saved"), 1500);
    }
    updateCamLockButton();
    scheduleSave();
  }

  function loadFrameAt(index, forceFrameCamera = false) {
    const idx = Math.max(0, Math.min(index, frames.length - 1));
    activeFrameIndex = idx;
    const f = frames[idx];
    items = ensureItemIds(f.items || []);
    f.items = items;
    if (!cameraLocked || forceFrameCamera) {
      panX = Number(f.panX) || 0;
      panY = Number(f.panY) || 0;
      zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(f.zoom) || 1));
    }
    if (frameCaptionInput) frameCaptionInput.value = f.caption || "";
    undoStack = [];
    redoStack = [];
    selectedIds.clear();
    snapPreview = null;
    computeNextNodeNum();
    syncBoundConnectors();
    syncActiveFrameToStoreArray();
    updateHistoryButtons();
    updateZoomReadout();
    renderFrameBar();
    renderPropsBar();
    render();
  }

  function checkBoardStorageQuota() {
    if (!quotaWarnBar || !quotaWarnMsg || quotaDismissed) return;
    const warnLimit = S.STORAGE_WARN_BYTES || 5 * 1024 * 1024;
    const maxLimit = S.STORAGE_QUOTA_BYTES || 10 * 1024 * 1024;
    const updateBar = (usedBytes) => {
      if (!quotaWarnBar || !quotaWarnMsg || quotaDismissed) return;
      if (usedBytes >= warnLimit) {
        const mb = (usedBytes / (1024 * 1024)).toFixed(2);
        quotaWarnMsg.textContent = `⚠ Local storage is ${mb} MB / 10 MB. Clear old boards or delete board images to avoid losing saves.`;
        quotaWarnBar.classList.toggle("is-critical", usedBytes >= maxLimit * 0.8);
        quotaWarnBar.hidden = false;
      } else {
        quotaWarnBar.hidden = true;
      }
    };
    if (chrome.storage.local.getBytesInUse) {
      chrome.storage.local.getBytesInUse(null, (bytes) => updateBar(Number(bytes) || 0));
    } else {
      chrome.storage.local.get(null, (all) => {
        let approx = 0;
        try { approx = new Blob([JSON.stringify(all)]).size; } catch (_) {}
        updateBar(approx);
      });
    }
  }

  function deleteImagesFromAllBoards() {
    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
      const boards = data[S.BOARDS_STORAGE_KEY];
      const res = S.stripImagesFromBoards(boards);
      if (res.removedImages === 0) {
        setSaveStatus("No board images found");
        setTimeout(() => setSaveStatus("Saved"), 1800);
        return;
      }
      isWritingSelf = true;
      chrome.storage.local.set({ [S.BOARDS_STORAGE_KEY]: res.boards }, () => {
        isWritingSelf = false;
        // Also purge images from current in-memory frames cleanly
        frames.forEach((f) => {
          if (Array.isArray(f.items)) f.items = f.items.filter((it) => !it || it.type !== "image");
        });
        items = frames[activeFrameIndex]?.items || [];
        selectedIds.clear();
        renderPropsBar(); renderFrameBar(); render();
        checkBoardStorageQuota();
        setSaveStatus(`Removed ${res.removedImages} image${res.removedImages === 1 ? "" : "s"}`);
        setTimeout(() => setSaveStatus("Saved"), 2200);
      });
    });
  }

  function updateBgStyleButton() {
    if (!bgStyleBtn) return;
    const labels = { dots: "Bg: Dots", grid: "Bg: Grid", iso: "Bg: Iso", blank: "Bg: Blank" };
    bgStyleBtn.textContent = labels[boardBgStyle] || "Bg: Dots";
  }

  function loadBoardForSlug(slug) {
    if (!slug) return;
    loadedSlug = slug;
    boardBgStyle = defaultBoardBg || "dots";
    cameraLocked = false;
    lastKnownBoardUpdatedAt = 0;
    updateBgStyleButton();
    updateCamLockButton();
    frames = [{ id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1, caption: "" }];
    activeFrameIndex = 0;
    loadFrameAt(0, true);
    setSaveStatus("Loading...");

    chrome.storage.local.get(S.BOARDS_STORAGE_KEY, (data) => {
      if (slug !== currentSlug) return;
      const boards = data[S.BOARDS_STORAGE_KEY];
      const saved = boards && boards[slug];
      lastKnownBoardUpdatedAt = Number(saved?.updatedAt) || 0;
      cameraLocked = Boolean(saved && saved.cameraLocked);
      updateCamLockButton();
      if (saved && saved.bgStyle && ["dots", "grid", "iso", "blank"].includes(saved.bgStyle)) {
        boardBgStyle = saved.bgStyle;
        updateBgStyleButton();
      }
      if (saved && Array.isArray(saved.frames) && saved.frames.length > 0) {
        frames = cloneData(saved.frames).slice(0, MAX_FRAMES).map((f) => ({
          id: f.id || genId("f"),
          items: ensureItemIds(f.items || []),
          panX: Number(f.panX) || 0,
          panY: Number(f.panY) || 0,
          zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(f.zoom) || 1)),
          caption: String(f.caption || "").slice(0, 80)
        }));
        const startIdx = Math.max(0, Math.min(Number(saved.activeFrameIndex) || 0, frames.length - 1));
        loadFrameAt(startIdx, true);
        setSaveStatus(hasAnyBoardContent() ? "Saved" : "Ready");
      } else if (saved && Array.isArray(saved.items)) {
        frames = [{
          id: genId("f"),
          items: ensureItemIds(cloneData(saved.items)),
          panX: Number(saved.panX) || 0,
          panY: Number(saved.panY) || 0,
          zoom: 1,
          caption: ""
        }];
        loadFrameAt(0, true);
        setSaveStatus(items.length > 0 ? "Saved" : "Ready");
      } else {
        setSaveStatus("Ready");
      }

      if (pendingDivergenceDiff && pendingDivergenceDiff.slug === slug) {
        const diffToApply = pendingDivergenceDiff.diff;
        pendingDivergenceDiff = null;
        insertDivergenceFrame(diffToApply);
      }
    });
  }

  // =========================================================================
  // Multi-Page / Step Frames Operations
  // =========================================================================
  function switchToFrame(idx) {
    if (idx < 0 || idx >= frames.length || idx === activeFrameIndex) return;
    stopFramePlayback();
    closeInlineEditor(true);
    syncActiveFrameToStoreArray();
    loadFrameAt(idx);
    scheduleSave();
  }

  function duplicateCurrentFrame() {
    stopFramePlayback();
    if (frames.length >= MAX_FRAMES) {
      setSaveStatus(`Max ${MAX_FRAMES} frames`);
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }
    closeInlineEditor(true);
    syncActiveFrameToStoreArray();
    const cur = frames[activeFrameIndex];
    const copy = {
      id: genId("f"),
      items: ensureItemIds(cloneData(cur.items)),
      panX: cur.panX,
      panY: cur.panY,
      zoom: cur.zoom,
      caption: cur.caption ? `${cur.caption}` : ""
    };
    frames.splice(activeFrameIndex + 1, 0, copy);
    loadFrameAt(activeFrameIndex + 1);
    scheduleSave();
  }

  function addBlankFrame() {
    stopFramePlayback();
    if (frames.length >= MAX_FRAMES) {
      setSaveStatus(`Max ${MAX_FRAMES} frames`);
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }
    closeInlineEditor(true);
    syncActiveFrameToStoreArray();
    frames.splice(activeFrameIndex + 1, 0, {
      id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1
    });
    loadFrameAt(activeFrameIndex + 1);
    scheduleSave();
  }

  function deleteCurrentFrame() {
    stopFramePlayback();
    if (frames.length <= 1) return;
    closeInlineEditor(false);
    frames.splice(activeFrameIndex, 1);
    loadFrameAt(Math.min(activeFrameIndex, frames.length - 1));
    scheduleSave();
  }

  function stopFramePlayback() {
    if (playTimer) {
      clearInterval(playTimer);
      playTimer = null;
    }
    if (framePlayBtn) {
      framePlayBtn.textContent = "▶ Play";
      framePlayBtn.classList.remove("active");
    }
  }

  function startPlayInterval() {
    if (playTimer) clearInterval(playTimer);
    const delayMs = playSpeed === 0.5 ? 2400 : playSpeed === 2 ? 600 : 1200;
    playTimer = setInterval(() => {
      if (!isOpenState || isMinimized || frames.length <= 1) {
        stopFramePlayback();
        return;
      }
      const next = (activeFrameIndex + 1) % frames.length;
      syncActiveFrameToStoreArray();
      loadFrameAt(next);
    }, delayMs);
  }

  function toggleFramePlayback() {
    if (playTimer) {
      stopFramePlayback();
      return;
    }
    if (frames.length <= 1) return;
    closeInlineEditor(true);
    if (framePlayBtn) {
      framePlayBtn.textContent = "⏸ Pause";
      framePlayBtn.classList.add("active");
    }
    startPlayInterval();
  }

  function cyclePlaySpeed() {
    playSpeed = playSpeed === 1 ? 2 : playSpeed === 2 ? 0.5 : 1;
    if (frameSpeedBtn) frameSpeedBtn.textContent = `${playSpeed}x`;
    if (playTimer) startPlayInterval();
  }

  function renderFrameBar() {
    if (!framePillsWrap) return;
    framePillsWrap.textContent = "";
    frames.forEach((f, idx) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lh-wb-frame-pill" + (idx === activeFrameIndex ? " active" : "");
      b.textContent = String(idx + 1);
      b.title = f.caption ? `Frame ${idx + 1}: ${f.caption}` : `Frame ${idx + 1} (${(f.items || []).length} items)`;
      b.addEventListener("click", () => { stopFramePlayback(); switchToFrame(idx); });
      framePillsWrap.appendChild(b);
    });
    if (frameDelBtn) frameDelBtn.disabled = frames.length <= 1;
    if (framePlayBtn) {
      framePlayBtn.disabled = frames.length <= 1;
      if (frames.length <= 1) stopFramePlayback();
    }
    if (frameSpeedBtn) frameSpeedBtn.disabled = frames.length <= 1;
    if (frameWebmBtn) {
      const nonEmptyCount = frames.filter((f) => Array.isArray(f.items) && f.items.length > 0).length;
      frameWebmBtn.disabled = isRecordingWebm || nonEmptyCount < 2;
    }
  }

  // =========================================================================
  // Zoom & Coordinate Transforms
  // =========================================================================
  function updateZoomReadout() {
    if (zoomPctBtn) zoomPctBtn.textContent = `${Math.round(zoom * 100)}%`;
  }

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - panX) / zoom,
      y: (clientY - rect.top - panY) / zoom
    };
  }

  function worldToWrapPx(wx, wy) {
    return { x: wx * zoom + panX, y: wy * zoom + panY };
  }

  function worldCenter() {
    const rect = canvas.getBoundingClientRect();
    const offset = (stampCascade % 5) * 22;
    stampCascade++;
    return {
      x: (rect.width / 2 - panX) / zoom + offset - 30,
      y: (rect.height / 2 - panY) / zoom + offset - 30
    };
  }

  function setZoomAtScreenPoint(nextZoom, sx, sy) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    if (Math.abs(clamped - zoom) < 0.001) return;
    const wx = (sx - panX) / zoom;
    const wy = (sy - panY) / zoom;
    zoom = clamped;
    panX = sx - wx * zoom;
    panY = sy - wy * zoom;
    updateZoomReadout();
    render();
    scheduleSave();
  }

  function zoomByStep(delta) {
    if (!canvasWrap) return;
    closeInlineEditor(true);
    const r = canvasWrap.getBoundingClientRect();
    setZoomAtScreenPoint(zoom + delta, r.width / 2, r.height / 2);
  }

  function resetZoom100() {
    if (!canvasWrap) return;
    closeInlineEditor(true);
    const r = canvasWrap.getBoundingClientRect();
    setZoomAtScreenPoint(1, r.width / 2, r.height / 2);
  }

  function fitToView() {
    if (!canvasWrap) return;
    closeInlineEditor(true);
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    if (items.length === 0) {
      zoom = 1; panX = 0; panY = 0;
      updateZoomReadout(); render(); scheduleSave();
      return;
    }
    const gb = getGroupBounds(items);
    const pad = 56;
    const bw = Math.max(80, gb.w + pad * 2);
    const bh = Math.max(80, gb.h + pad * 2);
    zoom = Math.max(0.3, Math.min(1.5, Math.min(rect.width / bw, rect.height / bh)));
    panX = rect.width / 2 - (gb.x + gb.w / 2) * zoom;
    panY = rect.height / 2 - (gb.y + gb.h / 2) * zoom;
    updateZoomReadout();
    render();
    scheduleSave();
  }

  // =========================================================================
  // Text Wrapping, Geometry, Bounds, Sticky Connectors & Dynamic Resizing
  // =========================================================================
  function getTextFontFamily(it) {
    if (it.font === "sans") return '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    if (it.font === "hand") return '"Segoe Print", "Bradley Hand", "Comic Sans MS", "Chalkboard SE", cursive';
    return 'Menlo, Monaco, Consolas, "Liberation Mono", monospace';
  }

  function getTextFontString(it) {
    const size = it.size || 16;
    const style = it.italic ? "italic " : "";
    const weight = it.bold ? "700" : "500";
    return `${style}${weight} ${size}px ${getTextFontFamily(it)}`;
  }

  // ---- Zero-Eval Safe Arithmetic Evaluator (supports + - * / % ^ ** () sqrt log2 log10 floor ceil abs min max) ----
  function evalSafeMathExpr(rawExpr) {
    const expr = String(rawExpr || "").trim().replace(/\*\*/g, "^").replace(/×/g, "*").replace(/÷/g, "/");
    if (!expr || expr.length > 90) return null;
    if (!/[+\-*/%^()]|\b(?:sqrt|log2|log10|floor|ceil|abs|min|max)\s*\(/i.test(expr)) return null;
    // Must contain at least one digit and only safe math tokens
    if (!/\d/.test(expr)) return null;
    if (/[^0-9a-zA-Z_+\-*/%^().,\s]/.test(expr)) return null;

    const tokens = [];
    let i = 0;
    while (i < expr.length) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (/[0-9.]/.test(ch)) {
        let j = i;
        while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
        const num = Number(expr.slice(i, j));
        if (!Number.isFinite(num)) return null;
        tokens.push({ t: "NUM", v: num });
        i = j; continue;
      }
      if (/[a-zA-Z_]/.test(ch)) {
        let j = i;
        while (j < expr.length && /[a-zA-Z0-9_]/.test(expr[j])) j++;
        const fn = expr.slice(i, j).toLowerCase();
        if (!["sqrt", "log2", "log10", "floor", "ceil", "abs", "min", "max", "pow", "pi"].includes(fn)) return null;
        tokens.push({ t: "ID", v: fn });
        i = j; continue;
      }
      if ("+-*/%^(),".includes(ch)) {
        tokens.push({ t: "OP", v: ch });
        i++; continue;
      }
      return null;
    }
    if (tokens.length < 2) return null;

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const eat = () => tokens[pos++];

    function parseAdd() {
      let left = parseMul();
      if (left === null) return null;
      while (peek() && peek().t === "OP" && (peek().v === "+" || peek().v === "-")) {
        const op = eat().v;
        const right = parseMul();
        if (right === null) return null;
        left = op === "+" ? left + right : left - right;
      }
      return left;
    }

    function parseMul() {
      let left = parsePow();
      if (left === null) return null;
      while (peek() && peek().t === "OP" && (peek().v === "*" || peek().v === "/" || peek().v === "%")) {
        const op = eat().v;
        const right = parsePow();
        if (right === null) return null;
        if ((op === "/" || op === "%") && right === 0) return null;
        left = op === "*" ? left * right : op === "/" ? left / right : left % right;
      }
      return left;
    }

    function parsePow() {
      let base = parseUnary();
      if (base === null) return null;
      if (peek() && peek().t === "OP" && peek().v === "^") {
        eat();
        const exp = parsePow();
        if (exp === null) return null;
        return Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary() {
      if (peek() && peek().t === "OP" && (peek().v === "+" || peek().v === "-")) {
        const op = eat().v;
        const v = parseUnary();
        return v === null ? null : (op === "-" ? -v : v);
      }
      return parsePrimary();
    }

    function parsePrimary() {
      const tk = peek();
      if (!tk) return null;
      if (tk.t === "NUM") { eat(); return tk.v; }
      if (tk.t === "ID") {
        eat();
        if (tk.v === "pi") return Math.PI;
        if (!peek() || peek().v !== "(") return null;
        eat();
        const args = [];
        if (!peek() || peek().v !== ")") {
          while (true) {
            const a = parseAdd();
            if (a === null) return null;
            args.push(a);
            if (peek() && peek().v === ",") { eat(); continue; }
            break;
          }
        }
        if (!peek() || peek().v !== ")") return null;
        eat();
        if (args.length === 0) return null;
        if (tk.v === "sqrt") return args[0] >= 0 ? Math.sqrt(args[0]) : null;
        if (tk.v === "log2") return args[0] > 0 ? Math.log2(args[0]) : null;
        if (tk.v === "log10") return args[0] > 0 ? Math.log10(args[0]) : null;
        if (tk.v === "floor") return Math.floor(args[0]);
        if (tk.v === "ceil") return Math.ceil(args[0]);
        if (tk.v === "abs") return Math.abs(args[0]);
        if (tk.v === "min") return Math.min(...args);
        if (tk.v === "max") return Math.max(...args);
        if (tk.v === "pow" && args.length === 2) return Math.pow(args[0], args[1]);
        return null;
      }
      if (tk.t === "OP" && tk.v === "(") {
        eat();
        const val = parseAdd();
        if (val === null || !peek() || peek().v !== ")") return null;
        eat();
        return val;
      }
      return null;
    }

    const res = parseAdd();
    if (res === null || pos !== tokens.length || !Number.isFinite(res)) return null;
    if (Math.abs(res - Math.round(res)) < 1e-9 && Math.abs(res) < 1e15) return String(Math.round(res));
    return String(Number(res.toFixed(6)));
  }

  function extractTrailingMathExpr(lineBeforeCursor) {
    // Match pure arithmetic suffix at end of line (ignore variable assignments like "dp[i]")
    const m = lineBeforeCursor.match(/((?:(?:sqrt|log2|log10|floor|ceil|abs|min|max|pow)\s*\([^()]*\)|\(?-?\d+(?:\.\d+)?\)?)(?:\s*(?:\*\*|[+\-*/%^])\s*(?:(?:sqrt|log2|log10|floor|ceil|abs|min|max|pow)\s*\([^()]*\)|\(?-?\d+(?:\.\d+)?\)?))*)\s*$/i);
    if (!m) return null;
    const candidate = m[1].trim();
    // Ensure not directly attached to an identifier like "arr2+2" or "x1+1"
    const startIdx = lineBeforeCursor.lastIndexOf(m[1]);
    if (startIdx > 0 && /[a-zA-Z0-9_\]]/.test(lineBeforeCursor[startIdx - 1])) return null;
    // Must actually compute something (operator or function call)
    if (!/[+\-*/%^]|(?:sqrt|log2|log10|floor|ceil|abs|min|max|pow)\s*\(/i.test(candidate)) return null;
    return candidate;
  }

  const TEXT_SHORTHANDS = [
    ["<-->", "↔"], ["-->", "→"], ["<--", "←"], ["==>", "⇒"],
    ["\\inf", "∞"], ["\\le", "≤"], ["\\ge", "≥"], ["\\ne", "≠"],
    ["\\sqrt", "√"], ["\\sum", "∑"], ["\\pi", "π"], ["\\pm", "±"]
  ];

  function getWrappedTextLines(it, measureCtx = ctx) {
    const rawLines = String(it.text || "").split("\n");
    const maxW = typeof it.maxWidth === "number" && it.maxWidth >= 50 ? it.maxWidth : 0;
    if (!maxW || !measureCtx) return rawLines;

    measureCtx.save();
    measureCtx.font = getTextFontString(it);
    const out = [];
    for (const para of rawLines) {
      if (!para) { out.push(""); continue; }
      const words = para.split(/(\s+)/);
      let line = "";
      for (const tok of words) {
        const test = line + tok;
        if (!line || measureCtx.measureText(test).width <= maxW) {
          line = test;
        } else {
          out.push(line.replace(/\s+$/, ""));
          line = tok.replace(/^\s+/, "");
          // Break single extra-long word cleanly if wider than maxW
          while (line.length > 1 && measureCtx.measureText(line).width > maxW) {
            let cut = line.length - 1;
            while (cut > 1 && measureCtx.measureText(line.slice(0, cut)).width > maxW) cut--;
            out.push(line.slice(0, cut));
            line = line.slice(cut);
          }
        }
      }
      out.push(line);
    }
    measureCtx.restore();
    return out.length > 0 ? out : [""];
  }

  function measureTextBox(it, measureCtx = ctx) {
    const size = it.size || 16;
    const lineH = size * 1.35;
    const lines = getWrappedTextLines(it, measureCtx);
    let maxW = 20;
    if (measureCtx) {
      measureCtx.save();
      measureCtx.font = getTextFontString(it);
      for (const ln of lines) {
        maxW = Math.max(maxW, measureCtx.measureText(ln).width);
      }
      measureCtx.restore();
    } else {
      maxW = Math.max(20, ...lines.map((l) => l.length * size * 0.62));
    }
    const finalW = typeof it.maxWidth === "number" && it.maxWidth >= 50
      ? Math.max(it.maxWidth, Math.ceil(maxW) + 2)
      : Math.ceil(maxW) + 4;
    return { w: finalW, h: Math.max(lineH, lines.length * lineH), lines, lineH };
  }

  function getBTreePositions(it) {
    const levels = Math.max(2, Math.min(4, Number(it.levels) || 3));
    const count = Math.pow(2, levels) - 1;
    const defaultW = levels === 2 ? 190 : levels === 3 ? 300 : 460;
    const defaultH = levels === 2 ? 110 : levels === 3 ? 180 : 250;
    const w = it.w || defaultW;
    const h = it.h || defaultH;
    const bottomSlots = Math.pow(2, levels - 1);
    const r = Math.max(11, Math.min(28, Math.round(Math.min(w / (bottomSlots * 2.65), h / (levels * 2.15)))));
    const pts = [];
    const usableH = Math.max(20, h - r * 2 - 8);
    const stepY = levels > 1 ? usableH / (levels - 1) : 0;

    for (let lvl = 0; lvl < levels; lvl++) {
      const slots = Math.pow(2, lvl);
      const y = it.y + r + 4 + lvl * stepY;
      for (let s = 0; s < slots; s++) {
        const frac = (s + 0.5) / slots;
        pts.push({ cx: it.x + frac * w, cy: y, r });
      }
    }
    return { pts: pts.slice(0, count), r, levels, count };
  }


  // ---- Connector Curve / Elbow Geometry Helpers ----
  function getConnectorGeometry(it) {
    const x1 = it.x1, y1 = it.y1, x2 = it.x2, y2 = it.y2;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const mode = it.curve === "curved" || it.curve === "elbow" ? it.curve : "straight";

    if (mode === "curved") {
      const bendX = typeof it.bendX === "number" ? it.bendX : 0;
      const bendY = typeof it.bendY === "number" ? it.bendY : 0;
      const cx = mx + bendX;
      const cy = my + bendY;
      // Exact visual point on quadratic Bezier at t = 0.5
      const midX = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
      const midY = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
      return { mode, cx, cy, midX, midY, startTanX: cx, startTanY: cy, endTanX: cx, endTanY: cy };
    }

    if (mode === "elbow") {
      const dx = x2 - x1, dy = y2 - y1;
      const horizFirst = Math.abs(dx) >= Math.abs(dy);
      const off = typeof it.elbowOffset === "number" ? it.elbowOffset : 0;
      if (horizFirst) {
        const bx = mx + off;
        const pts = [[x1, y1], [bx, y1], [bx, y2], [x2, y2]];
        return {
          mode, horizFirst: true, pts,
          midX: bx, midY: my,
          startTanX: bx, startTanY: y1,
          endTanX: bx, endTanY: y2
        };
      } else {
        const by = my + off;
        const pts = [[x1, y1], [x1, by], [x2, by], [x2, y2]];
        return {
          mode, horizFirst: false, pts,
          midX: mx, midY: by,
          startTanX: x1, startTanY: by,
          endTanX: x2, endTanY: by
        };
      }
    }

    return {
      mode: "straight",
      midX: mx, midY: my,
      startTanX: x2, startTanY: y2,
      endTanX: x1, endTanY: y1
    };
  }

  function initDefaultCurveBend(it) {
    const dx = it.x2 - it.x1, dy = it.y2 - it.y1;
    const len = Math.hypot(dx, dy) || 1;
    const mag = Math.min(84, Math.max(36, len * 0.28));
    // Perpendicular upward/left normal
    it.bendX = Math.round((-dy / len) * mag);
    it.bendY = Math.round((dx / len) * mag);
  }

  function cycleConnectorCurve(it) {
    if (!it || (it.type !== "arrow" && it.type !== "line")) return;
    pushUndoSnapshot();
    const cur = it.curve || "straight";
    if (cur === "straight") {
      it.curve = "curved";
      if (typeof it.bendX !== "number" || typeof it.bendY !== "number" || (it.bendX === 0 && it.bendY === 0)) {
        initDefaultCurveBend(it);
      }
      delete it.elbowOffset;
    } else if (cur === "curved") {
      it.curve = "elbow";
      it.elbowOffset = 0;
      delete it.bendX;
      delete it.bendY;
    } else {
      delete it.curve;
      delete it.bendX;
      delete it.bendY;
      delete it.elbowOffset;
    }
    syncBoundConnectors();
    renderPropsBar();
    render();
    scheduleSave();
  }

  function findPointerArrayBinding(ptrItem) {
    if (!ptrItem || ptrItem.type !== "pointer") return null;
    for (let i = items.length - 1; i >= 0; i--) {
      const arr = items[i];
      if (!arr || arr.type !== "array") continue;
      const vals = Array.isArray(arr.values) ? arr.values : [];
      if (vals.length === 0) continue;
      const cw = arr.cellW || 52, ch = arr.cellH || 40;
      const expectedY = arr.y + ch + 22;
      if (Math.abs(ptrItem.y - expectedY) > 28) continue;
      if (ptrItem.x < arr.x - 10 || ptrItem.x > arr.x + vals.length * cw + 10) continue;
      const idx = Math.max(0, Math.min(vals.length - 1, Math.floor((ptrItem.x - arr.x) / cw)));
      return { arr, idx, val: vals[idx], name: arr.label || "" };
    }
    return null;
  }

  function getPointerDisplayText(it) {
    const base = String(it.label || "i").slice(0, 8);
    const bind = findPointerArrayBinding(it);
    if (!bind) return base;
    const baseIdx = bind.arr.indexBase === 1 ? 1 : 0;
    const showIdx = bind.idx + baseIdx;
    const valPart = bind.val !== "" && bind.val !== undefined ? `=${String(bind.val).slice(0, 5)}` : "";
    const prefix = bind.name ? `${bind.name}[${showIdx}]` : `[${showIdx}]`;
    return `${base}:${prefix}${valPart}`.slice(0, 20);
  }

  function getItemBounds(it) {
    if (!it) return { x: 0, y: 0, w: 0, h: 0 };

    if (it.type === "pen" || it.type === "highlighter") {
      const pts = it.points || [];
      if (pts.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
      let minX = pts[0][0], maxX = pts[0][0], minY = pts[0][1], maxY = pts[0][1];
      for (const p of pts) {
        if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
      }
      const pad = Math.max(4, it.width || 2);
      return { x: minX - pad, y: minY - pad, w: Math.max(12, maxX - minX + pad * 2), h: Math.max(12, maxY - minY + pad * 2) };
    }

    if (it.type === "line" || it.type === "arrow") {
      const g = getConnectorGeometry(it);
      let minX = Math.min(it.x1, it.x2), maxX = Math.max(it.x1, it.x2);
      let minY = Math.min(it.y1, it.y2), maxY = Math.max(it.y1, it.y2);
      if (g.mode === "curved") {
        minX = Math.min(minX, g.midX); maxX = Math.max(maxX, g.midX);
        minY = Math.min(minY, g.midY); maxY = Math.max(maxY, g.midY);
      } else if (g.mode === "elbow" && g.pts) {
        for (const p of g.pts) {
          minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
          minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
        }
      }
      return { x: minX, y: minY, w: Math.max(4, maxX - minX), h: Math.max(4, maxY - minY) };
    }

    if (it.type === "rect") {
      return { x: Math.min(it.x, it.x + it.w), y: Math.min(it.y, it.y + it.h), w: Math.abs(it.w), h: Math.abs(it.h) };
    }

    if (it.type === "circle") {
      const rx = Math.abs(it.rx), ry = Math.abs(it.ry);
      return { x: it.cx - rx, y: it.cy - ry, w: rx * 2, h: ry * 2 };
    }

    if (it.type === "node") {
      const r = it.r || 22;
      return { x: it.cx - r, y: it.cy - r, w: r * 2, h: r * 2 };
    }

    if (it.type === "text") {
      const m = measureTextBox(it);
      return { x: it.x, y: it.y, w: m.w, h: m.h };
    }

    if (it.type === "array") {
      const vals = it.values || [];
      return { x: it.x, y: it.y, w: Math.max(1, vals.length) * (it.cellW || 52), h: (it.cellH || 40) + 18 };
    }

    if (it.type === "grid") {
      const cs = it.cellSize || 42;
      return { x: it.x, y: it.y, w: (it.cols || 4) * cs, h: (it.rows || 4) * cs };
    }

    if (it.type === "linkedlist") {
      const vals = it.values || ["1", "2", "3"];
      const nw = it.nodeW || 62, nh = it.nodeH || 34, gap = it.gap || 26;
      const extraH = it.cyclic ? 26 : 0;
      const tailExtra = it.cyclic ? 10 : 30;
      return { x: it.x, y: it.y, w: vals.length * (nw + gap) + tailExtra, h: nh + extraH };
    }

    if (it.type === "btree") {
      const levels = Math.max(2, Math.min(4, Number(it.levels) || 3));
      const dw = levels === 2 ? 190 : levels === 3 ? 300 : 460;
      const dh = levels === 2 ? 110 : levels === 3 ? 180 : 250;
      return { x: it.x, y: it.y, w: it.w || dw, h: it.h || dh };
    }

    if (it.type === "stack") {
      const vals = it.values || ["", "", "", ""];
      return { x: it.x, y: it.y, w: it.slotW || 74, h: vals.length * (it.slotH || 32) };
    }

    if (it.type === "queue") {
      const vals = it.values || ["", "", "", ""];
      return { x: it.x, y: it.y, w: vals.length * (it.slotW || 54), h: it.slotH || 38 };
    }

    if (it.type === "hashmap") {
      const rows = it.rows || [["k1", "v1"], ["k2", "v2"], ["", ""]];
      return { x: it.x, y: it.y, w: (it.keyW || 76) + (it.valW || 76), h: (rows.length + 1) * (it.rowH || 30) };
    }

    if (it.type === "pointer") {
      const sc = it.scale || 1;
      const txt = getPointerDisplayText(it);
      const bw = Math.max(26, txt.length * 8.2 + 16) * sc;
      return { x: it.x - bw / 2, y: it.y, w: bw, h: 42 * sc };
    }

    if (it.type === "window") {
      return { x: it.x, y: it.y, w: Math.max(54, it.w || 170), h: Math.max(38, it.h || 72) };
    }

    if (it.type === "heap") {
      const hp = getHeapPositions(it);
      return { x: it.x, y: it.y, w: hp.w, h: hp.h };
    }

    if (it.type === "adjlist") {
      const rows = it.rows || [["0", "1, 2"], ["1", "3"]];
      return { x: it.x, y: it.y, w: (it.keyW || 48) + 26 + (it.listW || 146), h: (rows.length + 1) * (it.rowH || 30) };
    }

    if (it.type === "note") {
      return { x: it.x, y: it.y, w: Math.max(120, it.w || 220), h: Math.max(76, it.h || 124) };
    }

    if (it.type === "image") {
      return { x: it.x, y: it.y, w: Math.max(40, it.w || 240), h: Math.max(40, it.h || 160) };
    }

    if (it.type === "bitmask") {
      const bits = it.bits || [0, 0, 0, 0, 1, 0, 1, 0];
      const cw = it.cellW || 36, ch = it.cellH || 36;
      return { x: it.x, y: it.y, w: bits.length * cw, h: ch + 22 };
    }

    if (it.type === "codeblock") {
      const lines = String(it.code || "").split("\n");
      const fs = Math.max(10, Math.min(18, Number(it.fontSize) || 12));
      const lineH = Math.round(fs * 1.55);
      const minH = 34 + Math.max(3, Math.min(28, lines.length)) * lineH + 12;
      return { x: it.x, y: it.y, w: Math.max(190, it.w || 300), h: Math.max(minH, it.h || minH) };
    }

    if (it.type === "intervals") {
      const bars = Array.isArray(it.intervals) ? it.intervals : [[1, 3], [2, 6], [8, 10]];
      const rowH = it.rowH || 28;
      const minH = 34 + Math.max(2, bars.length) * rowH + 26;
      return { x: it.x, y: it.y, w: Math.max(200, it.w || 310), h: Math.max(minH, it.h || minH) };
    }

    return { x: 0, y: 0, w: 0, h: 0 };
  }

  // ---- Heap Geometry & Auto-Heapify Helpers ----
  function getHeapPositions(it) {
    const vals = Array.isArray(it.values) ? it.values : [];
    const n = Math.max(1, Math.min(15, vals.length));
    const levels = n <= 1 ? 1 : n <= 3 ? 2 : n <= 7 ? 3 : 4;
    const defaultW = levels <= 2 ? 210 : levels === 3 ? 310 : 460;
    const defaultH = levels <= 2 ? 130 : levels === 3 ? 195 : 265;
    const w = it.w || defaultW;
    const h = it.h || defaultH;
    const headerH = 22;
    const bottomSlots = Math.pow(2, levels - 1);
    const r = Math.max(11, Math.min(24, Math.round(Math.min(w / (bottomSlots * 2.65), (h - headerH) / (levels * 2.55)))));
    const usableH = Math.max(24, h - headerH - r * 2 - 18);
    const stepY = levels > 1 ? usableH / (levels - 1) : 0;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const lvl = Math.floor(Math.log2(i + 1));
      const slots = Math.pow(2, lvl);
      const posInLvl = i - (slots - 1);
      const frac = (posInLvl + 0.5) / slots;
      pts.push({ cx: it.x + frac * w, cy: it.y + headerH + r + 4 + lvl * stepY, r });
    }
    return { pts, r, levels, w, h, headerH };
  }

  function heapifyArray(arr, kind) {
    const out = arr.slice();
    const isMax = kind === "max";
    const cmp = (a, b) => {
      const na = Number(a), nb = Number(b);
      if (a === "" && b === "") return 0;
      if (a === "") return 1;
      if (b === "") return -1;
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return isMax ? nb - na : na - nb;
      return isMax ? String(b).localeCompare(String(a)) : String(a).localeCompare(String(b));
    };
    const n = out.length;
    for (let start = Math.floor(n / 2) - 1; start >= 0; start--) {
      let i = start;
      while (true) {
        let best = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < n && cmp(out[l], out[best]) < 0) best = l;
        if (r < n && cmp(out[r], out[best]) < 0) best = r;
        if (best === i) break;
        const tmp = out[i]; out[i] = out[best]; out[best] = tmp;
        i = best;
      }
    }
    return out;
  }


  function getGroupBounds(list) {
    if (!list || list.length === 0) return { x: 0, y: 0, w: 0, h: 0 };
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const it of list) {
      const b = getItemBounds(it);
      if (b.x < minX) minX = b.x; if (b.y < minY) minY = b.y;
      if (b.x + b.w > maxX) maxX = b.x + b.w; if (b.y + b.h > maxY) maxY = b.y + b.h;
    }
    return { x: minX, y: minY, w: Math.max(10, maxX - minX), h: Math.max(10, maxY - minY) };
  }

  function boundsIntersect(a, b) {
    return a.x <= b.x + b.w && a.x + a.w >= b.x && a.y <= b.y + b.h && a.y + a.h >= b.y;
  }

  // ---- Sticky Connector Math ----
  function getBindBox(target, bind) {
    if (target.type === "array" && typeof bind?.cellIdx === "number") {
      const count = (target.values || []).length;
      const idx = Math.max(0, Math.min(bind.cellIdx, Math.max(0, count - 1)));
      const cw = target.cellW || 52, ch = target.cellH || 40;
      return { kind: "rect", x: target.x + idx * cw, y: target.y, w: cw, h: ch };
    }
    if (target.type === "node") {
      return { kind: "ellipse", cx: target.cx, cy: target.cy, rx: (target.r || 22) + 2, ry: (target.r || 22) + 2 };
    }
    if (target.type === "circle") {
      return { kind: "ellipse", cx: target.cx, cy: target.cy, rx: Math.max(8, Math.abs(target.rx)) + 2, ry: Math.max(8, Math.abs(target.ry)) + 2 };
    }
    const b = getItemBounds(target);
    return { kind: "rect", x: b.x, y: b.y, w: b.w, h: b.h };
  }

  function getBindCenter(target, bind) {
    const box = getBindBox(target, bind);
    return box.kind === "ellipse" ? { x: box.cx, y: box.cy } : { x: box.x + box.w / 2, y: box.y + box.h / 2 };
  }

  function projectToBindEdge(target, bind, towardX, towardY) {
    const box = getBindBox(target, bind);
    if (box.kind === "ellipse") {
      const ang = Math.atan2(towardY - box.cy, towardX - box.cx);
      return { x: box.cx + Math.cos(ang) * box.rx, y: box.cy + Math.sin(ang) * box.ry };
    }
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
    const dx = towardX - cx, dy = towardY - cy;
    if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return { x: cx, y: box.y + box.h };
    const hw = Math.max(4, box.w / 2 + 2), hh = Math.max(4, box.h / 2 + 2);
    const t = Math.min(Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Infinity, Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Infinity);
    return { x: cx + dx * t, y: cy + dy * t };
  }

  function findSnapTarget(wx, wy, excludeId = null) {
    const tol = 20 / zoom;
    for (let i = items.length - 1; i >= 0; i--) {
      const it = items[i];
      if (!CONNECTABLE_TYPES.has(it.type) || it.id === excludeId) continue;
      if (it.type === "array") {
        const vals = it.values || [], cw = it.cellW || 52, ch = it.cellH || 40;
        if (wx >= it.x - tol && wx <= it.x + vals.length * cw + tol && wy >= it.y - tol && wy <= it.y + ch + tol) {
          const cellIdx = Math.max(0, Math.min(vals.length - 1, Math.floor((wx - it.x) / cw)));
          return { id: it.id, cellIdx, item: it };
        }
        continue;
      }
      if (hitTestItem(it, wx, wy, tol)) return { id: it.id, item: it };
    }
    return null;
  }

  function syncBoundConnectors(arr = items) {
    const map = new Map();
    for (const it of arr) map.set(it.id, it);

    for (const it of arr) {
      if (it.type !== "arrow" && it.type !== "line") continue;
      const startTarget = it.startBind ? map.get(it.startBind.id) : null;
      const endTarget = it.endBind ? map.get(it.endBind.id) : null;
      if (it.startBind && !startTarget) delete it.startBind;
      if (it.endBind && !endTarget) delete it.endBind;

      if (startTarget && endTarget) {
        const c1 = getBindCenter(startTarget, it.startBind);
        const c2 = getBindCenter(endTarget, it.endBind);
        const p1 = projectToBindEdge(startTarget, it.startBind, c2.x, c2.y);
        const p2 = projectToBindEdge(endTarget, it.endBind, c1.x, c1.y);
        it.x1 = p1.x; it.y1 = p1.y; it.x2 = p2.x; it.y2 = p2.y;
      } else if (startTarget) {
        const p1 = projectToBindEdge(startTarget, it.startBind, it.x2, it.y2);
        it.x1 = p1.x; it.y1 = p1.y;
      } else if (endTarget) {
        const p2 = projectToBindEdge(endTarget, it.endBind, it.x1, it.y1);
        it.x2 = p2.x; it.y2 = p2.y;
      }
    }
  }

  function translateItem(it, dx, dy) {
    if (it.type === "pen" || it.type === "highlighter") {
      it.points = (it.points || []).map((p) => [Math.round((p[0] + dx) * 10) / 10, Math.round((p[1] + dy) * 10) / 10]);
      return;
    }
    if (it.type === "line" || it.type === "arrow") {
      it.x1 += dx; it.y1 += dy; it.x2 += dx; it.y2 += dy;
      return;
    }
    if (it.type === "circle" || it.type === "node") {
      it.cx += dx; it.cy += dy;
      return;
    }
    if (typeof it.x === "number") it.x += dx;
    if (typeof it.y === "number") it.y += dy;
  }

  // ---- Dynamic, Rock-Solid Single & Text Resizing ----
  function applySingleResizeToItem(it, orig, origB, handle, wx, wy) {
    if (it.type === "line" || it.type === "arrow") {
      if (handle === "mid") {
        const mx = (it.x1 + it.x2) / 2, my = (it.y1 + it.y2) / 2;
        if (it.curve === "elbow") {
          const horizFirst = Math.abs(it.x2 - it.x1) >= Math.abs(it.y2 - it.y1);
          it.elbowOffset = horizFirst ? Math.round(snapVal(wx) - mx) : Math.round(snapVal(wy) - my);
        } else {
          it.curve = "curved";
          // Control point C = 2*M - chordMid so quadratic curve passes right under cursor!
          it.bendX = Math.round(2 * (wx - mx));
          it.bendY = Math.round(2 * (wy - my));
        }
        return;
      }
      const snap = findSnapTarget(wx, wy, it.id);
      if (handle === "start") {
        if (snap) {
          it.startBind = snap.cellIdx !== undefined ? { id: snap.id, cellIdx: snap.cellIdx } : { id: snap.id };
          snapPreview = snap;
        } else {
          delete it.startBind; snapPreview = null;
          it.x1 = snapVal(wx); it.y1 = snapVal(wy);
        }
      } else if (handle === "end") {
        if (snap) {
          it.endBind = snap.cellIdx !== undefined ? { id: snap.id, cellIdx: snap.cellIdx } : { id: snap.id };
          snapPreview = snap;
        } else {
          delete it.endBind; snapPreview = null;
          it.x2 = snapVal(wx); it.y2 = snapVal(wy);
        }
      }
      syncBoundConnectors();
      return;
    }

    // Dynamic Text Resizing:
    //  - Side handles ("w" / "e"): live dynamic word-wrap reflow (shrinks -> wraps, widens -> unwraps continuously!)
    //  - Corner handles ("nw" / "ne" / "sw" / "se"): smooth proportional font scaling anchored to opposite corner!
    if (it.type === "text") {
      if (handle === "e" || handle === "w") {
        const minWrap = 56;
        // Measure natural single-line width of longest explicit paragraph
        const natural = measureTextBox({ ...it, maxWidth: undefined });
        if (handle === "e") {
          const nw = Math.max(minWrap, Math.round(snapVal(wx) - origB.x));
          it.x = origB.x;
          it.y = origB.y;
          if (nw >= natural.w + 8) delete it.maxWidth;
          else it.maxWidth = nw;
        } else {
          const right = origB.x + origB.w;
          const nextLeft = Math.min(right - minWrap, snapVal(wx));
          const nw = Math.max(minWrap, Math.round(right - nextLeft));
          it.y = origB.y;
          if (nw >= natural.w + 8) {
            delete it.maxWidth;
            it.x = Math.round(right - natural.w);
          } else {
            it.x = Math.round(nextLeft);
            it.maxWidth = nw;
          }
        }
        return;
      }

      const anchorX = handle.includes("w") ? origB.x + origB.w : origB.x;
      const anchorY = handle.includes("n") ? origB.y + origB.h : origB.y;
      const origDiag = Math.max(14, Math.hypot(origB.w, origB.h));
      const curDx = handle.includes("w") ? Math.max(10, anchorX - wx) : Math.max(10, wx - anchorX);
      const curDy = handle.includes("n") ? Math.max(10, anchorY - wy) : Math.max(10, wy - anchorY);
      const scale = Math.hypot(curDx, curDy) / origDiag;
      const nextSize = Math.max(10, Math.min(96, Math.round((orig.size || 16) * scale * 2) / 2));

      it.size = nextSize;
      if (typeof orig.maxWidth === "number" && orig.maxWidth >= 50) {
        it.maxWidth = Math.max(64, Math.round(orig.maxWidth * (nextSize / (orig.size || 16))));
      }
      const measured = measureTextBox(it);
      it.x = handle.includes("w") ? Math.round(anchorX - measured.w) : Math.round(anchorX);
      it.y = handle.includes("n") ? Math.round(anchorY - measured.h) : Math.round(anchorY);
      return;
    }

    const rx = snapVal(wx), ry = snapVal(wy);
    let x0 = origB.x, y0 = origB.y, x1 = origB.x + origB.w, y1 = origB.y + origB.h;
    if (handle.includes("w")) x0 = Math.min(rx, x1 - 24);
    if (handle.includes("e")) x1 = Math.max(rx, x0 + 24);
    if (handle.includes("n")) y0 = Math.min(ry, y1 - 24);
    if (handle.includes("s")) y1 = Math.max(ry, y0 + 24);

    scaleItemToBox(it, orig, origB, x0, y0, Math.max(24, x1 - x0), Math.max(24, y1 - y0));
  }

  function scaleItemToBox(it, orig, origB, x0, y0, nw, nh) {
    if (it.type === "rect") {
      it.x = x0; it.y = y0; it.w = nw; it.h = nh; return;
    }
    if (it.type === "circle") {
      it.cx = x0 + nw / 2; it.cy = y0 + nh / 2; it.rx = nw / 2; it.ry = nh / 2; return;
    }
    if (it.type === "node") {
      it.cx = x0 + nw / 2; it.cy = y0 + nh / 2;
      it.r = Math.max(14, Math.min(80, Math.round(Math.max(nw, nh) / 2)));
      return;
    }
    if (it.type === "line" || it.type === "arrow") {
      const sx = origB.w > 1 ? nw / origB.w : 1, sy = origB.h > 1 ? nh / origB.h : 1;
      it.x1 = x0 + (orig.x1 - origB.x) * sx; it.y1 = y0 + (orig.y1 - origB.y) * sy;
      it.x2 = x0 + (orig.x2 - origB.x) * sx; it.y2 = y0 + (orig.y2 - origB.y) * sy;
      if (typeof orig.bendX === "number") it.bendX = Math.round(orig.bendX * sx);
      if (typeof orig.bendY === "number") it.bendY = Math.round(orig.bendY * sy);
      if (typeof orig.elbowOffset === "number") it.elbowOffset = Math.round(orig.elbowOffset * ((sx + sy) / 2));
      return;
    }
    if (it.type === "pen" || it.type === "highlighter") {
      const sx = origB.w > 1 ? nw / origB.w : 1, sy = origB.h > 1 ? nh / origB.h : 1;
      it.points = (orig.points || []).map((p) => [
        Math.round((x0 + (p[0] - origB.x) * sx) * 10) / 10,
        Math.round((y0 + (p[1] - origB.y) * sy) * 10) / 10
      ]);
      return;
    }
    if (it.type === "text") {
      const s = origB.h > 1 ? Math.hypot(nw, nh) / Math.hypot(origB.w, origB.h) : 1;
      it.x = x0; it.y = y0;
      it.size = Math.max(10, Math.min(96, Math.round((orig.size || 16) * s * 2) / 2));
      if (typeof orig.maxWidth === "number" && orig.maxWidth >= 50) {
        it.maxWidth = Math.max(64, Math.round(orig.maxWidth * s));
      }
      return;
    }
    if (it.type === "array") {
      const count = Math.max(1, (orig.values || []).length);
      it.x = x0; it.y = y0;
      it.cellW = Math.max(26, Math.min(130, Math.round(nw / count)));
      it.cellH = Math.max(24, Math.min(100, Math.round(Math.max(24, nh - 18))));
      return;
    }
    if (it.type === "grid") {
      const cols = orig.cols || 4, rows = orig.rows || 4;
      it.x = x0; it.y = y0;
      it.cellSize = Math.max(24, Math.min(96, Math.round(Math.max(nw / cols, nh / rows))));
      return;
    }
    if (it.type === "linkedlist") {
      const count = Math.max(1, (orig.values || []).length);
      const unit = Math.max(80, nw - (orig.cyclic ? 10 : 30)) / count;
      it.x = x0; it.y = y0;
      it.nodeW = Math.max(38, Math.min(120, Math.round(unit * 0.72)));
      it.gap = Math.max(14, Math.min(54, Math.round(unit * 0.28)));
      it.nodeH = Math.max(24, Math.min(72, Math.round(Math.max(24, nh - (orig.cyclic ? 26 : 0)))));
      return;
    }
    if (it.type === "btree") {
      it.x = x0; it.y = y0;
      it.w = Math.max(140, Math.min(820, Math.round(nw)));
      it.h = Math.max(90, Math.min(540, Math.round(nh)));
      return;
    }
    if (it.type === "stack") {
      const count = Math.max(1, (orig.values || []).length);
      it.x = x0; it.y = y0;
      it.slotW = Math.max(48, Math.min(200, Math.round(nw)));
      it.slotH = Math.max(22, Math.min(64, Math.round(nh / count)));
      return;
    }
    if (it.type === "queue") {
      const count = Math.max(1, (orig.values || []).length);
      it.x = x0; it.y = y0;
      it.slotW = Math.max(34, Math.min(120, Math.round(nw / count)));
      it.slotH = Math.max(26, Math.min(84, Math.round(nh)));
      return;
    }
    if (it.type === "hashmap") {
      const totalRows = Math.max(2, (orig.rows || []).length + 1);
      it.x = x0; it.y = y0;
      it.keyW = Math.max(44, Math.min(180, Math.round(nw / 2)));
      it.valW = Math.max(44, Math.min(180, Math.round(nw / 2)));
      it.rowH = Math.max(22, Math.min(56, Math.round(nh / totalRows)));
      return;
    }
    if (it.type === "pointer") {
      const ratio = origB.h > 1 ? nh / origB.h : 1;
      it.x = x0 + nw / 2; it.y = y0;
      it.scale = Math.max(0.7, Math.min(2.2, Number(((orig.scale || 1) * ratio).toFixed(2))));
      return;
    }
    if (it.type === "window") {
      it.x = x0; it.y = y0;
      it.w = Math.max(54, Math.min(900, Math.round(nw)));
      it.h = Math.max(38, Math.min(480, Math.round(nh)));
      return;
    }
    if (it.type === "heap") {
      it.x = x0; it.y = y0;
      it.w = Math.max(150, Math.min(820, Math.round(nw)));
      it.h = Math.max(100, Math.min(540, Math.round(nh)));
      return;
    }
    if (it.type === "adjlist") {
      const totalRows = Math.max(2, (orig.rows || []).length + 1);
      it.x = x0; it.y = y0;
      it.keyW = Math.max(36, Math.min(90, Math.round(nw * 0.24)));
      it.listW = Math.max(90, Math.min(340, Math.round(nw - it.keyW - 26)));
      it.rowH = Math.max(22, Math.min(52, Math.round(nh / totalRows)));
      return;
    }
    if (it.type === "note") {
      it.x = x0; it.y = y0;
      it.w = Math.max(120, Math.min(640, Math.round(nw)));
      it.h = Math.max(76, Math.min(520, Math.round(nh)));
      return;
    }
    if (it.type === "image") {
      it.x = x0; it.y = y0;
      it.w = Math.max(48, Math.min(1400, Math.round(nw)));
      it.h = Math.max(48, Math.min(1400, Math.round(nh)));
      return;
    }
    if (it.type === "bitmask") {
      const count = Math.max(4, (orig.bits || []).length);
      it.x = x0; it.y = y0;
      it.cellW = Math.max(24, Math.min(72, Math.round(nw / count)));
      it.cellH = Math.max(24, Math.min(64, Math.round(Math.max(24, nh - 22))));
      return;
    }
    if (it.type === "codeblock") {
      it.x = x0; it.y = y0;
      it.w = Math.max(190, Math.min(760, Math.round(nw)));
      it.h = Math.max(100, Math.min(820, Math.round(nh)));
      return;
    }
    if (it.type === "intervals") {
      it.x = x0; it.y = y0;
      it.w = Math.max(200, Math.min(760, Math.round(nw)));
      it.h = Math.max(110, Math.min(620, Math.round(nh)));
    }
  }

  function applyGroupResize(handle, wx, wy) {
    if (!dragOrigGroupBounds || !dragOrigItemsMap) return;
    const rx = snapVal(wx), ry = snapVal(wy);
    let gx0 = dragOrigGroupBounds.x, gy0 = dragOrigGroupBounds.y;
    let gx1 = dragOrigGroupBounds.x + dragOrigGroupBounds.w, gy1 = dragOrigGroupBounds.y + dragOrigGroupBounds.h;
    if (handle.includes("w")) gx0 = Math.min(rx, gx1 - 36);
    if (handle.includes("e")) gx1 = Math.max(rx, gx0 + 36);
    if (handle.includes("n")) gy0 = Math.min(ry, gy1 - 36);
    if (handle.includes("s")) gy1 = Math.max(ry, gy0 + 36);

    const sx = dragOrigGroupBounds.w > 1 ? (gx1 - gx0) / dragOrigGroupBounds.w : 1;
    const sy = dragOrigGroupBounds.h > 1 ? (gy1 - gy0) / dragOrigGroupBounds.h : 1;

    for (const it of items) {
      if (!selectedIds.has(it.id)) continue;
      const orig = dragOrigItemsMap.get(it.id);
      if (!orig) continue;
      const ob = getItemBounds(orig);
      scaleItemToBox(
        it, orig, ob,
        gx0 + (ob.x - dragOrigGroupBounds.x) * sx,
        gy0 + (ob.y - dragOrigGroupBounds.y) * sy,
        Math.max(12, ob.w * sx),
        Math.max(12, ob.h * sy)
      );
    }
    syncBoundConnectors();
  }

  function getSelectionHandlesForCurrent() {
    const sel = getSelectedItems();
    if (sel.length === 0) return [];
    if (sel.length === 1 && (sel[0].type === "line" || sel[0].type === "arrow")) {
      const g = getConnectorGeometry(sel[0]);
      const midCursor = g.mode === "elbow" ? (g.horizFirst ? "ew-resize" : "ns-resize") : "grab";
      return [
        { id: "start", x: sel[0].x1, y: sel[0].y1, cursor: "move", kind: "circle" },
        { id: "end", x: sel[0].x2, y: sel[0].y2, cursor: "move", kind: "circle" },
        { id: "mid", x: g.midX, y: g.midY, cursor: midCursor, kind: "diamond" }
      ];
    }
    const b = sel.length === 1 ? getItemBounds(sel[0]) : getGroupBounds(sel);
    const pad = 6 / zoom;
    const handles = [
      { id: "nw", x: b.x - pad, y: b.y - pad, cursor: "nwse-resize", kind: "square" },
      { id: "ne", x: b.x + b.w + pad, y: b.y - pad, cursor: "nesw-resize", kind: "square" },
      { id: "sw", x: b.x - pad, y: b.y + b.h + pad, cursor: "nesw-resize", kind: "square" },
      { id: "se", x: b.x + b.w + pad, y: b.y + b.h + pad, cursor: "nwse-resize", kind: "square" }
    ];
    // Add crisp left/right wrap-width pill handles on Text items
    if (sel.length === 1 && sel[0].type === "text") {
      handles.push(
        { id: "w", x: b.x - pad, y: b.y + b.h / 2, cursor: "ew-resize", kind: "bar" },
        { id: "e", x: b.x + b.w + pad, y: b.y + b.h / 2, cursor: "ew-resize", kind: "bar" }
      );
    }
    return handles;
  }

  function hitTestCurrentSelectionHandle(wx, wy) {
    const handles = getSelectionHandlesForCurrent();
    const tol = 12 / zoom;
    for (const h of handles) {
      if (h.kind === "bar") {
        if (Math.abs(wx - h.x) <= tol && Math.abs(wy - h.y) <= 14 / zoom) return h;
      } else if (Math.hypot(wx - h.x, wy - h.y) <= tol) return h;
    }
    return null;
  }

  // ---- Canvas Sizing ----
  function resizeCanvas() {
    if (!canvas || !canvasWrap || isMinimized) return;
    const rect = canvasWrap.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(rect.width), h = Math.floor(rect.height);
    if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    render();
  }

  // =========================================================================
  // Vector Renderer
  // =========================================================================
  function drawGridBackground(c, width, height, ox, oy, z, pal, bgOverride = null) {
    c.fillStyle = pal.bg;
    c.fillRect(0, 0, width, height);

    const style = bgOverride || boardBgStyle || "dots";
    if (style === "blank") return;

    const step = Math.max(8, GRID_STEP * z);
    const startX = ((ox % step) + step) % step;
    const startY = ((oy % step) + step) % step;

    if (style === "grid") {
      // Square Graph Paper (minor + 5x major lines)
      c.save();
      c.strokeStyle = pal.dot;
      c.lineWidth = 1;
      c.beginPath();
      for (let x = startX; x < width; x += step) {
        const px = Math.round(x) + 0.5;
        c.moveTo(px, 0); c.lineTo(px, height);
      }
      for (let y = startY; y < height; y += step) {
        const py = Math.round(y) + 0.5;
        c.moveTo(0, py); c.lineTo(width, py);
      }
      c.stroke();

      const major = step * 5;
      const mx0 = ((ox % major) + major) % major;
      const my0 = ((oy % major) + major) % major;
      c.globalAlpha = 0.22;
      c.strokeStyle = pal.muted;
      c.beginPath();
      for (let x = mx0; x < width; x += major) {
        const px = Math.round(x) + 0.5;
        c.moveTo(px, 0); c.lineTo(px, height);
      }
      for (let y = my0; y < height; y += major) {
        const py = Math.round(y) + 0.5;
        c.moveTo(0, py); c.lineTo(width, py);
      }
      c.stroke();
      c.restore();
      return;
    }

    if (style === "iso") {
      // Isometric 30-degree grid (ideal for 3D DP cubes & tree tiers)
      c.save();
      const s = Math.max(14, 28 * z);
      const dx = s * 0.8660254;
      const dy = s * 0.5;
      const tan30 = 0.57735027;
      c.strokeStyle = pal.dot;
      c.lineWidth = 1;
      c.beginPath();
      // Vertical lines
      const vx0 = ((ox % dx) + dx) % dx;
      for (let x = vx0; x < width; x += dx) {
        c.moveTo(x, 0); c.lineTo(x, height);
      }
      // +30 deg & -30 deg diagonals
      const rowStep = s;
      const spanX = width + height / tan30;
      const offY = ((oy % rowStep) + rowStep) % rowStep;
      for (let y = offY - height; y < height + width * tan30; y += rowStep) {
        c.moveTo(0, y); c.lineTo(spanX, y + spanX * tan30);
        c.moveTo(0, y); c.lineTo(spanX, y - spanX * tan30);
      }
      c.stroke();
      c.restore();
      return;
    }

    // Default: Crisp Dot Grid
    c.fillStyle = pal.dot;
    const dotSize = z >= 1.5 ? 2 : 1.5;
    for (let x = startX; x < width; x += step) {
      for (let y = startY; y < height; y += step) {
        c.fillRect(x, y, dotSize, dotSize);
      }
    }
  }

  function computeSmartAlignSnap(baseBounds, dx, dy) {
    activeAlignGuides = [];
    if (!smartGuidesEnabled || snapToGrid) return { dx, dy };
    const tol = 6 / zoom;
    const tx = baseBounds.x + dx, ty = baseBounds.y + dy;
    const tw = baseBounds.w, th = baseBounds.h;
    const srcX = [tx, tx + tw / 2, tx + tw];
    const srcY = [ty, ty + th / 2, ty + th];

    let bestDx = null, bestDxDist = tol + 0.01, guideX = null;
    let bestDy = null, bestDyDist = tol + 0.01, guideY = null;

    for (const other of items) {
      if (selectedIds.has(other.id)) continue;
      if (other.type === "pen" || other.type === "highlighter" || other.type === "line" || other.type === "arrow") continue;
      const ob = getItemBounds(other);
      const tgtX = [ob.x, ob.x + ob.w / 2, ob.x + ob.w];
      const tgtY = [ob.y, ob.y + ob.h / 2, ob.y + ob.h];

      for (const sx of srcX) {
        for (const ox of tgtX) {
          const d = Math.abs(ox - sx);
          if (d < bestDxDist) {
            bestDxDist = d;
            bestDx = ox - sx;
            guideX = { axis: "x", pos: ox, from: Math.min(ty, ob.y) - 18, to: Math.max(ty + th, ob.y + ob.h) + 18 };
          }
        }
      }
      for (const sy of srcY) {
        for (const oy of tgtY) {
          const d = Math.abs(oy - sy);
          if (d < bestDyDist) {
            bestDyDist = d;
            bestDy = oy - sy;
            guideY = { axis: "y", pos: oy, from: Math.min(tx, ob.x) - 18, to: Math.max(tx + tw, ob.x + ob.w) + 18 };
          }
        }
      }
    }

    const outDx = bestDx !== null ? dx + bestDx : dx;
    const outDy = bestDy !== null ? dy + bestDy : dy;
    if (guideX) activeAlignGuides.push(guideX);
    if (guideY) activeAlignGuides.push(guideY);
    return { dx: outDx, dy: outDy };
  }

  function drawSmartAlignGuides(c, pal) {
    if (!activeAlignGuides || activeAlignGuides.length === 0) return;
    c.save();
    c.strokeStyle = pal.red;
    c.lineWidth = 1.2 / zoom;
    c.setLineDash([4 / zoom, 3 / zoom]);
    for (const g of activeAlignGuides) {
      c.beginPath();
      if (g.axis === "x") { c.moveTo(g.pos, g.from); c.lineTo(g.pos, g.to); }
      else { c.moveTo(g.from, g.pos); c.lineTo(g.to, g.pos); }
      c.stroke();
    }
    c.restore();
  }

  // Auto-Route Bidirectional Cycle Connectors (A -> B and B -> A curve cleanly apart!)
  function autoRouteParallelConnectors(arr = items) {
    const pairMap = new Map();
    for (const it of arr) {
      if ((it.type !== "arrow" && it.type !== "line") || !it.startBind || !it.endBind) continue;
      const a = it.startBind.id, b = it.endBind.id;
      if (!a || !b || a === b) continue;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (!pairMap.has(key)) pairMap.set(key, []);
      pairMap.get(key).push(it);
    }

    pairMap.forEach((group) => {
      if (group.length < 2) return;
      // Only auto-bend if at least two are straight/unbent overlapping connectors
      const unbent = group.filter((c) => !c.curve || c.curve === "straight");
      if (unbent.length === 0) return;
      group.forEach((conn, idx) => {
        const dx = conn.x2 - conn.x1, dy = conn.y2 - conn.y1;
        const len = Math.hypot(dx, dy) || 1;
        const mag = Math.min(76, Math.max(38, len * 0.28));
        // Curve each arrow to its right-hand normal (so A->B bends one side and B->A bends opposite!)
        const sign = idx % 2 === 0 ? 1 : -1;
        const isRev = conn.startBind.id > conn.endBind.id;
        const dir = isRev ? -1 : 1;
        // If two connectors have opposite directions, their right-hand normals already oppose!
        const nx = -dy / len, ny = dx / len;
        const factor = group.length === 2 && group[0].startBind.id !== group[1].startBind.id ? 1 : sign * dir;
        conn.curve = "curved";
        conn.bendX = Math.round(nx * mag * factor);
        conn.bendY = Math.round(ny * mag * factor);
      });
    });
  }

  function drawRoundedRectPath(c, x, y, w, h, r) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    const x0 = w >= 0 ? x : x + w, y0 = h >= 0 ? y : y + h;
    const aw = Math.abs(w), ah = Math.abs(h);
    c.beginPath();
    c.moveTo(x0 + rr, y0);
    c.lineTo(x0 + aw - rr, y0);
    c.quadraticCurveTo(x0 + aw, y0, x0 + aw, y0 + rr);
    c.lineTo(x0 + aw, y0 + ah - rr);
    c.quadraticCurveTo(x0 + aw, y0 + ah, x0 + aw - rr, y0 + ah);
    c.lineTo(x0 + rr, y0 + ah);
    c.quadraticCurveTo(x0, y0 + ah, x0, y0 + ah - rr);
    c.lineTo(x0, y0 + rr);
    c.quadraticCurveTo(x0, y0, x0 + rr, y0);
    c.closePath();
  }

  function drawArrowHead(c, x1, y1, x2, y2, strokeW) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = Math.max(9, strokeW * 3.6);
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6.5), y2 - headLen * Math.sin(angle - Math.PI / 6.5));
    c.moveTo(x2, y2);
    c.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6.5), y2 - headLen * Math.sin(angle + Math.PI / 6.5));
    c.stroke();
  }

  function drawItem(c, it, pal, isExport = false) {
    // Hide canvas-rendered text while inline editor is actively mounted over it
    if (!isExport && editingItemId && it.id === editingItemId && it.type === "text") {
      return;
    }

    const strokeCol = pal[it.color] || pal.ink;
    c.strokeStyle = strokeCol;
    c.fillStyle = strokeCol;
    c.lineWidth = it.width || 2;
    c.lineCap = "round";
    c.lineJoin = "round";

    if (it.type === "pen" || it.type === "highlighter") {
      const pts = it.points || [];
      if (pts.length === 0) return;
      c.save();
      if (it.type === "highlighter") {
        c.globalAlpha = 0.32;
        c.lineWidth = it.width || 16;
      }
      c.beginPath();
      if (pts.length === 1) {
        c.arc(pts[0][0], pts[0][1], (c.lineWidth || 2) / 2, 0, Math.PI * 2);
        c.fill();
        c.restore();
        return;
      }
      c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      }
      const last = pts[pts.length - 1];
      c.lineTo(last[0], last[1]);
      c.stroke();
      c.restore();
      return;
    }

    if (it.type === "line" || it.type === "arrow") {
      const g = getConnectorGeometry(it);
      c.save();
      if (it.dashed) c.setLineDash([7, 5]);
      c.beginPath();
      if (g.mode === "curved") {
        c.moveTo(it.x1, it.y1);
        c.quadraticCurveTo(g.cx, g.cy, it.x2, it.y2);
      } else if (g.mode === "elbow" && g.pts) {
        c.moveTo(g.pts[0][0], g.pts[0][1]);
        for (let i = 1; i < g.pts.length; i++) c.lineTo(g.pts[i][0], g.pts[i][1]);
      } else {
        c.moveTo(it.x1, it.y1);
        c.lineTo(it.x2, it.y2);
      }
      c.stroke();
      c.setLineDash([]);
      if (Math.hypot(it.x2 - it.x1, it.y2 - it.y1) > 4 && it.type === "arrow") {
        const endFromX = Math.hypot(it.x2 - g.endTanX, it.y2 - g.endTanY) > 1 ? g.endTanX : it.x1;
        const endFromY = Math.hypot(it.x2 - g.endTanX, it.y2 - g.endTanY) > 1 ? g.endTanY : it.y1;
        drawArrowHead(c, endFromX, endFromY, it.x2, it.y2, it.width || 2);
        if (it.bidirectional) {
          const startFromX = Math.hypot(it.x1 - g.startTanX, it.y1 - g.startTanY) > 1 ? g.startTanX : it.x2;
          const startFromY = Math.hypot(it.x1 - g.startTanX, it.y1 - g.startTanY) > 1 ? g.startTanY : it.y2;
          drawArrowHead(c, startFromX, startFromY, it.x1, it.y1, it.width || 2);
        }
      }
      if (it.weight !== undefined && it.weight !== null && String(it.weight).trim() !== "") {
        const mx = g.midX, my = g.midY;
        const wtxt = String(it.weight).slice(0, 6);
        c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
        const tw = c.measureText(wtxt).width + 8;
        drawRoundedRectPath(c, mx - tw / 2, my - 9, tw, 18, 4);
        c.fillStyle = pal.nodeFill; c.fill();
        c.strokeStyle = strokeCol; c.lineWidth = 1; c.stroke();
        c.fillStyle = strokeCol; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(wtxt, mx, my + 0.5);
      }
      c.restore();
      return;
    }

    if (it.type === "rect") {
      const rx = Math.min(it.x, it.x + it.w), ry = Math.min(it.y, it.y + it.h);
      const rw = Math.abs(it.w), rh = Math.abs(it.h);
      const shape = it.shape || "rect";
      c.save();
      if (it.dashed) c.setLineDash([7, 5]);
      if (shape === "diamond") {
        c.beginPath();
        c.moveTo(rx + rw / 2, ry);
        c.lineTo(rx + rw, ry + rh / 2);
        c.lineTo(rx + rw / 2, ry + rh);
        c.lineTo(rx, ry + rh / 2);
        c.closePath();
      } else if (shape === "triangle") {
        c.beginPath();
        c.moveTo(rx + rw / 2, ry);
        c.lineTo(rx + rw, ry + rh);
        c.lineTo(rx, ry + rh);
        c.closePath();
      } else if (shape === "round") {
        drawRoundedRectPath(c, rx, ry, rw, rh, Math.min(24, rh / 2));
      } else {
        drawRoundedRectPath(c, rx, ry, rw, rh, 6);
      }
      if (it.filled) {
        c.save();
        c.globalAlpha = 0.16;
        c.fillStyle = strokeCol;
        c.fill();
        c.restore();
      }
      c.stroke();
      c.setLineDash([]);
      if (it.label) {
        const fs = Math.max(11, Math.min(16, Math.round(Math.min(rw, rh) * 0.24)));
        const spec = { text: it.label, size: fs, bold: true, font: "sans", maxWidth: Math.max(40, rw - (shape === "diamond" ? rw * 0.34 : 16)) };
        const m = measureTextBox(spec, c);
        c.fillStyle = pal.ink;
        c.font = getTextFontString(spec);
        c.textAlign = "center";
        c.textBaseline = "middle";
        const cyOffset = shape === "triangle" ? rh * 0.64 : rh / 2;
        const startY = ry + cyOffset - ((m.lines.length - 1) * m.lineH) / 2;
        m.lines.forEach((ln, idx) => c.fillText(ln, rx + rw / 2, startY + idx * m.lineH));
      }
      c.restore();
      return;
    }

    if (it.type === "circle") {
      const rx = Math.abs(it.rx), ry = Math.abs(it.ry);
      if (rx < 1 && ry < 1) return;
      c.beginPath();
      c.ellipse(it.cx, it.cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
      if (it.filled) {
        c.save();
        c.globalAlpha = 0.16;
        c.fillStyle = strokeCol;
        c.fill();
        c.restore();
      }
      c.stroke();
      return;
    }

    if (it.type === "text") {
      const m = measureTextBox(it, c);
      c.save();
      if (it.bgPill) {
        drawRoundedRectPath(c, it.x - 6, it.y - 4, m.w + 12, m.h + 8, 7);
        c.fillStyle = strokeCol;
        c.globalAlpha = 0.13;
        c.fill();
        c.globalAlpha = 0.45;
        c.lineWidth = 1.2;
        c.stroke();
        c.globalAlpha = 1;
      }
      c.font = getTextFontString(it);
      c.fillStyle = strokeCol;
      c.textBaseline = "top";
      const align = it.align === "center" || it.align === "right" ? it.align : "left";
      c.textAlign = align;
      const drawX = align === "center" ? it.x + m.w / 2 : align === "right" ? it.x + m.w : it.x;
      m.lines.forEach((line, idx) => {
        const ly = it.y + idx * m.lineH;
        c.fillText(line, drawX, ly);
        if (it.underline && line.trim()) {
          const lw = c.measureText(line).width;
          const ux = align === "center" ? drawX - lw / 2 : align === "right" ? drawX - lw : drawX;
          const uy = ly + (it.size || 16) * 1.1;
          c.beginPath();
          c.moveTo(ux, uy); c.lineTo(ux + lw, uy);
          c.strokeStyle = strokeCol;
          c.lineWidth = Math.max(1, (it.size || 16) * 0.08);
          c.stroke();
        }
      });
      c.restore();
      return;
    }

    if (it.type === "node") {
      const r = it.r || 22;
      c.save();
      if (it.visited) {
        // Subtle emerald halo ring for Visited BFS/DFS/Dijkstra state
        c.beginPath();
        c.arc(it.cx, it.cy, r + 4.5, 0, Math.PI * 2);
        c.strokeStyle = pal.green;
        c.lineWidth = 2;
        c.globalAlpha = 0.72;
        c.stroke();
        c.globalAlpha = 1;
      }
      c.beginPath();
      c.arc(it.cx, it.cy, r, 0, Math.PI * 2);
      c.fillStyle = pal.nodeFill; c.fill();
      if (it.dupHighlight) {
        c.save();
        c.fillStyle = pal.amber;
        c.globalAlpha = 0.2;
        c.fill();
        c.restore();
      }
      c.strokeStyle = it.visited ? pal.green : strokeCol;
      c.lineWidth = it.width || 2.2;
      c.stroke();
      c.fillStyle = strokeCol;
      const lblStr = String(it.label ?? "").slice(0, 12);
      const fs = Math.max(9.5, Math.min(22, Math.round(r * (lblStr.length > 5 ? 0.44 : 0.6))));
      c.font = `600 ${fs}px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(lblStr, it.cx, it.cy + 0.5);

      if (it.visited) {
        // Solid green checkmark badge on top-right edge
        const bx = it.cx + r * 0.72, by = it.cy - r * 0.72;
        c.beginPath();
        c.arc(bx, by, 7.5, 0, Math.PI * 2);
        c.fillStyle = pal.green; c.fill();
        c.strokeStyle = pal.bg; c.lineWidth = 1.5; c.stroke();
        c.strokeStyle = "#ffffff"; c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(bx - 3, by + 0.2);
        c.lineTo(bx - 0.8, by + 2.6);
        c.lineTo(bx + 3.4, by - 2.4);
        c.stroke();
      }

      if (it.dist !== undefined && it.dist !== null && String(it.dist).trim() !== "") {
        const dTxt = `d=${String(it.dist).trim().slice(0, 6)}`;
        c.font = `700 10.5px Menlo, Monaco, Consolas, monospace`;
        const dw = Math.max(30, c.measureText(dTxt).width + 10);
        const dx = it.cx - dw / 2, dy = it.cy - r - 21;
        drawRoundedRectPath(c, dx, dy, dw, 17, 8);
        c.fillStyle = pal.nodeFill; c.fill();
        c.strokeStyle = pal.amber; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = pal.amber;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(dTxt, it.cx, dy + 8.8);
      }
      c.restore();
      return;
    }

    if (it.type === "array") {
      const vals = Array.isArray(it.values) ? it.values : ["", "", "", "", "", ""];
      const cw = it.cellW || 52, ch = it.cellH || 40;
      const totalW = cw * vals.length;
      const highlights = it.highlights || {};
      const baseIdx = it.indexBase === 1 ? 1 : 0;

      if (it.label) {
        c.fillStyle = pal.muted;
        c.font = `600 ${Math.max(10, Math.min(15, Math.round(ch * 0.32)))}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "right"; c.textBaseline = "middle";
        c.fillText(`${it.label} =`, it.x - 10, it.y + ch / 2);
      }

      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.fillStyle = pal.cellFill; c.fill();

      // Per-cell highlight tints (clipped cleanly to array rounded frame)
      c.save();
      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.clip();
      for (let i = 0; i < vals.length; i++) {
        const hk = highlights[i];
        if (hk && pal[hk]) {
          c.fillStyle = pal[hk];
          c.globalAlpha = 0.24;
          c.fillRect(it.x + i * cw, it.y, cw, ch);
        }
      }
      c.restore();

      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.strokeStyle = strokeCol; c.lineWidth = 1.8; c.stroke();

      const valFont = Math.max(11, Math.min(20, Math.round(Math.min(cw * 0.32, ch * 0.38))));
      for (let i = 0; i < vals.length; i++) {
        const cx = it.x + i * cw;
        if (i > 0) {
          c.beginPath(); c.moveTo(cx, it.y); c.lineTo(cx, it.y + ch);
          c.strokeStyle = strokeCol; c.lineWidth = 1.3; c.stroke();
        }
        if (vals[i] !== "") {
          c.fillStyle = strokeCol;
          c.font = `600 ${valFont}px Menlo, Monaco, Consolas, monospace`;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(vals[i]).slice(0, 7), cx + cw / 2, it.y + ch / 2 + 0.5);
        }
        c.fillStyle = pal.muted;
        c.font = `500 11px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "top";
        c.fillText(String(i + baseIdx), cx + cw / 2, it.y + ch + 5);
      }
      return;
    }

    if (it.type === "grid") {
      const rows = it.rows || 4, cols = it.cols || 4, cs = it.cellSize || 42;
      const w = cols * cs, h = rows * cs, cells = it.cells || {}, highlights = it.highlights || {};

      drawRoundedRectPath(c, it.x, it.y, w, h, 4);
      c.fillStyle = pal.cellFill; c.fill();

      // Per-cell highlight tints
      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 4);
      c.clip();
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const hk = highlights[`${r},${col}`];
          if (hk && pal[hk]) {
            c.fillStyle = pal[hk];
            c.globalAlpha = 0.26;
            c.fillRect(it.x + col * cs, it.y + r * cs, cs, cs);
          }
        }
      }
      c.restore();

      drawRoundedRectPath(c, it.x, it.y, w, h, 4);
      c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

      for (let r = 1; r < rows; r++) {
        c.beginPath(); c.moveTo(it.x, it.y + r * cs); c.lineTo(it.x + w, it.y + r * cs);
        c.lineWidth = 1.1; c.stroke();
      }
      for (let col = 1; col < cols; col++) {
        c.beginPath(); c.moveTo(it.x + col * cs, it.y); c.lineTo(it.x + col * cs, it.y + h);
        c.lineWidth = 1.1; c.stroke();
      }

      const valFont = Math.max(10, Math.min(18, Math.round(cs * 0.34)));
      c.fillStyle = strokeCol;
      c.font = `600 ${valFont}px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "middle";
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const v = cells[`${r},${col}`];
          if (v) c.fillText(String(v).slice(0, 5), it.x + col * cs + cs / 2, it.y + r * cs + cs / 2 + 0.5);
        }
      }

      const colLabels = Array.isArray(it.colLabels) ? it.colLabels : [];
      const rowLabels = Array.isArray(it.rowLabels) ? it.rowLabels : [];
      c.fillStyle = pal.muted;
      c.font = `600 11px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "bottom";
      for (let col = 0; col < cols; col++) {
        const lbl = colLabels[col] !== undefined && colLabels[col] !== "" ? colLabels[col] : String(col);
        c.fillText(String(lbl).slice(0, 4), it.x + col * cs + cs / 2, it.y - 5);
      }
      c.textAlign = "right"; c.textBaseline = "middle";
      for (let r = 0; r < rows; r++) {
        const lbl = rowLabels[r] !== undefined && rowLabels[r] !== "" ? rowLabels[r] : String(r);
        c.fillText(String(lbl).slice(0, 4), it.x - 7, it.y + r * cs + cs / 2);
      }
      return;
    }

    if (it.type === "linkedlist") {
      const vals = it.values || ["1", "2", "3"];
      const nw = it.nodeW || 62, nh = it.nodeH || 34, gap = it.gap || 26;
      const ptrW = Math.round(nw * 0.28), valW = nw - ptrW;

      c.fillStyle = pal.muted;
      c.font = `600 10.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "bottom";
      c.fillText("head", it.x + nw / 2, it.y - 5);

      const fs = Math.max(11, Math.min(18, Math.round(nh * 0.42)));
      for (let i = 0; i < vals.length; i++) {
        const nx = it.x + i * (nw + gap);
        drawRoundedRectPath(c, nx, it.y, nw, nh, 5);
        c.fillStyle = pal.cellFill; c.fill();
        c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

        c.beginPath(); c.moveTo(nx + valW, it.y); c.lineTo(nx + valW, it.y + nh);
        c.lineWidth = 1.2; c.stroke();

        c.fillStyle = strokeCol;
        c.font = `600 ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(vals[i]).slice(0, 5), nx + valW / 2, it.y + nh / 2 + 0.5);

        const dotX = nx + valW + ptrW / 2, midY = it.y + nh / 2;
        c.beginPath(); c.arc(dotX, midY, 2.5, 0, Math.PI * 2); c.fill();

        const isLast = i === vals.length - 1;
        if (!isLast || !it.cyclic) {
          const targetX = nx + nw + gap - 2;
          const fy = it.doubly && !isLast ? midY - 4 : midY;
          c.beginPath(); c.moveTo(dotX, fy); c.lineTo(targetX, fy);
          c.lineWidth = 1.5; c.stroke();
          drawArrowHead(c, dotX, fy, targetX, fy, 1.6);

          if (it.doubly && !isLast) {
            const by = midY + 5;
            c.beginPath(); c.moveTo(nx + nw + gap, by); c.lineTo(nx + nw + 2, by);
            c.lineWidth = 1.4; c.stroke();
            drawArrowHead(c, nx + nw + gap, by, nx + nw + 2, by, 1.5);
          }
        }
      }

      if (it.cyclic && vals.length >= 2) {
        const lastX = it.x + (vals.length - 1) * (nw + gap) + nw * 0.85;
        const targetNodeIdx = vals.length >= 3 ? 1 : 0;
        const backX = it.x + targetNodeIdx * (nw + gap) + nw / 2;
        const bottomY = it.y + nh + 20;
        c.strokeStyle = strokeCol; c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(lastX, it.y + nh);
        c.lineTo(lastX, bottomY);
        c.lineTo(backX, bottomY);
        c.lineTo(backX, it.y + nh + 2);
        c.stroke();
        drawArrowHead(c, backX, bottomY, backX, it.y + nh + 2, 1.6);
      } else {
        c.fillStyle = pal.muted;
        c.font = `600 11.5px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "left"; c.textBaseline = "middle";
        c.fillText("null", it.x + vals.length * (nw + gap) + 4, it.y + nh / 2 + 0.5);
      }
      return;
    }

    if (it.type === "btree") {
      const { pts, r, count } = getBTreePositions(it);
      const vals = it.values || Array.from({ length: count }, (_, i) => String(i + 1));
      const isGhost = (idx) => {
        const v = String(vals[idx] ?? "").trim();
        return !v || /^null$/i.test(v);
      };

      for (let i = 0; i < pts.length; i++) {
        [2 * i + 1, 2 * i + 2].forEach((child) => {
          if (child < pts.length) {
            const ghostEdge = isGhost(i) || isGhost(child);
            if (isExport && ghostEdge) return;
            const p1 = pts[i], p2 = pts[child];
            const ang = Math.atan2(p2.cy - p1.cy, p2.cx - p1.cx);
            c.save();
            c.strokeStyle = strokeCol;
            c.lineWidth = ghostEdge ? 1 : 1.6;
            if (ghostEdge) { c.globalAlpha = 0.2; c.setLineDash([3, 3]); }
            c.beginPath();
            c.moveTo(p1.cx + Math.cos(ang) * r, p1.cy + Math.sin(ang) * r);
            c.lineTo(p2.cx - Math.cos(ang) * r, p2.cy - Math.sin(ang) * r);
            c.stroke();
            c.restore();
          }
        });
      }

      const fs = Math.max(9.5, Math.min(18, Math.round(r * 0.65)));
      pts.forEach((p, idx) => {
        const ghost = isGhost(idx);
        if (isExport && ghost) return;
        c.save();
        c.beginPath(); c.arc(p.cx, p.cy, r, 0, Math.PI * 2);
        if (ghost) {
          c.globalAlpha = 0.24;
          c.setLineDash([3, 3]);
          c.strokeStyle = strokeCol; c.lineWidth = 1.2; c.stroke();
        } else {
          c.fillStyle = pal.nodeFill; c.fill();
          c.strokeStyle = strokeCol; c.lineWidth = 1.7; c.stroke();
          c.fillStyle = strokeCol;
          c.font = `600 ${fs}px Menlo, Monaco, Consolas, monospace`;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(vals[idx] ?? "").slice(0, 5), p.cx, p.cy + 0.5);
        }
        c.restore();
      });
      return;
    }

    if (it.type === "stack") {
      const vals = it.values || ["", "", "", ""];
      const sw = it.slotW || 74, sh = it.slotH || 32, totalH = vals.length * sh;

      c.fillStyle = pal.cellFill; c.fillRect(it.x, it.y, sw, totalH);
      c.strokeStyle = strokeCol; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(it.x, it.y); c.lineTo(it.x, it.y + totalH);
      c.lineTo(it.x + sw, it.y + totalH); c.lineTo(it.x + sw, it.y);
      c.stroke();

      const fs = Math.max(11, Math.min(17, Math.round(sh * 0.44)));
      for (let i = 0; i < vals.length; i++) {
        const sy = it.y + i * sh;
        if (i > 0) { c.beginPath(); c.moveTo(it.x, sy); c.lineTo(it.x + sw, sy); c.lineWidth = 1.1; c.stroke(); }
        if (vals[i]) {
          c.fillStyle = strokeCol; c.font = `600 ${fs}px Menlo, Monaco, Consolas, monospace`;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(vals[i]).slice(0, 8), it.x + sw / 2, sy + sh / 2 + 0.5);
        }
      }
      c.fillStyle = pal.muted; c.font = `600 10.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "bottom";
      c.fillText("STACK (top ↓)", it.x + sw / 2, it.y - 5);
      return;
    }

    if (it.type === "queue") {
      const vals = it.values || ["", "", "", ""];
      const sw = it.slotW || 54, sh = it.slotH || 38, totalW = vals.length * sw;

      c.fillStyle = pal.cellFill; c.fillRect(it.x, it.y, totalW, sh);
      c.strokeStyle = strokeCol; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(it.x, it.y); c.lineTo(it.x + totalW, it.y);
      c.moveTo(it.x, it.y + sh); c.lineTo(it.x + totalW, it.y + sh);
      c.stroke();

      const fs = Math.max(11, Math.min(17, Math.round(sh * 0.4)));
      for (let i = 0; i < vals.length; i++) {
        const sx = it.x + i * sw;
        if (i > 0) { c.beginPath(); c.moveTo(sx, it.y); c.lineTo(sx, it.y + sh); c.lineWidth = 1.1; c.stroke(); }
        if (vals[i]) {
          c.fillStyle = strokeCol; c.font = `600 ${fs}px Menlo, Monaco, Consolas, monospace`;
          c.textAlign = "center"; c.textBaseline = "middle";
          c.fillText(String(vals[i]).slice(0, 6), sx + sw / 2, it.y + sh / 2 + 0.5);
        }
      }
      c.fillStyle = pal.muted; c.font = `600 10.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "left"; c.textBaseline = "bottom"; c.fillText("front ←", it.x, it.y - 5);
      c.textAlign = "right"; c.fillText("← rear", it.x + totalW, it.y - 5);
      return;
    }

    if (it.type === "hashmap") {
      const rows = it.rows || [["k1", "v1"], ["k2", "v2"], ["", ""]];
      const kw = it.keyW || 76, vw = it.valW || 76, rh = it.rowH || 30;
      const totalW = kw + vw, totalH = (rows.length + 1) * rh;

      drawRoundedRectPath(c, it.x, it.y, totalW, totalH, 6);
      c.fillStyle = pal.cellFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

      c.fillStyle = pal.headFill; c.fillRect(it.x + 1, it.y + 1, totalW - 2, rh - 1);
      c.beginPath(); c.moveTo(it.x + kw, it.y); c.lineTo(it.x + kw, it.y + totalH); c.lineWidth = 1.2; c.stroke();

      c.fillStyle = pal.muted; c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("KEY", it.x + kw / 2, it.y + rh / 2 + 0.5);
      c.fillText("VAL", it.x + kw + vw / 2, it.y + rh / 2 + 0.5);

      const fs = Math.max(11, Math.min(16, Math.round(rh * 0.42)));
      for (let r = 0; r < rows.length; r++) {
        const ry = it.y + (r + 1) * rh;
        c.beginPath(); c.moveTo(it.x, ry); c.lineTo(it.x + totalW, ry); c.lineWidth = 1.1; c.strokeStyle = strokeCol; c.stroke();
        c.fillStyle = strokeCol; c.font = `500 ${fs}px Menlo, Monaco, Consolas, monospace`;
        if (rows[r][0]) c.fillText(String(rows[r][0]).slice(0, 9), it.x + kw / 2, ry + rh / 2 + 0.5);
        if (rows[r][1]) c.fillText(String(rows[r][1]).slice(0, 9), it.x + kw + vw / 2, ry + rh / 2 + 0.5);
      }
      return;
    }

    if (it.type === "pointer") {
      const sc = it.scale || 1;
      c.strokeStyle = strokeCol; c.lineWidth = 2 * sc;
      c.beginPath(); c.moveTo(it.x, it.y + 18 * sc); c.lineTo(it.x, it.y); c.stroke();
      drawArrowHead(c, it.x, it.y + 18 * sc, it.x, it.y, 2 * sc);

      const txt = getPointerDisplayText(it);
      c.font = `700 ${Math.round(11.5 * sc)}px Menlo, Monaco, Consolas, monospace`;
      const badgeW = Math.max(26 * sc, c.measureText(txt).width + 14 * sc);
      const badgeH = 22 * sc;
      drawRoundedRectPath(c, it.x - badgeW / 2, it.y + 20 * sc, badgeW, badgeH, 11 * sc);
      c.fillStyle = pal.nodeFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.6 * sc; c.stroke();

      c.fillStyle = strokeCol;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(txt, it.x, it.y + 31.5 * sc);
      return;
    }

    if (it.type === "window") {
      const w = Math.max(54, it.w || 170), h = Math.max(38, it.h || 72);
      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      c.fillStyle = strokeCol;
      c.globalAlpha = 0.12;
      c.fill();
      c.globalAlpha = 1;
      if (it.dashed) c.setLineDash([6, 4]);
      c.strokeStyle = strokeCol;
      c.lineWidth = 2;
      c.stroke();
      c.setLineDash([]);

      // Top metric pill (e.g. "sum = 0")
      const lbl = String(it.label || "window").slice(0, 22);
      c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
      const tw = Math.max(46, c.measureText(lbl).width + 14);
      const pillX = it.x + w / 2 - tw / 2, pillY = it.y - 10;
      drawRoundedRectPath(c, pillX, pillY, tw, 19, 9);
      c.fillStyle = pal.nodeFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.4; c.stroke();
      c.fillStyle = strokeCol; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(lbl, it.x + w / 2, pillY + 9.8);

      // Left / Right pointer badges ("L", "R")
      const lTag = String(it.leftTag ?? "L").slice(0, 4);
      const rTag = String(it.rightTag ?? "R").slice(0, 4);
      if (lTag) {
        const lw = Math.max(18, c.measureText(lTag).width + 8);
        drawRoundedRectPath(c, it.x - lw / 2, it.y + h - 9, lw, 18, 6);
        c.fillStyle = pal.nodeFill; c.fill();
        c.strokeStyle = strokeCol; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = strokeCol; c.fillText(lTag, it.x, it.y + h);
      }
      if (rTag) {
        const rw = Math.max(18, c.measureText(rTag).width + 8);
        drawRoundedRectPath(c, it.x + w - rw / 2, it.y + h - 9, rw, 18, 6);
        c.fillStyle = pal.nodeFill; c.fill();
        c.strokeStyle = strokeCol; c.lineWidth = 1.3; c.stroke();
        c.fillStyle = strokeCol; c.fillText(rTag, it.x + w, it.y + h);
      }
      c.restore();
      return;
    }

    if (it.type === "heap") {
      const { pts, r, w } = getHeapPositions(it);
      const vals = Array.isArray(it.values) ? it.values : [];
      const tagText = it.kind === "max" ? "MAX-HEAP" : "MIN-HEAP";

      c.save();
      c.font = `700 10.5px Menlo, Monaco, Consolas, monospace`;
      const bw = c.measureText(tagText).width + 14;
      drawRoundedRectPath(c, it.x + w / 2 - bw / 2, it.y, bw, 18, 9);
      c.fillStyle = pal.headFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.1; c.stroke();
      c.fillStyle = strokeCol; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(tagText, it.x + w / 2, it.y + 9.5);

      c.strokeStyle = strokeCol; c.lineWidth = 1.6;
      for (let i = 0; i < pts.length; i++) {
        [2 * i + 1, 2 * i + 2].forEach((chIdx) => {
          if (chIdx < pts.length) {
            const p1 = pts[i], p2 = pts[chIdx];
            const ang = Math.atan2(p2.cy - p1.cy, p2.cx - p1.cx);
            c.beginPath();
            c.moveTo(p1.cx + Math.cos(ang) * r, p1.cy + Math.sin(ang) * r);
            c.lineTo(p2.cx - Math.cos(ang) * r, p2.cy - Math.sin(ang) * r);
            c.stroke();
          }
        });
      }

      const fs = Math.max(9.5, Math.min(17, Math.round(r * 0.65)));
      pts.forEach((p, idx) => {
        c.beginPath(); c.arc(p.cx, p.cy, r, 0, Math.PI * 2);
        c.fillStyle = pal.nodeFill; c.fill();
        c.strokeStyle = strokeCol; c.lineWidth = idx === 0 ? 2.2 : 1.6; c.stroke();
        c.fillStyle = strokeCol;
        c.font = `700 ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(vals[idx] ?? "").slice(0, 5), p.cx, p.cy + 0.5);

        // Backing heap array index right beneath node
        c.fillStyle = pal.muted;
        c.font = `500 9.5px Menlo, Monaco, Consolas, monospace`;
        c.textBaseline = "top";
        c.fillText(`[${idx}]`, p.cx, p.cy + r + 2);
      });
      c.restore();
      return;
    }

    if (it.type === "adjlist") {
      const rows = Array.isArray(it.rows) ? it.rows : [["0", "1, 2"], ["1", "3"]];
      const kw = it.keyW || 48, lw = it.listW || 146, rh = it.rowH || 30, arrowGap = 26;
      const totalW = kw + arrowGap + lw, totalH = (rows.length + 1) * rh;

      c.save();
      drawRoundedRectPath(c, it.x, it.y, totalW, totalH, 6);
      c.fillStyle = pal.cellFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

      c.fillStyle = pal.headFill; c.fillRect(it.x + 1, it.y + 1, totalW - 2, rh - 1);
      c.fillStyle = pal.muted;
      c.font = `700 10.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText("NODE", it.x + kw / 2, it.y + rh / 2 + 0.5);
      c.fillText("NEIGHBORS", it.x + kw + arrowGap + lw / 2, it.y + rh / 2 + 0.5);

      const fs = Math.max(10.5, Math.min(15, Math.round(rh * 0.42)));
      for (let r = 0; r < rows.length; r++) {
        const ry = it.y + (r + 1) * rh;
        c.beginPath(); c.moveTo(it.x, ry); c.lineTo(it.x + totalW, ry);
        c.strokeStyle = strokeCol; c.lineWidth = 1; c.stroke();

        // Divider after node column
        c.beginPath(); c.moveTo(it.x + kw, ry); c.lineTo(it.x + kw, ry + rh);
        c.stroke();

        const midY = ry + rh / 2;
        c.fillStyle = strokeCol;
        c.font = `700 ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(rows[r][0] ?? "").slice(0, 6), it.x + kw / 2, midY + 0.5);

        // Arrow from node to neighbor list
        const ax1 = it.x + kw + 4, ax2 = it.x + kw + arrowGap - 4;
        c.beginPath(); c.moveTo(ax1, midY); c.lineTo(ax2, midY);
        c.lineWidth = 1.4; c.stroke();
        drawArrowHead(c, ax1, midY, ax2, midY, 1.4);

        c.font = `500 ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "left";
        const nbrTxt = rows[r][1] ? `[${String(rows[r][1]).slice(0, 22)}]` : "[]";
        c.fillText(nbrTxt, it.x + kw + arrowGap + 6, midY + 0.5);
      }
      c.restore();
      return;
    }

    if (it.type === "note") {
      const w = Math.max(120, it.w || 220), h = Math.max(76, it.h || 124);
      const headerH = 26;
      const bodySize = Math.max(10, Math.min(22, Number(it.fontSize) || 12.5));
      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      if (it.solid) {
        c.fillStyle = pal.nodeFill; c.fill();
        c.fillStyle = strokeCol; c.globalAlpha = 0.08; c.fill();
        c.globalAlpha = 1;
      } else {
        c.fillStyle = strokeCol; c.globalAlpha = 0.13; c.fill();
        c.globalAlpha = 1;
      }
      c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

      // Header strip
      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      c.clip();
      c.fillStyle = strokeCol; c.globalAlpha = it.solid ? 0.24 : 0.2;
      c.fillRect(it.x, it.y, w, headerH);
      c.globalAlpha = 1;
      c.beginPath(); c.moveTo(it.x, it.y + headerH); c.lineTo(it.x + w, it.y + headerH);
      c.strokeStyle = strokeCol; c.lineWidth = 1.1; c.stroke();

      c.fillStyle = strokeCol;
      c.font = `700 11.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(String(it.title || "Note").slice(0, 32), it.x + 10, it.y + headerH / 2 + 0.5);

      if (!(!isExport && editingItemId === it.id)) {
        const bodySpec = { text: it.text || "", size: bodySize, bold: false, font: it.font || "mono", maxWidth: Math.max(60, w - 20) };
        const m = measureTextBox(bodySpec, c);
        c.font = getTextFontString(bodySpec);
        c.textAlign = "left"; c.textBaseline = "top";
        m.lines.forEach((ln, idx) => {
          const ly = it.y + headerH + 8 + idx * m.lineH;
          if (ly + m.lineH > it.y + h - 4) return;
          const isChecked = /^☑\s*/.test(ln) || /^\[x\]\s*/i.test(ln);
          c.fillStyle = isChecked ? pal.muted : pal.ink;
          c.fillText(ln, it.x + 10, ly);
          if (isChecked) {
            const lw = c.measureText(ln).width;
            c.beginPath();
            c.moveTo(it.x + 26, ly + bodySize * 0.62);
            c.lineTo(it.x + 10 + lw, ly + bodySize * 0.62);
            c.strokeStyle = pal.muted; c.lineWidth = 1; c.stroke();
          }
        });
      }
      c.restore();
      c.restore();
      return;
    }

    if (it.type === "image") {
      const w = Math.max(40, it.w || 240), h = Math.max(40, it.h || 160);
      c.save();
      c.globalAlpha = typeof it.opacity === "number" ? it.opacity : 1;
      let img = imageCache.get(it.id);
      if ((!img || img._srcRef !== it.src) && it.src) {
        img = new Image();
        img._srcRef = it.src;
        img.onload = () => scheduleRender();
        img.src = it.src;
        imageCache.set(it.id, img);
      }
      drawRoundedRectPath(c, it.x, it.y, w, h, 6);
      c.save();
      c.clip();
      if (img && img.complete && img.naturalWidth > 0) {
        c.drawImage(img, it.x, it.y, w, h);
      } else {
        c.fillStyle = pal.cellFill;
        c.fillRect(it.x, it.y, w, h);
        c.fillStyle = pal.muted;
        c.font = "600 12px Menlo, Monaco, Consolas, monospace";
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText("Loading image...", it.x + w / 2, it.y + h / 2);
      }
      c.restore();
      if (it.border !== false) {
        drawRoundedRectPath(c, it.x, it.y, w, h, 6);
        c.strokeStyle = strokeCol; c.lineWidth = 1.4; c.stroke();
      }
      c.restore();
      return;
    }

    if (it.type === "bitmask") {
      const bits = Array.isArray(it.bits) ? it.bits : [0, 0, 0, 0, 1, 0, 1, 0];
      const cw = it.cellW || 36, ch = it.cellH || 36;
      const totalW = bits.length * cw;
      const decVal = bits.reduce((acc, b) => acc * 2 + (b ? 1 : 0), 0);
      const hexStr = "0x" + decVal.toString(16).toUpperCase();

      c.save();
      // Header readout: decimal & hex
      c.fillStyle = pal.muted;
      c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "left"; c.textBaseline = "bottom";
      c.fillText(`BITS (${bits.length})`, it.x, it.y - 5);
      c.textAlign = "right";
      c.fillStyle = strokeCol;
      c.fillText(`= ${decVal} (${hexStr})`, it.x + totalW, it.y - 5);

      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.fillStyle = pal.cellFill; c.fill();

      c.save();
      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.clip();
      for (let i = 0; i < bits.length; i++) {
        if (bits[i]) {
          c.fillStyle = pal.green;
          c.globalAlpha = 0.22;
          c.fillRect(it.x + i * cw, it.y, cw, ch);
        }
      }
      c.restore();

      drawRoundedRectPath(c, it.x, it.y, totalW, ch, 6);
      c.strokeStyle = strokeCol; c.lineWidth = 1.6; c.stroke();

      const fs = Math.max(11, Math.min(18, Math.round(ch * 0.44)));
      for (let i = 0; i < bits.length; i++) {
        const cx = it.x + i * cw;
        if (i > 0) {
          c.beginPath(); c.moveTo(cx, it.y); c.lineTo(cx, it.y + ch);
          c.strokeStyle = strokeCol; c.lineWidth = 1.1; c.stroke();
        }
        c.fillStyle = bits[i] ? pal.green : pal.muted;
        c.font = `700 ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(bits[i] ? "1" : "0", cx + cw / 2, it.y + ch / 2 + 0.5);

        const bitPos = bits.length - 1 - i;
        c.fillStyle = pal.muted;
        c.font = `500 10px Menlo, Monaco, Consolas, monospace`;
        c.textBaseline = "top";
        c.fillText(`b${bitPos}`, cx + cw / 2, it.y + ch + 5);
      }
      c.restore();
      return;
    }

    if (it.type === "codeblock") {
      const b = getItemBounds(it);
      const w = b.w, h = b.h;
      const headerH = 28;
      const fs = Math.max(10, Math.min(18, Number(it.fontSize) || 12));
      const lineH = Math.round(fs * 1.55);
      const lines = String(it.code || "").replace(/\r\n/g, "\n").split("\n");
      const activeLine = Number(it.activeLine) || 0;
      const hlCol = pal[it.highlightColor || "red"] || pal.red;
      const gutterW = 36;

      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      c.fillStyle = pal.nodeFill; c.fill();
      c.strokeStyle = activeLine > 0 ? hlCol : strokeCol;
      c.lineWidth = activeLine > 0 ? 1.8 : 1.5;
      c.stroke();

      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      c.clip();

      c.fillStyle = pal.headFill;
      c.fillRect(it.x, it.y, w, headerH);
      c.beginPath(); c.moveTo(it.x, it.y + headerH); c.lineTo(it.x + w, it.y + headerH);
      c.strokeStyle = pal.muted; c.globalAlpha = 0.25; c.lineWidth = 1; c.stroke();
      c.globalAlpha = 1;

      c.fillStyle = pal.ink;
      c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(String(it.title || "Code").slice(0, 26), it.x + 10, it.y + headerH / 2 + 0.5);

      if (activeLine > 0 && activeLine <= lines.length) {
        const badgeTxt = `▶ Line ${activeLine}`;
        c.font = `700 10.5px Menlo, Monaco, Consolas, monospace`;
        const bw = c.measureText(badgeTxt).width + 12;
        drawRoundedRectPath(c, it.x + w - bw - 8, it.y + 5, bw, 18, 9);
        c.fillStyle = hlCol; c.globalAlpha = 0.22; c.fill();
        c.globalAlpha = 1;
        c.strokeStyle = hlCol; c.lineWidth = 1; c.stroke();
        c.fillStyle = hlCol; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(badgeTxt, it.x + w - bw / 2 - 8, it.y + 14.5);
      }

      c.beginPath(); c.moveTo(it.x + gutterW, it.y + headerH); c.lineTo(it.x + gutterW, it.y + h);
      c.strokeStyle = pal.muted; c.globalAlpha = 0.2; c.lineWidth = 1; c.stroke();
      c.globalAlpha = 1;

      const maxChars = Math.max(14, Math.floor((w - gutterW - 14) / (fs * 0.62)));
      if (!(!isExport && editingItemId === it.id)) {
      for (let idx = 0; idx < lines.length; idx++) {
        const lineNum = idx + 1;
        const ly = it.y + headerH + 6 + idx * lineH;
        if (ly + lineH > it.y + h + 2) break;
        const isActive = lineNum === activeLine;

        if (isActive) {
          c.fillStyle = hlCol;
          c.globalAlpha = 0.24;
          c.fillRect(it.x, ly - 1, w, lineH);
          c.globalAlpha = 1;
          c.fillStyle = hlCol;
          c.fillRect(it.x, ly - 1, 3.5, lineH);
        }

        c.font = `${isActive ? "700" : "500"} ${Math.max(10, fs - 1)}px Menlo, Monaco, Consolas, monospace`;
        c.fillStyle = isActive ? hlCol : pal.muted;
        c.textAlign = "right"; c.textBaseline = "middle";
        c.fillText(isActive ? `▶${lineNum}` : String(lineNum), it.x + gutterW - 5, ly + lineH / 2);

        c.font = `${isActive ? "700" : "500"} ${fs}px Menlo, Monaco, Consolas, monospace`;
        c.fillStyle = isActive ? hlCol : pal.ink;
        c.textAlign = "left"; c.textBaseline = "middle";
        const txt = lines[idx].length > maxChars ? `${lines[idx].slice(0, maxChars - 1)}…` : lines[idx];
        c.fillText(txt, it.x + gutterW + 8, ly + lineH / 2);
      }
      }

      c.restore();
      c.restore();
      return;
    }

    if (it.type === "intervals") {
      const b = getItemBounds(it);
      const w = b.w, h = b.h;
      const bars = Array.isArray(it.intervals) && it.intervals.length > 0 ? it.intervals : [[1, 3], [2, 6], [8, 10]];
      const rowH = it.rowH || 28;
      const padX = 18;
      const axisY = it.y + h - 20;

      let minV = Infinity, maxV = -Infinity;
      bars.forEach(([s, e]) => {
        if (s < minV) minV = s;
        if (e > maxV) maxV = e;
      });
      if (!Number.isFinite(minV) || !Number.isFinite(maxV) || maxV <= minV) { minV = 0; maxV = 10; }
      const span = Math.max(1, maxV - minV);
      const mapX = (v) => it.x + padX + ((v - minV) / span) * (w - padX * 2);

      c.save();
      drawRoundedRectPath(c, it.x, it.y, w, h, 8);
      c.fillStyle = pal.cellFill; c.fill();
      c.strokeStyle = strokeCol; c.lineWidth = 1.5; c.stroke();

      c.fillStyle = pal.muted;
      c.font = `700 10.5px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "left"; c.textBaseline = "top";
      c.fillText(`INTERVALS (${bars.length})`, it.x + 10, it.y + 8);
      c.textAlign = "right";
      c.fillText(`[${minV} .. ${maxV}]`, it.x + w - 10, it.y + 8);

      const barCols = ["blue", "amber", "green", "purple", "red"];
      bars.forEach(([s, e], idx) => {
        const overlaps = bars.some(([s2, e2], j) => j !== idx && s <= e2 && s2 <= e);
        const colKey = overlaps ? "amber" : barCols[idx % barCols.length];
        const col = pal[colKey] || pal.green;
        const bx1 = mapX(s), bx2 = Math.max(bx1 + 22, mapX(e));
        const by = it.y + 30 + idx * rowH;

        drawRoundedRectPath(c, bx1, by, bx2 - bx1, rowH - 7, 6);
        c.fillStyle = col; c.globalAlpha = 0.24; c.fill();
        c.globalAlpha = 1;
        c.strokeStyle = col; c.lineWidth = 1.6; c.stroke();

        c.fillStyle = pal.ink;
        c.font = `700 11px Menlo, Monaco, Consolas, monospace`;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(`[${s},${e}]`, (bx1 + bx2) / 2, by + (rowH - 7) / 2 + 0.5);
      });

      c.beginPath();
      c.moveTo(it.x + padX, axisY);
      c.lineTo(it.x + w - padX, axisY);
      c.strokeStyle = pal.muted; c.lineWidth = 1.3; c.stroke();

      const ticks = 5;
      c.fillStyle = pal.muted;
      c.font = `500 10px Menlo, Monaco, Consolas, monospace`;
      c.textAlign = "center"; c.textBaseline = "top";
      for (let t = 0; t <= ticks; t++) {
        const val = Math.round(minV + (span * t) / ticks);
        const tx = mapX(val);
        c.beginPath(); c.moveTo(tx, axisY - 3); c.lineTo(tx, axisY + 3); c.stroke();
        c.fillText(String(val), tx, axisY + 4);
      }
      c.restore();
      return;
    }
  }

  function drawSelectionOverlays(c, pal) {
    if (editingItemId) return;
    const sel = getSelectedItems();
    if (sel.length === 0) return;

    c.save();
    const lw = 1.5 / zoom, pad = 6 / zoom, hr = 4.5 / zoom;

    if (sel.length > 1) {
      c.strokeStyle = pal.selStroke;
      c.globalAlpha = 0.45;
      c.lineWidth = 1 / zoom;
      for (const it of sel) {
        const b = getItemBounds(it);
        c.strokeRect(b.x - 2 / zoom, b.y - 2 / zoom, b.w + 4 / zoom, b.h + 4 / zoom);
      }
      c.globalAlpha = 1;
    }

    if (!(sel.length === 1 && (sel[0].type === "line" || sel[0].type === "arrow"))) {
      const gb = sel.length === 1 ? getItemBounds(sel[0]) : getGroupBounds(sel);
      c.strokeStyle = pal.selStroke;
      c.lineWidth = lw;
      c.setLineDash([5 / zoom, 4 / zoom]);
      c.strokeRect(gb.x - pad, gb.y - pad, gb.w + pad * 2, gb.h + pad * 2);
      c.setLineDash([]);
    }

    const handles = getSelectionHandlesForCurrent();
    for (const h of handles) {
      c.beginPath();
      if (h.kind === "circle") {
        c.arc(h.x, h.y, 5.5 / zoom, 0, Math.PI * 2);
        c.fillStyle = pal.selHandleFill; c.fill();
        c.strokeStyle = pal.selStroke; c.lineWidth = 1.8 / zoom; c.stroke();
      } else if (h.kind === "diamond") {
        const dr = 5.5 / zoom;
        c.moveTo(h.x, h.y - dr);
        c.lineTo(h.x + dr, h.y);
        c.lineTo(h.x, h.y + dr);
        c.lineTo(h.x - dr, h.y);
        c.closePath();
        c.fillStyle = pal.selHandleFill; c.fill();
        c.strokeStyle = pal.snapStroke; c.lineWidth = 1.8 / zoom; c.stroke();
      } else if (h.kind === "bar") {
        c.rect(h.x - 2.6 / zoom, h.y - 7 / zoom, 5.2 / zoom, 14 / zoom);
        c.fillStyle = pal.selHandleFill; c.fill();
        c.strokeStyle = pal.selStroke; c.lineWidth = 1.8 / zoom; c.stroke();
      } else {
        c.rect(h.x - hr, h.y - hr, hr * 2, hr * 2);
        c.fillStyle = pal.selHandleFill; c.fill();
        c.strokeStyle = pal.selStroke; c.lineWidth = 1.8 / zoom; c.stroke();
      }
    }
    c.restore();
  }

  function drawSnapHighlight(c, pal) {
    if (!snapPreview || !snapPreview.item) return;
    const box = getBindBox(snapPreview.item, snapPreview);
    c.save();
    c.strokeStyle = pal.snapStroke;
    c.lineWidth = 2.4 / zoom;
    c.setLineDash([4 / zoom, 3 / zoom]);
    if (box.kind === "ellipse") {
      c.beginPath();
      c.ellipse(box.cx, box.cy, box.rx + 4 / zoom, box.ry + 4 / zoom, 0, 0, Math.PI * 2);
      c.stroke();
    } else {
      c.strokeRect(box.x - 4 / zoom, box.y - 4 / zoom, box.w + 8 / zoom, box.h + 8 / zoom);
    }
    c.restore();
  }

  function drawMarqueeBox(c, pal) {
    if (!isMarqueeSelecting || !marqueeStart || !marqueeEnd) return;
    const x = Math.min(marqueeStart.x, marqueeEnd.x), y = Math.min(marqueeStart.y, marqueeEnd.y);
    const w = Math.abs(marqueeEnd.x - marqueeStart.x), h = Math.abs(marqueeEnd.y - marqueeStart.y);
    c.save();
    c.fillStyle = pal.selFill; c.strokeStyle = pal.selStroke; c.lineWidth = 1.2 / zoom;
    c.fillRect(x, y, w, h); c.strokeRect(x, y, w, h);
    c.restore();
  }

  function render() {
    if (!canvas || !ctx || isMinimized) return;
    const rect = canvasWrap.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    if (w < 10 || h < 10) return;

    const pal = palette();
    drawGridBackground(ctx, w, h, panX, panY, zoom, pal);

    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(zoom, zoom);

    for (const it of items) drawItem(ctx, it, pal, false);
    if (draftItem) drawItem(ctx, draftItem, pal, false);
    drawLockedBadges(ctx, pal);
    drawSnapHighlight(ctx, pal);
    drawSmartAlignGuides(ctx, pal);
    drawSelectionOverlays(ctx, pal);
    drawMarqueeBox(ctx, pal);
    drawEraserBrushPreview(ctx, pal);
    drawLaserTrail(ctx);

    ctx.restore();

    // Subtle live frame caption pill in top-left of canvas when caption is set
    const curCap = frames[activeFrameIndex] && frames[activeFrameIndex].caption;
    if (curCap && curCap.trim()) {
      ctx.save();
      const labelTxt = frames.length > 1 ? `F${activeFrameIndex + 1} · ${curCap.trim()}` : curCap.trim();
      ctx.font = '600 11.5px Menlo, Monaco, Consolas, monospace';
      const tw = Math.min(w - 28, ctx.measureText(labelTxt).width + 18);
      drawRoundedRectPath(ctx, 12, 12, tw, 24, 6);
      ctx.fillStyle = pal.nodeFill; ctx.globalAlpha = 0.9; ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pal.green; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = pal.ink; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(labelTxt.slice(0, 64), 21, 24.5);
      ctx.restore();
    }

    if (minimapOpen) renderMinimap();
  }

  // ---- v3.5.0: Excalidraw-Style Interactive Board Minimap ----
  function renderMinimap() {
    if (!minimapOpen || !minimapCanvas || !canvasWrap) return;
    const w = 196, h = 118;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (minimapCanvas.width !== Math.floor(w * dpr) || minimapCanvas.height !== Math.floor(h * dpr)) {
      minimapCanvas.width = Math.floor(w * dpr);
      minimapCanvas.height = Math.floor(h * dpr);
    }
    const mc = minimapCanvas.getContext("2d");
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pal = palette();
    mc.fillStyle = pal.bg;
    mc.fillRect(0, 0, w, h);

    const rect = canvasWrap.getBoundingClientRect();
    const vpX = -panX / zoom, vpY = -panY / zoom;
    const vpW = Math.max(100, rect.width / zoom), vpH = Math.max(80, rect.height / zoom);

    let ox, oy, scale;
    if (isDraggingMinimap && minimapDragState) {
      ox = minimapDragState.ox;
      oy = minimapDragState.oy;
      scale = minimapDragState.scale;
    } else {
      let minX = vpX, minY = vpY, maxX = vpX + vpW, maxY = vpY + vpH;
      if (items.length > 0) {
        const gb = getGroupBounds(items);
        minX = Math.min(minX, gb.x); minY = Math.min(minY, gb.y);
        maxX = Math.max(maxX, gb.x + gb.w); maxY = Math.max(maxY, gb.y + gb.h);
      }
      const padWorld = 80;
      minX -= padWorld; minY -= padWorld;
      maxX += padWorld; maxY += padWorld;

      const worldW = Math.max(160, maxX - minX);
      const worldH = Math.max(100, maxY - minY);
      scale = Math.min((w - 12) / worldW, (h - 12) / worldH);
      ox = (w - worldW * scale) / 2 - minX * scale;
      oy = (h - worldH * scale) / 2 - minY * scale;
      minimapState = { ox, oy, scale, w, h };
    }

    mc.save();
    mc.translate(ox, oy);
    mc.scale(scale, scale);
    for (const it of items) {
      drawItem(mc, it, pal, true);
    }
    mc.restore();

    const rx = vpX * scale + ox;
    const ry = vpY * scale + oy;
    const rw = Math.max(10, vpW * scale);
    const rh = Math.max(8, vpH * scale);
    mc.save();
    mc.fillStyle = pal.green;
    mc.globalAlpha = 0.14;
    mc.fillRect(rx, ry, rw, rh);
    mc.globalAlpha = 1;
    mc.strokeStyle = pal.green;
    mc.lineWidth = 1.6;
    mc.strokeRect(rx, ry, rw, rh);
    mc.restore();

    if (minimapMetaEl) {
      minimapMetaEl.textContent = `Board Map · ${items.length} item${items.length === 1 ? "" : "s"}`;
    }
  }

  function panCanvasFromMinimapClient(clientX, clientY) {
    const st = (isDraggingMinimap && minimapDragState) ? minimapDragState : minimapState;
    if (!minimapCanvas || !st || !canvasWrap) return;
    const mr = minimapCanvas.getBoundingClientRect();
    const mx = clientX - mr.left;
    const my = clientY - mr.top;
    const worldX = (mx - st.ox) / st.scale;
    const worldY = (my - st.oy) / st.scale;
    const wrapR = canvasWrap.getBoundingClientRect();
    panX = wrapR.width / 2 - worldX * zoom;
    panY = wrapR.height / 2 - worldY * zoom;
    render();
  }

  function toggleMinimap() {
    minimapOpen = !minimapOpen;
    if (minimapWrap) minimapWrap.hidden = !minimapOpen;
    if (minimapBtn) minimapBtn.classList.toggle("active", minimapOpen);
    if (minimapOpen) renderMinimap();
  }

  function scheduleRender() {
    if (renderRafId) return;
    renderRafId = requestAnimationFrame(() => {
      renderRafId = null;
      render();
    });
  }

  function drawLockedBadges(c, pal) {
    for (const it of items) {
      if (!it.locked) continue;
      const b = getItemBounds(it);
      c.save();
      const s = 1 / zoom;
      const bx = b.x + b.w - 5 * s, by = b.y - 5 * s;
      c.beginPath();
      c.arc(bx, by, 8.5 * s, 0, Math.PI * 2);
      c.fillStyle = pal.nodeFill; c.fill();
      c.strokeStyle = pal.muted; c.lineWidth = 1.2 * s; c.stroke();
      // Crisp vector padlock icon
      c.strokeStyle = pal.muted; c.fillStyle = pal.muted; c.lineWidth = 1.25 * s;
      c.beginPath();
      c.arc(bx, by - 1.4 * s, 2.3 * s, Math.PI, 0, false);
      c.stroke();
      c.fillRect(bx - 3.2 * s, by - 0.8 * s, 6.4 * s, 4.6 * s);
      c.restore();
    }
  }

  function drawEraserBrushPreview(c, pal) {
    if (activeTool !== "eraser" || eraserMode !== "spot" || !eraserCursorWorld) return;
    c.save();
    c.beginPath();
    c.arc(eraserCursorWorld.x, eraserCursorWorld.y, eraserSize, 0, Math.PI * 2);
    c.fillStyle = "rgba(239, 71, 67, 0.10)";
    c.fill();
    c.strokeStyle = pal.red;
    c.lineWidth = 1.4 / zoom;
    c.setLineDash([4 / zoom, 3 / zoom]);
    c.stroke();
    c.restore();
  }

  function getLaserRgba(colorKey, alpha, hueShift = 0) {
    if (colorKey === "rainbow") {
      return `hsla(${Math.round(hueShift % 360)}, 95%, 58%, ${alpha.toFixed(3)})`;
    }
    const rgbMap = {
      red: "239, 71, 67",
      green: "44, 187, 93",
      blue: "59, 130, 246",
      amber: "255, 192, 30",
      purple: "168, 85, 247",
      ink: "239, 71, 67"
    };
    return `rgba(${rgbMap[colorKey] || rgbMap.red}, ${alpha.toFixed(3)})`;
  }

  function drawLaserTrail(c) {
    const now = performance.now();
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";

    // Draw active & fading laser strokes (Trail comet OR iPad/Samsung Hold-to-Highlight)
    for (const st of laserStrokes) {
      const pts = st.pts;
      if (!pts || pts.length < 2) continue;
      const colKey = st.rainbow ? "rainbow" : st.color;

      if (st.mode === "hold") {
        // Hold-to-Highlight: stays 100% solid while drawing + 1.8s hold, then smoothly fades!
        const holdMs = Math.max(1200, st.fadeMs);
        const fadeOutMs = 650;
        let alpha = 1;
        if (st.finishedAt) {
          const sinceDone = now - st.finishedAt;
          if (sinceDone > holdMs) {
            alpha = Math.max(0, 1 - (sinceDone - holdMs) / fadeOutMs);
          }
        }
        if (alpha <= 0.01) continue;
        c.beginPath();
        c.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
          c.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
        }
        c.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        c.strokeStyle = getLaserRgba(colKey, alpha * 0.32, (now * 0.14));
        c.lineWidth = 11 / zoom;
        c.stroke();
        c.strokeStyle = getLaserRgba(colKey, alpha * 0.92, (now * 0.14) + 30);
        c.lineWidth = 3.6 / zoom;
        c.stroke();
      } else {
        // Trail (Comet): velocity-tapered multi-layer neon ribbon
        const maxAge = st.fadeMs || 1200;
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1], p1 = pts[i];
          const age = now - p1.t;
          if (age >= maxAge) continue;
          const life = Math.max(0, 1 - age / maxAge);
          const hue = (i * 8 + now * 0.18) % 360;
          c.beginPath();
          c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y);
          c.strokeStyle = getLaserRgba(colKey, life * 0.34, hue);
          c.lineWidth = (11 * life + 2.5) / zoom;
          c.stroke();
          c.beginPath();
          c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y);
          c.strokeStyle = `rgba(255, 255, 255, ${(life * 0.88).toFixed(3)})`;
          c.lineWidth = (3.2 * life + 0.8) / zoom;
          c.stroke();
        }
      }
    }

    // Pulsing spotlight dot tip (shown in Dot mode OR while actively pressing Laser)
    if (laserDotWorld && (isLasering || (activeTool === "laser" && laserMode === "dot"))) {
      const pulse = 1 + 0.22 * Math.sin(now * 0.012);
      const colKey = laserRainbow ? "rainbow" : activeColor;
      const hue = (now * 0.18) % 360;
      c.beginPath();
      c.arc(laserDotWorld.x, laserDotWorld.y, (13 * pulse) / zoom, 0, Math.PI * 2);
      c.fillStyle = getLaserRgba(colKey, 0.22, hue);
      c.fill();
      c.beginPath();
      c.arc(laserDotWorld.x, laserDotWorld.y, 5.2 / zoom, 0, Math.PI * 2);
      c.fillStyle = getLaserRgba(colKey, 0.95, hue);
      c.fill();
      c.beginPath();
      c.arc(laserDotWorld.x, laserDotWorld.y, 2.2 / zoom, 0, Math.PI * 2);
      c.fillStyle = "#ffffff";
      c.fill();
    }
    c.restore();
  }

  function clearLaser() {
    if (laserRafId) {
      cancelAnimationFrame(laserRafId);
      laserRafId = null;
    }
    isLasering = false;
    activeLaserStroke = null;
    laserDotWorld = null;
    laserStrokes = [];
  }

  function tickLaserLoop() {
    if (document.hidden || !isOpenState || isMinimized) {
      laserRafId = null;
      return;
    }
    const now = performance.now();
    const alive = [];
    for (const st of laserStrokes) {
      if (st.mode === "hold") {
        const holdMs = Math.max(1200, st.fadeMs);
        if (!st.finishedAt || (now - st.finishedAt) < holdMs + 680) alive.push(st);
      } else {
        const maxAge = st.fadeMs || 1200;
        st.pts = st.pts.filter((p) => now - p.t < maxAge);
        if (st.pts.length > 0 || st === activeLaserStroke) alive.push(st);
      }
    }
    laserStrokes = alive;
    render();
    if (laserStrokes.length > 0 || isLasering || (activeTool === "laser" && laserMode === "dot" && laserDotWorld)) {
      laserRafId = requestAnimationFrame(tickLaserLoop);
    } else {
      laserRafId = null;
    }
  }


  // =========================================================================
  // Hit Testing
  // =========================================================================
  function distToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function hitTestItem(it, x, y, tol = 10) {
    if (it.type === "pen" || it.type === "highlighter") {
      const pts = it.points || [];
      const pad = tol + (it.type === "highlighter" ? (it.width || 16) * 0.55 : (it.width || 2));
      if (pts.length === 1) return Math.hypot(x - pts[0][0], y - pts[0][1]) <= pad;
      for (let i = 1; i < pts.length; i++) {
        if (distToSegment(x, y, pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]) <= pad) return true;
      }
      return false;
    }
    if (it.type === "line" || it.type === "arrow") {
      const g = getConnectorGeometry(it);
      const pad = tol + (it.width || 2);
      if (g.mode === "curved") {
        let px = it.x1, py = it.y1;
        const steps = 16;
        for (let s = 1; s <= steps; s++) {
          const t = s / steps, mt = 1 - t;
          const nx = mt * mt * it.x1 + 2 * mt * t * g.cx + t * t * it.x2;
          const ny = mt * mt * it.y1 + 2 * mt * t * g.cy + t * t * it.y2;
          if (distToSegment(x, y, px, py, nx, ny) <= pad) return true;
          px = nx; py = ny;
        }
        return false;
      }
      if (g.mode === "elbow" && g.pts) {
        for (let i = 1; i < g.pts.length; i++) {
          if (distToSegment(x, y, g.pts[i - 1][0], g.pts[i - 1][1], g.pts[i][0], g.pts[i][1]) <= pad) return true;
        }
        return false;
      }
      return distToSegment(x, y, it.x1, it.y1, it.x2, it.y2) <= pad;
    }
    if (it.type === "circle") {
      const rx = Math.max(8, Math.abs(it.rx)), ry = Math.max(8, Math.abs(it.ry));
      return ((x - it.cx) ** 2) / ((rx + tol) ** 2) + ((y - it.cy) ** 2) / ((ry + tol) ** 2) <= 1;
    }
    if (it.type === "node") return Math.hypot(x - it.cx, y - it.cy) <= (it.r || 22) + tol;
    const b = getItemBounds(it);
    return x >= b.x - tol && x <= b.x + b.w + tol && y >= b.y - tol && y <= b.y + b.h + tol;
  }

  function findTopmostItemAt(wx, wy, screenTol = 9, includeLocked = false) {
    const tol = screenTol / zoom;
    for (let i = items.length - 1; i >= 0; i--) {
      if (!includeLocked && items[i].locked) continue;
      if (hitTestItem(items[i], wx, wy, tol)) return items[i];
    }
    return null;
  }

  // Exact polyline slicing around a circular eraser brush (cx, cy, r)
  function segmentCircleIntersections(x1, y1, x2, y2, cx, cy, r) {
    const dx = x2 - x1, dy = y2 - y1;
    const fx = x1 - cx, fy = y1 - cy;
    const a = dx * dx + dy * dy;
    if (a < 1e-6) return [];
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - r * r;
    const disc = b * b - 4 * a * c;
    if (disc < 0) return [];
    const sq = Math.sqrt(disc);
    const out = [];
    const t1 = (-b - sq) / (2 * a);
    const t2 = (-b + sq) / (2 * a);
    if (t1 > 0.001 && t1 < 0.999) out.push(t1);
    if (t2 > 0.001 && t2 < 0.999 && Math.abs(t2 - t1) > 0.001) out.push(t2);
    out.sort((u, v) => u - v);
    return out;
  }

  function slicePolylineByCircle(pts, cx, cy, r) {
    if (!Array.isArray(pts) || pts.length === 0) return { changed: false, segments: [] };
    if (pts.length === 1) {
      const inside = Math.hypot(pts[0][0] - cx, pts[0][1] - cy) <= r;
      return inside ? { changed: true, segments: [] } : { changed: false, segments: [pts] };
    }

    const rSq = r * r;
    const isInside = (x, y) => ((x - cx) * (x - cx) + (y - cy) * (y - cy)) <= rSq;
    let changed = false;
    const segments = [];
    let current = [];

    const pushPt = (x, y) => {
      const rx = Math.round(x * 10) / 10, ry = Math.round(y * 10) / 10;
      const last = current[current.length - 1];
      if (!last || Math.hypot(rx - last[0], ry - last[1]) > 0.5) current.push([rx, ry]);
    };

    const flush = () => {
      if (current.length >= 2) segments.push(current);
      current = [];
    };

    if (!isInside(pts[0][0], pts[0][1])) {
      pushPt(pts[0][0], pts[0][1]);
    } else {
      changed = true;
    }

    for (let i = 1; i < pts.length; i++) {
      const x1 = pts[i - 1][0], y1 = pts[i - 1][1];
      const x2 = pts[i][0], y2 = pts[i][1];
      const in1 = isInside(x1, y1), in2 = isInside(x2, y2);

      if (in1 && in2) {
        changed = true;
        flush();
        continue;
      }

      const ts = segmentCircleIntersections(x1, y1, x2, y2, cx, cy, r);
      if (!in1 && !in2 && ts.length < 2) {
        pushPt(x2, y2);
        continue;
      }

      changed = true;
      if (!in1 && in2) {
        if (ts.length > 0) pushPt(x1 + ts[0] * (x2 - x1), y1 + ts[0] * (y2 - y1));
        flush();
      } else if (in1 && !in2) {
        if (ts.length > 0) pushPt(x1 + ts[ts.length - 1] * (x2 - x1), y1 + ts[ts.length - 1] * (y2 - y1));
        pushPt(x2, y2);
      } else if (!in1 && !in2 && ts.length >= 2) {
        pushPt(x1 + ts[0] * (x2 - x1), y1 + ts[0] * (y2 - y1));
        flush();
        pushPt(x1 + ts[1] * (x2 - x1), y1 + ts[1] * (y2 - y1));
        pushPt(x2, y2);
      }
    }
    flush();
    return { changed, segments };
  }

  function spotEraseSingleStep(wx, wy) {
    const r = eraserSize;
    let modified = false;
    const nextItems = [];

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.locked) { nextItems.push(it); continue; }

      // Fast AABB bounding-box reject (eliminates 95% of untouched strokes/items in O(1)!)
      const b = getItemBounds(it);
      const pad = r + 14;
      if (wx < b.x - pad || wx > b.x + b.w + pad || wy < b.y - pad || wy > b.y + b.h + pad) {
        nextItems.push(it);
        continue;
      }

      // 1. Freehand Pen & Highlighter: vector-slice exact brushed region (in-place when unsplit)
      if (it.type === "pen" || it.type === "highlighter") {
        const effR = r + (it.type === "highlighter" ? (it.width || 16) * 0.25 : (it.width || 2) * 0.4);
        const res = slicePolylineByCircle(it.points || [], wx, wy, effR);
        if (res.changed) {
          if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
          modified = true;
          selectedIds.delete(it.id);
          if (res.segments.length === 1) {
            it.points = res.segments[0];
            nextItems.push(it);
          } else {
            res.segments.forEach((seg, idx) => {
              if (idx === 0) {
                it.points = seg;
                nextItems.push(it);
              } else {
                nextItems.push({ id: genId(), type: it.type, color: it.color, width: it.width, points: seg });
              }
            });
          }
          continue;
        }
        nextItems.push(it);
        continue;
      }

      // 2. Line / Arrow: clear weight if near badge, slice straight unbound line, or remove hit connector
      if (it.type === "line" || it.type === "arrow") {
        const g = getConnectorGeometry(it);
        if (it.weight && Math.hypot(wx - g.midX, wy - g.midY) <= r + 10) {
          if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
          delete it.weight;
          modified = true;
          nextItems.push(it);
          continue;
        }
        if ((!it.curve || it.curve === "straight") && !it.startBind && !it.endBind && distToSegment(wx, wy, it.x1, it.y1, it.x2, it.y2) <= r) {
          const res = slicePolylineByCircle([[it.x1, it.y1], [it.x2, it.y2]], wx, wy, r);
          if (res.changed) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            modified = true;
            selectedIds.delete(it.id);
            res.segments.forEach((seg, idx) => {
              if (Math.hypot(seg[1][0] - seg[0][0], seg[1][1] - seg[0][1]) < 6) return;
              const sub = { ...it, id: idx === 0 ? it.id : genId(), x1: seg[0][0], y1: seg[0][1], x2: seg[1][0], y2: seg[1][1] };
              if (idx === 0 && res.segments.length > 1 && it.type === "arrow") sub.type = "line";
              nextItems.push(sub);
            });
            continue;
          }
        } else if (hitTestItem(it, wx, wy, Math.max(6, r * 0.6))) {
          if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
          modified = true;
          selectedIds.delete(it.id);
          continue;
        }
        nextItems.push(it);
        continue;
      }

      // 3. Structured Templates: erase ONLY the clicked cell/node/slot value & tint!
      if (it.type === "array") {
        const cw = it.cellW || 52, ch = it.cellH || 40;
        if (wy >= it.y && wy <= it.y + ch) {
          const cIdx = Math.floor((wx - it.x) / cw);
          if (cIdx >= 0 && cIdx < (it.values || []).length) {
            if (it.values[cIdx] !== "" || (it.highlights && it.highlights[cIdx])) {
              if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
              it.values[cIdx] = "";
              if (it.highlights) delete it.highlights[cIdx];
              modified = true;
            }
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "bitmask") {
        const cw = it.cellW || 36, ch = it.cellH || 36;
        if (wy >= it.y && wy <= it.y + ch) {
          const bIdx = Math.floor((wx - it.x) / cw);
          if (bIdx >= 0 && bIdx < (it.bits || []).length && it.bits[bIdx]) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.bits[bIdx] = 0;
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "grid") {
        const cs = it.cellSize || 42;
        const col = Math.floor((wx - it.x) / cs), row = Math.floor((wy - it.y) / cs);
        if (row >= 0 && row < (it.rows || 4) && col >= 0 && col < (it.cols || 4)) {
          const key = `${row},${col}`;
          if ((it.cells && it.cells[key]) || (it.highlights && it.highlights[key])) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            if (it.cells) delete it.cells[key];
            if (it.highlights) delete it.highlights[key];
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "linkedlist") {
        const nw = it.nodeW || 62, nh = it.nodeH || 34, gap = it.gap || 26;
        if (wy >= it.y && wy <= it.y + nh) {
          const nIdx = Math.floor((wx - it.x) / (nw + gap));
          if (nIdx >= 0 && nIdx < (it.values || []).length && it.values[nIdx] !== "") {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.values[nIdx] = "";
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "btree" || it.type === "heap") {
        const { pts, r: nr } = it.type === "btree" ? getBTreePositions(it) : getHeapPositions(it);
        for (let k = 0; k < pts.length; k++) {
          if (Math.hypot(wx - pts[k].cx, wy - pts[k].cy) <= nr + 4 && it.values && it.values[k]) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.values[k] = "";
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "stack") {
        const sw = it.slotW || 74, sh = it.slotH || 32;
        if (wx >= it.x && wx <= it.x + sw) {
          const sIdx = Math.floor((wy - it.y) / sh);
          if (sIdx >= 0 && sIdx < (it.values || []).length && it.values[sIdx]) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.values[sIdx] = "";
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "queue") {
        const sw = it.slotW || 54, sh = it.slotH || 38;
        if (wy >= it.y && wy <= it.y + sh) {
          const sIdx = Math.floor((wx - it.x) / sw);
          if (sIdx >= 0 && sIdx < (it.values || []).length && it.values[sIdx]) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.values[sIdx] = "";
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      if (it.type === "hashmap" || it.type === "adjlist") {
        const kw = it.type === "hashmap" ? (it.keyW || 76) : (it.keyW || 48);
        const rw = it.type === "hashmap" ? (it.valW || 76) : (26 + (it.listW || 146));
        const rh = it.rowH || 30;
        const rIdx = Math.floor((wy - it.y) / rh) - 1;
        if (rIdx >= 0 && rIdx < (it.rows || []).length && wx >= it.x && wx <= it.x + kw + rw) {
          const col = wx - it.x < kw ? 0 : 1;
          if (it.rows[rIdx][col]) {
            if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
            it.rows[rIdx][col] = "";
            modified = true;
          }
        }
        nextItems.push(it);
        continue;
      }

      // 4. Standalone elements (text, node, rect, circle, pointer, window, note, image)
      if (hitTestItem(it, wx, wy, Math.max(4, r * 0.45))) {
        if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
        modified = true;
        selectedIds.delete(it.id);
        continue;
      }

      nextItems.push(it);
    }

    if (modified) items = nextItems;
    return modified;
  }

  function spotEraseAt(wx, wy) {
    if (spotEraseSingleStep(wx, wy)) {
      syncBoundConnectors();
      scheduleRender();
    }
  }

  function eraseAlongSegment(fromPt, toPt) {
    if (!fromPt || eraserMode !== "spot") {
      eraseAt(toPt.x, toPt.y);
      return;
    }
    const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
    const step = Math.max(6, eraserSize * 0.6);
    const count = Math.max(1, Math.min(12, Math.ceil(dist / step)));
    let anyChanged = false;
    for (let s = 1; s <= count; s++) {
      const t = s / count;
      if (spotEraseSingleStep(fromPt.x + (toPt.x - fromPt.x) * t, fromPt.y + (toPt.y - fromPt.y) * t)) {
        anyChanged = true;
      }
    }
    if (anyChanged) syncBoundConnectors();
    scheduleRender();
  }

  function eraseAt(wx, wy) {
    if (eraserMode === "spot") {
      spotEraseAt(wx, wy);
      return;
    }
    const hit = findTopmostItemAt(wx, wy, 10, false);
    if (hit) {
      if (!erasedAnyThisDrag) { pushUndoSnapshot(); erasedAnyThisDrag = true; }
      items = items.filter((it) => it.id !== hit.id);
      selectedIds.delete(hit.id);
      syncBoundConnectors();
      syncActiveFrameToStoreArray();
      computeNextNodeNum();
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    }
  }

  // =========================================================================
  // TRUE SEAMLESS INLINE TEXT EDITING + CENTERED CELL/NODE EDITING
  // =========================================================================
  function closeInlineEditor(commit) {
    if (!inlineEditor) return;
    const ed = inlineEditor;
    inlineEditor = null;
    editingItemId = null;
    const val = ed.el.value;
    ed.el.remove();
    if (commit && ed.onCommit) {
      ed.onCommit(val);
    } else {
      render();
    }
  }

  // 1. Seamless borderless Excalidraw-style inline canvas text editor (with Live "=" Calculator & DSA Shorthands!)
  function openSeamlessTextEditor(wx, wy, opts = {}) {
    closeInlineEditor(true);
    const size = opts.size || activeTextSize;
    const bold = opts.bold !== undefined ? opts.bold : activeTextBold;
    const italic = opts.italic !== undefined ? opts.italic : activeTextItalic;
    const underline = opts.underline !== undefined ? opts.underline : activeTextUnderline;
    const align = opts.align || activeTextAlign || "left";
    const fontKey = opts.font || activeTextFont;
    const colorKey = opts.color || activeColor;
    const maxW = typeof opts.maxWidth === "number" && opts.maxWidth >= 50 ? opts.maxWidth : 0;

    if (opts.itemId) editingItemId = opts.itemId;

    const pos = worldToWrapPx(wx, wy);
    const ta = document.createElement("textarea");
    ta.className = "lh-wb-text-live";
    ta.value = opts.initialValue || "";
    ta.placeholder = opts.placeholder || "Type text (try 2+2= or -->)...";
    ta.spellcheck = false;
    ta.style.left = `${Math.round(pos.x)}px`;
    ta.style.top = `${Math.round(pos.y)}px`;
    ta.style.color = resolveStrokeColor(colorKey);
    ta.style.fontSize = `${size * zoom}px`;
    ta.style.fontWeight = bold ? "700" : "500";
    ta.style.fontStyle = italic ? "italic" : "normal";
    ta.style.textDecoration = underline ? "underline" : "none";
    ta.style.textAlign = align;
    ta.style.fontFamily = getTextFontFamily({ font: fontKey });
    ta.style.lineHeight = "1.35";

    const autoResize = () => {
      const dummy = { text: ta.value || ta.placeholder || "W", size, bold, italic, font: fontKey, maxWidth: maxW || undefined };
      const m = measureTextBox(dummy);
      if (maxW > 0) {
        ta.style.width = `${Math.max(48, Math.round(maxW * zoom + 8))}px`;
        ta.style.whiteSpace = "pre-wrap";
      } else {
        ta.style.width = `${Math.max(70, Math.round(m.w * zoom + 26))}px`;
        ta.style.whiteSpace = "pre";
      }
      ta.style.height = "auto";
      const minH = Math.ceil(size * 1.35 * zoom);
      ta.style.height = `${Math.max(minH, ta.scrollHeight)}px`;
    };

    ta.addEventListener("input", autoResize);
    ta.addEventListener("pointerdown", (e) => e.stopPropagation());
    ta.addEventListener("mousedown", (e) => e.stopPropagation());
    ta.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        closeInlineEditor(true);
        return;
      }
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        closeInlineEditor(true);
        return;
      }
      // Live Math Evaluator: type "2+2" or "2^10" or "log2(1024)" and hit "=" -> auto-appends " = result"!
      if (e.key === "=" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const sPos = ta.selectionStart, ePos = ta.selectionEnd;
        if (sPos === ePos) {
          const before = ta.value.slice(0, sPos);
          const lineStart = before.lastIndexOf("\n") + 1;
          const curLine = before.slice(lineStart);
          const expr = extractTrailingMathExpr(curLine);
          if (expr) {
            const val = evalSafeMathExpr(expr);
            if (val !== null) {
              e.preventDefault();
              const padSpace = curLine.endsWith(" ") ? "" : " ";
              const ins = `${padSpace}= ${val}`;
              ta.value = before + ins + ta.value.slice(ePos);
              const nextCur = sPos + ins.length;
              ta.setSelectionRange(nextCur, nextCur);
              autoResize();
              return;
            }
          }
        }
      }
      // Live DSA Symbol Shorthands on Space (--> -> →, \inf -> ∞, [] -> ☐, etc.)
      if (e.key === " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const sPos = ta.selectionStart, ePos = ta.selectionEnd;
        if (sPos === ePos) {
          const before = ta.value.slice(0, sPos);
          const lineStart = before.lastIndexOf("\n") + 1;
          const curLine = before.slice(lineStart);
          if (curLine === "[]") {
            e.preventDefault();
            ta.value = ta.value.slice(0, lineStart) + "☐ " + ta.value.slice(ePos);
            ta.setSelectionRange(lineStart + 2, lineStart + 2);
            autoResize();
            return;
          }
          for (const [pat, sym] of TEXT_SHORTHANDS) {
            if (before.endsWith(pat)) {
              e.preventDefault();
              const cut = sPos - pat.length;
              ta.value = ta.value.slice(0, cut) + sym + " " + ta.value.slice(ePos);
              ta.setSelectionRange(cut + sym.length + 1, cut + sym.length + 1);
              autoResize();
              return;
            }
          }
        }
      }
    });
    ta.addEventListener("blur", () => closeInlineEditor(true));

    canvasWrap.appendChild(ta);
    inlineEditor = { el: ta, isLiveText: true, onCommit: opts.onCommit };
    autoResize();
    render();
    setTimeout(() => {
      ta.focus();
      if (opts.selectAll) ta.select();
      else ta.setSelectionRange(ta.value.length, ta.value.length);
    }, 8);
  }

  // 2. Centered in-cell / in-node inline editor (pinned right over the cell or node!)
  function openCellInlineEditor(worldCenterX, worldCenterY, worldBoxW, worldBoxH, initialValue, opts = {}) {
    closeInlineEditor(true);
    const pos = worldToWrapPx(worldCenterX, worldCenterY);
    const input = document.createElement("input");
    input.type = "text";
    input.className = "lh-wb-cell-live";
    input.value = initialValue || "";
    input.placeholder = opts.placeholder || "";
    input.spellcheck = false;

    const pxW = Math.max(54, Math.min(200, Math.round(worldBoxW * zoom)));
    const pxH = Math.max(26, Math.min(54, Math.round(worldBoxH * zoom)));
    input.style.left = `${Math.round(pos.x - pxW / 2)}px`;
    input.style.top = `${Math.round(pos.y - pxH / 2)}px`;
    input.style.width = `${pxW}px`;
    input.style.height = `${pxH}px`;
    input.style.color = resolveStrokeColor(opts.color || activeColor);
    input.style.fontSize = `${Math.max(11, Math.min(20, Math.round(13 * zoom)))}px`;

    input.addEventListener("pointerdown", (e) => e.stopPropagation());
    input.addEventListener("mousedown", (e) => e.stopPropagation());
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") {
        e.preventDefault();
        closeInlineEditor(false);
      } else if (e.key === "Enter") {
        e.preventDefault();
        closeInlineEditor(true);
      }
    });
    input.addEventListener("blur", () => closeInlineEditor(true));

    canvasWrap.appendChild(input);
    inlineEditor = { el: input, isLiveText: false, onCommit: opts.onCommit };
    setTimeout(() => { input.focus(); input.select(); }, 8);
  }

  function tryDoubleClickEdit(e) {
    const pt = screenToWorld(e.clientX, e.clientY);
    const it = findTopmostItemAt(pt.x, pt.y, 9);
    if (!it) {
      // Double-click empty canvas -> immediately start inline text typing (just like Excalidraw!)
      openSeamlessTextEditor(snapVal(pt.x), snapVal(pt.y), {
        initialValue: "",
        onCommit: (val) => {
          const trimmed = val.trim();
          if (!trimmed) { render(); return; }
          const newIt = {
            id: genId(), type: "text", color: activeColor,
            x: Math.round(snapVal(pt.x)), y: Math.round(snapVal(pt.y)),
            text: trimmed, size: activeTextSize, bold: activeTextBold, font: activeTextFont
          };
          pushUndoSnapshot();
          items.push(newIt);
          selectedIds = new Set([newIt.id]);
          renderPropsBar(); renderFrameBar(); render(); scheduleSave();
        }
      });
      return;
    }

    selectedIds = new Set([it.id]);
    renderPropsBar();
    render();

    if (it.type === "text") {
      openSeamlessTextEditor(it.x, it.y, {
        itemId: it.id,
        initialValue: it.text || "",
        size: it.size || 16,
        bold: Boolean(it.bold),
        italic: Boolean(it.italic),
        underline: Boolean(it.underline),
        align: it.align || "left",
        font: it.font || "mono",
        color: it.color,
        maxWidth: it.maxWidth,
        selectAll: false,
        onCommit: (val) => {
          const trimmed = val.trim();
          if (trimmed === (it.text || "").trim()) { render(); return; }
          pushUndoSnapshot();
          if (!trimmed) {
            items = items.filter((x) => x.id !== it.id);
            selectedIds.delete(it.id);
          } else {
            it.text = trimmed;
          }
          renderPropsBar(); renderFrameBar(); render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "line" || it.type === "arrow") {
      const g = getConnectorGeometry(it);
      openCellInlineEditor(g.midX, g.midY, 64, 26, it.weight ?? "", {
        color: it.color, placeholder: "wt",
        onCommit: (val) => {
          pushUndoSnapshot();
          const v = val.trim().slice(0, 6);
          if (v) it.weight = v; else delete it.weight;
          render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "node") {
      openCellInlineEditor(it.cx, it.cy, (it.r || 22) * 2.2, 28, it.label || "", {
        color: it.color, placeholder: "val",
        onCommit: (val) => {
          pushUndoSnapshot();
          it.label = val.trim().slice(0, 8) || it.label;
          computeNextNodeNum();
          render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "pointer") {
      const sc = it.scale || 1;
      openCellInlineEditor(it.x, it.y + 31 * sc, 56, 26, it.label || "", {
        color: it.color, placeholder: "ptr",
        onCommit: (val) => {
          pushUndoSnapshot();
          it.label = val.trim().slice(0, 8) || it.label;
          render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "array") {
      const cw = it.cellW || 52, ch = it.cellH || 40;
      const cellIdx = Math.floor((pt.x - it.x) / cw);
      if (cellIdx >= 0 && cellIdx < (it.values || []).length) {
        openCellInlineEditor(it.x + cellIdx * cw + cw / 2, it.y + ch / 2, cw, ch, it.values[cellIdx] || "", {
          color: it.color, placeholder: `[${cellIdx}]`,
          onCommit: (val) => {
            pushUndoSnapshot();
            it.values[cellIdx] = val.trim().slice(0, 8);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "grid") {
      const cs = it.cellSize || 42;
      const col = Math.floor((pt.x - it.x) / cs), row = Math.floor((pt.y - it.y) / cs);
      if (row >= 0 && row < (it.rows || 4) && col >= 0 && col < (it.cols || 4)) {
        if (!it.cells) it.cells = {};
        const key = `${row},${col}`;
        openCellInlineEditor(it.x + col * cs + cs / 2, it.y + row * cs + cs / 2, cs, cs, it.cells[key] || "", {
          color: it.color, placeholder: `${row},${col}`,
          onCommit: (val) => {
            pushUndoSnapshot();
            const v = val.trim().slice(0, 6);
            if (v) it.cells[key] = v; else delete it.cells[key];
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "linkedlist") {
      const nw = it.nodeW || 62, nh = it.nodeH || 34, gap = it.gap || 26;
      const nIdx = Math.floor((pt.x - it.x) / (nw + gap));
      if (nIdx >= 0 && nIdx < (it.values || []).length) {
        const nx = it.x + nIdx * (nw + gap);
        openCellInlineEditor(nx + nw * 0.38, it.y + nh / 2, nw * 0.85, nh, it.values[nIdx] || "", {
          color: it.color, placeholder: "val",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.values[nIdx] = val.trim().slice(0, 6);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "btree") {
      const { pts, r, count } = getBTreePositions(it);
      for (let i = 0; i < pts.length; i++) {
        if (Math.hypot(pt.x - pts[i].cx, pt.y - pts[i].cy) <= r + 4) {
          if (!Array.isArray(it.values)) it.values = Array.from({ length: count }, (_, k) => String(k + 1));
          openCellInlineEditor(pts[i].cx, pts[i].cy, r * 2.2, 26, it.values[i] || "", {
            color: it.color, placeholder: "val",
            onCommit: (val) => {
              pushUndoSnapshot();
              it.values[i] = val.trim().slice(0, 6);
              render(); scheduleSave();
            }
          });
          return;
        }
      }
      return;
    }

    if (it.type === "stack") {
      const sw = it.slotW || 74, sh = it.slotH || 32;
      const sIdx = Math.floor((pt.y - it.y) / sh);
      if (sIdx >= 0 && sIdx < (it.values || []).length) {
        openCellInlineEditor(it.x + sw / 2, it.y + sIdx * sh + sh / 2, sw, sh, it.values[sIdx] || "", {
          color: it.color, placeholder: "val",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.values[sIdx] = val.trim().slice(0, 8);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "queue") {
      const sw = it.slotW || 54, sh = it.slotH || 38;
      const sIdx = Math.floor((pt.x - it.x) / sw);
      if (sIdx >= 0 && sIdx < (it.values || []).length) {
        openCellInlineEditor(it.x + sIdx * sw + sw / 2, it.y + sh / 2, sw, sh, it.values[sIdx] || "", {
          color: it.color, placeholder: "val",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.values[sIdx] = val.trim().slice(0, 6);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "hashmap") {
      const kw = it.keyW || 76, vw = it.valW || 76, rh = it.rowH || 30;
      const rIdx = Math.floor((pt.y - it.y) / rh) - 1;
      const col = pt.x - it.x < kw ? 0 : 1;
      if (rIdx >= 0 && rIdx < (it.rows || []).length) {
        const cx = col === 0 ? it.x + kw / 2 : it.x + kw + vw / 2;
        const cy = it.y + (rIdx + 1) * rh + rh / 2;
        openCellInlineEditor(cx, cy, col === 0 ? kw : vw, rh, it.rows[rIdx][col] || "", {
          color: it.color, placeholder: col === 0 ? "Key" : "Val",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.rows[rIdx][col] = val.trim().slice(0, 10);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "window") {
      const w = Math.max(54, it.w || 170);
      openCellInlineEditor(it.x + w / 2, it.y, Math.min(180, w), 28, it.label || "", {
        color: it.color, placeholder: "sum = 0",
        onCommit: (val) => {
          pushUndoSnapshot();
          it.label = val.trim().slice(0, 22) || "window";
          render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "heap") {
      const { pts, r } = getHeapPositions(it);
      for (let i = 0; i < pts.length; i++) {
        if (Math.hypot(pt.x - pts[i].cx, pt.y - pts[i].cy) <= r + 4) {
          openCellInlineEditor(pts[i].cx, pts[i].cy, r * 2.2, 26, it.values[i] || "", {
            color: it.color, placeholder: "val",
            onCommit: (val) => {
              pushUndoSnapshot();
              it.values[i] = val.trim().slice(0, 6);
              render(); scheduleSave();
            }
          });
          return;
        }
      }
      return;
    }

    if (it.type === "adjlist") {
      const kw = it.keyW || 48, lw = it.listW || 146, rh = it.rowH || 30, gap = 26;
      const rIdx = Math.floor((pt.y - it.y) / rh) - 1;
      if (rIdx >= 0 && rIdx < (it.rows || []).length) {
        const isKey = pt.x - it.x < kw;
        const cx = isKey ? it.x + kw / 2 : it.x + kw + gap + lw / 2;
        const cy = it.y + (rIdx + 1) * rh + rh / 2;
        openCellInlineEditor(cx, cy, isKey ? kw : lw, rh, it.rows[rIdx][isKey ? 0 : 1] || "", {
          color: it.color, placeholder: isKey ? "u" : "v1, v2",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.rows[rIdx][isKey ? 0 : 1] = val.trim().slice(0, isKey ? 6 : 24);
            render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "rect") {
      const b = getItemBounds(it);
      openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, Math.min(200, Math.max(80, b.w - 16)), 28, it.label || "", {
        color: it.color, placeholder: "Shape text...",
        onCommit: (val) => {
          pushUndoSnapshot();
          const v = val.trim().slice(0, 60);
          if (v) it.label = v; else delete it.label;
          render(); scheduleSave();
        }
      });
      return;
    }

    if (it.type === "codeblock") {
      const b = getItemBounds(it);
      if (pt.y <= it.y + 28) {
        openCellInlineEditor(it.x + b.w / 2, it.y + 14, b.w - 24, 24, it.title || "Code", {
          color: it.color, placeholder: "Code Title",
          onCommit: (val) => { pushUndoSnapshot(); it.title = val.trim().slice(0, 28) || "Code"; render(); scheduleSave(); }
        });
      } else {
        openSeamlessTextEditor(it.x + 12, it.y + 34, {
          itemId: it.id,
          initialValue: it.code || "",
          size: Number(it.fontSize) || 12,
          bold: false,
          font: "mono",
          color: "ink",
          maxWidth: Math.max(180, b.w - 24),
          onCommit: (val) => {
            pushUndoSnapshot();
            it.code = val.replace(/\r\n/g, "\n");
            const maxL = it.code.split("\n").length;
            if ((it.activeLine || 0) > maxL) it.activeLine = maxL;
            renderPropsBar(); render(); scheduleSave();
          }
        });
      }
      return;
    }

    if (it.type === "intervals") {
      const b = getItemBounds(it);
      const curStr = (it.intervals || []).map(([s, e]) => `[${s},${e}]`).join(", ");
      openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 200, 30, curStr, {
        color: it.color, placeholder: "[1,3], [2,6], [8,10]",
        onCommit: (val) => {
          const parsed = [];
          const re = /\[?\s*(-?\d+)\s*,\s*(-?\d+)\s*\]?/g;
          let m;
          while ((m = re.exec(val)) !== null && parsed.length < 12) {
            const a = Number(m[1]), bNum = Number(m[2]);
            parsed.push(a <= bNum ? [a, bNum] : [bNum, a]);
          }
          if (parsed.length > 0) {
            pushUndoSnapshot();
            it.intervals = parsed;
            renderPropsBar(); render(); scheduleSave();
          }
        }
      });
      return;
    }

    if (it.type === "bitmask") {
      const cw = it.cellW || 36, ch = it.cellH || 36;
      const bIdx = Math.floor((pt.x - it.x) / cw);
      if (bIdx >= 0 && bIdx < (it.bits || []).length && pt.y >= it.y && pt.y <= it.y + ch) {
        pushUndoSnapshot();
        it.bits[bIdx] = it.bits[bIdx] ? 0 : 1;
        render(); scheduleSave();
      }
      return;
    }

    if (it.type === "note") {
      const w = Math.max(120, it.w || 220);
      if (pt.y <= it.y + 28) {
        openCellInlineEditor(it.x + w / 2, it.y + 13, w - 16, 24, it.title || "", {
          color: it.color, placeholder: "Note Title",
          onCommit: (val) => {
            pushUndoSnapshot();
            it.title = val.trim().slice(0, 32) || "Note";
            render(); scheduleSave();
          }
        });
      } else {
        openSeamlessTextEditor(it.x + 10, it.y + 34, {
          itemId: it.id,
          initialValue: it.text || "",
          size: Number(it.fontSize) || 12.5,
          bold: false,
          italic: false,
          underline: false,
          align: "left",
          font: it.font || "mono",
          color: "ink",
          maxWidth: Math.max(80, w - 20),
          onCommit: (val) => {
            pushUndoSnapshot();
            it.text = val.trim();
            render(); scheduleSave();
          }
        });
      }
    }
  }

  // =========================================================================
  // Copy / Duplicate / Delete / Layering / Multi-Select Alignment
  // =========================================================================
  function wrapLongText(raw, maxChars = 48) {
    const out = [];
    String(raw || "").replace(/\r\n/g, "\n").split("\n").forEach((para) => {
      if (para.length <= maxChars) { out.push(para); return; }
      const words = para.split(/\s+/);
      let line = "";
      for (const w of words) {
        if (!line) line = w;
        else if (line.length + 1 + w.length <= maxChars) line += " " + w;
        else { out.push(line); line = w; }
      }
      if (line) out.push(line);
    });
    return out.slice(0, 14).join("\n");
  }

  function insertTextOrArrayAt(rawText, wx, wy) {
    const cleaned = String(rawText || "").trim();
    if (!cleaned) return;

    const arrMatch = cleaned.match(/^(?:([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*)?\[([^\[\]\n]{1,120})\]$/);
    if (arrMatch) {
      const vals = arrMatch[2].split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter((s) => s.length > 0 && s.length <= 10);
      if (vals.length >= 2 && vals.length <= 12) {
        const cellW = 50, cellH = 38;
        const it = {
          id: genId(), type: "array", color: activeColor, width: 2,
          x: Math.round(snapVal(wx - (vals.length * cellW) / 2)),
          y: Math.round(snapVal(wy - cellH / 2)),
          cellW, cellH, label: arrMatch[1] || "", values: vals
        };
        pushUndoSnapshot();
        items.push(it);
        selectedIds = new Set([it.id]);
        setActiveTool("select", true);
        renderPropsBar(); renderFrameBar(); render(); scheduleSave();
        return;
      }
    }

    const it = {
      id: genId(), type: "text", color: activeColor,
      x: Math.round(snapVal(wx)), y: Math.round(snapVal(wy)),
      text: cleaned.slice(0, 1200),
      size: activeTextSize, bold: activeTextBold, italic: activeTextItalic,
      underline: activeTextUnderline, align: activeTextAlign, font: activeTextFont, bgPill: activeTextBg
    };
    if (cleaned.length > 42 && !cleaned.includes("\n")) it.maxWidth = 340;
    pushUndoSnapshot();
    items.push(it);
    selectedIds = new Set([it.id]);
    setActiveTool("select", true);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
  }

  function itemToCopyableText(it) {
    if (!it) return "";
    if (it.type === "text") return it.text || "";
    if (it.type === "node" || it.type === "pointer") return String(it.label || "");
    if (it.type === "array") {
      const body = `[${(it.values || []).join(", ")}]`;
      return it.label ? `${it.label} = ${body}` : body;
    }
    if (it.type === "linkedlist") return `${(it.values || []).join(" -> ")} -> null`;
    if (it.type === "stack" || it.type === "queue") return `[${(it.values || []).filter(Boolean).join(", ")}]`;
    if (it.type === "hashmap") return (it.rows || []).filter((r) => r[0] || r[1]).map((r) => `${r[0]}: ${r[1]}`).join("\n");
    if (it.type === "adjlist") return (it.rows || []).map((r) => `${r[0]} -> [${r[1] || ""}]`).join("\n");
    if (it.type === "heap") return `${it.kind === "max" ? "maxHeap" : "minHeap"} = [${(it.values || []).join(", ")}]`;
    if (it.type === "window") return String(it.label || "");
    if (it.type === "note") return `${it.title || "Note"}\n${it.text || ""}`.trim();
    if (it.type === "bitmask") return (it.bits || []).join("");
    if (it.type === "codeblock") return it.code || "";
    if (it.type === "intervals") return `[${(it.intervals || []).map(([s, e]) => `[${s},${e}]`).join(", ")}]`;
    if (it.type === "rect" && it.label) return it.label;
    return "";
  }

  function cloneGroupWithRemappedBindings(srcList, dx, dy) {
    const idMap = new Map();
    const clones = srcList.map((orig) => {
      const c = cloneData(orig);
      const newId = genId();
      idMap.set(orig.id, newId);
      c.id = newId;
      return c;
    });
    for (const c of clones) {
      if (c.startBind) {
        if (idMap.has(c.startBind.id)) c.startBind.id = idMap.get(c.startBind.id);
        else delete c.startBind;
      }
      if (c.endBind) {
        if (idMap.has(c.endBind.id)) c.endBind.id = idMap.get(c.endBind.id);
        else delete c.endBind;
      }
      translateItem(c, dx, dy);
    }
    return clones;
  }

  async function copySelectedItems() {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    clipboardItems = cloneData(sel);
    const txt = sel.map(itemToCopyableText).filter(Boolean).join("\n");
    if (txt && navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(txt); } catch (_) {}
    }
    setSaveStatus(sel.length > 1 ? `Copied ${sel.length}` : "Copied");
    setTimeout(() => setSaveStatus("Saved"), 1200);
  }

  function duplicateSelectedItems() {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    const clones = cloneGroupWithRemappedBindings(sel, 26, 26);
    pushUndoSnapshot();
    items.push(...clones);
    syncBoundConnectors();
    selectedIds = new Set(clones.map((c) => c.id));
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
  }

  function deleteSelectedItems() {
    if (selectedIds.size === 0) return;
    pushUndoSnapshot();
    items = items.filter((it) => !selectedIds.has(it.id));
    selectedIds.clear();
    syncBoundConnectors();
    syncActiveFrameToStoreArray();
    computeNextNodeNum();
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
  }

  function reorderSelection(toFront) {
    if (selectedIds.size === 0) return;
    pushUndoSnapshot();
    const sel = items.filter((it) => selectedIds.has(it.id));
    const rest = items.filter((it) => !selectedIds.has(it.id));
    items = toFront ? [...rest, ...sel] : [...sel, ...rest];
    syncActiveFrameToStoreArray();
    render();
    scheduleSave();
  }

  function alignSelected(axis) {
    const sel = getSelectedItems();
    if (sel.length < 2) return;
    pushUndoSnapshot();
    if (axis === "left") {
      const minX = Math.min(...sel.map((it) => getItemBounds(it).x));
      sel.forEach((it) => translateItem(it, minX - getItemBounds(it).x, 0));
    } else if (axis === "top") {
      const minY = Math.min(...sel.map((it) => getItemBounds(it).y));
      sel.forEach((it) => translateItem(it, 0, minY - getItemBounds(it).y));
    } else if (axis === "distH" && sel.length >= 3) {
      const sorted = [...sel].sort((a, b) => getItemBounds(a).x - getItemBounds(b).x);
      const firstX = getItemBounds(sorted[0]).x;
      const lastB = getItemBounds(sorted[sorted.length - 1]);
      const span = lastB.x - firstX;
      const step = span / (sorted.length - 1);
      sorted.forEach((it, idx) => {
        if (idx === 0 || idx === sorted.length - 1) return;
        const targetX = firstX + idx * step;
        translateItem(it, targetX - getItemBounds(it).x, 0);
      });
    }
    syncBoundConnectors();
    render();
    scheduleSave();
  }

  // Spawn a connected child or neighbor node from a selected Node!
  function spawnConnectedNodeFrom(parentNode, directed) {
    // Count how many existing edges start from this parentNode to fan children left/right cleanly
    const outCount = items.filter((x) => (x.type === "line" || x.type === "arrow") && x.startBind && x.startBind.id === parentNode.id).length;
    const dx = directed ? 112 : (outCount % 2 === 0 ? -68 : 68) + Math.floor(outCount / 2) * 36;
    const dy = directed ? (outCount % 2 === 0 ? 0 : 66) : 84;
    const r = parentNode.r || 22;

    const childNode = {
      id: genId("n"),
      type: "node",
      color: parentNode.color || activeColor,
      width: parentNode.width || 2.2,
      cx: Math.round(snapVal(parentNode.cx + dx)),
      cy: Math.round(snapVal(parentNode.cy + dy)),
      r,
      label: String(nextNodeNum++)
    };

    const edge = {
      id: genId("e"),
      type: directed ? "arrow" : "line",
      color: parentNode.color || activeColor,
      width: 1.8,
      x1: parentNode.cx, y1: parentNode.cy,
      x2: childNode.cx, y2: childNode.cy,
      startBind: { id: parentNode.id },
      endBind: { id: childNode.id }
    };

    pushUndoSnapshot();
    items.push(edge, childNode);
    syncBoundConnectors();
    selectedIds = new Set([childNode.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
  }

  // =========================================================================
  // DSA 1-Click Templates + Example 1 Auto-Generated Tree & Graph
  // =========================================================================
  function insertStampItems(list) {
    closeInlineEditor(true);
    closeTemplateMenu();
    pushUndoSnapshot();
    items.push(...list);
    syncBoundConnectors();
    selectedIds = new Set(list.map((x) => x.id));
    setActiveTool("select", true);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
  }

  // ---- Interactive Array & Sliding-Window Stepper (Auto-Duplicate Frame + Advance L/R + Recalc Sum!) ----
  function stepArrayWindow(arrItem, which) {
    if (!arrItem || arrItem.type !== "array") return;
    const vals = Array.isArray(arrItem.values) ? arrItem.values : [];
    const n = vals.length;
    if (n === 0) return;

    const cw = arrItem.cellW || 52, ch = arrItem.cellH || 40;
    const arrBottom = arrItem.y + ch;

    const findMatchingPointers = (list, targetArr) => {
      const tw = targetArr.cellW || 52, th = targetArr.cellH || 40;
      const totalW = (targetArr.values || []).length * tw;
      const nearPtrs = list.filter((it) =>
        it.type === "pointer" &&
        it.x >= targetArr.x - tw &&
        it.x <= targetArr.x + totalW + tw &&
        it.y >= targetArr.y + th - 6 &&
        it.y <= targetArr.y + th + 95
      );
      let lPtr = nearPtrs.find((p) => /^(?:L|l|left|i)$/i.test(String(p.label || "").trim())) || null;
      let rPtr = nearPtrs.find((p) => p !== lPtr && /^(?:R|r|right|j)$/i.test(String(p.label || "").trim())) || null;
      return { lPtr, rPtr };
    };

    const findOverlappingWindow = (list, targetArr) => {
      const tw = targetArr.cellW || 52, th = targetArr.cellH || 40;
      const totalW = (targetArr.values || []).length * tw;
      return list.find((it) =>
        it.type === "window" &&
        it.x <= targetArr.x + totalW + 24 &&
        it.x + (it.w || 120) >= targetArr.x - 24 &&
        it.y <= targetArr.y + th + 30 &&
        it.y + (it.h || 60) >= targetArr.y - 30
      ) || null;
    };

    const calcWindowMetric = (valuesArr, lIdx, rIdx) => {
      let sum = 0, allNum = true;
      const slice = valuesArr.slice(lIdx, rIdx + 1);
      for (const v of slice) {
        const num = Number(v);
        if (v === "" || Number.isNaN(num)) { allNum = false; break; }
        sum += num;
      }
      const len = Math.max(0, rIdx - lIdx + 1);
      return allNum && slice.length > 0
        ? { metric: `sum=${sum} · len=${len}`, sumStr: String(sum), len }
        : { metric: `win="${slice.join("")}" · len=${len}`, sumStr: null, len };
    };

    const existing = findMatchingPointers(items, arrItem);
    const hasBoth = Boolean(existing.lPtr && existing.rPtr);

    // If L & R pointers don't exist yet, initialize them cleanly on the current frame at [0..0]
    if (!hasBoth) {
      pushUndoSnapshot();
      const lPtr = existing.lPtr || {
        id: genId("pt"), type: "pointer", color: "blue",
        x: Math.round(arrItem.x + cw * 0.35), y: Math.round(arrBottom + 22),
        label: "L", scale: 0.95
      };
      const rPtr = existing.rPtr || {
        id: genId("pt"), type: "pointer", color: "red",
        x: Math.round(arrItem.x + cw * 0.65), y: Math.round(arrBottom + 22),
        label: "R", scale: 0.95
      };
      if (!existing.lPtr) items.push(lPtr);
      if (!existing.rPtr) items.push(rPtr);
      arrItem.highlights = { 0: "green" };
      const m = calcWindowMetric(vals, 0, 0);
      let win = findOverlappingWindow(items, arrItem);
      if (!win) {
        win = {
          id: genId("win"), type: "window", color: "green",
          x: arrItem.x - 4, y: arrItem.y - 12,
          w: cw + 8, h: ch + 22,
          label: m.metric, leftTag: "L", rightTag: "R", dashed: false
        };
        items.push(win);
      } else {
        win.x = arrItem.x - 4; win.w = cw + 8; win.label = m.metric;
      }
      if (frames[activeFrameIndex]) {
        frames[activeFrameIndex].caption = `L=0, R=0 · ${m.metric}`;
        if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
      }
      selectedIds = new Set([arrItem.id]);
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
      setSaveStatus("Initialized L=0, R=0");
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }

    // Compute current indices
    let lIdx = Math.max(0, Math.min(n - 1, Math.floor((existing.lPtr.x - arrItem.x) / cw)));
    let rIdx = Math.max(0, Math.min(n - 1, Math.floor((existing.rPtr.x - arrItem.x) / cw)));

    if (which === "R") {
      if (rIdx >= n - 1) {
        setSaveStatus("R reached end of array");
        setTimeout(() => setSaveStatus("Saved"), 1400);
        return;
      }
      rIdx++;
    } else if (which === "L") {
      if (lIdx >= rIdx) {
        setSaveStatus("L cannot pass R");
        setTimeout(() => setSaveStatus("Saved"), 1400);
        return;
      }
      lIdx++;
    }

    // Duplicate frame automatically if room allows (so you get an animated step-by-step replay!)
    const targetArrIndex = items.findIndex((x) => x.id === arrItem.id);
    if (frames.length < MAX_FRAMES) {
      duplicateCurrentFrame();
    } else {
      pushUndoSnapshot();
    }

    const nextArr = items[targetArrIndex] && items[targetArrIndex].type === "array"
      ? items[targetArrIndex]
      : items.find((x) => x.type === "array");
    if (!nextArr) return;

    const nextPtrs = findMatchingPointers(items, nextArr);
    const ncw = nextArr.cellW || 52, nch = nextArr.cellH || 40;
    const sameSlot = lIdx === rIdx;

    if (nextPtrs.lPtr) {
      nextPtrs.lPtr.x = Math.round(nextArr.x + lIdx * ncw + (sameSlot ? ncw * 0.34 : ncw * 0.5));
    }
    if (nextPtrs.rPtr) {
      nextPtrs.rPtr.x = Math.round(nextArr.x + rIdx * ncw + (sameSlot ? ncw * 0.66 : ncw * 0.5));
    }

    const nextHl = {};
    for (let i = lIdx; i <= rIdx; i++) nextHl[i] = "green";
    nextArr.highlights = nextHl;

    const m = calcWindowMetric(nextArr.values || [], lIdx, rIdx);
    const win = findOverlappingWindow(items, nextArr);
    if (win) {
      win.x = Math.round(nextArr.x + lIdx * ncw - 4);
      win.w = Math.round((rIdx - lIdx + 1) * ncw + 8);
      win.label = m.metric;
    }

    if (frames[activeFrameIndex]) {
      frames[activeFrameIndex].caption = `L=${lIdx}, R=${rIdx} · ${m.metric}`;
      if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
    }
    selectedIds = new Set([nextArr.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`Stepped ${which} → Frame ${activeFrameIndex + 1}`);
    setTimeout(() => setSaveStatus("Saved"), 1500);
  }

  // ---- v3.6.0: 1-Click Array Value Swap(L, R) Animation Stepper ----
  function swapArrayPointers(arrItem) {
    if (!arrItem || arrItem.type !== "array") return;
    const vals = Array.isArray(arrItem.values) ? arrItem.values : [];
    const n = vals.length;
    if (n < 2) return;

    const cw = arrItem.cellW || 52, ch = arrItem.cellH || 40;
    const nearPtrs = items.filter((it) =>
      it.type === "pointer" &&
      it.x >= arrItem.x - 16 &&
      it.x <= arrItem.x + n * cw + 16 &&
      Math.abs(it.y - (arrItem.y + ch + 22)) <= 56
    );

    let i1 = -1, i2 = -1;
    if (nearPtrs.length >= 2) {
      const sorted = nearPtrs.slice().sort((a, b) => a.x - b.x);
      i1 = Math.max(0, Math.min(n - 1, Math.floor((sorted[0].x - arrItem.x) / cw)));
      i2 = Math.max(0, Math.min(n - 1, Math.floor((sorted[sorted.length - 1].x - arrItem.x) / cw)));
    } else if (arrItem.highlights && Object.keys(arrItem.highlights).length >= 2) {
      const ks = Object.keys(arrItem.highlights).map(Number).filter((k) => k >= 0 && k < n).sort((a, b) => a - b);
      i1 = ks[0]; i2 = ks[ks.length - 1];
    } else {
      i1 = 0; i2 = n - 1;
    }

    if (i1 === i2) {
      setSaveStatus("Pointers on same cell");
      setTimeout(() => setSaveStatus("Saved"), 1400);
      return;
    }

    const arrIdx = items.findIndex((x) => x.id === arrItem.id);
    if (frames.length < MAX_FRAMES) duplicateCurrentFrame();
    else pushUndoSnapshot();

    const tgt = items[arrIdx] && items[arrIdx].type === "array" ? items[arrIdx] : items.find((x) => x.type === "array");
    if (!tgt) return;

    const tmp = tgt.values[i1];
    tgt.values[i1] = tgt.values[i2];
    tgt.values[i2] = tmp;
    tgt.highlights = { ...(tgt.highlights || {}), [i1]: "purple", [i2]: "purple" };

    const lbl = tgt.label || "arr";
    if (frames[activeFrameIndex]) {
      frames[activeFrameIndex].caption = `Swap ${lbl}[${i1}] ⇄ ${lbl}[${i2}] (${tgt.values[i1]} ⇄ ${tgt.values[i2]})`.slice(0, 80);
      if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
    }
    selectedIds = new Set([tgt.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`Swapped [${i1}] ⇄ [${i2}]`);
    setTimeout(() => setSaveStatus("Saved"), 1500);
  }

  // ---- v3.6.0: Offline Graph Traversal Auto-Stepper (BFS Queue / DFS Stack) ----
  function stepGraphTraversal(startNode, mode) {
    if (!startNode || startNode.type !== "node") return;
    const isBfs = mode === "bfs";
    const structType = isBfs ? "queue" : "stack";

    const buildGraphMap = (list) => {
      const nodesById = new Map();
      const adj = new Map();
      list.forEach((it) => {
        if (it.type === "node") {
          nodesById.set(it.id, it);
          adj.set(it.id, []);
        }
      });
      list.forEach((it) => {
        if ((it.type === "line" || it.type === "arrow") && it.startBind && it.endBind) {
          const u = it.startBind.id, v = it.endBind.id;
          if (!nodesById.has(u) || !nodesById.has(v) || u === v) return;
          adj.get(u).push({ to: v, edge: it });
          if (it.type === "line" || it.bidirectional) {
            adj.get(v).push({ to: u, edge: it });
          }
        }
      });
      return { nodesById, adj };
    };

    const existingHolder = items.find((it) => it.type === structType && it.linkedTraversal === mode && it.travState);

    // 1. Initialize Traversal on current frame if not started yet
    if (!existingHolder) {
      pushUndoSnapshot();
      const { nodesById, adj } = buildGraphMap(items);
      const visited = [startNode.id];
      const visitedSet = new Set(visited);
      const dist = { [startNode.id]: 0 };
      const frontier = [];

      startNode.visited = true;
      startNode.dist = "0";

      const nbrs = adj.get(startNode.id) || [];
      nbrs.forEach(({ to, edge }) => {
        if (!visitedSet.has(to)) {
          visitedSet.add(to);
          dist[to] = 1;
          frontier.push({ id: to, edgeId: edge.id });
        }
      });

      const frontierLabels = frontier.map((f) => String(nodesById.get(f.id)?.label || "?").slice(0, 6));
      const slots = isBfs ? frontierLabels.slice(0, 8) : frontierLabels.slice().reverse().slice(0, 8);
      while (slots.length < 4) {
        if (isBfs) slots.push("");
        else slots.unshift("");
      }

      const allNodes = Array.from(nodesById.values());
      const gb = getGroupBounds(allNodes);
      const holder = isBfs
        ? {
            id: genId("trq"), type: "queue", color: "blue",
            linkedTraversal: "bfs",
            x: Math.round(gb.x), y: Math.round(gb.y + gb.h + 44),
            slotW: 54, slotH: 36, values: slots.slice(0, 8),
            travState: { mode: "bfs", frontier, visited: [startNode.id], seen: Array.from(visitedSet), dist }
          }
        : {
            id: genId("trs"), type: "stack", color: "purple",
            linkedTraversal: "dfs",
            x: Math.round(gb.x + gb.w + 48), y: Math.round(gb.y),
            slotW: 82, slotH: 32, values: slots.slice(-8),
            travState: { mode: "dfs", frontier, visited: [startNode.id], seen: Array.from(visitedSet), dist }
          };

      items.push(holder);
      if (frames[activeFrameIndex]) {
        const tag = isBfs ? "BFS" : "DFS";
        frames[activeFrameIndex].caption = `${tag} Start: ${startNode.label} (d=0) · ${isBfs ? "Q" : "S"}=[${frontierLabels.join(",")}]`.slice(0, 80);
        if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
      }
      selectedIds = new Set([startNode.id]);
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
      setSaveStatus(`${isBfs ? "BFS" : "DFS"} initialized ✓`);
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }

    // 2. Step Traversal: prune deleted nodes BEFORE duplicating frame so we never create a zombie frame
    const preGraph = buildGraphMap(items);
    const preFrontier = Array.isArray(existingHolder.travState.frontier)
      ? existingHolder.travState.frontier.filter((f) => f && preGraph.nodesById.has(f.id))
      : [];
    if (preFrontier.length === 0) {
      existingHolder.travState.frontier = [];
      setSaveStatus(`${isBfs ? "BFS" : "DFS"} traversal complete ✓`);
      setTimeout(() => setSaveStatus("Saved"), 1600);
      return;
    }

    if (frames.length < MAX_FRAMES) duplicateCurrentFrame();
    else pushUndoSnapshot();

    const holder = items.find((it) => it.type === structType && it.linkedTraversal === mode && it.travState);
    if (!holder) return;
    const st = holder.travState;
    const { nodesById, adj } = buildGraphMap(items);
    st.frontier = (Array.isArray(st.frontier) ? st.frontier : []).filter((f) => f && nodesById.has(f.id));
    const seenSet = new Set(st.seen || st.visited || []);
    const visitedSet = new Set(st.visited || []);

    const nextEntry = isBfs ? st.frontier.shift() : st.frontier.pop();
    if (!nextEntry) return;
    const curNode = nodesById.get(nextEntry.id);
    if (!curNode) return;

    visitedSet.add(curNode.id);
    st.visited = Array.from(visitedSet);
    const curDist = st.dist[curNode.id] !== undefined ? st.dist[curNode.id] : 0;
    curNode.visited = true;
    curNode.dist = String(curDist);

    // Highlight traversed edge in emerald green
    if (nextEntry.edgeId) {
      const travEdge = items.find((x) => x.id === nextEntry.edgeId);
      if (travEdge) {
        travEdge.color = "green";
        travEdge.width = 2.6;
      }
    }

    // Enqueue / push unvisited neighbors
    const nbrs = adj.get(curNode.id) || [];
    nbrs.forEach(({ to, edge }) => {
      if (!seenSet.has(to)) {
        seenSet.add(to);
        st.dist[to] = curDist + 1;
        st.frontier.push({ id: to, edgeId: edge.id });
      }
    });
    st.seen = Array.from(seenSet);

    const frontierLabels = st.frontier.map((f) => String(nodesById.get(f.id)?.label || "?").slice(0, 6));
    if (isBfs) {
      const slots = frontierLabels.slice(0, 8);
      while (slots.length < 4) slots.push("");
      holder.values = slots;
    } else {
      const slots = frontierLabels.slice().reverse().slice(0, 8);
      while (slots.length < 4) slots.unshift("");
      holder.values = slots;
    }

    if (frames[activeFrameIndex]) {
      const tag = isBfs ? "BFS" : "DFS";
      frames[activeFrameIndex].caption = `${tag} Visit ${curNode.label} (d=${curDist}) · ${isBfs ? "Q" : "S"}=[${frontierLabels.join(",")}]`.slice(0, 80);
      if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
    }

    selectedIds = new Set([curNode.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`${isBfs ? "BFS" : "DFS"} → ${curNode.label} (d=${curDist})`);
    setTimeout(() => setSaveStatus("Saved"), 1500);
  }

  // ---- v3.4.0: Binary Search Range Stepper (lo / mid / hi + Dim Eliminated Halves) ----
  function stepBinarySearch(arrItem, action) {
    if (!arrItem || arrItem.type !== "array") return;
    const vals = Array.isArray(arrItem.values) ? arrItem.values : [];
    const n = vals.length;
    if (n === 0) return;

    const cw = arrItem.cellW || 52, ch = arrItem.cellH || 40;
    const findBsPtrs = (list, targetArr) => {
      const tw = targetArr.cellW || 52, th = targetArr.cellH || 40;
      const totalW = (targetArr.values || []).length * tw;
      const near = list.filter((it) =>
        it.type === "pointer" &&
        it.x >= targetArr.x - tw &&
        it.x <= targetArr.x + totalW + tw &&
        it.y >= targetArr.y + th - 6 &&
        it.y <= targetArr.y + th + 120
      );
      return {
        lo: near.find((p) => /^(?:lo|low|l)$/i.test(String(p.label || "").trim())) || null,
        mid: near.find((p) => /^(?:mid|m)$/i.test(String(p.label || "").trim())) || null,
        hi: near.find((p) => /^(?:hi|high|r)$/i.test(String(p.label || "").trim())) || null
      };
    };

    const existing = findBsPtrs(items, arrItem);
    const hasBs = Boolean(existing.lo && existing.mid && existing.hi);

    const placePtrsAndTint = (targetArr, ptrs, loIdx, hiIdx) => {
      const tw = targetArr.cellW || 52, th = targetArr.cellH || 40;
      const midIdx = Math.floor((loIdx + hiIdx) / 2);
      const baseY = Math.round(targetArr.y + th + 22);
      const countAt = (idx) => [loIdx, midIdx, hiIdx].filter((x) => x === idx).length;
      const xSlot = (idx, slotNum) => {
        const c = countAt(idx);
        if (c === 1) return Math.round(targetArr.x + idx * tw + tw * 0.5);
        if (c === 2) return Math.round(targetArr.x + idx * tw + tw * (slotNum === 0 ? 0.3 : 0.7));
        return Math.round(targetArr.x + idx * tw + tw * (slotNum === 0 ? 0.2 : slotNum === 1 ? 0.5 : 0.8));
      };

      const seen = new Map();
      const nextSlot = (idx) => { const k = seen.get(idx) || 0; seen.set(idx, k + 1); return k; };

      ptrs.lo.x = xSlot(loIdx, nextSlot(loIdx)); ptrs.lo.y = baseY;
      ptrs.mid.x = xSlot(midIdx, nextSlot(midIdx)); ptrs.mid.y = baseY + (midIdx === loIdx || midIdx === hiIdx ? 22 : 0);
      ptrs.hi.x = xSlot(hiIdx, nextSlot(hiIdx)); ptrs.hi.y = baseY;

      const hl = {};
      for (let i = 0; i < (targetArr.values || []).length; i++) {
        if (i < loIdx || i > hiIdx) hl[i] = "red"; // eliminated half
        else if (i === midIdx) hl[i] = "amber";   // active mid probe
        else hl[i] = "blue";                      // active search range
      }
      targetArr.highlights = hl;
      targetArr.bsLo = loIdx;
      targetArr.bsHi = hiIdx;
      const midVal = targetArr.values[midIdx] !== "" ? ` (${targetArr.values[midIdx]})` : "";
      if (frames[activeFrameIndex]) {
        frames[activeFrameIndex].caption = `BS: lo=${loIdx}, mid=${midIdx}${midVal}, hi=${hiIdx} · range=${hiIdx - loIdx + 1}`;
        if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
      }
    };

    if (!hasBs || action === "init") {
      pushUndoSnapshot();
      const loPtr = existing.lo || { id: genId("pt"), type: "pointer", color: "blue", x: arrItem.x, y: arrItem.y + ch + 22, label: "lo", scale: 0.9 };
      const midPtr = existing.mid || { id: genId("pt"), type: "pointer", color: "amber", x: arrItem.x, y: arrItem.y + ch + 22, label: "mid", scale: 0.9 };
      const hiPtr = existing.hi || { id: genId("pt"), type: "pointer", color: "purple", x: arrItem.x, y: arrItem.y + ch + 22, label: "hi", scale: 0.9 };
      if (!existing.lo) items.push(loPtr);
      if (!existing.mid) items.push(midPtr);
      if (!existing.hi) items.push(hiPtr);
      placePtrsAndTint(arrItem, { lo: loPtr, mid: midPtr, hi: hiPtr }, 0, n - 1);
      selectedIds = new Set([arrItem.id]);
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
      setSaveStatus(`BS init: lo=0, hi=${n - 1}`);
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }

    let loIdx = typeof arrItem.bsLo === "number" ? arrItem.bsLo : Math.max(0, Math.min(n - 1, Math.floor((existing.lo.x - arrItem.x) / cw)));
    let hiIdx = typeof arrItem.bsHi === "number" ? arrItem.bsHi : Math.max(0, Math.min(n - 1, Math.floor((existing.hi.x - arrItem.x) / cw)));
    if (loIdx >= hiIdx) {
      setSaveStatus(`Converged at idx ${loIdx}`);
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }
    const midIdx = Math.floor((loIdx + hiIdx) / 2);
    if (action === "left") hiIdx = midIdx;
    else if (action === "right") loIdx = Math.min(hiIdx, midIdx + 1);

    const targetArrIndex = items.findIndex((x) => x.id === arrItem.id);
    if (frames.length < MAX_FRAMES) duplicateCurrentFrame();
    else pushUndoSnapshot();

    const nextArr = items[targetArrIndex] && items[targetArrIndex].type === "array"
      ? items[targetArrIndex]
      : items.find((x) => x.type === "array");
    if (!nextArr) return;
    const nextPtrs = findBsPtrs(items, nextArr);
    if (!nextPtrs.lo || !nextPtrs.mid || !nextPtrs.hi) return;

    placePtrsAndTint(nextArr, nextPtrs, loIdx, hiIdx);
    selectedIds = new Set([nextArr.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`BS ${action === "left" ? "hi=mid" : "lo=mid+1"} → F${activeFrameIndex + 1}`);
    setTimeout(() => setSaveStatus("Saved"), 1500);
  }

  // ---- v3.4.0: DP Table Formula Auto-Fill Stepper (with Live Dependency Arrows ← ↑ ↖) ----
  const DP_RULES = [
    { id: "paths", label: "Grid Paths" },
    { id: "prefix", label: "2D Prefix" },
    { id: "minpath", label: "Min Path" },
    { id: "lcs", label: "LCS" }
  ];

  function computeDpCellValue(grid, rule, r, c) {
    const getNum = (ri, ci, fallback = 0) => {
      if (ri < 0 || ci < 0) return fallback;
      const v = grid.cells && grid.cells[`${ri},${ci}`];
      const n = Number(v);
      return v !== undefined && v !== "" && !Number.isNaN(n) ? n : fallback;
    };

    if (rule === "paths") {
      if (r === 0 || c === 0) return { val: "1", deps: [], expr: `dp[${r}][${c}] = 1 (base edge)` };
      const top = getNum(r - 1, c, 1), left = getNum(r, c - 1, 1);
      return { val: String(top + left), deps: [[r - 1, c], [r, c - 1]], expr: `dp[${r}][${c}] = ${top}(↑) + ${left}(←) = ${top + left}` };
    }
    if (rule === "prefix") {
      const base = (r + 1) + (c + 1);
      if (r === 0 && c === 0) return { val: String(base), deps: [], expr: `P[0][0] = ${base}` };
      if (r === 0) {
        const l = getNum(0, c - 1, 0);
        return { val: String(l + base), deps: [[0, c - 1]], expr: `P[0][${c}] = ${l}(←) + ${base} = ${l + base}` };
      }
      if (c === 0) {
        const t = getNum(r - 1, 0, 0);
        return { val: String(t + base), deps: [[r - 1, 0]], expr: `P[${r}][0] = ${t}(↑) + ${base} = ${t + base}` };
      }
      const t = getNum(r - 1, c, 0), l = getNum(r, c - 1, 0), tl = getNum(r - 1, c - 1, 0);
      const ans = t + l - tl + base;
      return { val: String(ans), deps: [[r - 1, c], [r, c - 1], [r - 1, c - 1]], expr: `P[${r}][${c}] = ${t}+${l}-${tl}+${base} = ${ans}` };
    }
    if (rule === "minpath") {
      const cost = ((r * 3 + c * 2 + 1) % 7) + 1;
      if (r === 0 && c === 0) return { val: String(cost), deps: [], expr: `dp[0][0] = ${cost} (start)` };
      if (r === 0) {
        const l = getNum(0, c - 1, 0);
        return { val: String(l + cost), deps: [[0, c - 1]], expr: `dp[0][${c}] = ${l}(←) + ${cost} = ${l + cost}` };
      }
      if (c === 0) {
        const t = getNum(r - 1, 0, 0);
        return { val: String(t + cost), deps: [[r - 1, 0]], expr: `dp[${r}][0] = ${t}(↑) + ${cost} = ${t + cost}` };
      }
      const t = getNum(r - 1, c, 999), l = getNum(r, c - 1, 999);
      const best = Math.min(t, l) + cost;
      const dep = t <= l ? [[r - 1, c]] : [[r, c - 1]];
      return { val: String(best), deps: dep, expr: `dp[${r}][${c}] = min(${t},${l}) + ${cost} = ${best}` };
    }
    // LCS (uses rowLabels/colLabels or defaults "-abc" vs "-adc")
    const rChars = Array.isArray(grid.rowLabels) && grid.rowLabels.length >= (grid.rows || 4)
      ? grid.rowLabels : "-abcde1234".slice(0, grid.rows || 4).split("");
    const cChars = Array.isArray(grid.colLabels) && grid.colLabels.length >= (grid.cols || 4)
      ? grid.colLabels : "-adce12345".slice(0, grid.cols || 4).split("");
    grid.rowLabels = rChars;
    grid.colLabels = cChars;
    if (r === 0 || c === 0) return { val: "0", deps: [], expr: `LCS[${r}][${c}] = 0 (empty prefix)` };
    if (rChars[r] === cChars[c]) {
      const diag = getNum(r - 1, c - 1, 0);
      return { val: String(diag + 1), deps: [[r - 1, c - 1]], expr: `'${rChars[r]}'=='${cChars[c]}': dp[${r}][${c}] = 1 + ${diag}(↖) = ${diag + 1}` };
    }
    const t = getNum(r - 1, c, 0), l = getNum(r, c - 1, 0);
    const best = Math.max(t, l);
    return { val: String(best), deps: [[r - 1, c], [r, c - 1]], expr: `'${rChars[r]}'!='${cChars[c]}': max(${t}(↑),${l}(←)) = ${best}` };
  }

  function stepDpGridFill(grid, fillAll = false) {
    if (!grid || grid.type !== "grid") return;
    const rows = grid.rows || 4, cols = grid.cols || 4;
    const rule = grid.dpRule || "paths";

    if (fillAll) {
      pushUndoSnapshot();
      grid.cells = {};
      grid.highlights = {};
      // Remove any previous DP helper arrows for this grid
      items = items.filter((it) => it.dpArrowOwner !== grid.id);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const out = computeDpCellValue(grid, rule, r, c);
          grid.cells[`${r},${c}`] = out.val;
        }
      }
      grid.highlights[`${rows - 1},${cols - 1}`] = "green";
      if (frames[activeFrameIndex]) {
        frames[activeFrameIndex].caption = `DP (${rule}) filled · Ans = ${grid.cells[`${rows - 1},${cols - 1}`]}`;
        if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
      }
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
      setSaveStatus(`DP filled (${rule})`);
      setTimeout(() => setSaveStatus("Saved"), 1600);
      return;
    }

    // Find next empty cell (row-major)
    const cells = grid.cells || {};
    let nextR = -1, nextC = -1;
    outer: for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (cells[`${r},${c}`] === undefined || cells[`${r},${c}`] === "") {
          nextR = r; nextC = c; break outer;
        }
      }
    }
    if (nextR === -1) {
      setSaveStatus("DP Grid completely filled!");
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }

    const targetGridIndex = items.findIndex((x) => x.id === grid.id);
    const hasExistingValues = Object.keys(cells).length > 0;
    if (hasExistingValues && frames.length < MAX_FRAMES) duplicateCurrentFrame();
    else pushUndoSnapshot();

    const g = items[targetGridIndex] && items[targetGridIndex].type === "grid"
      ? items[targetGridIndex]
      : items.find((x) => x.type === "grid");
    if (!g) return;
    if (!g.cells) g.cells = {};

    // Clean old dependency arrows from previous step
    items = items.filter((it) => it.dpArrowOwner !== g.id);

    const stepOut = computeDpCellValue(g, rule, nextR, nextC);
    g.cells[`${nextR},${nextC}`] = stepOut.val;
    const hl = {};
    stepOut.deps.forEach(([dr, dc]) => { hl[`${dr},${dc}`] = "amber"; });
    hl[`${nextR},${nextC}`] = "green";
    g.highlights = hl;

    // Draw crisp amber dependency arrows from source DP cells into (nextR, nextC)
    const cs = g.cellSize || 42;
    const tx = g.x + nextC * cs + cs / 2, ty = g.y + nextR * cs + cs / 2;
    stepOut.deps.forEach(([dr, dc]) => {
      const sx = g.x + dc * cs + cs / 2, sy = g.y + dr * cs + cs / 2;
      const ang = Math.atan2(ty - sy, tx - sx);
      const shrink = cs * 0.24;
      items.push({
        id: genId("dpa"),
        type: "arrow",
        color: "amber",
        width: 1.8,
        dpArrowOwner: g.id,
        x1: Math.round(sx + Math.cos(ang) * shrink),
        y1: Math.round(sy + Math.sin(ang) * shrink),
        x2: Math.round(tx - Math.cos(ang) * shrink),
        y2: Math.round(ty - Math.sin(ang) * shrink)
      });
    });

    if (frames[activeFrameIndex]) {
      frames[activeFrameIndex].caption = stepOut.expr.slice(0, 80);
      if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
    }
    selectedIds = new Set([g.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`DP [${nextR},${nextC}] = ${stepOut.val}`);
    setTimeout(() => setSaveStatus("Saved"), 1500);
  }

  // ---- v3.4.0: Call-Stack Visualizer Linked to Recursion Tree (Highlights Root->Node Path + Populates Stack!) ----
  function visualizeCallStackForNode(targetNode) {
    if (!targetNode || targetNode.type !== "node") return;
    pushUndoSnapshot();

    // Build parent map from recParentId OR incoming sticky arrows/lines
    const nodeById = new Map();
    items.forEach((it) => { if (it.type === "node") nodeById.set(it.id, it); });
    const incomingParent = new Map();
    const edgeToChild = new Map();

    for (const it of items) {
      if ((it.type === "arrow" || it.type === "line") && it.startBind && it.endBind) {
        const u = nodeById.get(it.startBind.id), v = nodeById.get(it.endBind.id);
        if (!u || !v) continue;
        // For undirected lines, assume higher Y (smaller cy) is parent
        const parent = it.type === "arrow" ? u : (u.cy <= v.cy ? u : v);
        const child = parent === u ? v : u;
        if (!incomingParent.has(child.id)) {
          incomingParent.set(child.id, parent.id);
          edgeToChild.set(child.id, it);
        }
      }
    }

    // Walk up from targetNode to root
    const pathNodes = [];
    const pathNodeIds = new Set();
    const pathEdgeIds = new Set();
    let cur = targetNode;
    let guard = 0;
    while (cur && !pathNodeIds.has(cur.id) && guard++ < 16) {
      pathNodes.push(cur);
      pathNodeIds.add(cur.id);
      const pid = cur.recParentId || incomingParent.get(cur.id);
      if (pid && edgeToChild.has(cur.id)) pathEdgeIds.add(edgeToChild.get(cur.id).id);
      cur = pid ? nodeById.get(pid) : null;
    }

    // Highlight active root-to-node path in emerald green (clear previous pathVisited)
    for (const it of items) {
      if (it.type === "node") {
        if (pathNodeIds.has(it.id)) {
          it.visited = true;
        } else if (it.recTreeId && targetNode.recTreeId && it.recTreeId === targetNode.recTreeId) {
          delete it.visited;
        }
      } else if ((it.type === "arrow" || it.type === "line") && it.endBind) {
        if (pathEdgeIds.has(it.id)) {
          it.color = "green";
          it.width = 2.6;
        } else if (it.recTreeId && targetNode.recTreeId && it.recTreeId === targetNode.recTreeId) {
          it.color = it.origColor || activeColor;
          it.width = 1.6;
        }
      }
    }

    // Top of stack = active leaf/selected call; bottom = root call
    const stackVals = pathNodes.map((n) => String(n.label || "?").slice(0, 8));
    while (stackVals.length < 4) stackVals.unshift("");

    let stackItem = items.find((it) => it.type === "stack" && it.linkedCallStack);
    if (!stackItem) {
      const treeNodes = targetNode.recTreeId
        ? items.filter((it) => it.type === "node" && it.recTreeId === targetNode.recTreeId)
        : pathNodes;
      const gb = getGroupBounds(treeNodes);
      stackItem = {
        id: genId("cst"),
        type: "stack",
        color: "green",
        linkedCallStack: true,
        x: Math.round(gb.x - 122),
        y: Math.round(gb.y),
        slotW: 92,
        slotH: 32,
        values: stackVals
      };
      items.push(stackItem);
    } else {
      stackItem.values = stackVals;
    }

    if (frames[activeFrameIndex]) {
      frames[activeFrameIndex].caption = `Call Stack (Depth ${pathNodes.length} · O(h)): ${pathNodes.slice().reverse().map((n) => n.label).join(" → ")}`.slice(0, 80);
      if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
    }

    selectedIds = new Set([targetNode.id]);
    renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    setSaveStatus(`Call Stack depth = ${pathNodes.length}`);
    setTimeout(() => setSaveStatus("Saved"), 1800);
  }

  // ---- v3.4.0: Smart Layout Auto-Tidy (Graph Circle & Tree BFS Re-Balance) ----
  function autoTidyNodes(mode) {
    const selNodes = getSelectedItems().filter((it) => it.type === "node");
    const targetNodes = selNodes.length >= 2 ? selNodes : items.filter((it) => it.type === "node");
    if (targetNodes.length < 2) {
      setSaveStatus("Need 2+ nodes to tidy");
      setTimeout(() => setSaveStatus("Saved"), 1500);
      return;
    }

    pushUndoSnapshot();
    const gb = getGroupBounds(targetNodes);
    const cx = gb.x + gb.w / 2, cy = gb.y + gb.h / 2;

    if (mode === "circle") {
      const n = targetNodes.length;
      const radius = Math.max(76, Math.min(220, n * 24));
      targetNodes.forEach((nd, idx) => {
        const ang = -Math.PI / 2 + (2 * Math.PI * idx) / n;
        nd.cx = Math.round(cx + Math.cos(ang) * radius);
        nd.cy = Math.round(cy + Math.sin(ang) * radius);
      });
    } else {
      // Tidy Tree: BFS topological layering preserving connected edges
      const idSet = new Set(targetNodes.map((n) => n.id));
      const byId = new Map(targetNodes.map((n) => [n.id, n]));
      const adj = new Map(targetNodes.map((n) => [n.id, []]));
      const inDeg = new Map(targetNodes.map((n) => [n.id, 0]));

      for (const it of items) {
        if ((it.type === "arrow" || it.type === "line") && it.startBind && it.endBind) {
          const u = it.startBind.id, v = it.endBind.id;
          if (!idSet.has(u) || !idSet.has(v) || u === v) continue;
          const n1 = byId.get(u), n2 = byId.get(v);
          const from = it.type === "arrow" ? u : (n1.cy <= n2.cy ? u : v);
          const to = from === u ? v : u;
          adj.get(from).push(to);
          inDeg.set(to, (inDeg.get(to) || 0) + 1);
        }
      }

      const roots = targetNodes.filter((n) => (inDeg.get(n.id) || 0) === 0).sort((a, b) => a.cx - b.cx);
      const startList = roots.length > 0 ? roots : [targetNodes.slice().sort((a, b) => a.cy - b.cy)[0]];
      const levelOf = new Map();
      const q = [];
      startList.forEach((r) => { levelOf.set(r.id, 0); q.push(r.id); });
      while (q.length > 0) {
        const u = q.shift();
        const lu = levelOf.get(u);
        for (const v of adj.get(u) || []) {
          if (!levelOf.has(v)) { levelOf.set(v, lu + 1); q.push(v); }
        }
      }
      targetNodes.forEach((n) => { if (!levelOf.has(n.id)) levelOf.set(n.id, 0); });

      const layers = new Map();
      targetNodes.forEach((n) => {
        const lv = levelOf.get(n.id);
        if (!layers.has(lv)) layers.set(lv, []);
        layers.get(lv).push(n);
      });

      const sortedLv = Array.from(layers.keys()).sort((a, b) => a - b);
      const yStep = 82, xStep = 86;
      const startY = cy - ((sortedLv.length - 1) * yStep) / 2;
      sortedLv.forEach((lv, rowIdx) => {
        const row = layers.get(lv).sort((a, b) => a.cx - b.cx);
        row.forEach((nd, colIdx) => {
          nd.cx = Math.round(cx + (colIdx - (row.length - 1) / 2) * xStep);
          nd.cy = Math.round(startY + rowIdx * yStep);
        });
      });
    }

    syncBoundConnectors();
    autoRouteParallelConnectors();
    render();
    scheduleSave();
    setSaveStatus(mode === "circle" ? `Tidied ${targetNodes.length} nodes (Circle)` : `Tidied ${targetNodes.length} nodes (Tree)`);
    setTimeout(() => setSaveStatus("Saved"), 1600);
  }

  // ---- v3.4.0: Insert Coach "Diff vs. Brute Force" Divergence Frame directly on Whiteboard ----
  function insertDivergenceFrame(diff) {
    if (!diff || typeof diff !== "object") return;
    const bf = diff.boardFrame || {};
    const out = [];
    let curY = -110;
    const baseX = -160;

    if (bf.array && Array.isArray(bf.array.values) && bf.array.values.length > 0) {
      const cw = 52, ch = 40;
      out.push({
        id: genId("da"), type: "array", color: "ink", width: 2,
        x: baseX, y: curY, cellW: cw, cellH: ch,
        label: bf.array.label || "nums",
        values: bf.array.values.slice(),
        highlights: { ...(bf.array.highlights || {}) }
      });
      const ptrs = Array.isArray(bf.pointers) ? bf.pointers : [];
      ptrs.forEach((p, idx) => {
        const slot = Math.max(0, Math.min(bf.array.values.length - 1, Math.trunc(Number(p.index) || 0)));
        out.push({
          id: genId("dp"), type: "pointer", color: p.color || "red",
          x: Math.round(baseX + slot * cw + cw / 2 + idx * 14),
          y: Math.round(curY + ch + 22),
          label: p.label || "i", scale: 0.95
        });
      });
      curY += ch + 86;
    }

    const varRows = Array.isArray(bf.vars) && bf.vars.length > 0
      ? bf.vars.map((p) => [p[0], p[1]])
      : [
          ["Expected", String(diff.expectedState || "").slice(0, 12) || "—"],
          ["Actual", String(diff.actualState || "").slice(0, 12) || "—"]
        ];
    out.push({
      id: genId("dm"), type: "hashmap", color: "red",
      x: baseX, y: curY, keyW: 96, valW: 120, rowH: 30, rows: varRows
    });

    out.push({
      id: genId("dn"), type: "note", color: "amber",
      x: baseX + 242, y: curY - 14, w: 268, h: 146,
      title: `Divergence: ${String(diff.divergedStep || "Bug Trigger").slice(0, 22)}`,
      text: `Expected: ${diff.expectedState || "—"}\nActual: ${diff.actualState || "—"}\n${bf.note || diff.whyDiverged || ""}`.slice(0, 320)
    });

    syncActiveFrameToStoreArray();
    const newFrame = {
      id: genId("f"),
      items: ensureItemIds(out),
      panX: 0, panY: 0, zoom: 1,
      caption: String(bf.caption || diff.divergedStep || "Divergence Step").slice(0, 80)
    };

    if (!hasAnyBoardContent() && frames.length === 1) {
      frames = [newFrame];
      loadFrameAt(0);
    } else if (frames.length < MAX_FRAMES) {
      frames.push(newFrame);
      loadFrameAt(frames.length - 1);
    } else {
      frames[activeFrameIndex] = newFrame;
      loadFrameAt(activeFrameIndex);
    }

    setTimeout(() => fitToView(), 30);
    scheduleSave();
    setSaveStatus("Divergence frame loaded ✓");
    setTimeout(() => setSaveStatus("Saved"), 2000);
  }

  function stampArray() {
    const ex = S.extractExampleArray(currentPlainText);
    const values = ex ? ex.values : ["", "", "", "", "", ""];
    const label = ex ? ex.label : "";
    const cellW = 52, cellH = 40;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "array", color: activeColor, width: 2,
      x: Math.round(snapVal(c.x - (values.length * cellW) / 2)),
      y: Math.round(snapVal(c.y - cellH / 2)),
      cellW, cellH, label, values
    }]);
  }

  function stampDpGrid() {
    const rows = 4, cols = 4, cellSize = 42;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "grid", color: activeColor, width: 1.8,
      x: Math.round(snapVal(c.x - (cols * cellSize) / 2)),
      y: Math.round(snapVal(c.y - (rows * cellSize) / 2)),
      rows, cols, cellSize, cells: {}
    }]);
  }

  function stampLinkedList() {
    const values = ["1", "2", "3"];
    const nodeW = 62, nodeH = 34, gap = 26;
    const totalW = values.length * (nodeW + gap) + 30;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "linkedlist", color: activeColor,
      x: Math.round(snapVal(c.x - totalW / 2)),
      y: Math.round(snapVal(c.y - nodeH / 2)),
      nodeW, nodeH, gap, values, doubly: false, cyclic: false
    }]);
  }

  function stampBTree() {
    const w = 300, h = 180;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "btree", color: activeColor,
      x: Math.round(snapVal(c.x - w / 2)),
      y: Math.round(snapVal(c.y - h / 2)),
      w, h, levels: 3, values: ["1", "2", "3", "4", "5", "6", "7"]
    }]);
  }

  function stampExampleTree() {
    const ex = S.extractExampleTree ? S.extractExampleTree(currentPlainText) : null;
    if (!ex || !ex.nodes || ex.nodes.length < 2) { stampBTree(); return; }
    const maxLevel = Math.max(...ex.nodes.map((n) => n.level));
    const spanW = Math.min(460, Math.max(200, Math.pow(2, maxLevel) * 68));
    const levelGap = 76;
    const c = worldCenter();
    const topY = c.y - (maxLevel * levelGap) / 2;

    const createdNodes = [], createdEdges = [];
    for (const n of ex.nodes) {
      const slots = Math.pow(2, n.level);
      const frac = (n.slot + 0.5) / slots;
      const nodeObj = {
        id: genId("tn"), type: "node", color: activeColor, width: 2.2,
        cx: Math.round(c.x - spanW / 2 + frac * spanW),
        cy: Math.round(topY + n.level * levelGap),
        r: 21, label: String(n.val)
      };
      createdNodes.push(nodeObj);
      if (n.parentIdx >= 0 && createdNodes[n.parentIdx]) {
        const pNode = createdNodes[n.parentIdx];
        createdEdges.push({
          id: genId("te"), type: "line", color: activeColor, width: 1.8,
          x1: pNode.cx, y1: pNode.cy, x2: nodeObj.cx, y2: nodeObj.cy,
          startBind: { id: pNode.id }, endBind: { id: nodeObj.id }
        });
      }
    }
    insertStampItems([...createdEdges, ...createdNodes]);
  }

  function stampGraphFromSpec(spec) {
    const nodesList = spec.nodes, count = nodesList.length;
    const radius = Math.max(76, Math.min(165, count * 22));
    const c = worldCenter();
    const nodeByLabel = new Map(), createdNodes = [], createdEdges = [];

    nodesList.forEach((lbl, idx) => {
      const ang = -Math.PI / 2 + (2 * Math.PI * idx) / count;
      const nodeObj = {
        id: genId("gn"), type: "node", color: activeColor, width: 2.2,
        cx: Math.round(c.x + Math.cos(ang) * radius),
        cy: Math.round(c.y + Math.sin(ang) * radius),
        r: 21, label: String(lbl)
      };
      nodeByLabel.set(String(lbl), nodeObj);
      createdNodes.push(nodeObj);
    });

    (spec.edges || []).forEach((e) => {
      const n1 = nodeByLabel.get(String(e.from)), n2 = nodeByLabel.get(String(e.to));
      if (!n1 || !n2 || n1.id === n2.id) return;
      const edgeObj = {
        id: genId("ge"), type: spec.directed ? "arrow" : "line", color: activeColor, width: 1.8,
        x1: n1.cx, y1: n1.cy, x2: n2.cx, y2: n2.cy,
        startBind: { id: n1.id }, endBind: { id: n2.id }
      };
      if (e.weight !== null && e.weight !== undefined) edgeObj.weight = String(e.weight);
      createdEdges.push(edgeObj);
    });

    insertStampItems([...createdEdges, ...createdNodes]);
  }

  function stampExampleGraph() {
    const ex = S.extractExampleGraph ? S.extractExampleGraph(currentPlainText) : null;
    if (ex) { stampGraphFromSpec(ex); return; }
    stampGraphFromSpec({
      nodes: ["0", "1", "2", "3"],
      edges: [
        { from: "0", to: "1" }, { from: "0", to: "2" },
        { from: "1", to: "3" }, { from: "2", to: "3" }
      ],
      directed: true
    });
  }

  function stampStack() {
    const values = ["", "", "", ""];
    const slotW = 78, slotH = 32;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "stack", color: activeColor,
      x: Math.round(snapVal(c.x - slotW / 2)),
      y: Math.round(snapVal(c.y - (values.length * slotH) / 2)),
      slotW, slotH, values
    }]);
  }

  function stampQueue() {
    const values = ["", "", "", ""];
    const slotW = 54, slotH = 38;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "queue", color: activeColor,
      x: Math.round(snapVal(c.x - (values.length * slotW) / 2)),
      y: Math.round(snapVal(c.y - slotH / 2)),
      slotW, slotH, values
    }]);
  }

  function stampHashMap() {
    const rows = [["k1", "v1"], ["k2", "v2"], ["", ""]];
    const keyW = 78, valW = 78, rowH = 30;
    const c = worldCenter();
    insertStampItems([{
      id: genId(), type: "hashmap", color: activeColor,
      x: Math.round(snapVal(c.x - (keyW + valW) / 2)),
      y: Math.round(snapVal(c.y - ((rows.length + 1) * rowH) / 2)),
      keyW, valW, rowH, rows
    }]);
  }

  function stampPointer(atPos = null) {
    const preset = POINTER_PRESETS[pointerIdx % POINTER_PRESETS.length];
    pointerIdx++;
    const c = atPos || worldCenter();
    insertStampItems([{
      id: genId(), type: "pointer", color: preset.color,
      x: Math.round(snapVal(c.x)), y: Math.round(snapVal(c.y)),
      label: preset.label, scale: 1
    }]);
  }

  function stampSlidingWindow() {
    const w = 176, h = 74;
    const c = worldCenter();
    insertStampItems([{
      id: genId("win"), type: "window", color: "green",
      x: Math.round(snapVal(c.x - w / 2)),
      y: Math.round(snapVal(c.y - h / 2)),
      w, h, label: "sum = 0", leftTag: "L", rightTag: "R", dashed: false
    }]);
  }

  function stampHeap() {
    const w = 310, h = 195;
    const c = worldCenter();
    insertStampItems([{
      id: genId("hp"), type: "heap", color: activeColor,
      x: Math.round(snapVal(c.x - w / 2)),
      y: Math.round(snapVal(c.y - h / 2)),
      w, h, kind: "min", values: ["1", "3", "5", "7", "9", "8", "10"]
    }]);
  }

  function stampAdjList() {
    const rows = [["0", "1, 2"], ["1", "3"], ["2", "3"], ["3", ""]];
    const keyW = 48, listW = 146, rowH = 30;
    const c = worldCenter();
    insertStampItems([{
      id: genId("adj"), type: "adjlist", color: activeColor,
      x: Math.round(snapVal(c.x - (keyW + 26 + listW) / 2)),
      y: Math.round(snapVal(c.y - ((rows.length + 1) * rowH) / 2)),
      keyW, listW, rowH, rows
    }]);
  }

  function stampStickyNote() {
    const w = 224, h = 128;
    const c = worldCenter();
    insertStampItems([{
      id: genId("nt"), type: "note", color: "amber",
      x: Math.round(snapVal(c.x - w / 2)),
      y: Math.round(snapVal(c.y - h / 2)),
      w, h,
      title: "Invariant / Recurrence",
      text: "dp[i] = ...\nBase: dp[0] = 0\nTime: O(N) · Space: O(1)"
    }]);
  }

  // ---- Image File / Clipboard / Drag-Drop Insertion (auto-compressed for chrome.storage.local) ----
  function insertImageFromBlob(fileOrBlob, worldPos = null) {
    if (!fileOrBlob) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 1200;
        let tw = img.naturalWidth || 320, th = img.naturalHeight || 240;
        if (tw > maxSide || th > maxSide) {
          const sc = Math.min(maxSide / tw, maxSide / th);
          tw = Math.round(tw * sc); th = Math.round(th * sc);
        }
        const off = document.createElement("canvas");
        off.width = tw; off.height = th;
        const oc = off.getContext("2d");
        oc.drawImage(img, 0, 0, tw, th);
        let dataUrl = "";
        try { dataUrl = off.toDataURL("image/webp", 0.82); } catch (_) {}
        if (!dataUrl || !dataUrl.startsWith("data:image/webp")) {
          dataUrl = off.toDataURL("image/jpeg", 0.84);
        }

        const displayMax = 380;
        let dw = tw, dh = th;
        if (dw > displayMax || dh > displayMax) {
          const dsc = Math.min(displayMax / dw, displayMax / dh);
          dw = Math.round(dw * dsc); dh = Math.round(dh * dsc);
        }
        const c = worldPos || worldCenter();
        const it = {
          id: genId("img"),
          type: "image",
          color: activeColor,
          x: Math.round(snapVal(c.x - dw / 2)),
          y: Math.round(snapVal(c.y - dh / 2)),
          w: dw, h: dh,
          origRatio: Number((tw / Math.max(1, th)).toFixed(4)),
          opacity: 1,
          border: true,
          src: dataUrl
        };
        insertStampItems([it]);
        setSaveStatus("Image added");
        setTimeout(() => setSaveStatus("Saved"), 1600);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(fileOrBlob);
  }

  function triggerImageUpload() {
    closeTemplateMenu();
    closeContextMenu();
    if (!imageFileInput) {
      imageFileInput = document.createElement("input");
      imageFileInput.type = "file";
      imageFileInput.accept = "image/*";
      imageFileInput.hidden = true;
      imageFileInput.addEventListener("change", () => {
        const f = imageFileInput.files && imageFileInput.files[0];
        if (f) insertImageFromBlob(f, null);
        imageFileInput.value = "";
      });
      document.body.appendChild(imageFileInput);
    }
    imageFileInput.click();
  }

  // ---- Bitmask / Binary Register Template ----
  function stampCodeBlock(initialCode = null) {
    const c = worldCenter();
    const fallbackCode = "let l = 0, r = nums.length - 1;\nwhile (l < r) {\n  const sum = nums[l] + nums[r];\n  if (sum === target) return [l, r];\n  sum < target ? l++ : r--;\n}";
    const codeStr = (initialCode && initialCode.trim()) ? initialCode.trim() : fallbackCode;
    const lines = codeStr.split("\n");
    const h = Math.max(136, Math.min(360, 44 + lines.length * 19));
    insertStampItems([{
      id: genId("cb"),
      type: "codeblock",
      color: "ink",
      highlightColor: "red",
      x: Math.round(snapVal(c.x - 155)),
      y: Math.round(snapVal(c.y - h / 2)),
      w: 310,
      h,
      fontSize: 12,
      title: "Code Trace",
      code: codeStr,
      activeLine: 1
    }]);
  }

  function stampIntervals() {
    const c = worldCenter();
    insertStampItems([{
      id: genId("iv"),
      type: "intervals",
      color: activeColor,
      x: Math.round(snapVal(c.x - 165)),
      y: Math.round(snapVal(c.y - 90)),
      w: 330,
      h: 180,
      rowH: 28,
      intervals: [[1, 3], [2, 6], [8, 10], [15, 18]]
    }]);
  }

  function stampDsuTemplate() {
    const c = worldCenter();
    const pArr = {
      id: genId("dsu_p"), type: "array", color: "blue", width: 2,
      x: Math.round(c.x - 156), y: Math.round(c.y - 72),
      cellW: 52, cellH: 38, label: "parent", values: ["0", "0", "2", "2", "4", "4"],
      highlights: { 0: "green", 2: "amber", 4: "blue" }
    };
    const rArr = {
      id: genId("dsu_r"), type: "array", color: "purple", width: 2,
      x: Math.round(c.x - 156), y: Math.round(c.y + 4),
      cellW: 52, cellH: 38, label: "rank", values: ["1", "0", "1", "0", "0", "0"]
    };
    const n0 = { id: genId("dn"), type: "node", color: "green", width: 2, cx: Math.round(c.x - 75), cy: Math.round(c.y + 106), r: 19, label: "0" };
    const n1 = { id: genId("dn"), type: "node", color: "green", width: 2, cx: Math.round(c.x - 15), cy: Math.round(c.y + 106), r: 19, label: "1" };
    const n2 = { id: genId("dn"), type: "node", color: "amber", width: 2, cx: Math.round(c.x + 65), cy: Math.round(c.y + 106), r: 19, label: "2" };
    const n3 = { id: genId("dn"), type: "node", color: "amber", width: 2, cx: Math.round(c.x + 125), cy: Math.round(c.y + 106), r: 19, label: "3" };
    const e1 = { id: genId("de"), type: "arrow", color: "green", width: 1.6, x1: n1.cx, y1: n1.cy, x2: n0.cx, y2: n0.cy, startBind: { id: n1.id }, endBind: { id: n0.id } };
    const e2 = { id: genId("de"), type: "arrow", color: "amber", width: 1.6, x1: n3.cx, y1: n3.cy, x2: n2.cx, y2: n2.cy, startBind: { id: n3.id }, endBind: { id: n2.id } };
    insertStampItems([pArr, rArr, e1, e2, n0, n1, n2, n3]);
  }

  function stampMonoStackCombo() {
    const ex = S.extractExampleArray(currentPlainText);
    const vals = ex ? ex.values : ["2", "1", "5", "6", "2", "3"];
    const c = worldCenter();
    const arr = {
      id: genId("ms_a"), type: "array", color: activeColor, width: 2,
      x: Math.round(c.x - 210), y: Math.round(c.y - 30),
      cellW: 48, cellH: 38, label: ex ? ex.label : "nums", values: vals,
      highlights: { 0: "amber" }
    };
    const ptr = {
      id: genId("ms_p"), type: "pointer", color: "green",
      x: Math.round(arr.x + 24), y: Math.round(arr.y + 58), label: "i", scale: 0.95
    };
    const st = {
      id: genId("ms_s"), type: "stack", color: "blue",
      x: Math.round(arr.x + vals.length * 48 + 34), y: Math.round(c.y - 68),
      slotW: 78, slotH: 32, values: ["", "", "", "idx 0"]
    };
    insertStampItems([arr, ptr, st]);
  }

  function stampPathfindingGrid() {
    const c = worldCenter();
    insertStampItems([{
      id: genId("pf"), type: "grid", color: activeColor, width: 1.8,
      x: Math.round(snapVal(c.x - 105)), y: Math.round(snapVal(c.y - 105)),
      rows: 5, cols: 5, cellSize: 42,
      cells: { "0,0": "S", "0,2": "#", "1,2": "#", "2,1": "#", "2,2": "#", "3,3": "#", "4,4": "E" },
      highlights: { "0,0": "green", "4,4": "blue", "0,2": "red", "1,2": "red", "2,1": "red", "2,2": "red", "3,3": "red" }
    }]);
  }

  function stampBitmask() {
    const bits = [0, 0, 1, 0, 1, 0, 1, 0];
    const cellW = 36, cellH = 36;
    const c = worldCenter();
    insertStampItems([{
      id: genId("bm"), type: "bitmask", color: activeColor,
      x: Math.round(snapVal(c.x - (bits.length * cellW) / 2)),
      y: Math.round(snapVal(c.y - cellH / 2)),
      cellW, cellH, bits
    }]);
  }

  // ---- Smart Auto-Shape Recognizer (Circle, Ellipse, Square, Rect, Diamond, Triangle, Line) ----
  function rdpSimplify(rawPts, eps) {
    if (!Array.isArray(rawPts) || rawPts.length <= 2) return rawPts || [];
    let pts = rawPts;
    if (pts.length > 2000) {
      const stride = Math.ceil(pts.length / 2000);
      const sampled = [];
      for (let i = 0; i < pts.length - 1; i += stride) sampled.push(pts[i]);
      sampled.push(pts[pts.length - 1]);
      pts = sampled;
    }
    const n = pts.length;
    const keep = new Uint8Array(n);
    keep[0] = 1;
    keep[n - 1] = 1;
    const stack = [[0, n - 1]];
    while (stack.length > 0) {
      const [lo, hi] = stack.pop();
      if (hi - lo <= 1) continue;
      const x1 = pts[lo][0], y1 = pts[lo][1], x2 = pts[hi][0], y2 = pts[hi][1];
      let maxD = 0, idx = lo;
      for (let i = lo + 1; i < hi; i++) {
        const d = distToSegment(pts[i][0], pts[i][1], x1, y1, x2, y2);
        if (d > maxD) { maxD = d; idx = i; }
      }
      if (maxD > eps && idx > lo && idx < hi) {
        keep[idx] = 1;
        stack.push([lo, idx], [idx, hi]);
      }
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      if (keep[i]) out.push(pts[i]);
    }
    return out;
  }

  function recognizeDrawnShape(stroke) {
    const pts = stroke.points || [];
    if (pts.length < 5) return null;

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, perim = 0;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i][0] < minX) minX = pts[i][0];
      if (pts[i][0] > maxX) maxX = pts[i][0];
      if (pts[i][1] < minY) minY = pts[i][1];
      if (pts[i][1] > maxY) maxY = pts[i][1];
      if (i > 0) perim += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    const bw = maxX - minX, bh = maxY - minY;
    const diag = Math.hypot(bw, bh);
    if (diag < 26 || perim < 26) return null;

    const p0 = pts[0], pN = pts[pts.length - 1];
    const chordLen = Math.hypot(pN[0] - p0[0], pN[1] - p0[1]);

    // 1. Straight Line: low max deviation from chord & path length close to chord length
    if (chordLen > 24 && perim / chordLen < 1.15) {
      let maxDev = 0;
      for (const p of pts) maxDev = Math.max(maxDev, distToSegment(p[0], p[1], p0[0], p0[1], pN[0], pN[1]));
      if (maxDev <= Math.max(7, chordLen * 0.085)) {
        let x1 = p0[0], y1 = p0[1], x2 = pN[0], y2 = pN[1];
        // Snap nearly horizontal or vertical lines perfectly straight
        if (Math.abs(y2 - y1) < chordLen * 0.08) y2 = y1;
        else if (Math.abs(x2 - x1) < chordLen * 0.08) x2 = x1;
        return {
          kind: "Line",
          item: { id: stroke.id, type: "line", color: stroke.color, width: stroke.width, x1: Math.round(x1), y1: Math.round(y1), x2: Math.round(x2), y2: Math.round(y2) }
        };
      }
    }

    // Closed-shape threshold
    const endGap = Math.hypot(pN[0] - p0[0], pN[1] - p0[1]);
    if (endGap > Math.max(36, diag * 0.36)) return null;
    if (bw < 18 || bh < 18) return null;

    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    const rx = bw / 2, ry = bh / 2;

    // 2. Circle / Ellipse fit test (normalized ellipse distance error)
    let sumErr = 0;
    for (const p of pts) {
      const nx = (p[0] - cx) / rx, ny = (p[1] - cy) / ry;
      sumErr += Math.abs(Math.hypot(nx, ny) - 1);
    }
    const meanEllipseErr = sumErr / pts.length;
    const aspect = bw / bh;

    // Check rectangle edge hug score
    let sumRectErr = 0;
    for (const p of pts) {
      const dEdge = Math.min(Math.abs(p[0] - minX), Math.abs(p[0] - maxX), Math.abs(p[1] - minY), Math.abs(p[1] - maxY));
      sumRectErr += dEdge / Math.max(1, Math.min(bw, bh));
    }
    const meanRectErr = sumRectErr / pts.length;

    // Simplify closed polygon to inspect corner count (triangle / diamond / rect)
    const closedPts = [...pts, pts[0]];
    const simp = rdpSimplify(closedPts, Math.max(10, diag * 0.09));
    const verts = simp.slice(0, -1);

    // 3. Triangle (3 sharp vertices)
    if (verts.length === 3 && meanEllipseErr > 0.14) {
      return {
        kind: "Triangle",
        item: { id: stroke.id, type: "rect", shape: "triangle", color: stroke.color, width: stroke.width, filled: activeShapeFill, x: Math.round(minX), y: Math.round(minY), w: Math.round(bw), h: Math.round(bh) }
      };
    }

    // 4. Diamond (4 vertices near edge midpoints)
    if (verts.length === 4 && meanRectErr > 0.095) {
      let midHits = 0;
      const mids = [[cx, minY], [maxX, cy], [cx, maxY], [minX, cy]];
      for (const v of verts) {
        const best = Math.min(...mids.map((m) => Math.hypot(v[0] - m[0], v[1] - m[1])));
        if (best <= diag * 0.22) midHits++;
      }
      if (midHits >= 3) {
        return {
          kind: "Diamond",
          item: { id: stroke.id, type: "rect", shape: "diamond", color: stroke.color, width: stroke.width, filled: activeShapeFill, x: Math.round(minX), y: Math.round(minY), w: Math.round(bw), h: Math.round(bh) }
        };
      }
    }

    // 5. Circle vs Rectangle decision
    if (meanEllipseErr < 0.16 && meanEllipseErr <= meanRectErr * 1.15) {
      if (aspect >= 0.76 && aspect <= 1.32) {
        const rAvg = Math.round((rx + ry) / 2);
        return {
          kind: "Circle",
          item: { id: stroke.id, type: "circle", color: stroke.color, width: stroke.width, filled: activeShapeFill, cx: Math.round(cx), cy: Math.round(cy), rx: rAvg, ry: rAvg }
        };
      }
      return {
        kind: "Ellipse",
        item: { id: stroke.id, type: "circle", color: stroke.color, width: stroke.width, filled: activeShapeFill, cx: Math.round(cx), cy: Math.round(cy), rx: Math.round(rx), ry: Math.round(ry) }
      };
    }

    if (meanRectErr < 0.14) {
      const isSq = aspect >= 0.8 && aspect <= 1.25;
      const side = Math.round((bw + bh) / 2);
      return {
        kind: isSq ? "Square" : "Rectangle",
        item: {
          id: stroke.id, type: "rect", shape: "rect", color: stroke.color, width: stroke.width, filled: activeShapeFill,
          x: Math.round(isSq ? cx - side / 2 : minX),
          y: Math.round(isSq ? cy - side / 2 : minY),
          w: isSq ? side : Math.round(bw),
          h: isSq ? side : Math.round(bh)
        }
      };
    }

    return null;
  }

  // ---- Flip Horizontal / Vertical + Export Selection PNG ----
  function flipSelection(axis) {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    pushUndoSnapshot();
    const gb = getGroupBounds(sel);
    const cx = gb.x + gb.w / 2, cy = gb.y + gb.h / 2;
    for (const it of sel) {
      if (it.type === "pen" || it.type === "highlighter") {
        it.points = (it.points || []).map((p) => axis === "h" ? [2 * cx - p[0], p[1]] : [p[0], 2 * cy - p[1]]);
      } else if (it.type === "line" || it.type === "arrow") {
        if (axis === "h") {
          it.x1 = 2 * cx - it.x1; it.x2 = 2 * cx - it.x2;
          if (typeof it.bendX === "number") it.bendX = -it.bendX;
        } else {
          it.y1 = 2 * cy - it.y1; it.y2 = 2 * cy - it.y2;
          if (typeof it.bendY === "number") it.bendY = -it.bendY;
        }
      } else if (it.type === "circle" || it.type === "node") {
        if (axis === "h") it.cx = 2 * cx - it.cx;
        else it.cy = 2 * cy - it.cy;
      } else if (typeof it.x === "number" && typeof it.y === "number") {
        const b = getItemBounds(it);
        if (axis === "h") it.x = 2 * cx - (b.x + b.w);
        else it.y = 2 * cy - (b.y + b.h);
      }
    }
    syncBoundConnectors();
    render();
    scheduleSave();
  }

  function exportSelectionPng() {
    const sel = getSelectedItems();
    if (sel.length === 0) return;
    const prevItems = items;
    items = sel;
    const url = renderToOffscreenDataUrl(2048, "image/png", undefined, true);
    items = prevItems;
    const a = document.createElement("a");
    a.href = url;
    a.download = `leethelp-${currentSlug || "selection"}-crop.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSaveStatus("Selection PNG saved");
    setTimeout(() => setSaveStatus("Saved"), 1600);
  }

  // ---- Offline Pure-JS Mermaid -> Editable Whiteboard Items Engine ----
  const MERMAID_PRESETS = {
    flowchart: "flowchart TD\n  A[Christmas] -->|Get money| B(Go shopping)\n  B --> C{Let me think}\n  C -->|One| D[Laptop]\n  C -->|Two| E[iPhone]\n  C -->|Three| F[Car]",
    dsa: "flowchart TD\n  S([Start: nums]) --> H{Empty?}\n  H -->|Yes| R0[Return 0]\n  H -->|No| M(Init L=0, R=n-1)\n  M --> L{L < R}\n  L -->|True| U[Update Window & Best]\n  U --> L\n  L -->|False| ANS([Return Best])",
    graph: "graph LR\n  0((0)) -->|4| 1((1))\n  0 -->|2| 2((2))\n  1 -->|5| 3((3))\n  2 -->|1| 1\n  2 -->|8| 3",
    sequence: "sequenceDiagram\n  Client->>Server: Request(slug)\n  Server->>Cache: Lookup key\n  Cache-->>Server: Cache Miss\n  Server->>Gemini: Generate\n  Gemini-->>Client: Stream Response",
    state: "stateDiagram-v2\n  [*] --> Idle\n  Idle --> Expanding : add right\n  Expanding --> Shrinking : invalid window\n  Shrinking --> Expanding : valid again\n  Expanding --> [*] : right == n"
  };

  function parseMermaidNodeToken(rawTok) {
    const t = String(rawTok || "").trim();
    if (!t) return null;
    if (t === "[*]") return { id: "__start__", label: "Start", shape: "circle" };
    // Match ID + optional shape wrapper: ((circle)), ([round]), [rect], (round), {diamond}
    let m = t.match(/^([A-Za-z0-9_.-]+)\s*\(\((.+?)\)\)$/);
    if (m) return { id: m[1], label: m[2].trim(), shape: "circle" };
    m = t.match(/^([A-Za-z0-9_.-]+)\s*\(\[(.+?)\]\)$/);
    if (m) return { id: m[1], label: m[2].trim(), shape: "round" };
    m = t.match(/^([A-Za-z0-9_.-]+)\s*\[(.+?)\]$/);
    if (m) return { id: m[1], label: m[2].trim(), shape: "rect" };
    m = t.match(/^([A-Za-z0-9_.-]+)\s*\((.+?)\)$/);
    if (m) return { id: m[1], label: m[2].trim(), shape: "round" };
    m = t.match(/^([A-Za-z0-9_.-]+)\s*\{(.+?)\}$/);
    if (m) return { id: m[1], label: m[2].trim(), shape: "diamond" };
    m = t.match(/^([A-Za-z0-9_.-]+)$/);
    if (m) return { id: m[1], label: m[1], shape: null };
    return null;
  }

  function parseMermaidToItems(codeText, centerX = 0, centerY = 0) {
    const rawLines = String(codeText || "").replace(/\r\n/g, "\n").split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("%%") && !/^subgraph\b/i.test(l) && !/^end$/i.test(l));
    if (rawLines.length === 0) return { items: [], nodeCount: 0, edgeCount: 0, kind: "empty" };

    const first = rawLines[0];

    // 1. Sequence Diagram Parser
    if (/^sequenceDiagram\b/i.test(first)) {
      const actors = [];
      const actorSet = new Set();
      const msgs = [];
      const addActor = (name) => {
        const clean = name.trim();
        if (clean && !actorSet.has(clean)) { actorSet.add(clean); actors.push(clean); }
      };
      for (let i = 1; i < rawLines.length; i++) {
        const ln = rawLines[i];
        const pm = ln.match(/^(?:participant|actor)\s+(.+?)(?:\s+as\s+(.+))?$/i);
        if (pm) { addActor(pm[2] || pm[1]); continue; }
        const mm = ln.match(/^([^:\->]+?)\s*(-->>|->>|-->|->)\s*([^:]+?)\s*:\s*(.*)$/);
        if (mm) {
          addActor(mm[1]); addActor(mm[3]);
          msgs.push({ from: mm[1].trim(), to: mm[3].trim(), dashed: mm[2].startsWith("--"), label: mm[4].trim() });
        }
      }
      if (actors.length === 0) return { items: [], nodeCount: 0, edgeCount: 0, kind: "sequence" };

      const colGap = 175, boxW = 112, boxH = 38, msgGap = 54;
      const totalW = (actors.length - 1) * colGap + boxW;
      const totalH = boxH + (msgs.length + 1) * msgGap + 24;
      const startX = centerX - totalW / 2, startY = centerY - totalH / 2;
      const out = [];
      const xByActor = new Map();

      actors.forEach((a, idx) => {
        const bx = Math.round(startX + idx * colGap);
        const cx = bx + boxW / 2;
        xByActor.set(a, cx);
        out.push({ id: genId("mq"), type: "rect", shape: "round", color: activeColor, width: 1.8, filled: true, x: bx, y: Math.round(startY), w: boxW, h: boxH, label: a });
        out.push({ id: genId("ml"), type: "line", color: activeColor, width: 1.3, dashed: true, x1: Math.round(cx), y1: Math.round(startY + boxH), x2: Math.round(cx), y2: Math.round(startY + totalH) });
      });

      msgs.forEach((m, idx) => {
        const x1 = xByActor.get(m.from), x2 = xByActor.get(m.to);
        if (x1 === undefined || x2 === undefined) return;
        const y = Math.round(startY + boxH + (idx + 1) * msgGap);
        out.push({ id: genId("ma"), type: "arrow", color: activeColor, width: 1.8, dashed: m.dashed, x1: Math.round(x1), y1: y, x2: Math.round(x2), y2: y, weight: m.label.slice(0, 18) });
      });
      return { items: out, nodeCount: actors.length, edgeCount: msgs.length, kind: "sequence" };
    }

    // 2. Flowchart / Graph / State Diagram Parser
    let isHorizontal = false;
    let startLine = 0;
    const isState = /^stateDiagram(?:-v2)?\b/i.test(first);
    if (/^(?:flowchart|graph)\s+(LR|RL|TD|TB)\b/i.test(first)) {
      const dir = first.match(/(LR|RL|TD|TB)/i)[1].toUpperCase();
      isHorizontal = dir === "LR" || dir === "RL";
      startLine = 1;
    } else if (isState) {
      startLine = 1;
    }

    const nodesMap = new Map();
    const nodeOrder = [];
    const edges = [];

    const ensureNode = (tok) => {
      if (!tok) return null;
      if (!nodesMap.has(tok.id)) {
        nodesMap.set(tok.id, { id: tok.id, label: tok.label || tok.id, shape: tok.shape || (isState ? "round" : "rect") });
        nodeOrder.push(tok.id);
      } else {
        const ex = nodesMap.get(tok.id);
        if (tok.shape) { ex.shape = tok.shape; ex.label = tok.label; }
      }
      return tok.id;
    };

    const edgeRe = /^(.+?)\s*(<-->|-->|-.->|==>|---|--)\s*(?:\|([^|]+)\|\s*)?(.+)$/;
    const stateEdgeRe = /^(.+?)\s*-->\s*([^:]+?)(?:\s*:\s*(.+))?$/;

    for (let i = startLine; i < rawLines.length; i++) {
      let ln = rawLines[i].replace(/;$/, "").trim();
      if (!ln) continue;

      if (isState) {
        const sm = ln.match(stateEdgeRe);
        if (sm) {
          let leftTok = parseMermaidNodeToken(sm[1]);
          let rightTok = parseMermaidNodeToken(sm[2]);
          if (leftTok && leftTok.id === "__start__") leftTok = { id: "__start__", label: "Start", shape: "circle" };
          if (rightTok && rightTok.id === "__start__") rightTok = { id: "__end__", label: "End", shape: "circle" };
          const u = ensureNode(leftTok), v = ensureNode(rightTok);
          if (u && v) edges.push({ from: u, to: v, label: (sm[3] || "").trim(), arrow: true, dashed: false, bi: false });
        }
        continue;
      }

      // Support inline `-- label -->` syntax by normalizing to `-->|label|`
      ln = ln.replace(/\s+--\s+([^-|<>]+?)\s+(-->|---)\s+/, " $2|$1| ");
      const em = ln.match(edgeRe);
      if (em) {
        const leftTok = parseMermaidNodeToken(em[1]);
        const rightTok = parseMermaidNodeToken(em[4]);
        const u = ensureNode(leftTok), v = ensureNode(rightTok);
        if (u && v) {
          const op = em[2];
          edges.push({
            from: u, to: v,
            label: (em[3] || "").trim(),
            arrow: op !== "---" && op !== "--",
            dashed: op === "-.->",
            bi: op === "<-->"
          });
        }
      } else {
        const single = parseMermaidNodeToken(ln);
        if (single) ensureNode(single);
      }
    }

    if (nodeOrder.length === 0) return { items: [], nodeCount: 0, edgeCount: 0, kind: "flowchart" };

    // Layered topological BFS ranking
    const inDeg = new Map(nodeOrder.map((id) => [id, 0]));
    const adj = new Map(nodeOrder.map((id) => [id, []]));
    edges.forEach((e) => {
      if (e.from !== e.to) {
        adj.get(e.from).push(e.to);
        inDeg.set(e.to, (inDeg.get(e.to) || 0) + 1);
      }
    });

    const layerOf = new Map();
    const roots = nodeOrder.filter((id) => (inDeg.get(id) || 0) === 0);
    const queue = roots.length > 0 ? [...roots] : [nodeOrder[0]];
    queue.forEach((r) => layerOf.set(r, 0));

    let head = 0;
    while (head < queue.length) {
      const u = queue[head++];
      const lu = layerOf.get(u) || 0;
      for (const v of adj.get(u) || []) {
        if (!layerOf.has(v)) {
          layerOf.set(v, lu + 1);
          queue.push(v);
        }
      }
    }
    nodeOrder.forEach((id) => { if (!layerOf.has(id)) layerOf.set(id, 0); });

    const layers = new Map();
    nodeOrder.forEach((id) => {
      const l = layerOf.get(id) || 0;
      if (!layers.has(l)) layers.set(l, []);
      layers.get(l).push(id);
    });

    const sortedLayers = Array.from(layers.keys()).sort((a, b) => a - b);
    const stepPrimary = isHorizontal ? 190 : 122;
    const stepSecondary = isHorizontal ? 105 : 165;

    const placedNodes = new Map();
    const createdNodes = [], createdEdges = [];

    sortedLayers.forEach((lvl, li) => {
      const rowIds = layers.get(lvl);
      rowIds.forEach((id, ri) => {
        const spec = nodesMap.get(id);
        const offsetSecondary = (ri - (rowIds.length - 1) / 2) * stepSecondary;
        const offsetPrimary = (li - (sortedLayers.length - 1) / 2) * stepPrimary;
        const cx = Math.round(centerX + (isHorizontal ? offsetPrimary : offsetSecondary));
        const cy = Math.round(centerY + (isHorizontal ? offsetSecondary : offsetPrimary));

        let item;
        if (spec.shape === "circle") {
          const r = Math.max(22, Math.min(34, Math.round(spec.label.length * 4 + 14)));
          item = { id: genId("mn"), type: "node", color: activeColor, width: 2, cx, cy, r, label: spec.label.slice(0, 8) };
        } else if (spec.shape === "diamond") {
          const w = Math.max(118, Math.min(180, spec.label.length * 9 + 46));
          const h = Math.max(74, Math.round(w * 0.62));
          item = { id: genId("md"), type: "rect", shape: "diamond", color: activeColor, width: 2, filled: true, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w, h, label: spec.label };
        } else {
          const w = Math.max(106, Math.min(190, spec.label.length * 8.5 + 34));
          const h = 44;
          item = { id: genId("mr"), type: "rect", shape: spec.shape === "round" ? "round" : "rect", color: activeColor, width: 2, filled: true, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w, h, label: spec.label };
        }
        placedNodes.set(id, item);
        createdNodes.push(item);
      });
    });

    edges.forEach((e) => {
      const n1 = placedNodes.get(e.from), n2 = placedNodes.get(e.to);
      if (!n1 || !n2 || n1.id === n2.id) return;
      const c1 = getBindCenter(n1, null), c2 = getBindCenter(n2, null);
      const edgeObj = {
        id: genId("me"),
        type: e.arrow ? "arrow" : "line",
        color: activeColor,
        width: 1.8,
        dashed: Boolean(e.dashed),
        bidirectional: Boolean(e.bi),
        x1: c1.x, y1: c1.y, x2: c2.x, y2: c2.y,
        startBind: { id: n1.id },
        endBind: { id: n2.id }
      };
      if (e.label) edgeObj.weight = e.label.slice(0, 16);
      createdEdges.push(edgeObj);
    });

    const all = [...createdEdges, ...createdNodes];
    syncBoundConnectors(all);
    autoRouteParallelConnectors(all);
    return { items: all, nodeCount: createdNodes.length, edgeCount: createdEdges.length, kind: isState ? "state" : "flowchart", placedNodes };
  }

  function renderMermaidPreview() {
    if (!mermaidPreviewCanvas || !mermaidCodeEl) return;
    const parsed = parseMermaidToItems(mermaidCodeEl.value, 0, 0);
    if (mermaidMetaEl) {
      mermaidMetaEl.textContent = parsed.items.length > 0
        ? `${parsed.nodeCount} nodes · ${parsed.edgeCount} edges · Editable whiteboard objects`
        : "Enter valid Mermaid syntax (flowchart TD, graph LR, sequenceDiagram, stateDiagram-v2)";
    }

    const wrap = mermaidPreviewCanvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width)), h = Math.max(160, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mermaidPreviewCanvas.width = Math.floor(w * dpr);
    mermaidPreviewCanvas.height = Math.floor(h * dpr);
    const mc = mermaidPreviewCanvas.getContext("2d");
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pal = palette();
    drawGridBackground(mc, w, h, 0, 0, 1, pal);

    if (parsed.items.length === 0) return;
    const gb = getGroupBounds(parsed.items);
    const pad = 34;
    const sc = Math.max(0.25, Math.min(1.15, Math.min((w - pad * 2) / Math.max(60, gb.w), (h - pad * 2) / Math.max(60, gb.h))));
    const ox = w / 2 - (gb.x + gb.w / 2) * sc;
    const oy = h / 2 - (gb.y + gb.h / 2) * sc;
    mc.save();
    mc.translate(ox, oy);
    mc.scale(sc, sc);
    for (const it of parsed.items) drawItem(mc, it, pal, true);
    mc.restore();
  }

  // ---- v3.6.0: Zero-Eval Safe Offline JS Step-Debugger (Live Vars + Array Mutations + Pointers) ----
  function parseSampleScope(sampleStr, plainText) {
    const scope = Object.create(null);
    let primaryArrName = null;

    const ex = S.extractExampleArray ? S.extractExampleArray(plainText) : null;
    if (ex && Array.isArray(ex.values) && ex.values.length > 0) {
      const parsedNums = ex.values.map((v) => {
        const n = Number(v);
        return v !== "" && !Number.isNaN(n) ? n : v;
      });
      scope[ex.label || "nums"] = parsedNums;
      primaryArrName = ex.label || "nums";
    }

    const raw = String(sampleStr || "").trim();
    if (raw) {
      // Parse arrays: name = [1, 2, 3]
      const arrRe = /([A-Za-z_]\w*)\s*=\s*\[([^\]]*)\]/g;
      let am;
      while ((am = arrRe.exec(raw)) !== null) {
        const vals = am[2].split(",").map((s) => s.trim()).filter(Boolean).map((v) => {
          const clean = v.replace(/^["']|["']$/g, "");
          const n = Number(clean);
          return !Number.isNaN(n) && /^[-+]?\d+(?:\.\d+)?$/.test(clean) ? n : clean;
        });
        scope[am[1]] = vals;
        primaryArrName = am[1];
      }
      // Parse scalars: target = 9, k = 3
      const scalarRe = /([A-Za-z_]\w*)\s*=\s*(-?\d+(?:\.\d+)?|"[^"]*"|'[^']*'|true|false)(?=\s*(?:,|;|$))/g;
      let sm;
      while ((sm = scalarRe.exec(raw)) !== null) {
        const v = sm[2];
        if (v === "true") scope[sm[1]] = true;
        else if (v === "false") scope[sm[1]] = false;
        else if (/^["']/.test(v)) scope[sm[1]] = v.slice(1, -1);
        else scope[sm[1]] = Number(v);
      }
    }

    if (!primaryArrName) {
      scope.nums = [2, 7, 11, 15];
      primaryArrName = "nums";
    }
    if (scope.target === undefined) {
      const tm = String(plainText || "").match(/\btarget\s*=\s*(-?\d+)/i);
      scope.target = tm ? Number(tm[1]) : 9;
    }
    if (scope.k === undefined) {
      const km = String(plainText || "").match(/\bk\s*=\s*(-?\d+)/i);
      if (km) scope.k = Number(km[1]);
    }
    return { scope, primaryArrName };
  }

  function evalScopeExpr(rawExpr, scope) {
    const expr = String(rawExpr || "").trim();
    if (!expr) return undefined;

    // Tokenize safely (zero eval!)
    const tokens = [];
    let i = 0;
    const n = expr.length;
    while (i < n) {
      const ch = expr[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n && expr[j] !== ch) { if (expr[j] === "\\") j += 2; else j++; }
        tokens.push({ t: "STR", v: expr.slice(i + 1, j) });
        i = j + 1; continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(expr[i + 1] || ""))) {
        let j = i;
        while (j < n && /[0-9.]/.test(expr[j])) j++;
        tokens.push({ t: "NUM", v: Number(expr.slice(i, j)) });
        i = j; continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i;
        while (j < n && /[A-Za-z0-9_$]/.test(expr[j])) j++;
        const id = expr.slice(i, j);
        if (id === "true") tokens.push({ t: "BOOL", v: true });
        else if (id === "false") tokens.push({ t: "BOOL", v: false });
        else if (id === "null" || id === "None") tokens.push({ t: "NULL", v: null });
        else if (id === "and") tokens.push({ t: "OP", v: "&&" });
        else if (id === "or") tokens.push({ t: "OP", v: "||" });
        else if (id === "not") tokens.push({ t: "OP", v: "!" });
        else tokens.push({ t: "ID", v: id });
        i = j; continue;
      }
      const three = expr.slice(i, i + 3);
      if (three === "===" || three === "!==" || three === ">>>") {
        tokens.push({ t: "OP", v: three }); i += 3; continue;
      }
      const two = expr.slice(i, i + 2);
      if (["<=", ">=", "==", "!=", "&&", "||", "//", ">>", "<<"].includes(two)) {
        tokens.push({ t: "OP", v: two }); i += 2; continue;
      }
      if ("+-*/%<>!?:()[].,".includes(ch)) {
        tokens.push({ t: "OP", v: ch }); i++; continue;
      }
      return undefined;
    }
    if (tokens.length === 0) return undefined;

    let pos = 0;
    const peek = () => tokens[pos] || null;
    const eat = () => tokens[pos++];

    function parseTernary() {
      const cond = parseOr();
      if (peek() && peek().v === "?") {
        eat();
        const tVal = parseTernary();
        if (!peek() || peek().v !== ":") return undefined;
        eat();
        const fVal = parseTernary();
        return cond ? tVal : fVal;
      }
      return cond;
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && peek().v === "||") { eat(); const r = parseAnd(); left = left ? left : r; }
      return left;
    }

    function parseAnd() {
      let left = parseEq();
      while (peek() && peek().v === "&&") { eat(); const r = parseEq(); left = left ? r : left; }
      return left;
    }

    function parseEq() {
      let left = parseCmp();
      while (peek() && ["==", "===", "!=", "!=="].includes(peek().v)) {
        const op = eat().v;
        const r = parseCmp();
        if (op === "===") left = left === r;
        else if (op === "!==") left = left !== r;
        else if (op === "==") left = left == r;
        else left = left != r;
      }
      return left;
    }

    function parseCmp() {
      let left = parseShift();
      while (peek() && ["<", "<=", ">", ">="].includes(peek().v)) {
        const op = eat().v;
        const r = parseShift();
        if (op === "<") left = left < r;
        else if (op === "<=") left = left <= r;
        else if (op === ">") left = left > r;
        else left = left >= r;
      }
      return left;
    }

    function parseShift() {
      let left = parseAdd();
      while (peek() && (peek().v === ">>" || peek().v === "<<" || peek().v === ">>>")) {
        const op = eat().v;
        const r = parseAdd();
        left = op === ">>>" ? (left >>> r) : op === ">>" ? (left >> r) : (left << r);
      }
      return left;
    }

    function parseAdd() {
      let left = parseMul();
      while (peek() && (peek().v === "+" || peek().v === "-")) {
        const op = eat().v;
        const r = parseMul();
        left = op === "+" ? left + r : left - r;
      }
      return left;
    }

    function parseMul() {
      let left = parseUnary();
      while (peek() && ["*", "/", "//", "%"].includes(peek().v)) {
        const op = eat().v;
        const r = parseUnary();
        if ((op === "/" || op === "//" || op === "%") && r === 0) return 0;
        if (op === "*") left = left * r;
        else if (op === "/") left = left / r;
        else if (op === "//") left = Math.floor(left / r);
        else left = left % r;
      }
      return left;
    }

    function parseUnary() {
      if (peek() && ["-", "+", "!"].includes(peek().v)) {
        const op = eat().v;
        const v = parseUnary();
        return op === "-" ? -v : op === "!" ? !v : +v;
      }
      return parsePostfix();
    }

    function parsePostfix() {
      let val = parsePrimary();
      while (peek() && (peek().v === "[" || peek().v === ".")) {
        if (peek().v === "[") {
          eat();
          const idx = parseTernary();
          if (peek() && peek().v === "]") eat();
          const keyStr = String(idx);
          if (keyStr === "__proto__" || keyStr === "constructor" || keyStr === "prototype") {
            val = undefined;
          } else if (Array.isArray(val) || typeof val === "string") {
            val = val[idx];
          } else if (val && typeof val === "object" && Object.prototype.hasOwnProperty.call(val, idx)) {
            val = val[idx];
          } else {
            val = undefined;
          }
        } else if (peek().v === ".") {
          eat();
          const prop = peek() && peek().t === "ID" ? eat().v : "";
          if (prop === "length" || prop === "size") {
            val = Array.isArray(val) || typeof val === "string" ? val.length : 0;
          } else if (peek() && peek().v === "(") {
            eat();
            const args = [];
            let argGuard = 0;
            while (peek() && peek().v !== ")" && argGuard++ < 32) {
              const before = pos;
              args.push(parseTernary());
              if (peek() && peek().v === ",") eat();
              else if (pos === before) return undefined;
            }
            if (peek() && peek().v === ")") eat();
            if (val === Math) {
              if (prop === "max") val = Math.max(...args);
              else if (prop === "min") val = Math.min(...args);
              else if (prop === "floor") val = Math.floor(args[0]);
              else if (prop === "ceil") val = Math.ceil(args[0]);
              else if (prop === "abs") val = Math.abs(args[0]);
              else if (prop === "trunc") val = Math.trunc(args[0]);
            }
          }
        }
      }
      return val;
    }

    function parsePrimary() {
      const tk = peek();
      if (!tk) return undefined;
      if (tk.t === "NUM" || tk.t === "STR" || tk.t === "BOOL" || tk.t === "NULL") { eat(); return tk.v; }
      if (tk.v === "(") {
        eat();
        const v = parseTernary();
        if (peek() && peek().v === ")") eat();
        return v;
      }
      if (tk.v === "[") {
        eat();
        const arr = [];
        let arrGuard = 0;
        while (peek() && peek().v !== "]" && arrGuard++ < 64) {
          const before = pos;
          arr.push(parseTernary());
          if (peek() && peek().v === ",") eat();
          else if (pos === before) return undefined;
        }
        if (peek() && peek().v === "]") eat();
        return arr;
      }
      if (tk.t === "ID") {
        const name = eat().v;
        if (name === "Math") return Math;
        if (peek() && peek().v === "(") {
          eat();
          const args = [];
          let fnGuard = 0;
          while (peek() && peek().v !== ")" && fnGuard++ < 32) {
            const before = pos;
            args.push(parseTernary());
            if (peek() && peek().v === ",") eat();
            else if (pos === before) return undefined;
          }
          if (peek() && peek().v === ")") eat();
          if (name === "len" && args[0] !== undefined) return args[0].length || 0;
          if (name === "max") return Math.max(...args);
          if (name === "min") return Math.min(...args);
          if (name === "abs") return Math.abs(args[0]);
          if (name === "floor") return Math.floor(args[0]);
          return undefined;
        }
        return scope[name];
      }
      return undefined;
    }

    return parseTernary();
  }

  function runOfflineJsDebugger(rawCode, sampleInputStr, plainText) {
    const rawLines = String(rawCode || "").replace(/\r\n/g, "\n").split("\n");
    const { scope, primaryArrName } = parseSampleScope(sampleInputStr, plainText);

    // Pre-process lines: preserve Python // floor division, split `} else ...` cleanly, strip comments
    const looksPython = /(?:^|\n)\s*def\s+\w+\s*\(|:\s*(?:#.*)?(?:\n|$)/.test(String(rawCode || ""));
    const stripLineComment = (s) => {
      let out = "", inStr = null;
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (inStr) {
          out += ch;
          if (ch === "\\" && i + 1 < s.length) { out += s[++i]; continue; }
          if (ch === inStr) inStr = null;
          continue;
        }
        if (ch === '"' || ch === "'") { inStr = ch; out += ch; continue; }
        if (ch === "#" && looksPython) break;
        if (ch === "/" && s[i + 1] === "/") {
          // Keep Python floor division (e.g. (l + r) // 2); strip JS // comments
          const prevNonWs = out.trim().slice(-1);
          if (looksPython && /[A-Za-z0-9_)\]]/.test(prevNonWs)) { out += "//"; i++; continue; }
          break;
        }
        out += ch;
      }
      return out.trim();
    };
    const stmtLines = [];
    for (let i = 0; i < rawLines.length; i++) {
      const t = stripLineComment(rawLines[i]);
      if (!t || /^import\b|^#include|^using\s+namespace/.test(t)) continue;
      // Split `} else ...` into separate closing brace and else line for clean block matching
      const closeElseM = t.match(/^\}\s*(else\b.*)$/);
      if (closeElseM) {
        stmtLines.push({ lineNum: i + 1, text: "}" });
        stmtLines.push({ lineNum: i + 1, text: closeElseM[1].trim() });
      } else {
        stmtLines.push({ lineNum: i + 1, text: t });
      }
    }
    if (stmtLines.length === 0) return null;

    // Unwrap outer function declaration if present (handles both `}` and LeetCode's `};`)
    let startIdx = 0, endIdx = stmtLines.length - 1;
    if (/^(?:var|const|let)?\s*[A-Za-z_]\w*\s*=\s*function\b|^(?:function|def|public|private|int|void|bool|vector|string)\b/.test(stmtLines[0].text)) {
      startIdx = 1;
      if (stmtLines[endIdx].text === "}" || stmtLines[endIdx].text === "};") endIdx--;
    }

    // Build simple block-end map for braces { ... }
    const findBlockEnd = (idx) => {
      let depth = 0;
      for (let j = idx; j <= endIdx; j++) {
        const s = stmtLines[j].text;
        depth += (s.match(/\{/g) || []).length;
        depth -= (s.match(/\}/g) || []).length;
        if (depth <= 0) return j;
      }
      return endIdx;
    };

    const execSingleStmt = (rawStmt) => {
      const s = rawStmt.replace(/;$/, "").trim();
      if (!s || s === "{" || s === "}") return { ok: true };

      // Return
      const retM = s.match(/^return\b(.*)$/);
      if (retM) {
        const val = retM[1].trim() ? evalScopeExpr(retM[1].trim(), scope) : undefined;
        scope.__ret = val;
        return { ok: true, returned: true, retVal: val };
      }

      // Destructuring swap: [a, b] = [b, a] or [nums[l], nums[r]] = [nums[r], nums[l]]
      const splitTopPair = (inner) => {
        let depth = 0;
        for (let ci = 0; ci < inner.length; ci++) {
          const ch = inner[ci];
          if (ch === "[" || ch === "(") depth++;
          else if (ch === "]" || ch === ")") depth--;
          else if (ch === "," && depth === 0) return [inner.slice(0, ci).trim(), inner.slice(ci + 1).trim()];
        }
        return null;
      };
      const swapWrapM = s.match(/^\[(.+)\]\s*=\s*\[(.+)\]$/);
      if (swapWrapM) {
        const lhsPair = splitTopPair(swapWrapM[1]);
        const rhsPair = splitTopPair(swapWrapM[2]);
        if (lhsPair && rhsPair) {
          const v1 = evalScopeExpr(rhsPair[0], scope);
          const v2 = evalScopeExpr(rhsPair[1], scope);
          const assignLhs = (lhs, v) => {
            const arrIdxM = lhs.trim().match(/^([A-Za-z_]\w*)\s*\[(.+)\]$/);
            if (arrIdxM && Array.isArray(scope[arrIdxM[1]])) {
              const idx = Number(evalScopeExpr(arrIdxM[2], scope));
              if (Number.isInteger(idx) && idx >= 0 && idx < 32) scope[arrIdxM[1]][idx] = v;
            } else if (/^[A-Za-z_]\w*$/.test(lhs.trim())) {
              scope[lhs.trim()] = v;
            }
          };
          assignLhs(lhsPair[0], v1);
          assignLhs(lhsPair[1], v2);
          return { ok: true };
        }
      }

      // Array push / pop
      const pushM = s.match(/^([A-Za-z_]\w*)\.(?:push|append)\s*\((.+)\)$/);
      if (pushM && Array.isArray(scope[pushM[1]])) {
        scope[pushM[1]].push(evalScopeExpr(pushM[2], scope));
        return { ok: true };
      }
      const popM = s.match(/^([A-Za-z_]\w*)\.pop\s*\(\)$/);
      if (popM && Array.isArray(scope[popM[1]])) {
        scope[popM[1]].pop();
        return { ok: true };
      }

      // Ternary statement: cond ? a++ : b--
      const ternStmtM = s.match(/^(.+?)\s*\?\s*([^:]+)\s*:\s*(.+)$/);
      if (ternStmtM && !/^[^?:=]+=\s*/.test(s)) {
        const cond = evalScopeExpr(ternStmtM[1], scope);
        return execSingleStmt(cond ? ternStmtM[2] : ternStmtM[3]);
      }

      // Declaration with comma-separated vars: let l = 0, r = nums.length - 1
      const declM = s.match(/^(?:let|const|var|int|long|double|float|auto)\s+(.+)$/);
      if (declM) {
        // Split top-level commas (outside brackets/parens)
        const parts = [];
        let cur = "", d = 0;
        for (const ch of declM[1]) {
          if ("([".includes(ch)) d++;
          else if (")]".includes(ch)) d--;
          if (ch === "," && d === 0) { parts.push(cur.trim()); cur = ""; }
          else cur += ch;
        }
        if (cur.trim()) parts.push(cur.trim());
        for (const p of parts) {
          const eqIdx = p.indexOf("=");
          if (eqIdx === -1) { scope[p.trim()] = 0; continue; }
          const nm = p.slice(0, eqIdx).trim();
          const val = evalScopeExpr(p.slice(eqIdx + 1).trim(), scope);
          if (nm) scope[nm] = val;
        }
        return { ok: true };
      }

      // Increment / decrement: i++ / --r
      const incM = s.match(/^([A-Za-z_]\w*)\s*(\+\+|--)$/) || s.match(/^(\+\+|--)\s*([A-Za-z_]\w*)$/);
      if (incM) {
        const isOpFirst = incM[1] === "++" || incM[1] === "--";
        const nm = isOpFirst ? incM[2] : incM[1];
        const op = isOpFirst ? incM[1] : incM[2];
        if (typeof scope[nm] === "number") scope[nm] += op === "++" ? 1 : -1;
        return { ok: true };
      }

      // Compound assignment: sum += nums[r], ans = Math.max(...)
      const arrAssignM = s.match(/^([A-Za-z_]\w*)\s*\[([^\]]+)\]\s*(\+=|-=|\*=|\/=|=)\s*(.+)$/);
      if (arrAssignM && Array.isArray(scope[arrAssignM[1]])) {
        const idx = Number(evalScopeExpr(arrAssignM[2], scope));
        const val = evalScopeExpr(arrAssignM[4], scope);
        if (Number.isInteger(idx) && idx >= 0 && idx < 32) {
          if (arrAssignM[3] === "=") scope[arrAssignM[1]][idx] = val;
          else if (arrAssignM[3] === "+=") scope[arrAssignM[1]][idx] += val;
          else if (arrAssignM[3] === "-=") scope[arrAssignM[1]][idx] -= val;
          else if (arrAssignM[3] === "*=") scope[arrAssignM[1]][idx] *= val;
          else if (arrAssignM[3] === "/=" && val !== 0) scope[arrAssignM[1]][idx] /= val;
        }
        return { ok: true };
      }

      const assignM = s.match(/^([A-Za-z_]\w*)\s*(\+=|-=|\*=|\/=|=)\s*(.+)$/);
      if (assignM) {
        const nm = assignM[1], op = assignM[2], val = evalScopeExpr(assignM[3], scope);
        if (op === "=") scope[nm] = val;
        else if (op === "+=") scope[nm] = (scope[nm] ?? 0) + val;
        else if (op === "-=") scope[nm] = (scope[nm] ?? 0) - val;
        else if (op === "*=") scope[nm] = (scope[nm] ?? 0) * val;
        else if (op === "/=" && val !== 0) scope[nm] = (scope[nm] ?? 0) / val;
        return { ok: true };
      }

      return { ok: false };
    };

    const snapshots = [];
    const MAX_EXEC_STEPS = 42;
    let execSteps = 0;

    const ptrColorMap = { l: "blue", left: "blue", lo: "blue", i: "green", r: "red", right: "red", hi: "red", j: "amber", mid: "purple", m: "purple" };
    const ptrNames = new Set(Object.keys(ptrColorMap));

    const recordSnap = (lineNum, labelNote) => {
      const vars = [];
      const pointers = [];
      const arrVal = primaryArrName && Array.isArray(scope[primaryArrName]) ? scope[primaryArrName] : null;
      const highlights = {};

      for (const [k, v] of Object.entries(scope)) {
        if (k === "__ret" || k === primaryArrName) continue;
        if (Array.isArray(v)) {
          vars.push([k.slice(0, 10), `[${v.slice(0, 5).join(",")}]`.slice(0, 12)]);
        } else if (v !== undefined) {
          vars.push([k.slice(0, 10), String(v).slice(0, 12)]);
          if (arrVal && ptrNames.has(k.toLowerCase()) && Number.isInteger(v) && v >= 0 && v < arrVal.length) {
            const col = ptrColorMap[k.toLowerCase()] || "green";
            pointers.push({ label: k, index: v, color: col });
            highlights[v] = col;
          }
        }
      }
      if (scope.__ret !== undefined) {
        const rv = Array.isArray(scope.__ret) ? `[${scope.__ret.join(",")}]` : String(scope.__ret);
        vars.push(["return", rv.slice(0, 12)]);
      }

      snapshots.push({
        activeLine: lineNum,
        caption: `L${lineNum}: ${labelNote.slice(0, 44)}`,
        note: `Line ${lineNum} (Offline JS Trace): ${labelNote}`,
        array: arrVal ? { label: primaryArrName, values: arrVal.slice(0, 12).map((x) => String(x).slice(0, 7)), highlights } : null,
        pointers: pointers.slice(0, 4),
        vars: vars.slice(0, 6)
      });
    };

    const runRange = (fromI, toI) => {
      let prevIfTaken = false;
      for (let idx = fromI; idx <= toI; idx++) {
        if (execSteps >= MAX_EXEC_STEPS) return { stopped: true };
        const entry = stmtLines[idx];
        const s = entry.text;
        if (s === "{" || s === "}" || s === "};") continue;

        // Pure else block: else { ... } or single-line else stmt;
        if (s === "else" || s === "else {") {
          const blkEnd = s.includes("{") ? findBlockEnd(idx) : Math.min(toI, idx + 1);
          if (!prevIfTaken) {
            const inner = runRange(idx + 1, blkEnd - (stmtLines[blkEnd]?.text === "}" ? 1 : 0));
            if (inner && (inner.returned || inner.stopped)) return inner;
          }
          prevIfTaken = false;
          idx = blkEnd;
          continue;
        }
        const inlineElseM = s.match(/^else\s+(?!if\b)([^{].+)$/);
        if (inlineElseM) {
          if (!prevIfTaken) {
            execSteps++;
            const r = execSingleStmt(inlineElseM[1]);
            recordSnap(entry.lineNum, inlineElseM[1].replace(/;$/, ""));
            if (r.returned) return { returned: true };
          }
          prevIfTaken = false;
          continue;
        }

        // While loop
        const whM = s.match(/^while\s*\((.+)\)\s*\{?$/);
        if (whM) {
          prevIfTaken = false;
          const blkEnd = s.includes("{") ? findBlockEnd(idx) : Math.min(toI, idx + 1);
          let guard = 0;
          while (execSteps < MAX_EXEC_STEPS && guard++ < 16) {
            execSteps++;
            const cond = Boolean(evalScopeExpr(whM[1], scope));
            recordSnap(entry.lineNum, `while (${whM[1]}) → ${cond}`);
            if (!cond) break;
            const inner = runRange(idx + 1, blkEnd - (stmtLines[blkEnd]?.text === "}" ? 1 : 0));
            if (inner && (inner.returned || inner.stopped)) return inner;
          }
          idx = blkEnd;
          continue;
        }

        // Classic C/JS For loop: for (let i = 0; i < nums.length; i++)
        const forM = s.match(/^for\s*\(([^;]+);([^;]+);([^)]+)\)\s*\{?$/);
        if (forM) {
          prevIfTaken = false;
          const blkEnd = s.includes("{") ? findBlockEnd(idx) : Math.min(toI, idx + 1);
          execSingleStmt(forM[1]);
          let guard = 0;
          while (execSteps < MAX_EXEC_STEPS && guard++ < 16) {
            execSteps++;
            const cond = Boolean(evalScopeExpr(forM[2], scope));
            recordSnap(entry.lineNum, `for (${forM[2].trim()}) → ${cond}`);
            if (!cond) break;
            const inner = runRange(idx + 1, blkEnd - (stmtLines[blkEnd]?.text === "}" ? 1 : 0));
            if (inner && (inner.returned || inner.stopped)) return inner;
            execSingleStmt(forM[3]);
          }
          idx = blkEnd;
          continue;
        }

        // Balanced-paren if / else if (handles nested parens like `if ((a + b) === target) return [l, r];`)
        const ifHeadM = s.match(/^(else\s+)?if\s*\(/);
        if (ifHeadM) {
          const isElseIf = Boolean(ifHeadM[1]);
          const openPos = ifHeadM[0].length - 1;
          let pDepth = 0, closePos = -1, inStr = null;
          for (let ci = openPos; ci < s.length; ci++) {
            const ch = s[ci];
            if (inStr) {
              if (ch === "\\" && ci + 1 < s.length) { ci++; continue; }
              if (ch === inStr) inStr = null;
              continue;
            }
            if (ch === '"' || ch === "'") { inStr = ch; continue; }
            if (ch === "(") pDepth++;
            else if (ch === ")") {
              pDepth--;
              if (pDepth === 0) { closePos = ci; break; }
            }
          }
          if (closePos > openPos) {
            const condExpr = s.slice(openPos + 1, closePos).trim();
            const rest = s.slice(closePos + 1).trim();
            if (rest === "{") {
              const blkEnd = findBlockEnd(idx);
              if (isElseIf && prevIfTaken) {
                idx = blkEnd;
                continue;
              }
              execSteps++;
              const cond = Boolean(evalScopeExpr(condExpr, scope));
              recordSnap(entry.lineNum, `${isElseIf ? "else if" : "if"} (${condExpr}) → ${cond}`);
              if (cond) {
                prevIfTaken = true;
                const inner = runRange(idx + 1, blkEnd - 1);
                if (inner && (inner.returned || inner.stopped)) return inner;
              } else if (!isElseIf) {
                prevIfTaken = false;
              }
              idx = blkEnd;
              continue;
            } else if (rest && !rest.startsWith("{")) {
              if (isElseIf && prevIfTaken) continue;
              execSteps++;
              const cond = Boolean(evalScopeExpr(condExpr, scope));
              recordSnap(entry.lineNum, `${isElseIf ? "else if" : "if"} (${condExpr}) → ${cond}`);
              if (cond) {
                prevIfTaken = true;
                execSteps++;
                const r = execSingleStmt(rest);
                recordSnap(entry.lineNum, rest.replace(/;$/, ""));
                if (r.returned) return { returned: true };
              } else if (!isElseIf) {
                prevIfTaken = false;
              }
              continue;
            }
          }
        }

        // Plain statement
        prevIfTaken = false;
        execSteps++;
        const r = execSingleStmt(s);
        if (r.ok) {
          recordSnap(entry.lineNum, s.replace(/;$/, ""));
          if (r.returned) return { returned: true };
        }
      }
      return { stopped: false };
    };

    runRange(startIdx, endIdx);
    if (snapshots.length < 2) return null;

    // Smart downsample to up to 6 frames preserving first, key middle steps, and last/return step!
    if (snapshots.length <= 6) return snapshots;
    const picked = [snapshots[0]];
    const innerSlots = 4;
    for (let k = 1; k <= innerSlots; k++) {
      const idx = Math.round((k * (snapshots.length - 2)) / (innerSlots + 1));
      if (snapshots[idx] !== picked[picked.length - 1]) picked.push(snapshots[idx]);
    }
    picked.push(snapshots[snapshots.length - 1]);
    return picked.slice(0, 6);
  }

  // ---- Zero-API Offline Code -> Flowchart + Exact Line Numbers + Quick Tip Generator ----
  function buildLocalCodeTrace(rawCode) {
    const src = String(rawCode || "").replace(/\r\n/g, "\n").replace(/^(?:[ \t]*\n)+/, "").trimEnd();
    if (src.trim().length < 6) return null;

    const numberedLines = src.split("\n").map((raw, i) => ({
      lineNum: i + 1,
      text: raw.replace(/\/\/.*$/, "").replace(/^\s*#.*$/, "").trim()
    })).filter((entry) => entry.text && entry.text !== "{" && entry.text !== "}" && !/^import\b|^#include|^using\s+namespace/.test(entry.text));

    const sanitizeLbl = (s) => String(s || "")
      .replace(/[\[\]\(\)\{\}\|`"]/g, "")
      .replace(/-->/g, "to")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 26);

    const lines = ["flowchart TD", "  A([Start])"];
    const nodeIds = ["A"];
    let prev = "A";
    let seq = 1;
    const nextId = () => String.fromCharCode(65 + Math.min(25, seq++));
    let loopNode = null;
    const steps = [];

    for (const { lineNum, text: ln } of numberedLines) {
      if (seq >= 8) break;
      if (/^(?:function|def|int|void|bool|string|vector|public|private|class)\b/.test(ln)) {
        const nm = ln.match(/(?:function|def|\w+)\s+([A-Za-z_]\w*)\s*\(/);
        if (nm) {
          lines[1] = `  A([${sanitizeLbl(nm[1])}() Start])`;
        }
        continue;
      }
      if (/^(?:for|while)\b/.test(ln)) {
        const id = nextId();
        const cond = sanitizeLbl(ln.replace(/^(?:for|while)\s*\(?/, "").replace(/\)?\s*\{?:?$/, "")) || "Loop";
        lines.push(`  ${prev} --> ${id}{${cond}?}`);
        loopNode = id;
        prev = id;
        nodeIds.push(id);
        steps.push({ activeNode: id, activeLine: lineNum, caption: `L${lineNum} Loop: ${cond}`, note: `Line ${lineNum}: Evaluates loop condition (${cond}).` });
        continue;
      }
      if (/^(?:else\s+)?if\b/.test(ln)) {
        const id = nextId();
        const cond = sanitizeLbl(ln.replace(/^(?:else\s+)?if\s*\(?/, "").replace(/\)?\s*\{?:?$/, "")) || "Check";
        lines.push(`  ${prev} --> ${id}{${cond}?}`);
        prev = id;
        nodeIds.push(id);
        steps.push({ activeNode: id, activeLine: lineNum, caption: `L${lineNum} Branch: ${cond}`, note: `Line ${lineNum}: Checks condition (${cond}).` });
        continue;
      }
      if (/^return\b/.test(ln)) {
        const id = nextId();
        const ret = sanitizeLbl(ln) || "Return";
        lines.push(`  ${prev} --> ${id}([${ret}])`);
        prev = id;
        nodeIds.push(id);
        steps.push({ activeNode: id, activeLine: lineNum, caption: `L${lineNum}: ${ret}`, note: `Line ${lineNum}: Exits function with ${ret}.` });
        continue;
      }
      if (/=|push|append|pop|add|set|swap|sort|\+\+|--/.test(ln) && seq < 7) {
        const id = nextId();
        const lbl = sanitizeLbl(ln);
        if (!lbl) continue;
        lines.push(`  ${prev} --> ${id}[${lbl}]`);
        if (loopNode && prev !== loopNode) {
          lines.push(`  ${id} -.->|next| ${loopNode}`);
        }
        prev = id;
        nodeIds.push(id);
        steps.push({ activeNode: id, activeLine: lineNum, caption: `L${lineNum}: ${lbl}`, note: `Line ${lineNum}: Updates state (${lbl}).` });
      }
    }

    if (steps.length === 0) {
      lines.push("  A --> B[Execute Body]");
      lines.push("  B --> C([Return])");
      steps.push({ activeNode: "B", activeLine: 1, caption: "L1: Execute Body", note: "Runs main statements." });
    }

    const est = S.estimateCodeComplexity ? S.estimateCodeComplexity(src, null) : null;
    const compStr = est ? `Time: ${est.time} · Space: ${est.space}` : "Local structural trace";
    const quickTip = est && est.signals && est.signals.length > 0
      ? `Detected ${est.signals.slice(0, 2).join(" + ")} (${compStr}). Click ✦ AI Visual Trace for live variable & pointer step frames.`
      : "Local flowchart ready! Click ✦ AI Visual Trace for step-by-step array, pointer & variable frames.";

    // v3.6.0: Try Zero-API Offline JS Live Step-Debugger first for REAL live variable values & mutations!
    const sampleIn = mmSampleInputEl ? mmSampleInputEl.value.trim() : "";
    const liveSnaps = runOfflineJsDebugger(src, sampleIn, currentPlainText);
    const lineToNode = new Map();
    steps.forEach((st) => { if (st.activeLine) lineToNode.set(st.activeLine, st.activeNode); });

    const nearestNodeForLine = (ln) => {
      if (lineToNode.has(ln)) return lineToNode.get(ln);
      let bestId = steps[0]?.activeNode || "A", bestDist = Infinity;
      steps.forEach((st) => {
        const d = Math.abs((st.activeLine || 1) - ln);
        if (d < bestDist) { bestDist = d; bestId = st.activeNode; }
      });
      return bestId;
    };

    let traceFrames;
    let finalTip = quickTip;
    if (liveSnaps && liveSnaps.length >= 2) {
      traceFrames = liveSnaps.map((sn) => ({
        caption: sn.caption,
        activeNode: nearestNodeForLine(sn.activeLine),
        activeLine: sn.activeLine,
        note: sn.note,
        array: sn.array,
        pointers: sn.pointers,
        vars: sn.vars
      }));
      finalTip = `⚡ Offline Live JS Debugger captured ${traceFrames.length} real execution frames (${compStr}) — zero API quota used!`;
    } else {
      const exArr = S.extractExampleArray ? S.extractExampleArray(currentPlainText) : null;
      traceFrames = steps.slice(0, 6).map((st, idx) => ({
        caption: st.caption,
        activeNode: st.activeNode,
        activeLine: st.activeLine || 1,
        note: st.note,
        array: exArr ? { label: exArr.label, values: exArr.values, highlights: { [idx % exArr.values.length]: "amber" } } : null,
        pointers: exArr ? [{ label: "i", index: idx % exArr.values.length, color: "green" }] : [],
        vars: [["line", `L${st.activeLine || 1}`], ["step", String(idx + 1)]]
      }));
    }

    return {
      mermaid: lines.join("\n"),
      sourceCode: src,
      complexity: compStr,
      quickTip: finalTip,
      frames: traceFrames
    };
  }

  // Computes ONE locked 3-column coordinate layout shared across ALL frames of a visual trace!
  function computeVisualTraceLayout(trace) {
    const flowParsed = parseMermaidToItems(trace.mermaid || "", 0, 0);
    const flowB = flowParsed.items.length > 0 ? getGroupBounds(flowParsed.items) : { x: -110, y: -120, w: 220, h: 240 };

    const codeStr = String(trace.sourceCode || (mmUserCodeEl ? mmUserCodeEl.value : "") || "").replace(/\r\n/g, "\n").replace(/^(?:[ \t]*\n)+/, "").trimEnd();
    const codeLines = codeStr ? codeStr.split("\n") : [];
    const codeW = 310;
    const codeH = Math.max(160, Math.min(460, 44 + Math.max(4, codeLines.length) * 19));

    const topY = Math.round(flowB.y);
    const codeX = Math.round(flowB.x - codeW - 56);
    const rightX = Math.round(flowB.x + flowB.w + 68);

    const stepList = Array.isArray(trace.frames) ? trace.frames : [];
    const anyArray = stepList.some((f) => f && f.array && Array.isArray(f.array.values) && f.array.values.length > 0);
    const anyPtrs = stepList.some((f) => f && Array.isArray(f.pointers) && f.pointers.length > 0);
    const maxVarRows = Math.max(0, ...stepList.map((f) => (Array.isArray(f?.vars) ? f.vars.length : 0)));

    const arrY = topY;
    const varsY = arrY + (anyArray ? (anyPtrs ? 122 : 76) : 0);
    const noteY = varsY + (maxVarRows > 0 ? (maxVarRows + 1) * 28 + 18 : 0);
    const tipY = noteY + 108;

    return { codeStr, codeX, codeW, codeH, topY, rightX, arrY, varsY, noteY, tipY };
  }

  function buildFrameItemsFromVisualTrace(trace, stepIdx, sharedLayout = null) {
    const layout = sharedLayout || computeVisualTraceLayout(trace);
    const step = (trace.frames && trace.frames[stepIdx]) || null;
    const out = [];

    // 1. LEFT COLUMN: Grabbed Code Block locked in exact same position across ALL frames, with RED active-line highlight!
    if (layout.codeStr) {
      const totalCodeLines = layout.codeStr.split("\n").length;
      const activeLine = step && step.activeLine >= 1 && step.activeLine <= totalCodeLines
        ? step.activeLine
        : Math.min(totalCodeLines, stepIdx + 1);
      out.push({
        id: genId("vc"),
        type: "codeblock",
        color: "ink",
        highlightColor: "red",
        x: layout.codeX,
        y: layout.topY,
        w: layout.codeW,
        h: layout.codeH,
        fontSize: 12,
        title: `Code Trace · Step ${stepIdx + 1}`,
        code: layout.codeStr,
        activeLine
      });
    }

    // 2. CENTER COLUMN: Editable Flowchart locked at exact center (0, 0) on every frame!
    const flowParsed = parseMermaidToItems(trace.mermaid || "", 0, 0);
    const placed = flowParsed.placedNodes || new Map();
    out.push(...flowParsed.items);

    if (step && step.activeNode && placed.has(step.activeNode)) {
      const targetNode = placed.get(step.activeNode);
      const b = getItemBounds(targetNode);
      out.push({
        id: genId("mk"),
        type: "highlighter",
        color: "amber",
        width: 24,
        points: [
          [Math.round(b.x - 10), Math.round(b.y + b.h / 2)],
          [Math.round(b.x + b.w + 10), Math.round(b.y + b.h / 2)]
        ]
      });
      out.push({
        id: genId("hl"),
        type: "rect",
        shape: "round",
        color: "red",
        width: 2.6,
        dashed: true,
        filled: false,
        x: Math.round(b.x - 8),
        y: Math.round(b.y - 8),
        w: Math.round(b.w + 16),
        h: Math.round(b.h + 16)
      });
    }

    // 3. RIGHT COLUMN: Fixed-Slot Data Visualization (Array + Pointers + Vars + Step Note + Quick Tip)
    if (step && step.array && Array.isArray(step.array.values) && step.array.values.length > 0) {
      const cw = 48, ch = 38;
      const arrItem = {
        id: genId("va"),
        type: "array",
        color: "ink",
        width: 2,
        x: layout.rightX,
        y: layout.arrY,
        cellW: cw,
        cellH: ch,
        label: step.array.label || "arr",
        values: step.array.values.slice(),
        highlights: { ...(step.array.highlights || {}) }
      };
      out.push(arrItem);

      const ptrs = Array.isArray(step.pointers) ? step.pointers : [];
      const seenSlots = new Map();
      ptrs.forEach((p) => {
        const idx = Math.max(0, Math.min(arrItem.values.length - 1, Math.trunc(Number(p.index) || 0)));
        const stackCount = seenSlots.get(idx) || 0;
        seenSlots.set(idx, stackCount + 1);
        out.push({
          id: genId("vp"),
          type: "pointer",
          color: p.color || "green",
          x: Math.round(layout.rightX + idx * cw + cw / 2 + stackCount * 16),
          y: Math.round(layout.arrY + ch + 22),
          label: p.label || "i",
          scale: 0.95
        });
      });
    }

    if (step && Array.isArray(step.vars) && step.vars.length > 0) {
      out.push({
        id: genId("vm"),
        type: "hashmap",
        color: "blue",
        x: layout.rightX,
        y: layout.varsY,
        keyW: 86,
        valW: 94,
        rowH: 28,
        rows: step.vars.map((pair) => [pair[0], pair[1]])
      });
    }

    if (step && step.note) {
      const linePrefix = step.activeLine ? ` (Line ${step.activeLine})` : "";
      out.push({
        id: genId("vn"),
        type: "note",
        color: "green",
        x: layout.rightX,
        y: layout.noteY,
        w: 248,
        h: 92,
        title: `Execution Step ${stepIdx + 1}${linePrefix}`,
        text: step.note
      });
    }

    if (trace.quickTip) {
      const tipBody = trace.complexity ? `${trace.complexity}\n${trace.quickTip}` : trace.quickTip;
      out.push({
        id: genId("vt"),
        type: "note",
        color: "amber",
        x: layout.rightX,
        y: layout.tipY,
        w: 248,
        h: 112,
        title: "Quick Tip",
        text: tipBody
      });
    }

    return out;
  }

  function renderTracePreview(trace) {
    if (!mermaidPreviewCanvas || !trace) return;
    const previewItems = buildFrameItemsFromVisualTrace(trace, 0);
    const wrap = mermaidPreviewCanvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width)), h = Math.max(160, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mermaidPreviewCanvas.width = Math.floor(w * dpr);
    mermaidPreviewCanvas.height = Math.floor(h * dpr);
    const mc = mermaidPreviewCanvas.getContext("2d");
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pal = palette();
    drawGridBackground(mc, w, h, 0, 0, 1, pal);

    if (previewItems.length === 0) return;
    const gb = getGroupBounds(previewItems);
    const pad = 28;
    const sc = Math.max(0.2, Math.min(1.0, Math.min((w - pad * 2) / Math.max(80, gb.w), (h - pad * 2) / Math.max(80, gb.h))));
    const ox = w / 2 - (gb.x + gb.w / 2) * sc;
    const oy = h / 2 - (gb.y + gb.h / 2) * sc;
    mc.save();
    mc.translate(ox, oy);
    mc.scale(sc, sc);
    for (const it of previewItems) drawItem(mc, it, pal, true);
    mc.restore();
  }

  // ---- Zero-API Offline Recursion Tree Auto-Builder (Highlights Duplicate DP Subproblems!) ----
  function buildRecursionTreeSpec(rawExpr, maxDepth = 4) {
    const expr = String(rawExpr || "fib(4)").trim();
    const depthCap = Math.max(2, Math.min(5, Number(maxDepth) || 4));
    const MAX_NODES = 31;
    let totalCount = 0;

    function makeNode(label, key, depth, childrenFn) {
      if (totalCount >= MAX_NODES) return null;
      totalCount++;
      const node = { label, key: key || label, depth, children: [] };
      if (depth < depthCap && childrenFn) {
        const kids = childrenFn();
        for (const k of kids) {
          if (totalCount >= MAX_NODES) break;
          if (k) node.children.push(k);
        }
      }
      return node;
    }

    let root = null;
    let title = expr;

    // 1. fib(n) / climb(n) / stairs(n)
    const fibM = expr.match(/^(fib|f|climb|stairs)\s*\(\s*(\d+)\s*\)$/i);
    // 2. tri(n) / tribonacci(n)
    const triM = expr.match(/^(tri|tribonacci)\s*\(\s*(\d+)\s*\)$/i);
    // 3. coin(amt) or coin(amt, [1,2,5])
    const coinM = expr.match(/^coin[s]?\s*\(\s*(\d+)(?:\s*,\s*\[([^\]]+)\])?\s*\)$/i);
    // 4. subsets([1,2,3])
    const subM = expr.match(/^subsets?\s*\(\s*\[([^\]]+)\]\s*\)$/i);
    // 5. knap(cap) or dfs(i, w)
    const knapM = expr.match(/^(?:knap|knapsack|dfs)\s*\(\s*(\d+)(?:\s*,\s*(\d+))?\s*\)$/i);
    // 6. merge(n) / div(n) / T(n) divide-and-conquer halving
    const divM = expr.match(/^(?:merge|mergesort|T|div)\s*\(\s*(\d+)\s*\)$/i);

    if (fibM) {
      const fn = fibM[1];
      const n0 = Math.max(1, Math.min(7, Number(fibM[2]) || 4));
      title = `${fn}(${n0}) = ${fn}(n-1) + ${fn}(n-2)`;
      const buildFib = (n, d) => makeNode(`${fn}(${n})`, `${fn}(${n})`, d, () => {
        if (n <= 1) return [];
        return [buildFib(n - 1, d + 1), buildFib(n - 2, d + 1)];
      });
      root = buildFib(n0, 0);
    } else if (triM) {
      const n0 = Math.max(1, Math.min(5, Number(triM[2]) || 4));
      title = `tri(${n0}) = tri(n-1) + tri(n-2) + tri(n-3)`;
      const buildTri = (n, d) => makeNode(`t(${n})`, `t(${n})`, d, () => {
        if (n <= 1) return [];
        if (n === 2) return [buildTri(1, d + 1), buildTri(0, d + 1)];
        return [buildTri(n - 1, d + 1), buildTri(n - 2, d + 1), buildTri(n - 3, d + 1)];
      });
      root = buildTri(n0, 0);
    } else if (coinM) {
      const amt0 = Math.max(1, Math.min(9, Number(coinM[1]) || 5));
      const coins = coinM[2]
        ? coinM[2].split(",").map((x) => Number(x.trim())).filter((x) => x > 0).slice(0, 3)
        : [1, 2, 5];
      const cList = coins.length > 0 ? coins : [1, 2];
      title = `coin(${amt0}, [${cList.join(",")}])`;
      const buildCoin = (amt, d) => makeNode(`c(${amt})`, `c(${amt})`, d, () => {
        if (amt <= 0) return [];
        return cList.filter((c) => amt - c >= 0).map((c) => buildCoin(amt - c, d + 1));
      });
      root = buildCoin(amt0, 0);
    } else if (subM) {
      const arr = subM[1].split(",").map((x) => x.trim()).filter(Boolean).slice(0, 4);
      const itemsArr = arr.length > 0 ? arr : ["1", "2", "3"];
      title = `subsets([${itemsArr.join(",")}]) — Include / Skip`;
      const buildSub = (idx, chosen, d) => {
        const lbl = `[${chosen.join(",")}]`;
        return makeNode(lbl, `${idx}:${lbl}`, d, () => {
          if (idx >= itemsArr.length) return [];
          return [
            buildSub(idx + 1, [...chosen, itemsArr[idx]], d + 1),
            buildSub(idx + 1, chosen, d + 1)
          ];
        });
      };
      root = buildSub(0, [], 0);
    } else if (knapM) {
      const i0 = knapM[2] !== undefined ? Number(knapM[1]) : 0;
      const w0 = knapM[2] !== undefined ? Number(knapM[2]) : Number(knapM[1]);
      const cap0 = Math.max(2, Math.min(8, w0 || 4));
      const wts = [1, 2, 2, 3];
      title = `dfs(i=${i0}, cap=${cap0}) — Take / Skip`;
      const buildK = (i, cap, d) => makeNode(`(${i},${cap})`, `(${i},${cap})`, d, () => {
        if (i >= wts.length || cap <= 0) return [];
        const res = [];
        if (cap >= wts[i]) res.push(buildK(i + 1, cap - wts[i], d + 1));
        res.push(buildK(i + 1, cap, d + 1));
        return res;
      });
      root = buildK(i0, cap0, 0);
    } else if (divM) {
      const n0 = Math.max(2, Math.min(32, Number(divM[1]) || 8));
      title = `T(${n0}) = 2*T(n/2) + O(n)`;
      const buildDiv = (n, d) => makeNode(`T(${n})`, `T(${n})`, d, () => {
        if (n <= 1) return [];
        const h = Math.floor(n / 2);
        return [buildDiv(h, d + 1), buildDiv(n - h, d + 1)];
      });
      root = buildDiv(n0, 0);
    } else {
      // Fallback generic binary tree f(n-1), f(n-2)
      const numM = expr.match(/(\d+)/);
      const n0 = Math.max(2, Math.min(6, numM ? Number(numM[1]) : 4));
      title = `f(${n0}) — Branching Call Tree`;
      const buildGen = (n, d) => makeNode(`f(${n})`, `f(${n})`, d, () => {
        if (n <= 1) return [];
        return [buildGen(n - 1, d + 1), buildGen(n - 2, d + 1)];
      });
      root = buildGen(n0, 0);
    }

    if (!root) return null;

    // Count duplicate subproblems across the entire tree!
    const keyCounts = new Map();
    const countWalk = (nd) => {
      keyCounts.set(nd.key, (keyCounts.get(nd.key) || 0) + 1);
      nd.children.forEach(countWalk);
    };
    countWalk(root);

    // Tidy Reingold-Tilford-lite leaf-slot layout so branches NEVER overlap!
    let leafCursor = 0;
    const xSpacing = 74, ySpacing = 76;
    const assignCoords = (nd) => {
      if (nd.children.length === 0) {
        nd.gx = leafCursor * xSpacing;
        leafCursor++;
      } else {
        nd.children.forEach(assignCoords);
        nd.gx = (nd.children[0].gx + nd.children[nd.children.length - 1].gx) / 2;
      }
      nd.gy = nd.depth * ySpacing;
    };
    assignCoords(root);

    const createdNodes = [], createdEdges = [];
    let dupNodes = 0;
    const dupKeys = new Set();
    const recTreeId = genId("rt");

    const emitWalk = (nd, parentItem = null) => {
      const isDup = (keyCounts.get(nd.key) || 0) > 1;
      if (isDup) { dupNodes++; dupKeys.add(nd.key); }
      const r = Math.max(20, Math.min(28, Math.round(nd.label.length * 3.4 + 12)));
      const item = {
        id: genId("rc"),
        type: "node",
        color: isDup ? "amber" : (nd.children.length === 0 ? "green" : activeColor),
        width: isDup ? 2.4 : 2,
        cx: Math.round(nd.gx),
        cy: Math.round(nd.gy),
        r,
        label: nd.label.slice(0, 12),
        dupHighlight: isDup,
        recTreeId,
        recParentId: parentItem ? parentItem.id : null
      };
      createdNodes.push(item);

      if (parentItem) {
        const eCol = isDup ? "amber" : activeColor;
        createdEdges.push({
          id: genId("re"),
          type: "arrow",
          color: eCol,
          origColor: eCol,
          recTreeId,
          width: 1.6,
          x1: parentItem.cx, y1: parentItem.cy,
          x2: item.cx, y2: item.cy,
          startBind: { id: parentItem.id },
          endBind: { id: item.id }
        });
      }
      nd.children.forEach((ch) => emitWalk(ch, item));
    };
    emitWalk(root, null);

    // Center tree around (0, 0) & add DP Memoization Summary sticky note
    const gb = getGroupBounds(createdNodes);
    const ox = -(gb.x + gb.w / 2), oy = -(gb.y + gb.h / 2);
    [...createdEdges, ...createdNodes].forEach((it) => translateItem(it, ox, oy));

    const uniqueCount = keyCounts.size;
    const savedCalls = Math.max(0, totalCount - uniqueCount);
    const summaryText = savedCalls > 0
      ? `Calls: ${totalCount} · Unique: ${uniqueCount}\nOverlapping (amber): ${Array.from(dupKeys).slice(0, 4).join(", ")}\nMemoization skips ${savedCalls} duplicate call${savedCalls === 1 ? "" : "s"}!`
      : `Calls: ${totalCount} · Unique: ${uniqueCount}\nNo overlapping subproblems — pure DFS / Divide & Conquer.`;

    const noteItem = {
      id: genId("rn"),
      type: "note",
      color: savedCalls > 0 ? "amber" : "green",
      x: Math.round(gb.x + ox + gb.w + 36),
      y: Math.round(gb.y + oy),
      w: 224,
      h: 112,
      title: `Recursion: ${title.slice(0, 22)}`,
      text: summaryText
    };

    const all = [...createdEdges, ...createdNodes, noteItem];
    syncBoundConnectors(all);
    return { items: all, totalCount, uniqueCount, savedCalls, summaryText, title };
  }

  function renderRecTreePreview() {
    if (!mermaidPreviewCanvas || !mmRecExprInput) return;
    const depth = mmRecDepthSelect ? Number(mmRecDepthSelect.value) : 4;
    const spec = buildRecursionTreeSpec(mmRecExprInput.value || "fib(4)", depth);
    pendingRecTree = spec;
    if (mmRecSummaryEl && spec) {
      mmRecSummaryEl.textContent = spec.summaryText.replace(/\n/g, " · ");
    }
    if (mermaidMetaEl && spec) {
      mermaidMetaEl.textContent = `${spec.totalCount} calls · ${spec.uniqueCount} unique states · Amber = duplicate DP subproblems`;
    }
    if (!spec) return;

    const wrap = mermaidPreviewCanvas.parentElement;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(200, Math.floor(rect.width)), h = Math.max(160, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mermaidPreviewCanvas.width = Math.floor(w * dpr);
    mermaidPreviewCanvas.height = Math.floor(h * dpr);
    const mc = mermaidPreviewCanvas.getContext("2d");
    mc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const pal = palette();
    drawGridBackground(mc, w, h, 0, 0, 1, pal);

    const gb = getGroupBounds(spec.items);
    const pad = 28;
    const sc = Math.max(0.2, Math.min(1.05, Math.min((w - pad * 2) / Math.max(80, gb.w), (h - pad * 2) / Math.max(80, gb.h))));
    const ox = w / 2 - (gb.x + gb.w / 2) * sc;
    const oy = h / 2 - (gb.y + gb.h / 2) * sc;
    mc.save();
    mc.translate(ox, oy);
    mc.scale(sc, sc);
    for (const it of spec.items) drawItem(mc, it, pal, true);
    mc.restore();
  }

  function switchMermaidModalTab(tab) {
    mmActiveTab = tab === "trace" ? "trace" : tab === "rec" ? "rec" : "mermaid";
    if (mmTabMermaidBtn) mmTabMermaidBtn.classList.toggle("active", mmActiveTab === "mermaid");
    if (mmTabTraceBtn) mmTabTraceBtn.classList.toggle("active", mmActiveTab === "trace");
    if (mmTabRecBtn) mmTabRecBtn.classList.toggle("active", mmActiveTab === "rec");
    if (mermaidCodeEl) mermaidCodeEl.hidden = mmActiveTab !== "mermaid";
    if (mermaidPresetsWrap) mermaidPresetsWrap.hidden = mmActiveTab !== "mermaid";
    if (mmTraceWrap) mmTraceWrap.hidden = mmActiveTab !== "trace";
    if (mmRecWrap) mmRecWrap.hidden = mmActiveTab !== "rec";
    if (mmInsertBtn) {
      mmInsertBtn.textContent = mmActiveTab === "trace"
        ? "Insert Visual Frames →"
        : mmActiveTab === "rec"
        ? "Insert Recursion Tree →"
        : "Insert → (Ctrl+Enter)";
    }
    if (mmActiveTab === "mermaid") {
      renderMermaidPreview();
    } else if (mmActiveTab === "rec") {
      renderRecTreePreview();
    } else {
      if (mmSampleInputEl && !mmSampleInputEl.value.trim()) {
        const exArr = S.extractExampleArray ? S.extractExampleArray(currentPlainText) : null;
        if (exArr) mmSampleInputEl.value = `${exArr.label} = [${exArr.values.join(", ")}]`;
      }
      if (pendingVisualTrace) renderTracePreview(pendingVisualTrace);
      else if (mmUserCodeEl && mmUserCodeEl.value.trim().length >= 8) {
        pendingVisualTrace = buildLocalCodeTrace(mmUserCodeEl.value);
        if (pendingVisualTrace) renderTracePreview(pendingVisualTrace);
      }
    }
  }

  function runLocalCodeTracePreview() {
    const code = mmUserCodeEl ? mmUserCodeEl.value.trim() : "";
    if (code.length < 6) {
      if (mmTipBox) {
        mmTipBox.hidden = false;
        mmTipBox.classList.add("is-err");
        mmTipBox.textContent = "Paste your JS, Python, C++, or Java code first.";
      }
      return;
    }
    const trace = buildLocalCodeTrace(code);
    if (!trace) return;
    pendingVisualTrace = trace;
    mermaidCodeEl.value = trace.mermaid;
    if (mmTipBox) {
      mmTipBox.hidden = false;
      mmTipBox.classList.remove("is-err");
      mmTipBox.textContent = `💡 Quick Tip: ${trace.quickTip}`;
    }
    if (mermaidMetaEl) {
      mermaidMetaEl.textContent = `Local Trace · ${trace.frames.length} step frames + Flowchart + Marker + Quick Tip`;
    }
    renderTracePreview(trace);
  }

  function runAiCodeTracePreview() {
    const code = mmUserCodeEl ? mmUserCodeEl.value.trim() : "";
    if (code.length < 8) {
      runLocalCodeTracePreview();
      return;
    }
    const reqId = ++aiTraceReqSeq;
    const reqSlug = currentSlug;
    if (mmAiTraceBtn) {
      mmAiTraceBtn.disabled = true;
      mmAiTraceBtn.textContent = "Tracing...";
    }
    if (mmTipBox) {
      mmTipBox.hidden = false;
      mmTipBox.classList.remove("is-err");
      mmTipBox.textContent = "Tracing your code step-by-step with Gemini (flowchart + active marker + frames + quick tip)...";
    }

    chrome.runtime.sendMessage(
      {
        action: "visualizeCode",
        title: currentTitle || currentSlug || "Code Trace",
        plainText: currentPlainText || "",
        userCode: code,
        sampleInput: mmSampleInputEl ? mmSampleInputEl.value.trim() : ""
      },
      (res) => {
        if (reqId !== aiTraceReqSeq || reqSlug !== currentSlug) return;
        if (mmAiTraceBtn) {
          mmAiTraceBtn.disabled = false;
          mmAiTraceBtn.textContent = "✦ AI Visual Trace";
        }
        if (res && res.code === "ABORTED") return;
        if (chrome.runtime.lastError || !res || !res.ok || !res.trace) {
          if (mmTipBox) {
            mmTipBox.hidden = false;
            mmTipBox.classList.add("is-err");
            mmTipBox.textContent = res?.message || "Could not run AI trace — try Instant Local Flowchart instead.";
          }
          return;
        }
        pendingVisualTrace = res.trace;
        if (res.trace.mermaid) mermaidCodeEl.value = res.trace.mermaid;
        if (mmTipBox) {
          mmTipBox.hidden = false;
          mmTipBox.classList.remove("is-err");
          const compPrefix = res.trace.complexity ? `[${res.trace.complexity}] ` : "";
          mmTipBox.textContent = `💡 Quick Tip: ${compPrefix}${res.trace.quickTip || "Step frames ready — click Insert Visual Frames!"}`;
        }
        if (mermaidMetaEl) {
          const cnt = (res.trace.frames || []).length;
          mermaidMetaEl.textContent = `AI Trace Ready · ${cnt} animated step frame${cnt === 1 ? "" : "s"} + Flowchart + Marker + Tip`;
        }
        renderTracePreview(res.trace);
      }
    );
  }

  function openMermaidModal(initialTab = "mermaid") {
    closeInlineEditor(true);
    closeTemplateMenu();
    closeContextMenu();
    if (!mermaidModalEl) return;
    mermaidModalEl.hidden = false;
    if (!mermaidCodeEl.value.trim()) mermaidCodeEl.value = MERMAID_PRESETS.flowchart;
    switchMermaidModalTab(initialTab);
    setTimeout(async () => {
      if (mmActiveTab === "trace" && mmUserCodeEl) {
        if (!mmUserCodeEl.value.trim() && typeof globalThis.LEETHELP_GRAB_EDITOR_CODE === "function") {
          const res = await globalThis.LEETHELP_GRAB_EDITOR_CODE();
          if (res && res.ok && res.code && !mmUserCodeEl.value.trim()) {
            mmUserCodeEl.value = res.code;
            runLocalCodeTracePreview();
          }
        }
        mmUserCodeEl.focus();
      }
      else if (mmActiveTab === "rec" && mmRecExprInput) {
        renderRecTreePreview();
        mmRecExprInput.focus();
      } else {
        renderMermaidPreview();
        mermaidCodeEl.focus();
      }
    }, 20);
  }

  function closeMermaidModal() {
    if (mermaidModalEl) mermaidModalEl.hidden = true;
  }

  function insertMermaidFromModal() {
    if (mmActiveTab === "rec") {
      const depth = mmRecDepthSelect ? Number(mmRecDepthSelect.value) : 4;
      const spec = buildRecursionTreeSpec((mmRecExprInput && mmRecExprInput.value) || "fib(4)", depth);
      if (!spec || spec.items.length === 0) return;
      const c = worldCenter();
      spec.items.forEach((it) => translateItem(it, c.x, c.y));
      syncBoundConnectors(spec.items);
      closeMermaidModal();
      insertStampItems(spec.items);
      setTimeout(() => fitToView(), 30);
      setSaveStatus(`Inserted Recursion Tree (${spec.totalCount} calls)`);
      setTimeout(() => setSaveStatus("Saved"), 2000);
      return;
    }
    if (mmActiveTab === "trace") {
      if (!pendingVisualTrace && mmUserCodeEl && mmUserCodeEl.value.trim().length >= 6) {
        pendingVisualTrace = buildLocalCodeTrace(mmUserCodeEl.value);
      }
      if (!pendingVisualTrace) {
        if (mmTipBox) {
          mmTipBox.hidden = false;
          mmTipBox.classList.add("is-err");
          mmTipBox.textContent = "Paste your code and click Local Flowchart or AI Visual Trace first.";
        }
        return;
      }

      const trace = pendingVisualTrace;
      if (!trace.sourceCode && mmUserCodeEl && mmUserCodeEl.value.trim()) {
        trace.sourceCode = mmUserCodeEl.value.trim();
      }
      const stepList = Array.isArray(trace.frames) && trace.frames.length > 0
        ? trace.frames
        : [{ caption: "Flowchart Overview", activeNode: "", activeLine: 1, note: "" }];

      closeMermaidModal();
      syncActiveFrameToStoreArray();

      const sharedLayout = computeVisualTraceLayout(trace);
      const builtFrames = stepList.slice(0, MAX_FRAMES).map((st, idx) => ({
        id: genId("f"),
        items: ensureItemIds(buildFrameItemsFromVisualTrace(trace, idx, sharedLayout)),
        panX: 0,
        panY: 0,
        zoom: 1,
        caption: st.caption || `Step ${idx + 1}`
      }));

      // Compute ONE locked camera {panX, panY, zoom} fitting the union of ALL frames so every frame sits at the EXACT same screen position!
      const allUnionItems = [];
      builtFrames.forEach((bf) => allUnionItems.push(...bf.items));
      if (canvasWrap && allUnionItems.length > 0) {
        const rect = canvasWrap.getBoundingClientRect();
        if (rect.width >= 40 && rect.height >= 40) {
          const gb = getGroupBounds(allUnionItems);
          const pad = 44;
          const bw = Math.max(80, gb.w + pad * 2);
          const bh = Math.max(80, gb.h + pad * 2);
          const lockedZoom = Number(Math.max(0.28, Math.min(1.25, Math.min(rect.width / bw, rect.height / bh))).toFixed(3));
          const lockedPanX = Math.round(rect.width / 2 - (gb.x + gb.w / 2) * lockedZoom);
          const lockedPanY = Math.round(rect.height / 2 - (gb.y + gb.h / 2) * lockedZoom);
          builtFrames.forEach((bf) => {
            bf.panX = lockedPanX;
            bf.panY = lockedPanY;
            bf.zoom = lockedZoom;
          });
        }
      }

      // If current single frame is empty, replace it cleanly; otherwise append up to MAX_FRAMES!
      const startFrameIdx = (!hasAnyBoardContent() && frames.length === 1) ? 0 : frames.length;
      if (startFrameIdx === 0) {
        frames = builtFrames;
      } else {
        const room = Math.max(1, MAX_FRAMES - frames.length);
        frames.push(...builtFrames.slice(0, room));
      }

      cameraLocked = true;
      updateCamLockButton();
      loadFrameAt(Math.min(startFrameIdx, frames.length - 1), true);
      scheduleSave();
      setSaveStatus(`Inserted ${builtFrames.length} locked trace frames ▶`);
      setTimeout(() => setSaveStatus("Saved"), 2200);
      return;
    }

    if (!mermaidCodeEl) return;
    const c = worldCenter();
    const parsed = parseMermaidToItems(mermaidCodeEl.value, c.x, c.y);
    if (parsed.items.length === 0) {
      if (mermaidMetaEl) mermaidMetaEl.textContent = "Nothing to insert — check syntax.";
      return;
    }
    closeMermaidModal();
    insertStampItems(parsed.items);
    setSaveStatus(`Inserted Mermaid (${parsed.nodeCount} nodes)`);
    setTimeout(() => setSaveStatus("Saved"), 1800);
  }

  function stampTrie() {
    const c = worldCenter();
    const specs = [
      { key: "root", dx: 0, dy: -90, label: "*" },
      { key: "a", dx: -56, dy: -20, label: "a", parent: "root" },
      { key: "c", dx: 64, dy: -20, label: "c", parent: "root" },
      { key: "p", dx: -96, dy: 50, label: "p", parent: "a" },
      { key: "t", dx: -16, dy: 50, label: "t✓", parent: "a" },
      { key: "p2", dx: -96, dy: 118, label: "p✓", parent: "p" },
      { key: "a2", dx: 64, dy: 50, label: "a✓", parent: "c" }
    ];
    const byKey = new Map();
    const createdNodes = [], createdEdges = [];
    specs.forEach((s) => {
      const n = {
        id: genId("tr"), type: "node", color: activeColor, width: 2,
        cx: Math.round(c.x + s.dx), cy: Math.round(c.y + s.dy), r: 19, label: s.label
      };
      byKey.set(s.key, n);
      createdNodes.push(n);
      if (s.parent && byKey.has(s.parent)) {
        const p = byKey.get(s.parent);
        createdEdges.push({
          id: genId("te"), type: "line", color: activeColor, width: 1.6,
          x1: p.cx, y1: p.cy, x2: n.cx, y2: n.cy,
          startBind: { id: p.id }, endBind: { id: n.id }
        });
      }
    });
    insertStampItems([...createdEdges, ...createdNodes]);
  }


  // =========================================================================
  // Crisp 2K Vector PNG Export (2560px) & Coach Sketch Capture
  // =========================================================================
  function renderToOffscreenCanvas(targetWidth, cropToContent) {
    const pal = palette();
    let worldX = -panX / zoom, worldY = -panY / zoom;
    const rect = canvasWrap.getBoundingClientRect();
    let worldW = Math.max(480, Math.floor(rect.width / zoom));
    let worldH = Math.max(320, Math.floor(rect.height / zoom));

    if (cropToContent && items.length > 0) {
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const it of items) {
        const b = getItemBounds(it);
        const padLeft = it.type === "array" && it.label ? 64 : (it.type === "grid" || it.type === "window" || it.type === "bitmask") ? 28 : 16;
        const padTop = (it.type === "linkedlist" || it.type === "stack" || it.type === "queue" || it.type === "grid" || it.type === "window" || it.type === "bitmask") ? 28 : 16;
        minX = Math.min(minX, b.x - padLeft); minY = Math.min(minY, b.y - padTop);
        maxX = Math.max(maxX, b.x + b.w + 24); maxY = Math.max(maxY, b.y + b.h + 24);
      }
      const pad = 48;
      worldX = minX - pad; worldY = minY - pad;
      worldW = Math.max(520, Math.ceil(maxX - minX + pad * 2));
      worldH = Math.max(320, Math.ceil(maxY - minY + pad * 2));
    }

    let scale = targetWidth / worldW;
    if (worldH * scale > targetWidth) scale = targetWidth / worldH;
    scale = Math.max(1, Math.min(4.5, scale));

    const off = document.createElement("canvas");
    off.width = Math.round(worldW * scale);
    off.height = Math.round(worldH * scale);
    const oc = off.getContext("2d");
    oc.imageSmoothingEnabled = true;
    oc.imageSmoothingQuality = "high";
    oc.scale(scale, scale);

    drawGridBackground(oc, worldW, worldH, -worldX, -worldY, 1, pal);
    oc.save();
    oc.translate(-worldX, -worldY);
    for (const it of items) drawItem(oc, it, pal, true);
    oc.restore();

    return off;
  }

  function renderToOffscreenDataUrl(targetWidth, mime, quality, cropToContent) {
    const off = renderToOffscreenCanvas(targetWidth, cropToContent);
    return off.toDataURL(mime, quality);
  }

  function exportPng2K() {
    if (items.length === 0) {
      setSaveStatus("Draw first");
      setTimeout(() => setSaveStatus("Ready"), 1400);
      return;
    }
    const url = renderToOffscreenDataUrl(2560, "image/png", undefined, true);
    const a = document.createElement("a");
    a.href = url;
    const suffix = frames.length > 1 ? `-f${activeFrameIndex + 1}` : "";
    a.download = `leethelp-${currentSlug || "sketch"}${suffix}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSaveStatus("PNG exported");
    setTimeout(() => setSaveStatus("Saved"), 1800);
  }

  async function exportFramesWebm() {
    if (isRecordingWebm) return;
    syncActiveFrameToStoreArray();
    const nonEmpty = frames
      .map((f, idx) => ({ frame: f, idx }))
      .filter((entry) => Array.isArray(entry.frame.items) && entry.frame.items.length > 0);
    if (nonEmpty.length < 2) {
      setSaveStatus("Need 2+ frames for WebM");
      setTimeout(() => setSaveStatus("Saved"), 1800);
      return;
    }
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
      setSaveStatus("WebM unsupported in this browser");
      setTimeout(() => setSaveStatus("Saved"), 2000);
      return;
    }

    isRecordingWebm = true;
    if (frameWebmBtn) {
      frameWebmBtn.classList.add("is-rec");
      frameWebmBtn.textContent = "⏺ Rec...";
      frameWebmBtn.disabled = true;
    }
    setSaveStatus("Recording WebM...");

    try {
      const pal = palette();
      const W = 1280, H = 720, headerH = 52;
      const prevItems = items;
      const rendered = nonEmpty.map(({ frame, idx }) => {
        items = frame.items;
        return { canvas: renderToOffscreenCanvas(1220, true), idx, caption: frame.caption || "" };
      });
      items = prevItems;

      const stage = document.createElement("canvas");
      stage.width = W; stage.height = H;
      const sc = stage.getContext("2d");

      const mimeOptions = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
      const mime = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
      const stream = stage.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2600000 });
      const chunks = [];
      rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };

      const donePromise = new Promise((resolve) => { rec.onstop = resolve; });
      const drawSlide = (entry, stepNum) => {
        sc.fillStyle = pal.bg;
        sc.fillRect(0, 0, W, H);
        sc.fillStyle = pal.nodeFill;
        sc.fillRect(0, 0, W, headerH);
        sc.fillStyle = pal.green;
        sc.font = "700 17px -apple-system, BlinkMacSystemFont, sans-serif";
        sc.textAlign = "left"; sc.textBaseline = "middle";
        const capStr = entry.caption ? ` — ${entry.caption}` : "";
        sc.fillText(`Frame ${stepNum}/${rendered.length}${capStr}`, 24, headerH / 2);
        sc.fillStyle = pal.muted;
        sc.font = "600 14px Menlo, Monaco, Consolas, monospace";
        sc.textAlign = "right";
        sc.fillText(`${currentTitle || currentSlug || "LeetHelp Board"}`, W - 24, headerH / 2);

        const availW = W - 48, availH = H - headerH - 40;
        const scale = Math.min(availW / Math.max(1, entry.canvas.width), availH / Math.max(1, entry.canvas.height), 1);
        const dw = Math.round(entry.canvas.width * scale);
        const dh = Math.round(entry.canvas.height * scale);
        sc.drawImage(entry.canvas, Math.round((W - dw) / 2), Math.round(headerH + 20 + (availH - dh) / 2), dw, dh);
      };

      const perFrameMs = playSpeed === 2 ? 750 : playSpeed === 0.5 ? 1900 : 1200;
      drawSlide(rendered[0], 1);
      rec.start(120);

      for (let i = 0; i < rendered.length; i++) {
        drawSlide(rendered[i], i + 1);
        await new Promise((r) => setTimeout(r, perFrameMs));
      }
      // Brief final-frame hold
      await new Promise((r) => setTimeout(r, 400));
      rec.stop();
      await donePromise;
      stream.getTracks().forEach((t) => t.stop());

      const blob = new Blob(chunks, { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `leethelp-${currentSlug || "trace"}-replay.webm`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setSaveStatus(`WebM exported (${rendered.length}f)`);
      setTimeout(() => setSaveStatus("Saved"), 2200);
    } catch (_) {
      setSaveStatus("WebM export failed");
      setTimeout(() => setSaveStatus("Saved"), 1800);
    } finally {
      isRecordingWebm = false;
      if (frameWebmBtn) {
        frameWebmBtn.classList.remove("is-rec");
        frameWebmBtn.textContent = "⏺ WebM";
      }
      renderFrameBar();
    }
  }

  function exportAllFramesStripPng() {
    syncActiveFrameToStoreArray();
    const nonEmpty = frames
      .map((f, idx) => ({ frame: f, idx }))
      .filter((entry) => Array.isArray(entry.frame.items) && entry.frame.items.length > 0);
    if (nonEmpty.length === 0) {
      setSaveStatus("Draw first");
      setTimeout(() => setSaveStatus("Ready"), 1400);
      return;
    }
    if (nonEmpty.length === 1) {
      exportPng2K();
      return;
    }

    const pal = palette();
    const stripW = 1600;
    const headerH = 54;
    const frameHeadH = 34;
    const padX = 28;
    const gapY = 24;
    const prevItems = items;

    const renderedPanels = nonEmpty.map(({ frame, idx }) => {
      items = frame.items;
      const off = renderToOffscreenCanvas(stripW - padX * 2, true);
      const maxPanelH = 920;
      let dw = off.width, dh = off.height;
      if (dw > stripW - padX * 2) {
        const sc = (stripW - padX * 2) / dw;
        dw = Math.round(dw * sc); dh = Math.round(dh * sc);
      }
      if (dh > maxPanelH) {
        const sc = maxPanelH / dh;
        dw = Math.round(dw * sc); dh = Math.round(dh * sc);
      }
      return { canvas: off, dw, dh, idx, caption: frame.caption || "" };
    });
    items = prevItems;

    const totalH = headerH + padX + renderedPanels.reduce((acc, p) => acc + frameHeadH + p.dh + gapY, 0);
    const out = document.createElement("canvas");
    out.width = stripW;
    out.height = Math.min(12000, totalH);
    const oc = out.getContext("2d");
    oc.fillStyle = pal.bg;
    oc.fillRect(0, 0, out.width, out.height);

    // Top Story Header
    oc.fillStyle = pal.nodeFill;
    oc.fillRect(0, 0, stripW, headerH);
    oc.fillStyle = pal.green;
    oc.font = "700 18px -apple-system, BlinkMacSystemFont, sans-serif";
    oc.textAlign = "left"; oc.textBaseline = "middle";
    oc.fillText("LeetHelp DSA Story Strip", padX, headerH / 2);
    oc.fillStyle = pal.ink;
    oc.font = "600 16px -apple-system, BlinkMacSystemFont, sans-serif";
    oc.textAlign = "right";
    oc.fillText(`${currentTitle || currentSlug || "Sketch"} · ${nonEmpty.length} Frames`, stripW - padX, headerH / 2);

    let y = headerH + 20;
    for (const p of renderedPanels) {
      if (y + frameHeadH + p.dh > out.height) break;
      const label = p.caption ? `Frame ${p.idx + 1} — ${p.caption}` : `Frame ${p.idx + 1}`;
      oc.fillStyle = pal.muted;
      oc.font = "700 14px Menlo, Monaco, Consolas, monospace";
      oc.textAlign = "left"; oc.textBaseline = "middle";
      oc.fillText(label, padX, y + frameHeadH / 2);
      y += frameHeadH;

      const x = Math.round((stripW - p.dw) / 2);
      oc.drawImage(p.canvas, x, y, p.dw, p.dh);
      oc.strokeStyle = pal.muted;
      oc.globalAlpha = 0.3;
      oc.lineWidth = 1.5;
      oc.strokeRect(x, y, p.dw, p.dh);
      oc.globalAlpha = 1;
      y += p.dh + gapY;
    }

    const a = document.createElement("a");
    a.href = out.toDataURL("image/png");
    a.download = `leethelp-${currentSlug || "sketch"}-strip.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setSaveStatus(`Strip PNG (${nonEmpty.length}f)`);
    setTimeout(() => setSaveStatus("Saved"), 1800);
  }

  function summarizeFramesList(frameList) {
    const list = Array.isArray(frameList) ? frameList : [];
    const lines = [];
    list.forEach((f, idx) => {
      const fItems = Array.isArray(f.items) ? f.items : [];
      if (fItems.length === 0 && !f.caption) return;
      const parts = [];
      if (f.caption) parts.push(f.caption.trim());
      for (const it of fItems) {
        if (it.type === "note") {
          const body = String(it.text || "").replace(/\n+/g, "; ").trim();
          parts.push(`[${it.title || "Note"}] ${body}`);
        } else if (it.type === "array" && (it.values || []).some(Boolean)) {
          parts.push(`${it.label || "arr"} = [${it.values.join(", ")}]`);
        } else if (it.type === "hashmap" && (it.rows || []).some((r) => r[0] || r[1])) {
          const pairs = it.rows.filter((r) => r[0] || r[1]).map((r) => `${r[0]}:${r[1]}`).join(", ");
          parts.push(`map{${pairs}}`);
        } else if (it.type === "heap" && (it.values || []).some(Boolean)) {
          parts.push(`${it.kind === "max" ? "maxHeap" : "minHeap"}[${it.values.join(", ")}]`);
        } else if (it.type === "bitmask") {
          const dec = (it.bits || []).reduce((a, b) => a * 2 + (b ? 1 : 0), 0);
          parts.push(`bits=${(it.bits || []).join("")} (${dec})`);
        } else if (it.type === "codeblock" && it.code) {
          parts.push(`code(${it.activeLine ? `L${it.activeLine}` : `${it.code.split("\n").length}L`})`);
        } else if (it.type === "intervals" && Array.isArray(it.intervals)) {
          parts.push(`intervals[${it.intervals.map(([s, e]) => `[${s},${e}]`).join(",")}]`);
        } else if (it.type === "window" && it.label) {
          parts.push(`window(${it.label})`);
        } else if (it.type === "text" && it.text && it.text.trim()) {
          parts.push(it.text.trim().replace(/\n+/g, " / ").slice(0, 90));
        }
      }
      if (parts.length > 0) {
        const prefix = list.length > 1 ? `F${idx + 1}: ` : "• ";
        lines.push(`${prefix}${parts.slice(0, 6).join(" | ")}`);
      }
    });
    return lines.join("\n").slice(0, 1200);
  }

  function buildBoardSummaryText(expectedSlug = null) {
    if (expectedSlug && currentSlug !== expectedSlug) return "";
    syncActiveFrameToStoreArray();
    return summarizeFramesList(frames);
  }

  function detectCodeFenceLang(src) {
    const s = String(src || "");
    if (/^\s*(?:class\s+Solution\s*:\s*$|def\s+\w+\s*\()/m.test(s)) return "python";
    if (/\b(?:vector<|unordered_map<|#include\b|std::)/.test(s)) return "cpp";
    if (/\b(?:public\s+class\b|HashMap<|ArrayList<|System\.out)/.test(s)) return "java";
    if (/\bfunc\s+\w+\s*\(.*\)\s*(?:\w+|\()/.test(s) && /:=/.test(s)) return "go";
    if (/\b(?:fn\s+\w+|impl\s+Solution|let\s+mut\b)/.test(s)) return "rust";
    if (/^\s*SELECT\b[\s\S]*\bFROM\b/i.test(s)) return "sql";
    if (/\b(?:function\b|const\b|let\b|var\b|=>)/.test(s)) return "javascript";
    return "";
  }

  async function copyDiscussMarkdownFromBoard() {
    const boardSummary = buildBoardSummaryText();
    let code = "";
    let codeLang = "";
    // Prefer Code Block on board, else grab live Monaco editor code!
    const cb = items.find((it) => it.type === "codeblock" && it.code && it.code.trim());
    if (cb) {
      code = cb.code.trim();
      codeLang = cb.lang || detectCodeFenceLang(code);
    } else if (typeof globalThis.LEETHELP_GRAB_EDITOR_CODE === "function") {
      const res = await globalThis.LEETHELP_GRAB_EDITOR_CODE();
      if (res && res.ok && res.code) {
        code = res.code.trim();
        codeLang = res.language || detectCodeFenceLang(code);
      }
    }

    chrome.storage.local.get(S.NOTES_STORAGE_KEY, async (data) => {
      const noteObj = (data[S.NOTES_STORAGE_KEY] && currentSlug && data[S.NOTES_STORAGE_KEY][currentSlug]) || null;
      const comp = S.decodeConstraints ? S.decodeConstraints(currentPlainText) : null;
      const md = S.buildDiscussMarkdown({
        title: currentTitle || currentSlug || "LeetCode Solution",
        slug: currentSlug || "",
        noteText: noteObj ? noteObj.text : "",
        tags: noteObj ? noteObj.tags : [],
        mistakes: noteObj ? noteObj.mistakes : [],
        complexity: comp,
        boardSummary,
        code,
        codeLang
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
      if (copied) {
        setSaveStatus("Discuss MD copied ✓");
        if (copyMdBtn) {
          copyMdBtn.textContent = "Copied MD ✓";
          copyMdBtn.classList.add("lh-wb-copied");
          setTimeout(() => {
            if (copyMdBtn) {
              copyMdBtn.textContent = "Copy MD";
              copyMdBtn.classList.remove("lh-wb-copied");
            }
          }, 1800);
        }
        setTimeout(() => setSaveStatus("Saved"), 1800);
      } else {
        setSaveStatus("Clipboard blocked");
        setTimeout(() => setSaveStatus("Saved"), 1500);
      }
    });
  }

  function sendBoardSummaryToNote() {
    if (!currentSlug) return;
    const summary = buildBoardSummaryText();
    if (!summary) {
      setSaveStatus("Add text/templates first");
      setTimeout(() => setSaveStatus("Ready"), 1600);
      return;
    }

    chrome.storage.local.get(S.NOTES_STORAGE_KEY, (data) => {
      const map = data[S.NOTES_STORAGE_KEY] && typeof data[S.NOTES_STORAGE_KEY] === "object"
        ? { ...data[S.NOTES_STORAGE_KEY] }
        : Object.create(null);
      const existing = map[currentSlug] || {
        slug: currentSlug,
        title: currentTitle || currentSlug,
        text: "",
        tags: [],
        confidence: null,
        nextReviewAt: null
      };
      const block = `[Board Snapshot]\n${summary}`;
      const nextText = existing.text && existing.text.trim()
        ? `${existing.text.trim()}\n\n${block}`.slice(0, 4000)
        : block;
      map[currentSlug] = {
        ...existing,
        title: currentTitle || existing.title || currentSlug,
        text: nextText,
        updatedAt: Date.now()
      };
      chrome.storage.local.set({ [S.NOTES_STORAGE_KEY]: map }, () => {
        setSaveStatus("Sent to Note ✓");
        if (sendNoteBtn) {
          sendNoteBtn.textContent = "Noted ✓";
          sendNoteBtn.classList.add("lh-wb-copied");
          setTimeout(() => {
            if (sendNoteBtn) {
              sendNoteBtn.textContent = "→ Note";
              sendNoteBtn.classList.remove("lh-wb-copied");
            }
          }, 1800);
        }
        setTimeout(() => setSaveStatus("Saved"), 1800);
      });
    });
  }

  async function copyPng2KToClipboard() {
    if (items.length === 0) {
      setSaveStatus("Draw first");
      setTimeout(() => setSaveStatus("Ready"), 1400);
      return;
    }
    try {
      if (!navigator.clipboard || !navigator.clipboard.write || typeof ClipboardItem === "undefined") {
        exportPng2K();
        return;
      }
      const off = renderToOffscreenCanvas(2560, true);
      const blob = await new Promise((resolve) => off.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("Blob failed");
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      setSaveStatus("PNG copied");
      if (copy2kBtn) {
        copy2kBtn.textContent = "Copied ✓";
        copy2kBtn.classList.add("lh-wb-copied");
        setTimeout(() => {
          if (copy2kBtn) {
            copy2kBtn.textContent = "Copy PNG";
            copy2kBtn.classList.remove("lh-wb-copied");
          }
        }, 1800);
      }
      setTimeout(() => setSaveStatus("Saved"), 1800);
    } catch (_) {
      setSaveStatus("Clipboard blocked — downloading");
      exportPng2K();
    }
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

  function runCoachSketch() {
    if (items.length === 0) {
      coachDrawer.hidden = false;
      coachMeta.textContent = "Empty board";
      coachBody.textContent = "Draw an array, tree, pointer trace, or DP table on the board first so Coach can review your thinking.";
      return;
    }

    const reqId = ++sketchCoachReqSeq;
    const reqSlug = currentSlug;
    coachBtn.disabled = true;
    coachBtn.textContent = "Reviewing...";
    coachDrawer.hidden = false;
    coachMeta.textContent = "Analyzing sketch...";
    coachBody.textContent = "Sending your board snapshot to Gemini for a no-spoiler Socratic nudge...";

    const imageDataUrl = renderToOffscreenDataUrl(1024, "image/jpeg", 0.88, true);

    chrome.runtime.sendMessage(
      { action: "coachSketch", slug: currentSlug, title: currentTitle, plainText: currentPlainText, imageDataUrl },
      (res) => {
        if (reqId !== sketchCoachReqSeq || reqSlug !== currentSlug) return;
        coachBtn.disabled = false;
        coachBtn.textContent = "Coach Sketch";
        if (res && res.code === "ABORTED") return;
        if (!coachDrawer || !coachDrawer.isConnected) return;

        coachBody.textContent = "";
        if (chrome.runtime.lastError || !res || !res.ok) {
          coachMeta.textContent = res?.code === "MISSING_KEY" ? "API Key Needed" : "Error";
          const msg = document.createElement("div");
          msg.textContent = res?.message || "Could not review sketch right now.";
          coachBody.appendChild(msg);
          if (res?.code === "MISSING_KEY" || res?.code === "INVALID_KEY") {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "lh-primary-btn";
            btn.style.marginTop = "8px";
            btn.textContent = "Open Settings";
            btn.addEventListener("click", () => chrome.runtime.sendMessage({ action: "openOptions" }));
            coachBody.appendChild(btn);
          }
          return;
        }

        const modelMeta = S.getModelMeta(res.model);
        coachMeta.textContent = res.fallbackFrom
          ? `${modelMeta.shortLabel} (Fallback${res.fallbackReason ? `: ${res.fallbackReason}` : ""})`
          : `${res.language} · ${modelMeta.shortLabel}`;
        appendFormattedInlineText(coachBody, res.text);
      }
    );
  }

  // =========================================================================
  // ZERO-SLAM FLOATING INSPECTOR PILL (Steppers, Quick Fill, Node Spawners)
  // =========================================================================
  function makePropBtn(label, title, onClick, isActive = false, extraClass = "") {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lh-wb-prop-btn" + (isActive ? " active" : "") + (extraClass ? ` ${extraClass}` : "");
    b.textContent = label;
    if (title) b.title = title;
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      onClick();
    });
    return b;
  }

  function makeStepper(prefix, countText, onMinus, onPlus, disableMinus, disablePlus, titlePrefix = "") {
    const wrap = document.createElement("span");
    wrap.className = "lh-wb-stepper";
    if (prefix) {
      const p = document.createElement("span");
      p.className = "lh-wb-step-lbl";
      p.textContent = prefix;
      wrap.appendChild(p);
    }
    const bMinus = document.createElement("button");
    bMinus.type = "button";
    bMinus.className = "lh-wb-step-btn";
    bMinus.textContent = "−";
    bMinus.disabled = Boolean(disableMinus);
    bMinus.title = `Decrease ${titlePrefix || prefix}`;
    bMinus.addEventListener("click", (e) => { e.stopPropagation(); onMinus(); });

    const val = document.createElement("span");
    val.className = "lh-wb-step-val";
    val.textContent = String(countText);

    const bPlus = document.createElement("button");
    bPlus.type = "button";
    bPlus.className = "lh-wb-step-btn";
    bPlus.textContent = "+";
    bPlus.disabled = Boolean(disablePlus);
    bPlus.title = `Increase ${titlePrefix || prefix}`;
    bPlus.addEventListener("click", (e) => { e.stopPropagation(); onPlus(); });

    wrap.appendChild(bMinus);
    wrap.appendChild(val);
    wrap.appendChild(bPlus);
    return wrap;
  }

  function addPropSep() {
    const sep = document.createElement("span");
    sep.className = "lh-wb-sep";
    propsBar.appendChild(sep);
  }

  function renderPropsBar() {
    if (!propsBar) return;
    propsBar.textContent = "";

    const selList = getSelectedItems();
    const sel = selList.length === 1 ? selList[0] : null;
    const showEraserControls = activeTool === "eraser";
    const showLaserControls = activeTool === "laser";
    const showTextControls = activeTool === "text" || (sel && sel.type === "text");
    const showShapeControls = (activeTool === "rect" || activeTool === "circle") || (sel && (sel.type === "rect" || sel.type === "circle"));

    if (selList.length === 0 && !showTextControls && !showShapeControls && !showEraserControls && !showLaserControls) {
      propsBar.classList.remove("is-visible");
      return;
    }

    propsBar.classList.add("is-visible");

    // 0a. Dual Eraser Mode Controls (Object Eraser vs Spot/Partial Eraser + Size Stepper)
    if (showEraserControls) {
      const lbl = document.createElement("span");
      lbl.className = "lh-wb-prop-label";
      lbl.textContent = "Eraser:";
      propsBar.appendChild(lbl);

      propsBar.appendChild(makePropBtn("Object", "Delete entire touched object", () => {
        eraserMode = "object";
        eraserCursorWorld = null;
        updateCanvasCursor();
        renderPropsBar();
        render();
      }, eraserMode === "object"));

      propsBar.appendChild(makePropBtn("Spot (Partial)", "Erase only where you click/drag (slices strokes & clears single cells)", () => {
        eraserMode = "spot";
        updateCanvasCursor();
        renderPropsBar();
        render();
      }, eraserMode === "spot"));

      if (eraserMode === "spot") {
        propsBar.appendChild(makeStepper("Size", `${eraserSize}px`,
          () => { eraserSize = Math.max(8, eraserSize - 4); renderPropsBar(); render(); },
          () => { eraserSize = Math.min(48, eraserSize + 4); renderPropsBar(); render(); },
          eraserSize <= 8, eraserSize >= 48, "eraser brush size"
        ));
      }
      return;
    }

    // 0b. Enhanced iPad / Samsung Notes Style Laser Controls
    if (showLaserControls) {
      const lbl = document.createElement("span");
      lbl.className = "lh-wb-prop-label";
      lbl.textContent = "Laser:";
      propsBar.appendChild(lbl);

      propsBar.appendChild(makePropBtn("Trail", "Glowing comet ribbon that fades behind your cursor", () => {
        laserMode = "trail"; renderPropsBar();
      }, laserMode === "trail"));

      propsBar.appendChild(makePropBtn("Hold", "iPad/GoodNotes style: draw circles or underlines that hold bright before fading", () => {
        laserMode = "hold"; renderPropsBar();
      }, laserMode === "hold"));

      propsBar.appendChild(makePropBtn("Dot", "Pulsing laser spotlight pointer (zero clutter)", () => {
        laserMode = "dot"; renderPropsBar();
      }, laserMode === "dot"));

      if (laserMode !== "dot") {
        addPropSep();
        const speedLabel = laserFadeMs <= 900 ? "Fast" : laserFadeMs <= 1800 ? "Med" : "Slow";
        propsBar.appendChild(makePropBtn(`Fade: ${speedLabel}`, "Cycle laser fade duration (0.8s / 1.5s / 3.0s)", () => {
          laserFadeMs = laserFadeMs <= 900 ? 1500 : laserFadeMs <= 1800 ? 3000 : 800;
          renderPropsBar();
        }));
      }

      propsBar.appendChild(makePropBtn("Rainbow", "Toggle rainbow neon laser glow", () => {
        laserRainbow = !laserRainbow; renderPropsBar();
      }, laserRainbow));
      return;
    }

    // 0c. Shape Controls (Fill + Shape Variant + Label)
    if (showShapeControls && !showTextControls) {
      const curFilled = sel && (sel.type === "rect" || sel.type === "circle") ? Boolean(sel.filled) : activeShapeFill;
      propsBar.appendChild(makePropBtn(curFilled ? "Fill: On" : "Fill: Off", "Toggle subtle translucent fill", () => {
        activeShapeFill = !curFilled;
        if (sel && (sel.type === "rect" || sel.type === "circle")) {
          pushUndoSnapshot();
          sel.filled = activeShapeFill;
          render();
          scheduleSave();
        }
        renderPropsBar();
      }, curFilled));

      if (sel && sel.type === "rect") {
        const curSh = sel.shape || "rect";
        const shNames = { rect: "Rect ▢", round: "Pill ▢", diamond: "Diamond ◇", triangle: "Tri △" };
        propsBar.appendChild(makePropBtn(shNames[curSh] || "Rect ▢", "Cycle Rectangle / Rounded Pill / Diamond / Triangle", () => {
          pushUndoSnapshot();
          const order = ["rect", "round", "diamond", "triangle"];
          sel.shape = order[(order.indexOf(curSh) + 1) % order.length];
          renderPropsBar(); render(); scheduleSave();
        }, curSh !== "rect"));

        propsBar.appendChild(makePropBtn("Dashed", "Toggle dashed border", () => {
          pushUndoSnapshot(); sel.dashed = !sel.dashed; renderPropsBar(); render(); scheduleSave();
        }, Boolean(sel.dashed)));

        propsBar.appendChild(makePropBtn("Label", "Add/edit text inside shape (or double-click)", () => {
          const b = getItemBounds(sel);
          openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, Math.min(200, Math.max(90, b.w - 16)), 28, sel.label || "", {
            color: sel.color, placeholder: "Label",
            onCommit: (val) => {
              pushUndoSnapshot();
              const v = val.trim().slice(0, 60);
              if (v) sel.label = v; else delete sel.label;
              render(); scheduleSave();
            }
          });
        }));
      }
    }

    // 1. Rich Text Controls (Size, Bold, Italic, Underline, Align, Mono/Sans/Hand, Pill, Unwrap)
    if (showTextControls) {
      const curSize = Math.round(sel && sel.type === "text" ? (sel.size || 16) : activeTextSize);
      const curBold = sel && sel.type === "text" ? Boolean(sel.bold) : activeTextBold;
      const curItalic = sel && sel.type === "text" ? Boolean(sel.italic) : activeTextItalic;
      const curUnder = sel && sel.type === "text" ? Boolean(sel.underline) : activeTextUnderline;
      const curAlign = sel && sel.type === "text" ? (sel.align || "left") : activeTextAlign;
      const curFont = sel && sel.type === "text" ? (sel.font || "mono") : activeTextFont;
      const curBg = sel && sel.type === "text" ? Boolean(sel.bgPill) : activeTextBg;

      const setSize = (next) => {
        const clamped = Math.max(10, Math.min(96, next));
        activeTextSize = clamped;
        if (sel && sel.type === "text") {
          pushUndoSnapshot(); sel.size = clamped; render(); scheduleSave();
        }
        renderPropsBar();
      };

      propsBar.appendChild(makeStepper("Size", `${curSize}px`, () => setSize(curSize - 2), () => setSize(curSize + 2), curSize <= 10, curSize >= 96, "font size"));

      propsBar.appendChild(makePropBtn("B", "Bold", () => {
        activeTextBold = !curBold;
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.bold = activeTextBold; render(); scheduleSave(); }
        renderPropsBar();
      }, curBold));

      propsBar.appendChild(makePropBtn("I", "Italic", () => {
        activeTextItalic = !curItalic;
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.italic = activeTextItalic; render(); scheduleSave(); }
        renderPropsBar();
      }, curItalic));

      propsBar.appendChild(makePropBtn("U", "Underline", () => {
        activeTextUnderline = !curUnder;
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.underline = activeTextUnderline; render(); scheduleSave(); }
        renderPropsBar();
      }, curUnder));

      const alignLbl = curAlign === "center" ? "≡ C" : curAlign === "right" ? "≡ R" : "≡ L";
      propsBar.appendChild(makePropBtn(alignLbl, "Cycle Left / Center / Right alignment", () => {
        const order = ["left", "center", "right"];
        activeTextAlign = order[(order.indexOf(curAlign) + 1) % order.length];
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.align = activeTextAlign; render(); scheduleSave(); }
        renderPropsBar();
      }, curAlign !== "left"));

      const fontLbl = curFont === "sans" ? "Sans" : curFont === "hand" ? "Hand" : "Mono";
      propsBar.appendChild(makePropBtn(fontLbl, "Cycle Mono / Sans / Hand font", () => {
        const order = ["mono", "sans", "hand"];
        activeTextFont = order[(order.indexOf(curFont) + 1) % order.length];
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.font = activeTextFont; render(); scheduleSave(); }
        renderPropsBar();
      }, true));

      propsBar.appendChild(makePropBtn("Pill", "Toggle tinted badge background behind text", () => {
        activeTextBg = !curBg;
        if (sel && sel.type === "text") { pushUndoSnapshot(); sel.bgPill = activeTextBg; render(); scheduleSave(); }
        renderPropsBar();
      }, curBg));

      if (sel && sel.type === "text" && sel.maxWidth) {
        propsBar.appendChild(makePropBtn("Unwrap", "Auto-expand to single line (or drag side handle wider)", () => {
          pushUndoSnapshot(); delete sel.maxWidth; renderPropsBar(); render(); scheduleSave();
        }));
      }

      if (!sel) {
        propsBar.appendChild(makePropBtn("Paste", "Paste clipboard text (or Ctrl+V)", async () => {
          try {
            if (navigator.clipboard && navigator.clipboard.readText) {
              const txt = await navigator.clipboard.readText();
              if (txt && txt.trim()) { const c = worldCenter(); insertTextOrArrayAt(txt, c.x, c.y); return; }
            }
          } catch (_) {}
          setSaveStatus("Press Ctrl+V to paste");
          setTimeout(() => setSaveStatus("Ready"), 1600);
        }));
      }
    }

    // 2. Selected Item / Group Controls (Bulk Import + Fill on EVERY DSA Template!)
    if (selList.length > 0) {
      if (showTextControls || showShapeControls) addPropSep();

      if (sel) {
        if (sel.type === "array") {
          propsBar.appendChild(makeStepper("Cells", sel.values.length,
            () => {
              if (sel.values.length > 1) {
                pushUndoSnapshot();
                sel.values.pop();
                if (sel.highlights) delete sel.highlights[sel.values.length];
                syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
              }
            },
            () => { if (sel.values.length < 16) { pushUndoSnapshot(); sel.values.push(""); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.values.length <= 1, sel.values.length >= 16, "array cells"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import comma-separated values (e.g. 2, 7, 11, 15)", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + (sel.cellH || 40) / 2, Math.min(200, Math.max(140, b.w)), 30, sel.values.join(", "), {
              color: sel.color, placeholder: "2, 7, 11, 15",
              onCommit: (val) => {
                const parsed = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().slice(0, 7)).slice(0, 16);
                if (parsed.length > 0) {
                  pushUndoSnapshot();
                  sel.values = parsed;
                  if (sel.highlights) Object.keys(sel.highlights).forEach((k) => { if (Number(k) >= parsed.length) delete sel.highlights[k]; });
                  syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("1..N", "Fill cells with 1..N", () => {
            pushUndoSnapshot(); sel.values = sel.values.map((_, i) => String(i + 1)); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill 0", "Fill all cells with 0", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => "0"); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Sort", "Sort numeric values ascending", () => {
            pushUndoSnapshot();
            const paired = sel.values.map((v, i) => ({ v, hl: sel.highlights ? sel.highlights[i] : null }));
            paired.sort((x, y) => {
              const a = x.v, b = y.v, na = Number(a), nb = Number(b);
              if (a === "" && b === "") return 0;
              if (a === "") return 1; if (b === "") return -1;
              return (!Number.isNaN(na) && !Number.isNaN(nb)) ? na - nb : String(a).localeCompare(String(b));
            });
            sel.values = paired.map((p) => p.v);
            if (sel.highlights) {
              const nextHl = {};
              paired.forEach((p, i) => { if (p.hl) nextHl[i] = p.hl; });
              sel.highlights = nextHl;
            }
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Rev", "Reverse array values", () => {
            pushUndoSnapshot();
            const n = sel.values.length;
            sel.values.reverse();
            if (sel.highlights) {
              const nextHl = {};
              Object.entries(sel.highlights).forEach(([k, col]) => {
                const idx = Number(k);
                if (idx >= 0 && idx < n) nextHl[n - 1 - idx] = col;
              });
              sel.highlights = nextHl;
            }
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn(sel.indexBase === 1 ? "1-Idx" : "0-Idx", "Toggle 0-based / 1-based indices", () => {
            pushUndoSnapshot(); sel.indexBase = sel.indexBase === 1 ? 0 : 1; renderPropsBar(); render(); scheduleSave();
          }, sel.indexBase === 1));
          propsBar.appendChild(makePropBtn("Step R →", "Auto-duplicate frame, advance R pointer 1 cell, tint subarray & update sum", () => {
            stepArrayWindow(sel, "R");
          }));
          propsBar.appendChild(makePropBtn("Step L →", "Auto-duplicate frame, shrink L pointer 1 cell, tint subarray & update sum", () => {
            stepArrayWindow(sel, "L");
          }));
          propsBar.appendChild(makePropBtn("BS ←", "Binary Search: init lo/mid/hi or narrow hi = mid (dims right half)", () => {
            stepBinarySearch(sel, "left");
          }));
          propsBar.appendChild(makePropBtn("BS →", "Binary Search: init lo/mid/hi or narrow lo = mid + 1 (dims left half)", () => {
            stepBinarySearch(sel, "right");
          }));
          propsBar.appendChild(makePropBtn("⇄ Swap", "Swap values at L/R pointers (or highlighted cells) into next animated frame", () => {
            swapArrayPointers(sel);
          }));
          propsBar.appendChild(makePropBtn("+ Ptr", "Drop pointer arrow below cell 0", () => {
            stampPointer({ x: sel.x + (sel.cellW || 52) / 2, y: sel.y + (sel.cellH || 40) + 22 });
          }));
          propsBar.appendChild(makePropBtn("Label", "Edit variable name (e.g. nums)", () => {
            openCellInlineEditor(sel.x - 36, sel.y + (sel.cellH || 40) / 2, 72, 26, sel.label || "", {
              color: sel.color, placeholder: "nums",
              onCommit: (val) => { pushUndoSnapshot(); sel.label = val.trim().slice(0, 10); render(); scheduleSave(); }
            });
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear all cell values & tints", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => ""); delete sel.highlights; render(); scheduleSave();
          }));
        } else if (sel.type === "grid") {
          const r = sel.rows || 4, c = sel.cols || 4;
          const pruneGridBounds = (maxR, maxC) => {
            [sel.cells, sel.highlights].forEach((map) => {
              if (!map) return;
              Object.keys(map).forEach((k) => {
                const [ri, ci] = k.split(",").map(Number);
                if (ri >= maxR || ci >= maxC) delete map[k];
              });
            });
            if (Array.isArray(sel.rowLabels) && sel.rowLabels.length > maxR) sel.rowLabels = sel.rowLabels.slice(0, maxR);
            if (Array.isArray(sel.colLabels) && sel.colLabels.length > maxC) sel.colLabels = sel.colLabels.slice(0, maxC);
          };
          propsBar.appendChild(makeStepper("Rows", r,
            () => { if (r > 2) { pushUndoSnapshot(); sel.rows = r - 1; pruneGridBounds(sel.rows, sel.cols || 4); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (r < 10) { pushUndoSnapshot(); sel.rows = r + 1; renderPropsBar(); render(); scheduleSave(); } },
            r <= 2, r >= 10, "rows"
          ));
          propsBar.appendChild(makeStepper("Cols", c,
            () => { if (c > 2) { pushUndoSnapshot(); sel.cols = c - 1; pruneGridBounds(sel.rows || 4, sel.cols); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (c < 10) { pushUndoSnapshot(); sel.cols = c + 1; renderPropsBar(); render(); scheduleSave(); } },
            c <= 2, c >= 10, "columns"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import 2D matrix (e.g. [[1,2],[3,4]] or 1,2; 3,4)", () => {
            const b = getItemBounds(sel);
            const curRows = [];
            for (let ri = 0; ri < r; ri++) {
              const rowArr = [];
              for (let ci = 0; ci < c; ci++) rowArr.push((sel.cells && sel.cells[`${ri},${ci}`]) || "");
              curRows.push(rowArr.join(","));
            }
            openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 200, 30, curRows.join("; "), {
              color: sel.color, placeholder: "[[1,2],[3,4]] or 1,2; 3,4",
              onCommit: (val) => {
                const raw = val.trim();
                if (!raw) return;
                let mat = null;
                if (raw.startsWith("[")) {
                  try {
                    const parsed = JSON.parse(raw.replace(/'/g, '"'));
                    if (Array.isArray(parsed) && Array.isArray(parsed[0])) {
                      mat = parsed.slice(0, 10).map((row) => row.slice(0, 10).map((v) => String(v).slice(0, 5)));
                    }
                  } catch (_) {}
                }
                if (!mat) {
                  mat = raw.split(";").map((rowStr) => rowStr.split(",").map((s) => s.trim().slice(0, 5))).filter((row) => row.length > 0).slice(0, 10);
                }
                if (mat && mat.length > 0) {
                  pushUndoSnapshot();
                  sel.rows = Math.max(2, Math.min(10, mat.length));
                  sel.cols = Math.max(2, Math.min(10, Math.max(...mat.map((x) => x.length))));
                  sel.cells = {};
                  mat.forEach((row, ri) => row.forEach((v, ci) => { if (v !== "") sel.cells[`${ri},${ci}`] = v; }));
                  renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          const curRule = sel.dpRule || "paths";
          const curRuleMeta = DP_RULES.find((x) => x.id === curRule) || DP_RULES[0];
          propsBar.appendChild(makePropBtn(`Rule: ${curRuleMeta.label}`, "Cycle DP Auto-Fill preset: Grid Paths / 2D Prefix / Min Path / LCS", () => {
            pushUndoSnapshot();
            const idx = DP_RULES.findIndex((x) => x.id === curRule);
            sel.dpRule = DP_RULES[(idx + 1) % DP_RULES.length].id;
            renderPropsBar(); scheduleSave();
          }, true));
          propsBar.appendChild(makePropBtn("Step DP →", "Auto-fill next DP cell into a new frame with ← ↑ ↖ dependency arrows", () => {
            stepDpGridFill(sel, false);
          }));
          propsBar.appendChild(makePropBtn("Fill DP", "Auto-fill entire DP table using selected rule", () => {
            stepDpGridFill(sel, true);
          }));
          propsBar.appendChild(makePropBtn("Base 0", "Fill row 0 & col 0 with 0", () => {
            pushUndoSnapshot();
            if (!sel.cells) sel.cells = {};
            for (let ri = 0; ri < (sel.rows || 4); ri++) sel.cells[`${ri},0`] = "0";
            for (let ci = 0; ci < (sel.cols || 4); ci++) sel.cells[`0,${ci}`] = "0";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Axes", "Label row & col axes with strings (e.g. '-abc, -def')", () => {
            const curR = Array.isArray(sel.rowLabels) ? sel.rowLabels.join("") : "";
            const curC = Array.isArray(sel.colLabels) ? sel.colLabels.join("") : "";
            const init = curR || curC ? `${curR}, ${curC}` : "";
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y - 16, 170, 28, init, {
              color: sel.color, placeholder: "rowStr, colStr",
              onCommit: (val) => {
                pushUndoSnapshot();
                const trimmed = val.trim();
                if (!trimmed) { delete sel.rowLabels; delete sel.colLabels; render(); scheduleSave(); return; }
                const parts = trimmed.split(",");
                sel.rowLabels = (parts[0] || "").trim().split("").slice(0, sel.rows || 4);
                sel.colLabels = (parts[1] || "").trim().split("").slice(0, sel.cols || 4);
                render(); scheduleSave();
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Fill 0", "Fill all DP cells with 0", () => {
            pushUndoSnapshot(); sel.cells = {};
            for (let ri = 0; ri < (sel.rows || 4); ri++) for (let ci = 0; ci < (sel.cols || 4); ci++) sel.cells[`${ri},${ci}`] = "0";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill ∞", "Fill all DP cells with ∞", () => {
            pushUndoSnapshot(); sel.cells = {};
            for (let ri = 0; ri < (sel.rows || 4); ri++) for (let ci = 0; ci < (sel.cols || 4); ci++) sel.cells[`${ri},${ci}`] = "∞";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear all cell values & tints", () => {
            pushUndoSnapshot(); sel.cells = {}; delete sel.highlights; render(); scheduleSave();
          }));
        } else if (sel.type === "linkedlist") {
          propsBar.appendChild(makeStepper("Nodes", sel.values.length,
            () => { if (sel.values.length > 1) { pushUndoSnapshot(); sel.values.pop(); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (sel.values.length < 10) { pushUndoSnapshot(); sel.values.push(String(sel.values.length + 1)); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.values.length <= 1, sel.values.length >= 10, "nodes"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import nodes (e.g. 1, 2, 3, 4 or 1->2->3)", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + (sel.nodeH || 34) / 2, 175, 28, sel.values.join(", "), {
              color: sel.color, placeholder: "1, 2, 3, 4",
              onCommit: (val) => {
                const parsed = val.replace(/^\[|\]$/g, "").split(/,|->|→/).map((s) => s.trim().slice(0, 5)).filter(Boolean).slice(0, 10);
                if (parsed.length > 0) { pushUndoSnapshot(); sel.values = parsed; syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("1..N", "Fill nodes 1..N", () => {
            pushUndoSnapshot(); sel.values = sel.values.map((_, i) => String(i + 1)); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Rev", "Reverse linked list", () => {
            pushUndoSnapshot(); sel.values.reverse(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Doubly ⇄", "Toggle Doubly Linked List", () => {
            pushUndoSnapshot(); sel.doubly = !sel.doubly; renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.doubly)));
          propsBar.appendChild(makePropBtn("Cycle ↺", "Toggle tail cycle", () => {
            pushUndoSnapshot(); sel.cyclic = !sel.cyclic; renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.cyclic)));
          propsBar.appendChild(makePropBtn("Clear", "Clear node values", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => ""); render(); scheduleSave();
          }));
        } else if (sel.type === "btree") {
          const lv = Math.max(2, Math.min(4, Number(sel.levels) || 3));
          const setDepth = (nextLv) => {
            const clamped = Math.max(2, Math.min(4, nextLv));
            pushUndoSnapshot();
            sel.levels = clamped;
            const need = Math.pow(2, clamped) - 1;
            const cur = Array.isArray(sel.values) ? sel.values.slice() : [];
            while (cur.length < need) cur.push(String(cur.length + 1));
            sel.values = cur.slice(0, need);
            if (clamped === 4 && (sel.w || 300) < 420) { sel.w = 460; sel.h = 240; }
            renderPropsBar(); render(); scheduleSave();
          };
          propsBar.appendChild(makeStepper("Depth", `${lv} (${Math.pow(2, lv) - 1})`, () => setDepth(lv - 1), () => setDepth(lv + 1), lv <= 2, lv >= 4, "tree depth"));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import level-order array (e.g. 3,9,20,null,null,15,7)", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + 18, 195, 28, (sel.values || []).map((v) => v || "null").join(", "), {
              color: sel.color, placeholder: "3, 9, 20, null, null, 15, 7",
              onCommit: (val) => {
                const toks = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim()).slice(0, 15);
                if (toks.length === 0) return;
                pushUndoSnapshot();
                const needLv = toks.length <= 3 ? 2 : toks.length <= 7 ? 3 : 4;
                sel.levels = needLv;
                const cap = Math.pow(2, needLv) - 1;
                sel.values = Array.from({ length: cap }, (_, i) => {
                  const t = toks[i] || "";
                  return /^null$/i.test(t) ? "" : t.slice(0, 5);
                });
                if (needLv === 4 && (sel.w || 300) < 420) { sel.w = 460; sel.h = 240; }
                renderPropsBar(); render(); scheduleSave();
              }
            });
          }));
          propsBar.appendChild(makePropBtn("BST", "Fill with valid BST numbers", () => {
            pushUndoSnapshot();
            const presets = {
              2: ["2", "1", "3"],
              3: ["4", "2", "6", "1", "3", "5", "7"],
              4: ["8", "4", "12", "2", "6", "10", "14", "1", "3", "5", "7", "9", "11", "13", "15"]
            };
            sel.values = presets[lv].slice();
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("1..N", "Fill level-order 1..N", () => {
            pushUndoSnapshot();
            sel.values = Array.from({ length: Math.pow(2, lv) - 1 }, (_, i) => String(i + 1));
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear child nodes (keep root)", () => {
            pushUndoSnapshot();
            sel.values = Array.from({ length: Math.pow(2, lv) - 1 }, (_, i) => (i === 0 ? "1" : ""));
            render(); scheduleSave();
          }));
        } else if (sel.type === "stack") {
          propsBar.appendChild(makeStepper("Slots", sel.values.length,
            () => { if (sel.values.length > 2) { pushUndoSnapshot(); sel.values.pop(); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (sel.values.length < 10) { pushUndoSnapshot(); sel.values.push(""); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.values.length <= 2, sel.values.length >= 10, "stack slots"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import top-to-bottom values (e.g. 30, 20, 10)", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 160, 28, sel.values.filter(Boolean).join(", "), {
              color: sel.color, placeholder: "top, ..., bottom",
              onCommit: (val) => {
                const parsed = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().slice(0, 8)).slice(0, 10);
                if (parsed.length > 0) {
                  pushUndoSnapshot();
                  while (parsed.length < Math.max(2, sel.values.length)) parsed.unshift("");
                  sel.values = parsed.slice(0, 10);
                  syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Push", "Push next value onto stack", () => {
            pushUndoSnapshot();
            let placed = false;
            for (let i = sel.values.length - 1; i >= 0; i--) {
              if (!sel.values[i]) { sel.values[i] = String(sel.values.length - i); placed = true; break; }
            }
            if (!placed && sel.values.length < 10) sel.values.unshift(String(sel.values.length + 1));
            renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Pop", "Pop top value", () => {
            pushUndoSnapshot();
            for (let i = 0; i < sel.values.length; i++) {
              if (sel.values[i]) { sel.values[i] = ""; break; }
            }
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill", "Fill stack with sample values", () => {
            pushUndoSnapshot();
            sel.values = sel.values.map((_, i) => String((sel.values.length - i) * 10));
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear stack slots", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => ""); render(); scheduleSave();
          }));
        } else if (sel.type === "queue") {
          propsBar.appendChild(makeStepper("Slots", sel.values.length,
            () => { if (sel.values.length > 2) { pushUndoSnapshot(); sel.values.pop(); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (sel.values.length < 10) { pushUndoSnapshot(); sel.values.push(""); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.values.length <= 2, sel.values.length >= 10, "queue slots"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import front-to-rear values (e.g. 1, 2, 3)", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + (sel.slotH || 38) / 2, 170, 28, sel.values.filter(Boolean).join(", "), {
              color: sel.color, placeholder: "1, 2, 3, 4",
              onCommit: (val) => {
                const parsed = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().slice(0, 6)).slice(0, 10);
                if (parsed.length > 0) {
                  pushUndoSnapshot();
                  while (parsed.length < Math.max(2, sel.values.length)) parsed.push("");
                  sel.values = parsed.slice(0, 10);
                  syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Enq", "Enqueue value at rear", () => {
            pushUndoSnapshot();
            const idx = sel.values.findIndex((v) => !v);
            if (idx !== -1) sel.values[idx] = String(idx + 1);
            else if (sel.values.length < 10) sel.values.push(String(sel.values.length + 1));
            renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Deq", "Dequeue front value", () => {
            pushUndoSnapshot();
            const nonEmpty = sel.values.filter(Boolean);
            nonEmpty.shift();
            while (nonEmpty.length < sel.values.length) nonEmpty.push("");
            sel.values = nonEmpty;
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill", "Fill queue 1..N", () => {
            pushUndoSnapshot(); sel.values = sel.values.map((_, i) => String(i + 1)); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear queue slots", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => ""); render(); scheduleSave();
          }));
        } else if (sel.type === "hashmap") {
          propsBar.appendChild(makeStepper("Rows", sel.rows.length,
            () => { if (sel.rows.length > 1) { pushUndoSnapshot(); sel.rows.pop(); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (sel.rows.length < 10) { pushUndoSnapshot(); sel.rows.push(["", ""]); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.rows.length <= 1, sel.rows.length >= 10, "rows"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import key:val pairs (e.g. a:2, b:1, c:3 or {a:1})", () => {
            const b = getItemBounds(sel);
            const cur = sel.rows.filter((r) => r[0] || r[1]).map((r) => `${r[0]}:${r[1]}`).join(", ");
            openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 195, 28, cur, {
              color: sel.color, placeholder: "a:2, b:1, c:3",
              onCommit: (val) => {
                const pairs = val.replace(/^\{|\}$/g, "").split(/,|;/).map((p) => p.trim()).filter(Boolean).slice(0, 10);
                if (pairs.length === 0) return;
                pushUndoSnapshot();
                sel.rows = pairs.map((p) => {
                  const sep = p.includes(":") ? ":" : p.includes("=") ? "=" : null;
                  if (!sep) return [p.replace(/^["']|["']$/g, "").slice(0, 9), "1"];
                  const idx = p.indexOf(sep);
                  return [
                    p.slice(0, idx).trim().replace(/^["']|["']$/g, "").slice(0, 9),
                    p.slice(idx + 1).trim().replace(/^["']|["']$/g, "").slice(0, 9)
                  ];
                });
                syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Fill", "Fill sample frequency map (a:2, b:1, c:3)", () => {
            pushUndoSnapshot();
            const letters = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
            sel.rows = sel.rows.map((_, i) => [letters[i % letters.length], String((i % 3) + 1)]);
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill 0", "Set all map values to 0", () => {
            pushUndoSnapshot();
            sel.rows = sel.rows.map((r, i) => [r[0] || `k${i + 1}`, "0"]);
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Sort", "Sort rows alphabetically by key", () => {
            pushUndoSnapshot();
            sel.rows.sort((a, b) => {
              if (!a[0] && !b[0]) return 0;
              if (!a[0]) return 1; if (!b[0]) return -1;
              return String(a[0]).localeCompare(String(b[0]));
            });
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear all entries", () => {
            pushUndoSnapshot(); sel.rows = sel.rows.map(() => ["", ""]); render(); scheduleSave();
          }));
        } else if (sel.type === "window") {
          propsBar.appendChild(makePropBtn("Bulk", "Set label, left & right tags (e.g. sum=7 | L | R)", () => {
            const init = `${sel.label || "sum = 0"} | ${sel.leftTag ?? "L"} | ${sel.rightTag ?? "R"}`;
            openCellInlineEditor(sel.x + (sel.w || 170) / 2, sel.y + (sel.h || 72) / 2, 185, 28, init, {
              color: sel.color, placeholder: "sum = 7 | L | R",
              onCommit: (val) => {
                const parts = val.split("|");
                pushUndoSnapshot();
                if (parts[0] !== undefined) sel.label = parts[0].trim().slice(0, 22) || "window";
                if (parts[1] !== undefined) sel.leftTag = parts[1].trim().slice(0, 4);
                if (parts[2] !== undefined) sel.rightTag = parts[2].trim().slice(0, 4);
                render(); scheduleSave();
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Metric", "Edit top label", () => {
            openCellInlineEditor(sel.x + (sel.w || 170) / 2, sel.y, 130, 26, sel.label || "", {
              color: sel.color, placeholder: "sum = 0",
              onCommit: (val) => { pushUndoSnapshot(); sel.label = val.trim().slice(0, 22) || "window"; render(); scheduleSave(); }
            });
          }));
          propsBar.appendChild(makePropBtn("L/R", "Edit left & right tags", () => {
            const init = `${sel.leftTag ?? "L"}, ${sel.rightTag ?? "R"}`;
            openCellInlineEditor(sel.x + (sel.w || 170) / 2, sel.y + (sel.h || 72), 110, 26, init, {
              color: sel.color, placeholder: "L, R",
              onCommit: (val) => {
                pushUndoSnapshot();
                const parts = val.split(",");
                sel.leftTag = (parts[0] || "").trim().slice(0, 4);
                sel.rightTag = (parts[1] !== undefined ? parts[1] : "").trim().slice(0, 4);
                render(); scheduleSave();
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Dashed", "Toggle dashed frame", () => {
            pushUndoSnapshot(); sel.dashed = !sel.dashed; renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.dashed)));
        } else if (sel.type === "heap") {
          const vals = Array.isArray(sel.values) ? sel.values : [];
          propsBar.appendChild(makeStepper("Nodes", vals.length,
            () => { if (vals.length > 1) { pushUndoSnapshot(); sel.values.pop(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (vals.length < 15) { pushUndoSnapshot(); sel.values.push(String(vals.length + 1)); sel.values = heapifyArray(sel.values, sel.kind); renderPropsBar(); render(); scheduleSave(); } },
            vals.length <= 1, vals.length >= 15, "heap nodes"
          ));
          propsBar.appendChild(makePropBtn(sel.kind === "max" ? "Max-Heap" : "Min-Heap", "Toggle Min-Heap / Max-Heap & auto-heapify", () => {
            pushUndoSnapshot();
            sel.kind = sel.kind === "max" ? "min" : "max";
            sel.values = heapifyArray(sel.values, sel.kind);
            renderPropsBar(); render(); scheduleSave();
          }, true));
          propsBar.appendChild(makePropBtn("Pop Root", "Pop root & sift down", () => {
            if (vals.length <= 1) return;
            pushUndoSnapshot();
            const next = vals.slice();
            next[0] = next.pop();
            sel.values = heapifyArray(next, sel.kind);
            renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import values & auto-heapify", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + 10, 185, 28, vals.join(", "), {
              color: sel.color, placeholder: "4, 1, 7, 3, 9",
              onCommit: (val) => {
                const parsed = val.replace(/^\[|\]$/g, "").split(",").map((s) => s.trim().slice(0, 5)).filter(Boolean).slice(0, 15);
                if (parsed.length > 0) {
                  pushUndoSnapshot();
                  sel.values = heapifyArray(parsed, sel.kind);
                  renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Fill", "Fill sample heap values", () => {
            pushUndoSnapshot();
            sel.values = heapifyArray(["1", "3", "5", "7", "9", "8", "10"], sel.kind);
            renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear node values", () => {
            pushUndoSnapshot(); sel.values = sel.values.map(() => ""); render(); scheduleSave();
          }));
        } else if (sel.type === "adjlist") {
          propsBar.appendChild(makeStepper("Rows", sel.rows.length,
            () => { if (sel.rows.length > 1) { pushUndoSnapshot(); sel.rows.pop(); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (sel.rows.length < 10) { pushUndoSnapshot(); sel.rows.push([String(sel.rows.length), ""]); syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            sel.rows.length <= 1, sel.rows.length >= 10, "adjacency rows"
          ));
          propsBar.appendChild(makePropBtn("Bulk", "Bulk import (e.g. 0:1 2; 1:3; 2:3 or [[1,2],[3],[]])", () => {
            const b = getItemBounds(sel);
            const cur = sel.rows.map((r) => `${r[0]}:${r[1]}`).join("; ");
            openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 200, 28, cur, {
              color: sel.color, placeholder: "0:1,2; 1:3; 2:3",
              onCommit: (val) => {
                const raw = val.trim();
                if (!raw) return;
                let parsedRows = null;
                if (raw.startsWith("[")) {
                  try {
                    const arr = JSON.parse(raw);
                    if (Array.isArray(arr) && Array.isArray(arr[0])) {
                      parsedRows = arr.slice(0, 10).map((nbrs, i) => [String(i), nbrs.join(", ")]);
                    }
                  } catch (_) {}
                }
                if (!parsedRows) {
                  parsedRows = raw.split(";").map((ln, idx) => {
                    const t = ln.trim();
                    if (!t) return null;
                    const ci = t.indexOf(":");
                    if (ci === -1) return [String(idx), t];
                    return [t.slice(0, ci).trim().slice(0, 6), t.slice(ci + 1).trim().replace(/^\[|\]$/g, "").slice(0, 24)];
                  }).filter(Boolean).slice(0, 10);
                }
                if (parsedRows && parsedRows.length > 0) {
                  pushUndoSnapshot(); sel.rows = parsedRows; syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("Fill", "Fill sample DAG adjacency list", () => {
            pushUndoSnapshot();
            sel.rows = [["0", "1, 2"], ["1", "3"], ["2", "3"], ["3", ""]];
            syncBoundConnectors(); renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear all neighbor lists", () => {
            pushUndoSnapshot(); sel.rows = sel.rows.map((r) => [r[0], ""]); render(); scheduleSave();
          }));
        } else if (sel.type === "codeblock") {
          const totalL = Math.max(1, String(sel.code || "").split("\n").length);
          const curL = Number(sel.activeLine) || 0;
          propsBar.appendChild(makeStepper("Line", curL > 0 ? `L${curL}` : "Off",
            () => { pushUndoSnapshot(); sel.activeLine = curL <= 1 ? 0 : curL - 1; renderPropsBar(); render(); scheduleSave(); },
            () => { pushUndoSnapshot(); sel.activeLine = Math.min(totalL, curL + 1); renderPropsBar(); render(); scheduleSave(); },
            curL <= 0, curL >= totalL, "highlighted executing line"
          ));
          propsBar.appendChild(makePropBtn("Step Line →", "Duplicate frame & advance red active-line highlight to next line", () => {
            const nextLine = Math.min(totalL, (Number(sel.activeLine) || 0) + 1);
            const idx = items.findIndex((x) => x.id === sel.id);
            if (frames.length < MAX_FRAMES) duplicateCurrentFrame();
            else pushUndoSnapshot();
            const target = items[idx] && items[idx].type === "codeblock" ? items[idx] : items.find((x) => x.type === "codeblock");
            if (!target) return;
            target.activeLine = nextLine;
            if (frames[activeFrameIndex]) {
              const lineTxt = (String(target.code || "").split("\n")[nextLine - 1] || "").trim().slice(0, 44);
              frames[activeFrameIndex].caption = `L${nextLine}: ${lineTxt}`;
              if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
            }
            selectedIds = new Set([target.id]);
            renderPropsBar(); renderFrameBar(); render(); scheduleSave();
          }));
          const curHl = sel.highlightColor || "red";
          propsBar.appendChild(makePropBtn(`Hl: ${curHl}`, "Cycle active line highlight color (red / amber / green / blue)", () => {
            pushUndoSnapshot();
            const order = ["red", "amber", "green", "blue"];
            sel.highlightColor = order[(order.indexOf(curHl) + 1) % order.length];
            renderPropsBar(); render(); scheduleSave();
          }, true));
          propsBar.appendChild(makePropBtn("⬇ Grab Code", "Pull live code from LeetCode's Monaco editor into this Code Block", async () => {
            if (typeof globalThis.LEETHELP_GRAB_EDITOR_CODE !== "function") return;
            const res = await globalThis.LEETHELP_GRAB_EDITOR_CODE();
            if (res && res.ok && res.code) {
              pushUndoSnapshot();
              sel.code = res.code.replace(/\r\n/g, "\n").replace(/^(?:[ \t]*\n)+/, "").trimEnd();
              if (res.language) sel.lang = res.language;
              sel.activeLine = 1;
              const cnt = sel.code.split("\n").length;
              sel.h = Math.max(140, Math.min(480, 44 + cnt * 19));
              renderPropsBar(); render(); scheduleSave();
              setSaveStatus("Code grabbed ✓");
              setTimeout(() => setSaveStatus("Saved"), 1500);
            }
          }));
        } else if (sel.type === "intervals") {
          const bars = Array.isArray(sel.intervals) ? sel.intervals : [];
          propsBar.appendChild(makeStepper("Bars", bars.length,
            () => { if (bars.length > 1) { pushUndoSnapshot(); sel.intervals.pop(); renderPropsBar(); render(); scheduleSave(); } },
            () => {
              if (bars.length < 12) {
                pushUndoSnapshot();
                const lastEnd = bars.length > 0 ? bars[bars.length - 1][1] : 0;
                sel.intervals.push([lastEnd + 1, lastEnd + 4]);
                renderPropsBar(); render(); scheduleSave();
              }
            },
            bars.length <= 1, bars.length >= 12, "intervals"
          ));
          propsBar.appendChild(makePropBtn("Sort", "Sort intervals by start time ascending", () => {
            pushUndoSnapshot();
            sel.intervals.sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Merge!", "Sort & merge overlapping intervals into next frame", () => {
            const idx = items.findIndex((x) => x.id === sel.id);
            if (frames.length < MAX_FRAMES) duplicateCurrentFrame();
            else pushUndoSnapshot();
            const tgt = items[idx] && items[idx].type === "intervals" ? items[idx] : items.find((x) => x.type === "intervals");
            if (!tgt) return;
            const sorted = (tgt.intervals || []).slice().sort((a, b) => (a[0] - b[0]) || (a[1] - b[1]));
            const merged = [];
            for (const [s, e] of sorted) {
              if (merged.length === 0 || s > merged[merged.length - 1][1]) merged.push([s, e]);
              else merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
            }
            tgt.intervals = merged;
            if (frames[activeFrameIndex]) {
              frames[activeFrameIndex].caption = `Merged → ${merged.map(([s, e]) => `[${s},${e}]`).join(" ")}`.slice(0, 80);
              if (frameCaptionInput) frameCaptionInput.value = frames[activeFrameIndex].caption;
            }
            selectedIds = new Set([tgt.id]);
            renderPropsBar(); renderFrameBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Bulk", "Edit intervals list (e.g. [1,3], [2,6], [8,10])", () => {
            const b = getItemBounds(sel);
            openCellInlineEditor(b.x + b.w / 2, b.y + b.h / 2, 200, 30, bars.map(([s, e]) => `[${s},${e}]`).join(", "), {
              color: sel.color, placeholder: "[1,3], [2,6], [8,10]",
              onCommit: (val) => {
                const parsed = [];
                const re = /\[?\s*(-?\d+)\s*,\s*(-?\d+)\s*\]?/g;
                let m;
                while ((m = re.exec(val)) !== null && parsed.length < 12) {
                  const a = Number(m[1]), bn = Number(m[2]);
                  parsed.push(a <= bn ? [a, bn] : [bn, a]);
                }
                if (parsed.length > 0) { pushUndoSnapshot(); sel.intervals = parsed; renderPropsBar(); render(); scheduleSave(); }
              }
            });
          }));
        } else if (sel.type === "bitmask") {
          const bits = Array.isArray(sel.bits) ? sel.bits : [0, 0, 1, 0, 1, 0, 1, 0];
          propsBar.appendChild(makePropBtn(`${bits.length}-bit`, "Cycle 4-bit / 8-bit / 12-bit", () => {
            pushUndoSnapshot();
            const nextLen = bits.length === 4 ? 8 : bits.length === 8 ? 12 : 4;
            const cur = bits.slice();
            while (cur.length < nextLen) cur.unshift(0);
            sel.bits = cur.slice(-nextLen);
            renderPropsBar(); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Bulk", "Enter decimal (e.g. 42) or binary (e.g. 0b101010)", () => {
            const b = getItemBounds(sel);
            const dec = bits.reduce((acc, bit) => acc * 2 + (bit ? 1 : 0), 0);
            openCellInlineEditor(b.x + b.w / 2, b.y + (sel.cellH || 36) / 2, 160, 28, String(dec), {
              color: sel.color, placeholder: "42 or 0b101010",
              onCommit: (val) => {
                const t = val.trim().toLowerCase();
                if (!t) return;
                let n = NaN;
                if (t.startsWith("0b")) n = parseInt(t.slice(2), 2);
                else if (t.startsWith("0x")) n = parseInt(t.slice(2), 16);
                else if (/^[01]{4,12}$/.test(t) && t.length === bits.length) n = parseInt(t, 2);
                else n = parseInt(t, 10);
                if (!Number.isNaN(n) && n >= 0) {
                  pushUndoSnapshot();
                  const bin = (n >>> 0).toString(2).padStart(bits.length, "0").slice(-bits.length);
                  sel.bits = bin.split("").map((ch) => (ch === "1" ? 1 : 0));
                  render(); scheduleSave();
                }
              }
            });
          }));
          propsBar.appendChild(makePropBtn("<< 1", "Left shift by 1 bit", () => {
            pushUndoSnapshot(); sel.bits = [...bits.slice(1), 0]; render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn(">> 1", "Right shift by 1 bit", () => {
            pushUndoSnapshot(); sel.bits = [0, ...bits.slice(0, -1)]; render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("~NOT", "Invert all bits", () => {
            pushUndoSnapshot(); sel.bits = bits.map((b) => (b ? 0 : 1)); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Fill 1", "Set all bits to 1", () => {
            pushUndoSnapshot(); sel.bits = bits.map(() => 1); render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Reset all bits to 0", () => {
            pushUndoSnapshot(); sel.bits = bits.map(() => 0); render(); scheduleSave();
          }));
        } else if (sel.type === "note") {
          const curFs = Math.round(Number(sel.fontSize) || 12.5);
          propsBar.appendChild(makePropBtn("Title", "Edit note title", () => {
            openCellInlineEditor(sel.x + (sel.w || 220) / 2, sel.y + 13, 160, 24, sel.title || "", {
              color: sel.color, placeholder: "Invariant",
              onCommit: (val) => { pushUndoSnapshot(); sel.title = val.trim().slice(0, 32) || "Note"; render(); scheduleSave(); }
            });
          }));
          propsBar.appendChild(makeStepper("Size", `${curFs}`,
            () => { if (curFs > 10) { pushUndoSnapshot(); sel.fontSize = curFs - 1; renderPropsBar(); render(); scheduleSave(); } },
            () => { if (curFs < 20) { pushUndoSnapshot(); sel.fontSize = curFs + 1; renderPropsBar(); render(); scheduleSave(); } },
            curFs <= 10, curFs >= 20, "note text size"
          ));
          propsBar.appendChild(makePropBtn(sel.solid ? "Solid" : "Tint", "Toggle translucent tint vs opaque solid note card", () => {
            pushUndoSnapshot(); sel.solid = !sel.solid; renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.solid)));
          propsBar.appendChild(makePropBtn("DP", "Fill with DP Recurrence template", () => {
            pushUndoSnapshot();
            sel.title = "DP State & Transition";
            sel.text = "State: dp[i] = ...\nBase: dp[0] = 0\nTrans: dp[i] = min(...)\nAns: dp[n]";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Big-O", "Fill with Complexity Analysis template", () => {
            pushUndoSnapshot();
            sel.title = "Complexity Analysis";
            sel.text = "Brute: O(N^2) T / O(1) S\nOptimal: O(N) T / O(N) S\nBottleneck: ...";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Check", "Fill with interactive Edge-Case Checklist (click ☐ to check)", () => {
            pushUndoSnapshot();
            sel.title = "Edge-Case Checklist";
            sel.text = "☐ Empty / n = 1\n☐ Negatives / zeros\n☐ Duplicates / overflow\n☐ Sorted / reversed";
            render(); scheduleSave();
          }));
          propsBar.appendChild(makePropBtn("Clear", "Clear note body", () => {
            pushUndoSnapshot(); sel.text = ""; render(); scheduleSave();
          }));
        } else if (sel.type === "image") {
          const op = typeof sel.opacity === "number" ? sel.opacity : 1;
          const opLbl = op >= 0.9 ? "100%" : op >= 0.55 ? "65%" : "35%";
          propsBar.appendChild(makePropBtn(`Opacity: ${opLbl}`, "Cycle image opacity (great for tracing over screenshots)", () => {
            pushUndoSnapshot();
            sel.opacity = op >= 0.9 ? 0.65 : op >= 0.55 ? 0.35 : 1;
            renderPropsBar(); render(); scheduleSave();
          }, op < 0.9));
          propsBar.appendChild(makePropBtn(sel.border !== false ? "Border: On" : "Border: Off", "Toggle image border", () => {
            pushUndoSnapshot(); sel.border = sel.border === false; renderPropsBar(); render(); scheduleSave();
          }, sel.border !== false));
          if (sel.origRatio) {
            propsBar.appendChild(makePropBtn("Fix Ratio", "Restore original aspect ratio", () => {
              pushUndoSnapshot();
              sel.h = Math.max(48, Math.round((sel.w || 240) / sel.origRatio));
              syncBoundConnectors(); render(); scheduleSave();
            }));
          }
        } else if (sel.type === "node") {
          propsBar.appendChild(makePropBtn(sel.visited ? "✓ Visited" : "Visit ✓", "Toggle BFS/DFS Visited ring & checkmark stamp", () => {
            pushUndoSnapshot();
            sel.visited = !sel.visited;
            renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.visited)));
          propsBar.appendChild(makePropBtn(sel.dist ? `d=${sel.dist}` : "d = ?", "Set Dijkstra / BFS distance badge above node", () => {
            openCellInlineEditor(sel.cx, sel.cy - (sel.r || 22) - 14, 72, 24, sel.dist ?? "", {
              color: "amber", placeholder: "0 or ∞",
              onCommit: (val) => {
                pushUndoSnapshot();
                const v = val.trim().slice(0, 6);
                if (v) sel.dist = v; else delete sel.dist;
                renderPropsBar(); render(); scheduleSave();
              }
            });
          }, Boolean(sel.dist)));
          propsBar.appendChild(makePropBtn("Step BFS →", "Auto-step Graph BFS into next frame: visits node, updates d=k & linked QUEUE", () => stepGraphTraversal(sel, "bfs")));
          propsBar.appendChild(makePropBtn("Step DFS →", "Auto-step Graph DFS into next frame: visits node, updates d=k & linked STACK", () => stepGraphTraversal(sel, "dfs")));
          propsBar.appendChild(makePropBtn("📚 Stack", "Highlight root-to-node call path & populate linked Call Stack (O(h) space)", () => visualizeCallStackForNode(sel)));
          propsBar.appendChild(makePropBtn("+ Child", "Add connected child node below", () => spawnConnectedNodeFrom(sel, false)));
          propsBar.appendChild(makePropBtn("+ Arrow →", "Add connected directed node", () => spawnConnectedNodeFrom(sel, true)));
          const r = sel.r || 22;
          propsBar.appendChild(makeStepper("R", r,
            () => { if (r > 14) { pushUndoSnapshot(); sel.r = r - 3; syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            () => { if (r < 60) { pushUndoSnapshot(); sel.r = r + 3; syncBoundConnectors(); renderPropsBar(); render(); scheduleSave(); } },
            r <= 14, r >= 60, "radius"
          ));
        } else if (sel.type === "arrow" || sel.type === "line") {
          const headLbl = sel.type === "line" ? "Line ╱" : sel.bidirectional ? "Bi ↔" : "Dir →";
          propsBar.appendChild(makePropBtn(headLbl, "Cycle Line / Directed → / Bidirectional ↔", () => {
            pushUndoSnapshot();
            if (sel.type === "line") { sel.type = "arrow"; sel.bidirectional = false; }
            else if (!sel.bidirectional) { sel.bidirectional = true; }
            else { sel.type = "line"; delete sel.bidirectional; }
            renderPropsBar(); render(); scheduleSave();
          }));
          const curveMode = sel.curve || "straight";
          const curveLbl = curveMode === "curved" ? "Curved ⌒" : curveMode === "elbow" ? "Elbow ┐" : "Straight ╱";
          propsBar.appendChild(makePropBtn(curveLbl, "Cycle Straight / Curved Arc / Elbow connector", () => {
            cycleConnectorCurve(sel);
          }, curveMode !== "straight"));
          propsBar.appendChild(makePropBtn("Dashed", "Toggle dashed stroke", () => {
            pushUndoSnapshot(); sel.dashed = !sel.dashed; renderPropsBar(); render(); scheduleSave();
          }, Boolean(sel.dashed)));
          propsBar.appendChild(makePropBtn("Weight", "Edit edge weight label", () => {
            const g = getConnectorGeometry(sel);
            openCellInlineEditor(g.midX, g.midY, 64, 26, sel.weight ?? "", {
              color: sel.color, placeholder: "wt",
              onCommit: (val) => {
                pushUndoSnapshot();
                const v = val.trim().slice(0, 16);
                if (v) sel.weight = v; else delete sel.weight;
                render(); scheduleSave();
              }
            });
          }));
          if (sel.startBind || sel.endBind) {
            propsBar.appendChild(makePropBtn("Detach", "Unbind connector from snapped nodes", () => {
              pushUndoSnapshot(); delete sel.startBind; delete sel.endBind; renderPropsBar(); render(); scheduleSave();
            }));
          }
        }
      } else {
        const cnt = document.createElement("span");
        cnt.className = "lh-wb-prop-label";
        cnt.textContent = `${selList.length} items`;
        propsBar.appendChild(cnt);
        propsBar.appendChild(makePropBtn("Align L", "Align left edges", () => alignSelected("left")));
        propsBar.appendChild(makePropBtn("Align T", "Align top edges", () => alignSelected("top")));
        if (selList.length >= 3) {
          propsBar.appendChild(makePropBtn("Distribute", "Space horizontally", () => alignSelected("distH")));
        }
        if (selList.filter((x) => x.type === "node").length >= 2) {
          propsBar.appendChild(makePropBtn("Tidy Circle", "Arrange selected nodes into a clean circle preserving sticky edges", () => autoTidyNodes("circle")));
          propsBar.appendChild(makePropBtn("Tidy Tree", "Re-balance selected nodes into clean BFS tree tiers", () => autoTidyNodes("tree")));
        }
      }

      addPropSep();
      const lockBtn = document.createElement("button");
      lockBtn.type = "button";
      lockBtn.className = "lh-wb-prop-btn";
      lockBtn.title = "Lock item(s) in background so you can draw on top freely (right-click to unlock)";
      lockBtn.setAttribute("aria-label", "Lock");
      lockBtn.appendChild(createLockSvg(true));
      lockBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        pushUndoSnapshot();
        for (const it of items) { if (selectedIds.has(it.id)) it.locked = true; }
        selectedIds.clear();
        renderPropsBar(); render(); scheduleSave();
      });
      propsBar.appendChild(lockBtn);

      propsBar.appendChild(makePropBtn("↑", "Bring to front", () => reorderSelection(true)));
      propsBar.appendChild(makePropBtn("↓", "Send to back", () => reorderSelection(false)));
      propsBar.appendChild(makePropBtn("Copy", "Copy (Ctrl+C)", copySelectedItems));
      propsBar.appendChild(makePropBtn("Dup", "Duplicate (Ctrl+D)", duplicateSelectedItems));
      propsBar.appendChild(makePropBtn("Del", "Delete (Del)", deleteSelectedItems, false, "lh-wb-danger"));
    }
  }

  // =========================================================================
  // Tool, Color, Width & Smart Example Detection
  // =========================================================================
  function closeTemplateMenu() {
    if (templateMenu) templateMenu.hidden = true;
  }


  // =========================================================================
  // Right-Click Canvas Context Menu (Object & Empty-Canvas Actions)
  // =========================================================================
  function closeContextMenu() {
    if (contextMenuEl) {
      contextMenuEl.hidden = true;
      contextMenuEl.textContent = "";
    }
  }

  function addCtxMenuItem(label, shortcut, onClick, opts = {}) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lh-wb-ctx-item" + (opts.danger ? " lh-wb-danger" : "");
    btn.disabled = Boolean(opts.disabled);

    const lbl = document.createElement("span");
    lbl.textContent = label;
    btn.appendChild(lbl);

    if (shortcut) {
      const kbd = document.createElement("span");
      kbd.className = "lh-wb-ctx-kbd";
      kbd.textContent = shortcut;
      btn.appendChild(kbd);
    }

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      closeContextMenu();
      onClick();
    });
    contextMenuEl.appendChild(btn);
  }

  function addCtxSep() {
    const hr = document.createElement("div");
    hr.className = "lh-wb-ctx-sep";
    contextMenuEl.appendChild(hr);
  }

  function openContextMenu(e) {
    e.preventDefault();
    e.stopPropagation();
    closeInlineEditor(true);
    closeTemplateMenu();
    if (!contextMenuEl || !canvasWrap) return;

    const pt = screenToWorld(e.clientX, e.clientY);
    const hit = findTopmostItemAt(pt.x, pt.y, 9, true);

    if (hit && hit.locked) {
      contextMenuEl.textContent = "";
      addCtxMenuItem("Unlock Object", "", () => {
        pushUndoSnapshot();
        delete hit.locked;
        selectedIds = new Set([hit.id]);
        setActiveTool("select", true);
        renderPropsBar(); render(); scheduleSave();
      });
      if (items.some((x) => x.locked)) {
        addCtxMenuItem("Unlock All Objects", "", () => {
          pushUndoSnapshot();
          items.forEach((x) => delete x.locked);
          render(); scheduleSave();
        });
      }
      contextMenuEl.hidden = false;
      const wrapRect = canvasWrap.getBoundingClientRect();
      const menuRect = contextMenuEl.getBoundingClientRect();
      contextMenuEl.style.left = `${Math.round(Math.max(8, Math.min(e.clientX - wrapRect.left, wrapRect.width - menuRect.width - 8)))}px`;
      contextMenuEl.style.top = `${Math.round(Math.max(8, Math.min(e.clientY - wrapRect.top, wrapRect.height - menuRect.height - 8)))}px`;
      return;
    }

    if (hit) {
      if (!selectedIds.has(hit.id)) {
        selectedIds = new Set([hit.id]);
      }
      if (activeTool !== "select") {
        setActiveTool("select", true);
      } else {
        renderPropsBar();
        render();
      }
    }

    contextMenuEl.textContent = "";

    if (hit && selectedIds.size > 0) {
      const selList = getSelectedItems();
      const single = selList.length === 1 ? selList[0] : null;
      const editableTypes = new Set(["text", "node", "pointer", "array", "grid", "linkedlist", "btree", "stack", "queue", "hashmap", "line", "arrow", "window", "heap", "adjlist", "note", "rect", "bitmask", "codeblock", "intervals"]);

      // Per-cell tinting swatch strip when right-clicking an Array cell or DP Grid cell!
      if (single && (single.type === "array" || single.type === "grid")) {
        let cellKey = null;
        if (single.type === "array") {
          const ci = Math.floor((pt.x - single.x) / (single.cellW || 52));
          if (ci >= 0 && ci < (single.values || []).length && pt.y >= single.y && pt.y <= single.y + (single.cellH || 40)) {
            cellKey = ci;
          }
        } else if (single.type === "grid") {
          const cs = single.cellSize || 42;
          const col = Math.floor((pt.x - single.x) / cs), row = Math.floor((pt.y - single.y) / cs);
          if (row >= 0 && row < (single.rows || 4) && col >= 0 && col < (single.cols || 4)) {
            cellKey = `${row},${col}`;
          }
        }
        if (cellKey !== null) {
          const rowDiv = document.createElement("div");
          rowDiv.className = "lh-wb-ctx-tints";
          const lbl = document.createElement("span");
          lbl.className = "lh-wb-ctx-kbd";
          lbl.textContent = "Tint:";
          rowDiv.appendChild(lbl);
          ["green", "amber", "blue", "red", "purple"].forEach((ck) => {
            const sw = document.createElement("button");
            sw.type = "button";
            sw.className = `lh-wb-swatch lh-sw-${ck}`;
            sw.title = `Tint cell ${ck}`;
            sw.addEventListener("click", (ev) => {
              ev.stopPropagation();
              closeContextMenu();
              pushUndoSnapshot();
              if (!single.highlights) single.highlights = {};
              single.highlights[cellKey] = ck;
              render(); scheduleSave();
            });
            rowDiv.appendChild(sw);
          });
          const clr = document.createElement("button");
          clr.type = "button";
          clr.className = "lh-wb-ctx-clear-tint";
          clr.textContent = "×";
          clr.title = "Clear cell tint";
          clr.addEventListener("click", (ev) => {
            ev.stopPropagation();
            closeContextMenu();
            if (single.highlights && single.highlights[cellKey]) {
              pushUndoSnapshot();
              delete single.highlights[cellKey];
              render(); scheduleSave();
            }
          });
          rowDiv.appendChild(clr);
          contextMenuEl.appendChild(rowDiv);
          addCtxSep();
        }
      }

      if (single && editableTypes.has(single.type)) {
        addCtxMenuItem(single.type === "line" || single.type === "arrow" ? "Edit Weight" : "Edit Inline", "Dbl-Click", () => {
          tryDoubleClickEdit({ clientX: e.clientX, clientY: e.clientY });
        });
      }

      if (single && single.type === "node") {
        addCtxMenuItem(single.visited ? "Unmark Visited" : "Mark Visited ✓", "", () => {
          pushUndoSnapshot();
          single.visited = !single.visited;
          renderPropsBar(); render(); scheduleSave();
        });
        addCtxMenuItem(single.dist ? `Edit Dist (d=${single.dist})` : "Set Dist = k", "", () => {
          openCellInlineEditor(single.cx, single.cy - (single.r || 22) - 14, 72, 24, single.dist ?? "", {
            color: "amber", placeholder: "0 or ∞",
            onCommit: (val) => {
              pushUndoSnapshot();
              const v = val.trim().slice(0, 6);
              if (v) single.dist = v; else delete single.dist;
              renderPropsBar(); render(); scheduleSave();
            }
          });
        });
        if (single.dist) {
          addCtxMenuItem("Clear Dist Badge", "", () => {
            pushUndoSnapshot(); delete single.dist; renderPropsBar(); render(); scheduleSave();
          });
        }
        addCtxSep();
      }

      if (single && (single.type === "rect" || single.type === "circle")) {
        addCtxMenuItem(single.filled ? "Remove Fill" : "Add Subtle Fill", "", () => {
          pushUndoSnapshot();
          single.filled = !single.filled;
          renderPropsBar(); render(); scheduleSave();
        });
      }

      if (single && (single.type === "arrow" || single.type === "line")) {
        const nextLbl = single.curve === "curved" ? "Switch to Elbow ┐" : single.curve === "elbow" ? "Switch to Straight ╱" : "Bend into Curved Arc ⌒";
        addCtxMenuItem(nextLbl, "", () => cycleConnectorCurve(single));
      }

      addCtxMenuItem("Copy", "Ctrl+C", copySelectedItems);
      addCtxMenuItem("Duplicate", "Ctrl+D", duplicateSelectedItems);
      addCtxMenuItem("Flip Horizontal", "", () => flipSelection("h"));
      addCtxMenuItem("Flip Vertical", "", () => flipSelection("v"));
      addCtxMenuItem("Export Selection PNG", "", exportSelectionPng);
      addCtxSep();
      addCtxMenuItem("Lock in Background", "", () => {
        pushUndoSnapshot();
        for (const it of items) { if (selectedIds.has(it.id)) it.locked = true; }
        selectedIds.clear();
        renderPropsBar(); render(); scheduleSave();
      });
      addCtxMenuItem("Bring to Front", "]", () => reorderSelection(true));
      addCtxMenuItem("Send to Back", "[", () => reorderSelection(false));
      addCtxSep();
      addCtxMenuItem(selList.length > 1 ? `Delete (${selList.length})` : "Delete", "Del", deleteSelectedItems, { danger: true });
    } else {
      addCtxMenuItem("Add Text Here", "T", () => {
        const tx = Math.round(snapVal(pt.x)), ty = Math.round(snapVal(pt.y));
        openSeamlessTextEditor(tx, ty, {
          initialValue: "",
          onCommit: (val) => {
            const trimmed = val.trim();
            if (!trimmed) { render(); return; }
            const newIt = {
              id: genId(), type: "text", color: activeColor,
              x: tx, y: ty, text: trimmed,
              size: activeTextSize, bold: activeTextBold, italic: activeTextItalic,
              underline: activeTextUnderline, align: activeTextAlign, font: activeTextFont, bgPill: activeTextBg
            };
            pushUndoSnapshot();
            items.push(newIt);
            selectedIds = new Set([newIt.id]);
            renderPropsBar(); renderFrameBar(); render(); scheduleSave();
          }
        });
      });
      addCtxMenuItem("Add Sticky Note", "", stampStickyNote);
      addCtxMenuItem("Insert Image...", "", triggerImageUpload);
      addCtxMenuItem("Insert Mermaid Diagram...", "", openMermaidModal);

      addCtxMenuItem("Paste Here", "Ctrl+V", async () => {
        if (clipboardItems && clipboardItems.length > 0) {
          const gb = getGroupBounds(clipboardItems);
          const dx = Math.round(pt.x - (gb.x + gb.w / 2));
          const dy = Math.round(pt.y - (gb.y + gb.h / 2));
          const clones = cloneGroupWithRemappedBindings(clipboardItems, dx, dy);
          pushUndoSnapshot();
          items.push(...clones);
          syncBoundConnectors();
          selectedIds = new Set(clones.map((c) => c.id));
          setActiveTool("select", true);
          renderPropsBar(); renderFrameBar(); render(); scheduleSave();
          return;
        }
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            const txt = await navigator.clipboard.readText();
            if (txt && txt.trim()) { insertTextOrArrayAt(txt, pt.x, pt.y); return; }
          }
        } catch (_) {}
        setSaveStatus("Nothing to paste");
        setTimeout(() => setSaveStatus("Ready"), 1400);
      });

      addCtxSep();
      addCtxMenuItem("Select All", "Ctrl+A", () => {
        selectedIds = new Set(items.filter((it) => !it.locked).map((it) => it.id));
        setActiveTool("select", true);
        renderPropsBar(); render();
      }, { disabled: !items.some((it) => !it.locked) });
      addCtxMenuItem(autoShapeMode ? "Auto-Shape: On ✓" : "Auto-Shape: Off", "Shift+S", () => {
        autoShapeMode = !autoShapeMode;
        if (autoShapeBtn) autoShapeBtn.classList.toggle("active", autoShapeMode);
      });
      addCtxMenuItem(snapToGrid ? "Grid Snap: On ✓" : "Grid Snap: Off", "", () => {
        snapToGrid = !snapToGrid;
        if (snapBtn) snapBtn.classList.toggle("active", snapToGrid);
      });
      if (items.filter((it) => it.type === "node").length >= 2) {
        addCtxMenuItem("Tidy Graph (Circle)", "", () => autoTidyNodes("circle"));
        addCtxMenuItem("Tidy Tree (Levels)", "", () => autoTidyNodes("tree"));
      }
      addCtxMenuItem("Fit to View", "0", fitToView);
      addCtxMenuItem("Reset Zoom 100%", "", resetZoom100);
      if (items.some((x) => x.locked)) {
        addCtxMenuItem("Unlock All Objects", "", () => {
          pushUndoSnapshot();
          items.forEach((x) => delete x.locked);
          render(); scheduleSave();
        });
      }
      addCtxSep();
      addCtxMenuItem("Copy Discuss Markdown", "", copyDiscussMarkdownFromBoard);
      addCtxMenuItem("Copy PNG", "", copyPng2KToClipboard, { disabled: items.length === 0 });
      addCtxMenuItem("Export Current Frame PNG", "", exportPng2K, { disabled: items.length === 0 });
      if (frames.filter((f) => Array.isArray(f.items) && f.items.length > 0).length > 1) {
        addCtxMenuItem(`Export All ${frames.length} Frames (Vertical PNG)`, "", exportAllFramesStripPng);
        addCtxMenuItem("Export Animated Replay (.webm)", "", exportFramesWebm);
      }
    }

    contextMenuEl.hidden = false;
    const wrapRect = canvasWrap.getBoundingClientRect();
    const menuRect = contextMenuEl.getBoundingClientRect();
    const relX = e.clientX - wrapRect.left;
    const relY = e.clientY - wrapRect.top;
    const left = Math.max(8, Math.min(relX, wrapRect.width - menuRect.width - 8));
    const top = Math.max(8, Math.min(relY, wrapRect.height - menuRect.height - 8));
    contextMenuEl.style.left = `${Math.round(left)}px`;
    contextMenuEl.style.top = `${Math.round(top)}px`;
  }

  function setActiveTool(tool, keepSelection = false) {
    closeInlineEditor(true);
    closeTemplateMenu();
    closeContextMenu();
    if (tool !== "laser") clearLaser();
    if (tool !== "eraser") { eraserCursorWorld = null; lastEraserWorld = null; }
    activeTool = tool;
    // Smart marker default: switch Ink -> Amber so first highlight pops cleanly
    if (tool === "highlighter" && activeColor === "ink") {
      activeColor = "amber";
      if (rootEl) {
        rootEl.querySelectorAll(".lh-wb-swatch").forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.color === "amber");
        });
      }
      if (activeColorLabel) activeColorLabel.textContent = "Amber";
    }
    if (tool !== "select" && !keepSelection) selectedIds.clear();
    if (rootEl) {
      rootEl.querySelectorAll(".lh-wb-tool").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tool === tool);
      });
    }
    updateCanvasCursor();
    renderPropsBar();
    render();
  }

  function updateCanvasCursor(hoverCursor = null) {
    if (!canvas) return;
    if (hoverCursor) { canvas.style.cursor = hoverCursor; return; }
    if (spaceHeld || activeTool === "pan") canvas.style.cursor = isPanning ? "grabbing" : "grab";
    else if (activeTool === "select") canvas.style.cursor = isMovingSelection ? "grabbing" : "default";
    else if (activeTool === "text") canvas.style.cursor = "text";
    else if (activeTool === "eraser") canvas.style.cursor = eraserMode === "spot" ? "none" : "cell";
    else if (activeTool === "laser") canvas.style.cursor = "crosshair";
    else canvas.style.cursor = "crosshair";
  }

  function setActiveColor(colorId) {
    activeColor = colorId;
    if (rootEl) {
      rootEl.querySelectorAll(".lh-wb-swatch").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.color === colorId);
      });
    }
    const meta = COLOR_KEYS.find((c) => c.id === colorId);
    if (activeColorLabel && meta) activeColorLabel.textContent = meta.id === "ink" ? "Ink" : meta.label;
    if (inlineEditor && inlineEditor.el) inlineEditor.el.style.color = resolveStrokeColor(colorId);

    if (selectedIds.size > 0) {
      pushUndoSnapshot();
      for (const it of items) {
        if (selectedIds.has(it.id)) it.color = colorId;
      }
      render();
      scheduleSave();
    }
  }

  function setActiveWidth(w) {
    activeWidth = w;
    if (rootEl) {
      rootEl.querySelectorAll(".lh-wb-width").forEach((btn) => {
        btn.classList.toggle("active", Number(btn.dataset.width) === w);
      });
    }
    if (selectedIds.size > 0) {
      pushUndoSnapshot();
      for (const it of items) {
        if (selectedIds.has(it.id)) {
          it.width = it.type === "highlighter" ? Math.round(w * 6) : w;
        }
      }
      render();
      scheduleSave();
    }
  }

  function updateSmartExampleButtons() {
    if (arrayBtn) {
      const exArr = S.extractExampleArray(currentPlainText);
      if (exArr) {
        arrayBtn.textContent = `[ ${exArr.label} ]`;
        arrayBtn.title = `Insert Example 1 array: ${exArr.label} = [${exArr.values.join(", ")}]`;
      } else {
        arrayBtn.textContent = "[ Array ]";
        arrayBtn.title = "Insert a 6-cell indexed array template";
      }
    }

    if (smartAutoBtn) {
      const exTree = S.extractExampleTree ? S.extractExampleTree(currentPlainText) : null;
      const exGraph = !exTree && S.extractExampleGraph ? S.extractExampleGraph(currentPlainText) : null;

      if (exTree) {
        smartAutoBtn.hidden = false;
        smartAutoBtn.dataset.kind = "tree";
        smartAutoBtn.textContent = `⑂ Ex.1 Tree (${exTree.nodes.length})`;
        smartAutoBtn.title = `Auto-generate interactive Binary Tree from Example 1 (${exTree.label})`;
      } else if (exGraph) {
        smartAutoBtn.hidden = false;
        smartAutoBtn.dataset.kind = "graph";
        smartAutoBtn.textContent = `◎ Ex.1 Graph (${exGraph.nodes.length})`;
        smartAutoBtn.title = `Auto-generate interactive ${exGraph.directed ? "Directed" : "Undirected"} Graph from Example 1 (${exGraph.label})`;
      } else {
        smartAutoBtn.hidden = true;
        smartAutoBtn.dataset.kind = "";
      }
    }
  }

  // =========================================================================
  // Canvas Pointer Handlers
  // =========================================================================
  function onPointerDown(e) {
    closeTemplateMenu();
    closeContextMenu();

    if (e.button === 1 || spaceHeld || activeTool === "pan") {
      e.preventDefault();
      closeInlineEditor(true);
      isPanning = true;
      panStartScreen = { x: e.clientX, y: e.clientY };
      panStartOffset = { x: panX, y: panY };
      updateCanvasCursor();
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    if (e.button !== 0) return;
    const pt = screenToWorld(e.clientX, e.clientY);

    if (activeTool === "select") {
      e.preventDefault();
      closeInlineEditor(true);

      if (selectedIds.size > 0) {
        const hitHandle = hitTestCurrentSelectionHandle(pt.x, pt.y);
        if (hitHandle) {
          isResizingSelection = true;
          activeHandle = hitHandle.id;
          dragStartWorld = pt;
          dragOrigItemsMap = new Map();
          const sel = getSelectedItems();
          sel.forEach((it) => dragOrigItemsMap.set(it.id, cloneData(it)));
          dragOrigGroupBounds = sel.length === 1 ? getItemBounds(sel[0]) : getGroupBounds(sel);
          movedAnyThisDrag = false;
          canvas.setPointerCapture(e.pointerId);
          updateCanvasCursor(hitHandle.cursor);
          return;
        }
      }

      const hitItem = findTopmostItemAt(pt.x, pt.y, 9);
      if (hitItem) {
        // Click a line inside a Code Block (gutter area) to jump the red active-line highlight!
        if (hitItem.type === "codeblock" && !e.shiftKey && pt.y > hitItem.y + 32 && pt.x >= hitItem.x && pt.x <= hitItem.x + 38) {
          const fs = Math.max(10, Math.min(18, Number(hitItem.fontSize) || 12));
          const lineH = Math.round(fs * 1.55);
          const lineIdx = Math.floor((pt.y - (hitItem.y + 34)) / lineH) + 1;
          const totalLines = String(hitItem.code || "").split("\n").length;
          if (lineIdx >= 1 && lineIdx <= totalLines) {
            pushUndoSnapshot();
            hitItem.activeLine = hitItem.activeLine === lineIdx ? 0 : lineIdx;
            selectedIds = new Set([hitItem.id]);
            renderPropsBar(); render(); scheduleSave();
            return;
          }
        }
        // Clickable checklist checkboxes inside Sticky Notes!
        if (hitItem.type === "note" && !e.shiftKey && pt.y > hitItem.y + 28 && pt.x >= hitItem.x + 6 && pt.x <= hitItem.x + 34) {
          const bodySize = Math.max(10, Math.min(22, Number(hitItem.fontSize) || 12.5));
          const lineH = bodySize * 1.35;
          const lineIdx = Math.floor((pt.y - (hitItem.y + 34)) / lineH);
          const rawLines = String(hitItem.text || "").split("\n");
          if (lineIdx >= 0 && lineIdx < rawLines.length) {
            const ln = rawLines[lineIdx];
            if (/^☐\s*/.test(ln) || /^\[ \]\s*/.test(ln)) {
              pushUndoSnapshot();
              rawLines[lineIdx] = ln.replace(/^(?:☐|\[ \])\s*/, "☑ ");
              hitItem.text = rawLines.join("\n");
              render(); scheduleSave();
              return;
            } else if (/^☑\s*/.test(ln) || /^\[x\]\s*/i.test(ln)) {
              pushUndoSnapshot();
              rawLines[lineIdx] = ln.replace(/^(?:☑|\[x\])\s*/i, "☐ ");
              hitItem.text = rawLines.join("\n");
              render(); scheduleSave();
              return;
            }
          }
        }
        if (e.shiftKey) {
          if (selectedIds.has(hitItem.id)) selectedIds.delete(hitItem.id);
          else selectedIds.add(hitItem.id);
          renderPropsBar(); render();
          return;
        }
        if (!selectedIds.has(hitItem.id)) selectedIds = new Set([hitItem.id]);

        isMovingSelection = true;
        dragStartWorld = pt;
        dragOrigItemsMap = new Map();
        const selNow = getSelectedItems();
        selNow.forEach((it) => dragOrigItemsMap.set(it.id, cloneData(it)));
        dragOrigGroupBounds = selNow.length === 1 ? getItemBounds(selNow[0]) : getGroupBounds(selNow);
        activeAlignGuides = [];
        movedAnyThisDrag = false;
        canvas.setPointerCapture(e.pointerId);

        if (selectedIds.size === 1) {
          const col = hitItem.color || "ink";
          activeColor = col;
          if (rootEl) {
            rootEl.querySelectorAll(".lh-wb-swatch").forEach((btn) => {
              btn.classList.toggle("active", btn.dataset.color === col);
            });
          }
        }
        renderPropsBar(); render();
        updateCanvasCursor("grabbing");
      } else {
        isMarqueeSelecting = true;
        marqueeStart = pt;
        marqueeEnd = pt;
        marqueeBaseSelection = e.shiftKey ? new Set(selectedIds) : new Set();
        if (!e.shiftKey) selectedIds.clear();
        canvas.setPointerCapture(e.pointerId);
        renderPropsBar(); render();
      }
      return;
    }

    if (activeTool === "text") {
      e.preventDefault();
      // If clicking directly on an existing text item with Text tool, edit it seamlessly inline!
      const hitText = findTopmostItemAt(pt.x, pt.y, 6);
      if (hitText && hitText.type === "text") {
        selectedIds = new Set([hitText.id]);
        openSeamlessTextEditor(hitText.x, hitText.y, {
          itemId: hitText.id,
          initialValue: hitText.text || "",
          size: hitText.size || 16,
          bold: Boolean(hitText.bold),
          font: hitText.font || "mono",
          color: hitText.color,
          maxWidth: hitText.maxWidth,
          onCommit: (val) => {
            const trimmed = val.trim();
            if (trimmed === (hitText.text || "").trim()) { render(); return; }
            pushUndoSnapshot();
            if (!trimmed) {
              items = items.filter((x) => x.id !== hitText.id);
              selectedIds.delete(hitText.id);
            } else {
              hitText.text = trimmed;
            }
            renderPropsBar(); renderFrameBar(); render(); scheduleSave();
          }
        });
        return;
      }

      const tx = Math.round(snapVal(pt.x)), ty = Math.round(snapVal(pt.y));
      openSeamlessTextEditor(tx, ty, {
        initialValue: "",
        size: activeTextSize,
        bold: activeTextBold,
        italic: activeTextItalic,
        underline: activeTextUnderline,
        align: activeTextAlign,
        font: activeTextFont,
        color: activeColor,
        onCommit: (val) => {
          const trimmed = val.trim();
          if (!trimmed) { render(); return; }
          const it = {
            id: genId(), type: "text", color: activeColor,
            x: tx, y: ty, text: trimmed,
            size: activeTextSize, bold: activeTextBold, italic: activeTextItalic,
            underline: activeTextUnderline, align: activeTextAlign, font: activeTextFont, bgPill: activeTextBg
          };
          pushUndoSnapshot();
          items.push(it);
          selectedIds = new Set([it.id]);
          renderPropsBar(); renderFrameBar(); render(); scheduleSave();
        }
      });
      return;
    }

    if (activeTool === "node") {
      e.preventDefault();
      closeInlineEditor(true);
      const it = {
        id: genId("n"), type: "node", color: activeColor,
        width: Math.max(2, activeWidth),
        cx: Math.round(snapVal(pt.x)), cy: Math.round(snapVal(pt.y)),
        r: 22, label: String(nextNodeNum++)
      };
      pushUndoSnapshot();
      items.push(it);
      renderFrameBar(); render(); scheduleSave();
      return;
    }

    if (activeTool === "laser") {
      e.preventDefault();
      closeInlineEditor(true);
      isLasering = true;
      laserDotWorld = pt;
      if (laserMode !== "dot") {
        activeLaserStroke = {
          pts: [{ x: pt.x, y: pt.y, t: performance.now() }],
          color: activeColor,
          rainbow: laserRainbow,
          mode: laserMode,
          fadeMs: laserFadeMs,
          finishedAt: null
        };
        laserStrokes.push(activeLaserStroke);
      }
      canvas.setPointerCapture(e.pointerId);
      if (!laserRafId) laserRafId = requestAnimationFrame(tickLaserLoop);
      return;
    }

    if (activeTool === "eraser") {
      e.preventDefault();
      closeInlineEditor(true);
      isErasing = true;
      erasedAnyThisDrag = false;
      eraserCursorWorld = pt;
      lastEraserWorld = pt;
      eraseAt(pt.x, pt.y);
      canvas.setPointerCapture(e.pointerId);
      return;
    }

    closeInlineEditor(true);
    isDrawing = true;
    canvas.setPointerCapture(e.pointerId);

    if (activeTool === "pen" || activeTool === "highlighter") {
      draftItem = {
        id: genId(),
        type: activeTool,
        color: activeColor,
        width: activeTool === "highlighter" ? Math.round(activeWidth * 6) : activeWidth,
        points: [[Math.round(pt.x * 10) / 10, Math.round(pt.y * 10) / 10]]
      };
    } else if (activeTool === "line" || activeTool === "arrow") {
      const startSnap = findSnapTarget(pt.x, pt.y, null);
      const sx = snapVal(pt.x), sy = snapVal(pt.y);
      draftItem = { id: genId(), type: activeTool, color: activeColor, width: activeWidth, x1: sx, y1: sy, x2: sx, y2: sy };
      if (startSnap) {
        draftItem.startBind = startSnap.cellIdx !== undefined ? { id: startSnap.id, cellIdx: startSnap.cellIdx } : { id: startSnap.id };
        const center = getBindCenter(startSnap.item, draftItem.startBind);
        draftItem.x1 = center.x; draftItem.y1 = center.y;
        snapPreview = startSnap;
      }
    } else if (activeTool === "rect") {
      const sx = snapVal(pt.x), sy = snapVal(pt.y);
      draftItem = { id: genId(), type: "rect", color: activeColor, width: activeWidth, filled: activeShapeFill, x: sx, y: sy, w: 0, h: 0 };
    } else if (activeTool === "circle") {
      const sx = snapVal(pt.x), sy = snapVal(pt.y);
      draftItem = { id: genId(), type: "circle", color: activeColor, width: activeWidth, filled: activeShapeFill, startX: sx, startY: sy, cx: sx, cy: sy, rx: 0, ry: 0 };
    }
    render();
  }

  function onPointerMove(e) {
    if (isPanning && panStartScreen && panStartOffset) {
      panX = panStartOffset.x + (e.clientX - panStartScreen.x);
      panY = panStartOffset.y + (e.clientY - panStartScreen.y);
      render();
      return;
    }

    const pt = screenToWorld(e.clientX, e.clientY);

    if (isMarqueeSelecting && marqueeStart) {
      marqueeEnd = pt;
      const box = {
        x: Math.min(marqueeStart.x, marqueeEnd.x), y: Math.min(marqueeStart.y, marqueeEnd.y),
        w: Math.abs(marqueeEnd.x - marqueeStart.x), h: Math.abs(marqueeEnd.y - marqueeStart.y)
      };
      selectedIds = new Set(marqueeBaseSelection || []);
      for (const it of items) {
        if (it.locked) continue;
        if (boundsIntersect(box, getItemBounds(it))) selectedIds.add(it.id);
      }
      render();
      return;
    }

    if (isResizingSelection && selectedIds.size > 0 && dragOrigItemsMap) {
      if (!movedAnyThisDrag) { pushUndoSnapshot(); movedAnyThisDrag = true; }
      if (selectedIds.size === 1) {
        const onlyId = Array.from(selectedIds)[0];
        const targetIt = getItemById(onlyId);
        const orig = dragOrigItemsMap.get(onlyId);
        if (targetIt && orig) {
          applySingleResizeToItem(targetIt, orig, dragOrigGroupBounds, activeHandle, pt.x, pt.y);
          syncBoundConnectors();
          // Keep live font size readout updated dynamically while dragging text corners!
          if (targetIt.type === "text") {
            const valEl = propsBar && propsBar.querySelector(".lh-wb-step-val");
            if (valEl) valEl.textContent = `${Math.round(targetIt.size || 16)}px`;
          }
        }
      } else {
        applyGroupResize(activeHandle, pt.x, pt.y);
      }
      render();
      return;
    }

    if (isMovingSelection && selectedIds.size > 0 && dragStartWorld && dragOrigItemsMap) {
      let dx = pt.x - dragStartWorld.x, dy = pt.y - dragStartWorld.y;
      if (snapToGrid) {
        dx = Math.round(dx / GRID_STEP) * GRID_STEP;
        dy = Math.round(dy / GRID_STEP) * GRID_STEP;
        activeAlignGuides = [];
      } else if (smartGuidesEnabled && dragOrigGroupBounds) {
        const snapped = computeSmartAlignSnap(dragOrigGroupBounds, dx, dy);
        dx = snapped.dx; dy = snapped.dy;
      } else {
        activeAlignGuides = [];
      }
      if (Math.hypot(dx, dy) > 1.2) {
        if (!movedAnyThisDrag) { pushUndoSnapshot(); movedAnyThisDrag = true; }
        for (let i = 0; i < items.length; i++) {
          const it = items[i];
          if (!selectedIds.has(it.id)) continue;
          const orig = dragOrigItemsMap.get(it.id);
          if (!orig) continue;
          const fresh = cloneData(orig);
          if (fresh.type === "arrow" || fresh.type === "line") {
            if (fresh.startBind && !selectedIds.has(fresh.startBind.id)) delete fresh.startBind;
            if (fresh.endBind && !selectedIds.has(fresh.endBind.id)) delete fresh.endBind;
          }
          translateItem(fresh, dx, dy);
          // v3.6.0: Magnetic Pointer-Snap to Array cell centers!
          if (selectedIds.size === 1 && fresh.type === "pointer") {
            for (let ai = items.length - 1; ai >= 0; ai--) {
              const arr = items[ai];
              if (!arr || arr.type !== "array") continue;
              const vals = Array.isArray(arr.values) ? arr.values : [];
              if (vals.length === 0) continue;
              const cw = arr.cellW || 52, ch = arr.cellH || 40;
              const snapY = Math.round(arr.y + ch + 22);
              if (Math.abs(fresh.y - snapY) <= 34 && fresh.x >= arr.x - 16 && fresh.x <= arr.x + vals.length * cw + 16) {
                const idx = Math.max(0, Math.min(vals.length - 1, Math.floor((fresh.x - arr.x) / cw)));
                fresh.x = Math.round(arr.x + idx * cw + cw / 2);
                fresh.y = snapY;
                break;
              }
            }
          }
          items[i] = fresh;
        }
        syncBoundConnectors();
        render();
      }
      return;
    }

    if (activeTool === "laser") {
      laserDotWorld = pt;
      if (isLasering && activeLaserStroke) {
        const last = activeLaserStroke.pts[activeLaserStroke.pts.length - 1];
        if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) >= 2.2 / zoom) {
          activeLaserStroke.pts.push({ x: pt.x, y: pt.y, t: performance.now() });
          if (activeLaserStroke.mode === "trail" && activeLaserStroke.pts.length > 160) activeLaserStroke.pts.shift();
        }
      }
      if (!laserRafId && (isLasering || laserMode === "dot")) {
        laserRafId = requestAnimationFrame(tickLaserLoop);
      }
      return;
    }

    if (activeTool === "eraser") {
      eraserCursorWorld = pt;
      if (isErasing) {
        eraseAlongSegment(lastEraserWorld, pt);
        lastEraserWorld = pt;
      } else if (eraserMode === "spot") {
        render();
      }
      return;
    }

    if (!isDrawing && activeTool === "select" && !spaceHeld) {
      if (selectedIds.size > 0) {
        const hh = hitTestCurrentSelectionHandle(pt.x, pt.y);
        if (hh) { updateCanvasCursor(hh.cursor); return; }
      }
      const hitItem = findTopmostItemAt(pt.x, pt.y, 9);
      updateCanvasCursor(hitItem ? "grab" : "default");
      return;
    }

    if (!isDrawing || !draftItem) return;

    if (draftItem.type === "pen" || draftItem.type === "highlighter") {
      const pts = draftItem.points, prev = pts[pts.length - 1];
      if (!prev || Math.hypot(pt.x - prev[0], pt.y - prev[1]) >= 2 / zoom) {
        pts.push([Math.round(pt.x * 10) / 10, Math.round(pt.y * 10) / 10]);
      }
    } else if (draftItem.type === "line" || draftItem.type === "arrow") {
      const endSnap = findSnapTarget(pt.x, pt.y, draftItem.startBind ? draftItem.startBind.id : null);
      if (endSnap) {
        draftItem.endBind = endSnap.cellIdx !== undefined ? { id: endSnap.id, cellIdx: endSnap.cellIdx } : { id: endSnap.id };
        snapPreview = endSnap;
        const c2 = getBindCenter(endSnap.item, draftItem.endBind);
        const startItem = draftItem.startBind ? getItemById(draftItem.startBind.id) : null;
        if (startItem) {
          const c1 = getBindCenter(startItem, draftItem.startBind);
          const p1 = projectToBindEdge(startItem, draftItem.startBind, c2.x, c2.y);
          const p2 = projectToBindEdge(endSnap.item, draftItem.endBind, c1.x, c1.y);
          draftItem.x1 = p1.x; draftItem.y1 = p1.y; draftItem.x2 = p2.x; draftItem.y2 = p2.y;
        } else {
          const p2 = projectToBindEdge(endSnap.item, draftItem.endBind, draftItem.x1, draftItem.y1);
          draftItem.x2 = p2.x; draftItem.y2 = p2.y;
        }
      } else {
        delete draftItem.endBind; snapPreview = null;
        draftItem.x2 = snapVal(pt.x); draftItem.y2 = snapVal(pt.y);
        const startItem = draftItem.startBind ? getItemById(draftItem.startBind.id) : null;
        if (startItem) {
          const p1 = projectToBindEdge(startItem, draftItem.startBind, draftItem.x2, draftItem.y2);
          draftItem.x1 = p1.x; draftItem.y1 = p1.y;
        }
      }
    } else if (draftItem.type === "rect") {
      draftItem.w = snapVal(pt.x) - draftItem.x; draftItem.h = snapVal(pt.y) - draftItem.y;
    } else if (draftItem.type === "circle") {
      const ex = snapVal(pt.x), ey = snapVal(pt.y);
      draftItem.cx = (draftItem.startX + ex) / 2; draftItem.cy = (draftItem.startY + ey) / 2;
      draftItem.rx = Math.abs(ex - draftItem.startX) / 2; draftItem.ry = Math.abs(ey - draftItem.startY) / 2;
    }

    render();
  }

  function onPointerUp(e) {
    if (isPanning) {
      isPanning = false; panStartScreen = null; panStartOffset = null;
      updateCanvasCursor();
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      scheduleSave();
      return;
    }

    if (isMarqueeSelecting) {
      isMarqueeSelecting = false; marqueeStart = null; marqueeEnd = null; marqueeBaseSelection = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      renderPropsBar(); render();
      return;
    }

    if (isResizingSelection || isMovingSelection) {
      const changed = movedAnyThisDrag;
      isResizingSelection = false; isMovingSelection = false; activeHandle = null;
      dragStartWorld = null; dragOrigItemsMap = null; dragOrigGroupBounds = null;
      movedAnyThisDrag = false; snapPreview = null; activeAlignGuides = [];
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      updateCanvasCursor(); render();
      if (changed) { renderPropsBar(); scheduleSave(); }
      return;
    }

    if (isLasering) {
      isLasering = false;
      if (activeLaserStroke) {
        activeLaserStroke.finishedAt = performance.now();
        activeLaserStroke = null;
      }
      if (laserMode !== "dot") laserDotWorld = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      return;
    }

    if (isErasing) {
      const didErase = erasedAnyThisDrag;
      isErasing = false; erasedAnyThisDrag = false; lastEraserWorld = null;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
      if (didErase) {
        syncBoundConnectors();
        syncActiveFrameToStoreArray();
        computeNextNodeNum();
        renderPropsBar();
        renderFrameBar();
        render();
        scheduleSave();
      }
      return;
    }

    if (!isDrawing || !draftItem) return;
    isDrawing = false; snapPreview = null;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}

    let keep = true;
    let snappedKind = null;
    if (draftItem.type === "pen" && autoShapeMode) {
      const rec = recognizeDrawnShape(draftItem);
      if (rec && rec.item) {
        draftItem = rec.item;
        snappedKind = rec.kind;
      }
    }
    if (draftItem.type === "rect" && Math.abs(draftItem.w) < 4 && Math.abs(draftItem.h) < 4) keep = false;
    if (draftItem.type === "circle") {
      delete draftItem.startX; delete draftItem.startY;
      if (draftItem.rx < 4 && draftItem.ry < 4) keep = false;
    }
    if ((draftItem.type === "line" || draftItem.type === "arrow") && Math.hypot(draftItem.x2 - draftItem.x1, draftItem.y2 - draftItem.y1) < 5) keep = false;

    if (keep) {
      pushUndoSnapshot();
      items.push(draftItem);
      syncBoundConnectors();
      if (draftItem.type === "arrow" || draftItem.type === "line") autoRouteParallelConnectors(items);
      renderFrameBar();
      scheduleSave();
      if (snappedKind) {
        setSaveStatus(`Auto → ${snappedKind}`);
        setTimeout(() => setSaveStatus("Saved"), 1400);
      }
    }
    draftItem = null;
    render();
  }

  function onWheel(e) {
    e.preventDefault();
    closeInlineEditor(true);
    closeContextMenu();
    const rect = canvas.getBoundingClientRect();
    setZoomAtScreenPoint(zoom * (e.deltaY < 0 ? 1.1 : 1 / 1.1), e.clientX - rect.left, e.clientY - rect.top);
  }

  // =========================================================================
  // Window Controls: Minimize / Maximize / Restore + All 8 Edges Resize
  // =========================================================================
  function applyWindowState() {
    if (!rootEl || !minBarEl) return;

    if (!isOpenState) {
      rootEl.hidden = true;
      minBarEl.hidden = true;
      return;
    }

    if (isMinimized) {
      rootEl.hidden = true;
      minBarEl.hidden = false;
      minBarEl.setAttribute("data-lh-theme", currentTheme);
      if (minTitleEl) minTitleEl.textContent = currentTitle || currentSlug || "DSA Board";
      syncActiveFrameToStoreArray();
      return;
    }

    minBarEl.hidden = true;
    rootEl.hidden = false;
    rootEl.classList.toggle("lh-wb-expanded", isMaximized);

    if (isMaximized) {
      rootEl.style.left = ""; rootEl.style.top = "";
      rootEl.style.right = ""; rootEl.style.width = ""; rootEl.style.height = "";
    } else if (savedFloatRect) {
      rootEl.style.left = `${savedFloatRect.left}px`;
      rootEl.style.top = `${savedFloatRect.top}px`;
      rootEl.style.right = "auto";
      rootEl.style.width = `${savedFloatRect.width}px`;
      rootEl.style.height = `${savedFloatRect.height}px`;
    }

    if (maxBtn) {
      setButtonSvg(maxBtn, isMaximized ? "restore" : "maximize");
      maxBtn.title = isMaximized ? "Restore split window" : "Maximize full canvas";
    }

    setTimeout(resizeCanvas, 25);
  }

  function toggleMinimize() {
    if (!isOpenState) return;
    stopFramePlayback();
    clearLaser();
    closeInlineEditor(true);
    closeTemplateMenu();
    isMinimized = !isMinimized;
    applyWindowState();
    if (onStateChangeCb) onStateChangeCb();
  }

  function toggleMaximize() {
    if (!isOpenState) return;
    closeInlineEditor(true);
    if (!isMaximized && rootEl) {
      const r = rootEl.getBoundingClientRect();
      if (r.width >= MIN_WIN_W && r.height >= MIN_WIN_H) {
        savedFloatRect = { left: r.left, top: r.top, width: r.width, height: r.height };
      }
    }
    isMaximized = !isMaximized;
    isMinimized = false;
    applyWindowState();
  }

  // =========================================================================
  // Build Board DOM (Zero innerHTML, Zero-Slam Floating Inspector, SVG Icons)
  // =========================================================================
  function mountDom() {
    if (rootEl && rootEl.isConnected) return;

    // Minimized Corner Pill Bar
    minBarEl = document.createElement("div");
    minBarEl.id = "leethelp-board-minbar";
    minBarEl.setAttribute("data-leethelp", "true");
    minBarEl.setAttribute("data-lh-theme", currentTheme);
    minBarEl.hidden = true;

    const minDot = document.createElement("span");
    minDot.className = "lh-wb-brand";
    minDot.textContent = "DSA Board";

    minTitleEl = document.createElement("span");
    minTitleEl.className = "lh-wb-problem";
    minTitleEl.textContent = currentTitle || "Scratchpad";

    minCountEl = document.createElement("span");
    minCountEl.className = "lh-wb-min-count";
    minCountEl.hidden = true;

    const restoreBtn = document.createElement("button");
    restoreBtn.type = "button";
    restoreBtn.className = "lh-wb-action lh-wb-winbtn lh-wb-action-green";
    setButtonSvg(restoreBtn, "restore");
    restoreBtn.title = "Restore Whiteboard";
    restoreBtn.addEventListener("click", () => { isMinimized = false; applyWindowState(); });

    const minCloseBtn = document.createElement("button");
    minCloseBtn.type = "button";
    minCloseBtn.className = "lh-wb-action lh-wb-winbtn lh-wb-closebtn";
    setButtonSvg(minCloseBtn, "close");
    minCloseBtn.title = "Close Whiteboard";
    minCloseBtn.addEventListener("click", close);

    minBarEl.appendChild(minDot);
    minBarEl.appendChild(minTitleEl);
    minBarEl.appendChild(minCountEl);
    minBarEl.appendChild(restoreBtn);
    minBarEl.appendChild(minCloseBtn);
    document.body.appendChild(minBarEl);

    // Main Board Overlay
    rootEl = document.createElement("aside");
    rootEl.id = "leethelp-board-overlay";
    rootEl.setAttribute("data-leethelp", "true");
    rootEl.setAttribute("data-lh-theme", currentTheme);
    rootEl.hidden = true;

    // 8-Edge & All-Corner Window Resize Handles
    ["n", "s", "e", "w", "ne", "nw", "se", "sw"].forEach((dir) => {
      const handle = document.createElement("div");
      handle.className = `lh-wb-edge lh-wb-edge-${dir}`;
      handle.dataset.dir = dir;
      handle.addEventListener("mousedown", (e) => {
        if (isMaximized) return;
        e.preventDefault(); e.stopPropagation();
        const r = rootEl.getBoundingClientRect();
        rootEl.style.left = `${r.left}px`; rootEl.style.top = `${r.top}px`;
        rootEl.style.right = "auto";
        rootEl.style.width = `${r.width}px`; rootEl.style.height = `${r.height}px`;
        isResizingWin = true; resizeDir = dir;
        resizeStart = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, w: r.width, h: r.height };
      });
      rootEl.appendChild(handle);
    });

    // 1. Header Bar with Crisp SVG Window Buttons
    const header = document.createElement("div");
    header.className = "lh-wb-header";

    const headLeft = document.createElement("div");
    headLeft.className = "lh-wb-head-left";

    const badge = document.createElement("span");
    badge.className = "lh-wb-brand";
    badge.textContent = "DSA Board";

    titleEl = document.createElement("span");
    titleEl.className = "lh-wb-problem";
    titleEl.textContent = currentTitle || "Scratchpad";

    saveLabelEl = document.createElement("span");
    saveLabelEl.className = "lh-wb-save";
    saveLabelEl.textContent = "Ready";

    headLeft.appendChild(badge);
    headLeft.appendChild(titleEl);
    headLeft.appendChild(saveLabelEl);

    const headRight = document.createElement("div");
    headRight.className = "lh-wb-head-right";

    coachBtn = document.createElement("button");
    coachBtn.type = "button";
    coachBtn.className = "lh-wb-action lh-wb-action-green";
    coachBtn.textContent = "Coach Sketch";
    coachBtn.title = "Ask Gemini for a 3-sentence no-spoiler nudge on your diagram";
    coachBtn.addEventListener("click", runCoachSketch);

    sendNoteBtn = document.createElement("button");
    sendNoteBtn.type = "button";
    sendNoteBtn.className = "lh-wb-action";
    sendNoteBtn.textContent = "→ Note";
    sendNoteBtn.title = "Append a structured text summary of this board into your problem's Intuition Note";
    sendNoteBtn.addEventListener("click", sendBoardSummaryToNote);

    copy2kBtn = document.createElement("button");
    copy2kBtn.type = "button";
    copy2kBtn.className = "lh-wb-action";
    copy2kBtn.textContent = "Copy PNG";
    copy2kBtn.title = "Copy high-res PNG image directly to clipboard (Notion, Obsidian, GitHub)";
    copy2kBtn.addEventListener("click", copyPng2KToClipboard);

    const exportBtn = document.createElement("button");
    exportBtn.type = "button";
    exportBtn.className = "lh-wb-action";
    exportBtn.textContent = "Export PNG";
    exportBtn.title = "Export crisp high-resolution PNG file";
    exportBtn.addEventListener("click", exportPng2K);

    const winControls = document.createElement("div");
    winControls.className = "lh-wb-winctrls";

    minBtn = document.createElement("button");
    minBtn.type = "button";
    minBtn.className = "lh-wb-action lh-wb-winbtn";
    setButtonSvg(minBtn, "minimize");
    minBtn.title = "Minimize to corner pill";
    minBtn.setAttribute("aria-label", "Minimize");
    minBtn.addEventListener("click", toggleMinimize);

    maxBtn = document.createElement("button");
    maxBtn.type = "button";
    maxBtn.className = "lh-wb-action lh-wb-winbtn";
    setButtonSvg(maxBtn, "maximize");
    maxBtn.title = "Maximize full canvas";
    maxBtn.setAttribute("aria-label", "Maximize");
    maxBtn.addEventListener("click", toggleMaximize);

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lh-wb-action lh-wb-winbtn lh-wb-closebtn";
    setButtonSvg(closeBtn, "close");
    closeBtn.title = "Close Whiteboard (Alt+B or Esc)";
    closeBtn.setAttribute("aria-label", "Close");
    closeBtn.addEventListener("click", close);

    winControls.appendChild(minBtn);
    winControls.appendChild(maxBtn);
    winControls.appendChild(closeBtn);

    copyMdBtn = document.createElement("button");
    copyMdBtn.type = "button";
    copyMdBtn.className = "lh-wb-action";
    copyMdBtn.textContent = "Copy MD";
    copyMdBtn.title = "Copy ready-to-paste LeetCode Discuss / GitHub / Obsidian Markdown (Note + Big-O + Trace + Code)";
    copyMdBtn.addEventListener("click", copyDiscussMarkdownFromBoard);

    headRight.appendChild(coachBtn);
    headRight.appendChild(sendNoteBtn);
    headRight.appendChild(copyMdBtn);
    headRight.appendChild(copy2kBtn);
    headRight.appendChild(exportBtn);
    headRight.appendChild(winControls);

    header.appendChild(headLeft);
    header.appendChild(headRight);

    header.addEventListener("mousedown", (e) => {
      if (isMaximized || e.target.closest("button")) return;
      e.preventDefault();
      isDraggingWin = true;
      const r = rootEl.getBoundingClientRect();
      rootEl.style.left = `${r.left}px`; rootEl.style.top = `${r.top}px`; rootEl.style.right = "auto";
      winDragOffset = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    });

    header.addEventListener("dblclick", (e) => {
      if (e.target.closest("button")) return;
      toggleMaximize();
    });

    // 2. Main Toolbar
    const toolbar = document.createElement("div");
    toolbar.className = "lh-wb-toolbar";

    const toolsGroup = document.createElement("div");
    toolsGroup.className = "lh-wb-group";

    [
      { id: "select", label: "↖ Select", title: "Select, Multi-Select Marquee, Move & Resize (V)" },
      { id: "pen", label: "Pen", title: "Freehand Pen (P)" },
      { id: "highlighter", label: "Marker", title: "Semi-transparent Highlighter Pen (M) — great for Sliding Windows & DP regions" },
      { id: "arrow", label: "↗", title: "Sticky Arrow — Straight, Curved Arc & Elbow (A)" },
      { id: "line", label: "╱", title: "Sticky Line — snaps to Nodes & Boxes (L)" },
      { id: "rect", label: "▢", title: "Box (R)" },
      { id: "circle", label: "○", title: "Circle (O)" },
      { id: "text", label: "T", title: "Inline Text Tool (T) — or double-click canvas" },
      { id: "node", label: "①", title: "Auto-numbered Node (N)" },
      { id: "eraser", label: "Eraser", title: "Dual Eraser: Object or Spot/Partial (E · Shift+E to switch mode)" },
      { id: "laser", label: "Laser", title: "Ephemeral Laser Pointer for walkthroughs & mock interviews (K)" },
      { id: "pan", label: "Pan", title: "Pan Canvas (H or Space+Drag)" }
    ].forEach((t) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lh-wb-tool" + (t.id === activeTool ? " active" : "");
      b.dataset.tool = t.id;
      b.textContent = t.label;
      b.title = t.title;
      b.addEventListener("click", () => {
        if (t.id === "eraser" && activeTool === "eraser") {
          eraserMode = eraserMode === "object" ? "spot" : "object";
          updateCanvasCursor(); renderPropsBar(); render();
        } else {
          setActiveTool(t.id);
        }
      });
      toolsGroup.appendChild(b);
    });

    const stampGroup = document.createElement("div");
    stampGroup.className = "lh-wb-group lh-wb-stamp-wrap";

    arrayBtn = document.createElement("button");
    arrayBtn.type = "button";
    arrayBtn.className = "lh-wb-stamp";
    arrayBtn.textContent = "[ Array ]";
    arrayBtn.addEventListener("click", stampArray);

    smartAutoBtn = document.createElement("button");
    smartAutoBtn.type = "button";
    smartAutoBtn.className = "lh-wb-stamp lh-wb-stamp-accent";
    smartAutoBtn.hidden = true;
    smartAutoBtn.addEventListener("click", () => {
      if (smartAutoBtn.dataset.kind === "tree") stampExampleTree();
      else if (smartAutoBtn.dataset.kind === "graph") stampExampleGraph();
    });

    // Separate Dedicated Toolbar Buttons: Code Visual Trace, Insert Image & Mermaid Diagram
    const traceBtn = document.createElement("button");
    traceBtn.type = "button";
    traceBtn.className = "lh-wb-stamp lh-wb-stamp-accent";
    traceBtn.textContent = "▶ Trace";
    traceBtn.title = "Code Visual Trace — grabs code to board, highlights active line in red, builds locked flowchart + step frames";
    traceBtn.addEventListener("click", () => openMermaidModal("trace"));

    const imgBtn = document.createElement("button");
    imgBtn.type = "button";
    imgBtn.className = "lh-wb-stamp";
    imgBtn.textContent = "▣ Image";
    imgBtn.title = "Insert Image from file (or Ctrl+V / drag-drop onto board)";
    imgBtn.addEventListener("click", triggerImageUpload);

    const mermaidBtn = document.createElement("button");
    mermaidBtn.type = "button";
    mermaidBtn.className = "lh-wb-stamp";
    mermaidBtn.textContent = "◈ Mermaid";
    mermaidBtn.title = "Mermaid Diagram — convert Flowchart / Graph / Sequence / State syntax into editable shapes";
    mermaidBtn.addEventListener("click", () => openMermaidModal("mermaid"));

    const tplTrigger = document.createElement("button");
    tplTrigger.type = "button";
    tplTrigger.className = "lh-wb-stamp";
    tplTrigger.textContent = "DSA Templates ▾";
    tplTrigger.title = "Categorized DSA structures: Intervals, DSU, Monotonic Stack, Code Block, DP Grid, Heap, Trie & more";
    tplTrigger.addEventListener("click", (e) => {
      e.stopPropagation();
      templateMenu.hidden = !templateMenu.hidden;
    });

    templateMenu = document.createElement("div");
    templateMenu.className = "lh-wb-menu";
    templateMenu.hidden = true;

    [
      { cat: "Core Data Structures" },
      { label: "[ Array ] — Indexed Array (BS & Window Steppers)", fn: stampArray },
      { label: "▭→ Linked List — head → null (Doubly / Cycle)", fn: stampLinkedList },
      { label: "⊔ Stack — Vertical LIFO", fn: stampStack },
      { label: "⫘ Queue — Horizontal FIFO", fn: stampQueue },
      { label: "▤ HashMap — Key | Val Table", fn: stampHashMap },
      { label: "01 Bitmask — Binary Register + Dec/Hex", fn: stampBitmask },
      { label: "↑ Pointer — i / j / L / R / mid", fn: () => stampPointer(null) },
      { cat: "Trees, Graphs & DP" },
      { label: "⑂ Recursion Tree Auto-Builder (+ Call Stack)", fn: () => openMermaidModal("rec") },
      { label: "⊞ DP Grid — Auto-Fill Formula + Dep Arrows", fn: stampDpGrid },
      { label: "⊞ 2D Pathfinding Grid (S / E / # Walls)", fn: stampPathfindingGrid },
      { label: "⑂ Interactive Tree (Auto Ex.1 / Sticky)", fn: stampExampleTree },
      { label: "◎ Interactive Graph (Auto Ex.1 / Sticky)", fn: stampExampleGraph },
      { label: "△ Min / Max Heap (Auto-Heapify)", fn: stampHeap },
      { label: "⑂ Binary Tree Block (2–4 Levels / Sparse)", fn: stampBTree },
      { label: "⋮→ Adjacency List — u → [v1, v2]", fn: stampAdjList },
      { label: "✶ Prefix Tree / Trie (Sticky Nodes)", fn: stampTrie },
      { cat: "Pattern Combos & Code" },
      { label: "▬ Intervals Timeline (Sort & Merge!)", fn: stampIntervals },
      { label: "⑂ Disjoint Set / Union-Find (parent[] + rank[])", fn: stampDsuTemplate },
      { label: "⫤ Monotonic Stack + Array Starter", fn: stampMonoStackCombo },
      { label: "⟦ L..R ⟧ Sliding Window Bracket", fn: stampSlidingWindow },
      { label: "</> Code Block (Live Red Line Highlight)", fn: () => stampCodeBlock(null) },
      { label: "❏ Sticky Note — DP / Big-O / Checklist", fn: stampStickyNote }
    ].forEach((entry) => {
      if (entry.cat) {
        const hdr = document.createElement("div");
        hdr.className = "lh-wb-menu-cat";
        hdr.textContent = entry.cat;
        templateMenu.appendChild(hdr);
        return;
      }
      const itemBtn = document.createElement("button");
      itemBtn.type = "button";
      itemBtn.className = "lh-wb-menu-item";
      itemBtn.textContent = entry.label;
      itemBtn.addEventListener("click", entry.fn);
      templateMenu.appendChild(itemBtn);
    });

    stampGroup.appendChild(traceBtn);
    stampGroup.appendChild(imgBtn);
    stampGroup.appendChild(mermaidBtn);
    stampGroup.appendChild(arrayBtn);
    stampGroup.appendChild(smartAutoBtn);
    stampGroup.appendChild(tplTrigger);
    stampGroup.appendChild(templateMenu);

    const styleGroup = document.createElement("div");
    styleGroup.className = "lh-wb-group";

    COLOR_KEYS.forEach((c) => {
      const sw = document.createElement("button");
      sw.type = "button";
      sw.className = `lh-wb-swatch lh-sw-${c.id}` + (c.id === activeColor ? " active" : "");
      sw.dataset.color = c.id;
      sw.title = `Color: ${c.label}`;
      sw.setAttribute("aria-label", c.label);
      sw.addEventListener("click", () => setActiveColor(c.id));
      styleGroup.appendChild(sw);
    });

    activeColorLabel = document.createElement("span");
    activeColorLabel.className = "lh-wb-color-name";
    activeColorLabel.textContent = "Ink";
    styleGroup.appendChild(activeColorLabel);

    const widthSep = document.createElement("span");
    widthSep.className = "lh-wb-sep";
    styleGroup.appendChild(widthSep);

    WIDTHS.forEach((w) => {
      const wb = document.createElement("button");
      wb.type = "button";
      wb.className = "lh-wb-width" + (w.val === activeWidth ? " active" : "");
      wb.dataset.width = String(w.val);
      wb.title = `Stroke: ${w.label}`;
      const dot = document.createElement("span");
      dot.className = "lh-wb-dot";
      dot.style.width = `${Math.round(w.val * 2 + 2)}px`;
      dot.style.height = `${Math.round(w.val * 2 + 2)}px`;
      wb.appendChild(dot);
      wb.addEventListener("click", () => setActiveWidth(w.val));
      styleGroup.appendChild(wb);
    });

    autoShapeBtn = document.createElement("button");
    autoShapeBtn.type = "button";
    autoShapeBtn.className = "lh-wb-stamp";
    autoShapeBtn.textContent = "✦ Shape";
    autoShapeBtn.title = "Auto-Shape Draw (Shift+S): freehand Pen strokes snap into crisp circles, squares, triangles, diamonds & straight lines";
    autoShapeBtn.addEventListener("click", () => {
      autoShapeMode = !autoShapeMode;
      autoShapeBtn.classList.toggle("active", autoShapeMode);
      if (autoShapeMode && activeTool !== "pen") setActiveTool("pen");
    });
    styleGroup.appendChild(autoShapeBtn);

    snapBtn = document.createElement("button");
    snapBtn.type = "button";
    snapBtn.className = "lh-wb-stamp";
    snapBtn.textContent = "⊞ Snap";
    snapBtn.title = "Toggle Snap-to-Grid (22px). Sticky connector snapping is always on.";
    snapBtn.addEventListener("click", () => {
      snapToGrid = !snapToGrid;
      snapBtn.classList.toggle("active", snapToGrid);
    });
    styleGroup.appendChild(snapBtn);

    const histGroup = document.createElement("div");
    histGroup.className = "lh-wb-group";

    undoBtn = document.createElement("button");
    undoBtn.type = "button";
    undoBtn.className = "lh-wb-stamp";
    undoBtn.textContent = "↶";
    undoBtn.title = "Undo (Ctrl+Z)";
    undoBtn.disabled = true;
    undoBtn.addEventListener("click", performUndo);

    redoBtn = document.createElement("button");
    redoBtn.type = "button";
    redoBtn.className = "lh-wb-stamp";
    redoBtn.textContent = "↷";
    redoBtn.title = "Redo (Ctrl+Y)";
    redoBtn.disabled = true;
    redoBtn.addEventListener("click", performRedo);

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "lh-wb-stamp lh-wb-danger";
    clearBtn.textContent = "Clear";
    clearBtn.title = "Clear current frame (can Undo)";
    clearBtn.addEventListener("click", () => {
      const unlockedCount = items.filter((it) => !it.locked).length;
      if (unlockedCount === 0) {
        if (items.length > 0) {
          setSaveStatus("Locked items kept");
          setTimeout(() => setSaveStatus("Saved"), 1600);
        }
        return;
      }
      pushUndoSnapshot();
      items = items.filter((it) => Boolean(it.locked));
      selectedIds.clear();
      syncBoundConnectors();
      computeNextNodeNum();
      stampCascade = 0;
      syncActiveFrameToStoreArray();
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
    });

    histGroup.appendChild(undoBtn);
    histGroup.appendChild(redoBtn);
    histGroup.appendChild(clearBtn);

    toolbar.appendChild(toolsGroup);
    toolbar.appendChild(stampGroup);
    toolbar.appendChild(styleGroup);
    toolbar.appendChild(histGroup);

    // 3. Canvas Container (holds BOTH canvas AND floating zero-slam inspector!)
    canvasWrap = document.createElement("div");
    canvasWrap.className = "lh-wb-canvas-wrap";

    canvas = document.createElement("canvas");
    canvas.className = "lh-wb-canvas";
    ctx = canvas.getContext("2d");

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("dblclick", tryDoubleClickEdit);
    canvas.addEventListener("contextmenu", openContextMenu);
    canvas.addEventListener("pointerleave", () => {
      if (eraserCursorWorld) { eraserCursorWorld = null; render(); }
      if (laserDotWorld && !isLasering) { laserDotWorld = null; render(); }
    });
    canvas.addEventListener("wheel", onWheel, { passive: false });

    canvasWrap.addEventListener("dragover", (e) => { e.preventDefault(); canvasWrap.classList.add("lh-wb-dragover"); });
    canvasWrap.addEventListener("dragleave", () => canvasWrap.classList.remove("lh-wb-dragover"));
    canvasWrap.addEventListener("drop", (e) => {
      e.preventDefault();
      canvasWrap.classList.remove("lh-wb-dragover");
      const pt = screenToWorld(e.clientX, e.clientY);
      const files = e.dataTransfer && e.dataTransfer.files ? Array.from(e.dataTransfer.files) : [];
      const imgFile = files.find((f) => f.type && f.type.startsWith("image/"));
      if (imgFile) {
        insertImageFromBlob(imgFile, pt);
        return;
      }
      const text = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "";
      if (text && text.trim()) {
        insertTextOrArrayAt(text, pt.x, pt.y);
      }
    });

    // Zero-slam floating inspector pill (overlaid inside canvasWrap — NEVER shifts drawings!)
    propsBar = document.createElement("div");
    propsBar.className = "lh-wb-props-float";
    propsBar.addEventListener("pointerdown", (e) => e.stopPropagation());
    propsBar.addEventListener("mousedown", (e) => e.stopPropagation());

    contextMenuEl = document.createElement("div");
    contextMenuEl.className = "lh-wb-ctxmenu";
    contextMenuEl.hidden = true;
    contextMenuEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    contextMenuEl.addEventListener("mousedown", (e) => e.stopPropagation());

    shortcutsEl = document.createElement("div");
    shortcutsEl.className = "lh-wb-shortcuts";
    shortcutsEl.hidden = true;
    shortcutsEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    shortcutsEl.addEventListener("mousedown", (e) => e.stopPropagation());

    const scHead = document.createElement("div");
    scHead.className = "lh-wb-sc-head";
    const scTitle = document.createElement("span");
    scTitle.textContent = "Keyboard Shortcuts";
    const scClose = document.createElement("button");
    scClose.type = "button";
    scClose.className = "lh-pop-close";
    scClose.textContent = "✕";
    scClose.addEventListener("click", () => { shortcutsEl.hidden = true; });
    scHead.appendChild(scTitle);
    scHead.appendChild(scClose);
    shortcutsEl.appendChild(scHead);

    const scGrid = document.createElement("div");
    scGrid.className = "lh-wb-sc-grid";
    [
      ["V", "Select / Marquee"], ["P / M", "Pen / Marker"],
      ["A / L", "Arrow / Line"], ["R / O", "Box / Circle"],
      ["T", "Inline Text"], ["N", "Auto Node"],
      ["E / Shift+E", "Eraser / Spot Mode"], ["K", "Laser (Trail/Hold/Dot)"],
      ["Shift+S", "Toggle Auto-Shape"], ["2+2=", "Inline Math Eval"],
      ["Space", "Hold to Pan"], ["0 / + / −", "Fit / Zoom"],
      ["Ctrl+Z / Y", "Undo / Redo"], ["Ctrl+C / D / V", "Copy / Dup / Paste Img"],
      ["] / [", "Front / Back"], ["Right-Click", "Canvas & Cell Menu"]
    ].forEach(([k, desc]) => {
      const row = document.createElement("div");
      row.className = "lh-wb-sc-row";
      const kb = document.createElement("kbd");
      kb.textContent = k;
      const sp = document.createElement("span");
      sp.textContent = desc;
      row.appendChild(kb);
      row.appendChild(sp);
      scGrid.appendChild(row);
    });
    shortcutsEl.appendChild(scGrid);

    // Mermaid -> Editable Board Split Modal (100% Offline, Live Preview)
    mermaidModalEl = document.createElement("div");
    mermaidModalEl.className = "lh-wb-mermaid-modal";
    mermaidModalEl.hidden = true;
    mermaidModalEl.addEventListener("pointerdown", (e) => e.stopPropagation());
    mermaidModalEl.addEventListener("mousedown", (e) => e.stopPropagation());

    const mmHead = document.createElement("div");
    mmHead.className = "lh-wb-mm-head";

    const mmTabs = document.createElement("div");
    mmTabs.className = "lh-wb-mm-tabs";

    mmTabMermaidBtn = document.createElement("button");
    mmTabMermaidBtn.type = "button";
    mmTabMermaidBtn.className = "lh-wb-mm-tab active";
    mmTabMermaidBtn.textContent = "◈ Mermaid";
    mmTabMermaidBtn.addEventListener("click", () => switchMermaidModalTab("mermaid"));

    mmTabTraceBtn = document.createElement("button");
    mmTabTraceBtn.type = "button";
    mmTabTraceBtn.className = "lh-wb-mm-tab";
    mmTabTraceBtn.textContent = "▶ Code → Visual Trace";
    mmTabTraceBtn.addEventListener("click", () => switchMermaidModalTab("trace"));

    mmTabRecBtn = document.createElement("button");
    mmTabRecBtn.type = "button";
    mmTabRecBtn.className = "lh-wb-mm-tab";
    mmTabRecBtn.textContent = "⑂ Recursion Tree";
    mmTabRecBtn.addEventListener("click", () => switchMermaidModalTab("rec"));

    mmTabs.appendChild(mmTabMermaidBtn);
    mmTabs.appendChild(mmTabTraceBtn);
    mmTabs.appendChild(mmTabRecBtn);

    mermaidPresetsWrap = document.createElement("div");
    mermaidPresetsWrap.className = "lh-wb-mm-presets";
    [
      ["Flowchart", "flowchart"],
      ["DSA Logic", "dsa"],
      ["Graph", "graph"],
      ["Sequence", "sequence"],
      ["State", "state"]
    ].forEach(([lbl, key]) => {
      const pb = document.createElement("button");
      pb.type = "button";
      pb.className = "lh-wb-prop-btn";
      pb.textContent = lbl;
      pb.addEventListener("click", () => {
        mermaidCodeEl.value = MERMAID_PRESETS[key];
        renderMermaidPreview();
      });
      mermaidPresetsWrap.appendChild(pb);
    });

    const mmClose = document.createElement("button");
    mmClose.type = "button";
    mmClose.className = "lh-pop-close";
    mmClose.textContent = "✕";
    mmClose.addEventListener("click", closeMermaidModal);

    mmHead.appendChild(mmTabs);
    mmHead.appendChild(mermaidPresetsWrap);
    mmHead.appendChild(mmClose);

    const mmBody = document.createElement("div");
    mmBody.className = "lh-wb-mm-body";

    mermaidCodeEl = document.createElement("textarea");
    mermaidCodeEl.className = "lh-wb-mm-code";
    mermaidCodeEl.spellcheck = false;
    mermaidCodeEl.value = MERMAID_PRESETS.flowchart;
    mermaidCodeEl.addEventListener("input", renderMermaidPreview);
    mermaidCodeEl.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); closeMermaidModal(); }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); insertMermaidFromModal(); }
    });

    // Tab 2: Code -> Visual Trace (Flowchart + Marker + Visualization Frames + Quick Tip)
    mmTraceWrap = document.createElement("div");
    mmTraceWrap.className = "lh-wb-mm-leftcol";
    mmTraceWrap.hidden = true;

    mmUserCodeEl = document.createElement("textarea");
    mmUserCodeEl.className = "lh-wb-mm-code";
    mmUserCodeEl.spellcheck = false;
    mmUserCodeEl.placeholder = "Paste your JS / Python / C++ / Java code here...\n\nExample:\nlet l = 0, r = nums.length - 1;\nwhile (l < r) {\n  if (nums[l] + nums[r] == target) return [l, r];\n  l++;\n}";
    mmUserCodeEl.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); closeMermaidModal(); }
      else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runAiCodeTracePreview(); }
    });

    mmSampleInputEl = document.createElement("input");
    mmSampleInputEl.type = "text";
    mmSampleInputEl.className = "lh-wb-mm-input";
    mmSampleInputEl.placeholder = "Optional sample input (e.g. nums=[2,7,11,15], target=9)";
    mmSampleInputEl.addEventListener("keydown", (e) => e.stopPropagation());

    const traceBtnRow = document.createElement("div");
    traceBtnRow.className = "lh-wb-mm-trace-btns";

    mmGrabCodeBtn = document.createElement("button");
    mmGrabCodeBtn.type = "button";
    mmGrabCodeBtn.className = "lh-wb-action";
    mmGrabCodeBtn.textContent = "⬇ Grab Editor Code";
    mmGrabCodeBtn.title = "Auto-pull your live code straight from LeetCode's Monaco code editor";
    mmGrabCodeBtn.addEventListener("click", async () => {
      if (typeof globalThis.LEETHELP_GRAB_EDITOR_CODE !== "function") return;
      mmGrabCodeBtn.disabled = true;
      mmGrabCodeBtn.textContent = "Grabbing...";
      const res = await globalThis.LEETHELP_GRAB_EDITOR_CODE();
      mmGrabCodeBtn.disabled = false;
      mmGrabCodeBtn.textContent = "⬇ Grab Editor Code";
      if (res && res.ok && res.code) {
        mmUserCodeEl.value = res.code;
        runLocalCodeTracePreview();
      } else if (mmTipBox) {
        mmTipBox.hidden = false;
        mmTipBox.classList.add("is-err");
        mmTipBox.textContent = res?.message || "Could not read LeetCode editor — type code in the editor first.";
      }
    });
    traceBtnRow.appendChild(mmGrabCodeBtn);

    mmLocalFlowBtn = document.createElement("button");
    mmLocalFlowBtn.type = "button";
    mmLocalFlowBtn.className = "lh-wb-action";
    mmLocalFlowBtn.textContent = "⚡ Local Live Trace";
    mmLocalFlowBtn.title = "Zero-API offline JS step-debugger: executes code locally for live vars, pointers, array mutations & flowchart";
    mmLocalFlowBtn.addEventListener("click", runLocalCodeTracePreview);

    mmAiTraceBtn = document.createElement("button");
    mmAiTraceBtn.type = "button";
    mmAiTraceBtn.className = "lh-wb-action lh-wb-action-green";
    mmAiTraceBtn.textContent = "✦ AI Visual Trace";
    mmAiTraceBtn.title = "Generate step-by-step animated frames with flowchart, glowing active marker, array/pointers, variables & quick tip";
    mmAiTraceBtn.addEventListener("click", runAiCodeTracePreview);

    traceBtnRow.appendChild(mmLocalFlowBtn);
    traceBtnRow.appendChild(mmAiTraceBtn);

    mmTipBox = document.createElement("div");
    mmTipBox.className = "lh-wb-mm-tip";
    mmTipBox.hidden = true;

    mmTraceWrap.appendChild(mmUserCodeEl);
    mmTraceWrap.appendChild(mmSampleInputEl);
    mmTraceWrap.appendChild(traceBtnRow);
    mmTraceWrap.appendChild(mmTipBox);

    const mmPrevWrap = document.createElement("div");
    mmPrevWrap.className = "lh-wb-mm-preview-wrap";
    mermaidPreviewCanvas = document.createElement("canvas");
    mermaidPreviewCanvas.className = "lh-wb-mm-preview";
    mmPrevWrap.appendChild(mermaidPreviewCanvas);

    // Tab 3: Offline Recursion Tree Auto-Builder (Highlights Duplicate DP Subproblems in Amber)
    mmRecWrap = document.createElement("div");
    mmRecWrap.className = "lh-wb-mm-leftcol";
    mmRecWrap.hidden = true;

    mmRecExprInput = document.createElement("input");
    mmRecExprInput.type = "text";
    mmRecExprInput.className = "lh-wb-mm-input";
    mmRecExprInput.value = "fib(4)";
    mmRecExprInput.placeholder = "e.g. fib(4), climb(4), coin(5,[1,2,5]), subsets([1,2,3]), knap(4), merge(8)";
    mmRecExprInput.addEventListener("input", renderRecTreePreview);
    mmRecExprInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") { e.preventDefault(); insertMermaidFromModal(); }
      else if (e.key === "Escape") { e.preventDefault(); closeMermaidModal(); }
    });

    const recDepthRow = document.createElement("div");
    recDepthRow.className = "lh-wb-mm-trace-btns";
    const recDepthLbl = document.createElement("span");
    recDepthLbl.className = "lh-wb-prop-label";
    recDepthLbl.textContent = "Max Depth:";
    mmRecDepthSelect = document.createElement("select");
    mmRecDepthSelect.className = "lh-wb-mm-input";
    mmRecDepthSelect.style.width = "100px";
    [2, 3, 4, 5].forEach((d) => {
      const opt = document.createElement("option");
      opt.value = String(d);
      opt.textContent = `${d} levels`;
      if (d === 4) opt.selected = true;
      mmRecDepthSelect.appendChild(opt);
    });
    mmRecDepthSelect.addEventListener("change", renderRecTreePreview);
    recDepthRow.appendChild(recDepthLbl);
    recDepthRow.appendChild(mmRecDepthSelect);

    const recPresets = document.createElement("div");
    recPresets.className = "lh-wb-rec-presets";
    [
      ["fib(4)", "fib(4)"],
      ["climb(4)", "climb(4)"],
      ["coin(5,[1,2,5])", "coin(5, [1,2,5])"],
      ["subsets([1,2,3])", "subsets([1,2,3])"],
      ["dfs(0,4) Knapsack", "dfs(0, 4)"],
      ["merge(8)", "merge(8)"],
      ["tri(4)", "tri(4)"]
    ].forEach(([lbl, expr]) => {
      const pb = document.createElement("button");
      pb.type = "button";
      pb.className = "lh-wb-prop-btn";
      pb.textContent = lbl;
      pb.addEventListener("click", () => {
        mmRecExprInput.value = expr;
        renderRecTreePreview();
      });
      recPresets.appendChild(pb);
    });

    mmRecSummaryEl = document.createElement("div");
    mmRecSummaryEl.className = "lh-wb-rec-summary";
    mmRecSummaryEl.textContent = "Duplicate subproblems are highlighted in amber so DP memoization jumps out immediately.";

    mmRecWrap.appendChild(mmRecExprInput);
    mmRecWrap.appendChild(recDepthRow);
    mmRecWrap.appendChild(recPresets);
    mmRecWrap.appendChild(mmRecSummaryEl);

    mmBody.appendChild(mermaidCodeEl);
    mmBody.appendChild(mmTraceWrap);
    mmBody.appendChild(mmRecWrap);
    mmBody.appendChild(mmPrevWrap);

    const mmFoot = document.createElement("div");
    mmFoot.className = "lh-wb-mm-foot";
    mermaidMetaEl = document.createElement("span");
    mermaidMetaEl.className = "lh-wb-mm-meta";
    mermaidMetaEl.textContent = "Flowcharts, Graphs, Sequence & State diagrams convert into editable shapes & sticky arrows";

    const mmActions = document.createElement("div");
    mmActions.className = "lh-wb-mm-actions";
    const mmCancel = document.createElement("button");
    mmCancel.type = "button";
    mmCancel.className = "lh-wb-action";
    mmCancel.textContent = "Cancel";
    mmCancel.addEventListener("click", closeMermaidModal);
    mmInsertBtn = document.createElement("button");
    mmInsertBtn.type = "button";
    mmInsertBtn.className = "lh-wb-mm-insert";
    mmInsertBtn.textContent = "Insert → (Ctrl+Enter)";
    mmInsertBtn.addEventListener("click", insertMermaidFromModal);

    mmActions.appendChild(mmCancel);
    mmActions.appendChild(mmInsertBtn);
    mmFoot.appendChild(mermaidMetaEl);
    mmFoot.appendChild(mmActions);

    mermaidModalEl.appendChild(mmHead);
    mermaidModalEl.appendChild(mmBody);
    mermaidModalEl.appendChild(mmFoot);

    minimapWrap = document.createElement("div");
    minimapWrap.className = "lh-wb-minimap";
    minimapWrap.hidden = true;
    minimapWrap.addEventListener("pointerdown", (e) => e.stopPropagation());
    minimapWrap.addEventListener("mousedown", (e) => e.stopPropagation());

    const mmMapHead = document.createElement("div");
    mmMapHead.className = "lh-wb-minimap-head";
    minimapMetaEl = document.createElement("span");
    minimapMetaEl.textContent = "Board Map";
    const mmMapClose = document.createElement("button");
    mmMapClose.type = "button";
    mmMapClose.className = "lh-pop-close";
    mmMapClose.textContent = "✕";
    mmMapClose.addEventListener("click", toggleMinimap);
    mmMapHead.appendChild(minimapMetaEl);
    mmMapHead.appendChild(mmMapClose);

    minimapCanvas = document.createElement("canvas");
    minimapCanvas.className = "lh-wb-minimap-canvas";
    minimapCanvas.title = "Click or drag to pan anywhere on the board";
    const endMinimapDrag = (e, shouldSave) => {
      if (!isDraggingMinimap) return;
      isDraggingMinimap = false;
      minimapDragState = null;
      try { minimapCanvas.releasePointerCapture(e.pointerId); } catch (_) {}
      renderMinimap();
      if (shouldSave) scheduleSave();
    };
    minimapCanvas.addEventListener("pointerdown", (e) => {
      e.preventDefault(); e.stopPropagation();
      isDraggingMinimap = true;
      minimapDragState = minimapState ? { ...minimapState } : null;
      minimapCanvas.setPointerCapture(e.pointerId);
      panCanvasFromMinimapClient(e.clientX, e.clientY);
    });
    minimapCanvas.addEventListener("pointermove", (e) => {
      if (!isDraggingMinimap) return;
      e.preventDefault(); e.stopPropagation();
      panCanvasFromMinimapClient(e.clientX, e.clientY);
    });
    minimapCanvas.addEventListener("pointerup", (e) => endMinimapDrag(e, true));
    minimapCanvas.addEventListener("pointercancel", (e) => endMinimapDrag(e, false));

    minimapWrap.appendChild(mmMapHead);
    minimapWrap.appendChild(minimapCanvas);

    canvasWrap.appendChild(canvas);
    canvasWrap.appendChild(propsBar);
    canvasWrap.appendChild(minimapWrap);
    canvasWrap.appendChild(contextMenuEl);
    canvasWrap.appendChild(shortcutsEl);
    canvasWrap.appendChild(mermaidModalEl);

    // 4. Coach Sketch Feedback Drawer
    coachDrawer = document.createElement("div");
    coachDrawer.className = "lh-wb-coach-drawer";
    coachDrawer.hidden = true;

    const coachHead = document.createElement("div");
    coachHead.className = "lh-wb-coach-head";

    const coachTitle = document.createElement("span");
    coachTitle.className = "lh-wb-coach-title";
    coachTitle.textContent = "Sketch Coach (No Spoilers)";

    const coachRight = document.createElement("div");
    coachRight.className = "lh-wb-coach-right";

    coachMeta = document.createElement("span");
    coachMeta.className = "lh-wb-save";

    const coachClose = document.createElement("button");
    coachClose.type = "button";
    coachClose.className = "lh-pop-close";
    coachClose.textContent = "✕";
    coachClose.addEventListener("click", () => { coachDrawer.hidden = true; });

    coachRight.appendChild(coachMeta);
    coachRight.appendChild(coachClose);
    coachHead.appendChild(coachTitle);
    coachHead.appendChild(coachRight);

    coachBody = document.createElement("div");
    coachBody.className = "lh-wb-coach-body";

    coachDrawer.appendChild(coachHead);
    coachDrawer.appendChild(coachBody);

    // 5. Step Frames & Zoom Control Bar
    frameBar = document.createElement("div");
    frameBar.className = "lh-wb-framebar";

    const framesLeft = document.createElement("div");
    framesLeft.className = "lh-wb-frame-group";

    const fLabel = document.createElement("span");
    fLabel.className = "lh-wb-prop-label";
    fLabel.textContent = "Frames:";

    const prevFBtn = document.createElement("button");
    prevFBtn.type = "button";
    prevFBtn.className = "lh-wb-frame-btn";
    prevFBtn.textContent = "◀";
    prevFBtn.title = "Previous step frame";
    prevFBtn.addEventListener("click", () => switchToFrame(activeFrameIndex - 1));

    framePillsWrap = document.createElement("div");
    framePillsWrap.className = "lh-wb-frame-pills";

    const nextFBtn = document.createElement("button");
    nextFBtn.type = "button";
    nextFBtn.className = "lh-wb-frame-btn";
    nextFBtn.textContent = "▶";
    nextFBtn.title = "Next step frame";
    nextFBtn.addEventListener("click", () => { stopFramePlayback(); switchToFrame(activeFrameIndex + 1); });

    framePlayBtn = document.createElement("button");
    framePlayBtn.type = "button";
    framePlayBtn.className = "lh-wb-frame-btn";
    framePlayBtn.textContent = "▶ Play";
    framePlayBtn.title = "Auto-replay frames step-by-step";
    framePlayBtn.disabled = true;
    framePlayBtn.addEventListener("click", toggleFramePlayback);

    frameSpeedBtn = document.createElement("button");
    frameSpeedBtn.type = "button";
    frameSpeedBtn.className = "lh-wb-frame-btn";
    frameSpeedBtn.textContent = "1x";
    frameSpeedBtn.title = "Cycle playback speed (0.5x / 1x / 2x)";
    frameSpeedBtn.disabled = true;
    frameSpeedBtn.addEventListener("click", cyclePlaySpeed);

    const dupFBtn = document.createElement("button");
    dupFBtn.type = "button";
    dupFBtn.className = "lh-wb-frame-btn";
    dupFBtn.textContent = "+ Dup Frame";
    dupFBtn.title = "Duplicate current frame to trace the next algorithm step";
    dupFBtn.addEventListener("click", duplicateCurrentFrame);

    const newFBtn = document.createElement("button");
    newFBtn.type = "button";
    newFBtn.className = "lh-wb-frame-btn";
    newFBtn.textContent = "+ Blank";
    newFBtn.title = "Add a new blank frame";
    newFBtn.addEventListener("click", addBlankFrame);

    frameDelBtn = document.createElement("button");
    frameDelBtn.type = "button";
    frameDelBtn.className = "lh-wb-frame-btn lh-wb-danger";
    frameDelBtn.textContent = "✕";
    frameDelBtn.title = "Delete current frame";
    frameDelBtn.disabled = true;
    frameDelBtn.addEventListener("click", deleteCurrentFrame);

    framesLeft.appendChild(fLabel);
    framesLeft.appendChild(prevFBtn);
    framesLeft.appendChild(framePillsWrap);
    framesLeft.appendChild(nextFBtn);
    frameCaptionInput = document.createElement("input");
    frameCaptionInput.type = "text";
    frameCaptionInput.className = "lh-wb-caption-input";
    frameCaptionInput.placeholder = "Step caption...";
    frameCaptionInput.title = "Add an algorithm step caption for this frame (shown on canvas & Story Strip PNG)";
    frameCaptionInput.maxLength = 80;
    frameCaptionInput.addEventListener("input", () => {
      if (frames[activeFrameIndex]) {
        frames[activeFrameIndex].caption = frameCaptionInput.value.slice(0, 80);
        renderFrameBar();
        render();
        scheduleSave();
      }
    });
    frameCaptionInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter" || e.key === "Escape") frameCaptionInput.blur();
    });

    framesLeft.appendChild(framePlayBtn);
    framesLeft.appendChild(frameSpeedBtn);
    framesLeft.appendChild(dupFBtn);
    framesLeft.appendChild(newFBtn);
    framesLeft.appendChild(frameDelBtn);
    framesLeft.appendChild(frameCaptionInput);

    const zoomRight = document.createElement("div");
    zoomRight.className = "lh-wb-frame-group";

    bgStyleBtn = document.createElement("button");
    bgStyleBtn.type = "button";
    bgStyleBtn.className = "lh-wb-frame-btn";
    bgStyleBtn.textContent = "Bg: Dots";
    bgStyleBtn.title = "Cycle canvas background: Dot Grid / Square Graph Paper / Isometric Grid / Clean Blank";
    bgStyleBtn.addEventListener("click", () => {
      const order = ["dots", "grid", "iso", "blank"];
      boardBgStyle = order[(order.indexOf(boardBgStyle) + 1) % order.length];
      updateBgStyleButton();
      render();
      scheduleSave();
    });

    frameWebmBtn = document.createElement("button");
    frameWebmBtn.type = "button";
    frameWebmBtn.className = "lh-wb-frame-btn";
    frameWebmBtn.textContent = "⏺ WebM";
    frameWebmBtn.title = "Export all multi-frame trace steps as a shareable animated .webm video (100% offline)";
    frameWebmBtn.disabled = true;
    frameWebmBtn.addEventListener("click", exportFramesWebm);

    minimapBtn = document.createElement("button");
    minimapBtn.type = "button";
    minimapBtn.className = "lh-wb-frame-btn";
    minimapBtn.textContent = "🗺 Map";
    minimapBtn.title = "Toggle Excalidraw-style Board Minimap (click & drag to navigate entire board)";
    minimapBtn.addEventListener("click", toggleMinimap);

    camLockBtn = document.createElement("button");
    camLockBtn.type = "button";
    camLockBtn.className = "lh-wb-frame-btn";
    camLockBtn.textContent = "🔓 Cam";
    camLockBtn.title = "Lock Camera across ALL frames so panning/zooming mirrors across steps";
    camLockBtn.addEventListener("click", toggleCameraLock);

    zoomRight.appendChild(camLockBtn);
    zoomRight.appendChild(minimapBtn);
    zoomRight.appendChild(frameWebmBtn);
    zoomRight.appendChild(bgStyleBtn);

    const zoomOutBtn = document.createElement("button");
    zoomOutBtn.type = "button";
    zoomOutBtn.className = "lh-wb-frame-btn";
    zoomOutBtn.textContent = "−";
    zoomOutBtn.title = "Zoom out";
    zoomOutBtn.addEventListener("click", () => zoomByStep(-0.15));

    zoomPctBtn = document.createElement("button");
    zoomPctBtn.type = "button";
    zoomPctBtn.className = "lh-wb-frame-btn lh-wb-zoom-val";
    zoomPctBtn.textContent = "100%";
    zoomPctBtn.title = "Reset zoom to 100%";
    zoomPctBtn.addEventListener("click", resetZoom100);

    const zoomInBtn = document.createElement("button");
    zoomInBtn.type = "button";
    zoomInBtn.className = "lh-wb-frame-btn";
    zoomInBtn.textContent = "+";
    zoomInBtn.title = "Zoom in";
    zoomInBtn.addEventListener("click", () => zoomByStep(0.15));

    const fitBtn = document.createElement("button");
    fitBtn.type = "button";
    fitBtn.className = "lh-wb-frame-btn";
    fitBtn.textContent = "Fit";
    fitBtn.title = "Fit all items to view (Key: 0)";
    fitBtn.addEventListener("click", fitToView);

    zoomRight.appendChild(zoomOutBtn);
    zoomRight.appendChild(zoomPctBtn);
    zoomRight.appendChild(zoomInBtn);
    zoomRight.appendChild(fitBtn);

    frameBar.appendChild(framesLeft);
    frameBar.appendChild(zoomRight);

    // 6. Footer Hint Bar
    const foot = document.createElement("div");
    foot.className = "lh-wb-footer";
    const footText = document.createElement("span");
    footText.textContent = "2+2= Auto-Calc · ✦ Shape Auto-Snap · Paste/Drop Img · ◈ Mermaid · K Laser (Trail/Hold/Dot) · Right-Click Menu";
    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "lh-wb-help-btn";
    helpBtn.textContent = "? Keys";
    helpBtn.title = "Show Keyboard Shortcuts";
    helpBtn.addEventListener("click", () => {
      if (shortcutsEl) shortcutsEl.hidden = !shortcutsEl.hidden;
    });
    foot.appendChild(footText);
    foot.appendChild(helpBtn);

    quotaWarnBar = document.createElement("div");
    quotaWarnBar.className = "lh-wb-quota-bar";
    quotaWarnBar.hidden = true;

    quotaWarnMsg = document.createElement("span");
    quotaWarnMsg.className = "lh-wb-quota-msg";

    const quotaBtns = document.createElement("div");
    quotaBtns.className = "lh-wb-quota-actions";

    const qDelImgBtn = document.createElement("button");
    qDelImgBtn.type = "button";
    qDelImgBtn.className = "lh-wb-action";
    qDelImgBtn.textContent = "Delete Board Images Only";
    qDelImgBtn.title = "Remove embedded images from all boards while keeping every drawing, array & note";
    qDelImgBtn.addEventListener("click", deleteImagesFromAllBoards);

    const qManageBtn = document.createElement("button");
    qManageBtn.type = "button";
    qManageBtn.className = "lh-wb-action";
    qManageBtn.textContent = "Manage Boards";
    qManageBtn.addEventListener("click", () => chrome.runtime.sendMessage({ action: "openOptions" }));

    const qCloseBtn = document.createElement("button");
    qCloseBtn.type = "button";
    qCloseBtn.className = "lh-pop-close";
    qCloseBtn.textContent = "✕";
    qCloseBtn.title = "Dismiss warning for this session";
    qCloseBtn.addEventListener("click", () => { quotaDismissed = true; quotaWarnBar.hidden = true; });

    quotaBtns.appendChild(qDelImgBtn);
    quotaBtns.appendChild(qManageBtn);
    quotaBtns.appendChild(qCloseBtn);
    quotaWarnBar.appendChild(quotaWarnMsg);
    quotaWarnBar.appendChild(quotaBtns);

    rootEl.appendChild(header);
    rootEl.appendChild(toolbar);
    rootEl.appendChild(quotaWarnBar);
    rootEl.appendChild(canvasWrap);
    rootEl.appendChild(coachDrawer);
    rootEl.appendChild(frameBar);
    rootEl.appendChild(foot);

    document.body.appendChild(rootEl);

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => resizeCanvas());
      resizeObserver.observe(canvasWrap);
    }

    renderFrameBar();
    updateZoomReadout();
  }

  // =========================================================================
  // Global Window, Storage, Paste & Keyboard Listeners
  // =========================================================================
  window.addEventListener("mousemove", (e) => {
    if (isDraggingWin && rootEl && winDragOffset) {
      const r = rootEl.getBoundingClientRect();
      const maxL = Math.max(8, window.innerWidth - r.width - 8);
      const maxT = Math.max(8, window.innerHeight - r.height - 8);
      const left = Math.max(8, Math.min(e.clientX - winDragOffset.dx, maxL));
      const top = Math.max(8, Math.min(e.clientY - winDragOffset.dy, maxT));
      rootEl.style.left = `${left}px`; rootEl.style.top = `${top}px`;
      savedFloatRect = { left, top, width: r.width, height: r.height };
    } else if (isResizingWin && rootEl && resizeStart && resizeDir) {
      const dx = e.clientX - resizeStart.x, dy = e.clientY - resizeStart.y;
      let left = resizeStart.left, top = resizeStart.top, w = resizeStart.w, h = resizeStart.h;
      if (resizeDir.includes("e")) w = Math.max(MIN_WIN_W, Math.min(window.innerWidth - left - 8, resizeStart.w + dx));
      if (resizeDir.includes("s")) h = Math.max(MIN_WIN_H, Math.min(window.innerHeight - top - 8, resizeStart.h + dy));
      if (resizeDir.includes("w")) {
        const right = resizeStart.left + resizeStart.w;
        left = Math.max(8, Math.min(right - MIN_WIN_W, resizeStart.left + dx));
        w = right - left;
      }
      if (resizeDir.includes("n")) {
        const bottom = resizeStart.top + resizeStart.h;
        top = Math.max(8, Math.min(bottom - MIN_WIN_H, resizeStart.top + dy));
        h = bottom - top;
      }
      rootEl.style.left = `${left}px`; rootEl.style.top = `${top}px`;
      rootEl.style.width = `${w}px`; rootEl.style.height = `${h}px`;
      savedFloatRect = { left, top, width: w, height: h };
      resizeCanvas();
    }
  });

  window.addEventListener("mouseup", () => {
    isDraggingWin = false; winDragOffset = null;
    isResizingWin = false; resizeDir = null; resizeStart = null;
  });

  document.addEventListener("mousedown", (e) => {
    if (templateMenu && !templateMenu.hidden && !e.target.closest(".lh-wb-stamp-wrap")) {
      templateMenu.hidden = true;
    }
    if (contextMenuEl && !contextMenuEl.hidden && !e.target.closest(".lh-wb-ctxmenu")) {
      closeContextMenu();
    }
  });

  function clampWindowToViewport() {
    if (!rootEl || rootEl.hidden || isMaximized || isMinimized) return;
    if (!rootEl.style.left && !rootEl.style.top) return;
    const r = rootEl.getBoundingClientRect();
    const w = Math.max(MIN_WIN_W, Math.min(r.width, window.innerWidth - 16));
    const h = Math.max(MIN_WIN_H, Math.min(r.height, window.innerHeight - 16));
    const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
    const top = Math.max(8, Math.min(r.top, window.innerHeight - h - 8));
    rootEl.style.width = `${w}px`; rootEl.style.height = `${h}px`;
    rootEl.style.left = `${left}px`; rootEl.style.top = `${top}px`;
    savedFloatRect = { left, top, width: w, height: h };
    resizeCanvas();
  }

  window.addEventListener("resize", clampWindowToViewport);

  window.addEventListener("blur", () => {
    if (spaceHeld || isPanning) {
      spaceHeld = false; isPanning = false;
      panStartScreen = null; panStartOffset = null;
      updateCanvasCursor();
    }
    if (laserDotWorld || isLasering) {
      clearLaser();
      if (isOpenState && !isMinimized) render();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (laserDotWorld || isLasering || laserRafId)) {
      clearLaser();
    }
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes[S.BOARDS_STORAGE_KEY] || isWritingSelf) return;
    const nextBoards = changes[S.BOARDS_STORAGE_KEY].newValue;
    if (!currentSlug) return;
    const updated = nextBoards && nextBoards[currentSlug];
    const nextUpdatedAt = Number(updated?.updatedAt) || 0;
    // Ignore storage updates caused by editing a DIFFERENT problem in another tab!
    if (nextUpdatedAt === lastKnownBoardUpdatedAt) return;
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    lastKnownBoardUpdatedAt = nextUpdatedAt;
    if (!updated) {
      cameraLocked = false;
      updateCamLockButton();
      frames = [{ id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1 }];
      loadFrameAt(0, true);
      setSaveStatus("Cleared");
      return;
    }
    cameraLocked = Boolean(updated.cameraLocked);
    updateCamLockButton();
    if (updated.title) {
      currentTitle = updated.title;
      if (titleEl) titleEl.textContent = currentTitle;
      if (minTitleEl) minTitleEl.textContent = currentTitle;
    }
    if (updated.bgStyle && ["dots", "grid", "iso", "blank"].includes(updated.bgStyle)) {
      boardBgStyle = updated.bgStyle;
      updateBgStyleButton();
    }
    if (Array.isArray(updated.frames) && updated.frames.length > 0) {
      frames = cloneData(updated.frames).slice(0, MAX_FRAMES).map((f) => ({
        id: f.id || genId("f"),
        items: ensureItemIds(f.items || []),
        panX: Number(f.panX) || 0,
        panY: Number(f.panY) || 0,
        zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number(f.zoom) || 1)),
        caption: String(f.caption || "").slice(0, 80)
      }));
      loadFrameAt(Math.min(activeFrameIndex, frames.length - 1));
      setSaveStatus("Synced");
    }
  });

  document.addEventListener("paste", (e) => {
    if (!isOpenState || isMinimized) return;
    if (mermaidModalEl && !mermaidModalEl.hidden) return;
    if (inlineEditor && document.activeElement === inlineEditor.el) return;
    const target = e.target;
    if (target && target.closest && target.closest(".monaco-editor, input, textarea, select, [contenteditable='true']")) return;

    // Support pasting screenshots / images directly from clipboard (Ctrl+V)!
    const clipItems = e.clipboardData && e.clipboardData.items ? Array.from(e.clipboardData.items) : [];
    const imgClip = clipItems.find((ci) => ci.type && ci.type.startsWith("image/"));
    if (imgClip) {
      const blob = imgClip.getAsFile();
      if (blob) {
        e.preventDefault();
        insertImageFromBlob(blob, null);
        return;
      }
    }

    const clipText = e.clipboardData ? e.clipboardData.getData("text/plain") : "";
    const clipMatchesBoard = clipboardItems && clipboardItems.length > 0 &&
      (!clipText || clipText === clipboardItems.map(itemToCopyableText).filter(Boolean).join("\n"));

    if (clipMatchesBoard) {
      e.preventDefault();
      const clones = cloneGroupWithRemappedBindings(clipboardItems, 24, 24);
      pushUndoSnapshot();
      items.push(...clones);
      syncBoundConnectors();
      selectedIds = new Set(clones.map((c) => c.id));
      clipboardItems = cloneData(clones);
      setActiveTool("select", true);
      renderPropsBar(); renderFrameBar(); render(); scheduleSave();
      return;
    }

    if (clipText && clipText.trim()) {
      e.preventDefault();
      const c = worldCenter();
      insertTextOrArrayAt(clipText, c.x, c.y);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!isOpenState || isMinimized) return;
    if (inlineEditor && document.activeElement === inlineEditor.el) return;
    const target = e.target;
    if (target && target.closest && target.closest(".monaco-editor, input, textarea, select, [contenteditable='true']")) return;

    if (e.key === "Escape") {
      if (
        document.getElementById("leethelp-complexity-popover") ||
        document.getElementById("leethelp-overflow-popover") ||
        document.getElementById("leethelp-sel-popover")
      ) return;
      if (mermaidModalEl && !mermaidModalEl.hidden) { closeMermaidModal(); return; }
      if (shortcutsEl && !shortcutsEl.hidden) { shortcutsEl.hidden = true; return; }
      if (contextMenuEl && !contextMenuEl.hidden) { closeContextMenu(); return; }
      if (templateMenu && !templateMenu.hidden) { templateMenu.hidden = true; return; }
      if (selectedIds.size > 0) { selectedIds.clear(); renderPropsBar(); render(); return; }
      e.preventDefault();
      close();
      return;
    }

    // Never fire canvas hotkeys while the Mermaid / Visual Trace / Recursion modal is open!
    if (mermaidModalEl && !mermaidModalEl.hidden) return;

    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      spaceHeld = true;
      updateCanvasCursor();
      return;
    }

    if (selectedIds.size > 0) {
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteSelectedItems();
        return;
      }
      if (e.key === "]") { e.preventDefault(); reorderSelection(true); return; }
      if (e.key === "[") { e.preventDefault(); reorderSelection(false); return; }
      const step = snapToGrid ? GRID_STEP : (e.shiftKey ? 12 : 2);
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        pushUndoSnapshot();
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        for (const it of items) { if (selectedIds.has(it.id)) translateItem(it, dx, dy); }
        syncBoundConnectors(); render(); scheduleSave();
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) { e.preventDefault(); performUndo(); return; }
      if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); performRedo(); return; }
      if (k === "a") {
        e.preventDefault();
        selectedIds = new Set(items.filter((it) => !it.locked).map((it) => it.id));
        setActiveTool("select", true);
        renderPropsBar(); render();
        return;
      }
      if (k === "c" && selectedIds.size > 0) { e.preventDefault(); copySelectedItems(); return; }
      if (k === "d" && selectedIds.size > 0) { e.preventDefault(); duplicateSelectedItems(); return; }
    }

    if (selectedIds.size === 0 && !e.ctrlKey && !e.metaKey && frames.length > 1) {
      if (e.key === "ArrowLeft") { e.preventDefault(); switchToFrame(activeFrameIndex - 1); return; }
      if (e.key === "ArrowRight") { e.preventDefault(); switchToFrame(activeFrameIndex + 1); return; }
    }

    if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const k = e.key.toLowerCase();
      if (k === "0") { e.preventDefault(); fitToView(); return; }
      if (k === "=" || k === "+") { e.preventDefault(); zoomByStep(0.15); return; }
      if (k === "-") { e.preventDefault(); zoomByStep(-0.15); return; }
      if (e.shiftKey && k === "e") {
        e.preventDefault();
        eraserMode = eraserMode === "object" ? "spot" : "object";
        setActiveTool("eraser");
        return;
      }
      if (e.shiftKey && k === "s") {
        e.preventDefault();
        autoShapeMode = !autoShapeMode;
        if (autoShapeBtn) autoShapeBtn.classList.toggle("active", autoShapeMode);
        if (autoShapeMode && activeTool !== "pen") setActiveTool("pen");
        return;
      }
      if (k === "?") {
        e.preventDefault();
        if (shortcutsEl) shortcutsEl.hidden = !shortcutsEl.hidden;
        return;
      }
      const map = { v: "select", p: "pen", m: "highlighter", a: "arrow", l: "line", r: "rect", o: "circle", t: "text", n: "node", e: "eraser", k: "laser", h: "pan" };
      if (map[k]) { e.preventDefault(); setActiveTool(map[k]); }
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.code === "Space" && spaceHeld) {
      spaceHeld = false;
      updateCanvasCursor();
    }
  });

  // =========================================================================
  // Public API
  // =========================================================================
  function open(opts = {}) {
    mountDom();
    if (opts.theme) currentTheme = opts.theme;
    if (opts.onStateChange) onStateChangeCb = opts.onStateChange;

    const slugChanged = opts.slug && opts.slug !== currentSlug;
    if (opts.slug) currentSlug = opts.slug;
    if (opts.title !== undefined) currentTitle = opts.title;
    if (opts.plainText !== undefined) currentPlainText = opts.plainText;

    rootEl.setAttribute("data-lh-theme", currentTheme);
    if (minBarEl) minBarEl.setAttribute("data-lh-theme", currentTheme);
    if (titleEl) titleEl.textContent = currentTitle || currentSlug || "Scratchpad";
    if (minTitleEl) minTitleEl.textContent = currentTitle || currentSlug || "Scratchpad";
    updateSmartExampleButtons();

    isOpenState = true;
    isMinimized = false;
    applyWindowState();

    if (opts.pendingDivergence) {
      pendingDivergenceDiff = { slug: currentSlug, diff: opts.pendingDivergence };
    }
    if (slugChanged || loadedSlug !== currentSlug) {
      loadBoardForSlug(currentSlug);
    } else {
      render();
      if (pendingDivergenceDiff && pendingDivergenceDiff.slug === currentSlug) {
        const diffToApply = pendingDivergenceDiff.diff;
        pendingDivergenceDiff = null;
        insertDivergenceFrame(diffToApply);
      }
    }

    checkBoardStorageQuota();
    if (onStateChangeCb) onStateChangeCb();
  }

  function close() {
    stopFramePlayback();
    clearLaser();
    eraserCursorWorld = null; lastEraserWorld = null;
    closeInlineEditor(true);
    closeTemplateMenu();
    closeContextMenu();
    if (shortcutsEl) shortcutsEl.hidden = true;
    closeMermaidModal();
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; persistBoardNow(); }
    isOpenState = false;
    isMinimized = false;
    spaceHeld = false;
    selectedIds.clear();
    snapPreview = null;
    sketchCoachReqSeq++;
    aiTraceReqSeq++;
    if (coachBtn) { coachBtn.disabled = false; coachBtn.textContent = "Coach Sketch"; }
    if (mmAiTraceBtn) { mmAiTraceBtn.disabled = false; mmAiTraceBtn.textContent = "✦ AI Visual Trace"; }
    abortBoardAiAction("coachSketch");
    abortBoardAiAction("visualizeCode");
    if (coachDrawer) coachDrawer.hidden = true;
    applyWindowState();
    if (onStateChangeCb) onStateChangeCb();
  }

  function toggle(opts) {
    if (isOpenState && !isMinimized) close();
    else open(opts);
  }

  function setTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    if (rootEl) rootEl.setAttribute("data-lh-theme", currentTheme);
    if (minBarEl) minBarEl.setAttribute("data-lh-theme", currentTheme);
    if (isOpenState && !isMinimized) render();
  }

  function switchProblem(opts = {}) {
    closeInlineEditor(true);
    if (saveTimer) {
      clearTimeout(saveTimer); saveTimer = null;
      persistBoardNow(buildBoardSnapshot());
    }
    stopFramePlayback();
    clearLaser();
    eraserCursorWorld = null; lastEraserWorld = null;
    closeTemplateMenu();
    closeContextMenu();
    if (shortcutsEl) shortcutsEl.hidden = true;
    closeMermaidModal();
    pendingVisualTrace = null;
    pendingDivergenceDiff = null;
    cameraLocked = false;
    lastKnownBoardUpdatedAt = 0;
    updateCamLockButton();
    if (mmUserCodeEl) mmUserCodeEl.value = "";
    if (mmSampleInputEl) mmSampleInputEl.value = "";
    sketchCoachReqSeq++;
    aiTraceReqSeq++;
    if (coachBtn) { coachBtn.disabled = false; coachBtn.textContent = "Coach Sketch"; }
    if (mmAiTraceBtn) { mmAiTraceBtn.disabled = false; mmAiTraceBtn.textContent = "✦ AI Visual Trace"; }
    abortBoardAiAction("coachSketch");
    abortBoardAiAction("visualizeCode");
    if (mmTipBox) { mmTipBox.hidden = true; mmTipBox.textContent = ""; }
    if (coachDrawer) coachDrawer.hidden = true;
    selectedIds.clear();
    snapPreview = null;

    currentSlug = opts.slug || null;
    loadedSlug = null;
    currentTitle = opts.title || "";
    currentPlainText = opts.plainText || "";

    if (!currentSlug) {
      close();
      frames = [{ id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1 }];
      items = [];
      return;
    }

    if (titleEl) titleEl.textContent = currentTitle || currentSlug;
    if (minTitleEl) minTitleEl.textContent = currentTitle || currentSlug;
    updateSmartExampleButtons();
    renderPropsBar();

    if (isOpenState) loadBoardForSlug(currentSlug);
    else {
      frames = [{ id: genId("f"), items: [], panX: 0, panY: 0, zoom: 1 }];
      items = [];
    }
  }

  function updateProblemContext(opts = {}) {
    if (!opts.slug || opts.slug !== currentSlug) return;
    if (opts.title) {
      currentTitle = opts.title;
      if (titleEl) titleEl.textContent = currentTitle;
      if (minTitleEl) minTitleEl.textContent = currentTitle;
    }
    if (opts.plainText) {
      currentPlainText = opts.plainText;
      updateSmartExampleButtons();
    }
  }

  function isOpen() {
    return isOpenState && !isMinimized;
  }

  function applyDefaultBoardPrefs(data, isInitial = false) {
    if (!data) return;
    if (data.boardSmartGuides !== undefined) smartGuidesEnabled = Boolean(data.boardSmartGuides);
    if (data.boardDefaultBg && ["dots", "grid", "iso", "blank"].includes(data.boardDefaultBg)) {
      defaultBoardBg = data.boardDefaultBg;
      if (isInitial && !hasAnyBoardContent()) {
        boardBgStyle = defaultBoardBg;
        updateBgStyleButton();
      }
    }
    if (isInitial) {
      if (data.boardDefaultTool === "select" || data.boardDefaultTool === "pen") activeTool = data.boardDefaultTool;
      if (data.boardDefaultFont && ["mono", "sans", "hand"].includes(data.boardDefaultFont)) activeTextFont = data.boardDefaultFont;
      if (data.boardDefaultLaser && ["trail", "hold", "dot"].includes(data.boardDefaultLaser)) laserMode = data.boardDefaultLaser;
      if (data.boardDefaultAutoShape !== undefined) autoShapeMode = Boolean(data.boardDefaultAutoShape);
    }
  }

  chrome.storage.local.get(
    ["boardDefaultTool", "boardDefaultFont", "boardDefaultLaser", "boardDefaultBg", "boardDefaultAutoShape", "boardSmartGuides"],
    (data) => applyDefaultBoardPrefs(data, true)
  );

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.boardSmartGuides) smartGuidesEnabled = Boolean(changes.boardSmartGuides.newValue);
    if (changes.boardDefaultBg && changes.boardDefaultBg.newValue) defaultBoardBg = changes.boardDefaultBg.newValue;
    if (changes.boardDefaultFont && changes.boardDefaultFont.newValue) activeTextFont = changes.boardDefaultFont.newValue;
    if (changes.boardDefaultLaser && changes.boardDefaultLaser.newValue) laserMode = changes.boardDefaultLaser.newValue;
    if (changes.boardDefaultAutoShape !== undefined) {
      autoShapeMode = Boolean(changes.boardDefaultAutoShape.newValue);
      if (autoShapeBtn) autoShapeBtn.classList.toggle("active", autoShapeMode);
    }
  });

  root.LEETHELP_WHITEBOARD = {
    open,
    close,
    toggle,
    setTheme,
    switchProblem,
    updateProblemContext,
    insertDivergenceFrame,
    getBoardSummary: buildBoardSummaryText,
    summarizeFrames: summarizeFramesList,
    isOpen
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
