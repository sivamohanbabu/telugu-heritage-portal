/* ==========================================================================
   Telugu Vaibhavam — Edge-TTS Friendly Audio Engine (window.EdgeTTSPlayer)
   3-Tier playback:
     1) Pre-generated bundled MP3s (AUDIO_MAP) when using default Shruti @ 0%
     2) Live Local Edge-TTS API (/api/tts) — ShrutiNeural / MohanNeural + rate/pitch + cache
     3) Browser Web Speech API — prefers Microsoft Edge Online Natural Telugu voices
   Also exposes sanitizer, sentence chunker, pause/resume/stop, queue playback,
   active sentence callbacks, and direct MP3 download.
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "telugu_edge_tts_prefs_v1";

  const DEFAULT_PREFS = {
    voice: "te-IN-ShrutiNeural",
    rate: "+0%",
    pitch: "+0Hz",
    autoSpeak: true,
    chunkPlayback: false,
    stripLatinParens: true,
  };

  const VOICES = [
    { id: "te-IN-ShrutiNeural", label: "శ్రుతి (Shruti · Female)", short: "Shruti" },
    { id: "te-IN-MohanNeural", label: "మోహన్ (Mohan · Male)", short: "Mohan" },
  ];

  const ABBREVIATIONS = [
    [/\bAP\b/g, "ఆంధ్రప్రదేశ్"],
    [/\bTS\b/g, "తెలంగాణ"],
    [/\bUNESCO\b/g, "యునెస్కో"],
    [/\bUNWTO\b/g, "యుఎన్‌డబ్ల్యూటీఓ"],
    [/\bLMS\b/g, "ఎల్ ఎమ్ ఎస్"],
    [/\bPPT\b/g, "పీపీటీ"],
    [/\bTTS\b/g, "టీటీఎస్"],
    [/\bRAG\b/g, "రాగ్"],
    [/\bSOV\b/g, "కర్త కర్మ క్రియ"],
    [/\bGI\b/g, "భౌగోళిక సూచిక"],
    [/\bBCE\b/g, "క్రీస్తు పూర్వం"],
    [/\bCE\b/g, "క్రీస్తు శకం"],
    [/\bDr\./g, "డాక్టర్"],
    [/\bMr\./g, "శ్రీ"],
    [/\bMrs\./g, "శ్రీమతి"],
    [/\bMs\./g, "శ్రీమతి"],
    [/\be\.g\./gi, "ఉదాహరణకు"],
    [/\bi\.e\./gi, "అనగా"],
    [/\betc\./gi, "మొదలైనవి"],
    [/\s*&\s*/g, " మరియు "],
    [/%/g, " శాతం "],
    [/\s*[—–]\s*/g, ", "],
  ];

  function loadPrefs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PREFS, ...(parsed || {}) };
    } catch (_) {
      return { ...DEFAULT_PREFS };
    }
  }

  function savePrefs(p) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
    } catch (_) {}
  }

  let prefs = loadPrefs();
  let serverOnline = null; // null=unknown, true/false
  let serverInfo = null;
  let currentAudio = null;
  let currentUtterance = null;
  let isPaused = false;
  let stopRequested = false;
  let activeBtn = null;
  let activeListeners = new Set();
  let playbackId = 0;

  // Browser memory cache for /api/tts audio URLs
  const urlCache = new Map();

  function emitState(state) {
    activeListeners.forEach((fn) => {
      try {
        fn(state);
      } catch (_) {}
    });
  }

  function sanitizeForEdgeTTS(text, stripLatinParens) {
    const shouldStrip =
      typeof stripLatinParens === "boolean" ? stripLatinParens : prefs.stripLatinParens;
    if (!text) return "";
    let s = String(text);
    // Strip HTML tags, URLs, emojis
    s = s.replace(/<[^>]+>/g, " ");
    s = s.replace(/https?:\/\/\S+/g, " ");
    s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F1E6}-\u{1F1FF}]+/gu, " ");
    s = s.replace(/^\s*[•●▪◦\-*]+\s*/gm, "");
    if (shouldStrip && /[\u0C00-\u0C7F]/.test(s)) {
      s = s.replace(/\(([A-Za-z0-9\s.,'’“”"\/_\-+=:;!?āīūēōṛṣṇṭḍḷṁḥśṅ]+)\)/g, " ");
    }
    s = s.replace(/॥/g, ". ").replace(/।/g, ". ");
    s = s.replace(/[“”]/g, " ").replace(/‘/g, " ").replace(/’/g, "'");
    s = s.replace(/[·•]/g, ", ");
    for (const [re, rep] of ABBREVIATIONS) {
      s = s.replace(re, rep);
    }
    s = s.replace(/[`*_~#>|\[\]]+/g, " ");
    s = s.replace(/\.{2,}/g, ".");
    s = s.replace(/\s*,\s*,+/g, ", ");
    s = s.replace(/\s+([,.!?;:])/g, "$1");
    s = s.replace(/([,.!?;:])(?=[^\s0-9])/g, "$1 ");
    s = s.replace(/\s+/g, " ").trim();
    return s;
  }

  function chunkText(text, maxChars = 190) {
    const clean = sanitizeForEdgeTTS(text);
    if (!clean) return [];
    const parts = clean
      .split(/(?<=[.!?।॥;])\s+|\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const chunks = [];
    let current = "";
    for (const part of parts) {
      if (part.length > maxChars) {
        const sub = part
          .split(/(?<=,)\s+/)
          .map((x) => x.trim())
          .filter(Boolean);
        for (const sp of sub) {
          if ((current + " " + sp).trim().length <= maxChars) {
            current = (current + " " + sp).trim();
          } else {
            if (current) chunks.push(current);
            current = sp;
          }
        }
      } else if ((current + " " + part).trim().length <= maxChars) {
        current = (current + " " + part).trim();
      } else {
        if (current) chunks.push(current);
        current = part;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  function rateToNumber(rateStr) {
    const m = String(rateStr || "+0%").match(/^([+-]?\d+)%$/);
    const pct = m ? parseInt(m[1], 10) : 0;
    return Math.max(0.5, Math.min(1.6, 1 + pct / 100));
  }

  async function checkServerHealth(force = false) {
    if (!force && serverOnline !== null && serverInfo) {
      return { online: serverOnline, info: serverInfo };
    }
    if (location.protocol === "file:") {
      serverOnline = false;
      serverInfo = null;
      emitState({ type: "health", online: false, info: null });
      return { online: false, info: null };
    }
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch("/api/health", { signal: ctrl.signal, cache: "no-store" });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        serverOnline = Boolean(data.ok && data.edge_tts_available);
        serverInfo = data;
      } else {
        serverOnline = false;
        serverInfo = null;
      }
    } catch (_) {
      serverOnline = false;
      serverInfo = null;
    }
    emitState({ type: "health", online: serverOnline, info: serverInfo });
    return { online: serverOnline, info: serverInfo };
  }

  function clearActiveBtn() {
    if (activeBtn) {
      activeBtn.classList.remove("speaking");
      activeBtn = null;
    }
  }

  function stop() {
    stopRequested = true;
    isPaused = false;
    playbackId += 1;
    if (currentAudio) {
      try {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      } catch (_) {}
      currentAudio = null;
    }
    if ("speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {}
    }
    currentUtterance = null;
    clearActiveBtn();
    emitState({ type: "stopped" });
  }

  function togglePause() {
    if (currentAudio) {
      if (currentAudio.paused) {
        currentAudio.play().catch(() => {});
        isPaused = false;
        emitState({ type: "resumed" });
      } else {
        currentAudio.pause();
        isPaused = true;
        emitState({ type: "paused" });
      }
      return isPaused;
    }
    if ("speechSynthesis" in window && window.speechSynthesis.speaking) {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
        isPaused = false;
        emitState({ type: "resumed" });
      } else {
        window.speechSynthesis.pause();
        isPaused = true;
        emitState({ type: "paused" });
      }
      return isPaused;
    }
    return false;
  }

  function findBestBrowserTeluguVoice(preferredEdgeVoiceId) {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const teVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("te"));
    if (!teVoices.length) return null;
    const wantMale = String(preferredEdgeVoiceId || "").toLowerCase().includes("mohan");
    // Prefer Microsoft Edge Natural Online Telugu voices!
    const exact = teVoices.find((v) =>
      wantMale ? /mohan/i.test(v.name) : /shruti/i.test(v.name)
    );
    if (exact) return exact;
    const natural = teVoices.find((v) => /natural|online|microsoft/i.test(v.name));
    return natural || teVoices[0];
  }

  async function requestEdgeTtsApi(cleanText, opts) {
    const voice = opts.voice || prefs.voice;
    const rate = opts.rate || prefs.rate;
    const pitch = opts.pitch || prefs.pitch;
    const key = `${voice}|${rate}|${pitch}|${cleanText}`;
    if (urlCache.has(key)) {
      return urlCache.get(key);
    }
    const res = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: cleanText,
        voice,
        rate,
        pitch,
        strip_latin_parens: false, // already sanitized
        boundary: "SentenceBoundary",
      }),
    });
    if (!res.ok) {
      throw new Error(`Edge-TTS API HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data.ok || !data.audio_url) {
      throw new Error(data.error || "Invalid Edge-TTS API response");
    }
    urlCache.set(key, data);
    return data;
  }

  function playUrl(audioUrl, runId, onBoundaryText, boundaries) {
    return new Promise((resolve, reject) => {
      if (runId !== playbackId || stopRequested) {
        resolve("cancelled");
        return;
      }
      const audio = new Audio(audioUrl);
      currentAudio = audio;
      let lastSentIdx = -1;

      audio.ontimeupdate = () => {
        if (!boundaries || !boundaries.length || !onBoundaryText) return;
        const ms = audio.currentTime * 1000;
        let activeIdx = -1;
        for (let i = 0; i < boundaries.length; i++) {
          if (ms >= boundaries[i].offset_ms - 60) {
            activeIdx = i;
          }
        }
        if (activeIdx !== -1 && activeIdx !== lastSentIdx) {
          lastSentIdx = activeIdx;
          onBoundaryText(boundaries[activeIdx].text || "", activeIdx, boundaries.length);
        }
      };

      audio.onended = () => {
        if (currentAudio === audio) currentAudio = null;
        resolve("ended");
      };
      audio.onerror = () => {
        if (currentAudio === audio) currentAudio = null;
        reject(new Error("Audio element error"));
      };
      audio.play().catch((err) => {
        if (currentAudio === audio) currentAudio = null;
        reject(err);
      });
    });
  }

  function speakBrowserFallback(cleanText, opts, runId) {
    return new Promise((resolve) => {
      if (runId !== playbackId || stopRequested) {
        resolve("cancelled");
        return;
      }
      if (!("speechSynthesis" in window)) {
        resolve("unavailable");
        return;
      }
      const voiceObj = findBestBrowserTeluguVoice(opts.voice || prefs.voice);
      if (!voiceObj) {
        resolve("no-voice");
        return;
      }
      const utter = new SpeechSynthesisUtterance(cleanText);
      currentUtterance = utter;
      utter.lang = "te-IN";
      utter.voice = voiceObj;
      utter.rate = rateToNumber(opts.rate || prefs.rate);
      utter.onend = () => {
        if (currentUtterance === utter) currentUtterance = null;
        resolve("ended");
      };
      utter.onerror = () => {
        if (currentUtterance === utter) currentUtterance = null;
        resolve("error");
      };
      window.speechSynthesis.speak(utter);
    });
  }

  async function speak(text, opts = {}) {
    const rawText = String(text || "").trim();
    if (!rawText) return { ok: false, reason: "empty" };

    stop();
    stopRequested = false;
    const runId = ++playbackId;

    const voice = opts.voice || prefs.voice;
    const rate = opts.rate || prefs.rate;
    const pitch = opts.pitch || prefs.pitch;
    const triggerBtn = opts.triggerBtn || null;
    const onSentence = typeof opts.onSentence === "function" ? opts.onSentence : null;
    const useChunking = typeof opts.chunkPlayback === "boolean" ? opts.chunkPlayback : prefs.chunkPlayback;

    if (triggerBtn) {
      activeBtn = triggerBtn;
      triggerBtn.classList.add("speaking");
    }

    const cleanText = sanitizeForEdgeTTS(rawText, opts.stripLatinParens);
    if (!cleanText) {
      clearActiveBtn();
      return { ok: false, reason: "empty-after-sanitize" };
    }

    emitState({
      type: "loading",
      text: cleanText,
      voice,
      rate,
      pitch,
      source: "resolving",
    });

    // Tier 1: Bundled pre-generated MP3 when using exact default Shruti @ +0% & +0Hz
    const bundledUrl =
      typeof AUDIO_MAP !== "undefined" &&
      voice === "te-IN-ShrutiNeural" &&
      rate === "+0%" &&
      pitch === "+0Hz"
        ? AUDIO_MAP[rawText] || AUDIO_MAP[cleanText]
        : null;

    if (bundledUrl) {
      emitState({ type: "playing", source: "bundled", voice, rate, pitch, audioUrl: bundledUrl, text: cleanText });
      try {
        await playUrl(bundledUrl, runId);
        if (runId === playbackId) {
          clearActiveBtn();
          emitState({ type: "ended", source: "bundled" });
        }
        return { ok: true, source: "bundled", audioUrl: bundledUrl, cleanText };
      } catch (_) {
        // fall through to live Edge-TTS
      }
    }

    // Tier 2: Live Local Edge-TTS Server (/api/tts)
    const health = await checkServerHealth(false);
    if (health.online && runId === playbackId && !stopRequested) {
      const pieces = useChunking ? chunkText(cleanText, 180) : [cleanText];
      try {
        let lastUrl = null;
        let lastDownloadUrl = null;
        for (let i = 0; i < pieces.length; i++) {
          if (runId !== playbackId || stopRequested) break;
          if (onSentence && useChunking) {
            onSentence(pieces[i], i, pieces.length);
          }
          const data = await requestEdgeTtsApi(pieces[i], { voice, rate, pitch });
          if (runId !== playbackId || stopRequested) break;
          lastUrl = data.audio_url;
          lastDownloadUrl = data.download_url;
          emitState({
            type: "playing",
            source: data.cached ? "edge-tts-cache" : "edge-tts-live",
            voice,
            rate,
            pitch,
            audioUrl: data.audio_url,
            downloadUrl: data.download_url,
            text: pieces[i],
            chunkIndex: i,
            chunkTotal: pieces.length,
          });
          await playUrl(
            data.audio_url,
            runId,
            !useChunking ? onSentence : null,
            !useChunking ? data.boundaries : null
          );
        }
        if (runId === playbackId) {
          clearActiveBtn();
          emitState({ type: "ended", source: "edge-tts" });
        }
        return { ok: true, source: "edge-tts", audioUrl: lastUrl, downloadUrl: lastDownloadUrl, cleanText };
      } catch (err) {
        console.warn("Live Edge-TTS failed, trying browser Web Speech fallback:", err);
      }
    }

    // Tier 3: Browser Web Speech API (prefers Microsoft Edge Natural Telugu voices)
    if (runId === playbackId && !stopRequested) {
      emitState({ type: "playing", source: "browser-tts", voice, rate, pitch, text: cleanText });
      if (onSentence) onSentence(cleanText, 0, 1);
      const status = await speakBrowserFallback(cleanText, { voice, rate }, runId);
      if (runId === playbackId) {
        clearActiveBtn();
        if (status === "ended") {
          emitState({ type: "ended", source: "browser-tts" });
          return { ok: true, source: "browser-tts", cleanText };
        }
        emitState({ type: "error", reason: status });
        return { ok: false, reason: status, cleanText };
      }
    }

    return { ok: false, reason: "cancelled" };
  }

  async function downloadMp3(text, opts = {}) {
    const cleanText = sanitizeForEdgeTTS(text, opts.stripLatinParens);
    if (!cleanText) return { ok: false, error: "No speakable text" };
    const voice = opts.voice || prefs.voice;
    const rate = opts.rate || prefs.rate;
    const pitch = opts.pitch || prefs.pitch;

    // If exact bundled file exists
    const bundledUrl =
      typeof AUDIO_MAP !== "undefined" &&
      voice === "te-IN-ShrutiNeural" &&
      rate === "+0%" &&
      pitch === "+0Hz"
        ? AUDIO_MAP[String(text || "").trim()] || AUDIO_MAP[cleanText]
        : null;

    if (bundledUrl) {
      const a = document.createElement("a");
      a.href = bundledUrl;
      a.download = "telugu-vaibhavam-audio.mp3";
      document.body.appendChild(a);
      a.click();
      a.remove();
      return { ok: true, url: bundledUrl };
    }

    const health = await checkServerHealth(false);
    if (!health.online) {
      return { ok: false, error: "Local Edge-TTS server offline. Run server.py to export MP3." };
    }
    const dlUrl = `/api/tts/stream?text=${encodeURIComponent(cleanText)}&voice=${encodeURIComponent(voice)}&rate=${encodeURIComponent(rate)}&pitch=${encodeURIComponent(pitch)}&download=1`;
    const a = document.createElement("a");
    a.href = dlUrl;
    a.download = "telugu-vaibhavam-edge-tts.mp3";
    document.body.appendChild(a);
    a.click();
    a.remove();
    return { ok: true, url: dlUrl };
  }

  function setPrefs(patch) {
    prefs = { ...prefs, ...(patch || {}) };
    savePrefs(prefs);
    emitState({ type: "prefs", prefs: { ...prefs } });
    return { ...prefs };
  }

  function getPrefs() {
    return { ...prefs };
  }

  function onState(fn) {
    if (typeof fn === "function") activeListeners.add(fn);
    return () => activeListeners.delete(fn);
  }

  // Expose API globally
  window.EdgeTTSPlayer = {
    VOICES,
    getPrefs,
    setPrefs,
    sanitizeForEdgeTTS,
    chunkText,
    checkServerHealth,
    getServerStatus: () => ({ online: serverOnline, info: serverInfo }),
    findBestBrowserTeluguVoice,
    speak,
    stop,
    togglePause,
    downloadMp3,
    onState,
    isSpeaking: () => Boolean(currentAudio || (window.speechSynthesis && window.speechSynthesis.speaking)),
  };

  // Preload browser voices & probe local Edge-TTS server lazily
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
  }
  setTimeout(() => checkServerHealth(true), 250);
})();
