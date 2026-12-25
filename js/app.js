/* ============================================================
   Telugu Vaibhavam — Interactive Portal Application
   ============================================================ */

(function () {
  "use strict";

  // State
  let selectedState = "All";
  let selectedCategory = "All";
  let palaceSearchQuery = "";
  let selectedVocabCat = "all";
  let vocabSearchQuery = "";
  let currentMugguPattern = MUGGU_STUDIO_PATTERNS[0];
  let currentDrawColor = "#fbf7ee";
  let showDots = true;
  let flashcardIdx = 0;
  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = 0;
  let quizLocked = false;
  let currentTraceIdx = 0;
  // Safe localStorage helpers (prevents crashes in private/in-app mobile browsers)
  function safeLoadArray(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }
  function safeSaveArray(key, arr) {
    try {
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (_) {}
  }

  let savedWords = new Set(safeLoadArray("telugu_saved_words"));

  // Helper: Toast Notification
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // Helper: Native Telugu Audio Playback (Bundled MP3s first, Web Speech API fallback)
  let currentAudio = null;
  let activeSpeakBtn = null;

  function clearSpeakingState() {
    if (activeSpeakBtn) {
      activeSpeakBtn.classList.remove("speaking");
      activeSpeakBtn = null;
    }
  }

  function speakTelugu(text, triggerBtn) {
    const cleanText = (text || "").trim();
    if (!cleanText) return;

    // Delegate to the Edge-TTS Friendly Audio Engine when available
    // (Supports bundled MP3s -> live /api/tts Shruti/Mohan + rate/pitch -> Edge Web Speech API)
    if (window.EdgeTTSPlayer && typeof window.EdgeTTSPlayer.speak === "function") {
      clearSpeakingState();
      if (triggerBtn) {
        activeSpeakBtn = triggerBtn;
        triggerBtn.classList.add("speaking");
      }
      const p = window.EdgeTTSPlayer.getPrefs();
      const shortLabel = p.voice && p.voice.includes("Mohan") ? "Mohan" : "Shruti";
      showToast(`Edge-TTS (${shortLabel}): ` + cleanText.slice(0, 30) + (cleanText.length > 30 ? "…" : ""));
      window.EdgeTTSPlayer.speak(cleanText, { triggerBtn }).then((res) => {
        if (activeSpeakBtn === triggerBtn) clearSpeakingState();
        if (res && !res.ok && res.reason === "no-voice") {
          showToast("Start server.py for live Edge-TTS or install Telugu voice pack.");
        }
      });
      return;
    }

    // Stop any currently playing audio or speech
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    clearSpeakingState();

    if (triggerBtn) {
      activeSpeakBtn = triggerBtn;
      triggerBtn.classList.add("speaking");
    }

    // 1. Play real pre-generated native Telugu MP3 if available (works on all browsers/OS)
    const audioPath = typeof AUDIO_MAP !== "undefined" ? AUDIO_MAP[cleanText] : null;
    if (audioPath) {
      const audio = new Audio(audioPath);
      currentAudio = audio;
      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        clearSpeakingState();
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        fallbackSpeech(cleanText);
      };
      audio.play().catch((err) => {
        console.warn("Audio playback failed, falling back:", err);
        fallbackSpeech(cleanText);
      });
      showToast("Playing: " + cleanText.slice(0, 34) + (cleanText.length > 34 ? "…" : ""));
      return;
    }

    // 2. Fallback to browser Web Speech API
    fallbackSpeech(cleanText);
  }

  function fallbackSpeech(text) {
    if (!("speechSynthesis" in window)) {
      clearSpeakingState();
      showToast("Audio not available on this device.");
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const teVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("te"));
    if (!teVoice) {
      clearSpeakingState();
      showToast("Telugu voice pack not installed on this device.");
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "te-IN";
    utter.voice = teVoice;
    utter.rate = 0.88;
    utter.onend = clearSpeakingState;
    utter.onerror = clearSpeakingState;
    window.speechSynthesis.speak(utter);
    showToast("Speaking: " + text.slice(0, 34) + (text.length > 34 ? "…" : ""));
  }

  // Safe global click delegation for data-speak & data-copy-url buttons
  document.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-speak]");
    if (speakBtn) {
      e.stopPropagation();
      speakTelugu(speakBtn.getAttribute("data-speak"), speakBtn);
      return;
    }
    const copyBtn = e.target.closest("[data-copy-url]");
    if (copyBtn) {
      e.stopPropagation();
      const url = copyBtn.getAttribute("data-copy-url");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
          showToast("Link copied to clipboard!");
        }).catch(() => {
          showToast("Copy failed — please copy manually: " + url);
        });
      } else {
        showToast("Link: " + url);
      }
    }
  });

  // Navbar mobile menu & sticky shadow
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 20);
  });
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  // ==================== 1. Palaces & Heritage Places ====================
  const palacesGrid = document.getElementById("palaces-grid");
  const palaceSearchInput = document.getElementById("palace-search");

  function renderPalaces() {
    const q = palaceSearchQuery.trim().toLowerCase();
    const filtered = PALACES_DATA.filter((p) => {
      const matchState = selectedState === "All" || p.state === selectedState;
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.teluguName.includes(q);
      return matchState && matchCat && matchSearch;
    });

    document.getElementById("stat-palaces").textContent = PALACES_DATA.length;

    if (!filtered.length) {
      palacesGrid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:3rem; color:var(--muted);">No places matched your search. Try resetting filters!</div>`;
      return;
    }

    palacesGrid.innerHTML = filtered
      .map(
        (p) => `
      <article class="palace-card ${p.image ? "" : "palace-card--text-only"}" data-palace-id="${p.id}">
        ${
          p.image
            ? `<div class="palace-media" style="cursor:pointer;" data-open-palace="${p.id}">
          <img src="${p.image}" alt="${p.name} in ${p.city}, ${p.state}" loading="lazy" />
          <div class="palace-badges">
            <span class="badge ${p.state === "Telangana" ? "badge-state-ts" : "badge-state-ap"}">${p.state}</span>
            <span class="badge badge-cat">${p.category}</span>
          </div>
        </div>`
            : `<div class="palace-text-header">
          <span class="badge ${p.state === "Telangana" ? "badge-state-ts" : "badge-state-ap"}">${p.state}</span>
          <span class="badge badge-cat">${p.category}</span>
        </div>`
        }
        <div class="palace-body">
          <div class="palace-telugu-row">
            <span class="palace-telugu">${p.teluguName}</span>
            <button class="speak-icon-btn" data-speak="${p.teluguName}" title="Hear Telugu name" aria-label="Pronounce ${p.name} in Telugu"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
          </div>
          <h3>${p.name}</h3>
          <div class="palace-meta">${p.city} &bull; ${p.roman}</div>
          <p class="palace-summary">${p.summary}</p>
          <div class="palace-footer">
            <span class="palace-era">${p.era}</span>
            <button class="btn btn-subtle" style="padding:0.4rem 0.9rem; font-size:0.8rem;" data-open-palace="${p.id}">Explore →</button>
          </div>
        </div>
      </article>`
      )
      .join("");
  }

  document.querySelectorAll("[data-state]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-state]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedState = btn.getAttribute("data-state");
      renderPalaces();
    });
  });

  document.querySelectorAll("[data-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-cat]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedCategory = btn.getAttribute("data-cat");
      renderPalaces();
    });
  });

  palaceSearchInput.addEventListener("input", (e) => {
    palaceSearchQuery = e.target.value;
    renderPalaces();
  });

  // Modal Lightbox for Palaces & Muggus
  const modal = document.getElementById("detail-modal");
  const modalImg = document.getElementById("modal-img");
  const modalBody = document.getElementById("modal-body");
  const modalClose = document.getElementById("modal-close");

  function openPalaceModal(id) {
    const p = PALACES_DATA.find((item) => item.id === id);
    if (!p) return;
    if (p.image) {
      modalImg.src = p.image;
      modalImg.alt = p.name;
      modalImg.style.display = "block";
    } else {
      modalImg.removeAttribute("src");
      modalImg.style.display = "none";
    }
    modalBody.innerHTML = `
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.4rem;">
        <span class="badge ${p.state === "Telangana" ? "badge-state-ts" : "badge-state-ap"}">${p.state}</span>
        <span class="badge badge-cat">${p.category}</span>
        <span class="tag-chip">Best time: ${p.bestTime}</span>
      </div>
      <div class="palace-telugu" style="font-size:1.22rem;">${p.teluguName}</div>
      <h2 id="modal-title">${p.name}</h2>
      <div class="palace-meta">${p.city} &bull; ${p.era}</div>
      <p style="font-size:0.96rem; color:#3d2f28;">${p.summary}</p>
      <h4 style="font-family:var(--font-display); color:var(--maroon-dark); margin:1rem 0 0.4rem;">Key Highlights</h4>
      <div class="highlights-grid">
        ${p.highlights.map((h) => `<div class="highlight-item">${h}</div>`).join("")}
      </div>
      <div class="phrase-callout">
        <div>
          <div style="font-size:0.75rem; font-weight:700; text-transform:uppercase; color:var(--terracotta);">Practice Telugu Phrase</div>
          <div class="telugu" style="font-size:1.15rem; font-weight:700; color:var(--maroon-dark);">${p.teluguPhrase}</div>
          <div style="font-size:0.86rem; color:var(--muted);">${p.teluguPhraseEn}</div>
        </div>
        <button class="audio-pill" data-speak="${p.teluguPhrase}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg> Listen Phrase</button>
      </div>
    `;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function openMugguModal(id) {
    const m = MUGGUS_DATA.find((item) => item.id === id);
    if (!m) return;
    modalImg.src = m.image;
    modalImg.alt = m.name;
    modalImg.style.display = "block";
    modalBody.innerHTML = `
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.4rem;">
        <span class="badge badge-state-ts">${m.difficulty}</span>
        <span class="badge badge-cat">${m.dots}</span>
      </div>
      <div class="palace-telugu" style="font-size:1.22rem;">${m.teluguName}</div>
      <h2 id="modal-title">${m.name}</h2>
      <div class="palace-meta">Occasion: ${m.occasion} &bull; ${m.roman}</div>
      <p style="font-size:0.96rem; color:#3d2f28;">${m.description}</p>
      <h4 style="font-family:var(--font-display); color:var(--maroon-dark); margin:1rem 0 0.4rem;">Traditional Materials</h4>
      <div class="highlights-grid">
        ${m.materials.map((mat) => `<div class="highlight-item">${mat}</div>`).join("")}
      </div>
      <div style="display:flex; gap:0.65rem; flex-wrap:wrap; margin-top:0.8rem;">
        <button class="audio-pill" data-speak="${m.teluguName}"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg> Pronounce Muggu Name</button>
        <a href="#muggu-studio" class="btn btn-teal" id="jump-to-studio" style="padding:0.5rem 1rem; font-size:0.84rem;">Open Muggu Studio →</a>
      </div>
    `;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const jump = document.getElementById("jump-to-studio");
    if (jump) jump.addEventListener("click", closeModal);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  document.addEventListener("click", (e) => {
    const openPal = e.target.closest("[data-open-palace]");
    if (openPal) openPalaceModal(openPal.getAttribute("data-open-palace"));
    const openMug = e.target.closest("[data-open-muggu]");
    if (openMug) openMugguModal(openMug.getAttribute("data-open-muggu"));
  });

  // ==================== 2. All Muggus Gallery & Studio ====================
  const mugguGalleryGrid = document.getElementById("muggu-gallery-grid");
  mugguGalleryGrid.innerHTML = MUGGUS_DATA.map(
    (m) => `
    <article class="muggu-card">
      <div class="muggu-media" style="cursor:pointer;" data-open-muggu="${m.id}">
        <img src="${m.image}" alt="${m.name} (${m.teluguName})" loading="lazy" />
      </div>
      <div class="muggu-body">
        <div class="palace-telugu-row">
          <span class="muggu-telugu">${m.teluguName}</span>
          <button class="speak-icon-btn" data-speak="${m.teluguName}" title="Pronounce muggu name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
        </div>
        <h3>${m.name}</h3>
        <div class="muggu-chips">
          <span class="muggu-chip">${m.occasion}</span>
          <span class="muggu-chip">${m.dots}</span>
        </div>
        <p class="muggu-desc">${m.description}</p>
        <button class="btn btn-gold" style="padding:0.46rem 0.95rem; font-size:0.82rem; align-self:flex-start;" data-open-muggu="${m.id}">View Details →</button>
      </div>
    </article>`
  ).join("");

  // Interactive Muggu Studio
  const svgPreview = document.getElementById("muggu-svg-preview");
  const drawCanvas = document.getElementById("muggu-draw-canvas");
  const drawCtx = drawCanvas.getContext("2d");
  const studioBtns = document.getElementById("studio-pattern-btns");
  const guideBox = document.getElementById("muggu-guide-box");

  studioBtns.innerHTML = MUGGU_STUDIO_PATTERNS.map(
    (pt, idx) => `
    <button class="filter-pill ${idx === 0 ? "active" : ""}" data-muggu-pat="${pt.id}">
      ${pt.name} <span class="telugu" style="opacity:0.85;">(${pt.telugu})</span>
    </button>`
  ).join("");

  function renderMugguSVG(animate = false) {
    const pt = currentMugguPattern;
    guideBox.innerHTML = `<strong>${pt.name} (${pt.telugu}):</strong> ${pt.guide}`;
    const n = pt.gridSize;
    const margin = 58;
    const step = (400 - margin * 2) / (n - 1);
    let dotsSvg = "";
    if (showDots) {
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const cx = margin + c * step;
          const cy = margin + r * step;
          dotsSvg += `<circle cx="${cx}" cy="${cy}" r="3.4" fill="#fbf7ee" opacity="0.65"/>`;
        }
      }
    }
    const pathsSvg = pt.svgPaths
      .map(
        (d, idx) =>
          `<path class="muggu-stroke" d="${d}" fill="none" stroke="${idx % 2 === 0 ? currentDrawColor : "#f2c12e"}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" style="opacity:${animate ? 0.12 : 0.92}; transition: stroke-dashoffset 0.9s ease, opacity 0.4s ease;"/>`
      )
      .join("");

    svgPreview.innerHTML = `
      <rect width="400" height="400" fill="#5b221a"/>
      <rect x="14" y="14" width="372" height="372" rx="14" fill="none" stroke="#eab83d" stroke-width="2" stroke-dasharray="8 6" opacity="0.48"/>
      ${dotsSvg}
      ${pathsSvg}
    `;

    if (animate) {
      const paths = svgPreview.querySelectorAll(".muggu-stroke");
      paths.forEach((p, idx) => {
        const len = p.getTotalLength ? p.getTotalLength() : 400;
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        setTimeout(() => {
          p.style.opacity = "0.95";
          p.style.strokeDashoffset = "0";
        }, idx * 280);
      });
    }
  }

  studioBtns.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-muggu-pat]");
    if (!btn) return;
    studioBtns.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentMugguPattern = MUGGU_STUDIO_PATTERNS.find((p) => p.id === btn.getAttribute("data-muggu-pat"));
    renderMugguSVG(true);
  });

  document.getElementById("swatch-row").addEventListener("click", (e) => {
    const sw = e.target.closest(".swatch-btn");
    if (!sw) return;
    document.querySelectorAll(".swatch-btn").forEach((s) => s.classList.remove("active"));
    sw.classList.add("active");
    currentDrawColor = sw.getAttribute("data-color");
    renderMugguSVG(false);
  });

  document.getElementById("btn-animate-muggu").addEventListener("click", () => renderMugguSVG(true));
  document.getElementById("btn-toggle-dots").addEventListener("click", () => {
    showDots = !showDots;
    renderMugguSVG(false);
  });
  document.getElementById("btn-clear-muggu").addEventListener("click", () => {
    drawCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    showToast("Canvas cleared — ready for your new muggu!");
  });

  // Freehand rice-flour drawing on Muggu canvas
  let isDrawingMuggu = false;
  function getCanvasPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  function startMugguDraw(e) {
    isDrawingMuggu = true;
    const pos = getCanvasPos(drawCanvas, e);
    drawCtx.beginPath();
    drawCtx.moveTo(pos.x, pos.y);
    drawCtx.strokeStyle = currentDrawColor;
    drawCtx.lineWidth = 4.5;
    drawCtx.lineCap = "round";
    drawCtx.lineJoin = "round";
  }
  function moveMugguDraw(e) {
    if (!isDrawingMuggu) return;
    e.preventDefault();
    const pos = getCanvasPos(drawCanvas, e);
    drawCtx.lineTo(pos.x, pos.y);
    drawCtx.stroke();
  }
  function stopMugguDraw() {
    isDrawingMuggu = false;
  }
  drawCanvas.addEventListener("mousedown", startMugguDraw);
  drawCanvas.addEventListener("mousemove", moveMugguDraw);
  window.addEventListener("mouseup", stopMugguDraw);
  drawCanvas.addEventListener("touchstart", startMugguDraw, { passive: true });
  drawCanvas.addEventListener("touchmove", moveMugguDraw, { passive: false });
  drawCanvas.addEventListener("touchend", stopMugguDraw);

  document.getElementById("btn-download-muggu").addEventListener("click", () => {
    const exportCanvas = document.createElement("canvas");
    exportCanvas.width = 400;
    exportCanvas.height = 400;
    const ectx = exportCanvas.getContext("2d");
    const svgData = new XMLSerializer().serializeToString(svgPreview);
    const img = new Image();
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      ectx.drawImage(img, 0, 0);
      ectx.drawImage(drawCanvas, 0, 0);
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.download = `telugu-muggu-${currentMugguPattern.id}.png`;
      a.href = exportCanvas.toDataURL("image/png");
      a.click();
      showToast("Muggu PNG downloaded!");
    };
    img.src = url;
  });

  renderMugguSVG(false);

  // ==================== 3. Regions, History, Food, Events & Culture ====================
  // Regions
  const regionsGrid = document.getElementById("regions-grid");
  if (regionsGrid && typeof REGIONS_DATA !== "undefined") {
    regionsGrid.innerHTML = REGIONS_DATA.map(
      (r) => `
      <article class="region-card">
        <div class="region-media">
          <img src="${r.image}" alt="${r.name} region" loading="lazy" />
        </div>
        <div class="region-body">
          <div class="palace-telugu-row">
            <span class="palace-telugu">${r.teluguName}</span>
            <button class="speak-icon-btn" data-speak="${r.teluguName}" title="Hear region name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
          </div>
          <h3 style="font-family:var(--font-display); margin:0 0 0.35rem; color:var(--maroon-dark);">${r.name}</h3>
          <p style="font-size:0.89rem; color:#463730; margin:0;">${r.summary}</p>
          <div class="region-dialect-box">
            <strong style="color:var(--teal);">${r.dialect}</strong><br/>
            <span class="telugu" style="font-weight:700; color:var(--maroon-dark);">${r.dialectSample}</span><br/>
            <span style="color:var(--muted);">${r.dialectMeaning}</span>
          </div>
          <div class="region-list-title">Famous Dishes</div>
          <div class="tag-row" style="margin-bottom:0.4rem;">
            ${r.foods.map((f) => `<span class="tag-chip">${f}</span>`).join("")}
          </div>
          <div class="region-list-title">Major Festivals</div>
          <div class="tag-row">
            ${r.festivals.map((ev) => `<span class="tag-chip">${ev}</span>`).join("")}
          </div>
        </div>
      </article>`
    ).join("");
  }

  // History Timeline
  const historyGrid = document.getElementById("history-grid");
  if (historyGrid && typeof HISTORY_DATA !== "undefined") {
    historyGrid.innerHTML = HISTORY_DATA.map(
      (h) => `
      <article class="history-card">
        <div class="history-media">
          <img src="${h.image}" alt="${h.dynasty}" loading="lazy" />
          <span class="history-era-badge">${h.period}</span>
        </div>
        <div class="history-body">
          <div class="palace-telugu-row">
            <span class="palace-telugu">${h.teluguName}</span>
            <button class="speak-icon-btn" data-speak="${h.teluguName}" title="Hear dynasty name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
          </div>
          <h3 style="font-family:var(--font-display); margin:0 0 0.25rem; color:var(--maroon-dark);">${h.dynasty}</h3>
          <div class="palace-meta">${h.capital}</div>
          <p style="font-size:0.89rem; color:#463730; margin:0 0 0.85rem; flex:1;">${h.summary}</p>
          <div class="tag-row">
            ${h.highlights.map((item) => `<span class="tag-chip">${item}</span>`).join("")}
          </div>
        </div>
      </article>`
    ).join("");
  }

  // Regional Food with filter
  let selectedFoodRegion = "All";
  const foodGrid = document.getElementById("food-grid");
  function renderFood() {
    if (!foodGrid || typeof FOOD_DATA === "undefined") return;
    const list = FOOD_DATA.filter((f) => selectedFoodRegion === "All" || f.region === selectedFoodRegion);
    foodGrid.innerHTML = list
      .map(
        (f) => `
      <article class="food-card">
        <div class="food-media">
          <img src="${f.image}" alt="${f.name}" loading="lazy" />
          <div class="palace-badges">
            <span class="badge ${f.region === "Telangana" ? "badge-state-ts" : "badge-state-ap"}">${f.region}</span>
            <span class="badge badge-cat">${f.category}</span>
          </div>
        </div>
        <div class="food-body">
          <div class="palace-telugu-row">
            <span class="palace-telugu">${f.teluguName}</span>
            <button class="speak-icon-btn" data-speak="${f.teluguName}" title="Hear dish name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
          </div>
          <h3 style="font-family:var(--font-display); margin:0 0 0.45rem; color:var(--maroon-dark); font-size:1.15rem;">${f.name}</h3>
          <p style="font-size:0.88rem; color:#463730; margin:0 0 0.85rem; flex:1;">${f.description}</p>
          <div class="tag-row">
            ${f.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}
          </div>
        </div>
      </article>`
      )
      .join("");
  }
  document.querySelectorAll("[data-food-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-food-region]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedFoodRegion = btn.getAttribute("data-food-region");
      renderFood();
    });
  });
  renderFood();

  // Festivals & Events
  const eventsGrid = document.getElementById("events-grid");
  if (eventsGrid && typeof EVENTS_DATA !== "undefined") {
    eventsGrid.innerHTML = EVENTS_DATA.map(
      (ev) => `
      <article class="culture-card">
        <div class="culture-media">
          <img src="${ev.image}" alt="${ev.name}" loading="lazy" />
        </div>
        <div class="culture-body">
          <div class="culture-cat">${ev.region} &bull; ${ev.when}</div>
          <div class="palace-telugu-row">
            <span class="palace-telugu">${ev.teluguName}</span>
            <button class="speak-icon-btn" data-speak="${ev.teluguName}" title="Hear festival name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
          </div>
          <h3>${ev.name}</h3>
          <p>${ev.description}</p>
          <div class="tag-row">
            ${ev.highlights.map((h) => `<span class="tag-chip">${h}</span>`).join("")}
          </div>
        </div>
      </article>`
    ).join("");
  }

  // Classical Arts & Handlooms
  document.getElementById("culture-grid").innerHTML = CULTURAL_HIGHLIGHTS.map(
    (c) => `
    <article class="culture-card">
      <div class="culture-media">
        <img src="${c.image}" alt="${c.title}" loading="lazy" />
      </div>
      <div class="culture-body">
        <div class="culture-cat">${c.category}</div>
        <div class="palace-telugu-row">
          <span class="palace-telugu">${c.teluguTitle}</span>
          <button class="speak-icon-btn" data-speak="${c.teluguTitle}" title="Hear name"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
        </div>
        <h3>${c.title}</h3>
        <p>${c.description}</p>
        <div class="tag-row">
          ${c.tags.map((t) => `<span class="tag-chip">${t}</span>`).join("")}
        </div>
      </div>
    </article>`
  ).join("");

  // Regional Dialects Table & Literary Gems
  const dialectsTbody = document.getElementById("dialects-tbody");
  if (dialectsTbody && TELUGU_DATA.dialects) {
    dialectsTbody.innerHTML = TELUGU_DATA.dialects
      .map(
        (d) => `
      <tr>
        <td><strong>${d.meaning}</strong></td>
        <td class="telugu">${d.telangana} <button class="speak-icon-btn" style="display:inline-grid; width:24px; height:24px; font-size:0.7rem; vertical-align:middle;" data-speak="${d.telangana}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button></td>
        <td class="telugu">${d.coastal} <button class="speak-icon-btn" style="display:inline-grid; width:24px; height:24px; font-size:0.7rem; vertical-align:middle;" data-speak="${d.coastal}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button></td>
        <td class="telugu">${d.rayalaseema} <button class="speak-icon-btn" style="display:inline-grid; width:24px; height:24px; font-size:0.7rem; vertical-align:middle;" data-speak="${d.rayalaseema}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button></td>
        <td class="telugu">${d.uttarandhra} <button class="speak-icon-btn" style="display:inline-grid; width:24px; height:24px; font-size:0.7rem; vertical-align:middle;" data-speak="${d.uttarandhra}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button></td>
      </tr>`
      )
      .join("");
  }

  const gemsGrid = document.getElementById("gems-grid");
  if (gemsGrid && TELUGU_DATA.literaryGems) {
    gemsGrid.innerHTML = TELUGU_DATA.literaryGems
      .map(
        (g) => `
      <div class="gem-card">
        <div class="palace-telugu-row">
          <div class="gem-quote">“${g.quote}”</div>
          <button class="speak-icon-btn" data-speak="${g.quote}" title="Hear quote"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
        </div>
        <div style="font-size:0.84rem; color:var(--teal); font-weight:700; margin-bottom:0.3rem;">${g.roman}</div>
        <div style="font-size:0.9rem; color:var(--ink); margin-bottom:0.5rem;">${g.meaning}</div>
        <div style="font-size:0.78rem; color:var(--muted); font-weight:600;">— ${g.author} &bull; ${g.era}</div>
      </div>`
      )
      .join("");
  }

  // ==================== 4. Telugu Learning Portal ====================
  // Learning Tabs
  document.querySelectorAll(".learn-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".learn-tab").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".learn-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`panel-${tab.getAttribute("data-tab")}`).classList.add("active");
    });
  });

  // Render Aksharamala
  document.getElementById("vowels-grid").innerHTML = TELUGU_DATA.vowels
    .map(
      (v) => `
    <div class="akshara-card" data-speak="${v.letter}, ${v.word}" title="Click to hear ${v.roman}">
      <span class="akshara-char">${v.letter}</span>
      <span class="akshara-roman">${v.roman}</span>
      <span class="akshara-word">${v.word}</span>
      <span class="akshara-mean">${v.meaning}</span>
    </div>`
    )
    .join("");

  document.getElementById("consonants-grid").innerHTML = TELUGU_DATA.consonants
    .map(
      (c) => `
    <div class="akshara-card" data-speak="${c.letter}, ${c.word}" title="Click to hear ${c.roman}">
      <span class="akshara-char">${c.letter}</span>
      <span class="akshara-roman">${c.roman}</span>
      <span class="akshara-word">${c.word}</span>
      <span class="akshara-mean">${c.meaning}</span>
    </div>`
    )
    .join("");

  // Render Vocabulary
  const vocabCatPills = document.getElementById("vocab-cat-pills");
  vocabCatPills.innerHTML = TELUGU_DATA.vocabularyCategories
    .map(
      (cat) => `
    <button class="filter-pill ${cat.id === "all" ? "active" : ""}" data-vocab-cat="${cat.id}">
      ${cat.label}
    </button>`
    )
    .join("");

  function renderVocabulary() {
    const q = vocabSearchQuery.trim().toLowerCase();
    const list = TELUGU_DATA.vocabulary.filter((w) => {
      const matchCat = selectedVocabCat === "all" || w.category === selectedVocabCat;
      const matchQ =
        !q ||
        w.telugu.includes(q) ||
        w.roman.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q) ||
        w.exampleEn.toLowerCase().includes(q);
      return matchCat && matchQ;
    });

    const grid = document.getElementById("vocab-grid");
    if (!list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:2rem; color:var(--muted);">No words found.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((w) => {
        const isSaved = savedWords.has(w.telugu);
        return `
      <div class="vocab-card">
        <div class="vocab-top">
          <div>
            <div class="vocab-telugu">${w.telugu}</div>
            <div class="vocab-roman">${w.roman}</div>
          </div>
          <div class="vocab-actions">
            <button class="speak-icon-btn" data-speak="${w.telugu}" title="Hear word"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button>
            <button class="speak-icon-btn" data-save-word="${w.telugu}" title="Bookmark word">${isSaved ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>' : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>'}</button>
          </div>
        </div>
        <div class="vocab-english">${w.english}</div>
        <div class="vocab-example">
          <strong>${w.example} <button class="speak-icon-btn" style="display:inline-grid; width:24px; height:24px; font-size:0.7rem; vertical-align:middle;" data-speak="${w.example}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg></button></strong>
          <span>${w.exampleEn}</span>
        </div>
      </div>`;
      })
      .join("");
  }

  vocabCatPills.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-vocab-cat]");
    if (!btn) return;
    vocabCatPills.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedVocabCat = btn.getAttribute("data-vocab-cat");
    renderVocabulary();
  });

  document.getElementById("vocab-search").addEventListener("input", (e) => {
    vocabSearchQuery = e.target.value;
    renderVocabulary();
  });

  document.addEventListener("click", (e) => {
    const saveBtn = e.target.closest("[data-save-word]");
    if (!saveBtn) return;
    const word = saveBtn.getAttribute("data-save-word");
    if (savedWords.has(word)) {
      savedWords.delete(word);
      saveBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>';
      showToast("Removed from saved words");
    } else {
      savedWords.add(word);
      saveBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>';
      showToast("Saved to your Telugu wordbook!");
    }
    safeSaveArray("telugu_saved_words", [...savedWords]);
  });

  renderVocabulary();

  // Render Numbers
  document.getElementById("numbers-grid").innerHTML = TELUGU_DATA.numbers
    .map(
      (n) => `
    <div class="number-card" data-speak="${n.word}">
      <div class="number-digits">
        <span class="num-en">${n.digit}</span>
        <span class="num-te">${n.teluguDigit}</span>
      </div>
      <div class="num-word">${n.word}</div>
      <div class="num-roman">${n.roman}</div>
    </div>`
    )
    .join("");

  // Flashcards
  const fcScene = document.getElementById("flashcard-scene");
  function renderFlashcard() {
    const w = TELUGU_DATA.vocabulary[flashcardIdx];
    fcScene.classList.remove("flipped");
    document.getElementById("fc-telugu").textContent = w.telugu;
    document.getElementById("fc-roman").textContent = w.roman;
    document.getElementById("fc-english").textContent = w.english;
    document.getElementById("fc-example").textContent = `${w.example} — ${w.exampleEn}`;
  }
  fcScene.addEventListener("click", () => fcScene.classList.toggle("flipped"));
  document.getElementById("fc-prev").addEventListener("click", () => {
    flashcardIdx = (flashcardIdx - 1 + TELUGU_DATA.vocabulary.length) % TELUGU_DATA.vocabulary.length;
    renderFlashcard();
  });
  document.getElementById("fc-next").addEventListener("click", () => {
    flashcardIdx = (flashcardIdx + 1) % TELUGU_DATA.vocabulary.length;
    renderFlashcard();
  });
  document.getElementById("fc-speak").addEventListener("click", (e) => {
    e.stopPropagation();
    speakTelugu(TELUGU_DATA.vocabulary[flashcardIdx].telugu, e.currentTarget);
  });
  renderFlashcard();

  // Quiz
  const quizPrompt = document.getElementById("quiz-prompt");
  const quizOptions = document.getElementById("quiz-options");
  const quizNote = document.getElementById("quiz-note");
  const quizNext = document.getElementById("quiz-next");
  const quizCounter = document.getElementById("quiz-counter");
  const quizScoreBadge = document.getElementById("quiz-score-badge");
  const quizProgressFill = document.getElementById("quiz-progress-fill");

  function updateQuizScoreStat() {
    quizScoreBadge.textContent = `Score: ${quizScore} / ${quizAnswered}`;
    document.getElementById("stat-score").textContent = quizScore * 10;
  }

  function renderQuizQuestion() {
    quizLocked = false;
    quizNext.disabled = true;
    quizNote.style.display = "none";
    const total = TELUGU_DATA.quizQuestions.length;
    quizProgressFill.style.width = `${(quizIdx / total) * 100}%`;

    if (quizIdx >= total) {
      quizPrompt.textContent = `శభాష్! Quiz Complete — You scored ${quizScore} out of ${total}!`;
      quizOptions.innerHTML = `<div style="padding:1rem; background:var(--cream); border-radius:12px; text-align:center;">
        Great job exploring Telugu palaces, muggus, and vocabulary! Click <strong>Restart</strong> to play again.
      </div>`;
      quizCounter.textContent = "Completed!";
      quizProgressFill.style.width = "100%";
      return;
    }

    const q = TELUGU_DATA.quizQuestions[quizIdx];
    quizCounter.textContent = `Question ${quizIdx + 1} of ${total}`;
    quizPrompt.textContent = q.prompt;
    quizOptions.innerHTML = q.options
      .map((opt, idx) => `<button class="quiz-option" data-opt-idx="${idx}">${opt}</button>`)
      .join("");
  }

  quizOptions.addEventListener("click", (e) => {
    const btn = e.target.closest(".quiz-option");
    if (!btn || quizLocked) return;
    quizLocked = true;
    const picked = Number(btn.getAttribute("data-opt-idx"));
    const q = TELUGU_DATA.quizQuestions[quizIdx];
    quizAnswered++;
    quizOptions.querySelectorAll(".quiz-option").forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add("correct");
      else if (i === picked) b.classList.add("wrong");
    });
    if (picked === q.answer) {
      quizScore++;
      quizNote.textContent = "Correct! " + q.note;
    } else {
      quizNote.textContent = "" + q.note;
    }
    quizNote.style.display = "block";
    quizNext.disabled = false;
    updateQuizScoreStat();
  });

  quizNext.addEventListener("click", () => {
    quizIdx++;
    renderQuizQuestion();
  });

  document.getElementById("quiz-restart").addEventListener("click", () => {
    quizIdx = 0;
    quizScore = 0;
    quizAnswered = 0;
    updateQuizScoreStat();
    renderQuizQuestion();
  });

  updateQuizScoreStat();
  renderQuizQuestion();

  // ==================== 5. Script Tracing Pad ====================
  const traceCanvas = document.getElementById("tracing-canvas");
  const traceCtx = traceCanvas.getContext("2d");
  const traceList = document.getElementById("trace-letter-list");
  const traceLabel = document.getElementById("trace-label-display");

  traceList.innerHTML = TELUGU_DATA.tracingLetters
    .map(
      (item, idx) =>
        `<button class="trace-letter-btn ${idx === 0 ? "active" : ""}" data-trace-idx="${idx}">${item.letter}</button>`
    )
    .join("");

  function drawTraceGuide() {
    const item = TELUGU_DATA.tracingLetters[currentTraceIdx];
    traceCtx.clearRect(0, 0, traceCanvas.width, traceCanvas.height);
    // Faint ruled lines
    traceCtx.strokeStyle = "rgba(106,27,26,0.12)";
    traceCtx.lineWidth = 1.5;
    traceCtx.setLineDash([8, 8]);
    [90, 180, 270].forEach((y) => {
      traceCtx.beginPath();
      traceCtx.moveTo(0, y);
      traceCtx.lineTo(traceCanvas.width, y);
      traceCtx.stroke();
    });
    traceCtx.setLineDash([]);
    // Guide letter
    traceCtx.fillStyle = "rgba(106,27,26,0.13)";
    traceCtx.font = "bold 230px 'Noto Sans Telugu', 'Nirmala UI', sans-serif";
    traceCtx.textAlign = "center";
    traceCtx.textBaseline = "middle";
    traceCtx.fillText(item.letter, traceCanvas.width / 2, traceCanvas.height / 2 + 12);
    traceLabel.textContent = `Currently practicing: ${item.letter} — ${item.label}`;
  }

  traceList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-trace-idx]");
    if (!btn) return;
    traceList.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentTraceIdx = Number(btn.getAttribute("data-trace-idx"));
    drawTraceGuide();
  });

  document.getElementById("trace-clear-btn").addEventListener("click", drawTraceGuide);
  document.getElementById("trace-speak-btn").addEventListener("click", (e) => {
    speakTelugu(TELUGU_DATA.tracingLetters[currentTraceIdx].letter, e.currentTarget);
  });

  let isTracing = false;
  function startTrace(e) {
    isTracing = true;
    const p = getCanvasPos(traceCanvas, e);
    traceCtx.beginPath();
    traceCtx.moveTo(p.x, p.y);
    traceCtx.strokeStyle = "#6a1b1a";
    traceCtx.lineWidth = 12;
    traceCtx.lineCap = "round";
    traceCtx.lineJoin = "round";
  }
  function moveTrace(e) {
    if (!isTracing) return;
    e.preventDefault();
    const p = getCanvasPos(traceCanvas, e);
    traceCtx.lineTo(p.x, p.y);
    traceCtx.stroke();
  }
  function stopTrace() {
    isTracing = false;
  }

  traceCanvas.addEventListener("mousedown", startTrace);
  traceCanvas.addEventListener("mousemove", moveTrace);
  window.addEventListener("mouseup", stopTrace);
  traceCanvas.addEventListener("touchstart", startTrace, { passive: true });
  traceCanvas.addEventListener("touchmove", moveTrace, { passive: false });
  traceCanvas.addEventListener("touchend", stopTrace);

  drawTraceGuide();

  // ==================== 6. Comprehensive Global Telugu Guide (About, Gunintalu, Grammar & Dialogues) ====================
  if (typeof TELUGU_GUIDE !== "undefined") {
    const speakerSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg>';

    // About Telugu: Stats & Overview
    document.getElementById("guide-stats").innerHTML = TELUGU_GUIDE.globalStats
      .map((s) => `<div class="guide-stat"><strong>${s.value}</strong><span>${s.label}</span></div>`)
      .join("");

    document.getElementById("guide-overview-grid").innerHTML = TELUGU_GUIDE.overviewCards
      .map(
        (c) => `
      <div class="guide-card">
        <h4>${c.title}</h4>
        <span class="telugu">${c.telugu}</span>
        <p>${c.body}</p>
      </div>`
      )
      .join("");

    // SOV Visual Sentence Structure
    const sov = TELUGU_GUIDE.sovExample;
    document.getElementById("guide-sov-box").innerHTML = `
      <div class="palace-telugu-row">
        <div>
          <strong style="font-family:var(--font-display); color:var(--maroon-dark); font-size:1.1rem;">Word Order: English (SVO) vs Telugu (SOV)</strong>
          <div style="font-size:0.86rem; color:var(--muted);">In Telugu, the action verb always comes at the end of the sentence.</div>
        </div>
        <button class="audio-pill" data-speak="${sov.telugu}">${speakerSvg} Hear Sentence</button>
      </div>
      <div class="sov-tokens">
        ${sov.parts
          .map(
            (pt) => `
          <div class="sov-token">
            <small>${pt.role}</small>
            <span class="telugu">${pt.te}</span>
            <span>${pt.roman} &mdash; &ldquo;${pt.en}&rdquo;</span>
          </div>`
          )
          .join("")}
      </div>
      <div style="font-size:0.9rem;"><strong>Natural Telugu:</strong> <span class="telugu" style="color:var(--maroon); font-weight:700;">${sov.telugu}</span> &nbsp;(${sov.roman}) &mdash; &ldquo;${sov.english}&rdquo;</div>
    `;

    // Pronunciation Tips
    document.getElementById("guide-pron-grid").innerHTML = TELUGU_GUIDE.pronunciationTips
      .map(
        (p) => `
      <div class="guide-card">
        <div class="palace-telugu-row">
          <h4>${p.title}</h4>
          <button class="speak-icon-btn" data-speak="${p.speak}" title="Hear contrast">${speakerSvg}</button>
        </div>
        <span class="telugu">${p.example}</span>
        <p>${p.tip}</p>
      </div>`
      )
      .join("");

    // Cultural Etiquette
    document.getElementById("guide-etiquette-grid").innerHTML = TELUGU_GUIDE.etiquette
      .map((e) => `<div class="etiquette-item"><strong>${e.term}</strong><span>${e.note}</span></div>`)
      .join("");

    // Interactive Gunintalu Builder
    let activeBase = TELUGU_GUIDE.gunintaluBases[0];
    const gSelector = document.getElementById("gunintalu-selector");
    const gGrid = document.getElementById("gunintalu-grid");

    function renderGunintalu() {
      gGrid.innerHTML = TELUGU_GUIDE.gunintaluMarks
        .map((m) => {
          const syllable = activeBase.c + m.suffix;
          return `
        <div class="gunintalu-cell" data-speak="${syllable}" title="Click to hear ${activeBase.base}${m.vowel}">
          <span class="gunintalu-syllable">${syllable}</span>
          <span class="gunintalu-sound">${activeBase.base}${m.vowel}</span>
          <span class="gunintalu-mark">${m.teluguName} (${m.markName})</span>
        </div>`;
        })
        .join("");
    }

    gSelector.innerHTML = TELUGU_GUIDE.gunintaluBases
      .map(
        (b, i) =>
          `<button class="gunintalu-base-btn ${i === 0 ? "active" : ""}" data-gbase="${i}">${b.c}</button>`
      )
      .join("");

    gSelector.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-gbase]");
      if (!btn) return;
      gSelector.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeBase = TELUGU_GUIDE.gunintaluBases[Number(btn.getAttribute("data-gbase"))];
      renderGunintalu();
    });
    renderGunintalu();

    // Grammar: Pronouns
    document.getElementById("grammar-pronouns").innerHTML = TELUGU_GUIDE.pronouns
      .map(
        (pr) => `
      <div class="guide-card">
        <div class="palace-telugu-row">
          <span class="telugu" style="font-size:1.35rem; margin:0;">${pr.te}</span>
          <button class="speak-icon-btn" data-speak="${pr.te}" title="Hear pronoun">${speakerSvg}</button>
        </div>
        <h4>${pr.en}</h4>
        <div style="font-size:0.84rem; color:var(--teal); font-weight:700; margin-bottom:0.2rem;">${pr.roman}</div>
        <p>${pr.usage}</p>
      </div>`
      )
      .join("");

    // Grammar: Question Words
    document.getElementById("grammar-questions").innerHTML = TELUGU_GUIDE.questionWords
      .map(
        (q) => `
      <div class="akshara-card" data-speak="${q.te}">
        <span class="akshara-word" style="font-size:1.25rem; color:var(--maroon); margin-bottom:0.25rem;">${q.te}</span>
        <span class="akshara-roman">${q.roman}</span>
        <span class="akshara-mean">${q.en}</span>
      </div>`
      )
      .join("");

    // Grammar: Tenses Table
    document.getElementById("grammar-tenses-tbody").innerHTML = TELUGU_GUIDE.tenses
      .map(
        (t) => `
      <tr>
        <td><strong>${t.verb}</strong></td>
        <td class="telugu">${t.past}</td>
        <td class="telugu">${t.present}</td>
        <td class="telugu">${t.future}</td>
        <td><button class="speak-icon-btn" data-speak="${t.speak}" title="Hear all three tenses">${speakerSvg}</button></td>
      </tr>`
      )
      .join("");

    // Grammar: Postpositions
    document.getElementById("grammar-postpositions").innerHTML = TELUGU_GUIDE.postpositions
      .map(
        (pp) => `
      <div class="guide-card">
        <span class="telugu" style="font-size:1.25rem;">${pp.te}</span>
        <h4>${pp.en}</h4>
        <p>${pp.example}</p>
      </div>`
      )
      .join("");

    // Everyday Sets (Family, Colors, Days, Time & Verbs)
    document.getElementById("grammar-everyday").innerHTML = TELUGU_GUIDE.everydaySets
      .map(
        (set) => `
      <div class="everyday-card">
        <h4>${set.title}</h4>
        ${set.items
          .map(
            (it) => `
          <div class="everyday-row">
            <div>
              <strong class="telugu" style="color:var(--maroon);">${it.te}</strong>
              <span style="color:var(--muted); font-size:0.78rem;"> (${it.roman})</span>
            </div>
            <div style="display:flex; align-items:center; gap:0.45rem;">
              <span>${it.en}</span>
              <button class="speak-icon-btn" style="width:26px; height:26px;" data-speak="${it.te}" title="Listen">${speakerSvg}</button>
            </div>
          </div>`
          )
          .join("")}
      </div>`
      )
      .join("");

    // Real-World Conversations
    document.getElementById("grammar-conversations").innerHTML = TELUGU_GUIDE.conversations
      .map(
        (cv) => `
      <div class="convo-card">
        <h4>${cv.title}</h4>
        <div style="font-size:0.82rem; color:var(--muted);">${cv.situation}</div>
        ${cv.lines
          .map(
            (ln) => `
          <div class="convo-line">
            <div class="convo-line-top">
              <div>
                <div class="convo-speaker">${ln.speaker}</div>
                <div class="telugu">${ln.te}</div>
              </div>
              <button class="speak-icon-btn" style="width:28px; height:28px;" data-speak="${ln.te}" title="Listen line">${speakerSvg}</button>
            </div>
            <div style="font-size:0.8rem; color:var(--teal); font-weight:600;">${ln.roman}</div>
            <div style="font-size:0.82rem; color:#463730;">${ln.en}</div>
          </div>`
          )
          .join("")}
      </div>`
      )
      .join("");
  }

  // ==================== 7B. Mobile Finger Writing Studio (All 49 Telugu Letters) ====================
  const wCanvas = document.getElementById("mobile-writer-canvas");
  if (wCanvas && typeof TELUGU_DATA !== "undefined") {
    const wCtx = wCanvas.getContext("2d");
    const allLetters = [
      ...TELUGU_DATA.vowels.map((v) => ({ ...v, group: "vowels" })),
      ...TELUGU_DATA.consonants.map((c) => ({ ...c, group: "consonants" }))
    ];
    let wGroup = "all";
    let wFiltered = allLetters;
    let wActiveIdx = 0;
    let wColor = "#6a1b1a";
    let wSize = 14;
    let wShowGuide = true;
    let wStrokes = [];
    let wCurrentStroke = null;
    const practicedSet = new Set(safeLoadArray("telugu_practiced_letters"));
    let lastCssW = 0;
    let lastCssH = 0;
    let usingTouch = false;

    const wGrid = document.getElementById("writer-letter-grid");
    const wCharEl = document.getElementById("writer-active-char");
    const wRomanEl = document.getElementById("writer-active-roman");
    const wWordEl = document.getElementById("writer-active-word");
    const wSpeakBtn = document.getElementById("writer-speak-btn");
    const wCountLabel = document.getElementById("writer-count-label");
    const wProgressPill = document.getElementById("writer-progress-pill");
    const wProgressFill = document.getElementById("writer-progress-fill");
    const wToggleGuideBtn = document.getElementById("writer-toggle-guide");

    function resizeWriterCanvas(force) {
      const wrap = wCanvas.parentElement;
      if (!wrap) return;
      const rect = wrap.getBoundingClientRect();
      const cssW = Math.round(rect.width);
      const cssH = Math.round(rect.height);
      if (cssW < 20 || cssH < 20) return;
      // Skip mobile URL-bar height jitter so strokes never vanish while scrolling
      if (!force && Math.abs(cssW - lastCssW) < 3 && Math.abs(cssH - lastCssH) < 3) {
        return;
      }
      lastCssW = cssW;
      lastCssH = cssH;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      wCanvas.width = Math.round(cssW * dpr);
      wCanvas.height = Math.round(cssH * dpr);
      wCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redrawWriter();
    }

    function redrawWriter() {
      const W = lastCssW || wCanvas.getBoundingClientRect().width || 320;
      const H = lastCssH || wCanvas.getBoundingClientRect().height || 300;
      if (!wCanvas.width || !wCanvas.height) {
        wCanvas.width = Math.round(W);
        wCanvas.height = Math.round(H);
      }
      const item = wFiltered[wActiveIdx] || allLetters[0];

      wCtx.clearRect(0, 0, W, H);
      wCtx.fillStyle = "#fffdf7";
      wCtx.fillRect(0, 0, W, H);

      // Subtle ruled handwriting guidelines
      wCtx.save();
      wCtx.strokeStyle = "rgba(106,27,26,0.12)";
      wCtx.lineWidth = 1.2;
      wCtx.setLineDash([7, 7]);
      [0.24, 0.5, 0.76].forEach((frac) => {
        wCtx.beginPath();
        wCtx.moveTo(0, H * frac);
        wCtx.lineTo(W, H * frac);
        wCtx.stroke();
      });
      // Center vertical guide
      wCtx.beginPath();
      wCtx.moveTo(W * 0.5, 0);
      wCtx.lineTo(W * 0.5, H);
      wCtx.stroke();
      wCtx.setLineDash([]);
      wCtx.restore();

      // Faint Telugu guide glyph
      if (wShowGuide) {
        wCtx.save();
        wCtx.fillStyle = "rgba(106,27,26,0.14)";
        const fontSize = Math.round(Math.min(W, H) * 0.62);
        wCtx.font = `700 ${fontSize}px 'Noto Sans Telugu', 'Nirmala UI', sans-serif`;
        wCtx.textAlign = "center";
        wCtx.textBaseline = "middle";
        wCtx.fillText(item.letter, W / 2, H / 2 + fontSize * 0.04);
        wCtx.restore();
      }

      // Render smooth quadratic finger strokes
      const drawStroke = (st) => {
        if (!st || !st.pts.length) return;
        wCtx.save();
        wCtx.strokeStyle = st.color;
        wCtx.fillStyle = st.color;
        wCtx.lineWidth = st.size;
        wCtx.lineCap = "round";
        wCtx.lineJoin = "round";
        if (st.pts.length === 1) {
          wCtx.beginPath();
          wCtx.arc(st.pts[0].x, st.pts[0].y, st.size / 2, 0, Math.PI * 2);
          wCtx.fill();
        } else {
          wCtx.beginPath();
          wCtx.moveTo(st.pts[0].x, st.pts[0].y);
          for (let i = 1; i < st.pts.length - 1; i++) {
            const mx = (st.pts[i].x + st.pts[i + 1].x) / 2;
            const my = (st.pts[i].y + st.pts[i + 1].y) / 2;
            wCtx.quadraticCurveTo(st.pts[i].x, st.pts[i].y, mx, my);
          }
          const last = st.pts[st.pts.length - 1];
          wCtx.lineTo(last.x, last.y);
          wCtx.stroke();
        }
        wCtx.restore();
      };

      wStrokes.forEach(drawStroke);
      if (wCurrentStroke) drawStroke(wCurrentStroke);
    }

    function updateWriterProgress() {
      const doneCount = practicedSet.size;
      const total = allLetters.length;
      wProgressPill.textContent = `Practiced: ${doneCount} / ${total}`;
      wProgressFill.style.width = `${(doneCount / total) * 100}%`;
    }

    function renderWriterPicker() {
      wFiltered =
        wGroup === "all" ? allLetters : allLetters.filter((l) => l.group === wGroup);
      if (wActiveIdx >= wFiltered.length) wActiveIdx = 0;
      wCountLabel.textContent = `${wFiltered.length} letters`;
      wGrid.innerHTML = wFiltered
        .map((it, idx) => {
          const isActive = idx === wActiveIdx ? "active" : "";
          const isDone = practicedSet.has(it.letter) ? "practiced" : "";
          return `<button type="button" class="w-letter-btn ${isActive} ${isDone}" data-w-idx="${idx}" title="${it.roman} — ${it.word}">${it.letter}<small>${it.roman}</small></button>`;
        })
        .join("");

      const active = wFiltered[wActiveIdx];
      wCharEl.textContent = active.letter;
      wRomanEl.textContent = active.roman;
      wWordEl.textContent = `${active.word} — ${active.meaning}`;
      wSpeakBtn.setAttribute("data-speak", `${active.letter}, ${active.word}`);
      updateWriterProgress();
      redrawWriter();
    }

    function getClientPos(clientX, clientY) {
      const rect = wCanvas.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    }

    function beginStroke(clientX, clientY) {
      if (!lastCssW || !lastCssH) resizeWriterCanvas(true);
      wCurrentStroke = { color: wColor, size: wSize, pts: [getClientPos(clientX, clientY)] };
      redrawWriter();
    }
    function continueStroke(clientX, clientY) {
      if (!wCurrentStroke) return;
      wCurrentStroke.pts.push(getClientPos(clientX, clientY));
      redrawWriter();
    }
    function endWriterStroke() {
      if (!wCurrentStroke) return;
      wStrokes.push(wCurrentStroke);
      wCurrentStroke = null;
      redrawWriter();
    }

    // Native Touch Events (bulletproof on iOS Safari, Android Chrome & in-app browsers)
    wCanvas.addEventListener("touchstart", (e) => {
      if (!e.touches || !e.touches.length) return;
      usingTouch = true;
      e.preventDefault();
      beginStroke(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    wCanvas.addEventListener("touchmove", (e) => {
      if (!e.touches || !e.touches.length) return;
      e.preventDefault();
      continueStroke(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    wCanvas.addEventListener("touchend", (e) => {
      e.preventDefault();
      endWriterStroke();
    }, { passive: false });
    wCanvas.addEventListener("touchcancel", endWriterStroke, { passive: true });

    // Mouse / Stylus fallback (skipped when native touch is active)
    wCanvas.addEventListener("mousedown", (e) => {
      if (usingTouch) return;
      e.preventDefault();
      beginStroke(e.clientX, e.clientY);
    });
    wCanvas.addEventListener("mousemove", (e) => {
      if (usingTouch || !wCurrentStroke) return;
      continueStroke(e.clientX, e.clientY);
    });
    window.addEventListener("mouseup", () => {
      if (!usingTouch) endWriterStroke();
    });

    // Group filter buttons
    document.querySelectorAll("[data-writer-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-writer-group]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        wGroup = btn.getAttribute("data-writer-group");
        wActiveIdx = 0;
        wStrokes = [];
        renderWriterPicker();
      });
    });

    // Letter grid selection
    wGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-w-idx]");
      if (!btn) return;
      wActiveIdx = Number(btn.getAttribute("data-w-idx"));
      wStrokes = [];
      renderWriterPicker();
    });

    // Color & stroke size controls
    document.getElementById("writer-colors").addEventListener("click", (e) => {
      const c = e.target.closest(".w-color");
      if (!c) return;
      document.querySelectorAll(".w-color").forEach((el) => el.classList.remove("active"));
      c.classList.add("active");
      wColor = c.getAttribute("data-wcolor");
    });
    document.getElementById("writer-stroke-size").addEventListener("input", (e) => {
      wSize = Number(e.target.value);
    });

    wToggleGuideBtn.addEventListener("click", () => {
      wShowGuide = !wShowGuide;
      wToggleGuideBtn.textContent = wShowGuide ? "Hide Guide" : "Show Guide";
      redrawWriter();
    });
    document.getElementById("writer-undo").addEventListener("click", () => {
      wStrokes.pop();
      redrawWriter();
    });
    document.getElementById("writer-clear").addEventListener("click", () => {
      wStrokes = [];
      redrawWriter();
    });
    document.getElementById("writer-prev").addEventListener("click", () => {
      wActiveIdx = (wActiveIdx - 1 + wFiltered.length) % wFiltered.length;
      wStrokes = [];
      renderWriterPicker();
    });
    document.getElementById("writer-next").addEventListener("click", () => {
      wActiveIdx = (wActiveIdx + 1) % wFiltered.length;
      wStrokes = [];
      renderWriterPicker();
    });
    document.getElementById("writer-mark-done").addEventListener("click", () => {
      const item = wFiltered[wActiveIdx];
      practicedSet.add(item.letter);
      safeSaveArray("telugu_practiced_letters", [...practicedSet]);
      showToast(`Marked "${item.letter}" practiced (${practicedSet.size}/49)`);
      wActiveIdx = (wActiveIdx + 1) % wFiltered.length;
      wStrokes = [];
      renderWriterPicker();
    });
    document.getElementById("writer-save-png").addEventListener("click", () => {
      const item = wFiltered[wActiveIdx];
      const a = document.createElement("a");
      a.download = `telugu-practice-${item.roman}.png`;
      a.href = wCanvas.toDataURL("image/png");
      a.click();
      showToast(`Saved practice sheet for "${item.letter}"`);
    });

    window.addEventListener("resize", () => resizeWriterCanvas(false));
    window.addEventListener("orientationchange", () => setTimeout(() => resizeWriterCanvas(true), 200));
    renderWriterPicker();
    requestAnimationFrame(() => resizeWriterCanvas(true));
    setTimeout(() => resizeWriterCanvas(true), 300);
  }

  // ==================== 7C. 15-Day Corporate Spoken Telugu LMS & Interactive PPT ====================
  if (typeof CORPORATE_LMS !== "undefined" && document.getElementById("lms-roadmap")) {
    const svgSpeaker = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg>';
    const doneDays = new Set(safeLoadArray("telugu_lms_done_days"));
    let activeDayNum = 1;
    let activeSlideIdx = 0;
    let lastQuizResult = "";

    function safeGetStr(k, fallback) {
      try { return localStorage.getItem(k) || fallback || ""; } catch (_) { return fallback || ""; }
    }
    function safeSetStr(k, v) {
      try { localStorage.setItem(k, v); } catch (_) {}
    }

    // 4 Shortcuts for Hindi Speakers
    document.getElementById("lms-shortcuts").innerHTML = CORPORATE_LMS.shortcuts
      .map(
        (sc) => `
      <div class="lms-shortcut-card">
        <h4>${sc.title}</h4>
        <div class="hi">${sc.hindi}</div>
        <div class="te">${sc.telugu}</div>
        <p>${sc.note}</p>
      </div>`
      )
      .join("");

    // Teammate selector (default: Sumit)
    const tmSelect = document.getElementById("lms-teammate-select");
    const tmCustom = document.getElementById("lms-teammate-custom");
    function getTeammateName() {
      return tmSelect.value === "Custom" ? (tmCustom.value.trim() || "Teammate") : tmSelect.value;
    }
    tmSelect.addEventListener("change", () => {
      tmCustom.style.display = tmSelect.value === "Custom" ? "inline-block" : "none";
      renderLmsSlides();
    });
    tmCustom.addEventListener("input", () => renderLmsSlides());

    // Google Form, Video & Drive links (Video is saved per day!)
    const formUrlInput = document.getElementById("lms-form-url-input");
    const driveUrlInput = document.getElementById("lms-drive-url-input");
    const videoUrlInput = document.getElementById("lms-video-url-input");
    const openFormBtn = document.getElementById("lms-open-form-btn");
    const openDriveBtn = document.getElementById("lms-open-drive-btn");
    const openVideoBtn = document.getElementById("lms-open-video-btn");
    const copyVideoBtn = document.getElementById("lms-copy-video-btn");
    const videoEmbedWrap = document.getElementById("lms-video-embed-wrap");
    const linksNote = document.getElementById("lms-links-note");

    function getDayVideoKey(dayNum) {
      return `telugu_lms_video_day_${dayNum}`;
    }

    function escapeAttr(val) {
      return String(val || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function isDirectVideoUrl(rawUrl) {
      if (!rawUrl) return false;
      const clean = rawUrl.split("?")[0].split("#")[0].toLowerCase();
      return /\.(mp4|m4v|webm|mov|ogg)$/.test(clean);
    }

    function getVideoMimeType(rawUrl) {
      const clean = String(rawUrl || "").split("?")[0].split("#")[0].toLowerCase();
      if (clean.endsWith(".webm")) return "video/webm";
      if (clean.endsWith(".ogg")) return "video/ogg";
      if (clean.endsWith(".mov")) return "video/quicktime";
      return "video/mp4";
    }

    function resolveShareUrl(rawUrl) {
      if (!rawUrl) return "";
      try {
        return new URL(rawUrl, window.location.href).href;
      } catch (_) {
        return rawUrl;
      }
    }

    function copyTextSafe(text, successMsg) {
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(successMsg);
        }).catch(() => fallbackCopy(text, successMsg));
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(ta);
        showToast(ok ? successMsg : text);
      } catch (_) {
        showToast(text);
      }
    }

    function buildVideoPlayerHtml(src, title) {
      const safeSrc = escapeAttr(src);
      const safeTitle = escapeAttr(title);
      const mime = getVideoMimeType(src);
      return `<video controls playsinline webkit-playsinline preload="metadata" aria-label="${safeTitle}">
          <source src="${safeSrc}" type="${mime}" />
          Your browser or WebView does not support inline MP4 playback. <a href="${safeSrc}" target="_blank" rel="noopener noreferrer">Open video directly</a>.
        </video>`;
    }

    function pauseOtherVideos(activeVideo) {
      document.querySelectorAll("#corporate-lms video").forEach((vid) => {
        if (vid !== activeVideo && !vid.paused) {
          vid.pause();
        }
      });
    }

    function getDayDefaultVideo(dayNum) {
      const dayObj = CORPORATE_LMS.days.find((d) => d.day === dayNum);
      return (dayObj && dayObj.summaryVideo) || LMS_CONFIG.sessionVideoUrl || "";
    }

    function renderSummaryVideos() {
      const section = document.getElementById("lms-summary-videos-section");
      const grid = document.getElementById("lms-summary-videos-grid");
      if (!section || !grid) return;
      const daysWithVideos = CORPORATE_LMS.days.filter((d) => Boolean(d.summaryVideo));
      if (!daysWithVideos.length) {
        section.style.display = "none";
        return;
      }
      section.style.display = "block";
      grid.innerHTML = daysWithVideos
        .map((d) => {
          const safeTitle = escapeAttr(`Day ${d.day} Summary Video — ${d.title}`);
          const safeHref = escapeAttr(d.summaryVideo);
          return `
        <article class="lms-video-card">
          <div class="lms-video-player-wrap">
            ${buildVideoPlayerHtml(d.summaryVideo, safeTitle)}
          </div>
          <div class="lms-video-meta">
            <div class="lms-video-meta-top">
              <span class="culture-cat">Day ${d.day} Summary</span>
              <span class="tag-chip">${escapeAttr(d.summaryVideoDuration || "0:10")} &middot; HD MP4</span>
            </div>
            <h4>Day ${d.day}: ${escapeAttr(d.title)}</h4>
            <p>${escapeAttr(d.focus)}</p>
            <div class="lms-video-actions">
              <button type="button" class="btn btn-maroon" data-jump-day="${d.day}">Open Day ${d.day} Slides</button>
              <a href="${safeHref}" target="_blank" rel="noopener noreferrer" class="btn btn-teal">Open Video</a>
              <button type="button" class="btn btn-subtle" data-copy-video="${safeHref}" data-copy-day="${d.day}">Copy Link</button>
            </div>
          </div>
        </article>`;
        })
        .join("");

      grid.querySelectorAll("video").forEach((vid) => {
        vid.addEventListener("play", () => pauseOtherVideos(vid));
      });
      grid.addEventListener("click", (e) => {
        const jumpBtn = e.target.closest("[data-jump-day]");
        if (jumpBtn) {
          activeDayNum = Number(jumpBtn.getAttribute("data-jump-day"));
          renderActiveDay();
          const ws = document.getElementById("lms-workspace");
          if (ws && ws.scrollIntoView) ws.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        const cpBtn = e.target.closest("[data-copy-video]");
        if (cpBtn) {
          const shareUrl = resolveShareUrl(cpBtn.getAttribute("data-copy-video"));
          const dNum = cpBtn.getAttribute("data-copy-day");
          copyTextSafe(shareUrl, `Day ${dNum} summary video link copied — ready to share!`);
        }
      });
    }

    function toEmbedUrl(rawUrl) {
      if (!rawUrl) return "";
      try {
        const u = new URL(rawUrl);
        if (u.hostname.includes("youtu.be")) {
          const id = u.pathname.replace("/", "").trim();
          return id ? `https://www.youtube.com/embed/${id}` : "";
        }
        if (u.hostname.includes("youtube.com")) {
          const vid = u.searchParams.get("v");
          if (vid) return `https://www.youtube.com/embed/${vid}`;
          if (u.pathname.startsWith("/embed/")) return rawUrl;
        }
        if (u.hostname.includes("drive.google.com")) {
          const m = u.pathname.match(/\/file\/d\/([^/]+)/);
          if (m && m[1]) return `https://drive.google.com/file/d/${m[1]}/preview`;
        }
      } catch (_) {}
      return "";
    }

    function applySavedLinks() {
      const fUrl = safeGetStr("telugu_lms_form_url", LMS_CONFIG.googleFormUrl);
      const dUrl = safeGetStr("telugu_lms_drive_url", LMS_CONFIG.driveFolderUrl);
      const vUrl = safeGetStr(getDayVideoKey(activeDayNum), getDayDefaultVideo(activeDayNum));
      formUrlInput.value = fUrl;
      driveUrlInput.value = dUrl;
      videoUrlInput.value = vUrl;
      openFormBtn.href = fUrl || "#corporate-lms";
      openDriveBtn.href = dUrl || "#corporate-lms";
      openVideoBtn.href = vUrl || "#corporate-lms";
      openFormBtn.style.opacity = fUrl ? "1" : "0.65";
      openDriveBtn.style.opacity = dUrl ? "1" : "0.65";
      openVideoBtn.style.opacity = vUrl ? "1" : "0.65";
      copyVideoBtn.style.opacity = vUrl ? "1" : "0.65";

      const embedUrl = toEmbedUrl(vUrl);
      if (isDirectVideoUrl(vUrl)) {
        videoEmbedWrap.innerHTML = buildVideoPlayerHtml(vUrl, `Day ${activeDayNum} Telugu session summary video`);
        videoEmbedWrap.style.display = "block";
        const inlineVid = videoEmbedWrap.querySelector("video");
        if (inlineVid) {
          inlineVid.addEventListener("play", () => pauseOtherVideos(inlineVid));
        }
      } else if (embedUrl) {
        videoEmbedWrap.innerHTML = `<iframe src="${escapeAttr(embedUrl)}" title="Day ${activeDayNum} Telugu session video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        videoEmbedWrap.style.display = "block";
      } else {
        videoEmbedWrap.innerHTML = "";
        videoEmbedWrap.style.display = "none";
      }

      const parts = [];
      if (fUrl) parts.push("Form");
      if (dUrl) parts.push("Drive");
      if (vUrl) parts.push(`Day ${activeDayNum} Video`);
      linksNote.textContent = parts.length
        ? `Saved links active: ${parts.join(", ")} (${LMS_CONFIG.ownerEmail})`
        : `Paste your Form, Drive, or Day ${activeDayNum} Video URL above and click Save Links.`;
    }
    document.getElementById("lms-save-links-btn").addEventListener("click", () => {
      safeSetStr("telugu_lms_form_url", formUrlInput.value.trim());
      safeSetStr("telugu_lms_drive_url", driveUrlInput.value.trim());
      safeSetStr(getDayVideoKey(activeDayNum), videoUrlInput.value.trim());
      applySavedLinks();
      showToast(`Links & Day ${activeDayNum} video saved!`);
    });
    openFormBtn.addEventListener("click", (e) => {
      if (!safeGetStr("telugu_lms_form_url", LMS_CONFIG.googleFormUrl)) {
        e.preventDefault();
        showToast("Please paste your Google Form URL above first.");
      }
    });
    openDriveBtn.addEventListener("click", (e) => {
      if (!safeGetStr("telugu_lms_drive_url", LMS_CONFIG.driveFolderUrl)) {
        e.preventDefault();
        showToast("Please paste your Google Drive Folder URL above first.");
      }
    });
    openVideoBtn.addEventListener("click", (e) => {
      if (!safeGetStr(getDayVideoKey(activeDayNum), getDayDefaultVideo(activeDayNum))) {
        e.preventDefault();
        showToast(`Please paste a Video Link for Day ${activeDayNum} above first.`);
      }
    });
    copyVideoBtn.addEventListener("click", () => {
      const vUrl = safeGetStr(getDayVideoKey(activeDayNum), getDayDefaultVideo(activeDayNum));
      if (!vUrl) {
        showToast(`Please paste and save a Day ${activeDayNum} Video Link first.`);
        return;
      }
      copyTextSafe(resolveShareUrl(vUrl), `Day ${activeDayNum} video link copied — ready to share!`);
    });
    renderSummaryVideos();
    applySavedLinks();

    function getActiveDay() {
      return CORPORATE_LMS.days.find((d) => d.day === activeDayNum) || CORPORATE_LMS.days[0];
    }

    function renderLmsRoadmap() {
      const roadmapEl = document.getElementById("lms-roadmap");
      roadmapEl.innerHTML = CORPORATE_LMS.modules
        .map((mod) => {
          const modDays = CORPORATE_LMS.days.filter((d) => d.moduleId === mod.id);
          return `
        <div class="lms-module-col">
          <h4>${mod.name}</h4>
          <small>${mod.daysRange}</small>
          <div class="lms-day-pills">
            ${modDays
              .map((d) => {
                const act = d.day === activeDayNum ? "active" : "";
                const done = doneDays.has(d.day) ? "done" : "";
                return `<button type="button" class="lms-day-btn ${act} ${done}" data-lms-day="${d.day}">D${d.day}</button>`;
              })
              .join("")}
          </div>
        </div>`;
        })
        .join("");

      const cnt = doneDays.size;
      document.getElementById("lms-progress-pill").textContent = `Completed: ${cnt} / 15 Days`;
      document.getElementById("lms-progress-fill").style.width = `${(cnt / 15) * 100}%`;
    }

    function buildSlides(day) {
      const mod = CORPORATE_LMS.modules.find((m) => m.id === day.moduleId);
      const mate = getTeammateName();
      return [
        {
          kicker: `Slide 1 of 6 — ${mod ? mod.name : ""}`,
          html: `<div class="ppt-kicker">Day ${day.day} &middot; ${day.duration} Daily Session</div>
            <h3 class="ppt-title">${day.title}</h3>
            <p class="ppt-body">${day.focus}</p>
            <p class="ppt-body" style="color:var(--gold-soft); margin-top:0.8rem;">Session Format: 15–20 min interactive PPT &middot; Teammate: <strong>${mate}</strong> &middot; Languages: English &middot; हिन्दी &middot; తెలుగు</p>`
        },
        {
          kicker: "Slide 2 of 6 — Hindi to Telugu Shortcut",
          html: `<div class="ppt-kicker">Hindi &rarr; Telugu Fast Bridge</div>
            <h3 class="ppt-title">Quick Mental Shortcut</h3>
            <p class="ppt-body" style="font-size:1.15rem;">${day.shortcut}</p>
            <p class="ppt-body" style="color:var(--gold-soft); margin-top:0.9rem;">Remember: Subject &rarr; Object &rarr; Verb (SOV) works just like Hindi!</p>`
        },
        {
          kicker: "Slide 3 of 6 — Core Trilingual Phrases",
          html: `<div class="ppt-kicker">Speak Aloud &amp; Listen (English &middot; हिन्दी &middot; తెలుగు)</div>
            <h3 class="ppt-title">Today&rsquo;s 4 Power Phrases</h3>
            <div class="ppt-phrase-cards">
              ${day.phrases
                .map(
                  (p) => `
                <div class="ppt-phrase-card">
                  <div style="display:flex; justify-content:space-between; gap:0.4rem;">
                    <span class="te">${p.te}</span>
                    <button type="button" class="speak-icon-btn" style="width:26px; height:26px;" data-speak="${p.te}" title="Listen">${svgSpeaker}</button>
                  </div>
                  <div style="font-size:0.82rem; color:var(--gold-soft); font-weight:600;">${p.roman}</div>
                  <div style="font-size:0.8rem; opacity:0.9;">${p.hi}</div>
                  <div style="font-size:0.82rem; margin-top:0.2rem;"><strong>${p.en}</strong></div>
                </div>`
                )
                .join("")}
            </div>`
        },
        {
          kicker: "Slide 4 of 6 — Live Office Roleplay",
          html: `<div class="ppt-kicker">Practical Scenario Drill</div>
            <h3 class="ppt-title">Practice With ${mate}</h3>
            <p class="ppt-body" style="font-size:1.08rem;">${day.roleplay}</p>
            <p class="ppt-body" style="color:var(--gold-soft); margin-top:0.85rem;">Tip: Swap roles once and repeat aloud with polite &ldquo;-aṇḍi&rdquo; endings.</p>`
        },
        {
          kicker: "Slide 5 of 6 — Mini Check Quiz",
          html: `<div class="ppt-kicker">Quick Knowledge Check</div>
            <h3 class="ppt-title">${day.quiz.q}</h3>
            <div class="ppt-quiz-opts">
              ${day.quiz.opts
                .map((opt, idx) => `<button type="button" class="ppt-quiz-btn" data-ppt-opt="${idx}">${opt}</button>`)
                .join("")}
            </div>
            <div id="ppt-quiz-feedback" style="margin-top:0.85rem; font-size:0.92rem; color:var(--gold-soft);">${lastQuizResult}</div>`
        },
        {
          kicker: "Slide 6 of 6 — Daily Activity & Submit",
          html: `<div class="ppt-kicker">Wrap-Up &amp; Submission</div>
            <h3 class="ppt-title">Complete Day ${day.day} Activity</h3>
            <p class="ppt-body">${day.activity}</p>
            <p class="ppt-body" style="color:var(--gold-soft); margin-top:0.8rem;">Scroll below to mark Day ${day.day} complete, log your reflection, or submit via Google Forms / email to <strong>${LMS_CONFIG.ownerEmail}</strong>.</p>`
        }
      ];
    }

    function renderLmsSlides() {
      const day = getActiveDay();
      const slides = buildSlides(day);
      if (activeSlideIdx >= slides.length) activeSlideIdx = 0;
      document.getElementById("lms-ppt-stage").innerHTML = slides[activeSlideIdx].html;
      document.getElementById("lms-slide-counter").textContent = `Slide ${activeSlideIdx + 1} / ${slides.length}`;
      document.getElementById("lms-slide-dots").innerHTML = slides
        .map((_, idx) => `<button type="button" class="lms-slide-dot ${idx === activeSlideIdx ? "active" : ""}" data-sdot="${idx}" aria-label="Slide ${idx + 1}"></button>`)
        .join("");
    }

    function renderActiveDay() {
      const day = getActiveDay();
      const mod = CORPORATE_LMS.modules.find((m) => m.id === day.moduleId);
      document.getElementById("lms-day-module-label").textContent = `${mod ? mod.name : ""} · Day ${day.day}`;
      document.getElementById("lms-day-title").textContent = `Day ${day.day}: ${day.title}`;
      document.getElementById("lms-day-focus").textContent = day.focus;
      document.getElementById("lms-day-duration").textContent = `${day.duration} session`;
      document.getElementById("lms-pacing-row").innerHTML = day.pacing
        .map((p) => `<div class="lms-pace-chip">${p}</div>`)
        .join("");
      document.getElementById("lms-phrases-tbody").innerHTML = day.phrases
        .map(
          (p) => `
        <tr>
          <td><strong>${p.en}</strong></td>
          <td>${p.hi}</td>
          <td class="telugu"><strong>${p.te}</strong><br/><small style="color:var(--muted);">${p.roman}</small></td>
          <td><button type="button" class="speak-icon-btn" data-speak="${p.te}" title="Hear Telugu">${svgSpeaker}</button></td>
        </tr>`
        )
        .join("");
      document.getElementById("lms-activity-desc").textContent = `Day ${day.day} Task: ${day.activity}`;
      lastQuizResult = "";
      activeSlideIdx = 0;
      renderLmsRoadmap();
      renderLmsSlides();
      applySavedLinks();
    }

    // Event wiring
    document.getElementById("lms-roadmap").addEventListener("click", (e) => {
      const b = e.target.closest("[data-lms-day]");
      if (!b) return;
      activeDayNum = Number(b.getAttribute("data-lms-day"));
      renderActiveDay();
    });
    document.getElementById("lms-slide-prev").addEventListener("click", () => {
      activeSlideIdx = (activeSlideIdx - 1 + 6) % 6;
      renderLmsSlides();
    });
    document.getElementById("lms-slide-next").addEventListener("click", () => {
      activeSlideIdx = (activeSlideIdx + 1) % 6;
      renderLmsSlides();
    });
    document.getElementById("lms-slide-dots").addEventListener("click", (e) => {
      const d = e.target.closest("[data-sdot]");
      if (!d) return;
      activeSlideIdx = Number(d.getAttribute("data-sdot"));
      renderLmsSlides();
    });
    document.getElementById("lms-ppt-stage").addEventListener("click", (e) => {
      const optBtn = e.target.closest("[data-ppt-opt]");
      if (!optBtn) return;
      const day = getActiveDay();
      const picked = Number(optBtn.getAttribute("data-ppt-opt"));
      document.querySelectorAll("[data-ppt-opt]").forEach((b, i) => {
        b.disabled = true;
        if (i === day.quiz.ans) b.classList.add("ok");
        else if (i === picked) b.classList.add("bad");
      });
      lastQuizResult = (picked === day.quiz.ans ? "Correct! " : "Review: ") + day.quiz.note;
      const fb = document.getElementById("ppt-quiz-feedback");
      if (fb) fb.textContent = lastQuizResult;
    });
    document.getElementById("lms-fullscreen-btn").addEventListener("click", () => {
      const shell = document.getElementById("lms-ppt-shell");
      if (shell.requestFullscreen) {
        if (document.fullscreenElement) document.exitFullscreen();
        else shell.requestFullscreen();
      } else {
        showToast("Fullscreen is not supported on this browser.");
      }
    });
    document.getElementById("lms-complete-day-btn").addEventListener("click", () => {
      doneDays.add(activeDayNum);
      safeSaveArray("telugu_lms_done_days", [...doneDays]);
      showToast(`Day ${activeDayNum} marked complete for ${getTeammateName()}!`);
      renderLmsRoadmap();
    });
    document.getElementById("lms-email-submit-btn").addEventListener("click", () => {
      const day = getActiveDay();
      const mate = getTeammateName();
      const note = document.getElementById("lms-reflection-input").value.trim() || "(Completed daily spoken drill)";
      doneDays.add(activeDayNum);
      safeSaveArray("telugu_lms_done_days", [...doneDays]);
      renderLmsRoadmap();
      const subject = encodeURIComponent(`[Telugu 15-Day LMS] Day ${day.day} Complete — ${mate}`);
      const body = encodeURIComponent(
        `Teammate: ${mate}\nDay Completed: Day ${day.day} — ${day.title} (${day.duration})\nQuiz Note: ${lastQuizResult || "Reviewed"}\n\nDaily Speaking Reflection:\n${note}\n\nSent from Telugu Vaibhavam 15-Day Corporate LMS`
      );
      window.location.href = `mailto:${LMS_CONFIG.ownerEmail}?subject=${subject}&body=${body}`;
      showToast(`Opening email report to ${LMS_CONFIG.ownerEmail}`);
    });

    renderActiveDay();
  }
})();
