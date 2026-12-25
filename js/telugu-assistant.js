/* ==========================================================================
   Telugu Vaibhavam — Multilingual Telugu Assistant & Memory Engine
   NO RAG. Pure conversational assistant with persistent local memory:
     • Remembers user name, preferred UI language, custom facts & saved words
     • Remembers recent context for follow-ups ("slow", "formal", "save that", "repeat")
     • Understands questions in ANY language and gives clear Telugu meaning
       (Polite -అండి / Spoken / Formal + word-by-word breakdown)
     • Produces clean, Edge-TTS-friendly Telugu speech text
   ========================================================================== */

(function () {
  "use strict";

  const MEMORY_KEY = "telugu_assistant_memory_v2";

  const DEFAULT_MEMORY = {
    uiLang: "en",
    userName: "",
    preferredRegister: "polite", // polite | spoken | formal
    learningGoal: "",
    facts: [],        // { id, text, createdAt }
    savedWords: [],   // { id, source, telugu, spoken, formal, roman, note, lang, mastered, createdAt }
    history: [],      // { id, role, text, teluguMeaning, ... }
    lastContext: null // { source, telugu, spoken, formal, roman, note, lang }
  };

  // ------------------------------------------------------------------------
  // 1. Persistent Local Memory Helpers
  // ------------------------------------------------------------------------
  function loadMemory() {
    try {
      const raw = localStorage.getItem(MEMORY_KEY);
      if (!raw) return structuredClone(DEFAULT_MEMORY);
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_MEMORY,
        ...(parsed || {}),
        facts: Array.isArray(parsed?.facts) ? parsed.facts : [],
        savedWords: Array.isArray(parsed?.savedWords) ? parsed.savedWords : [],
        history: Array.isArray(parsed?.history) ? parsed.history.slice(-40) : [],
      };
    } catch (_) {
      return {
        uiLang: "en",
        userName: "",
        preferredRegister: "polite",
        learningGoal: "",
        facts: [],
        savedWords: [],
        history: [],
        lastContext: null,
      };
    }
  }

  let memory = loadMemory();

  function saveMemory() {
    try {
      memory.history = memory.history.slice(-40);
      localStorage.setItem(MEMORY_KEY, JSON.stringify(memory));
    } catch (_) {}
  }

  function updateMemory(patch) {
    memory = { ...memory, ...(patch || {}) };
    saveMemory();
    return memory;
  }

  function addFact(text) {
    const clean = String(text || "").trim();
    if (!clean) return null;
    const item = { id: `f_${Date.now()}_${Math.floor(Math.random() * 999)}`, text: clean, createdAt: new Date().toISOString() };
    memory.facts = [item, ...memory.facts.filter((f) => f.text.toLowerCase() !== clean.toLowerCase())].slice(0, 50);
    saveMemory();
    return item;
  }

  function deleteFact(id) {
    memory.facts = memory.facts.filter((f) => f.id !== id);
    saveMemory();
  }

  function saveWord(entry) {
    if (!entry || !entry.telugu) return null;
    const key = String(entry.telugu).trim();
    const existing = memory.savedWords.find((w) => w.telugu === key);
    if (existing) return existing;
    const item = {
      id: `w_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      source: String(entry.source || "").trim(),
      telugu: key,
      spoken: String(entry.spoken || key).trim(),
      formal: String(entry.formal || key).trim(),
      roman: String(entry.roman || "").trim(),
      note: String(entry.note || "").trim(),
      lang: String(entry.lang || "en"),
      mastered: false,
      createdAt: new Date().toISOString(),
    };
    memory.savedWords = [item, ...memory.savedWords].slice(0, 200);
    saveMemory();
    return item;
  }

  function toggleWordMastered(id) {
    const item = memory.savedWords.find((w) => w.id === id);
    if (item) {
      item.mastered = !item.mastered;
      saveMemory();
    }
    return item;
  }

  function deleteWord(id) {
    memory.savedWords = memory.savedWords.filter((w) => w.id !== id);
    saveMemory();
  }

  function clearHistory() {
    memory.history = [];
    memory.lastContext = null;
    saveMemory();
  }

  function clearAllMemory() {
    const keepLang = memory.uiLang;
    memory = {
      uiLang: keepLang,
      userName: "",
      preferredRegister: "polite",
      learningGoal: "",
      facts: [],
      savedWords: [],
      history: [],
      lastContext: null,
    };
    saveMemory();
  }

  // ------------------------------------------------------------------------
  // 2. Multilingual Language & Script Detection
  // ------------------------------------------------------------------------
  const SCRIPT_TESTS = [
    { code: "te", name: "Telugu", native: "తెలుగు", re: /[\u0C00-\u0C7F]/g },
    { code: "hi", name: "Hindi", native: "हिन्दी", re: /[\u0900-\u097F]/g },
    { code: "ta", name: "Tamil", native: "தமிழ்", re: /[\u0B80-\u0BFF]/g },
    { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", re: /[\u0C80-\u0CFF]/g },
    { code: "ml", name: "Malayalam", native: "മലയാളം", re: /[\u0D00-\u0D7F]/g },
    { code: "bn", name: "Bengali", native: "বাংলা", re: /[\u0980-\u09FF]/g },
    { code: "gu", name: "Gujarati", native: "ગુજરાતી", re: /[\u0A80-\u0AFF]/g },
    { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", re: /[\u0A00-\u0A7F]/g },
    { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", re: /[\u0B00-\u0B7F]/g },
    { code: "ur", name: "Urdu", native: "اردو", re: /[\u0600-\u06FF]/g },
    { code: "ja", name: "Japanese", native: "日本語", re: /[\u3040-\u30FF]/g },
    { code: "ko", name: "Korean", native: "한국어", re: /[\uAC00-\uD7AF]/g },
    { code: "zh", name: "Chinese", native: "中文", re: /[\u4E00-\u9FFF]/g },
  ];

  const BRAHMIC_BASES = {
    hi: 0x0900,
    bn: 0x0980,
    pa: 0x0A00,
    gu: 0x0A80,
    or: 0x0B00,
    ta: 0x0B80,
    kn: 0x0C80,
    ml: 0x0D00,
  };

  function indicToTeluguBridge(str, scriptCode) {
    const base = BRAHMIC_BASES[scriptCode];
    if (!base) return "";
    let out = "";
    for (const ch of str) {
      const cp = ch.codePointAt(0);
      if (cp >= base && cp <= base + 0x7f) {
        const offset = cp - base;
        if (offset >= 0x02 && offset <= 0x4d) {
          out += String.fromCodePoint(0x0c00 + offset);
        } else {
          out += ch;
        }
      } else {
        out += ch;
      }
    }
    return out;
  }

  function detectLanguage(text) {
    const s = String(text || "").trim();
    if (!s) return { code: "en", name: "English", native: "English", script: "en" };

    let best = null;
    let bestCount = 0;
    for (const t of SCRIPT_TESTS) {
      const m = s.match(t.re);
      const count = m ? m.length : 0;
      if (count > bestCount) {
        bestCount = count;
        best = t;
      }
    }

    if (best && bestCount >= 1) {
      if (best.code === "hi") {
        if (/(आहे|काय|माझं|तुम्ही|मला|कसं|पुस्तक)/.test(s)) {
          return { code: "mr", name: "Marathi", native: "मराठी", script: "hi" };
        }
        return { code: "hi", name: "Hindi", native: "हिन्दी", script: "hi" };
      }
      return { code: best.code, name: best.name, native: best.native, script: best.code };
    }

    const low = s.toLowerCase();
    if (/\b(ela|unnavu|unnaru|cheppu|cheppandi|emiti|enti|bagunnava|bagunnara|nenu|meeru|manam|telugulo|emantaru|ekkada|enduku|dhanyavadalu|namaskaram|bagundi|avunu|kavali)\b/.test(low)) {
      return { code: "te", name: "Tenglish", native: "తెలుగు (Roman)", script: "en" };
    }
    if (/\b(kaise|kya|kahan|kaha|kab|kyun|aap|mera|meri|hum|hai|hain|hoon|batao|namaste|dhanyavaad|shukriya|hindi)\b/.test(low)) {
      return { code: "hi", name: "Hinglish", native: "हिन्दी (Roman)", script: "en" };
    }
    if (/\b(vanakkam|eppadi|enga|enna|sollunga|tamizh|nandri)\b/.test(low)) {
      return { code: "ta", name: "Tanglish", native: "தமிழ் (Roman)", script: "en" };
    }
    if (/\b(hegiddira|yelli|yenu|heli|kannada|dhanyavada|namaskara)\b/.test(low)) {
      return { code: "kn", name: "Kanglish", native: "ಕನ್ನಡ (Roman)", script: "en" };
    }
    if (/\b(hola|gracias|buenos|como|estas|donde|que|por\s+favor)\b/.test(low)) {
      return { code: "es", name: "Spanish", native: "Español", script: "en" };
    }
    if (/\b(bonjour|merci|comment|allez|vous|s'il\s+vous)\b/.test(low)) {
      return { code: "fr", name: "French", native: "Français", script: "en" };
    }
    if (/\b(hallo|danke|wie\s+geht|guten|bitte)\b/.test(low)) {
      return { code: "de", name: "German", native: "Deutsch", script: "en" };
    }
    return { code: "en", name: "English", native: "English", script: "en" };
  }

  // ------------------------------------------------------------------------
  // 3. Regional Telugu Dialect Vocabulary (All 4 Regions → Standard + English)
  // ------------------------------------------------------------------------
  const REGIONAL_DIALECTS = [
    // Telangana
    { region: "Telangana Telugu", keys: ["ఏం తిన్నవ్", "em tinnav", "em thinnav", "ఏం తిన్నవు"], telugu: "మీరు ఏమి తిన్నారు?", en: "What did you eat / have?", dialects: { telangana: "ఏం తిన్నవ్?", coastal: "ఏం తిన్నావు?", rayalaseema: "ఏం తింటివి?", uttarandhra: "ఏటి తిన్నావు?" }, note: "Signature regional verb endings across all 4 Telugu areas." },
    { region: "Telangana Telugu", keys: ["ఏం నడుస్తుంది", "em nadustundi", "em nadusthundi", "ఏం నడుస్తంది"], telugu: "ఏమి జరుగుతోంది? అంతా బాగుందా?", en: "What's going on? How are things?", dialects: { telangana: "ఏం నడుస్తుంది?", coastal: "ఏం విశేషాలండీ?", rayalaseema: "ఏం సక్కగా ఉన్నావా?", uttarandhra: "ఏటి సంగతులు?" }, note: "Warm Telangana everyday greeting." },
    { region: "Telangana Telugu", keys: ["మస్తు", "మస్తుగుంది", "మస్త్", "mastu", "mastugundi"], telugu: "చాలా బాగుంది / అద్భుతంగా ఉంది!", en: "It is awesome / very good!", dialects: { telangana: "మస్తుగుంది!", coastal: "అదిరిపోయింది!", rayalaseema: "బేష్‌గా ఉంది!", uttarandhra: "భలేగా ఉంది!" }, note: "'మస్తు' (from Urdu/Hyderabadi influence) means super / very good." },
    { region: "Telangana Telugu", keys: ["గిట్ల", "గట్ల", "అట్ల", "gitla", "gatla", "atla"], telugu: "ఇలా / అలా", en: "Like this / Like that", dialects: { telangana: "గిట్ల / గట్ల చెయ్", coastal: "ఇలా / అలా చేయండి", rayalaseema: "ఇట్టా / అట్టా చెయ్యి", uttarandhra: "ఇలాగ / అలాగ చెయ్యి" }, note: "Telangana uses గిట్ల/గట్ల/అట్ల where Coastal uses ఇలా/అలా." },
    { region: "Telangana Telugu", keys: ["లొల్లి", "lolli"], telugu: "గొడవ / గలాటా / అల్లరి", en: "Commotion / argument / noise", dialects: { telangana: "గింత లొల్లి ఎందుకు?", coastal: "ఇంత గొడవ ఎందుకండీ?", rayalaseema: "ఇంత రచ్చ ఎందుకయ్యా?", uttarandhra: "ఏటి ఈ గోల?" }, note: "Very common Telangana colloquial noun." },
    { region: "Telangana Telugu", keys: ["పైసల్", "paisalu", "paisal"], telugu: "డబ్బులు", en: "Money", dialects: { telangana: "పైసల్", coastal: "డబ్బులు", rayalaseema: "రూకలు / డబ్బులు", uttarandhra: "డబ్బులు" }, note: "Everyday Telangana word for money." },
    { region: "Telangana Telugu", keys: ["జాగ", "jaaga", "jaga"], telugu: "స్థలం / చోటు", en: "Place / space", dialects: { telangana: "ఈ జాగ మంచిగుంది.", coastal: "ఈ చోటు బాగుందండీ.", rayalaseema: "ఈ తావు బేష్‌గా ఉంది.", uttarandhra: "ఈ చోటు భలేగా ఉంది." }, note: "From Deccan/Urdu 'jagah' — widely used across Telangana." },
    { region: "Telangana Telugu", keys: ["పోరడు", "పోరి", "poradu", "pori"], telugu: "అబ్బాయి / అమ్మాయి", en: "Boy / Girl", dialects: { telangana: "పోరడు / పోరి", coastal: "అబ్బాయి / అమ్మాయి", rayalaseema: "పిల్లాడు / పిల్ల", uttarandhra: "పిల్లాడు / అమ్మాయి" }, note: "Affectionate Telangana words for young boy/girl." },
    { region: "Telangana Telugu", keys: ["గుంజు", "gunju"], telugu: "లాగు / తీయు", en: "Pull / drag", dialects: { telangana: "గుంజు", coastal: "లాగు", rayalaseema: "లాగు / గుంజు", uttarandhra: "లాగేయ్" }, note: "Telangana verb meaning to pull." },
    { region: "Telangana Telugu", keys: ["ఉల్లిగడ్డ", "ulligadda"], telugu: "ఉల్లిపాయ", en: "Onion", dialects: { telangana: "ఉల్లిగడ్డ", coastal: "ఉల్లిపాయ", rayalaseema: "ఎర్రగడ్డ", uttarandhra: "ఉల్లిపాయ" }, note: "Notice how Telangana says ఉల్లిగడ్డ, Coastal says ఉల్లిపాయ, Rayalaseema says ఎర్రగడ్డ!" },
    { region: "Telangana Telugu", keys: ["పరేషాన్", "pareshan"], telugu: "ఆందోళన / ఇబ్బంది", en: "Worried / troubled", dialects: { telangana: "పరేషాన్ కాకు", coastal: "కంగారు పడకండీ", rayalaseema: "భయపడమాకయ్యా", uttarandhra: "టెన్షన్ పడకు" }, note: "Reassuring expression meaning 'Don't worry'." },
    // Coastal Andhra
    { region: "Coastal Andhra Telugu", keys: ["బాగున్నారండీ", "bagunnarandi"], telugu: "మీరు ఆరోగ్యంగా, సంతోషంగా ఉన్నారా?", en: "Are you doing well? (very polite)", dialects: { telangana: "మంచిగున్నరా?", coastal: "బాగున్నారండీ?", rayalaseema: "సక్కగా ఉన్నారా?", uttarandhra: "బాగున్నారా అండీ?" }, note: "Classic Godavari/Krishna elongated polite '-అండీ' cadence." },
    { region: "Coastal Andhra Telugu", keys: ["అదిరిపోయింది", "adiripoyindi"], telugu: "అత్యంత అద్భుతంగా ఉంది!", en: "It turned out amazing / blew my mind!", dialects: { telangana: "మస్తుగుంది!", coastal: "అదిరిపోయింది!", rayalaseema: "బేష్‌గా ఉంది!", uttarandhra: "భలేగా ఉంది!" }, note: "Signature Coastal Andhra exclamation of praise." },
    { region: "Coastal Andhra Telugu", keys: ["ఏవండీ", "evandi"], telugu: "గౌరవనీయమైన సంబోధన", en: "Excuse me / Polite address (Sir/Ma'am/Spouse)", dialects: { telangana: "ఏమండీ / అన్నా", coastal: "ఏవండీ", rayalaseema: "ఏమయ్యా / అండీ", uttarandhra: "ఏవండీ" }, note: "Gentle, respectful Coastal Andhra attention-getter." },
    // Rayalaseema
    { region: "Rayalaseema Telugu", keys: ["ఏం తింటివి", "em tintivi", "ఏం తింటిరా"], telugu: "మీరు ఏమి తిన్నారు?", en: "What did you eat? (Rayalaseema style)", dialects: { telangana: "ఏం తిన్నవ్?", coastal: "ఏం తిన్నావు?", rayalaseema: "ఏం తింటివి?", uttarandhra: "ఏటి తిన్నావు?" }, note: "Classical '-తివి' past tense preserved warmly in Rayalaseema!" },
    { region: "Rayalaseema Telugu", keys: ["సక్కగా ఉన్నావా", "sakkaga unnava", "ఏం సక్కగా ఉన్నావా"], telugu: "మీరు బాగున్నారా?", en: "Are you doing fine?", dialects: { telangana: "మంచిగున్నవా?", coastal: "బాగున్నావా?", rayalaseema: "ఏం సక్కగా ఉన్నావా?", uttarandhra: "ఎలా ఉన్నావు?" }, note: "Warm Rayalaseema greeting ('సక్కగా' = nicely/well)." },
    { region: "Rayalaseema Telugu", keys: ["బేష్", "బేష్‌గా", "besh", "beshga"], telugu: "చాలా బాగుంది / శభాష్!", en: "Splendid / Excellent!", dialects: { telangana: "మస్తు!", coastal: "అదిరిపోయింది!", rayalaseema: "బేష్‌గా ఉంది!", uttarandhra: "భలేగా ఉంది!" }, note: "Classic Rayalaseema word of appreciation." },
    { region: "Rayalaseema Telugu", keys: ["వస్తానప్పా", "vastanappa", "సెప్పేదేమిటి", "seppedemiti"], telugu: "నేను వస్తాను / చెప్పేది ఏమిటి?", en: "I will come / What is there to tell?", dialects: { telangana: "వస్తాను బై / ఏం చెప్తావ్", coastal: "వస్తానండీ / చెప్పండి", rayalaseema: "వస్తానప్పా / సెప్పేదేమిటి", uttarandhra: "వచ్చేస్తాను / ఏటి చెప్తావు" }, note: "Affectionate '-అప్పా' / '-అయ్యా' endings in Rayalaseema." },
    // Uttarandhra
    { region: "Uttarandhra Telugu", keys: ["ఏటి", "ఏటి సంగతులు", "eti", "yeti"], telugu: "ఏమిటి?", en: "What? / What's up?", dialects: { telangana: "ఏంది?", coastal: "ఏమిటి?", rayalaseema: "ఏమిటయ్యా?", uttarandhra: "ఏటి?" }, note: "Signature Uttarandhra interrogative ('ఏటి?' = What?)." },
    { region: "Uttarandhra Telugu", keys: ["భలేగా", "bhalega", "మాంచి", "manchi"], telugu: "చాలా బాగుంది / మంచి", en: "Wonderful / Very good", dialects: { telangana: "మస్తుగుంది", coastal: "బాగుంది", rayalaseema: "బేష్‌గా ఉంది", uttarandhra: "భలేగా ఉంది / మాంచిది" }, note: "Sweet coastal rhythm characteristic of Vizag, Vizianagaram & Srikakulam." },
  ];

  // ------------------------------------------------------------------------
  // 4. Rich Multilingual Phrasebook & Word-by-Word Lexicon → Telugu Meaning
  // ------------------------------------------------------------------------
  const PHRASES = [
    { match: ["what you had", "what did you have", "what did you eat", "what have you eaten", "what did u eat", "what u had", "आपने क्या खाया", "क्या खाया", "என்ன சாப்பிட்டீர்கள்", "என்ன சாப்பிட்ட", "ಏನು ತಿಂದಿರಿ", "నీవు ఏం తిన్నావు", "మీరు ఏం తిన్నారు", "ఏం తిన్నావు", "ఏం తిన్నారు", "em tinnav", "em tinnaru", "kya khaya"], polite: "మీరు ఏమి తిన్నారు అండి?", spoken: "ఏం తిన్నావు?", formal: "తమరు ఏమి భుజించితిరి?", roman: "Mīru ēmi tinnāru aṇḍi?", en: "What did you eat / have?", dialects: { telangana: "ఏం తిన్నవ్?", coastal: "ఏం తిన్నావు?", rayalaseema: "ఏం తింటివి?", uttarandhra: "ఏటి తిన్నావు?" }, note: "'ఏమి తిన్నారు?' = What did you have / eat?" },
    { match: ["did you eat", "have you eaten", "had lunch", "had food", "had meal", "did you have lunch", "did you have food", "खाना खाया", "आपने खाना खाया", "తిన్నారా", "తిన్నావా", "tinnara", "tinnava", "சாப்பிட்டீர்களா", "ತಿಂದಿರಾ", "ಭೋಜನ ಆಯಿತಾ"], polite: "మీరు భోజనం చేశారా అండి? తిన్నారా?", spoken: "తిన్నావా? భోజనం చేశావా?", formal: "తమరు భోజనము చేసితిరా?", roman: "Mīru bhōjanaṁ chēśārā aṇḍi? Tinnārā?", en: "Have you eaten / had lunch?", dialects: { telangana: "తిన్నవా? బువ్వ తిన్నవా?", coastal: "భోజనం చేశారా?", rayalaseema: "తింటివా? భోజనం అయిందా?", uttarandhra: "తిన్నావా? భోజనం చేసావా?" }, note: "Warm everyday Telugu greeting meaning 'Have you eaten / had lunch?'" },
    { match: ["had breakfast", "did you have breakfast", "breakfast done", "tiffin done", "tiffin tinnara", "नाश्ता किया", "టిఫిన్ చేశారా", "టిఫిన్ తిన్నారా"], polite: "మీరు టిఫిన్ చేశారా అండి?", spoken: "టిఫిన్ చేశావా?", formal: "తమరు అల్పాహారము స్వీకరించితిరా?", roman: "Mīru ṭiphin chēśārā aṇḍi?", note: "'టిఫిన్' (tiffin) / 'అల్పాహారం' = breakfast." },
    { match: ["had dinner", "did you have dinner", "रात्रि भोजन", "డిన్నర్ చేశారా", "రాత్రి భోజనం చేశారా"], polite: "మీరు రాత్రి భోజనం చేశారా అండి?", spoken: "రాత్రి తిన్నావా?", formal: "తమరు రాత్రి భోజనము చేసితిరా?", roman: "Mīru rātri bhōjanaṁ chēśārā aṇḍi?", note: "Polite question asking if someone had dinner." },
    { match: ["what are you doing", "what r u doing", "em chestunnavu", "em chestunnaru", "em chestunnav", "क्या कर रहे हो", "क्या कर रही हो", "आप क्या कर रहे हैं", "என்ன செய்கிறீர்கள்", "ಏನು ಮಾಡುತ್ತಿದ್ದೀರಿ", "ఏం చేస్తున్నావు", "ఏం చేస్తున్నారు"], polite: "మీరు ఏమి చేస్తున్నారు అండి?", spoken: "ఏం చేస్తున్నావు?", formal: "తమరు ఏమి చేయుచున్నారు?", roman: "Mīru ēmi chēstunnāru aṇḍi?", note: "Common daily conversational question." },
    { match: ["where are you going", "ekkada veltunnavu", "ekkadiki veltunnaru", "कहाँ जा रहे हो", "आप कहाँ जा रहे हैं", "எங்கே போகிறீர்கள்", "ಎಲ್ಲಿಗೆ ಹೋಗುತ್ತಿದ್ದೀರಿ", "ఎక్కడికి వెళ్తున్నారు"], polite: "మీరు ఎక్కడికి వెళ్తున్నారు అండి?", spoken: "ఎక్కడికి వెళ్తున్నావు?", formal: "తమరు ఎచటకు వెళ్ళుచున్నారు?", roman: "Mīru ekkaḍiki veḷtunnāru aṇḍi?", note: "'ఎక్కడికి' = to where." },
    { match: ["when will you come", "epudu vastaru", "eppudu vastavu", "कब आओगे", "कब आएंगे", "எப்போது வருவீர்கள்", "యావగ బర్తిరి", "ఎప్పుడు వస్తారు"], polite: "మీరు ఎప్పుడు వస్తారు అండి?", spoken: "ఎప్పుడు వస్తావు?", formal: "తమరు ఎప్పుడు విచ్చేయుదురు?", roman: "Mīru eppuḍu vastāru aṇḍi?", note: "'ఎప్పుడు' = when." },
    { match: ["how much time", "kitna samay", "how long", "ఎంత సమయం"], polite: "ఎంత సమయం పడుతుంది అండి?", spoken: "ఎంత టైమ్ పడుతుంది?", formal: "ఇందుకు ఎంత సమయము పట్టును?", roman: "Enta samayaṁ paḍutundi aṇḍi?", note: "Asking duration ('how much time')." },
    { match: ["i am going home", "going home", "ghar ja raha hoon", "ghar ja rahi hoon", "ఇంటికి వెళ్తున్నాను"], polite: "నేను ఇంటికి వెళ్తున్నాను అండి.", spoken: "నేను ఇంటికి వెళ్తున్నా.", formal: "నేను గృహమునకు వెళ్ళుచున్నాను.", roman: "Nēnu iṇṭiki veḷtunnānu aṇḍi.", note: "'ఇంటికి' = to home (ఇల్లు + కు/కి)." },
    { match: ["i ate biryani", "ate biryani", "had biryani", "బిర్యానీ తిన్నాను"], polite: "నేను బిర్యానీ తిన్నాను అండి.", spoken: "బిర్యానీ తిన్నాను!", formal: "నేను బిర్యానీ భుజించితిని.", roman: "Nēnu biryānī tinnānu aṇḍi.", note: "Past tense: నేను + object + తిన్నాను (I ate)." },
    { match: ["do you know telugu", "know telugu", "telugu vaccha", "क्या आपको तेलुगु आती है", "తెలుగు తెలుసా", "తెలుగు వచ్చా"], polite: "మీకు తెలుగు తెలుసా అండి?", spoken: "నీకు తెలుగు తెలుసా?", formal: "తమరికి తెలుగు భాష పరిచయమా?", roman: "Mīku Telugu telusā aṇḍi?", note: "'తెలుసా?' = Do you know?" },
    { match: ["why are you late", "you are late", "der kyun hui", "ఎందుకు ఆలస్యం"], polite: "మీరు ఎందుకు ఆలస్యంగా వచ్చారు అండి?", spoken: "ఎందుకు లేట్ అయింది?", formal: "తమరు ఎందుకు విలంబముగా వచ్చితిరి?", roman: "Mīru enduku ālasyaṅgā vacchāru aṇḍi?", note: "'ఆలస్యం' = delay / late." },
    { match: ["who is that", "who is it", "woh kaun hai", "వారు ఎవరు"], polite: "వారు ఎవరు అండి?", spoken: "అది ఎవరు?", formal: "ఆ వ్యక్తి ఎవరు?", roman: "Vāru evaru aṇḍi?", note: "Polite 'వారు' (they/he/she respectfully) + 'ఎవరు' (who)." },
    { match: ["what happened", "kya hua", "em ayindi", "em jarigindi", "ఏమి జరిగింది", "ఏమైంది"], polite: "ఏమి జరిగింది అండి?", spoken: "ఏమైంది?", formal: "ఏమి సంభవించినది?", roman: "Ēmi jarigindi aṇḍi?", note: "Used to ask 'What happened?'" },
    { match: ["nothing much", "nothing", "kuch nahi", "em ledu", "ఏమీ లేదు"], polite: "ఏమీ లేదు అండి, అంతా బాగుంది.", spoken: "ఏం లేదు, అంతా బాగుంది.", formal: "ఏమీ లేదు, అంతా కుశలమే.", roman: "Ēmī lēdu aṇḍi, antā bāgundi.", note: "Friendly casual reply." },
    { match: ["can you help me", "please help me", "help me", "madad", "sahayam", "मदद", "உதவி", "ಸಹಾಯ", "സഹായം", "সাহায্য", "મદદ", "مدد", "సహాయం"], polite: "దయచేసి నాకు సహాయం చేయగలరా అండి?", spoken: "కొంచెం సహాయం చేస్తావా?", formal: "దయతో సహాయము చేయప్రార్థిస్తున్నాను.", roman: "Dayachēsi nāku sahāyaṁ chēyagalārā aṇḍi?", note: "సహాయం = help." },
    { match: ["day 1 summary video", "day 1 video"], polite: "మొదటి రోజు సారాంశం వీడియో (15-రోజుల కార్పొరేట్ స్పోకెన్ తెలుగు పాఠం — నమస్కారం & మర్యాద పదం -అండి).", spoken: "డే 1 వీడియో — నమస్కారం & -అండి పాఠం.", formal: "ప్రథమ దిన సారాంశ దృశ్యపాఠము.", roman: "Day 1 Summary Video (assets/videos/day-1-summary.mp4 · 0:10).", note: "Watch inside the 15-Day LMS section on this portal." },
    { match: ["day 2 summary video", "day 2 video"], polite: "రెండవ రోజు సారాంశం వీడియో (ప్రాంతీయ పరిచయాలు: నా పేరు, నేను, మీరు, మనం).", spoken: "డే 2 వీడియో — పరిచయ వాక్యాలు.", formal: "ద్వితీయ దిన సారాంశ దృశ్యపాఠము.", roman: "Day 2 Summary Video (assets/videos/day-2-summary.mp4).", note: "Watch inside the 15-Day LMS section on this portal." },
    { match: ["15 day corporate spoken telugu", "corporate lms", "15 day lms"], polite: "పదిహేను రోజుల కార్పొరేట్ స్పోకెన్ తెలుగు కోర్సు — ప్రతిరోజూ పదిహేను నుండి ఇరవై నిమిషాల ఆచరణాత్మక శిక్షణ.", spoken: "15 రోజుల ఆఫీస్ తెలుగు కోర్సు.", formal: "పంచదశ దిన వ్యాపార తెలుగు భాషా శిక్షణ.", roman: "15-Day Corporate Spoken Telugu LMS (#corporate-lms).", note: "Includes Day 1 & Day 2 MP4 summary videos, Hindi/English/Telugu slides, quizzes & MP3 clips." },
    { match: ["telugu story", "history of telugu", "story of telugu"], polite: "తెలుగు రెండు వేల నాలుగు వందల ఏళ్ళకు పైగా చరిత్ర కలిగిన ప్రాచీన భాష. శాతవాహనులు, కాకతీయులు, విజయనగర రాజుల వైభవంతో ఎదిగి శాస్త్రీయ భాషగా నిలిచింది.", spoken: "తెలుగు 2,400+ ఏళ్ళ చరిత్ర గల మధుర భాష.", formal: "తెలుగు ప్రాచీన ద్రావిడ శాస్త్రీయ భాష.", roman: "Telugu in a Nutshell (#telugu-story).", note: "Over 96M+ speakers worldwide; Classical Language status since 2008." },
    { match: ["all indian languages switcher", "language switcher", "indian languages"], polite: "అన్ని భారతీయ భాషల స్విచ్చర్ — తెలుగు లిపిని పద్నాలుగు భారతీయ భాషలలో తక్షణం చూడటానికి ఉపయోగపడుతుంది.", spoken: "14 భారతీయ భాషల లిపి మార్పు సదుపాయం.", formal: "బహుభాషా భారతీయ లిపి పరివర్తకము.", roman: "All-Indian-Languages Switcher (14 scripts & UI languages).", note: "Switches script display while keeping native Telugu audio intact." },
    { match: ["hello", "hi", "hey", "namaste", "namaskar", "namaskaram", "vanakkam", "namaskara", "nomoshkar", "salam", "assalamualaikum", "hola", "bonjour", "hallo", "नमस्ते", "नमस्कार", "வணக்கம்", "ನಮಸ್ಕಾರ", "നമസ്കാരം", "নমস্কার", "નમસ્તે", "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ", "ନମସ୍କାର", "سلام", "నమస్కారం", "హలో"], polite: "నమస్కారం అండి!", spoken: "నమస్కారం!", formal: "నమస్కారము! మీకు శుభము కలుగుగాక.", roman: "Namaskāraṁ aṇḍi!", note: "Universal respectful greeting." },
    { match: ["good morning", "suprabhat", "shubhodayam", "सुप्रभात", "காலை வணக்கம்", "ಶುಭೋದಯ", "സുപ്രഭാതം", "শুভ সকাল", "સુપ્રભાત", "શુભ સવાર", "صبح بخیر", "శుభోదయం"], polite: "శుభోదయం అండి!", spoken: "శుభోదయం!", formal: "శుభోదయము. ఈ దినము శుభప్రదము అగుగాక.", roman: "Śubhōdayaṁ aṇḍi!", note: "Morning greeting." },
    { match: ["good afternoon", "शुभ दोपहर", "மதிய வணக்கம்", "ಶುಭ ಮಧ್ಯಾಹ್ನ", "శుభ మధ్యాహ్నం"], polite: "శుభ మధ్యాహ్నం అండి!", spoken: "శుభ మధ్యాహ్నం!", formal: "శుభ మధ్యాహ్నము.", roman: "Śubha madhyāhnaṁ aṇḍi!", note: "Afternoon greeting." },
    { match: ["good evening", "shubh sandhya", "शुभ संध्या", "மாலை வணக்கம்", "ಶುಭ ಸಂಜೆ", "శుభ సాయంత్రం"], polite: "శుభ సాయంత్రం అండి!", spoken: "శుభ సాయంత్రం!", formal: "శుభ సాయంకాలము.", roman: "Śubha sāyantraṁ aṇḍi!", note: "Evening greeting." },
    { match: ["good night", "shubh ratri", "शुभ रात्रि", "இனிய இரவு", "ಶುಭ ರಾತ್ರಿ", "శుభ రాత్రి", "ശുഭ രാത്രി", "শুভ রাত্রি", "شب بخیر"], polite: "శుభ రాత్రి అండి!", spoken: "శుభ రాత్రి!", formal: "శుభ రాత్రి. సుఖనిద్ర కలుగుగాక.", roman: "Śubha rātri aṇḍi!", note: "Good night wish." },
    { match: ["how are you", "how are you doing", "aap kaise hain", "kaise ho", "kaise hain", "eppadi irukeenga", "eppadi irukinga", "hegiddira", "kemon achen", "kem cho", "como estas", "comment allez vous", "कैसे हो", "आप कैसे हैं", "आप कैसी हैं", "கैसे हैं", "எப்படி இருக்கிறீர்கள்", "எப்படி இருக்கீங்க", "ಹೇಗಿದ್ದೀರಾ", "സുഖമാണോ", "কেমন আছেন", "કેમ છો", "ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ", "ଆପଣ କେମିତି ଅଛନ୍ତି", "آپ کیسے ہیں", "ఎలా ఉన్నారు", "బాగున్నారా"], polite: "మీరు ఎలా ఉన్నారు అండి? బాగున్నారా?", spoken: "నువ్వు ఎలా ఉన్నావు? బాగున్నావా?", formal: "మీరు కుశలమా? మీ క్షేమసమాచారములు తెలుపగలరు.", roman: "Mīru elā unnāru aṇḍi? Bāgunnārā?", note: "Polite 'మీరు' + 'ఎలా' (how) + 'ఉన్నారు' (are) + '-అండి'." },
    { match: ["i am fine", "i am good", "i am well", "main theek hoon", "theek hoon", "nalla irukken", "chennagiddene", "मैं ठीक हूँ", "நல்லா இருக்கேன்", "ಚೆನ್ನಾಗಿದ್ದೇನೆ", "ഞാൻ സുഖമാണ്", "আমি ভালো আছি", "હું મજામાં છું", "میں ٹھیک ہوں", "నేను బాగున్నాను"], polite: "నేను చాలా బాగున్నాను అండి. ధన్యవాదాలు!", spoken: "నేను బాగున్నాను!", formal: "నేను కుశలముగా ఉన్నాను. ధన్యవాదములు.", roman: "Nēnu chālā bāgunnānu aṇḍi.", note: "Same ending for both men and women in Telugu." },
    { match: ["thank you", "thanks", "thank you very much", "dhanyavaad", "shukriya", "nandri", "dhanyavada", "gracias", "merci", "danke", "धन्यवाद", "शुक्रिया", "बहुत धन्यवाद", "நன்றி", "ಧನ್ಯವಾದಗಳು", "നന്ദി", "ধন্যবাদ", "આભાર", "ਧੰਨਵਾਦ", "ଧନ୍ୟବାଦ", "شکریہ", "ధన్యవాదాలు"], polite: "చాలా ధన్యవాదాలు అండి!", spoken: "ధన్యవాదాలు!", formal: "మీకు హృదయపూర్వక ధన్యవాదములు.", roman: "Chālā dhanyavādālu aṇḍi!", note: "Warm expression of gratitude." },
    { match: ["sorry", "excuse me", "pardon", "forgive me", "maaf kijiye", "mannikkavum", "kshamisi", "माफ़ कीजिए", "क्षमा करें", "மன்னிக்கவும்", "ಕ್ಷಮಿಸಿ", "ക്ഷമിക്കണം", "ক্ষমা করুন", "માફ કરશો", "معاف کیجیے", "క్షమించండి"], polite: "దయచేసి క్షమించండి అండి.", spoken: "క్షమించండి!", formal: "దయతో మన్నించగలరు.", roman: "Dayachēsi kṣaminchaṇḍi aṇḍi.", note: "Used for both 'sorry' and 'excuse me'." },
    { match: ["please", "kindly", "kripaya", "कृपया", "தயவுசெய்து", "ದಯವಿಟ್ಟು", "ദയവായി", "দয়া করে", "મહેરબાની કરીને", "برائے مہربانی", "దయచేసి"], polite: "దయచేసి", spoken: "దయచేసి", formal: "దయతో", roman: "Dayachēsi", note: "Placed before a polite verb ending in -అండి." },
    { match: ["what is your name", "your name", "aapka naam kya hai", "tumhara naam kya hai", "unga peyar enna", "nimma hesaru yenu", "आपका नाम क्या है", "உங்கள் பெயர் என்ன", "ನಿಮ್ಮ ಹೆಸರು ಏನು", "നിങ്ങളുടെ പേര് എന്താണ്", "আপনার নাম কী", "તમારું નામ શું છે", "آپ کا نام کیا ہے", "మీ పేరు ఏమిటి"], polite: "మీ పేరు ఏమిటి అండి?", spoken: "నీ పేరు ఏంటి?", formal: "తమ శుభనామము ఏమిటో తెలుపగలరా?", roman: "Mī pēru ēmiṭi aṇḍi?", note: "Literally: Your + name + what." },
    { match: ["my name is", "mera naam", "en peyar", "nanna hesaru", "मेरा नाम", "என் பெயர்", "ನನ್ನ ಹೆಸರು", "എന്റെ പേര്", "আমার নাম", "મારું નામ", "میرا نام", "నా పేరు"], polite: "నా పేరు ...", spoken: "నా పేరు ...", formal: "నా నామధేయము ...", roman: "Nā pēru ...", note: "Say 'నా పేరు' followed by your name." },
    { match: ["where is", "kahan hai", "enga irukku", "yelli ide", "कहाँ है", "எங்கே இருக்கிறது", "ಎಲ್ಲಿದೆ", "എവിടെയാണ്", "কোথায়", "ક્યાં છે", "کہاں ہے", "ఎక్కడ ఉంది"], polite: "అది ఎక్కడ ఉంది అండి?", spoken: "అది ఎక్కడ ఉంది?", formal: "ఆ స్థలము ఎచట కలదు?", roman: "Adi ekkaḍa undi aṇḍi?", note: "Put any place name before 'ఎక్కడ ఉంది?'." },
    { match: ["how much", "what is the price", "cost", "kitna hua", "kitne ka hai", "evvalavu", "yeshtu", "कितना हुआ", "कितने का है", "எவ்வளவு", "ಎಷ್ಟು", "എത്രയാണ്", "কত দাম", "કેટલું", "کتنا ہے", "ఎంత"], polite: "దీని ధర ఎంత అండి?", spoken: "ఇది ఎంత?", formal: "దీని మూల్యము ఎంత?", roman: "Dīni dhara enta aṇḍi?", note: "Ask the price of anything politely." },
    { match: ["water", "give me water", "drinking water", "paani", "pani", "thanni", "neeru", "vellam", "पानी", "जल", "தண்ணீர்", "ನೀರು", "വെള്ളം", "জল", "પાણી", "پانی", "నీళ్ళు", "మంచినీళ్ళు"], polite: "దయచేసి మంచినీళ్ళు ఇస్తారా అండి?", spoken: "కొంచెం నీళ్ళు ఇవ్వు.", formal: "దయతో త్రాగునీరు అందించగలరు.", roman: "Dayachēsi manchinīḷḷu istārā aṇḍi?", note: "మంచినీళ్ళు = drinking water." },
    { match: ["food", "i am hungry", "lunch", "dinner", "eat", "khana", "bhookh", "saapadu", "oota", "खाना", "भूख लगी है", "உணவு", "பசிக்கிறது", "ಆಹಾರ", "ಹಸಿವು", "ഭക്ഷണം", "খাবার", "ખોરાક", "کھانا", "భోజనం", "ఆకలి"], polite: "నాకు ఆకలిగా ఉంది అండి. భోజనం కావాలి.", spoken: "నాకు ఆకలి వేస్తుంది, అన్నం తిందాం.", formal: "నాకు క్షుధ కలుగుచున్నది. భోజనము సిద్ధముగా ఉన్నదా?", roman: "Nāku ākaligā undi aṇḍi.", note: "భోజనం = meal, ఆకలి = hunger." },
    { match: ["welcome", "swagat", "swagatam", "स्वागत", "வரவேற்கிறோம்", "ಸ್ವಾಗತ", "സ്വാഗതം", "স্বাগতম", "સ્વાગત", "خوش آمدید", "స్వాగతం"], polite: "మీకు స్వాగతం అండి! దయచేసి లోపలికి రండి.", spoken: "రండి, స్వాగతం!", formal: "తమరికి సుస్వాగతము.", roman: "Mīku svāgataṁ aṇḍi!", note: "Warm Telugu welcome." },
    { match: ["yes", "yeah", "haan", "ji haan", "aama", "haudu", "हाँ", "जी हाँ", "ஆம்", "ಹೌದು", "അതെ", "হ্যাঁ", "હા", "جی ہاں", "అవును"], polite: "అవునండి!", spoken: "అవును!", formal: "అవును, నిజమే.", roman: "Avunaṇḍi!", note: "అవును + అండి = అవునండి (polite yes)." },
    { match: ["no", "nope", "nahi", "illai", "illa", "नहीं", "जी नहीं", "இல்லை", "ಇಲ್ಲ", "ഇല്ല", "না", "ના", "نہیں", "కాదు", "లేదు"], polite: "కాదండి / లేదండి.", spoken: "కాదు / లేదు.", formal: "అది కాదు / అందుబాటులో లేదు.", roman: "Kādaṇḍi / Lēdaṇḍi.", note: "కాదు = not this; లేదు = not available / don't have." },
    { match: ["help", "please help me", "madad", "sahayam", "मदद", "உதவி", "ಸಹಾಯ", "സഹായം", "সাহায্য", "મદદ", "مدد", "సహాయం"], polite: "దయచేసి నాకు సహాయం చేయగలరా అండి?", spoken: "కొంచెం సహాయం చేస్తావా?", formal: "దయతో సహాయము చేయప్రార్థిస్తున్నాను.", roman: "Dayachēsi nāku sahāyaṁ chēyagalārā aṇḍi?", note: "సహాయం = help." },
    { match: ["i understand", "understood", "samajh gaya", "purinjuthu", "artha ayitu", "समझ गया", "புரிந்தது", "ಅರ್ಥವಾಯಿತು", "മനസ്സിലായി", "বুঝেছি", "સમજાઈ ગયું", "سمجھ گیا", "అర్థమైంది"], polite: "అర్థమైంది అండి!", spoken: "అర్థమైంది!", formal: "నాకు అవగతమైనది.", roman: "Arthamaindi aṇḍi!", note: "Clear confirmation." },
    { match: ["i do not understand", "did not understand", "don't understand", "samajh nahi aaya", "puriyala", "artha agilla", "समझ नहीं आया", "புரியவில்லை", "ಅರ್ಥವಾಗಲಿಲ್ಲ", "മനസ്സിലായില്ല", "বুঝতে পারিনি", "سمجھ نہیں آیا", "అర్థం కాలేదు"], polite: "క్షమించండి అండి, నాకు అర్థం కాలేదు. మళ్ళీ నెమ్మదిగా చెప్పగలరా?", spoken: "అర్థం కాలేదు, మళ్ళీ చెప్పు.", formal: "మన్నించగలరు, అది నాకు అవగతము కాలేదు.", roman: "Nāku arthaṁ kālēdu. Maḷḷī nemmadigā cheppagalārā?", note: "Polite learner phrase." },
    { match: ["i love you", "love", "pyaar", "prem", "kaadhal", "preeti", "प्यार", "प्रेम", "காதல்", "ಪ್ರೀತಿ", "സ്നേഹം", "ভালোবাসা", "ప్రేమ"], polite: "నాకు మీరంటే చాలా ఇష్టం / ప్రేమ ఉంది అండి.", spoken: "నేను నిన్ను ప్రేమిస్తున్నాను.", formal: "నా హృదయమున మీయందు అపారమైన ప్రేమ కలదు.", roman: "Nēnu ninnu prēmistunnānu.", note: "ప్రేమ = love, ఇష్టం = like / fondness." },
    { match: ["i want to learn telugu", "teach me telugu", "मुझे तेलुगु सीखनी है", "நான் தெலுங்கு கற்க விரும்புகிறேன்", "ನಾನು ತೆಲುಗು ಕಲಿಯಬೇಕು", "తెలుగు నేర్చుకోవాలి"], polite: "నేను తెలుగు నేర్చుకోవాలనుకుంటున్నాను అండి. దయచేసి నేర్పండి.", spoken: "నేను తెలుగు నేర్చుకోవాలి. నేర్పిస్తావా?", formal: "నేను తెలుగు భాషను అభ్యసించదలచుచున్నాను.", roman: "Nēnu Telugu nērchukōvālanukuṇṭunnānu aṇḍi.", note: "Practice with the portal's Aksharamala and Writing Pad!" },
    { match: ["where is the bathroom", "washroom", "toilet", "शौचालय कहाँ है", "கழிப்பறை எங்கே", "శౌచాలయం"], polite: "వాష్‌రూమ్ ఎక్కడ ఉంది అండి?", spoken: "వాష్‌రూమ్ ఎక్కడ ఉంది?", formal: "శౌచాలయము ఎచట కలదు?", roman: "Vāṣ‌rūm ekkaḍa undi aṇḍi?", note: "Useful travel phrase." },
    { match: ["happy birthday", "janamdin", "जन्मदिन की शुभकामनाएं", "பிறந்தநாள் வாழ்த்துக்கள்", "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು", "పుట్టినరోజు శుభాకాంక్షలు"], polite: "పుట్టినరోజు శుభాకాంక్షలు అండి!", spoken: "పుట్టినరోజు శుభాకాంక్షలు!", formal: "జన్మదిన శుభాకాంక్షలు. శతమానం భవతి.", roman: "Puṭṭinarōju śubhākāṅkṣalu aṇḍi!", note: "Traditional blessing: శతమానం భవతి." },
    { match: ["congratulations", "badhai", "बधाई हो", "வாழ்த்துக்கள்", "ಅಭಿನಂದನೆಗಳು", "అభినందనలు"], polite: "హృదయపూర్వక అభినందనలు అండి!", spoken: "అభినందనలు!", formal: "మీ విజయానికి హార్దిక అభినందనలు.", roman: "Hṛdayapūrvaka abhinandanalu aṇḍi!", note: "Used for achievements and celebrations." },
    { match: ["see you later", "bye", "goodbye", "phir milenge", "alvida", "फिर मिलेंगे", "அப்புறம் பார்க்கலாம்", "ಮತ್ತೆ ಸಿಗೋಣ", "আবার দেখা হবে", "پھر ملیں گے", "వెళ్ళొస్తాను", "మళ్ళీ కలుద్దాం"], polite: "మళ్ళీ కలుద్దాం అండి! నేను వెళ్ళి వస్తాను.", spoken: "వెళ్ళొస్తాను, బై!", formal: "పునః కలుసుకొందాము. సెలవు.", roman: "Maḷḷī kaluddāṁ aṇḍi!", note: "Telugu speakers warmly say 'వెళ్ళొస్తాను' (I will go and return)." },
    { match: ["all the best", "good luck", "शुभकामनाएं", "வாழ்த்துக்கள்", "శుభాకాంక్షలు"], polite: "మీకు అన్ని శుభాలూ కలగాలి అండి!", spoken: "ఆల్ ది బెస్ట్!", formal: "మీ ప్రయత్నములలో సంపూర్ణ విజయము కలుగుగాక.", roman: "Mīku anni śubhālū kalagāli aṇḍi!", note: "Warm blessing for success." },
    { match: ["what is the time", "time now", "kitne baje hain", "samay", "क्या समय हुआ है", "நேரம் என்ன", "ಸಮಯ ಏನು", "సమయం ఎంత"], polite: "ఇప్పుడు సమయం ఎంత అయింది అండి?", spoken: "టైమ్ ఎంత అయింది?", formal: "ప్రస్తుత సమయము ఎంత?", roman: "Ippuḍu samayaṁ enta ayindi aṇḍi?", note: "సమయం = time." },
    { match: ["i am coming", "coming", "aa raha hoon", "aa rahi hoon", "मैं आ रहा हूँ", "நான் வருகிறேன்", "ನಾನು ಬರುತ್ತಿದ್ದೇನೆ", "వస్తున్నాను"], polite: "నేను వస్తున్నాను అండి.", spoken: "వస్తున్నాను!", formal: "నేను ఆగమిస్తున్నాను.", roman: "Nēnu vastunnānu aṇḍi.", note: "Same for male and female speakers." },
    { match: ["please come in", "come inside", "andar aaiye", "अंदर आइए", "உள்ளே வாருங்கள்", "ಒಳಗೆ ಬನ್ನಿ", "లోపలికి రండి"], polite: "దయచేసి లోపలికి రండి అండి!", spoken: "లోపలికి రా!", formal: "దయతో లోపలికి విచ్చేయగలరు.", roman: "Dayachēsi lōpaliki raṇḍi aṇḍi!", note: "Polite invitation." },
    { match: ["please sit down", "sit down", "baithiye", "बैठिए", "உட்காருங்கள்", "ಕುಳಿತುಕೊಳ್ಳಿ", "కూర్చోండి"], polite: "దయచేసి కూర్చోండి అండి.", spoken: "కూర్చోండి.", formal: "దయతో ఆశీనులవ్వగలరు.", roman: "Dayachēsi kūrchōṇḍi aṇḍi.", note: "కూర్చోండి = please sit." },
  ];

  // Comprehensive Word-Level Multilingual → Telugu Dictionary
  const WORD_DICT = {
    // Prepositions, conjunctions & adverbs (converted into proper Telugu postpositions/words)
    from: "నుండి", to: "కు", in: "లో", into: "లోకి", on: "మీద", upon: "మీద", onto: "మీదికి",
    at: "వద్ద", with: "తో", without: "లేకుండా", near: "దగ్గర", far: "దూరం",
    before: "ముందు", after: "తర్వాత", between: "మధ్య", under: "కింద", below: "కింద",
    over: "పైన", above: "పైన", inside: "లోపల", outside: "బయట", about: "గురించి",
    for: "కోసం", of: "యొక్క", by: "ద్వారా", because: "ఎందుకంటే", but: "కానీ",
    and: "మరియు", or: "లేదా", so: "కాబట్టి", if: "అయితే", only: "మాత్రమే",
    also: "కూడా", very: "చాలా", too: "కూడా", now: "ఇప్పుడు", then: "అప్పుడు",
    always: "ఎల్లప్పుడూ", never: "ఎప్పుడూ కాదు", sometimes: "కొన్నిసార్లు", again: "మళ్ళీ",
    still: "ఇంకా", already: "ఇప్పటికే", every: "ప్రతి", many: "చాలా", more: "మరిన్ని",
    most: "అత్యధికం", some: "కొన్ని", few: "కొద్ది", little: "కొంచెం", any: "ఏదైనా",
    both: "రెండూ", together: "కలిసి", alone: "ఒంటరిగా", really: "నిజంగా",
    just: "కేవలం", even: "కూడా", maybe: "బహుశా", almost: "దాదాపు", enough: "చాలు",
    well: "బాగా", next: "తరువాతి", last: "గత", first: "మొదటి", second: "రెండవ",
    // Indian & World Cities, States & Countries in proper Telugu script
    delhi: "ఢిల్లీ", newdelhi: "న్యూఢిల్లీ", mumbai: "ముంబై", bombay: "ముంబై",
    chennai: "చెన్నై", madras: "చెన్నై", bangalore: "బెంగళూరు", bengaluru: "బెంగళూరు",
    kolkata: "కోల్‌కతా", calcutta: "కోల్‌కతా", pune: "పుణె", noida: "నోయిడా",
    gurgaon: "గురుగ్రామ్", gurugram: "గురుగ్రామ్", jaipur: "జైపూర్",
    ahmedabad: "అహ్మదాబాద్", surat: "సూరత్", kochi: "కొచ్చి", cochin: "కొచ్చి",
    lucknow: "లక్నో", patna: "పాట్నా", bhopal: "భోపాల్", indore: "ఇండోర్",
    nagpur: "నాగ్‌పూర్", chandigarh: "చండీగఢ్", vizag: "విశాఖపట్నం",
    visakhapatnam: "విశాఖపట్నం", vijayawada: "విజయవాడ", tirupati: "తిరుపతి",
    tirumala: "తిరుమల", warangal: "వరంగల్", hanamkonda: "హన్మకొండ",
    guntur: "గుంటూరు", nellore: "నెల్లూరు", kurnool: "కర్నూలు", kadapa: "కడప",
    anantapur: "అనంతపురం", rajahmundry: "రాజమండ్రి", kakinada: "కాకినాడ",
    vizianagaram: "విజయనగరం", srikakulam: "శ్రీకాకుళం", amaravati: "అమరావతి",
    khammam: "ఖమ్మం", karimnagar: "కరీంనగర్", nizamabad: "నిజామాబాద్",
    kerala: "కేరళ", karnataka: "కర్ణాటక", tamilnadu: "తమిళనాడు",
    maharashtra: "మహారాష్ట్ర", gujarat: "గుజరాత్", rajasthan: "రాజస్థాన్",
    bihar: "బీహార్", punjab: "పంజాబ్", odisha: "ఒడిశా", orissa: "ఒడిశా",
    assam: "అస్సాం", goa: "గోవా", haryana: "హర్యానా", bengal: "బెంగాల్",
    usa: "అమెరికా", america: "అమెరికా", uk: "బ్రిటన్", london: "లండన్",
    dubai: "దుబాయ్", singapore: "సింగపూర్", malaysia: "మలేషియా",
    australia: "ఆస్ట్రేలియా", canada: "కెనడా", japan: "జపాన్",
    germany: "జర్మనీ", france: "ఫ్రాన్స్", china: "చైనా", russia: "రష్యా",
    charminar: "చార్మినార్", golconda: "గోల్కొండ", ramappa: "రామప్ప", lepakshi: "లేపాక్షి",
    gandikota: "గండికోట", araku: "అరకు", chowmahalla: "చౌమహల్లా", falaknuma: "ఫలక్‌నుమా",
    chandragiri: "చంద్రగిరి", google: "గూగుల్", microsoft: "మైక్రోసాఫ్ట్", amazon: "అమెజాన్",
    apple: "ఆపిల్", seattle: "సియాటిల్", hyderabadi: "హైదరాబాదీ",
    // Languages in Telugu script
    english: "ఇంగ్లీష్", hindi: "హిందీ", tamil: "తమిళం", kannada: "కన్నడ",
    malayalam: "మలయాళం", marathi: "మరాఠీ", bengali: "బెంగాలీ",
    gujarati: "గుజరాతీ", punjabi: "పంజాబీ", odia: "ఒడియా", urdu: "ఉర్దూ",
    sanskrit: "సంస్కృతం", spanish: "స్పానిష్", french: "ఫ్రెంచ్", german: "జర్మన్",
    // Extra everyday verbs & nouns
    live: "ఉంటాను", living: "ఉంటున్నాను", stay: "ఉంటాను", staying: "ఉంటున్నాను",
    worked: "పని చేశాను", working: "పని చేస్తున్నాను", saw: "చూశాను", seen: "చూశాను",
    met: "కలిశాను", meet: "కలుస్తాను", bought: "కొన్నాను", brought: "తెచ్చాను",
    sent: "పంపాను", read: "చదివాను", wrote: "రాశాను", spoke: "మాట్లాడాను",
    speaking: "మాట్లాడుతున్నాను", learning: "నేర్చుకుంటున్నాను", learned: "నేర్చుకున్నాను",
    sleeping: "నిద్రపోతున్నాను", slept: "నిద్రపోయాను", eating: "తింటున్నాను",
    drinking: "తాగుతున్నాను", driving: "నడుపుతున్నాను", walking: "నడుస్తున్నాను",
    running: "పరుగెత్తుతున్నాను", waiting: "వేచి ఉన్నాను", playing: "ఆడుతున్నాను",
    watching: "చూస్తున్నాను", listening: "వింటున్నాను", traveling: "ప్రయాణిస్తున్నాను",
    travel: "ప్రయాణం", trip: "యాత్ర", flight: "విమానం", airport: "విమానాశ్రయం",
    station: "స్టేషన్", hotel: "హోటల్", restaurant: "హోటల్", shop: "దుకాణం",
    bank: "బ్యాంకు", park: "పార్కు", beach: "బీచ్",
    job: "ఉద్యోగం", company: "సంస్థ", manager: "మేనేజర్", boss: "బాస్",
    meeting: "సమావేశం", call: "ఫోన్ కాల్", message: "సందేశం", email: "ఈమెయిల్",
    // Auxiliary, past & everyday verbs
    had: "తిన్నారు / కలిగి ఉన్నారు", have: "ఉంది / తీసుకోండి", has: "ఉంది / కలిగి ఉంది",
    did: "చేశారు", do: "చేయండి", does: "చేస్తుంది", done: "అయిపోయింది", doing: "చేస్తున్నారు",
    was: "ఉండెను / ఉన్నారు", were: "ఉండిరి", will: "చేస్తారు (భవిష్యత్)", would: "అవుతుంది",
    can: "గలరు", could: "గలరా", should: "చేయాలి", ate: "తిన్నాను", eaten: "తిన్నారు",
    drank: "తాగాను", went: "వెళ్ళాను", gone: "వెళ్ళారు", going: "వెళ్తున్నారు",
    came: "వచ్చాను", coming: "వస్తున్నారు", said: "చెప్పారు", told: "చెప్పారు",
    made: "చేశారు", took: "తీసుకున్నారు", taken: "తీసుకున్నారు", gave: "ఇచ్చారు", given: "ఇచ్చారు",
    got: "లభించింది", late: "ఆలస్యం", early: "ముందుగా", ready: "సిద్ధం", busy: "పనిలో",
    free: "ఖాళీగా", happened: "జరిగింది", nothing: "ఏమీ లేదు", much: "ఎక్కువ",
    breakfast: "టిఫిన్ / అల్పాహారం", lunch: "మధ్యాహ్న భోజనం", dinner: "రాత్రి భోజనం",
    summary: "సారాంశం", video: "వీడియో", corporate: "వ్యాపార", spoken: "వాడుక",
    story: "కథ / చరిత్ర", dialect: "మాండలికం", all: "అన్ని", indian: "భారతీయ",
    languages: "భాషలు", switcher: "మార్చే సాధనం",
    "1": "ఒకటి", "2": "రెండు", "3": "మూడు", "4": "నాలుగు", "5": "అయిదు",
    "6": "ఆరు", "7": "ఏడు", "8": "ఎనిమిది", "9": "తొమ్మిది", "10": "పది", "15": "పదిహేను",
    // Extra Hindi/Tamil/Kannada/Tenglish conversational words
    "आपने": "మీరు", "खाया": "తిన్నారు", "पिया": "తాగారు", "गया": "వెళ్ళాను", "किया": "చేశారు",
    "சாப்பிட்டீர்கள்": "తిన్నారు", "சாப்பிட்டீர்களா": "తిన్నారా", "ತಿಂದಿರಿ": "తిన్నారు", "ತಿಂದಿರಾ": "తిన్నారా",
    tinnara: "తిన్నారా", tinnava: "తిన్నావా", em: "ఏమి", chestunnavu: "చేస్తున్నావు", chestunnaru: "చేస్తున్నారు",
    // Pronouns & Question words (English)
    i: "నేను", me: "నాకు", my: "నా", mine: "నాది", we: "మనం / మేము", our: "మా / మన", us: "మనకు",
    you: "మీరు", your: "మీ", yours: "మీది", he: "అతను / ఆయన", his: "అతని / ఆయన", she: "ఆమె", her: "ఆమె",
    they: "వారు", their: "వారి", it: "ఇది / అది", this: "ఇది", that: "అది", these: "ఇవి", those: "అవి",
    here: "ఇక్కడ", there: "అక్కడ", what: "ఏమిటి", where: "ఎక్కడ", when: "ఎప్పుడు", why: "ఎందుకు",
    who: "ఎవరు", whose: "ఎవరిది", how: "ఎలా", which: "ఏది",
    // Core adjectives & states
    good: "మంచి", better: "మెరుగైన", best: "ఉత్తమమైన", bad: "చెడు", great: "అద్భుతం",
    big: "పెద్ద", small: "చిన్న", long: "పొడవైన", short: "చిన్న / పొట్టి", new: "కొత్త", old: "పాత",
    hot: "వేడి", cold: "చల్లని", sweet: "తీపి", spicy: "కారం", sour: "పులుపు", bitter: "చేదు",
    beautiful: "అందమైన", happy: "సంతోషం", sad: "బాధ", tired: "అలసట", hungry: "ఆకలి", thirsty: "దాహం",
    easy: "సులభం", hard: "కష్టం", important: "ముఖ్యమైన", true: "నిజం", false: "అబద్ధం",
    fast: "వేగంగా", slow: "నెమ్మదిగా", clean: "శుభ్రమైన", peaceful: "శాంతియుతమైన",
    // People & family
    mother: "అమ్మ", mom: "అమ్మ", father: "నాన్న", dad: "నాన్న", brother: "అన్న / తమ్ముడు",
    sister: "అక్క / చెల్లి", friend: "స్నేహితుడు / మిత్రుడు", family: "కుటుంబం", child: "పిల్లవాడు / చిన్నారి",
    baby: "పాప / బాబు", husband: "భర్త", wife: "భార్య", teacher: "గురువు / ఉపాధ్యాయుడు",
    student: "విద్యార్థి", doctor: "వైద్యుడు / డాక్టర్", man: "పురుషుడు", woman: "స్త్రీ / మహిళ",
    // Places & nature
    home: "ఇల్లు", house: "ఇల్లు", room: "గది", school: "పాఠశాల", college: "కళాశాల",
    office: "కార్యాలయం", hospital: "ఆసుపత్రి", temple: "దేవాలయం / గుడి", market: "మార్కెట్ / సంత",
    city: "నగరం", village: "గ్రామం / ఊరు", road: "దారి / రహదారి", country: "దేశం",
    india: "భారతదేశం", telangana: "తెలంగాణ", andhra: "ఆంధ్రప్రదేశ్", hyderabad: "హైదరాబాద్",
    palace: "రాజభవనం", fort: "కోట", river: "నది", mountain: "కొండ / పర్వతం", tree: "చెట్టు",
    flower: "పువ్వు", water: "నీళ్ళు", rain: "వర్షం", sun: "సూర్యుడు", moon: "చంద్రుడు",
    star: "నక్షత్రం", sky: "ఆకాశం", earth: "భూమి", fire: "అగ్ని", air: "గాలి",
    // Food & daily objects
    food: "భోజనం / ఆహారం", rice: "అన్నం / బియ్యం", tea: "తేనీరు / చాయ్", coffee: "కాఫీ",
    milk: "పాలు", fruit: "పండు", mango: "మామిడి పండు", banana: "అరటిపండు", salt: "ఉప్పు",
    sugar: "చక్కెర", oil: "నూనె", ghee: "నెయ్యి", biryani: "బిర్యానీ", book: "పుస్తకం",
    pen: "కలం", paper: "కాగితం", phone: "ఫోన్", money: "డబ్బు", car: "కారు", bus: "బస్సు",
    train: "రైలు", time: "సమయం", day: "రోజు", night: "రాత్రి", morning: "ఉదయం",
    evening: "సాయంత్రం", today: "ఈ రోజు", tomorrow: "రేపు", yesterday: "నిన్న", year: "సంవత్సరం",
    // Verbs & actions
    come: "రండి", go: "వెళ్ళండి", sit: "కూర్చోండి", stand: "నిలబడండి", eat: "తినండి",
    drink: "తాగండి", sleep: "నిద్రపోండి", wake: "లేవండి", read: "చదవండి", write: "వ్రాయండి",
    speak: "మాట్లాడండి", listen: "వినండి", look: "చూడండి", see: "చూడండి", learn: "నేర్చుకోండి",
    teach: "నేర్పండి", tell: "చెప్పండి", ask: "అడగండి", give: "ఇవ్వండి", take: "తీసుకోండి",
    buy: "కొనండి", work: "పని చేయండి", wait: "వేచి ఉండండి", stop: "ఆపండి", start: "మొదలుపెట్టండి",
    open: "తెరవండి", close: "మూయండి", love: "ప్రేమించు", like: "ఇష్టం", want: "కావాలి",
    need: "అవసరం", know: "తెలుసు", understand: "అర్థమవుతుంది", remember: "గుర్తుంచుకోండి",
    // Culture / concepts
    language: "భాష", telugu: "తెలుగు", word: "పదం", meaning: "అర్థం", sentence: "వాక్యం",
    letter: "అక్షరం", festival: "పండుగ", music: "సంగీతం", song: "పాట", dance: "నాట్యం",
    art: "కళ", history: "చరిత్ర", peace: "శాంతి", joy: "ఆనందం", strength: "బలం",
    wisdom: "జ్ఞానం", health: "ఆరోగ్యం", life: "జీవితం", truth: "సత్యం", dream: "కల",
    // Hindi / Marathi
    "मैं": "నేను", "मेरा": "నా", "आप": "మీరు", "तुम": "నువ్వు", "क्या": "ఏమిటి", "कहाँ": "ఎక్కడ",
    "कब": "ఎప్పుడు", "क्यों": "ఎందుకు", "कैसे": "ఎలా", "कौन": "ఎవరు", "हाँ": "అవును", "नहीं": "కాదు / లేదు",
    "अच्छा": "మంచి", "सुंदर": "అందమైన", "घर": "ఇల్లు", "पानी": "నీళ్ళు", "खाना": "భోజనం", "मित्र": "మిత్రుడు",
    "परिवार": "కుటుంబం", "माँ": "అమ్మ", "पिता": "నాన్న", "भाई": "అన్న / తమ్ముడు", "बहन": "అక్క / చెల్లి",
    "भाषा": "భాష", "समय": "సమయం", "काम": "పని", "पैसा": "డబ్బు", "मंदिर": "గుడి", "किला": "కోట",
    "महल": "రాజభవనం", "पुस्तक": "పుస్తకం", "किताब": "పుస్తకం", "प्यार": "ప్రేమ", "खुश": "సంతోషం",
    "शांति": "శాంతి", "आज": "ఈ రోజు", "कल": "రేపు / నిన్న", "सुबह": "ఉదయం", "रात": "రాత్రి", "स्वास्थ्य": "ఆరోగ్యం",
    // Tamil
    "நான்": "నేను", "நீங்கள்": "మీరు", "என்ன": "ఏమిటి", "எங்கே": "ఎక్కడ", "எப்படி": "ఎలా", "ஏன்": "ఎందుకు",
    "எப்போது": "ఎప్పుడు", "தண்ணீர்": "నీళ్ళు", "உணவு": "భోజనం", "கோவில்": "గుడి", "வீடு": "ఇల్లు",
    "நல்ல": "మంచి", "மொழி": "భాష", "புத்தகம்": "పుస్తకం", "நண்பர்": "మిత్రుడు", "குடும்பம்": "కుటుంబం",
    "அம்மா": "అమ్మ", "அப்பா": "నాన్న", "காதல்": "ప్రేమ", "நேரம்": "సమయం", "அமைதி": "శాంతి",
    // Kannada
    "ನಾನು": "నేను", "ನೀವು": "మీరు", "ಏನು": "ఏమిటి", "ಎಲ್ಲಿ": "ఎక్కడ", "ಹೇಗೆ": "ఎలా", "ಯಾಕೆ": "ఎందుకు",
    "ನೀರು": "నీళ్ళు", "ಆಹಾರ": "భోజనం", "ಮನೆ": "ఇల్లు", "ದೇವಸ್ಥಾನ": "గుడి", "ಭಾಷೆ": "భాష",
    "ಪುಸ್ತಕ": "పుస్తకం", "ಗೆಳೆಯ": "మిత్రుడు", "ಕುಟುಂಬ": "కుటుంబం", "ಅಮ್ಮ": "అమ్మ", "ಅಪ್ಪ": "నాన్న", "ಪ್ರೀತಿ": "ప్రేమ",
    // Malayalam
    "ഞാൻ": "నేను", "നിങ്ങൾ": "మీరు", "എന്ത്": "ఏమిటి", "എവിടെ": "ఎక్కడ", "എങ്ങനെ": "ఎలా",
    "വെള്ളം": "నీళ్ళు", "ഭക്ഷണം": "భోజనం", "വീട്": "ఇల్లు", "ഭാഷ": "భాష", "പുസ്തകം": "పుస్తకం",
    "അമ്മ": "అమ్మ", "അച്ഛൻ": "నాన్న", "സ്നേഹം": "ప్రేమ",
    // Bengali
    "আমি": "నేను", "আপনি": "మీరు", "কি": "ఏమిటి", "কোথায়": "ఎక్కడ", "কেমন": "ఎలా",
    "জল": "నీళ్ళు", "খাবার": "భోజనం", "বাড়ি": "ఇల్లు", "ভাষা": "భాష", "বই": "పుస్తకం", "ভালো": "మంచి",
    // Gujarati
    "હું": "నేను", "તમે": "మీరు", "શું": "ఏమిటి", "ક્યાં": "ఎక్కడ", "કેમ": "ఎలా", "પાણી": "నీళ్ళు", "ઘર": "ఇల్లు", "સારો": "మంచి",
    // Urdu
    "میں": "నేను", "آپ": "మీరు", "کیا": "ఏమిటి", "کہاں": "ఎక్కడ", "کیسے": "ఎలా", "کیوں": "ఎందుకు",
    "پانی": "నీళ్ళు", "کھانا": "భోజనం", "گھر": "ఇల్లు", "دوست": "మిత్రుడు", "محبت": "ప్రేమ", "زبان": "భాష", "وقت": "సమయం",
    // Spanish / French / German
    hola: "నమస్కారం", gracias: "ధన్యవాదాలు", agua: "నీళ్ళు", amigo: "స్నేహితుడు", casa: "ఇల్లు", libro: "పుస్తకం",
    bonjour: "నమస్కారం", merci: "ధన్యవాదాలు", eau: "నీళ్ళు", ami: "స్నేహితుడు", maison: "ఇల్లు", livre: "పుస్తకం",
    hallo: "నమస్కారం", danke: "ధన్యవాదాలు", wasser: "నీళ్ళు", freund: "స్నేహితుడు", haus: "ఇల్లు", buch: "పుస్తకం",
  };

  function normalizeText(s) {
    return String(s || "")
      .toLowerCase()
      .normalize("NFKC")
      .replace(/[.,!?;:"'()\[\]{}<>\/\\|@#$%^*+=_~`।॥—–·•]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Direct dictionary lookup across ALL loaded portal data (exact/alias lookup, NOT RAG)
  function lookupPortalVocab(normQuery) {
    // 1. Palaces, Forts & Temples
    if (typeof PALACES_DATA !== "undefined" && Array.isArray(PALACES_DATA)) {
      for (const p of PALACES_DATA) {
        const n = normalizeText(p.name);
        const idn = normalizeText(p.id.replace(/-/g, " "));
        if (normQuery === n || normQuery === idn || (normQuery.length >= 5 && (n.includes(normQuery) || normQuery.includes(idn)))) {
          return {
            telugu: p.teluguName,
            spoken: p.teluguName,
            formal: `${p.teluguName} — ${p.teluguPhrase || p.summary}`,
            roman: `${p.roman} · ${p.city}, ${p.state}`,
            note: `${p.era}. ${p.teluguPhraseEn || ""}`,
          };
        }
      }
    }
    // 2. Regions & Dialects
    if (typeof REGIONS_DATA !== "undefined" && Array.isArray(REGIONS_DATA)) {
      for (const r of REGIONS_DATA) {
        const rn = normalizeText(r.name);
        const rid = normalizeText(r.id.replace(/-/g, " "));
        if (normQuery === rn || normQuery === rid || normQuery.includes(rid)) {
          return {
            telugu: `${r.teluguName} — ${r.dialectSample}`,
            spoken: `${r.teluguName}: ${r.dialectSample}`,
            formal: `${r.teluguName} (${r.dialect}): ${r.dialectSample}`,
            roman: r.dialectMeaning || r.dialect,
            note: r.summary,
          };
        }
      }
    }
    // 3. Food & Dishes
    if (typeof FOOD_DATA !== "undefined" && Array.isArray(FOOD_DATA)) {
      for (const f of FOOD_DATA) {
        const fn = normalizeText(f.name);
        const fid = normalizeText(f.id.replace(/-/g, " "));
        if (normQuery === fn || normQuery === fid || (normQuery.length >= 5 && (fn.includes(normQuery) || normQuery.includes(fid)))) {
          return {
            telugu: f.teluguName,
            spoken: f.teluguName,
            formal: `${f.teluguName} (${f.region})`,
            roman: `${f.name} · ${f.region}`,
            note: f.description,
          };
        }
      }
    }
    // 5. Traditional Muggus (prioritize when query mentions muggu/kolam/rangoli)
    if (typeof MUGGUS_DATA !== "undefined" && Array.isArray(MUGGUS_DATA) && /muggu|kolam|rangoli/.test(normQuery)) {
      for (const m of MUGGUS_DATA) {
        const mn = normalizeText(m.name);
        const baseWord = normQuery.replace(/\b(muggu|muggulu|kolam|rangoli)\b/g, "").trim();
        if (normQuery === mn || (baseWord.length >= 4 && mn.includes(baseWord))) {
          return {
            telugu: m.teluguName || m.name,
            spoken: m.teluguName || m.name,
            formal: `${m.teluguName || m.name} — ${m.occasion || ""}`,
            roman: m.roman || m.name,
            note: m.description,
          };
        }
      }
    }
    // 4. Festivals & Cultural Arts
    if (typeof EVENTS_DATA !== "undefined" && Array.isArray(EVENTS_DATA)) {
      for (const e of EVENTS_DATA) {
        const en = normalizeText(e.name);
        const eid = normalizeText(e.id.replace(/-event$/, "").replace(/-/g, " "));
        if (normQuery === en || normQuery === eid || (normQuery.length >= 5 && (en.includes(normQuery) || normQuery.includes(eid)))) {
          return {
            telugu: e.teluguName,
            spoken: e.teluguName,
            formal: `${e.teluguName} — ${e.when}`,
            roman: `${e.name} (${e.when})`,
            note: e.description,
          };
        }
      }
    }
    if (typeof CULTURAL_HIGHLIGHTS !== "undefined" && Array.isArray(CULTURAL_HIGHLIGHTS)) {
      for (const c of CULTURAL_HIGHLIGHTS) {
        const cn = normalizeText(c.title);
        const cid = normalizeText(c.id.replace(/-/g, " "));
        if (normQuery === cn || normQuery === cid || (normQuery.length >= 5 && (cn.includes(normQuery) || normQuery.includes(cid)))) {
          return {
            telugu: c.teluguTitle,
            spoken: c.teluguTitle,
            formal: `${c.teluguTitle} — ${c.category}`,
            roman: c.title,
            note: c.description,
          };
        }
      }
    }
    // 5. Traditional Muggus
    if (typeof MUGGUS_DATA !== "undefined" && Array.isArray(MUGGUS_DATA)) {
      for (const m of MUGGUS_DATA) {
        const mn = normalizeText(m.name);
        if (normQuery === mn || (normQuery.length >= 6 && mn.includes(normQuery))) {
          return {
            telugu: m.teluguName || m.name,
            spoken: m.teluguName || m.name,
            formal: `${m.teluguName || m.name} — ${m.occasion || ""}`,
            roman: m.roman || m.name,
            note: m.description,
          };
        }
      }
    }
    // 6. History & Dynasties
    if (typeof HISTORY_DATA !== "undefined" && Array.isArray(HISTORY_DATA)) {
      for (const h of HISTORY_DATA) {
        const hn = normalizeText(h.dynasty);
        if (normQuery === hn || (normQuery.length >= 5 && (hn.includes(normQuery) || normQuery.includes(h.id)))) {
          return {
            telugu: h.teluguName,
            spoken: h.teluguName,
            formal: `${h.teluguName} (${h.period})`,
            roman: `${h.dynasty} · ${h.period}`,
            note: h.summary,
          };
        }
      }
    }
    // 7. 15-Day Corporate LMS phrases & Day lookup
    if (typeof CORPORATE_LMS !== "undefined" && Array.isArray(CORPORATE_LMS.days)) {
      const dayNumMatch = normQuery.match(/^day\s*(\d{1,2})\b/);
      if (dayNumMatch) {
        const num = parseInt(dayNumMatch[1], 10);
        const dayObj = CORPORATE_LMS.days.find((d) => d.day === num);
        if (dayObj) {
          const sampleTe = (dayObj.phrases || []).slice(0, 2).map((p) => p.te).join(" / ");
          return {
            telugu: sampleTe || dayObj.title,
            spoken: sampleTe || dayObj.title,
            formal: `రోజు ${dayObj.day}: ${dayObj.title} — ${sampleTe}`,
            roman: `Day ${dayObj.day}: ${dayObj.title}${dayObj.summaryVideo ? " · Has Summary Video" : ""}`,
            note: dayObj.focus,
          };
        }
      }
      for (const d of CORPORATE_LMS.days) {
        for (const p of d.phrases || []) {
          if (normalizeText(p.en) === normQuery || (normQuery.length >= 5 && normalizeText(p.hi).includes(normQuery))) {
            return {
              telugu: p.te,
              spoken: p.te,
              formal: `${p.te} అండి`,
              roman: p.roman,
              note: `Day ${d.day}: ${p.en} / ${p.hi}`,
            };
          }
        }
      }
    }
    // 8. Portal vocabulary list
    if (typeof TELUGU_DATA !== "undefined" && Array.isArray(TELUGU_DATA.vocabulary)) {
      for (const v of TELUGU_DATA.vocabulary) {
        const enMain = normalizeText(v.english.split("/")[0]);
        if (enMain && (normQuery === enMain || (normQuery.length <= 36 && enMain.length >= 4 && normQuery.includes(enMain)))) {
          return {
            telugu: v.telugu,
            spoken: v.telugu,
            formal: `${v.telugu}. ${v.example}`,
            roman: v.roman,
            note: `${v.english} — ${v.exampleEn}`,
            exampleTe: v.example,
          };
        }
        const teNorm = normalizeText(v.telugu.split("/")[0]);
        if (teNorm && (normQuery === teNorm || (teNorm.length >= 3 && normQuery.includes(teNorm)))) {
          return {
            telugu: v.telugu,
            spoken: v.telugu,
            formal: v.example,
            roman: v.roman,
            note: `${v.english} — ${v.exampleEn}`,
            exampleTe: v.example,
          };
        }
      }
    }
    // 9. Everyday sets (Family, Colors, Days, Time)
    if (typeof TELUGU_GUIDE !== "undefined" && Array.isArray(TELUGU_GUIDE.everydaySets)) {
      for (const s of TELUGU_GUIDE.everydaySets) {
        for (const it of s.items || []) {
          if (normalizeText(it.en) === normQuery) {
            return {
              telugu: it.te,
              spoken: it.te,
              formal: `${it.te} అండి`,
              roman: it.roman,
              note: `${s.title} — ${it.en}`,
            };
          }
        }
      }
    }
    return null;
  }

  // ------------------------------------------------------------------------
  // 4. Core Telugu Meaning & Translation Builder
  // ------------------------------------------------------------------------
  function cleanQuestionWrapper(raw) {
    let s = String(raw || "").trim();
    const quoted = s.match(/["“'‘]([^"”'’]{1,})["”'’]/);
    if (quoted) return quoted[1].trim();
    s = s
      .replace(/^(please\s+)?(what is the telugu meaning of|what is the meaning of|meaning of|tell me the meaning of|translate|how do you say|how to say|say|meaning for)\s+/i, "")
      .replace(/\s+(in|into|to)\s+telugu\s*\??$/i, "")
      .replace(/\s+(meaning|telugu meaning)\s*\??$/i, "")
      .replace(/\s*(తెలుగులో ఏమంటారు|తెలుగు అర్థం ఏమిటి|అర్థం ఏమిటి|అనువాదం చేయండి|तेलुगु में क्या कहते हैं|तेलुगु में बताएं|का मतलब क्या है|का अर्थ क्या है|தெலுங்கில் என்ன|அர்த்தம் என்ன|ತೆಲುಗಿನಲ್ಲಿ ಏನು|അർത്ഥം എന്ത്)\s*\??$/i, "")
      .trim();
    return s || String(raw || "").trim();
  }

  // ------------------------------------------------------------------------
  // Phonetic English-Letters → Telugu-Script Transliterator (Zero English Leak!)
  // ------------------------------------------------------------------------
  const LETTER_NAMES_TE = {
    a: "ఏ", b: "బీ", c: "సీ", d: "డీ", e: "ఈ", f: "ఎఫ్", g: "జీ", h: "హెచ్",
    i: "ఐ", j: "జే", k: "కే", l: "ఎల్", m: "ఎమ్", n: "ఎన్", o: "ఓ", p: "పీ",
    q: "క్యూ", r: "ఆర్", s: "ఎస్", t: "టీ", u: "యూ", v: "వీ", w: "డబ్ల్యూ",
    x: "ఎక్స్", y: "వై", z: "జెడ్",
  };

  const ENG_CONS_TE = [
    ["ksh", "క్ష"], ["tch", "చ్"], ["sh", "శ"], ["ch", "చ"], ["kh", "ఖ"], ["gh", "ఘ"],
    ["jh", "ఝ"], ["th", "థ"], ["dh", "ధ"], ["ph", "ఫ"], ["bh", "భ"], ["ng", "ంగ్"],
    ["b", "బ"], ["c", "క"], ["d", "డ"], ["f", "ఫ"], ["g", "గ"], ["h", "హ"],
    ["j", "జ"], ["k", "క"], ["l", "ల"], ["m", "మ"], ["n", "న"], ["p", "ప"],
    ["q", "క్వ"], ["r", "ర"], ["s", "స"], ["t", "ట"], ["v", "వ"], ["w", "వ"],
    ["x", "క్స్"], ["y", "య"], ["z", "జ"],
  ];

  const ENG_VOWEL_INDEP = [
    ["aa", "ఆ"], ["ee", "ఈ"], ["oo", "ఊ"], ["ai", "ఐ"], ["au", "ఔ"], ["ow", "ఔ"],
    ["ou", "ఔ"], ["ea", "ఈ"], ["oa", "ఓ"], ["a", "అ"], ["e", "ఎ"], ["i", "ఇ"],
    ["o", "ఒ"], ["u", "ఉ"],
  ];

  const ENG_VOWEL_SIGN = [
    ["aa", "ా"], ["ee", "ీ"], ["oo", "ూ"], ["ai", "ై"], ["au", "ౌ"], ["ow", "ౌ"],
    ["ou", "ౌ"], ["ea", "ీ"], ["oa", "ో"], ["a", "ా"], ["e", "ె"], ["i", "ి"],
    ["o", "ొ"], ["u", "ు"],
  ];

  function englishToTeluguScript(rawWord) {
    const w = String(rawWord || "").toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return rawWord;
    if (w.length === 1 && LETTER_NAMES_TE[w]) return LETTER_NAMES_TE[w];

    let i = 0;
    let out = "";
    let prevCons = false;

    while (i < w.length) {
      let matchedV = null;
      const vTable = prevCons ? ENG_VOWEL_SIGN : ENG_VOWEL_INDEP;
      for (const [pat, te] of vTable) {
        if (w.startsWith(pat, i)) {
          if (prevCons && pat === "a" && i + 1 < w.length) {
            matchedV = { pat: "a", te: "" };
          } else {
            matchedV = { pat, te };
          }
          break;
        }
      }
      if (matchedV) {
        out += matchedV.te;
        i += matchedV.pat.length;
        prevCons = false;
        continue;
      }

      let matchedC = null;
      for (const [pat, te] of ENG_CONS_TE) {
        if (w.startsWith(pat, i)) {
          matchedC = { pat, te };
          break;
        }
      }
      if (matchedC) {
        if (prevCons) out += "్";
        if (w.startsWith(matchedC.pat + matchedC.pat, i) && matchedC.pat.length === 1) {
          out += matchedC.te + "్" + matchedC.te;
          i += 2;
        } else {
          out += matchedC.te;
          i += matchedC.pat.length;
        }
        prevCons = true;
        continue;
      }
      i += 1;
    }

    if (prevCons && w.length > 2 && !out.endsWith("్") && !out.endsWith("ం") && !out.endsWith("ి") && !out.endsWith("ు")) {
      out += "్";
    }
    return out || rawWord;
  }

  function translateTokenToTelugu(rawWord) {
    const clean = String(rawWord || "").trim();
    const low = clean.toLowerCase().replace(/[.,!?;:'"]/g, "");
    if (!low) return "";
    if (WORD_DICT[low]) return WORD_DICT[low].split(" / ")[0];
    if (/^[a-z]+$/.test(low)) return englishToTeluguScript(low);
    return clean;
  }

  function translatePhraseToTeluguNoLeak(rawPhrase) {
    const norm = normalizeText(rawPhrase).replace(/^(the|a|an)\s+/i, "");
    if (!norm) return "";
    const noSpace = norm.replace(/\s+/g, "");
    if (WORD_DICT[norm]) return WORD_DICT[norm].split(" / ")[0];
    if (WORD_DICT[noSpace]) return WORD_DICT[noSpace].split(" / ")[0];
    return norm
      .split(/\s+/)
      .filter((t) => t && !["the", "a", "an"].includes(t))
      .map((t) => translateTokenToTelugu(t))
      .join(" ");
  }

  // True English → Telugu SOV Grammar Sentence Engine (Zero English Leakage!)
  function translateEnglishSentenceSOV(rawInput, register) {
    const cleaned = String(rawInput || "").trim().replace(/[.!?]+$/, "").trim();
    if (!cleaned || /[\u0C00-\u0C7F\u0900-\u097F\u0B80-\u0BFF\u0C80-\u0CFF\u0D00-\u0D7F]/.test(cleaned)) {
      return null;
    }

    const subjMap = {
      i: { te: "నేను", suffixCame: "వచ్చాను", tsCame: "వచ్చిన", seemaCame: "వస్తిని", suffixWent: "వెళ్ళాను", suffixGoing: "వెళ్తున్నాను", suffixWillGo: "వెళ్తాను", suffixLive: "ఉంటాను", suffixAmIn: "ఉన్నాను", suffixWork: "పని చేస్తున్నాను", suffixAte: "తిన్నాను", suffixDrank: "తాగాను", suffixSpeak: "మాట్లాడతాను", suffixLearning: "నేర్చుకుంటున్నాను", dative: "నాకు" },
      we: { te: "మేము", suffixCame: "వచ్చాము", tsCame: "వచ్చినం", seemaCame: "వస్తిమి", suffixWent: "వెళ్ళాము", suffixGoing: "వెళ్తున్నాము", suffixWillGo: "వెళ్తాము", suffixLive: "ఉంటాము", suffixAmIn: "ఉన్నాము", suffixWork: "పని చేస్తున్నాము", suffixAte: "తిన్నాము", suffixDrank: "తాగాము", suffixSpeak: "మాట్లాడతాము", suffixLearning: "నేర్చుకుంటున్నాము", dative: "మాకు" },
      he: { te: "ఆయన", suffixCame: "వచ్చారు", tsCame: "వచ్చిండు", seemaCame: "వచ్చిండాడు", suffixWent: "వెళ్ళారు", suffixGoing: "వెళ్తున్నారు", suffixWillGo: "వెళ్తారు", suffixLive: "ఉంటారు", suffixAmIn: "ఉన్నారు", suffixWork: "పని చేస్తున్నారు", suffixAte: "తిన్నారు", suffixDrank: "తాగారు", suffixSpeak: "మాట్లాడతారు", suffixLearning: "నేర్చుకుంటున్నారు", dative: "ఆయనకు" },
      she: { te: "ఆమె", suffixCame: "వచ్చారు", tsCame: "వచ్చింది", seemaCame: "వచ్చింది", suffixWent: "వెళ్ళారు", suffixGoing: "వెళ్తున్నారు", suffixWillGo: "వెళ్తారు", suffixLive: "ఉంటారు", suffixAmIn: "ఉన్నారు", suffixWork: "పని చేస్తున్నారు", suffixAte: "తిన్నారు", suffixDrank: "తాగారు", suffixSpeak: "మాట్లాడతారు", suffixLearning: "నేర్చుకుంటున్నారు", dative: "ఆమెకు" },
      they: { te: "వారు", suffixCame: "వచ్చారు", tsCame: "వచ్చిండ్రు", seemaCame: "వచ్చినారు", suffixWent: "వెళ్ళారు", suffixGoing: "వెళ్తున్నారు", suffixWillGo: "వెళ్తారు", suffixLive: "ఉంటారు", suffixAmIn: "ఉన్నారు", suffixWork: "పని చేస్తున్నారు", suffixAte: "తిన్నారు", suffixDrank: "తాగారు", suffixSpeak: "మాట్లాడతారు", suffixLearning: "నేర్చుకుంటున్నారు", dative: "వారికి" },
      you: { te: "మీరు", suffixCame: "వచ్చారు", tsCame: "వచ్చిండ్రు", seemaCame: "వచ్చినారు", suffixWent: "వెళ్ళారు", suffixGoing: "వెళ్తున్నారు", suffixWillGo: "వెళ్తారు", suffixLive: "ఉంటారు", suffixAmIn: "ఉన్నారు", suffixWork: "పని చేస్తున్నారు", suffixAte: "తిన్నారు", suffixDrank: "తాగారు", suffixSpeak: "మాట్లాడతారు", suffixLearning: "నేర్చుకుంటున్నారు", dative: "మీకు" },
    };

    const pick = (polite, spoken, formal) =>
      register === "spoken" ? spoken : register === "formal" ? formal : polite;

    const buildOut = (enMeaning, polite, spoken, formal, dialects, note, breakdown) => ({
      source: cleaned,
      lang: { code: "en", name: "English", native: "English", script: "en" },
      matched: "grammar-sov",
      telugu: pick(polite, spoken, formal),
      englishMeaning: enMeaning,
      polite,
      spoken,
      formal,
      dialects: dialects || null,
      roman: "",
      note,
      breakdown: breakdown || [],
    });

    const splitTime = (objStr) => {
      const tm = objStr.match(/^(.+?)\s+(yesterday|today|tomorrow|now|last\s+week|this\s+morning|tonight)$/i);
      if (!tm) return { place: objStr.trim(), timeTe: "" };
      const tLow = tm[2].toLowerCase().replace(/\s+/g, " ");
      const tMap = {
        yesterday: "నిన్న", today: "ఈ రోజు", tomorrow: "రేపు", now: "ఇప్పుడు",
        "last week": "గత వారం", "this morning": "ఈ ఉదయం", tonight: "ఈ రాత్రి",
      };
      return { place: tm[1].trim(), timeTe: tMap[tLow] || "" };
    };

    let m;

    // 1. "<subj> came from <place> [time]" / "<subj> am/is/are from <place>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(?:came|have come|come|am|'m|is|are|hail)\s+from\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const { place, timeTe } = splitTime(m[2]);
      const placeTe = translatePhraseToTeluguNoLeak(place);
      const tPrefix = timeTe ? `${timeTe} ` : "";
      return buildOut(
        cleaned,
        `${s.te} ${tPrefix}${placeTe} నుండి ${s.suffixCame} అండి.`,
        `${s.te} ${tPrefix}${placeTe} నుండి వచ్చా.`,
        `${s.te} ${tPrefix}${placeTe} నగరము నుండి విచ్చేసితిని.`,
        {
          telangana: `${s.te} ${tPrefix}${placeTe} నుండి ${s.tsCame}.`,
          coastal: `${s.te} ${tPrefix}${placeTe} నుండే ${s.suffixCame} అండీ.`,
          rayalaseema: `${s.te} ${tPrefix}${placeTe} నుండి ${s.seemaCame}.`,
          uttarandhra: `${s.te} ${tPrefix}${placeTe} నుండే ${s.suffixCame}.`,
        },
        `Telugu SOV order: ${s.te} + ${placeTe} నుండి (from) + ${s.suffixCame} (verb last).`,
        [{ source: m[1], telugu: s.te }, { source: place, telugu: placeTe }, { source: "from", telugu: "నుండి" }, { source: "came", telugu: s.suffixCame }]
      );
    }

    // 2. "<subj> went to <place> [time]"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+went\s+to\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const { place, timeTe } = splitTime(m[2]);
      const placeTe = translatePhraseToTeluguNoLeak(place);
      const tPrefix = timeTe ? `${timeTe} ` : "";
      return buildOut(
        cleaned,
        `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWent} అండి.`,
        `${s.te} ${tPrefix}${placeTe} కి వెళ్ళా.`,
        `${s.te} ${tPrefix}${placeTe} కు వెళ్ళితిని.`,
        {
          telangana: `${s.te} ${tPrefix}${placeTe} కు పోయిన.`,
          coastal: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWent} అండీ.`,
          rayalaseema: `${s.te} ${tPrefix}${placeTe} కి పోతిని.`,
          uttarandhra: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWent}.`,
        },
        "SOV order with '-కు/-కి' (to)."
      );
    }

    // 3. "<subj> am/is/are going to <place> [time]"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(?:am|'m|is|are)\s+going\s+to\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const { place, timeTe } = splitTime(m[2]);
      const placeTe = translatePhraseToTeluguNoLeak(place);
      const tPrefix = timeTe ? `${timeTe} ` : "";
      return buildOut(
        cleaned,
        `${s.te} ${tPrefix}${placeTe} కు ${s.suffixGoing} అండి.`,
        `${s.te} ${tPrefix}${placeTe} కి వెళ్తున్నా.`,
        `${s.te} ${tPrefix}${placeTe} కు వెళ్ళుచున్నాను.`,
        {
          telangana: `${s.te} ${tPrefix}${placeTe} కు పోతున్నా.`,
          coastal: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixGoing} అండీ.`,
          rayalaseema: `${s.te} ${tPrefix}${placeTe} కి పోతుండాను.`,
          uttarandhra: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixGoing}.`,
        },
        "Present continuous in Telugu SOV order."
      );
    }

    // 4. "<subj> will go to <place> [time]"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+will\s+go\s+to\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const { place, timeTe } = splitTime(m[2]);
      const placeTe = translatePhraseToTeluguNoLeak(place);
      const tPrefix = timeTe ? `${timeTe} ` : "";
      return buildOut(
        cleaned,
        `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWillGo} అండి.`,
        `${s.te} ${tPrefix}${placeTe} కి వెళ్తా.`,
        `${s.te} ${tPrefix}${placeTe} కు వెళ్ళెదను.`,
        {
          telangana: `${s.te} ${tPrefix}${placeTe} కు పోతా.`,
          coastal: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWillGo} అండీ.`,
          rayalaseema: `${s.te} ${tPrefix}${placeTe} కి పోతాను.`,
          uttarandhra: `${s.te} ${tPrefix}${placeTe} కు ${s.suffixWillGo}.`,
        },
        "Future tense in Telugu SOV order."
      );
    }

    // 5. "<subj> live/stay/am/is/are in/at <place>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(live|stay|am|'m|is|are)\s+(?:in|at)\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const isAm = /am|'m|is|are/i.test(m[2]);
      const placeTe = translatePhraseToTeluguNoLeak(m[3]);
      const v = isAm ? s.suffixAmIn : s.suffixLive;
      return buildOut(
        cleaned,
        `${s.te} ${placeTe} లో ${v} అండి.`,
        `${s.te} ${placeTe} లో ${v}.`,
        `${s.te} ${placeTe} నగరమునందు నివసిస్తున్నాను.`,
        {
          telangana: `${s.te} ${placeTe} లనే ${v}.`,
          coastal: `${s.te} ${placeTe} లో ${v} అండీ.`,
          rayalaseema: `${s.te} ${placeTe} లోనే ${v}.`,
          uttarandhra: `${s.te} ${placeTe} లో ${v}.`,
        },
        "Location postposition '-లో' (in)."
      );
    }

    // 6. "<subj> work in/at <place>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(?:work|am working|are working|is working)\s+(?:in|at|for)\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const placeTe = translatePhraseToTeluguNoLeak(m[2]);
      return buildOut(
        cleaned,
        `${s.te} ${placeTe} లో ${s.suffixWork} అండి.`,
        `${s.te} ${placeTe} లో పని చేస్తున్నా.`,
        `${s.te} ${placeTe} సంస్థయందు ఉద్యోగము చేయుచున్నాను.`,
        null,
        "Work location using '-లో' (in/at) + 'పని చేస్తున్నాను'."
      );
    }

    // 7. "<subj> ate/had <food>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(?:ate|had|have eaten)\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const { place: food, timeTe } = splitTime(m[2]);
      const foodTe = translatePhraseToTeluguNoLeak(food);
      const tPrefix = timeTe ? `${timeTe} ` : "";
      return buildOut(
        cleaned,
        `${s.te} ${tPrefix}${foodTe} ${s.suffixAte} అండి.`,
        `${s.te} ${tPrefix}${foodTe} తిన్నా.`,
        `${s.te} ${tPrefix}${foodTe} భుజించితిని.`,
        {
          telangana: `${s.te} ${tPrefix}${foodTe} తిన్న.`,
          coastal: `${s.te} ${tPrefix}${foodTe} ${s.suffixAte} అండీ.`,
          rayalaseema: `${s.te} ${tPrefix}${foodTe} తింటిని.`,
          uttarandhra: `${s.te} ${tPrefix}${foodTe} ${s.suffixAte}.`,
        },
        "Past tense eat/had in Telugu SOV order."
      );
    }

    // 8. "<subj> drank <item>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+drank\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const itemTe = translatePhraseToTeluguNoLeak(m[2]);
      return buildOut(cleaned, `${s.te} ${itemTe} ${s.suffixDrank} అండి.`, `${s.te} ${itemTe} తాగా.`, `${s.te} ${itemTe} సేవించితిని.`, null, "Past tense drink in Telugu SOV order.");
    }

    // 9. "<subj> want/need/like/love/know <obj>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(want|need|like|love|know)\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const verbLow = m[2].toLowerCase();
      const objTe = translatePhraseToTeluguNoLeak(m[3]);
      const vTe =
        verbLow === "want" ? "కావాలి" :
        verbLow === "need" ? "అవసరం" :
        verbLow === "like" ? "ఇష్టం" :
        verbLow === "love" ? "చాలా ఇష్టం / ప్రేమ" : "తెలుసు";
      return buildOut(cleaned, `${s.dative} ${objTe} ${vTe} అండి.`, `${s.dative} ${objTe} ${vTe}.`, `${s.dative} ${objTe} ${vTe}.`, null, "Dative experiencer construction in Telugu.");
    }

    // 10. "<subj> speak / am learning <lang>"
    if ((m = cleaned.match(/^(i|we|he|she|they|you)\s+(speak|am learning|are learning|is learning|learn)\s+(.+)$/i))) {
      const s = subjMap[m[1].toLowerCase()];
      const isLearn = /learn/i.test(m[2]);
      const objTe = translatePhraseToTeluguNoLeak(m[3]);
      const v = isLearn ? s.suffixLearning : s.suffixSpeak;
      return buildOut(cleaned, `${s.te} ${objTe} ${v} అండి.`, `${s.te} ${objTe} ${v}.`, `${s.te} ${objTe} భాషను ${isLearn ? "అభ్యసించుచున్నాను" : "మాట్లాడెదను"}.`, null, "SOV language sentence.");
    }

    // 11. "Give me <item>" / "Where is <place>" / "This/That/It is <X>"
    if ((m = cleaned.match(/^(?:please\s+)?give\s+me\s+(.+)$/i))) {
      const objTe = translatePhraseToTeluguNoLeak(m[1]);
      return buildOut(cleaned, `దయచేసి నాకు ${objTe} ఇవ్వండి అండి.`, `నాకు ${objTe} ఇవ్వు.`, `దయతో నాకు ${objTe} ప్రసాదించగలరు.`, null, "Polite request.");
    }
    if ((m = cleaned.match(/^where\s+(?:is|are)\s+(.+)$/i))) {
      const placeTe = translatePhraseToTeluguNoLeak(m[1]);
      return buildOut(cleaned, `${placeTe} ఎక్కడ ఉంది అండి?`, `${placeTe} ఎక్కడ ఉంది?`, `${placeTe} ఎచట కలదు?`, null, "Location question.");
    }
    if ((m = cleaned.match(/^(this|that|it)\s+is\s+(.+)$/i))) {
      const dem = m[1].toLowerCase() === "that" ? "అది" : "ఇది";
      const restTe = translatePhraseToTeluguNoLeak(m[2]);
      return buildOut(cleaned, `${dem} ${restTe} అండి.`, `${dem} ${restTe}.`, `${dem} ${restTe} అయి ఉన్నది.`, null, "Telugu omits 'is'.");
    }

    return null;
  }

  function getTeluguMeaning(rawInput, opts = {}) {
    const cleaned = cleanQuestionWrapper(rawInput);
    const register = opts.register || memory.preferredRegister || "polite";
    const lang = detectLanguage(cleaned);
    const norm = normalizeText(cleaned);

    // 0. Check Regional Telugu Dialect dictionary first (Telangana / Coastal / Rayalaseema / Uttarandhra)
    for (const d of REGIONAL_DIALECTS) {
      if (d.keys.some((k) => {
        const nk = normalizeText(k);
        return norm === nk || (nk.length >= 4 && norm.includes(nk));
      })) {
        const primary = register === "spoken" ? d.dialects.telangana : d.telugu;
        return {
          source: cleaned,
          lang: { code: "te", name: d.region, native: d.region },
          matched: "dialect",
          telugu: primary,
          englishMeaning: d.en,
          polite: d.telugu,
          spoken: d.dialects.coastal || d.telugu,
          formal: d.telugu,
          dialects: d.dialects,
          roman: "",
          note: d.note,
          breakdown: [],
        };
      }
    }

    // 1. Phrasebook exact or strong match (generic single/short filler words only match exactly)
    const EXACT_ONLY = new Set(["hi", "hey", "yes", "no", "please", "ok", "okay", "eat", "cost", "love", "coming", "nothing", "lunch", "dinner", "breakfast", "water", "food", "help", "where is"]);
    let bestPhrase = null;
    let bestLen = 0;
    for (const p of PHRASES) {
      for (const m of p.match) {
        const nm = normalizeText(m);
        const isExact = norm === nm;
        const isSub = !EXACT_ONLY.has(nm) && nm.length >= 4 && norm.includes(nm);
        if (isExact || isSub) {
          const scoreLen = isExact ? nm.length + 100 : nm.length;
          if (scoreLen > bestLen) {
            bestLen = scoreLen;
            bestPhrase = p;
          }
        }
      }
    }
    if (bestPhrase) {
      const primary =
        register === "spoken" ? bestPhrase.spoken : register === "formal" ? bestPhrase.formal : bestPhrase.polite;
      return {
        source: cleaned,
        lang,
        matched: "phrase",
        telugu: primary,
        englishMeaning: bestPhrase.en || "",
        polite: bestPhrase.polite,
        spoken: bestPhrase.spoken,
        formal: bestPhrase.formal,
        dialects: bestPhrase.dialects || null,
        roman: bestPhrase.roman,
        note: bestPhrase.note,
        breakdown: [],
      };
    }

    // 1b. True English → Telugu SOV Grammar Sentence Engine (Zero English Leakage!)
    const sovHit = translateEnglishSentenceSOV(cleaned, register);
    if (sovHit) {
      return sovHit;
    }

    // 2. Portal vocabulary lookup
    const vocabHit = lookupPortalVocab(norm);
    if (vocabHit) {
      return {
        source: cleaned,
        lang,
        matched: "vocab",
        telugu: register === "formal" ? vocabHit.formal : vocabHit.telugu,
        polite: `${vocabHit.telugu} అండి`,
        spoken: vocabHit.spoken,
        formal: vocabHit.formal,
        roman: vocabHit.roman,
        note: vocabHit.note,
        breakdown: [{ source: cleaned, telugu: vocabHit.telugu }],
      };
    }

    // 3. Direct Telugu input — polish for Edge-TTS + provide polite/formal variants
    if (lang.code === "te" && /[\u0C00-\u0C7F]/.test(cleaned)) {
      const base = cleaned.replace(/[.!?]+$/, "");
      return {
        source: cleaned,
        lang,
        matched: "telugu",
        telugu: register === "polite" ? `${base} అండి.` : `${base}.`,
        polite: `${base} అండి.`,
        spoken: `${base}.`,
        formal: `${base} అనునది శుద్ధ తెలుగు రూపము.`,
        roman: "",
        note: "Edge-TTS ready Telugu text.",
        breakdown: [],
      };
    }

    // 4. Word-by-word dictionary + Indic script bridge + English→Telugu phonetic transliteration (ZERO raw English leak!)
    const stopWords = new Set(["the", "is", "are", "was", "were", "a", "an", "of", "meaning", "please", "what", "does", "mean", "telugu"]);
    const words = norm.split(" ").filter(Boolean);
    const meaningful = words.filter((w) => !stopWords.has(w));
    const targetWords = meaningful.length ? meaningful : words;

    const breakdown = [];
    const mappedParts = [];
    let dictHits = 0;

    for (const w of targetWords) {
      if (WORD_DICT[w]) {
        const te = WORD_DICT[w].split(" / ")[0];
        breakdown.push({ source: w, telugu: te, found: true });
        mappedParts.push(te);
        dictHits += 1;
      } else if (lang.script && BRAHMIC_BASES[lang.script]) {
        const bridged = indicToTeluguBridge(w, lang.script);
        breakdown.push({ source: w, telugu: bridged, found: false });
        mappedParts.push(bridged);
        dictHits += 1;
      } else if (/^[a-z]+$/.test(w)) {
        const translit = englishToTeluguScript(w);
        breakdown.push({ source: w, telugu: translit, found: true });
        mappedParts.push(translit);
        dictHits += 1;
      } else {
        breakdown.push({ source: w, telugu: w, found: false });
        mappedParts.push(w);
      }
    }

    if (dictHits > 0) {
      const assembled = mappedParts.join(" ");
      const polite = `${assembled} అండి.`;
      const spoken = assembled;
      const formal = `${assembled}.`;
      const primary = register === "spoken" ? spoken : register === "formal" ? formal : polite;
      return {
        source: cleaned,
        lang,
        matched: "dictionary",
        telugu: primary,
        englishMeaning: lang.code === "en" ? cleaned : "",
        polite,
        spoken,
        formal,
        roman: "",
        note: "100% Telugu-script conversion (dictionary + phonetic transliteration).",
        breakdown,
      };
    }

    // 5. Fallback — still returns polite Telugu response explaining we couldn't match exact word locally
    return {
      source: cleaned,
      lang,
      matched: "unknown",
      telugu: `${cleaned} అనే పదానికి ఖచ్చితమైన తెలుగు అర్థం నా స్థానిక నిఘంటువులో దొరకలేదు అండి.`,
      polite: `${cleaned} అనే పదానికి తెలుగు అర్థం ఇంకా జతచేయలేదు అండి.`,
      spoken: `${cleaned} అంటే అర్థం దొరకలేదు.`,
      formal: `${cleaned} అను పదానికి నిఘంటువులో ప్రత్యక్ష అర్థము అందుబాటులో లేదు.`,
      roman: "",
      note: "Try a shorter word, everyday phrase, or save your own Telugu notes in Memory.",
      breakdown,
    };
  }

  // ------------------------------------------------------------------------
  // 5. Conversational Assistant + Memory Router
  // ------------------------------------------------------------------------
  function ask(rawInput) {
    const input = String(rawInput || "").trim();
    if (!input) {
      return {
        type: "empty",
        lang: detectLanguage(""),
        telugu: "దయచేసి ఏదైనా పదం లేదా ప్రశ్న అడగండి అండి.",
        spoken: "ఏదైనా అడగండి!",
        formal: "దయచేసి మీ ప్రశ్నను తెలుపగలరు.",
        roman: "",
        note: "",
        breakdown: [],
        memoryAction: null,
      };
    }

    const low = normalizeText(input);
    const lang = detectLanguage(input);

    // Memory command: Set user name ("my name is Ravi" / "call me Ravi" / "मेरा नाम रवि है" / "నా పేరు రవి")
    const explicitNameMatch =
      input.match(/(?:my name is|call me|i am named|name is)\s+([A-Za-z][A-Za-z\s]{1,24}?)(?:[.!,]|$)/i) ||
      input.match(/(?:मेरा नाम)\s+([^\s.,!]{2,24})/i) ||
      input.match(/(?:నా పేరు)\s+([^\s.,!]{2,24})/i);
    const shortIAmMatch = input.match(/^[Ii](?:'m|\s+am)\s+([A-Z][a-z]{1,20})[.!]?$/);
    const nameMatch = explicitNameMatch || shortIAmMatch;
    const NOT_NAMES = /\b(fine|good|well|hungry|tired|happy|sad|coming|going|doing|eating|working|playing|studying|sleeping|reading|writing|cooking|leaving|waiting|here|there|back|home|late|early|ready|busy|free|learning|sorry|ok|okay|not|very|so|from|in|at|to|on)\b/i;
    if (nameMatch && !NOT_NAMES.test(nameMatch[1])) {
      const name = nameMatch[1].trim();
      updateMemory({ userName: name });
      addFact(`User name: ${name}`);
      const res = {
        type: "memory",
        source: input,
        lang,
        telugu: `నమస్కారం ${name} గారు! మీ పేరును నా జ్ఞాపకాలలో భద్రపరిచాను.`,
        polite: `నమస్కారం ${name} గారు! మీ పేరును గుర్తుంచుకున్నాను అండి.`,
        spoken: `నమస్కారం ${name}! గుర్తుపెట్టుకున్నాను.`,
        formal: `నమస్కారము ${name} గారు. తమ శుభనామమును నా స్మృతిలో నిల్వ ఉంచితిని.`,
        roman: `Namaskāraṁ ${name}-gāru!`,
        note: `Saved your name (${name}) to local Memory.`,
        breakdown: [],
        memoryAction: `name:${name}`,
      };
      memory.lastContext = res;
      saveMemory();
      return res;
    }

    // Memory command: Remember a custom note ("remember that ..." / "remember ...")
    const rememberMatch =
      input.match(/^(?:remember(?:\s+that)?|note(?:\s+that)?|save\s+note:?)\s+(.{3,})$/i) ||
      input.match(/^(?:याद रखना|याद रखो)\s+(.{3,})$/i) ||
      input.match(/^(?:గుర్తుంచుకో|గుర్తుపెట్టుకో)\s+(.{3,})$/i);
    if (rememberMatch) {
      const noteText = rememberMatch[1].trim();
      addFact(noteText);
      const res = {
        type: "memory",
        source: input,
        lang,
        telugu: `సరే అండి! మీరు చెప్పిన విషయాన్ని నా జ్ఞాపకాలలో భద్రపరిచాను.`,
        polite: `సరే అండి! గుర్తుంచుకున్నాను.`,
        spoken: `గుర్తుపెట్టుకున్నాను!`,
        formal: `తమరు తెలిపిన అంశమును భద్రపరిచితిని.`,
        roman: "",
        note: `Saved note: "${noteText}"`,
        breakdown: [],
        memoryAction: `fact:${noteText}`,
      };
      saveMemory();
      return res;
    }

    // Memory recall: "what is my name" / "what do you remember"
    if (/\b(what is my name|who am i|what do you remember|my memory|show memory|saved words)\b/i.test(low) || /(నా పేరు ఏమిటి|ఏం గుర్తుంది|मेरा नाम क्या है|क्या याद है)/.test(input)) {
      const n = memory.userName;
      const wc = memory.savedWords.length;
      const fc = memory.facts.length;
      const namePart = n ? `మీ పేరు ${n} గారు. ` : "";
      const res = {
        type: "memory",
        source: input,
        lang,
        telugu: `${namePart}మీరు ${wc} తెలుగు పదాలను మరియు ${fc} గమనికలను భద్రపరిచారు.`,
        polite: `${namePart}నా జ్ఞాపకాలలో ${wc} పదాలు, ${fc} గమనికలు ఉన్నాయి అండి.`,
        spoken: `${namePart}${wc} పదాలు, ${fc} గమనికలు గుర్తున్నాయి.`,
        formal: `${namePart}ప్రస్తుతము ${wc} పదములు మరియు ${fc} విశేషములు నిల్వ కలవు.`,
        roman: `${n ? `Name: ${n} · ` : ""}Saved words: ${wc} · Notes: ${fc}`,
        note: "Open the Memory tab to view, play, mark mastered, or edit items.",
        breakdown: [],
        memoryAction: "recall",
      };
      return res;
    }

    // Contextual follow-ups using lastContext memory
    if (memory.lastContext) {
      if (/^(save|save that|save this|save it|bookmark|భద్రపరుచు|సేవ్)$/i.test(low)) {
        saveWord(memory.lastContext);
        return {
          type: "memory",
          source: input,
          lang,
          telugu: `“${memory.lastContext.telugu}” అనే పదాన్ని మీ జ్ఞాపకాలలో భద్రపరిచాను అండి.`,
          polite: memory.lastContext.polite,
          spoken: memory.lastContext.spoken,
          formal: memory.lastContext.formal,
          roman: memory.lastContext.roman,
          note: "Saved to your Memory list!",
          breakdown: [],
          memoryAction: "saved-word",
        };
      }
      if (/^(repeat|again|say again|once more|మళ్ళీ|మళ్ళీ చెప్పు|फिर से)$/i.test(low)) {
        return { ...memory.lastContext, type: "repeat", memoryAction: "repeat" };
      }
      if (/^(formal|formal please|pure telugu|శుద్ధ తెలుగు|గ్రాంథికం)$/i.test(low)) {
        return {
          ...memory.lastContext,
          type: "meaning",
          telugu: memory.lastContext.formal || memory.lastContext.telugu,
          note: "Formal / శుద్ధ తెలుగు register",
          memoryAction: "register-formal",
        };
      }
      if (/^(spoken|casual|simple|వాడుక|సాధారణం)$/i.test(low)) {
        return {
          ...memory.lastContext,
          type: "meaning",
          telugu: memory.lastContext.spoken || memory.lastContext.telugu,
          note: "Casual / Spoken Telugu register",
          memoryAction: "register-spoken",
        };
      }
      if (/^(polite|respect|respectful|మర్యాద|అండి)$/i.test(low)) {
        return {
          ...memory.lastContext,
          type: "meaning",
          telugu: memory.lastContext.polite || memory.lastContext.telugu,
          note: "Polite / మర్యాద (-అండి) register",
          memoryAction: "register-polite",
        };
      }
      if (memory.lastContext.dialects) {
        if (/^(telangana|తెలంగాణ|तेलंगाना)$/i.test(low) && memory.lastContext.dialects.telangana) {
          return { ...memory.lastContext, type: "meaning", telugu: memory.lastContext.dialects.telangana, note: "Telangana dialect (తెలంగాణ మాండలికం)", memoryAction: "dialect-telangana" };
        }
        if (/^(coastal|kosta|andhra|కోస్తా|ఆంధ్ర)$/i.test(low) && memory.lastContext.dialects.coastal) {
          return { ...memory.lastContext, type: "meaning", telugu: memory.lastContext.dialects.coastal, note: "Coastal Andhra dialect (కోస్తా మాండలికం)", memoryAction: "dialect-coastal" };
        }
        if (/^(rayalaseema|seema|రాయలసీమ|సీమ)$/i.test(low) && memory.lastContext.dialects.rayalaseema) {
          return { ...memory.lastContext, type: "meaning", telugu: memory.lastContext.dialects.rayalaseema, note: "Rayalaseema dialect (రాయలసీమ మాండలికం)", memoryAction: "dialect-rayalaseema" };
        }
        if (/^(uttarandhra|vizag|ఉత్తరాంధ్ర)$/i.test(low) && memory.lastContext.dialects.uttarandhra) {
          return { ...memory.lastContext, type: "meaning", telugu: memory.lastContext.dialects.uttarandhra, note: "Uttarandhra dialect (ఉత్తరాంధ్ర మాండలికం)", memoryAction: "dialect-uttarandhra" };
        }
      }
    }

    // Default for ANY question in ANY language → give Telugu meaning + registers!
    const meaning = getTeluguMeaning(input);
    const result = {
      type: "meaning",
      source: meaning.source,
      lang: meaning.lang,
      matched: meaning.matched,
      telugu: meaning.telugu,
      englishMeaning: meaning.englishMeaning || "",
      polite: meaning.polite,
      spoken: meaning.spoken,
      formal: meaning.formal,
      dialects: meaning.dialects || null,
      roman: meaning.roman,
      note: meaning.note,
      breakdown: meaning.breakdown,
      memoryAction: null,
    };

    if (meaning.matched !== "unknown") {
      memory.lastContext = result;
      saveMemory();
    }
    return result;
  }

  // Async AI-powered Regional Telugu Dialect & English Expert (Vertex AI Gemini via /api/assistant)
  // Falls back seamlessly to local dictionary/phrasebook when offline.
  async function askAsync(rawInput) {
    const input = String(rawInput || "").trim();
    if (!input) return ask(input);

    // Check instant local Memory / follow-up commands first
    const localAttempt = ask(input);
    if (localAttempt && localAttempt.memoryAction) {
      return { ...localAttempt, engine: "memory" };
    }

    // Call live Gemini Regional Telugu Expert API if hosted via server.py
    if (typeof fetch !== "undefined" && typeof location !== "undefined" && location.protocol !== "file:") {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 16000);
        const recentTurns = memory.history.slice(-6).map((h) => ({
          role: h.role,
          text: h.role === "user" ? h.text : h.telugu,
        }));
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ctrl.signal,
          body: JSON.stringify({
            text: input,
            ui_lang: memory.uiLang || "en",
            register: memory.preferredRegister || "polite",
            memory: {
              userName: memory.userName || "",
              learningGoal: memory.learningGoal || "",
              facts: (memory.facts || []).slice(0, 8).map((f) => f.text),
              recentTurns,
            },
          }),
        });
        clearTimeout(timer);
        if (res.ok) {
          const payload = await res.json();
          if (payload && payload.ok && payload.data && payload.data.telugu) {
            const d = payload.data;
            const aiResult = {
              type: "meaning",
              source: input,
              lang: {
                code: "auto",
                name: d.detected_lang || localAttempt.lang.name,
                native: d.detected_lang || localAttempt.lang.native,
              },
              matched: "ai-expert",
              engine: payload.model || "gemini-3.5-flash",
              telugu: d.telugu,
              englishMeaning: d.english_meaning || "",
              polite: d.polite || d.telugu,
              spoken: d.spoken || d.telugu,
              formal: d.formal || d.telugu,
              dialects: d.dialects || null,
              roman: d.roman || "",
              note: d.note || "",
              ttsText: d.edge_tts_text || d.telugu,
              breakdown: Array.isArray(d.word_breakdown) ? d.word_breakdown : [],
              memoryAction: null,
              cached: Boolean(payload.cached),
            };
            memory.lastContext = aiResult;
            saveMemory();
            return aiResult;
          }
        }
      } catch (_) {
        // Fall through cleanly to local mode
      }
    }

    return { ...localAttempt, engine: "local" };
  }

  function exportMemoryJson() {
    return JSON.stringify(memory, null, 2);
  }

  window.TeluguAssistant = {
    getMemory: () => memory,
    updateMemory,
    addFact,
    deleteFact,
    saveWord,
    toggleWordMastered,
    deleteWord,
    clearHistory,
    clearAllMemory,
    exportMemoryJson,
    detectLanguage,
    getTeluguMeaning,
    ask,
    askAsync,
    saveHistoryItem: (item) => {
      memory.history.push(item);
      saveMemory();
    },
  };
})();
