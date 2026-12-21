/* ==========================================================================
   Telugu Vaibhavam — Editorial Portal Interactions
   ========================================================================== */

(function () {
  "use strict";

  const ICON_AUDIO = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 010 7.07"/></svg>`;
  const ICON_ARROW = `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  const ICON_BOOKMARK = (filled) =>
    `<svg class="icon" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>`;

  // State
  let selectedState = "All";
  let selectedCategory = "All";
  let palaceSearchQuery = "";
  let selectedFoodRegion = "All";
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
  const savedWords = new Set(JSON.parse(localStorage.getItem("telugu_saved_words") || "[]"));

  // Toast
  const toastEl = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  // Web Speech API (prefers te-IN)
  function speakTelugu(text, triggerBtn) {
    if (!("speechSynthesis" in window)) {
      showToast("Speech audio is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "te-IN";
    utter.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const teVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("te"));
    if (teVoice) utter.voice = teVoice;
    if (triggerBtn) {
      triggerBtn.classList.add("speaking");
      utter.onend = () => triggerBtn.classList.remove("speaking");
      utter.onerror = () => triggerBtn.classList.remove("speaking");
    }
    window.speechSynthesis.speak(utter);
    showToast("Pronouncing: " + text.slice(0, 32) + (text.length > 32 ? "..." : ""));
  }

  document.addEventListener("click", (e) => {
    const speakBtn = e.target.closest("[data-speak]");
    if (speakBtn) {
      e.stopPropagation();
      speakTelugu(speakBtn.getAttribute("data-speak"), speakBtn);
    }
  });

  // Navbar
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 18);
  });
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  // Scroll Reveal Observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

  // ==================== 1. Palaces & Places ====================
  const palacesGrid = document.getElementById("palaces-grid");
  const palaceSearchInput = document.getElementById("palace-search");

  function renderPalaces() {
    const q = palaceSearchQuery.trim().toLowerCase();
    const filtered = PALACES_DATA.filter((p) => {
      const matchState = selectedState === "All" || p.state === selectedState;
      const matchCat = selectedCategory === "All" || p.category === selectedCategory;
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.teluguName.includes(q);
      return matchState && matchCat && matchQ;
    });

    document.getElementById("stat-palaces").textContent = String(PALACES_DATA.length).padStart(2, "0");

    if (!filtered.length) {
      palacesGrid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:3rem; color:var(--muted);">No places match the current filter.</div>`;
      return;
    }

    palacesGrid.innerHTML = filtered
      .map(
        (p, idx) => `
      <article class="palace-card ${idx === 0 && filtered.length > 1 ? "is-lead" : ""}" data-open-palace="${p.id}">
        <div class="palace-media">
          <img src="${p.image}" alt="${p.name} in ${p.city}, ${p.state}" loading="lazy" />
        </div>
        <div class="palace-body">
          <div class="meta-line">
            <span>${p.state} &middot; ${p.category}</span>
            <span class="era-text">${p.city}</span>
          </div>
          <div class="title-row">
            <h3>${p.name}</h3>
            <button class="icon-btn" data-speak="${p.teluguName}" title="Pronounce in Telugu" aria-label="Pronounce ${p.name}">${ICON_AUDIO}</button>
          </div>
          <div class="telugu-label">${p.teluguName} &middot; ${p.era}</div>
          <p class="palace-summary">${p.summary}</p>
          <button class="card-link" type="button" data-open-palace="${p.id}">Read Dossier ${ICON_ARROW}</button>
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

  renderPalaces();

  // ==================== 2. Regions ====================
  document.getElementById("regions-grid").innerHTML = REGIONS_DATA.map(
    (r) => `
    <article class="region-card reveal">
      <div class="region-media">
        <img src="${r.image}" alt="${r.name}" loading="lazy" />
      </div>
      <div class="region-body">
        <div class="meta-line"><span>${r.teluguName}</span></div>
        <div class="title-row">
          <h3>${r.name}</h3>
          <button class="icon-btn" data-speak="${r.teluguName}" title="Pronounce region">${ICON_AUDIO}</button>
        </div>
        <p>${r.summary}</p>
        <div class="dialect-quote">
          <span class="telugu">${r.dialectSample}</span>
          <small>${r.dialect} &mdash; ${r.dialectMeaning}</small>
        </div>
        <div class="fact-list">
          <div><strong>Signature Cuisine</strong><span>${r.foods.join(" &middot; ")}</span></div>
          <div><strong>Key Festivals</strong><span>${r.festivals.join(" &middot; ")}</span></div>
        </div>
      </div>
    </article>`
  ).join("");

  // ==================== 3. History Timeline ====================
  document.getElementById("history-grid").innerHTML = HISTORY_DATA.map(
    (h) => `
    <article class="timeline-item reveal">
      <div class="timeline-media">
        <img src="${h.image}" alt="${h.dynasty}" loading="lazy" />
      </div>
      <div class="timeline-body">
        <div class="timeline-period">${h.period}</div>
        <div class="title-row">
          <h3>${h.dynasty}</h3>
          <button class="icon-btn" data-speak="${h.teluguName}" title="Pronounce era">${ICON_AUDIO}</button>
        </div>
        <div class="timeline-capital">${h.teluguName} &middot; ${h.capital}</div>
        <p>${h.summary}</p>
        <div class="inline-tags">
          ${h.highlights.map((x) => `<span>${x}</span>`).join("")}
        </div>
      </div>
    </article>`
  ).join("");

  // ==================== 4. Culinary Heritage ====================
  const foodGrid = document.getElementById("food-grid");
  function renderFood() {
    const list = FOOD_DATA.filter((f) => selectedFoodRegion === "All" || f.region === selectedFoodRegion);
    foodGrid.innerHTML = list
      .map(
        (f) => `
      <article class="food-card">
        <div class="food-media">
          <img src="${f.image}" alt="${f.name}" loading="lazy" />
        </div>
        <div class="food-body">
          <div class="meta-line">
            <span>${f.region}</span>
            <span class="era-text">${f.category}</span>
          </div>
          <div class="title-row">
            <h3>${f.name}</h3>
            <button class="icon-btn" data-speak="${f.teluguName}" title="Pronounce dish">${ICON_AUDIO}</button>
          </div>
          <div class="telugu-label">${f.teluguName}</div>
          <p>${f.description}</p>
          <div class="inline-tags">${f.tags.map((t) => `<span>${t}</span>`).join("")}</div>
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

  // ==================== 5. Events & Classical Arts ====================
  document.getElementById("events-grid").innerHTML = EVENTS_DATA.map(
    (ev) => `
    <article class="event-card">
      <div class="event-media">
        <img src="${ev.image}" alt="${ev.name}" loading="lazy" />
      </div>
      <div class="event-body">
        <div class="meta-line">
          <span>${ev.region}</span>
          <span class="era-text">${ev.when}</span>
        </div>
        <div class="title-row">
          <h3>${ev.name}</h3>
          <button class="icon-btn" data-speak="${ev.teluguName}" title="Pronounce festival">${ICON_AUDIO}</button>
        </div>
        <div class="telugu-label">${ev.teluguName}</div>
        <p>${ev.description}</p>
        <div class="inline-tags">${ev.highlights.map((h) => `<span>${h}</span>`).join("")}</div>
      </div>
    </article>`
  ).join("");

  document.getElementById("culture-grid").innerHTML = CULTURAL_HIGHLIGHTS.map(
    (c) => `
    <article class="art-card">
      <div class="art-media">
        <img src="${c.image}" alt="${c.title}" loading="lazy" />
      </div>
      <div class="art-body">
        <div class="meta-line" style="margin-bottom:0.2rem;"><span>${c.category}</span></div>
        <h3>${c.title}</h3>
        <div class="telugu-label" style="margin-bottom:0.35rem;">${c.teluguTitle}</div>
        <p>${c.description}</p>
      </div>
    </article>`
  ).join("");

  // ==================== 6. Dark Print Room — Muggus ====================
  document.getElementById("muggu-gallery-grid").innerHTML = MUGGUS_DATA.map(
    (m, i) => `
    <article class="plate-card" data-open-muggu="${m.id}">
      <div class="plate-frame">
        <img src="${m.image}" alt="${m.name}" loading="lazy" />
      </div>
      <div class="plate-caption">
        <div class="plate-num">Plate ${String(i + 1).padStart(2, "0")} &middot; ${m.dots}</div>
        <div class="title-row">
          <h3>${m.name}</h3>
          <button class="icon-btn" data-speak="${m.teluguName}" title="Pronounce muggu">${ICON_AUDIO}</button>
        </div>
        <p>${m.occasion}</p>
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
    <button class="studio-pat-btn ${idx === 0 ? "active" : ""}" data-muggu-pat="${pt.id}">
      ${pt.name}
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
          dotsSvg += `<circle cx="${margin + c * step}" cy="${margin + r * step}" r="3.2" fill="#f8f5ef" opacity="0.6"/>`;
        }
      }
    }
    const pathsSvg = pt.svgPaths
      .map(
        (d, idx) =>
          `<path class="muggu-stroke" d="${d}" fill="none" stroke="${idx % 2 === 0 ? currentDrawColor : "#e6c57a"}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:${animate ? 0.12 : 0.94}; transition: stroke-dashoffset 0.9s ease, opacity 0.35s ease;"/>`
      )
      .join("");

    svgPreview.innerHTML = `
      <rect width="400" height="400" fill="#4e1f18"/>
      <rect x="14" y="14" width="372" height="372" fill="none" stroke="#d9c396" stroke-width="1" opacity="0.45"/>
      ${dotsSvg}
      ${pathsSvg}
    `;

    if (animate) {
      svgPreview.querySelectorAll(".muggu-stroke").forEach((p, idx) => {
        const len = p.getTotalLength ? p.getTotalLength() : 400;
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = `${len}`;
        setTimeout(() => {
          p.style.opacity = "0.95";
          p.style.strokeDashoffset = "0";
        }, idx * 240);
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
    showToast("Canvas cleared.");
  });

  function getCanvasPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height
    };
  }

  let isDrawingMuggu = false;
  function startMugguDraw(e) {
    isDrawingMuggu = true;
    const pos = getCanvasPos(drawCanvas, e);
    drawCtx.beginPath();
    drawCtx.moveTo(pos.x, pos.y);
    drawCtx.strokeStyle = currentDrawColor;
    drawCtx.lineWidth = 4;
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
  drawCanvas.addEventListener("mousedown", startMugguDraw);
  drawCanvas.addEventListener("mousemove", moveMugguDraw);
  window.addEventListener("mouseup", () => (isDrawingMuggu = false));
  drawCanvas.addEventListener("touchstart", startMugguDraw, { passive: true });
  drawCanvas.addEventListener("touchmove", moveMugguDraw, { passive: false });
  drawCanvas.addEventListener("touchend", () => (isDrawingMuggu = false));

  document.getElementById("btn-download-muggu").addEventListener("click", () => {
    const out = document.createElement("canvas");
    out.width = 400;
    out.height = 400;
    const ctx = out.getContext("2d");
    const svgData = new XMLSerializer().serializeToString(svgPreview);
    const img = new Image();
    const blob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    img.onload = () => {
      ctx.drawImage(img, 0, 0);
      ctx.drawImage(drawCanvas, 0, 0);
      URL.revokeObjectURL(url);
      const a = document.createElement("a");
      a.download = `telugu-muggu-${currentMugguPattern.id}.png`;
      a.href = out.toDataURL("image/png");
      a.click();
      showToast("Exported Muggu PNG.");
    };
    img.src = url;
  });

  renderMugguSVG(false);

  // ==================== Modal Lightbox ====================
  const modal = document.getElementById("detail-modal");
  const modalImg = document.getElementById("modal-img");
  const modalBody = document.getElementById("modal-body");

  function openPalaceModal(id) {
    const p = PALACES_DATA.find((x) => x.id === id);
    if (!p) return;
    modalImg.src = p.image;
    modalImg.alt = p.name;
    modalImg.style.display = "block";
    modalBody.innerHTML = `
      <div class="meta-line"><span>${p.state} &middot; ${p.category}</span><span class="era-text">Best time: ${p.bestTime}</span></div>
      <h2 id="modal-title">${p.name}</h2>
      <div class="telugu-label" style="font-size:1rem;">${p.teluguName} &middot; ${p.city} &middot; ${p.era}</div>
      <p style="color:var(--ink-soft); font-size:0.95rem;">${p.summary}</p>
      <div class="highlights-grid">
        ${p.highlights.map((h) => `<div class="highlight-item">&mdash; ${h}</div>`).join("")}
      </div>
      <div class="phrase-callout">
        <div>
          <div style="font-size:0.68rem; text-transform:uppercase; letter-spacing:0.14em; color:var(--muted);">Useful Telugu Phrase</div>
          <div class="telugu" style="font-size:1.1rem; font-weight:600; color:var(--ink);">${p.teluguPhrase}</div>
          <div style="font-size:0.84rem; color:var(--muted);">${p.teluguPhraseEn}</div>
        </div>
        <button class="audio-btn" data-speak="${p.teluguPhrase}">${ICON_AUDIO} Listen</button>
      </div>
    `;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function openMugguModal(id) {
    const m = MUGGUS_DATA.find((x) => x.id === id);
    if (!m) return;
    modalImg.src = m.image;
    modalImg.alt = m.name;
    modalImg.style.display = "block";
    modalBody.innerHTML = `
      <div class="meta-line"><span>${m.difficulty}</span><span class="era-text">${m.dots}</span></div>
      <h2 id="modal-title">${m.name}</h2>
      <div class="telugu-label" style="font-size:1rem;">${m.teluguName} &middot; ${m.occasion}</div>
      <p style="color:var(--ink-soft); font-size:0.95rem;">${m.description}</p>
      <div class="highlights-grid">
        ${m.materials.map((mat) => `<div class="highlight-item">&mdash; ${mat}</div>`).join("")}
      </div>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
        <button class="audio-btn" data-speak="${m.teluguName}">${ICON_AUDIO} Pronounce</button>
        <a href="#muggu-studio" class="btn btn-dark" id="jump-to-studio">Open in Studio</a>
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
  document.getElementById("modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  document.addEventListener("click", (e) => {
    const pal = e.target.closest("[data-open-palace]");
    if (pal && !e.target.closest("[data-speak]")) openPalaceModal(pal.getAttribute("data-open-palace"));
    const mug = e.target.closest("[data-open-muggu]");
    if (mug && !e.target.closest("[data-speak]")) openMugguModal(mug.getAttribute("data-open-muggu"));
  });

  // ==================== 7. Language Academy ====================
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("[data-tab]").forEach((t) => t.classList.remove("active"));
      document.querySelectorAll(".learn-panel").forEach((p) => p.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(`panel-${tab.getAttribute("data-tab")}`).classList.add("active");
    });
  });

  document.getElementById("vowels-grid").innerHTML = TELUGU_DATA.vowels
    .map(
      (v) => `
    <div class="akshara-card" data-speak="${v.letter}, ${v.word}" title="Hear ${v.roman}">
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
    <div class="akshara-card" data-speak="${c.letter}, ${c.word}" title="Hear ${c.roman}">
      <span class="akshara-char">${c.letter}</span>
      <span class="akshara-roman">${c.roman}</span>
      <span class="akshara-word">${c.word}</span>
      <span class="akshara-mean">${c.meaning}</span>
    </div>`
    )
    .join("");

  // Vocabulary
  const vocabCatPills = document.getElementById("vocab-cat-pills");
  vocabCatPills.innerHTML = TELUGU_DATA.vocabularyCategories
    .map((cat) => `<button class="chip-btn ${cat.id === "all" ? "active" : ""}" data-vocab-cat="${cat.id}">${cat.label}</button>`)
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
      grid.innerHTML = `<div style="grid-column:1/-1; text-align:center; padding:2rem; color:var(--muted);">No matching entries.</div>`;
      return;
    }
    grid.innerHTML = list
      .map((w) => {
        const isSaved = savedWords.has(w.telugu);
        return `
      <div class="vocab-card">
        <div class="title-row">
          <div>
            <div class="vocab-telugu">${w.telugu}</div>
            <div class="vocab-roman">${w.roman}</div>
          </div>
          <div style="display:flex; gap:0.35rem;">
            <button class="icon-btn" data-speak="${w.telugu}" title="Pronounce">${ICON_AUDIO}</button>
            <button class="icon-btn ${isSaved ? "saved" : ""}" data-save-word="${w.telugu}" title="Bookmark">${ICON_BOOKMARK(isSaved)}</button>
          </div>
        </div>
        <div class="vocab-english">${w.english}</div>
        <div class="vocab-example">
          <strong>${w.example} <button class="icon-btn" style="width:24px; height:24px;" data-speak="${w.example}" title="Pronounce sentence">${ICON_AUDIO}</button></strong>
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
    const w = saveBtn.getAttribute("data-save-word");
    const adding = !savedWords.has(w);
    if (adding) savedWords.add(w);
    else savedWords.delete(w);
    saveBtn.classList.toggle("saved", adding);
    saveBtn.innerHTML = ICON_BOOKMARK(adding);
    localStorage.setItem("telugu_saved_words", JSON.stringify([...savedWords]));
    showToast(adding ? "Saved to wordbook." : "Removed from wordbook.");
  });
  renderVocabulary();

  // Dialects & Literary Gems
  document.getElementById("dialects-tbody").innerHTML = TELUGU_DATA.dialects
    .map(
      (d) => `
    <tr>
      <td><strong>${d.meaning}</strong></td>
      <td class="telugu">${d.telangana}</td>
      <td class="telugu">${d.coastal}</td>
      <td class="telugu">${d.rayalaseema}</td>
      <td class="telugu">${d.uttarandhra}</td>
    </tr>`
    )
    .join("");

  document.getElementById("gems-grid").innerHTML = TELUGU_DATA.literaryGems
    .map(
      (g) => `
    <div class="gem-card">
      <div class="title-row">
        <div class="gem-quote">“${g.quote}”</div>
        <button class="icon-btn" data-speak="${g.quote}" title="Pronounce quote">${ICON_AUDIO}</button>
      </div>
      <div class="gem-roman">${g.roman}</div>
      <div style="font-size:0.9rem; color:var(--ink-soft); margin-bottom:0.45rem;">${g.meaning}</div>
      <div style="font-size:0.74rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--muted);">${g.author} &middot; ${g.era}</div>
    </div>`
    )
    .join("");

  // Numbers
  document.getElementById("numbers-grid").innerHTML = TELUGU_DATA.numbers
    .map(
      (n) => `
    <div class="number-card" data-speak="${n.word}">
      <div><span class="num-te">${n.teluguDigit}</span><span class="num-en">${n.digit}</span></div>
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

  function updateQuizScore() {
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
      quizPrompt.textContent = `Assessment complete — ${quizScore} of ${total} correct.`;
      quizOptions.innerHTML = `<div style="padding:1.2rem; background:var(--bg-subtle); border:1px solid var(--line); font-size:0.9rem;">Select Restart to repeat the assessment.</div>`;
      quizCounter.textContent = "Complete";
      quizProgressFill.style.width = "100%";
      return;
    }
    const q = TELUGU_DATA.quizQuestions[quizIdx];
    quizCounter.textContent = `Question ${quizIdx + 1} of ${total}`;
    quizPrompt.textContent = q.prompt;
    quizOptions.innerHTML = q.options.map((opt, idx) => `<button class="quiz-option" data-opt-idx="${idx}">${opt}</button>`).join("");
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
      quizNote.textContent = "Correct — " + q.note;
    } else {
      quizNote.textContent = q.note;
    }
    quizNote.style.display = "block";
    quizNext.disabled = false;
    updateQuizScore();
  });
  quizNext.addEventListener("click", () => {
    quizIdx++;
    renderQuizQuestion();
  });
  document.getElementById("quiz-restart").addEventListener("click", () => {
    quizIdx = 0;
    quizScore = 0;
    quizAnswered = 0;
    updateQuizScore();
    renderQuizQuestion();
  });
  updateQuizScore();
  renderQuizQuestion();

  // Calligraphy Tracing Pad
  const traceCanvas = document.getElementById("tracing-canvas");
  const traceCtx = traceCanvas.getContext("2d");
  const traceList = document.getElementById("trace-letter-list");
  const traceLabel = document.getElementById("trace-label-display");

  traceList.innerHTML = TELUGU_DATA.tracingLetters
    .map((item, idx) => `<button class="trace-letter-btn ${idx === 0 ? "active" : ""}" data-trace-idx="${idx}">${item.letter}</button>`)
    .join("");

  function drawTraceGuide() {
    const item = TELUGU_DATA.tracingLetters[currentTraceIdx];
    traceCtx.clearRect(0, 0, traceCanvas.width, traceCanvas.height);
    traceCtx.strokeStyle = "rgba(26,21,18,0.1)";
    traceCtx.lineWidth = 1;
    traceCtx.setLineDash([6, 6]);
    [90, 180, 270].forEach((y) => {
      traceCtx.beginPath();
      traceCtx.moveTo(0, y);
      traceCtx.lineTo(traceCanvas.width, y);
      traceCtx.stroke();
    });
    traceCtx.setLineDash([]);
    traceCtx.fillStyle = "rgba(123,30,25,0.12)";
    traceCtx.font = "500 230px 'Noto Serif Telugu', 'Nirmala UI', serif";
    traceCtx.textAlign = "center";
    traceCtx.textBaseline = "middle";
    traceCtx.fillText(item.letter, traceCanvas.width / 2, traceCanvas.height / 2 + 10);
    traceLabel.textContent = `Practicing: ${item.letter} — ${item.label}`;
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
    traceCtx.strokeStyle = "#7b1e19";
    traceCtx.lineWidth = 10;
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
  traceCanvas.addEventListener("mousedown", startTrace);
  traceCanvas.addEventListener("mousemove", moveTrace);
  window.addEventListener("mouseup", () => (isTracing = false));
  traceCanvas.addEventListener("touchstart", startTrace, { passive: true });
  traceCanvas.addEventListener("touchmove", moveTrace, { passive: false });
  traceCanvas.addEventListener("touchend", () => (isTracing = false));
  drawTraceGuide();

  // Re-observe dynamically injected reveal cards
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));
})();
