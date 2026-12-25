/* ==========================================================================
   Telugu Vaibhavam — Bottom-Right Telugu Assistant & Memory Widget
   NO RAG. 100% localized UI across 12 preferred languages (incl. Urdu RTL).
   Every question asked in any language gets its Telugu meaning + Edge-TTS.
   ========================================================================== */

(function () {
  "use strict";

  const UI_LANGS = [
    { code: "en", label: "English", dir: "ltr" },
    { code: "te", label: "తెలుగు (Telugu)", dir: "ltr" },
    { code: "hi", label: "हिन्दी (Hindi)", dir: "ltr" },
    { code: "ta", label: "தமிழ் (Tamil)", dir: "ltr" },
    { code: "kn", label: "ಕನ್ನಡ (Kannada)", dir: "ltr" },
    { code: "ml", label: "മലയാളം (Malayalam)", dir: "ltr" },
    { code: "mr", label: "मराठी (Marathi)", dir: "ltr" },
    { code: "bn", label: "বাংলা (Bengali)", dir: "ltr" },
    { code: "gu", label: "ગુજરાતી (Gujarati)", dir: "ltr" },
    { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)", dir: "ltr" },
    { code: "or", label: "ଓଡ଼ିଆ (Odia)", dir: "ltr" },
    { code: "ur", label: "اردو (Urdu)", dir: "rtl" },
  ];

  const UI_I18N = {
    en: {
      launcher: "Telugu Assistant",
      title: "Telugu Assistant · Memory",
      subtitle: "Ask in any language → Telugu meaning & Edge-TTS",
      clear: "Clear",
      autoTts: "Auto-TTS",
      tabChat: "Assistant",
      tabMemory: "Memory",
      tabTts: "Edge-TTS",
      placeholder: "Ask any word or question in any language…",
      send: "Send",
      meaningLabel: "Telugu Meaning:",
      polite: "Polite",
      spoken: "Spoken",
      formal: "Formal",
      play: "Listen",
      slow: "0.75×",
      stop: "Stop",
      pause: "Pause",
      resume: "Resume",
      mp3: "MP3",
      save: "Save",
      saved: "Saved",
      copy: "Copy",
      copied: "Copied",
      breakdown: "Word-by-word",
      welcome: "Hello! I am your Telugu Assistant with Memory. Switch the language dropdown at the top to use this entire assistant in your preferred language. Ask anything in any language and I will give you the Telugu meaning with Edge-TTS pronunciation!",
      ttsLive: "Edge-TTS Live ✓",
      ttsOffline: "Offline TTS",
      memProfile: "Your Profile (Remembered)",
      memName: "Your Name",
      memGoal: "Learning Goal",
      memRegister: "Default Telugu Style",
      memSaveProfile: "Save Profile",
      memSavedWords: "Saved Telugu Words & Phrases",
      memSearch: "Search saved words…",
      memEmptyWords: "No saved words yet. Click 'Save' on any reply!",
      memNotes: "Remembered Personal Notes",
      memAddNote: "Add a note to remember…",
      memAddBtn: "Add",
      memEmptyNotes: "No personal notes yet.",
      memExport: "Export Memory",
      memClearAll: "Clear All Memory",
      memMastered: "Mastered",
      memMarkDone: "Mark Learned",
      memDelete: "Delete",
      memConfirmClear: "Clear all saved words, notes, profile, and chat history?",
      ttsServer: "Edge-TTS Server",
      ttsSavedWords: "Words in Memory",
      ttsBundled: "Bundled MP3s",
      ttsCached: "Cached Dynamic MP3s",
      ttsVoice: "Edge Neural Telugu Voice",
      ttsRate: "Rate",
      ttsPitch: "Pitch",
      ttsChunk: "Sentence queue playback",
      ttsStripLatin: "Strip Roman ( ) for TTS",
      ttsReader: "Custom Edge-TTS Telugu Reader",
      ttsPlayReader: "Play (Edge-TTS)",
      ttsDownload: "Download MP3",
      ttsInspect: "Inspect Chunks",
      ttsRecheck: "Recheck Server",
      ttsSanitized: "Sanitized Edge-TTS Script",
      ttsNoteStatusLive: "Live ✓",
      ttsNoteStatusOff: "Offline Fallback",
      chips: ["Hello", "How are you?", "Thank you", "I am hungry", "Water", "My name is Ravi", "What do you remember?"],
    },
    te: {
      launcher: "తెలుగు సహాయకుడు",
      title: "తెలుగు సహాయకుడు · జ్ఞాపకం",
      subtitle: "ఏ భాషలో అడిగినా తెలుగు అర్థం & ఎడ్జ్ టీటీఎస్",
      clear: "తొలగించు",
      autoTts: "ఆటో-TTS",
      tabChat: "సహాయకుడు",
      tabMemory: "జ్ఞాపకాలు",
      tabTts: "Edge-TTS",
      placeholder: "ఏ భాషలోనైనా పదం లేదా ప్రశ్న అడగండి…",
      send: "పంపు",
      meaningLabel: "తెలుగు అర్థం:",
      polite: "మర్యాద",
      spoken: "వాడుక",
      formal: "శుద్ధ",
      play: "వినండి",
      slow: "0.75×",
      stop: "ఆపు",
      pause: "విరామం",
      resume: "కొనసాగించు",
      mp3: "MP3",
      save: "సేవ్",
      saved: "సేవ్ అయింది",
      copy: "కాపీ",
      copied: "కాపీ అయింది",
      breakdown: "పదాల వారీగా",
      welcome: "నమస్కారం అండి! నేను మీ జ్ఞాపకాలతో కూడిన తెలుగు సహాయకుడిని. పైన ఉన్న భాష ఎంపిక ద్వారా ఈ మొత్తం చాట్‌బాట్‌ను మీకు ఇష్టమైన భాషలో ఉపయోగించవచ్చు. ఏ భాషలో ప్రశ్న అడిగినా తెలుగు అర్థాన్ని ఎడ్జ్ టీటీఎస్ స్వరంతో అందిస్తాను!",
      ttsLive: "Edge-TTS లైవ్ ✓",
      ttsOffline: "ఆఫ్‌లైన్ TTS",
      memProfile: "మీ వివరాలు (జ్ఞాపకంలో)",
      memName: "మీ పేరు",
      memGoal: "అభ్యాస లక్ష్యం",
      memRegister: "తెలుగు శైలి",
      memSaveProfile: "వివరాలు సేవ్ చేయి",
      memSavedWords: "సేవ్ చేసిన తెలుగు పదాలు",
      memSearch: "పదాలను వెతకండి…",
      memEmptyWords: "ఇంకా ఏ పదాలూ సేవ్ చేయలేదు. ఏదైనా సమాధానంపై 'సేవ్' నొక్కండి!",
      memNotes: "గుర్తుంచుకున్న వ్యక్తిగత గమనికలు",
      memAddNote: "గుర్తుంచుకోవలసిన గమనిక…",
      memAddBtn: "జోడించు",
      memEmptyNotes: "ఇంకా గమనికలు లేవు.",
      memExport: "మెమరీ ఎగుమతి",
      memClearAll: "అన్ని జ్ఞాపకాలు తొలగించు",
      memMastered: "నేర్చుకున్నారు",
      memMarkDone: "నేర్చుకున్నాను",
      memDelete: "తొలగించు",
      memConfirmClear: "సేవ్ చేసిన అన్ని పదాలు, గమనికలు, చరిత్ర తొలగించాలా?",
      ttsServer: "Edge-TTS సర్వర్",
      ttsSavedWords: "మెమరీలో పదాలు",
      ttsBundled: "బండిల్ MP3లు",
      ttsCached: "క్యాష్ MP3లు",
      ttsVoice: "ఎడ్జ్ న్యూరల్ తెలుగు స్వరం",
      ttsRate: "వేగం",
      ttsPitch: "స్వర స్థాయి",
      ttsChunk: "వాక్యాల వారీగా చదువు",
      ttsStripLatin: "రోమన్ ( ) వదిలివేయి",
      ttsReader: "కస్టమ్ Edge-TTS తెలుగు రీడర్",
      ttsPlayReader: "వినండి (Edge-TTS)",
      ttsDownload: "MP3 డౌన్‌లోడ్",
      ttsInspect: "భాగాలు చూడు",
      ttsRecheck: "మళ్ళీ తనిఖీ",
      ttsSanitized: "శుద్ధి చేసిన Edge-TTS పాఠ్యం",
      ttsNoteStatusLive: "లైవ్ ✓",
      ttsNoteStatusOff: "ఆఫ్‌లైన్",
      chips: ["Hello", "How are you?", "Thank you", "నా పేరు రవి", "Water", "ఏం గుర్తుంది?"],
    },
    hi: {
      launcher: "तेलुगु सहायक",
      title: "तेलुगु सहायक · मेमोरी",
      subtitle: "किसी भी भाषा में पूछें → तेलुगु अर्थ और Edge-TTS",
      clear: "साफ़ करें",
      autoTts: "ऑटो-TTS",
      tabChat: "सहायक",
      tabMemory: "मेमोरी",
      tabTts: "Edge-TTS",
      placeholder: "किसी भी भाषा में शब्द या प्रश्न पूछें…",
      send: "भेजें",
      meaningLabel: "तेलुगु अर्थ:",
      polite: "शिष्टाचार",
      spoken: "बोलचाल",
      formal: "शुद्ध",
      play: "सुनें",
      slow: "0.75×",
      stop: "रोकें",
      pause: "विराम",
      resume: "जारी रखें",
      mp3: "MP3",
      save: "सहेजें",
      saved: "सहेजा गया",
      copy: "कॉपी",
      copied: "कॉपी हो गया",
      breakdown: "शब्द-दर-शब्द",
      welcome: "नमस्ते! मैं मेमोरी वाला आपका तेलुगु सहायक हूँ। ऊपर भाषा चुनकर इस पूरे चैटबॉट को अपनी पसंदीदा भाषा में इस्तेमाल करें। आप किसी भी भाषा में पूछें, मैं Edge-TTS आवाज़ के साथ तेलुगु अर्थ बताऊँगा!",
      ttsLive: "Edge-TTS लाइव ✓",
      ttsOffline: "ऑफ़लाइन TTS",
      memProfile: "आपकी प्रोफ़ाइल (मेमोरी में)",
      memName: "आपका नाम",
      memGoal: "सीखने का लक्ष्य",
      memRegister: "पसंदीदा तेलुगु शैली",
      memSaveProfile: "प्रोफ़ाइल सहेजें",
      memSavedWords: "सहेजे गए तेलुगु शब्द",
      memSearch: "शब्द खोजें…",
      memEmptyWords: "अभी कोई शब्द सहेजा नहीं गया। किसी भी उत्तर पर 'सहेजें' दबाएँ!",
      memNotes: "व्यक्तिगत नोट्स",
      memAddNote: "याद रखने के लिए नोट लिखें…",
      memAddBtn: "जोड़ें",
      memEmptyNotes: "अभी कोई नोट नहीं है।",
      memExport: "मेमोरी निर्यात",
      memClearAll: "सारी मेमोरी साफ़ करें",
      memMastered: "सीख लिया",
      memMarkDone: "सीखा चिह्नित करें",
      memDelete: "हटाएँ",
      memConfirmClear: "क्या सभी सहेजे गए शब्द, नोट्स और चैट इतिहास हटाएँ?",
      ttsServer: "Edge-TTS सर्वर",
      ttsSavedWords: "मेमोरी में शब्द",
      ttsBundled: "मौजूदा MP3",
      ttsCached: "कैश MP3",
      ttsVoice: "Edge न्यूरल तेलुगु आवाज़",
      ttsRate: "गति",
      ttsPitch: "पिच",
      ttsChunk: "वाक्य-दर-वाक्य चलाएँ",
      ttsStripLatin: "TTS से रोमन ( ) हटाएँ",
      ttsReader: "कस्टम Edge-TTS तेलुगु रीडर",
      ttsPlayReader: "सुनें (Edge-TTS)",
      ttsDownload: "MP3 डाउनलोड",
      ttsInspect: "भाग देखें",
      ttsRecheck: "पुनः जाँचें",
      ttsSanitized: "साफ़ किया गया Edge-TTS पाठ",
      ttsNoteStatusLive: "लाइव ✓",
      ttsNoteStatusOff: "ऑफ़लाइन",
      chips: ["नमस्ते", "आप कैसे हैं?", "धन्यवाद", "पानी", "मेरा नाम रवि है", "खाना"],
    },
    ta: {
      launcher: "தெலுங்கு உதவியாளர்",
      title: "தெலுங்கு உதவியாளர் · நினைவகம்",
      subtitle: "எந்த மொழியிலும் கேளுங்கள் → தெலுங்கு அர்த்தம் & Edge-TTS",
      clear: "அழி",
      autoTts: "ஆட்டோ-TTS",
      tabChat: "உதவியாளர்",
      tabMemory: "நினைவகம்",
      tabTts: "Edge-TTS",
      placeholder: "எந்த மொழியிலும் வார்த்தை அல்லது கேள்வி கேளுங்கள்…",
      send: "அனுப்பு",
      meaningLabel: "தெலுங்கு அர்த்தம்:",
      polite: "மரியாதை",
      spoken: "பேச்சு",
      formal: "தூய",
      play: "கேள்",
      slow: "0.75×",
      stop: "நிறுத்து",
      pause: "இடைநிறுத்து",
      resume: "தொடர்",
      mp3: "MP3",
      save: "சேமி",
      saved: "சேமிக்கப்பட்டது",
      copy: "நகலெடு",
      copied: "நகலெடுக்கப்பட்டது",
      breakdown: "சொல் வாரியாக",
      welcome: "வணக்கம்! நான் நினைவகத்துடன் கூடிய உங்கள் தெலுங்கு உதவியாளர். மேலே உள்ள மொழி தேர்வில் உங்கள் விருப்ப மொழியைத் தேர்ந்தெடுத்து இந்த முழு செயலியையும் பயன்படுத்தலாம்!",
      ttsLive: "Edge-TTS நேரலை ✓",
      ttsOffline: "ஆஃப்லைன் TTS",
      memProfile: "உங்கள் விவரம்",
      memName: "உங்கள் பெயர்",
      memGoal: "கற்றல் இலக்கு",
      memRegister: "தெலுங்கு நடை",
      memSaveProfile: "சேமி",
      memSavedWords: "சேமித்த தெலுங்கு வார்த்தைகள்",
      memSearch: "வார்த்தைகளைத் தேடு…",
      memEmptyWords: "இன்னும் வார்த்தைகள் சேமிக்கப்படவில்லை.",
      memNotes: "தனிப்பட்ட குறிப்புகள்",
      memAddNote: "நினைவில் கொள்ள குறிப்பு…",
      memAddBtn: "சேர்",
      memEmptyNotes: "குறிப்புகள் இல்லை.",
      memExport: "நினைவகம் ஏற்றுமதி",
      memClearAll: "அனைத்தும் அழி",
      memMastered: "கற்றாயிற்று",
      memMarkDone: "கற்றதாகக் குறி",
      memDelete: "நீக்கு",
      memConfirmClear: "சேமித்த அனைத்து நினைவகத்தையும் அழிக்கவா?",
      ttsServer: "Edge-TTS சர்வர்",
      ttsSavedWords: "சேமித்த சொற்கள்",
      ttsBundled: "உள்ளமைந்த MP3",
      ttsCached: "தற்காலிக MP3",
      ttsVoice: "Edge தெலுங்கு குரல்",
      ttsRate: "வேகம்",
      ttsPitch: "சுருதி",
      ttsChunk: "வாக்கிய வரிசையில் படி",
      ttsStripLatin: "ரோமன் ( ) நீக்கு",
      ttsReader: "தனிப்பயன் Edge-TTS வாசிப்பான்",
      ttsPlayReader: "கேள் (Edge-TTS)",
      ttsDownload: "MP3 பதிவிறக்கம்",
      ttsInspect: "பகுதிகள் பார்",
      ttsRecheck: "மீண்டும் சரிபார்",
      ttsSanitized: "சுத்திகரிக்கப்பட்ட உரை",
      ttsNoteStatusLive: "நேரலை ✓",
      ttsNoteStatusOff: "ஆஃப்லைன்",
      chips: ["வணக்கம்", "எப்படி இருக்கிறீர்கள்?", "நன்றி", "தண்ணீர்", "உணவு"],
    },
    kn: {
      launcher: "ತೆಲುಗು ಸಹಾಯಕ",
      title: "ತೆಲುಗು ಸಹಾಯಕ · ನೆನಪು",
      subtitle: "ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಕೇಳಿ → ತೆಲುಗು ಅರ್ಥ & Edge-TTS",
      clear: "ಅಳಿಸಿ",
      autoTts: "ಆಟೋ-TTS",
      tabChat: "ಸಹಾಯಕ",
      tabMemory: "ನೆನಪು",
      tabTts: "Edge-TTS",
      placeholder: "ಯಾವುದೇ ಭಾಷೆಯಲ್ಲಿ ಪದ ಅಥವಾ ಪ್ರಶ್ನೆ ಕೇಳಿ…",
      send: "ಕಳುಹಿಸಿ",
      meaningLabel: "ತೆಲುಗು ಅರ್ಥ:",
      polite: "ಗೌರವ",
      spoken: "ಆಡುಭಾಷೆ",
      formal: "ಶುದ್ಧ",
      play: "ಕೇಳಿ",
      slow: "0.75×",
      stop: "ನಿಲ್ಲಿಸಿ",
      pause: "ವಿರಾಮ",
      resume: "ಮುಂದುವರಿಸಿ",
      mp3: "MP3",
      save: "ಉಳಿಸಿ",
      saved: "ಉಳಿಸಲಾಗಿದೆ",
      copy: "ನಕಲು",
      copied: "ನಕಲಿಸಲಾಗಿದೆ",
      breakdown: "ಪದಶಃ ಅರ್ಥ",
      welcome: "ನಮಸ್ಕಾರ! ನಾನು ನೆನಪಿನೊಂದಿಗೆ ನಿಮ್ಮ ತೆಲುಗು ಸಹಾಯಕ. ಮೇಲೆ ನಿಮ್ಮ ಇಷ್ಟದ ಭಾಷೆಯನ್ನು ಆರಿಸಿ, ಪೂರ್ತಿ ಚಾಟ್‌ಬಾಟ್ ಅದೇ ಭಾಷೆಯಲ್ಲಿ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ!",
      ttsLive: "Edge-TTS ಲೈವ್ ✓",
      ttsOffline: "ಆಫ್‌ಲೈನ್ TTS",
      memProfile: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್",
      memName: "ನಿಮ್ಮ ಹೆಸರು",
      memGoal: "ಕಲಿಕೆಯ ಗುರಿ",
      memRegister: "ತೆಲುಗು ಶೈಲಿ",
      memSaveProfile: "ಉಳಿಸಿ",
      memSavedWords: "ಉಳಿಸಿದ ತೆಲುಗು ಪದಗಳು",
      memSearch: "ಪದಗಳನ್ನು ಹುಡುಕಿ…",
      memEmptyWords: "ಇನ್ನೂ ಯಾವುದೇ ಪದಗಳು ಉಳಿಸಲಾಗಿಲ್ಲ.",
      memNotes: "ವೈಯಕ್ತಿಕ ಟಿಪ್ಪಣಿಗಳು",
      memAddNote: "ನೆನಪಿಡಲು ಟಿಪ್ಪಣಿ…",
      memAddBtn: "ಸೇರಿಸಿ",
      memEmptyNotes: "ಟಿಪ್ಪಣಿಗಳಿಲ್ಲ.",
      memExport: "ನೆನಪು ರಫ್ತು",
      memClearAll: "ಎಲ್ಲಾ ಅಳಿಸಿ",
      memMastered: "ಕಲಿತಿದ್ದೀರಿ",
      memMarkDone: "ಕಲಿತೆ ಎಂದು ಗುರುತು",
      memDelete: "ತೆಗೆ",
      memConfirmClear: "ಎಲ್ಲಾ ಉಳಿಸಿದ ಪದಗಳು ಮತ್ತು ಟಿಪ್ಪಣಿಗಳನ್ನು ಅಳಿಸಬೇಕೆ?",
      ttsServer: "Edge-TTS ಸರ್ವರ್",
      ttsSavedWords: "ನೆನಪಿನಲ್ಲಿ ಪದಗಳು",
      ttsBundled: "ಒಳಗೊಂಡ MP3",
      ttsCached: "ಕ್ಯಾಶ್ MP3",
      ttsVoice: "Edge ತೆಲುಗು ಧ್ವನಿ",
      ttsRate: "ವೇಗ",
      ttsPitch: "ಪಿಚ್",
      ttsChunk: "ವಾಕ್ಯ ಕ್ರಮದಲ್ಲಿ ಓದಿ",
      ttsStripLatin: "ರೋಮನ್ ( ) ತೆಗೆ",
      ttsReader: "ಕಸ್ಟಮ್ Edge-TTS ರೀಡರ್",
      ttsPlayReader: "ಕೇಳಿ (Edge-TTS)",
      ttsDownload: "MP3 ಡೌನ್‌ಲೋಡ್",
      ttsInspect: "ಭಾಗಗಳನ್ನು ನೋಡಿ",
      ttsRecheck: "ಮರು ಪರಿಶೀಲಿಸಿ",
      ttsSanitized: "ಶುದ್ಧೀಕರಿಸಿದ ಪಠ್ಯ",
      ttsNoteStatusLive: "ಲೈವ್ ✓",
      ttsNoteStatusOff: "ಆಫ್‌ಲೈನ್",
      chips: ["ನಮಸ್ಕಾರ", "ಹೇಗಿದ್ದೀರಾ?", "ಧನ್ಯವಾದಗಳು", "ನೀರು", "ಆಹಾರ"],
    },
    ml: {
      launcher: "തെലുങ്ക് സഹായി",
      title: "തെലുങ്ക് സഹായി · ഓർമ്മ",
      subtitle: "ഏത് ഭാഷയിലും ചോദിക്കൂ → തെലുങ്ക് അർത്ഥം & Edge-TTS",
      clear: "മായ്ക്കുക",
      autoTts: "ഓട്ടോ-TTS",
      tabChat: "സഹായി",
      tabMemory: "ഓർമ്മ",
      tabTts: "Edge-TTS",
      placeholder: "ഏത് ഭാഷയിലും വാക്ക് അല്ലെങ്കിൽ ചോദ്യം ചോദിക്കൂ…",
      send: "അയയ്ക്കുക",
      meaningLabel: "തെലുങ്ക് അർത്ഥം:",
      polite: "മര്യാദ",
      spoken: "സംസാരം",
      formal: "ശുദ്ധം",
      play: "കേൾക്കുക",
      slow: "0.75×",
      stop: "നിർത്തുക",
      pause: "താൽക്കാലികം",
      resume: "തുടരുക",
      mp3: "MP3",
      save: "സേവ്",
      saved: "സേവ് ചെയ്തു",
      copy: "പകർത്തുക",
      copied: "പകർത്തി",
      breakdown: "പദം തിരിച്ച്",
      welcome: "നമസ്കാരം! ഞാൻ ഓർമ്മയുള്ള നിങ്ങളുടെ തെലുങ്ക് സഹായിയാണ്. മുകളിൽ നിങ്ങളുടെ ഭാഷ തിരഞ്ഞെടുക്കുക, മുഴുവൻ ചാറ്റ്‌ബോട്ടും ആ ഭാഷയിൽ പ്രവർത്തിക്കും!",
      ttsLive: "Edge-TTS ലൈവ് ✓",
      ttsOffline: "ഓഫ്‌ലൈൻ TTS",
      memProfile: "നിങ്ങളുടെ പ്രൊഫൈൽ",
      memName: "നിങ്ങളുടെ പേര്",
      memGoal: "പഠന ലക്ഷ്യം",
      memRegister: "തെലുങ്ക് ശൈലി",
      memSaveProfile: "സേവ് ചെയ്യുക",
      memSavedWords: "സേവ് ചെയ്ത തെലുങ്ക് വാക്കുകൾ",
      memSearch: "തിരയുക…",
      memEmptyWords: "വാക്കുകളൊന്നും സേവ് ചെയ്തിട്ടില്ല.",
      memNotes: "കുറിപ്പുകൾ",
      memAddNote: "ഓർക്കേണ്ട കുറിപ്പ്…",
      memAddBtn: "ചേർക്കുക",
      memEmptyNotes: "കുറിപ്പുകളൊന്നുമില്ല.",
      memExport: "ഓർമ്മ എക്സ്പോർട്ട്",
      memClearAll: "എല്ലാം മായ്ക്കുക",
      memMastered: "പഠിച്ചു",
      memMarkDone: "പഠിച്ചതായി അടയാളപ്പെടുത്തുക",
      memDelete: "നീക്കം ചെയ്യുക",
      memConfirmClear: "സേവ് ചെയ്ത എല്ലാ വിവരങ്ങളും മായ്ക്കണോ?",
      ttsServer: "Edge-TTS സെർവർ",
      ttsSavedWords: "ഓർമ്മയിലെ വാക്കുകൾ",
      ttsBundled: "ഉൾപ്പെടുത്തിയ MP3",
      ttsCached: "കാഷ് MP3",
      ttsVoice: "Edge തെലുങ്ക് ശബ്ദം",
      ttsRate: "വേഗം",
      ttsPitch: "പിച്ച്",
      ttsChunk: "വാക്യം തിരിച്ച് വായിക്കുക",
      ttsStripLatin: "റോമൻ ( ) ഒഴിവാക്കുക",
      ttsReader: "കസ്റ്റം Edge-TTS റീഡർ",
      ttsPlayReader: "കേൾക്കുക (Edge-TTS)",
      ttsDownload: "MP3 ഡൗൺലോഡ്",
      ttsInspect: "ഭാഗങ്ങൾ കാണുക",
      ttsRecheck: "വീണ്ടും പരിശോധിക്കുക",
      ttsSanitized: "ശുദ്ധീകരിച്ച പാഠം",
      ttsNoteStatusLive: "ലൈവ് ✓",
      ttsNoteStatusOff: "ഓഫ്‌ലൈൻ",
      chips: ["നമസ്കാരം", "സുഖമാണോ?", "നന്ദി", "വെള്ളം", "ഭക്ഷണം"],
    },
    mr: {
      launcher: "तेलुगु मदतनीस",
      title: "तेलुगु मदतनीस · स्मृती",
      subtitle: "कोणत्याही भाषेत विचारा → तेलुगु अर्थ आणि Edge-TTS",
      clear: "साफ करा",
      autoTts: "ऑटो-TTS",
      tabChat: "मदतनीस",
      tabMemory: "स्मृती",
      tabTts: "Edge-TTS",
      placeholder: "कोणत्याही भाषेत शब्द किंवा प्रश्न विचारा…",
      send: "पाठवा",
      meaningLabel: "तेलुगु अर्थ:",
      polite: "आदरयुक्त",
      spoken: "बोलचाल",
      formal: "शुद्ध",
      play: "ऐका",
      slow: "0.75×",
      stop: "थांबवा",
      pause: "विराम",
      resume: "सुरू करा",
      mp3: "MP3",
      save: "जतन करा",
      saved: "जतन झाले",
      copy: "कॉपी",
      copied: "कॉपी झाले",
      breakdown: "शब्दशः अर्थ",
      welcome: "नमस्कार! मी स्मृतीसह तुमचा तेलुगु मदतनीस आहे. वर तुमची आवडती भाषा निवडा, संपूर्ण चॅटबॉट त्या भाषेत दिसेल!",
      ttsLive: "Edge-TTS लाइव्ह ✓",
      ttsOffline: "ऑफलाइन TTS",
      memProfile: "तुमची माहिती",
      memName: "तुमचे नाव",
      memGoal: "शिकण्याचे ध्येय",
      memRegister: "तेलुगु शैली",
      memSaveProfile: "जतन करा",
      memSavedWords: "जतन केलेले तेलुगु शब्द",
      memSearch: "शब्द शोधा…",
      memEmptyWords: "अद्याप शब्द जतन केलेले नाहीत.",
      memNotes: "वैयक्तिक नोंदी",
      memAddNote: "लक्षात ठेवण्यासाठी नोंद…",
      memAddBtn: "जोडा",
      memEmptyNotes: "नोंदी नाहीत.",
      memExport: "स्मृती निर्यात",
      memClearAll: "सर्व साफ करा",
      memMastered: "शिकलो",
      memMarkDone: "शिकलो म्हणून खूण",
      memDelete: "काढा",
      memConfirmClear: "सर्व जतन केलेली माहिती काढून टाकायची का?",
      ttsServer: "Edge-TTS सर्व्हर",
      ttsSavedWords: "स्मृतीतील शब्द",
      ttsBundled: "एकत्रित MP3",
      ttsCached: "कॅश MP3",
      ttsVoice: "Edge तेलुगु आवाज",
      ttsRate: "वेग",
      ttsPitch: "पिच",
      ttsChunk: "वाक्यनिहाय वाचा",
      ttsStripLatin: "रोमन ( ) काढा",
      ttsReader: "कस्टम Edge-TTS वाचक",
      ttsPlayReader: "ऐका (Edge-TTS)",
      ttsDownload: "MP3 डाउनलोड",
      ttsInspect: "भाग पहा",
      ttsRecheck: "पुन्हा तपासा",
      ttsSanitized: "स्वच्छ केलेला मजकूर",
      ttsNoteStatusLive: "लाइव्ह ✓",
      ttsNoteStatusOff: "ऑफलाइन",
      chips: ["नमस्कार", "आप कैसे हैं?", "धन्यवाद", "पानी", "खाना"],
    },
    bn: {
      launcher: "তেলুগু সহায়ক",
      title: "তেলুগু সহায়ক · স্মৃতি",
      subtitle: "যেকোনো ভাষায় জিজ্ঞাসা করুন → তেলুগু অর্থ ও Edge-TTS",
      clear: "মুছুন",
      autoTts: "অটো-TTS",
      tabChat: "সহায়ক",
      tabMemory: "স্মৃতি",
      tabTts: "Edge-TTS",
      placeholder: "যেকোনো ভাষায় শব্দ বা প্রশ্ন লিখুন…",
      send: "পাঠান",
      meaningLabel: "তেলুগু অর্থ:",
      polite: "ভদ্র",
      spoken: "কথ্য",
      formal: "সাধু",
      play: "শুনুন",
      slow: "0.75×",
      stop: "থামান",
      pause: "বিরতি",
      resume: "চালিয়ে যান",
      mp3: "MP3",
      save: "সংরক্ষণ",
      saved: "সংরক্ষিত",
      copy: "কপি",
      copied: "কপি হয়েছে",
      breakdown: "শব্দে শব্দে",
      welcome: "নমস্কার! আমি স্মৃতিসহ আপনার তেলুগু সহায়ক। উপরে আপনার পছন্দের ভাষা বেছে নিন, পুরো চ্যাটবটটি সেই ভাষায় দেখাবে!",
      ttsLive: "Edge-TTS লাইভ ✓",
      ttsOffline: "অফলাইন TTS",
      memProfile: "আপনার প্রোফাইল",
      memName: "আপনার নাম",
      memGoal: "শেখার লক্ষ্য",
      memRegister: "তেলুগু শৈলী",
      memSaveProfile: "সংরক্ষণ করুন",
      memSavedWords: "সংরক্ষিত তেলুগু শব্দ",
      memSearch: "শব্দ খুঁজুন…",
      memEmptyWords: "এখনও কোনো শব্দ সংরক্ষিত হয়নি।",
      memNotes: "ব্যক্তিগত নোট",
      memAddNote: "মনে রাখার নোট লিখুন…",
      memAddBtn: "যোগ করুন",
      memEmptyNotes: "কোনো নোট নেই।",
      memExport: "স্মৃতি রপ্তানি",
      memClearAll: "সব মুছুন",
      memMastered: "শেখা হয়েছে",
      memMarkDone: "শেখা হিসেবে চিহ্নিত করুন",
      memDelete: "মুছুন",
      memConfirmClear: "সব সংরক্ষিত শব্দ, নোট এবং ইতিহাস মুছে ফেলবেন?",
      ttsServer: "Edge-TTS সার্ভার",
      ttsSavedWords: "স্মৃতিতে শব্দ",
      ttsBundled: "বান্ডেল MP3",
      ttsCached: "ক্যাশ MP3",
      ttsVoice: "Edge তেলুগু কণ্ঠস্বর",
      ttsRate: "গতি",
      ttsPitch: "পিচ",
      ttsChunk: "বাক্য অনুযায়ী পড়ুন",
      ttsStripLatin: "রোমান ( ) বাদ দিন",
      ttsReader: "কাস্টম Edge-TTS রিডার",
      ttsPlayReader: "শুনুন (Edge-TTS)",
      ttsDownload: "MP3 ডাউনলোড",
      ttsInspect: "অংশ দেখুন",
      ttsRecheck: "আবার যাচাই করুন",
      ttsSanitized: "পরিষ্কৃত পাঠ্য",
      ttsNoteStatusLive: "লাইভ ✓",
      ttsNoteStatusOff: "অফলাইন",
      chips: ["নমস্কার", "কেমন আছেন?", "ধন্যবাদ", "জল", "খাবার"],
    },
    gu: {
      launcher: "તેલુગુ સહાયક",
      title: "તેલુગુ સહાયક · સ્મૃતિ",
      subtitle: "કોઈપણ ભાષામાં પૂછો → તેલુગુ અર્થ અને Edge-TTS",
      clear: "સાફ કરો",
      autoTts: "ઓટો-TTS",
      tabChat: "સહાયક",
      tabMemory: "સ્મૃતિ",
      tabTts: "Edge-TTS",
      placeholder: "કોઈપણ ભાષામાં શબ્દ અથવા પ્રશ્ન પૂછો…",
      send: "મોકલો",
      meaningLabel: "તેલુગુ અર્થ:",
      polite: "વિનમ્ર",
      spoken: "બોલચાલ",
      formal: "શુદ્ધ",
      play: "સાંભળો",
      slow: "0.75×",
      stop: "બંધ",
      pause: "વિરામ",
      resume: "ચાલુ",
      mp3: "MP3",
      save: "સાચવો",
      saved: "સચવાયું",
      copy: "કોપી",
      copied: "કોપી થયું",
      breakdown: "શબ્દવાર",
      welcome: "નમસ્તે! હું સ્મૃતિ સાથે તમારો તેલુગુ સહાયક છું. ઉપર તમારી મનપસંદ ભાષા પસંદ કરો!",
      ttsLive: "Edge-TTS લાઇવ ✓",
      ttsOffline: "ઓફલાઇન TTS",
      memProfile: "તમારી પ્રોફાઇલ",
      memName: "તમારું નામ",
      memGoal: "શીખવાનું ધ્યેય",
      memRegister: "તેલુગુ શૈલી",
      memSaveProfile: "સાચવો",
      memSavedWords: "સાચવેલા તેલુગુ શબ્દો",
      memSearch: "શબ્દો શોધો…",
      memEmptyWords: "હજુ સુધી કોઈ શબ્દો સાચવ્યા નથી.",
      memNotes: "અંગત નોંધો",
      memAddNote: "યાદ રાખવા નોંધ…",
      memAddBtn: "ઉમેરો",
      memEmptyNotes: "કોઈ નોંધ નથી.",
      memExport: "નિકાસ કરો",
      memClearAll: "બધું સાફ કરો",
      memMastered: "શીખ્યા",
      memMarkDone: "શીખ્યા નિશાની",
      memDelete: "કાઢો",
      memConfirmClear: "બધી સાચવેલી માહિતી સાફ કરવી છે?",
      ttsServer: "Edge-TTS સર્વર",
      ttsSavedWords: "યાદમાં શબ્દો",
      ttsBundled: "બંડલ MP3",
      ttsCached: "કેશ MP3",
      ttsVoice: "Edge તેલુગુ અવાજ",
      ttsRate: "ઝડપ",
      ttsPitch: "પિચ",
      ttsChunk: "વાક્યવાર વાંચો",
      ttsStripLatin: "રોમન ( ) હટાવો",
      ttsReader: "કસ્ટમ Edge-TTS રીડર",
      ttsPlayReader: "સાંભળો",
      ttsDownload: "MP3 ડાઉનલોડ",
      ttsInspect: "ભાગો જુઓ",
      ttsRecheck: "ફરી તપાસો",
      ttsSanitized: "સ્વચ્છ લખાણ",
      ttsNoteStatusLive: "લાઇવ ✓",
      ttsNoteStatusOff: "ઓફલાઇન",
      chips: ["નમસ્તે", "કેમ છો?", "આભાર", "પાણી", "ખોરાક"],
    },
    pa: {
      launcher: "ਤੇਲੁਗੂ ਸਹਾਇਕ",
      title: "ਤੇਲੁਗੂ ਸਹਾਇਕ · ਯਾਦਦਾਸ਼ਤ",
      subtitle: "ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਪੁੱਛੋ → ਤੇਲੁਗੂ ਅਰਥ ਤੇ Edge-TTS",
      clear: "ਸਾਫ਼ ਕਰੋ",
      autoTts: "ਆਟੋ-TTS",
      tabChat: "ਸਹਾਇਕ",
      tabMemory: "ਯਾਦਦਾਸ਼ਤ",
      tabTts: "Edge-TTS",
      placeholder: "ਕਿਸੇ ਵੀ ਭਾਸ਼ਾ ਵਿੱਚ ਸ਼ਬਦ ਜਾਂ ਸਵਾਲ ਪੁੱਛੋ…",
      send: "ਭੇਜੋ",
      meaningLabel: "ਤੇਲੁਗੂ ਅਰਥ:",
      polite: "ਸਤਿਕਾਰਯੋਗ",
      spoken: "ਬੋਲਚਾਲ",
      formal: "ਸ਼ੁੱਧ",
      play: "ਸੁਣੋ",
      slow: "0.75×",
      stop: "ਰੋਕੋ",
      pause: "ਰੁਕੋ",
      resume: "ਜਾਰੀ",
      mp3: "MP3",
      save: "ਸੰਭਾਲੋ",
      saved: "ਸੰਭਾਲਿਆ",
      copy: "ਕਾਪੀ",
      copied: "ਕਾਪੀ ਹੋਇਆ",
      breakdown: "ਸ਼ਬਦ ਅਨੁਸਾਰ",
      welcome: "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਯਾਦਦਾਸ਼ਤ ਵਾਲਾ ਤੁਹਾਡਾ ਤੇਲੁਗੂ ਸਹਾਇਕ ਹਾਂ। ਉੱਪਰੋਂ ਆਪਣੀ ਮਨਪਸੰਦ ਭਾਸ਼ਾ ਚੁਣੋ!",
      ttsLive: "Edge-TTS ਲਾਈਵ ✓",
      ttsOffline: "ਆਫ਼ਲਾਈਨ TTS",
      memProfile: "ਤੁਹਾਡੀ ਪ੍ਰੋਫ਼ਾਈਲ",
      memName: "ਤੁਹਾਡਾ ਨਾਮ",
      memGoal: "ਸਿੱਖਣ ਦਾ ਟੀਚਾ",
      memRegister: "ਤੇਲੁਗੂ ਸ਼ੈਲੀ",
      memSaveProfile: "ਸੰਭਾਲੋ",
      memSavedWords: "ਸੰਭਾਲੇ ਤੇਲੁਗੂ ਸ਼ਬਦ",
      memSearch: "ਖੋਜੋ…",
      memEmptyWords: "ਅਜੇ ਕੋਈ ਸ਼ਬਦ ਨਹੀਂ ਸੰਭਾਲਿਆ।",
      memNotes: "ਨਿੱਜੀ ਨੋਟਸ",
      memAddNote: "ਯਾਦ ਰੱਖਣ ਲਈ ਨੋਟ…",
      memAddBtn: "ਜੋੜੋ",
      memEmptyNotes: "ਕੋਈ ਨੋਟ ਨਹੀਂ।",
      memExport: "ਨਿਰਯਾਤ",
      memClearAll: "ਸਭ ਸਾਫ਼ ਕਰੋ",
      memMastered: "ਸਿੱਖ ਲਿਆ",
      memMarkDone: "ਸਿੱਖਿਆ",
      memDelete: "ਹਟਾਓ",
      memConfirmClear: "ਸਾਰੀ ਯਾਦਦਾਸ਼ਤ ਸਾਫ਼ ਕਰਨੀ ਹੈ?",
      ttsServer: "Edge-TTS ਸਰਵਰ",
      ttsSavedWords: "ਯਾਦ ਵਿੱਚ ਸ਼ਬਦ",
      ttsBundled: "ਸ਼ਾਮਲ MP3",
      ttsCached: "ਕੈਸ਼ MP3",
      ttsVoice: "Edge ਤੇਲੁਗੂ ਆਵਾਜ਼",
      ttsRate: "ਰਫ਼ਤਾਰ",
      ttsPitch: "ਪਿੱਚ",
      ttsChunk: "ਵਾਕ ਵਾਰ ਪੜ੍ਹੋ",
      ttsStripLatin: "ਰੋਮਨ ( ) ਹਟਾਓ",
      ttsReader: "ਕਸਟਮ Edge-TTS ਰੀਡਰ",
      ttsPlayReader: "ਸੁਣੋ",
      ttsDownload: "MP3 ਡਾਊਨਲੋਡ",
      ttsInspect: "ਹਿੱਸੇ ਵੇਖੋ",
      ttsRecheck: "ਮੁੜ ਜਾਂਚੋ",
      ttsSanitized: "ਸਾਫ਼ ਟੈਕਸਟ",
      ttsNoteStatusLive: "ਲਾਈਵ ✓",
      ttsNoteStatusOff: "ਆਫ਼ਲਾਈਨ",
      chips: ["ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ", "ਤੁਸੀਂ ਕਿਵੇਂ ਹੋ?", "ਧੰਨਵਾਦ", "Water", "Food"],
    },
    or: {
      launcher: "ତେଲୁଗୁ ସହାୟକ",
      title: "ତେଲୁଗୁ ସହାୟକ · ସ୍ମୃତି",
      subtitle: "ଯେକୌଣସି ଭାଷାରେ ପଚାରନ୍ତୁ → ତେଲୁଗୁ ଅର୍ଥ ଓ Edge-TTS",
      clear: "ସଫା କରନ୍ତୁ",
      autoTts: "ଅଟୋ-TTS",
      tabChat: "ସହାୟକ",
      tabMemory: "ସ୍ମୃତି",
      tabTts: "Edge-TTS",
      placeholder: "ଯେକୌଣସି ଭାଷାରେ ଶବ୍ଦ ବା ପ୍ରଶ୍ନ ପଚାରନ୍ତୁ…",
      send: "ପଠାନ୍ତୁ",
      meaningLabel: "ତେଲୁଗୁ ଅର୍ଥ:",
      polite: "ନମ୍ର",
      spoken: "କଥିତ",
      formal: "ଶୁଦ୍ଧ",
      play: "ଶୁଣନ୍ତୁ",
      slow: "0.75×",
      stop: "ବନ୍ଦ",
      pause: "ବିରାମ",
      resume: "ଚାଲୁ",
      mp3: "MP3",
      save: "ସଂରକ୍ଷଣ",
      saved: "ସଂରକ୍ଷିତ",
      copy: "କପି",
      copied: "କପି ହେଲା",
      breakdown: "ଶବ୍ଦ ଅନୁସାରେ",
      welcome: "ନମସ୍କାର! ମୁଁ ସ୍ମୃତି ସହ ଆପଣଙ୍କ ତେଲୁଗୁ ସହାୟକ। ଉପରେ ଆପଣଙ୍କ ପସନ୍ଦର ଭାଷା ବାଛନ୍ତୁ!",
      ttsLive: "Edge-TTS ଲାଇଭ୍ ✓",
      ttsOffline: "ଅଫଲାଇନ୍ TTS",
      memProfile: "ଆପଣଙ୍କ ପ୍ରୋଫାଇଲ୍",
      memName: "ଆପଣଙ୍କ ନାମ",
      memGoal: "ଶିଖିବାର ଲକ୍ଷ୍ୟ",
      memRegister: "ତେଲୁଗୁ ଶୈଳୀ",
      memSaveProfile: "ସଂରକ୍ଷଣ କରନ୍ତୁ",
      memSavedWords: "ସଂରକ୍ଷିତ ତେଲୁଗୁ ଶବ୍ଦ",
      memSearch: "ଖୋଜନ୍ତୁ…",
      memEmptyWords: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଶବ୍ଦ ସଂରକ୍ଷିତ ହୋଇନାହିଁ।",
      memNotes: "ବ୍ୟକ୍ତିଗତ ନୋଟ୍",
      memAddNote: "ମନେ ରଖିବା ପାଇଁ ନୋଟ୍…",
      memAddBtn: "ଯୋଡ଼ନ୍ତୁ",
      memEmptyNotes: "କୌଣସି ନୋଟ୍ ନାହିଁ।",
      memExport: "ଏକ୍ସପୋର୍ଟ",
      memClearAll: "ସବୁ ସଫା କରନ୍ତୁ",
      memMastered: "ଶିଖିଲି",
      memMarkDone: "ଶିଖିଲି ଚିହ୍ନଟ",
      memDelete: "ହଟାନ୍ତୁ",
      memConfirmClear: "ସମସ୍ତ ସ୍ମୃତି ସଫା କରିବେ କି?",
      ttsServer: "Edge-TTS ସର୍ଭର୍",
      ttsSavedWords: "ସ୍ମୃତିରେ ଶବ୍ଦ",
      ttsBundled: "ବଣ୍ଡଲ୍ MP3",
      ttsCached: "କ୍ୟାଶ୍ MP3",
      ttsVoice: "Edge ତେଲୁଗୁ ସ୍ୱର",
      ttsRate: "ଗତି",
      ttsPitch: "ପିଚ୍",
      ttsChunk: "ବାକ୍ୟ କ୍ରମରେ ପଢ଼ନ୍ତୁ",
      ttsStripLatin: "ରୋମାନ୍ ( ) ହଟାନ୍ତୁ",
      ttsReader: "କଷ୍ଟମ୍ Edge-TTS ରିଡର୍",
      ttsPlayReader: "ଶୁଣନ୍ତୁ",
      ttsDownload: "MP3 ଡାଉନଲୋଡ୍",
      ttsInspect: "ଭାଗ ଦେଖନ୍ତୁ",
      ttsRecheck: "ପୁନଃ ଯାଞ୍ଚ",
      ttsSanitized: "ପରିଷ୍କୃତ ପାଠ୍ୟ",
      ttsNoteStatusLive: "ଲାଇଭ୍ ✓",
      ttsNoteStatusOff: "ଅଫଲାଇନ୍",
      chips: ["ନମସ୍କାର", "ଆପଣ କେମିତି ଅଛନ୍ତି?", "ଧନ୍ୟବାଦ", "Water", "Food"],
    },
    ur: {
      launcher: "تیلگو معاون",
      title: "تیلگو معاون · میموری",
      subtitle: "کسی بھی زبان میں پوچھیں ← تیلگو مطلب اور Edge-TTS",
      clear: "صاف کریں",
      autoTts: "آٹو-TTS",
      tabChat: "معاون",
      tabMemory: "میموری",
      tabTts: "Edge-TTS",
      placeholder: "کسی بھی زبان میں لفظ یا سوال پوچھیں…",
      send: "بھیجیں",
      meaningLabel: "تیلگو مطلب:",
      polite: "مہذب",
      spoken: "بول چال",
      formal: "خالص",
      play: "سنیں",
      slow: "0.75×",
      stop: "روکیں",
      pause: "وقفہ",
      resume: "جاری",
      mp3: "MP3",
      save: "محفوظ",
      saved: "محفوظ ہوگیا",
      copy: "کاپی",
      copied: "کاپی ہوگیا",
      breakdown: "لفظ بہ لفظ",
      welcome: "السلام علیکم! میں میموری والا آپ کا تیلگو معاون ہوں۔ اوپر اپنی پسندیدہ زبان منتخب کریں، پورا چیٹ بوٹ اسی زبان میں نظر آئے گا!",
      ttsLive: "Edge-TTS لائیو ✓",
      ttsOffline: "آف لائن TTS",
      memProfile: "آپ کی پروفائل",
      memName: "آپ کا نام",
      memGoal: "سیکھنے کا مقصد",
      memRegister: "تیلگو انداز",
      memSaveProfile: "محفوظ کریں",
      memSavedWords: "محفوظ تیلگو الفاظ",
      memSearch: "تلاش کریں…",
      memEmptyWords: "ابھی کوئی لفظ محفوظ نہیں کیا گیا۔",
      memNotes: "ذاتی نوٹس",
      memAddNote: "یاد رکھنے کے لیے نوٹ لکھیں…",
      memAddBtn: "شامل کریں",
      memEmptyNotes: "کوئی نوٹ نہیں ہے۔",
      memExport: "برآمد کریں",
      memClearAll: "سب صاف کریں",
      memMastered: "سیکھ لیا",
      memMarkDone: "سیکھا ہوا نشان لگائیں",
      memDelete: "حذف کریں",
      memConfirmClear: "کیا تمام محفوظ الفاظ، نوٹس اور تاریخ حذف کر دیں؟",
      ttsServer: "Edge-TTS سرور",
      ttsSavedWords: "میموری میں الفاظ",
      ttsBundled: "موجود MP3",
      ttsCached: "کیش MP3",
      ttsVoice: "Edge تیلگو آواز",
      ttsRate: "رفتار",
      ttsPitch: "پچ",
      ttsChunk: "جملہ وار پڑھیں",
      ttsStripLatin: "رومن ( ) ہٹائیں",
      ttsReader: "کسٹم Edge-TTS ریڈر",
      ttsPlayReader: "سنیں (Edge-TTS)",
      ttsDownload: "MP3 ڈاؤن لوڈ",
      ttsInspect: "حصے دیکھیں",
      ttsRecheck: "دوبارہ چیک کریں",
      ttsSanitized: "صاف شدہ متن",
      ttsNoteStatusLive: "لائیو ✓",
      ttsNoteStatusOff: "آف لائن",
      chips: ["سلام", "آپ کیسے ہیں؟", "شکریہ", "پانی", "کھانا"],
    },
  };

  function getLangMeta(code) {
    return UI_LANGS.find((l) => l.code === code) || UI_LANGS[0];
  }

  function t(key) {
    const code = window.TeluguAssistant ? window.TeluguAssistant.getMemory().uiLang : "en";
    const dict = UI_I18N[code] || UI_I18N.en;
    return dict[key] !== undefined ? dict[key] : UI_I18N.en[key];
  }

  function escHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  let isOpen = false;
  let isExpanded = false;
  let activeTab = "chat";
  let activeMsgId = null;
  let recognition = null;
  let isRecording = false;
  let memSearchQuery = "";

  function ensureFontForLang(code) {
    const map = {
      hi: "Noto+Sans+Devanagari:wght@400;600;700",
      mr: "Noto+Sans+Devanagari:wght@400;600;700",
      ta: "Noto+Sans+Tamil:wght@400;600;700",
      kn: "Noto+Sans+Kannada:wght@400;600;700",
      ml: "Noto+Sans+Malayalam:wght@400;600;700",
      bn: "Noto+Sans+Bengali:wght@400;600;700",
      gu: "Noto+Sans+Gujarati:wght@400;600;700",
      pa: "Noto+Sans+Gurmukhi:wght@400;600;700",
      or: "Noto+Sans+Oriya:wght@400;600;700",
      ur: "Noto+Sans+Arabic:wght@400;600;700",
    };
    const fam = map[code];
    if (!fam) return;
    const id = `tv-font-${code}`;
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
      document.head.appendChild(link);
    }
  }

  function buildShell() {
    const root = document.createElement("div");
    root.id = "tv-chatbot-root";
    root.innerHTML = `
      <button type="button" class="tv-chat-launcher" id="tv-chat-launcher" aria-expanded="false">
        <span class="tv-chat-launcher-icon" aria-hidden="true">తె</span>
        <span id="tv-launcher-text"></span>
        <span class="tv-chat-status-dot" id="tv-launcher-dot"></span>
      </button>

      <aside class="tv-chat-panel" id="tv-chat-panel" role="dialog">
        <div class="tv-chat-header">
          <div class="tv-chat-header-title">
            <strong id="tv-hdr-title"></strong>
            <span id="tv-hdr-sub"></span>
          </div>
          <div class="tv-chat-header-actions">
            <button type="button" class="tv-icon-btn" id="tv-clear-btn"></button>
            <button type="button" class="tv-icon-btn" id="tv-expand-btn" title="Expand">⤢</button>
            <button type="button" class="tv-icon-btn" id="tv-close-btn" title="Close">×</button>
          </div>
        </div>

        <div class="tv-voice-strip">
          <select id="tv-ui-lang" class="tv-lang-select" title="Choose your preferred interface language">
            ${UI_LANGS.map((l) => `<option value="${l.code}">${escHtml(l.label)}</option>`).join("")}
          </select>
          <select id="tv-quick-voice" title="Edge Telugu Voice">
            <option value="te-IN-ShrutiNeural">శ్రుతి (F)</option>
            <option value="te-IN-MohanNeural">మోహన్ (M)</option>
          </select>
          <select id="tv-quick-rate" title="Speed">
            <option value="-30%">0.7×</option>
            <option value="-15%">0.85×</option>
            <option value="+0%">1.0×</option>
            <option value="+15%">1.15×</option>
            <option value="+30%">1.3×</option>
          </select>
          <label><input type="checkbox" id="tv-autospeak-toggle" /> <span id="tv-autospeak-lbl"></span></label>
          <span class="tv-tts-badge" id="tv-tts-badge">…</span>
        </div>

        <div class="tv-playback-status" id="tv-playback-status">
          <span id="tv-playback-label">Ready</span>
          <span style="display:flex;gap:4px;">
            <button type="button" class="tv-icon-btn" id="tv-global-pause"></button>
            <button type="button" class="tv-icon-btn" id="tv-global-stop"></button>
          </span>
        </div>

        <div class="tv-chat-tabs" role="tablist">
          <button type="button" class="tv-chat-tab active" data-tab="chat" id="tv-tab-btn-chat"></button>
          <button type="button" class="tv-chat-tab" data-tab="memory" id="tv-tab-btn-memory"></button>
          <button type="button" class="tv-chat-tab" data-tab="tts" id="tv-tab-btn-tts"></button>
        </div>

        <!-- TAB 1: ASSISTANT -->
        <div class="tv-tab-body active" id="tv-tab-chat">
          <div class="tv-chat-messages" id="tv-chat-messages"></div>
          <div class="tv-quick-chips" id="tv-quick-chips"></div>
          <form class="tv-chat-input-bar" id="tv-chat-form">
            <select id="tv-mic-lang" title="Mic language">
              <option value="en-IN">EN</option>
              <option value="te-IN">TE</option>
              <option value="hi-IN">HI</option>
              <option value="ta-IN">TA</option>
              <option value="kn-IN">KN</option>
              <option value="ml-IN">ML</option>
              <option value="mr-IN">MR</option>
              <option value="bn-IN">BN</option>
              <option value="gu-IN">GU</option>
              <option value="pa-IN">PA</option>
              <option value="ur-IN">UR</option>
            </select>
            <button type="button" class="tv-mic-btn" id="tv-mic-btn" title="Voice input">🎤</button>
            <input type="text" id="tv-chat-input" autocomplete="off" />
            <button type="submit" class="tv-send-btn" id="tv-send-btn"></button>
          </form>
        </div>

        <!-- TAB 2: MEMORY -->
        <div class="tv-tab-body" id="tv-tab-memory">
          <div class="tv-form-scroll">
            <div class="tv-section-box">
              <h4 id="tv-mem-profile-hdr"></h4>
              <div class="tv-row-2">
                <div class="tv-field">
                  <label for="tv-mem-name" id="tv-mem-name-lbl"></label>
                  <input type="text" id="tv-mem-name" />
                </div>
                <div class="tv-field">
                  <label for="tv-mem-register" id="tv-mem-reg-lbl"></label>
                  <select id="tv-mem-register">
                    <option value="polite" id="tv-reg-opt-polite"></option>
                    <option value="spoken" id="tv-reg-opt-spoken"></option>
                    <option value="formal" id="tv-reg-opt-formal"></option>
                  </select>
                </div>
              </div>
              <div class="tv-field">
                <label for="tv-mem-goal" id="tv-mem-goal-lbl"></label>
                <input type="text" id="tv-mem-goal" />
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="tv-mini-btn primary" id="tv-mem-save-profile"></button>
                <button type="button" class="tv-mini-btn" id="tv-mem-export"></button>
                <button type="button" class="tv-mini-btn danger" id="tv-mem-clear-all"></button>
              </div>
            </div>

            <div class="tv-section-box">
              <h4 id="tv-mem-words-hdr"></h4>
              <div class="tv-field">
                <input type="text" id="tv-mem-search" />
              </div>
              <div id="tv-mem-words-list" style="display:flex;flex-direction:column;gap:6px;"></div>
            </div>

            <div class="tv-section-box">
              <h4 id="tv-mem-notes-hdr"></h4>
              <form id="tv-mem-note-form" style="display:flex;gap:5px;">
                <input type="text" id="tv-mem-note-input" style="flex:1;border:1px solid #94a3b8;border-radius:6px;padding:6px 8px;font-size:0.82rem;" />
                <button type="submit" class="tv-mini-btn primary" id="tv-mem-note-btn"></button>
              </form>
              <div id="tv-mem-notes-list" style="display:flex;flex-direction:column;gap:5px;"></div>
            </div>
          </div>
        </div>

        <!-- TAB 3: EDGE-TTS -->
        <div class="tv-tab-body" id="tv-tab-tts">
          <div class="tv-form-scroll">
            <div class="tv-stat-grid">
              <div class="tv-stat-card"><strong id="tv-stat-server">…</strong><span id="tv-stat-server-lbl"></span></div>
              <div class="tv-stat-card"><strong id="tv-stat-words">0</strong><span id="tv-stat-words-lbl"></span></div>
              <div class="tv-stat-card"><strong id="tv-stat-bundled">—</strong><span id="tv-stat-bundled-lbl"></span></div>
              <div class="tv-stat-card"><strong id="tv-stat-cached">—</strong><span id="tv-stat-cached-lbl"></span></div>
            </div>

            <div class="tv-field">
              <label for="tv-studio-voice" id="tv-studio-voice-lbl"></label>
              <select id="tv-studio-voice">
                <option value="te-IN-ShrutiNeural">te-IN-ShrutiNeural — శ్రుతి (Female)</option>
                <option value="te-IN-MohanNeural">te-IN-MohanNeural — మోహన్ (Male)</option>
              </select>
            </div>

            <div class="tv-row-2">
              <div class="tv-field">
                <label for="tv-studio-rate"><span id="tv-rate-lbl"></span>: <span id="tv-rate-val">+0%</span></label>
                <input type="range" id="tv-studio-rate" min="-40" max="40" step="5" value="0" />
              </div>
              <div class="tv-field">
                <label for="tv-studio-pitch"><span id="tv-pitch-lbl"></span>: <span id="tv-pitch-val">+0Hz</span></label>
                <input type="range" id="tv-studio-pitch" min="-20" max="20" step="2" value="0" />
              </div>
            </div>

            <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:0.77rem;font-weight:600;color:#334155;">
              <label><input type="checkbox" id="tv-chunk-toggle" /> <span id="tv-chunk-lbl"></span></label>
              <label><input type="checkbox" id="tv-strip-latin-toggle" /> <span id="tv-strip-lbl"></span></label>
            </div>

            <div class="tv-field">
              <label for="tv-studio-text" id="tv-studio-text-lbl"></label>
              <textarea id="tv-studio-text" rows="3">దేశ భాషలందు తెలుగు లెస్స. నమస్కారం అండి!</textarea>
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="tv-mini-btn primary" id="tv-studio-play" style="padding:7px 11px;font-size:0.8rem;"></button>
              <button type="button" class="tv-mini-btn" id="tv-studio-stop" style="padding:7px 10px;font-size:0.8rem;"></button>
              <button type="button" class="tv-mini-btn" id="tv-studio-dl" style="padding:7px 10px;font-size:0.8rem;"></button>
              <button type="button" class="tv-mini-btn" id="tv-studio-preview" style="padding:7px 10px;font-size:0.8rem;"></button>
              <button type="button" class="tv-mini-btn" id="tv-studio-recheck" style="padding:7px 10px;font-size:0.8rem;"></button>
            </div>

            <div class="tv-output-box" id="tv-studio-chunks" style="display:none;"></div>
          </div>
        </div>
      </aside>
    `;
    document.body.appendChild(root);
  }

  function applyLocalization() {
    const mem = window.TeluguAssistant.getMemory();
    const meta = getLangMeta(mem.uiLang);
    ensureFontForLang(meta.code);

    const panel = document.getElementById("tv-chat-panel");
    panel.setAttribute("dir", meta.dir);
    panel.setAttribute("lang", meta.code);
    document.getElementById("tv-ui-lang").value = meta.code;

    // Sync mic language default to match chosen UI language
    const micLangMap = {
      en: "en-IN", te: "te-IN", hi: "hi-IN", ta: "ta-IN", kn: "kn-IN",
      ml: "ml-IN", mr: "mr-IN", bn: "bn-IN", gu: "gu-IN", pa: "pa-IN", or: "en-IN", ur: "ur-IN",
    };
    const micSel = document.getElementById("tv-mic-lang");
    if (micSel && micLangMap[meta.code]) micSel.value = micLangMap[meta.code];

    document.getElementById("tv-launcher-text").textContent = t("launcher");
    document.getElementById("tv-hdr-title").textContent = mem.userName ? `${t("title")} · ${mem.userName}` : t("title");
    document.getElementById("tv-hdr-sub").textContent = t("subtitle");
    document.getElementById("tv-clear-btn").textContent = t("clear");
    document.getElementById("tv-autospeak-lbl").textContent = t("autoTts");
    document.getElementById("tv-global-pause").textContent = t("pause");
    document.getElementById("tv-global-stop").textContent = t("stop");

    document.getElementById("tv-tab-btn-chat").textContent = `💬 ${t("tabChat")}`;
    document.getElementById("tv-tab-btn-memory").textContent = `🧠 ${t("tabMemory")} (${mem.savedWords.length + mem.facts.length})`;
    document.getElementById("tv-tab-btn-tts").textContent = `🔊 ${t("tabTts")}`;

    document.getElementById("tv-chat-input").placeholder = t("placeholder");
    document.getElementById("tv-send-btn").textContent = t("send");

    // Chips
    const chipsBox = document.getElementById("tv-quick-chips");
    chipsBox.innerHTML = (t("chips") || [])
      .map((c) => `<button type="button" class="tv-chip" data-q="${escHtml(c)}">${escHtml(c)}</button>`)
      .join("");

    // Memory labels
    document.getElementById("tv-mem-profile-hdr").textContent = t("memProfile");
    document.getElementById("tv-mem-name-lbl").textContent = t("memName");
    document.getElementById("tv-mem-goal-lbl").textContent = t("memGoal");
    document.getElementById("tv-mem-reg-lbl").textContent = t("memRegister");
    document.getElementById("tv-reg-opt-polite").textContent = t("polite");
    document.getElementById("tv-reg-opt-spoken").textContent = t("spoken");
    document.getElementById("tv-reg-opt-formal").textContent = t("formal");
    document.getElementById("tv-mem-save-profile").textContent = t("memSaveProfile");
    document.getElementById("tv-mem-export").textContent = t("memExport");
    document.getElementById("tv-mem-clear-all").textContent = t("memClearAll");
    document.getElementById("tv-mem-words-hdr").textContent = `${t("memSavedWords")} (${mem.savedWords.length})`;
    document.getElementById("tv-mem-search").placeholder = t("memSearch");
    document.getElementById("tv-mem-notes-hdr").textContent = `${t("memNotes")} (${mem.facts.length})`;
    document.getElementById("tv-mem-note-input").placeholder = t("memAddNote");
    document.getElementById("tv-mem-note-btn").textContent = t("memAddBtn");

    document.getElementById("tv-mem-name").value = mem.userName || "";
    document.getElementById("tv-mem-goal").value = mem.learningGoal || "";
    document.getElementById("tv-mem-register").value = mem.preferredRegister || "polite";

    // Edge-TTS labels
    document.getElementById("tv-stat-server-lbl").textContent = t("ttsServer");
    document.getElementById("tv-stat-words-lbl").textContent = t("ttsSavedWords");
    document.getElementById("tv-stat-bundled-lbl").textContent = t("ttsBundled");
    document.getElementById("tv-stat-cached-lbl").textContent = t("ttsCached");
    document.getElementById("tv-studio-voice-lbl").textContent = t("ttsVoice");
    document.getElementById("tv-rate-lbl").textContent = t("ttsRate");
    document.getElementById("tv-pitch-lbl").textContent = t("ttsPitch");
    document.getElementById("tv-chunk-lbl").textContent = t("ttsChunk");
    document.getElementById("tv-strip-lbl").textContent = t("ttsStripLatin");
    document.getElementById("tv-studio-text-lbl").textContent = t("ttsReader");
    document.getElementById("tv-studio-play").textContent = `▶ ${t("ttsPlayReader")}`;
    document.getElementById("tv-studio-stop").textContent = `⏹ ${t("stop")}`;
    document.getElementById("tv-studio-dl").textContent = `⬇ ${t("ttsDownload")}`;
    document.getElementById("tv-studio-preview").textContent = t("ttsInspect");
    document.getElementById("tv-studio-recheck").textContent = `↻ ${t("ttsRecheck")}`;

    updateStatsPanel();
    renderMessages();
    renderMemoryPanel();
  }

  function updateStatsPanel() {
    const mem = window.TeluguAssistant.getMemory();
    const wEl = document.getElementById("tv-stat-words");
    if (wEl) wEl.textContent = String(mem.savedWords.length);

    if (!window.EdgeTTSPlayer) return;
    const status = window.EdgeTTSPlayer.getServerStatus();
    const badge = document.getElementById("tv-tts-badge");
    const dot = document.getElementById("tv-launcher-dot");
    const sEl = document.getElementById("tv-stat-server");
    const bEl = document.getElementById("tv-stat-bundled");
    const cEl = document.getElementById("tv-stat-cached");

    if (status.online === true) {
      badge.textContent = t("ttsLive");
      badge.className = "tv-tts-badge online";
      dot.className = "tv-chat-status-dot online";
      if (sEl) sEl.textContent = t("ttsNoteStatusLive");
    } else if (status.online === false) {
      badge.textContent = t("ttsOffline");
      badge.className = "tv-tts-badge fallback";
      dot.className = "tv-chat-status-dot fallback";
      if (sEl) sEl.textContent = t("ttsNoteStatusOff");
    }
    if (status.info) {
      if (bEl) bEl.textContent = String(status.info.bundled_audio_count ?? "—");
      if (cEl) cEl.textContent = String(status.info.cached_audio_count ?? "0");
    } else if (typeof AUDIO_MAP !== "undefined" && bEl) {
      bEl.textContent = String(Object.keys(AUDIO_MAP).length);
    }
  }

  function syncPrefControls() {
    if (!window.EdgeTTSPlayer) return;
    const p = window.EdgeTTSPlayer.getPrefs();
    document.getElementById("tv-quick-voice").value = p.voice;
    document.getElementById("tv-studio-voice").value = p.voice;
    const qr = document.getElementById("tv-quick-rate");
    if ([...qr.options].some((o) => o.value === p.rate)) qr.value = p.rate;
    document.getElementById("tv-autospeak-toggle").checked = Boolean(p.autoSpeak);
    document.getElementById("tv-studio-rate").value = String(parseInt(p.rate, 10) || 0);
    document.getElementById("tv-studio-pitch").value = String(parseInt(p.pitch, 10) || 0);
    document.getElementById("tv-rate-val").textContent = p.rate;
    document.getElementById("tv-pitch-val").textContent = p.pitch;
    document.getElementById("tv-chunk-toggle").checked = Boolean(p.chunkPlayback);
    document.getElementById("tv-strip-latin-toggle").checked = Boolean(p.stripLatinParens);
  }

  const UI_LANG_EXTRA = {
    en: { thinking: "Thinking with Telugu Expert AI…", dialects: "4 Regional Telugu Dialects:", ts: "Telangana", coastal: "Coastal Andhra", seema: "Rayalaseema", ua: "Uttarandhra", enLabel: "English" },
    te: { thinking: "తెలుగు నిపుణుడు ఆలోచిస్తున్నారు…", dialects: "4 ప్రాంతీయ తెలుగు మాండలికాలు:", ts: "తెలంగాణ", coastal: "కోస్తా ఆంధ్ర", seema: "రాయలసీమ", ua: "ఉత్తరాంధ్ర", enLabel: "ఇంగ్లీష్ అర్థం" },
    hi: { thinking: "तेलुगु विशेषज्ञ सोच रहे हैं…", dialects: "4 क्षेत्रीय तेलुगु बोलियाँ:", ts: "तेलंगाना", coastal: "कोस्टा आंध्र", seema: "रायलसीमा", ua: "उत्तरांध्र", enLabel: "अंग्रेज़ी अर्थ" },
    ta: { thinking: "தெலுங்கு நிபுணர் சிந்திக்கிறார்…", dialects: "4 பிராந்திய தெலுங்கு வழக்குகள்:", ts: "தெலங்கானா", coastal: "கடலோர ஆந்திரா", seema: "ராயலசீமா", ua: "உத்தராந்திரா", enLabel: "ஆங்கிலப் பொருள்" },
    kn: { thinking: "ತೆಲುಗು ತಜ್ಞರು ಯೋಚಿಸುತ್ತಿದ್ದಾರೆ…", dialects: "4 ಪ್ರಾದೇಶಿಕ ತೆಲುಗು ಉಪಭಾಷೆಗಳು:", ts: "ತೆಲಂಗಾಣ", coastal: "ಕರಾವಳಿ ಆಂಧ್ರ", seema: "ರಾಯಲಸೀಮಾ", ua: "ಉತ್ತರಾಂಧ್ರ", enLabel: "ಇಂಗ್ಲಿಷ್ ಅರ್ಥ" },
    ml: { thinking: "തെലുങ്ക് വിദഗ്ധൻ ചിന്തിക്കുന്നു…", dialects: "4 പ്രാദേശിക തെലുങ്ക് ഭാഷാഭേദങ്ങൾ:", ts: "തെലങ്കാന", coastal: "കോസ്റ്റൽ ആന്ധ്ര", seema: "രായലസീമ", ua: "ഉത്തരാന്ധ്ര", enLabel: "ഇംഗ്ലീഷ് അർത്ഥം" },
    mr: { thinking: "तेलुगु तज्ज्ञ विचार करत आहेत…", dialects: "4 प्रादेशिक तेलुगु बोलीभाषा:", ts: "तेलंगणा", coastal: "कोस्टल आंध्र", seema: "रायलसीमा", ua: "उत्तरांध्र", enLabel: "इंग्रजी अर्थ" },
    bn: { thinking: "তেলুগু বিশেষজ্ঞ ভাবছেন…", dialects: "4টি আঞ্চলিক তেলুগু উপভাষা:", ts: "তেলেঙ্গানা", coastal: "কোস্টাল অন্ধ্র", seema: "রায়ালসীমা", ua: "উত্তরাంధ్ర", enLabel: "ইংরেজি অর্থ" },
    gu: { thinking: "તેલુગુ નિષ્ણાત વિચારી રહ્યા છે…", dialects: "4 પ્રાદેશિક તેલુગુ બોલીઓ:", ts: "તેલંગાણા", coastal: "કોસ્ટલ આંધ્ર", seema: "રાયલસીમા", ua: "ઉત્તરાંધ્ર", enLabel: "અંગ્રેજી અર્થ" },
    pa: { thinking: "ਤੇਲੁਗੂ ਮਾਹਿਰ ਸੋਚ ਰਹੇ ਹਨ…", dialects: "4 ਖੇਤਰੀ ਤੇਲੁਗੂ ਉਪਭਾਸ਼ਾਵਾਂ:", ts: "ਤੇਲੰਗਾਨਾ", coastal: "ਕੋਸਟਲ ਆਂਧਰਾ", seema: "ਰਾਇਲਸੀਮਾ", ua: "ਉੱਤਰਾਂਧਰਾ", enLabel: "ਅੰਗਰੇਜ਼ੀ ਅਰਥ" },
    or: { thinking: "ତେଲୁଗୁ ବିଶେଷଜ୍ଞ ଚିନ୍ତା କରୁଛନ୍ତି…", dialects: "4ଟି ଆଞ୍ଚଳିକ ତେଲୁଗୁ ଉପଭାଷା:", ts: "ତେଲେଙ୍ଗାନା", coastal: "କୋଷ୍ଟାଲ୍ ଆନ୍ଧ୍ର", seema: "ରାୟାଲସୀମା", ua: "ଉତ୍ତରାନ୍ଧ୍ର", enLabel: "ଇଂରାଜୀ ଅర్థ" },
    ur: { thinking: "تیلگو ماہر سوچ رہے ہیں…", dialects: "4 علاقائی تیلگو بولیاں:", ts: "تلنگانہ", coastal: "کوسٹل آندھرا", seema: "رائل سیما", ua: "اترا آندھرا", enLabel: "انگریزی مطلب" },
  };

  function tx(key) {
    const code = window.TeluguAssistant ? window.TeluguAssistant.getMemory().uiLang : "en";
    const dict = UI_LANG_EXTRA[code] || UI_LANG_EXTRA.en;
    return dict[key] || UI_LANG_EXTRA.en[key];
  }

  let isThinking = false;

  function renderMessages() {
    const box = document.getElementById("tv-chat-messages");
    if (!box || !window.TeluguAssistant) return;
    const mem = window.TeluguAssistant.getMemory();
    const list = mem.history;

    const welcomeCard = `
      <div class="tv-msg bot">
        <div class="tv-msg-meta"><span class="tv-pill mem">${escHtml(t("launcher"))}</span></div>
        <div style="font-size:0.84rem;line-height:1.5;">${escHtml(t("welcome"))}</div>
      </div>`;

    const itemsHtml = list
      .map((m) => {
        if (m.role === "user") {
          return `<div class="tv-msg user">${escHtml(m.text)}</div>`;
        }
        const isSaved = mem.savedWords.some((w) => w.telugu === m.telugu);
        const langPill = m.lang
          ? `<span class="tv-pill lang">${escHtml(m.lang.native || m.lang.name)} → తెలుగు</span>`
          : "";
        const typePill = m.type === "memory"
          ? `<span class="tv-pill mem">🧠 ${escHtml(t("tabMemory"))}</span>`
          : m.engine && m.engine.includes("gemini")
          ? `<span class="tv-pill ai">✨ ${escHtml(m.engine)}</span>`
          : "";
        const engLine = m.englishMeaning
          ? `<div class="tv-msg-en"><strong>${escHtml(tx("enLabel"))}:</strong> ${escHtml(m.englishMeaning)}</div>`
          : "";
        const dialectsHtml =
          m.dialects && (m.dialects.telangana || m.dialects.coastal || m.dialects.rayalaseema || m.dialects.uttarandhra)
            ? `<div class="tv-dialects-box">
                 <div class="tv-dialects-title">${escHtml(tx("dialects"))}</div>
                 ${m.dialects.telangana ? `<div class="tv-dialect-row"><span><strong>${escHtml(tx("ts"))}:</strong> <span class="telugu-inline">${escHtml(m.dialects.telangana)}</span></span><button type="button" class="tv-dialect-play" data-speak-direct="${escHtml(m.dialects.telangana)}" title="Listen">▶</button></div>` : ""}
                 ${m.dialects.coastal ? `<div class="tv-dialect-row"><span><strong>${escHtml(tx("coastal"))}:</strong> <span class="telugu-inline">${escHtml(m.dialects.coastal)}</span></span><button type="button" class="tv-dialect-play" data-speak-direct="${escHtml(m.dialects.coastal)}" title="Listen">▶</button></div>` : ""}
                 ${m.dialects.rayalaseema ? `<div class="tv-dialect-row"><span><strong>${escHtml(tx("seema"))}:</strong> <span class="telugu-inline">${escHtml(m.dialects.rayalaseema)}</span></span><button type="button" class="tv-dialect-play" data-speak-direct="${escHtml(m.dialects.rayalaseema)}" title="Listen">▶</button></div>` : ""}
                 ${m.dialects.uttarandhra ? `<div class="tv-dialect-row"><span><strong>${escHtml(tx("ua"))}:</strong> <span class="telugu-inline">${escHtml(m.dialects.uttarandhra)}</span></span><button type="button" class="tv-dialect-play" data-speak-direct="${escHtml(m.dialects.uttarandhra)}" title="Listen">▶</button></div>` : ""}
               </div>`
            : "";
        const variantsHtml =
          m.polite || m.spoken || m.formal
            ? `<div class="tv-msg-variants">
                 ${m.polite ? `<div><strong>${escHtml(t("polite"))}:</strong> <span class="telugu-inline">${escHtml(m.polite)}</span></div>` : ""}
                 ${m.spoken ? `<div><strong>${escHtml(t("spoken"))}:</strong> <span class="telugu-inline">${escHtml(m.spoken)}</span></div>` : ""}
                 ${m.formal ? `<div><strong>${escHtml(t("formal"))}:</strong> <span class="telugu-inline">${escHtml(m.formal)}</span></div>` : ""}
               </div>`
            : "";
        const breakdownHtml =
          m.breakdown && m.breakdown.length > 1
            ? `<div class="tv-breakdown-grid">
                 <span style="font-size:0.7rem;font-weight:700;color:#475569;width:100%;">${escHtml(t("breakdown"))}:</span>
                 ${m.breakdown.map((b) => `<span class="tv-word-chip"><strong>${escHtml(b.source)}</strong> → ${escHtml(b.telugu)}</span>`).join("")}
               </div>`
            : "";
        return `
          <div class="tv-msg bot" data-msg-id="${escHtml(m.id)}">
            <div class="tv-msg-meta">${langPill}${typePill}</div>
            <div class="tv-meaning-label">${escHtml(t("meaningLabel"))}</div>
            <div class="tv-msg-telugu">${escHtml(m.telugu)}</div>
            ${engLine}
            ${m.roman || m.note ? `<div class="tv-msg-note">${escHtml(m.roman || "")}${m.roman && m.note ? " · " : ""}${escHtml(m.note || "")}</div>` : ""}
            ${dialectsHtml}
            ${variantsHtml}
            ${breakdownHtml}
            <div class="tv-msg-speaking-line" id="tv-speaking-${escHtml(m.id)}"></div>
            <div class="tv-msg-actions">
              <button type="button" class="tv-mini-btn primary" data-msg-play="${escHtml(m.id)}">▶ ${escHtml(t("play"))}</button>
              <button type="button" class="tv-mini-btn" data-msg-slow="${escHtml(m.id)}">${escHtml(t("slow"))}</button>
              <button type="button" class="tv-mini-btn" data-msg-stop="${escHtml(m.id)}">⏹</button>
              <button type="button" class="tv-mini-btn" data-msg-dl="${escHtml(m.id)}">⬇ ${escHtml(t("mp3"))}</button>
              <button type="button" class="tv-mini-btn ${isSaved ? "saved" : ""}" data-msg-save="${escHtml(m.id)}">${isSaved ? "✓ " + escHtml(t("saved")) : "★ " + escHtml(t("save"))}</button>
              <button type="button" class="tv-mini-btn" data-msg-copy="${escHtml(m.id)}">${escHtml(t("copy"))}</button>
            </div>
          </div>`;
      })
      .join("");

    const thinkingHtml = isThinking
      ? `<div class="tv-msg bot" style="opacity:0.85;font-size:0.82rem;color:#0f766e;">⏳ ${escHtml(tx("thinking"))}</div>`
      : "";
    box.innerHTML = welcomeCard + itemsHtml + thinkingHtml;
    box.scrollTop = box.scrollHeight;
  }

  function renderMemoryPanel() {
    const mem = window.TeluguAssistant.getMemory();
    const q = memSearchQuery.trim().toLowerCase();
    const words = q
      ? mem.savedWords.filter(
          (w) =>
            w.telugu.toLowerCase().includes(q) ||
            (w.source || "").toLowerCase().includes(q) ||
            (w.roman || "").toLowerCase().includes(q)
        )
      : mem.savedWords;

    const wBox = document.getElementById("tv-mem-words-list");
    if (!words.length) {
      wBox.innerHTML = `<div style="font-size:0.78rem;color:#64748b;">${escHtml(t("memEmptyWords"))}</div>`;
    } else {
      wBox.innerHTML = words
        .map(
          (w) => `
          <div class="tv-mem-item ${w.mastered ? "mastered" : ""}">
            <div class="tv-mem-item-top">
              <div>
                <div class="tv-mem-telugu">${escHtml(w.telugu)}</div>
                <div style="font-size:0.74rem;color:#475569;">${escHtml(w.source || "")}${w.roman ? " · " + escHtml(w.roman) : ""}</div>
              </div>
              <span class="tv-pill ${w.mastered ? "mem" : ""}">${w.mastered ? escHtml(t("memMastered")) : escHtml(w.lang || "")}</span>
            </div>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              <button type="button" class="tv-mini-btn primary" data-mem-play="${escHtml(w.id)}">▶ ${escHtml(t("play"))}</button>
              <button type="button" class="tv-mini-btn" data-mem-dl="${escHtml(w.id)}">⬇ ${escHtml(t("mp3"))}</button>
              <button type="button" class="tv-mini-btn ${w.mastered ? "saved" : ""}" data-mem-toggle="${escHtml(w.id)}">✓ ${escHtml(t("memMarkDone"))}</button>
              <button type="button" class="tv-mini-btn danger" data-mem-del-word="${escHtml(w.id)}">${escHtml(t("memDelete"))}</button>
            </div>
          </div>`
        )
        .join("");
    }

    const nBox = document.getElementById("tv-mem-notes-list");
    if (!mem.facts.length) {
      nBox.innerHTML = `<div style="font-size:0.78rem;color:#64748b;">${escHtml(t("memEmptyNotes"))}</div>`;
    } else {
      nBox.innerHTML = mem.facts
        .map(
          (f) => `
          <div class="tv-mem-item" style="flex-direction:row;justify-content:space-between;align-items:center;">
            <span style="font-size:0.8rem;color:#0f172a;">${escHtml(f.text)}</span>
            <button type="button" class="tv-mini-btn danger" data-mem-del-fact="${escHtml(f.id)}">×</button>
          </div>`
        )
        .join("");
    }

    document.getElementById("tv-tab-btn-memory").textContent = `🧠 ${t("tabMemory")} (${mem.savedWords.length + mem.facts.length})`;
    document.getElementById("tv-mem-words-hdr").textContent = `${t("memSavedWords")} (${mem.savedWords.length})`;
    document.getElementById("tv-mem-notes-hdr").textContent = `${t("memNotes")} (${mem.facts.length})`;
  }

  function speakTextWithMsg(msgId, text, opts = {}) {
    if (!window.EdgeTTSPlayer) return;
    activeMsgId = msgId;
    const playBtn = msgId ? document.querySelector(`[data-msg-play="${msgId}"]`) : null;
    const lineEl = msgId ? document.getElementById(`tv-speaking-${msgId}`) : null;
    document.querySelectorAll(".tv-msg-speaking-line").forEach((el) => el.classList.remove("visible"));
    window.EdgeTTSPlayer.speak(text, {
      triggerBtn: playBtn,
      rate: opts.rate,
      onSentence: (s) => {
        if (lineEl && s) {
          lineEl.textContent = "🔊 " + s;
          lineEl.classList.add("visible");
        }
      },
    });
  }

  async function handleAsk(rawQuery) {
    const q = String(rawQuery || "").trim();
    if (!q || !window.TeluguAssistant || isThinking) return;
    window.TeluguAssistant.saveHistoryItem({ id: `u_${Date.now()}`, role: "user", text: q });
    isThinking = true;
    renderMessages();
    let res;
    try {
      res = window.TeluguAssistant.askAsync
        ? await window.TeluguAssistant.askAsync(q)
        : window.TeluguAssistant.ask(q);
    } catch (_) {
      res = window.TeluguAssistant.ask(q);
    } finally {
      isThinking = false;
    }
    const botMsg = {
      id: `b_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      role: "bot",
      type: res.type,
      engine: res.engine || "",
      source: res.source || q,
      lang: res.lang,
      telugu: res.telugu,
      ttsText: res.ttsText || res.telugu,
      englishMeaning: res.englishMeaning || "",
      polite: res.polite,
      spoken: res.spoken,
      formal: res.formal,
      dialects: res.dialects || null,
      roman: res.roman,
      note: res.note,
      breakdown: res.breakdown || [],
    };
    window.TeluguAssistant.saveHistoryItem(botMsg);
    applyLocalization();
    if (window.EdgeTTSPlayer && window.EdgeTTSPlayer.getPrefs().autoSpeak) {
      speakTextWithMsg(botMsg.id, botMsg.ttsText || botMsg.telugu);
    }
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tv-chat-tab").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    document.querySelectorAll(".tv-tab-body").forEach((el) => {
      el.classList.toggle("active", el.id === `tv-tab-${tabName}`);
    });
    if (tabName === "memory") renderMemoryPanel();
    if (tabName === "tts") updateStatsPanel();
  }

  function togglePanel(forceOpen) {
    isOpen = typeof forceOpen === "boolean" ? forceOpen : !isOpen;
    document.getElementById("tv-chat-panel").classList.toggle("open", isOpen);
    document.getElementById("tv-chat-launcher").setAttribute("aria-expanded", String(isOpen));
    if (isOpen) {
      syncPrefControls();
      applyLocalization();
      setTimeout(() => {
        const inp = document.getElementById("tv-chat-input");
        if (inp && activeTab === "chat") inp.focus();
      }, 60);
    }
  }

  function toggleVoiceRecognition() {
    const btn = document.getElementById("tv-mic-btn");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input is not supported in this browser. Use Edge or Chrome.");
      return;
    }
    if (isRecording && recognition) {
      recognition.stop();
      return;
    }
    recognition = new SR();
    recognition.lang = document.getElementById("tv-mic-lang").value || "en-IN";
    recognition.interimResults = false;
    recognition.onstart = () => {
      isRecording = true;
      btn.classList.add("recording");
      btn.textContent = "●";
    };
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript || "";
      if (transcript) handleAsk(transcript);
    };
    recognition.onend = () => {
      isRecording = false;
      btn.classList.remove("recording");
      btn.textContent = "🎤";
    };
    recognition.onerror = () => {
      isRecording = false;
      btn.classList.remove("recording");
      btn.textContent = "🎤";
    };
    recognition.start();
  }

  function bindEvents() {
    document.getElementById("tv-chat-launcher").addEventListener("click", () => togglePanel());
    document.getElementById("tv-close-btn").addEventListener("click", () => togglePanel(false));
    document.getElementById("tv-expand-btn").addEventListener("click", () => {
      isExpanded = !isExpanded;
      document.getElementById("tv-chat-panel").classList.toggle("expanded", isExpanded);
    });
    document.getElementById("tv-clear-btn").addEventListener("click", () => {
      window.TeluguAssistant.clearHistory();
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.stop();
      renderMessages();
    });

    // Preferred UI Language switcher — updates ENTIRE chatbot instantly & saves to Memory
    document.getElementById("tv-ui-lang").addEventListener("change", (e) => {
      window.TeluguAssistant.updateMemory({ uiLang: e.target.value });
      applyLocalization();
    });

    document.querySelectorAll(".tv-chat-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("tv-chat-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("tv-chat-input");
      const v = input.value.trim();
      if (!v) return;
      input.value = "";
      handleAsk(v);
    });
    document.getElementById("tv-mic-btn").addEventListener("click", toggleVoiceRecognition);

    // Quick voice controls
    document.getElementById("tv-quick-voice").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ voice: e.target.value });
      syncPrefControls();
    });
    document.getElementById("tv-quick-rate").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ rate: e.target.value });
      syncPrefControls();
    });
    document.getElementById("tv-autospeak-toggle").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ autoSpeak: e.target.checked });
    });

    document.getElementById("tv-global-pause").addEventListener("click", () => {
      if (!window.EdgeTTSPlayer) return;
      const paused = window.EdgeTTSPlayer.togglePause();
      document.getElementById("tv-global-pause").textContent = paused ? t("resume") : t("pause");
    });
    document.getElementById("tv-global-stop").addEventListener("click", () => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.stop();
    });

    // Memory Profile & Notes
    document.getElementById("tv-mem-save-profile").addEventListener("click", () => {
      window.TeluguAssistant.updateMemory({
        userName: document.getElementById("tv-mem-name").value.trim(),
        learningGoal: document.getElementById("tv-mem-goal").value.trim(),
        preferredRegister: document.getElementById("tv-mem-register").value,
      });
      applyLocalization();
    });
    document.getElementById("tv-mem-search").addEventListener("input", (e) => {
      memSearchQuery = e.target.value;
      renderMemoryPanel();
    });
    document.getElementById("tv-mem-note-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("tv-mem-note-input");
      if (!inp.value.trim()) return;
      window.TeluguAssistant.addFact(inp.value.trim());
      inp.value = "";
      renderMemoryPanel();
    });
    document.getElementById("tv-mem-export").addEventListener("click", () => {
      const blob = new Blob([window.TeluguAssistant.exportMemoryJson()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "telugu-assistant-memory.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
    document.getElementById("tv-mem-clear-all").addEventListener("click", () => {
      if (!confirm(t("memConfirmClear"))) return;
      window.TeluguAssistant.clearAllMemory();
      applyLocalization();
    });

    // Delegated panel clicks
    document.getElementById("tv-chat-panel").addEventListener("click", async (e) => {
      const mem = window.TeluguAssistant.getMemory();
      const chip = e.target.closest("[data-q]");
      if (chip) {
        switchTab("chat");
        handleAsk(chip.getAttribute("data-q"));
        return;
      }
      const directSpeak = e.target.closest("[data-speak-direct]");
      if (directSpeak) {
        window.EdgeTTSPlayer && window.EdgeTTSPlayer.speak(directSpeak.getAttribute("data-speak-direct"), { triggerBtn: directSpeak });
        return;
      }
      const play = e.target.closest("[data-msg-play]");
      if (play) {
        const msg = mem.history.find((x) => x.id === play.getAttribute("data-msg-play"));
        if (msg) speakTextWithMsg(msg.id, msg.ttsText || msg.telugu);
        return;
      }
      const slow = e.target.closest("[data-msg-slow]");
      if (slow) {
        const msg = mem.history.find((x) => x.id === slow.getAttribute("data-msg-slow"));
        if (msg) speakTextWithMsg(msg.id, msg.ttsText || msg.telugu, { rate: "-25%" });
        return;
      }
      if (e.target.closest("[data-msg-stop]")) {
        window.EdgeTTSPlayer && window.EdgeTTSPlayer.stop();
        return;
      }
      const dl = e.target.closest("[data-msg-dl]");
      if (dl && window.EdgeTTSPlayer) {
        const msg = mem.history.find((x) => x.id === dl.getAttribute("data-msg-dl"));
        if (msg) {
          const r = await window.EdgeTTSPlayer.downloadMp3(msg.telugu);
          if (!r.ok) alert(r.error);
        }
        return;
      }
      const sv = e.target.closest("[data-msg-save]");
      if (sv) {
        const msg = mem.history.find((x) => x.id === sv.getAttribute("data-msg-save"));
        if (msg) {
          window.TeluguAssistant.saveWord({
            source: msg.source,
            telugu: msg.telugu,
            spoken: msg.spoken,
            formal: msg.formal,
            roman: msg.roman,
            note: msg.note,
            lang: msg.lang ? msg.lang.name : "en",
          });
          renderMessages();
          renderMemoryPanel();
          updateStatsPanel();
        }
        return;
      }
      const cp = e.target.closest("[data-msg-copy]");
      if (cp) {
        const msg = mem.history.find((x) => x.id === cp.getAttribute("data-msg-copy"));
        if (msg && navigator.clipboard) {
          await navigator.clipboard.writeText(msg.telugu);
          cp.textContent = `✓ ${t("copied")}`;
          setTimeout(() => (cp.textContent = t("copy")), 1200);
        }
        return;
      }
      // Memory tab actions
      const mp = e.target.closest("[data-mem-play]");
      if (mp) {
        const w = mem.savedWords.find((x) => x.id === mp.getAttribute("data-mem-play"));
        if (w) window.EdgeTTSPlayer && window.EdgeTTSPlayer.speak(w.telugu);
        return;
      }
      const mdl = e.target.closest("[data-mem-dl]");
      if (mdl && window.EdgeTTSPlayer) {
        const w = mem.savedWords.find((x) => x.id === mdl.getAttribute("data-mem-dl"));
        if (w) {
          const r = await window.EdgeTTSPlayer.downloadMp3(w.telugu);
          if (!r.ok) alert(r.error);
        }
        return;
      }
      const mt = e.target.closest("[data-mem-toggle]");
      if (mt) {
        window.TeluguAssistant.toggleWordMastered(mt.getAttribute("data-mem-toggle"));
        renderMemoryPanel();
        return;
      }
      const mdw = e.target.closest("[data-mem-del-word]");
      if (mdw) {
        window.TeluguAssistant.deleteWord(mdw.getAttribute("data-mem-del-word"));
        renderMemoryPanel();
        renderMessages();
        updateStatsPanel();
        return;
      }
      const mdf = e.target.closest("[data-mem-del-fact]");
      if (mdf) {
        window.TeluguAssistant.deleteFact(mdf.getAttribute("data-mem-del-fact"));
        renderMemoryPanel();
      }
    });

    // Edge-TTS Studio
    document.getElementById("tv-studio-voice").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ voice: e.target.value });
      syncPrefControls();
    });
    document.getElementById("tv-studio-rate").addEventListener("input", (e) => {
      const v = parseInt(e.target.value, 10) || 0;
      const str = `${v >= 0 ? "+" : ""}${v}%`;
      document.getElementById("tv-rate-val").textContent = str;
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ rate: str });
      syncPrefControls();
    });
    document.getElementById("tv-studio-pitch").addEventListener("input", (e) => {
      const v = parseInt(e.target.value, 10) || 0;
      const str = `${v >= 0 ? "+" : ""}${v}Hz`;
      document.getElementById("tv-pitch-val").textContent = str;
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ pitch: str });
    });
    document.getElementById("tv-chunk-toggle").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ chunkPlayback: e.target.checked });
    });
    document.getElementById("tv-strip-latin-toggle").addEventListener("change", (e) => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.setPrefs({ stripLatinParens: e.target.checked });
    });
    document.getElementById("tv-studio-play").addEventListener("click", () => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.speak(document.getElementById("tv-studio-text").value);
    });
    document.getElementById("tv-studio-stop").addEventListener("click", () => {
      window.EdgeTTSPlayer && window.EdgeTTSPlayer.stop();
    });
    document.getElementById("tv-studio-dl").addEventListener("click", async () => {
      if (!window.EdgeTTSPlayer) return;
      const r = await window.EdgeTTSPlayer.downloadMp3(document.getElementById("tv-studio-text").value);
      if (!r.ok) alert(r.error);
    });
    document.getElementById("tv-studio-preview").addEventListener("click", () => {
      if (!window.EdgeTTSPlayer) return;
      const raw = document.getElementById("tv-studio-text").value;
      const clean = window.EdgeTTSPlayer.sanitizeForEdgeTTS(raw);
      const chunks = window.EdgeTTSPlayer.chunkText(raw, 180);
      const box = document.getElementById("tv-studio-chunks");
      box.style.display = "block";
      box.innerHTML = `
        <div><strong>${escHtml(t("ttsSanitized"))}</strong> (${clean.length} chars → ${chunks.length}):</div>
        <div style="margin-top:4px;font-family:'Noto Sans Telugu',sans-serif;direction:ltr;">${escHtml(clean)}</div>
        ${chunks.map((c, i) => `<div class="tv-chunk-item"><strong>#${i + 1}:</strong> ${escHtml(c)}</div>`).join("")}
      `;
    });
    document.getElementById("tv-studio-recheck").addEventListener("click", async () => {
      if (!window.EdgeTTSPlayer) return;
      await window.EdgeTTSPlayer.checkServerHealth(true);
      updateStatsPanel();
    });

    if (window.EdgeTTSPlayer) {
      window.EdgeTTSPlayer.onState((ev) => {
        const bar = document.getElementById("tv-playback-status");
        const label = document.getElementById("tv-playback-label");
        const pauseBtn = document.getElementById("tv-global-pause");
        if (ev.type === "health") {
          updateStatsPanel();
        } else if (ev.type === "loading") {
          bar.classList.add("active");
          label.textContent = "Edge-TTS…";
        } else if (ev.type === "playing") {
          bar.classList.add("active");
          label.textContent = ev.chunkTotal > 1 ? `🔊 ${ev.chunkIndex + 1}/${ev.chunkTotal}` : "🔊 Playing";
          pauseBtn.textContent = t("pause");
        } else if (ev.type === "paused") {
          label.textContent = t("pause");
          pauseBtn.textContent = t("resume");
        } else if (ev.type === "resumed") {
          label.textContent = "🔊 Playing";
          pauseBtn.textContent = t("pause");
        } else if (ev.type === "ended" || ev.type === "stopped" || ev.type === "error") {
          bar.classList.remove("active");
          if (ev.type === "ended" && ev.source === "edge-tts") {
            window.EdgeTTSPlayer.checkServerHealth(true).then(updateStatsPanel);
          }
          if (activeMsgId && (ev.type === "ended" || ev.type === "stopped")) {
            const lineEl = document.getElementById(`tv-speaking-${activeMsgId}`);
            if (lineEl) lineEl.classList.remove("visible");
          }
        }
      });
    }
  }

  function init() {
    buildShell();
    syncPrefControls();
    applyLocalization();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
