// 15-Day Corporate Spoken Telugu LMS — Trilingual (English / Hindi / Telugu)
// Built directly from the "15-Day Corporate Spoken Telugu" South Region Deployment & Client Visit Program
const LMS_CONFIG = {
  ownerEmail: "sivamohanbabu@gmail.com",
  defaultTeammate: "Sumit",
  teammates: ["Sumit", "Siva Mohan Babu", "Team Member"],
  driveFolderUrl: "", // Updated automatically once Drive folder is created
  googleFormUrl: "",  // Paste your Google Form URL in Admin Settings inside the LMS
  sessionVideoUrl: "" // Optional default session video link (YouTube / Drive / Meet recording)
};

const CORPORATE_LMS = {
  title: "15-Day Corporate Spoken Telugu",
  subtitle: "South Region Deployment & Client Visit Program (15–20 Min Daily LMS)",
  audience: "Hindi- and English-speaking professionals operating across Telangana & Andhra Pradesh",
  shortcuts: [
    {
      title: "Same SOV Sentence Order",
      hindi: "Main client se mil raha hoon (मैं क्लाइंट से मिल रहा हूँ)",
      telugu: "నేను క్లయింట్‌ని కలుస్తున్నాను (Nēnu client-ni kalustunnānu)",
      note: "Subject–Object–Verb matches Hindi word-for-word, making instant spoken translation effortless."
    },
    {
      title: "Shared Sanskrit Roots",
      hindi: "Samay, Vishay, Samasya, Abhipray",
      telugu: "సమయం (Samayam), విషయం (Vishayam), సమస్య (Samasya), అభిప్రాయం (Abhiprayam)",
      note: "Formal office vocabulary transfers smoothly from Hindi into Telugu with a soft vowel ending."
    },
    {
      title: "Gender-Invariant Verbs",
      hindi: "Main ja raha/rahi hoon (changes by gender)",
      telugu: "నేను వెళ్తున్నాను (Nēnu veḷtunnānu — same for everyone)",
      note: "Unlike Hindi, Telugu first-person verbs never change endings for male vs. female speakers."
    },
    {
      title: "Universal Respect Marker \"-andi\"",
      hindi: "Aap / Ji politeness marker",
      telugu: "రండి (Raṇḍi), చెప్పండి (Cheppaṇḍi), అవునండి (Avunaṇḍi)",
      note: "Appending \"-aṇḍi\" turns any verb or reply warm, respectful, and boardroom-ready across AP & TS."
    }
  ],
  modules: [
    {
      id: "m1",
      name: "Module 1: Regional Arrival, Etiquette & Rapport",
      daysRange: "Days 1–5",
      goal: "Make a strong first impression upon arriving in the South, build instant warmth with local teams, and navigate basic logistics."
    },
    {
      id: "m2",
      name: "Module 2: Field Operations, Vendors & Coordination",
      daysRange: "Days 6–10",
      goal: "Coordinate smoothly with local colleagues, support staff, and vendors using SOV sentence structure."
    },
    {
      id: "m3",
      name: "Module 3: Meetings, Client Hosting & Showcase",
      daysRange: "Days 11–15",
      goal: "Participate naturally in regional meetings, handle client interactions gracefully, and bridge cultural nuances."
    }
  ],
  days: [
    {
      day: 1,
      moduleId: "m1",
      duration: "15 min",
      title: "Greetings & Respect Marker \"-andi\"",
      focus: "Applying \"-andi\" with regional heads, clients, and staff",
      shortcut: "Think of \"-aṇḍi\" as Telugu's polite \"Ji\" (जी) — attach it to verbs, yes/no replies, and requests.",
      pacing: ["3 min: Warmup & -aṇḍi rule", "6 min: Trilingual PPT & audio", "4 min: Branch greeting roleplay", "2 min: Mini-quiz & Sumit check-in"],
      phrases: [
        { en: "Hello / Respectful greeting", hi: "नमस्ते / नमस्कार (Namaste)", te: "నమస్కారం అండి", roman: "Namaskāraṁ aṇḍi" },
        { en: "How are you?", hi: "आप कैसे हैं? (Aap kaise hain?)", te: "మీరు ఎలా ఉన్నారు?", roman: "Mīru elā unnāru?" },
        { en: "I am doing well", hi: "मैं ठीक हूँ (Main theek hoon)", te: "నేను బాగున్నాను", roman: "Nēnu bāgunnānu" },
        { en: "Thank you very much", hi: "बहुत धन्यवाद (Bahut dhanyavaad)", te: "చాలా ధన్యవాదాలు", roman: "Chālā dhanyavādālu" }
      ],
      roleplay: "You step into the Hyderabad regional office. Greet the branch head with folded hands: \"Namaskāraṁ aṇḍi! Mīru elā unnāru?\" Respond warmly and close with \"Chālā dhanyavādālu.\"",
      quiz: { q: "Which suffix adds respectful politeness (like Hindi 'Ji') across AP & Telangana?", opts: ["-gā", "-aṇḍi", "-lē", "-nu"], ans: 1, note: "Adding '-aṇḍi' makes greetings, verbs, and answers instantly polite." },
      activity: "Record or practice greeting 3 teammates (e.g., Sumit & colleagues) using \"Namaskāraṁ aṇḍi\" and submit your reflection below.",
      summaryVideo: "assets/videos/day-1-summary.mp4",
      summaryVideoDuration: "0:10"
    },
    {
      day: 2,
      moduleId: "m1",
      duration: "15 min",
      title: "Regional Introductions & Identity",
      focus: "Self-intro, origin, joining date & key pronouns (Nēnu, Mīru, Manaṁ)",
      shortcut: "Hindi 'Mera naam... Main Delhi se aaya hoon' maps directly: 'Nā pēru... Nēnu Delhi nuṇḍi vacchānu.'",
      pacing: ["3 min: Pronouns comparison", "6 min: Intro slide deck & audio", "4 min: Pair intro drill with Sumit", "2 min: Quiz & submission"],
      phrases: [
        { en: "My name is...", hi: "मेरा नाम ... है (Mera naam ... hai)", te: "నా పేరు సుమిత్", roman: "Nā pēru Sumit" },
        { en: "I came from Delhi / Noida", hi: "मैं दिल्ली से आया हूँ (Main Delhi se aaya hoon)", te: "నేను ఢిల్లీ నుండి వచ్చాను", roman: "Nēnu Ḍhillī nuṇḍi vacchānu" },
        { en: "I joined here recently", hi: "मैंने यहाँ हाल ही में जॉइन किया है", te: "నేను ఇక్కడ కొత్తగా చేరాను", roman: "Nēnu ikkaḍa kottagā chērānu" },
        { en: "We (all of us together)", hi: "हम सब (Hum sab)", te: "మనం", roman: "Manaṁ (inclusive we)" }
      ],
      roleplay: "Introduce yourself to a new Telugu client team in 20 seconds using your name, home city, and \"manaṁ\" to create team warmth.",
      quiz: { q: "Which Telugu word means 'we' INCLUDING the listener?", opts: ["Mēmu", "Manaṁ", "Mīru", "Nēnu"], ans: 1, note: "'Manaṁ' includes everyone listening — ideal for building client rapport!" },
      activity: "Deliver a 20-second self-introduction aloud in Telugu using your name, city, and role.",
      summaryVideo: "assets/videos/day-2-summary.mp4",
      summaryVideoDuration: "0:10"
    },
    {
      day: 3,
      moduleId: "m1",
      duration: "18 min",
      title: "Local Travel, Airport & Cabs",
      focus: "Handling cab drivers, directions & hotel reception",
      shortcut: "Replace Hindi 'jaana hai' with 'veḷḷāli' at the end: 'Airport ki veḷḷāli' = 'Airport jaana hai.'",
      pacing: ["3 min: Direction words", "7 min: Slide deck & audio drills", "5 min: Cab call simulation", "3 min: Quiz & daily log"],
      phrases: [
        { en: "Need to go to the airport / office", hi: "एयरपोर्ट / ऑफिस जाना है", te: "ఎయిర్‌పోర్ట్‌కి వెళ్ళాలి", roman: "Airport-ki veḷḷāli" },
        { en: "Where should I stop?", hi: "कहाँ रोकना है? (Kahaan rokna hai?)", te: "ఎక్కడ ఆగాలి?", roman: "Ekkaḍa āgāli?" },
        { en: "Please turn left / right", hi: "कृपया बाएँ / दाएँ मुड़ें", te: "ఎడమ / కుడి వైపు తిప్పండి", roman: "Eḍama / Kuḍi vaipu tippaṇḍi" },
        { en: "Please go straight", hi: "सीधे चलिए (Seedhe chaliye)", te: "నేరుగా వెళ్ళండి", roman: "Nērugā veḷḷaṇḍi" }
      ],
      roleplay: "Guide a cab driver from Rajiv Gandhi Airport to HITEC City office using straight, right, left, and stop phrases.",
      quiz: { q: "How do you ask a cab driver 'Where should I stop?'", opts: ["Ekkaḍa āgāli?", "Entha dūram?", "Mī pēru ēmiṭi?", "Parlēdu"], ans: 0, note: "'Ekkaḍa' = where, 'āgāli' = need to stop." },
      activity: "Write one 3-line cab conversation and submit it via the daily activity form."
    },
    {
      day: 4,
      moduleId: "m1",
      duration: "18 min",
      title: "Time, Schedules & Local Timing",
      focus: "Numbers 1–20, round bill figures (50, 100, 500) & time words",
      shortcut: "Just like Hindi 'aaj / kal / abhi / baad mein', Telugu uses 'īrōju / rēpu-ninna / ippuḍu / taruvāta.'",
      pacing: ["4 min: Numbers & bills", "6 min: Time-word PPT & audio", "5 min: Scheduling drill", "3 min: Quiz & log"],
      phrases: [
        { en: "Today / Tomorrow / Yesterday", hi: "आज / कल (आने वाला) / कल (बीता)", te: "ఈరోజు / రేపు / నిన్న", roman: "Īrōju / Rēpu / Ninna" },
        { en: "Now / Later", hi: "अभी / बाद में (Abhi / Baad mein)", te: "ఇప్పుడు / తర్వాత", roman: "Ippuḍu / Taruvāta" },
        { en: "One hundred / Five hundred", hi: "सौ / पाँच सौ", te: "వంద / ఐదు వందలు", roman: "Vanda / Aidu vandalu" },
        { en: "Please give the meeting time", hi: "मीटिंग का समय बताइए", te: "మీటింగ్ సమయం చెప్పండి", roman: "Meeting samayaṁ cheppaṇḍi" }
      ],
      roleplay: "Reschedule a client review from today (Īrōju) to tomorrow (Rēpu) and confirm the exact time cleanly.",
      quiz: { q: "What is the Telugu word for 'tomorrow'?", opts: ["Ninna", "Īrōju", "Rēpu", "Ippuḍu"], ans: 2, note: "Unlike Hindi's single 'kal', Telugu distinguishes 'rēpu' (tomorrow) and 'ninna' (yesterday)!" },
      activity: "Practice counting 1–10 and announcing 3 round amounts (50, 100, 500) aloud."
    },
    {
      day: 5,
      moduleId: "m1",
      duration: "20 min",
      title: "South Office Etiquette & Drill",
      focus: "Polite seating, leave-taking (\"Vellostanu\" — never \"going\")",
      shortcut: "Never translate 'Main jaa raha hoon' literally — South Indian culture warmly says 'I'll go and return' (Vellostānu)!",
      pacing: ["3 min: Cultural rule", "7 min: Slide deck & audio", "6 min: Branch check-in roleplay", "4 min: Week 1 review & submit"],
      phrases: [
        { en: "Please have a seat", hi: "कृपया बैठिए (Kripya baithiye)", te: "దయచేసి కూర్చోండి", roman: "Dayachēsi kūrchōṇḍi" },
        { en: "Please go ahead / tell me", hi: "बोलिए / बताइए (Boliye)", te: "చెప్పండి", roman: "Cheppaṇḍi" },
        { en: "I'll take your leave (go & return)", hi: "अच्छा चलता हूँ (मैं फिर आऊँगा)", te: "వెళ్ళొస్తాను అండి", roman: "Veḷḷostānu aṇḍi" },
        { en: "Please come inside", hi: "अंदर आइए (Andar aaiye)", te: "లోపలికి రండి", roman: "Lōpaliki raṇḍi" }
      ],
      roleplay: "Complete Module 1 simulation: Enter a branch office, greet staff, invite a guest to sit, listen, and depart politely with \"Veḷḷostānu aṇḍi.\"",
      quiz: { q: "Which farewell is culturally polite across Telugu homes & offices?", opts: ["Veḷipōtānu (leaving forever)", "Veḷḷostānu (go & return)", "Pō (go)", "Āgaṇḍi (wait)"], ans: 1, note: "Saying 'I will go and come back' (Veḷḷostānu) is considered warm and auspicious." },
      activity: "Submit your Week 1 reflection noting 5 Telugu phrases you used confidently with Sumit or colleagues."
    },
    {
      day: 6,
      moduleId: "m2",
      duration: "15 min",
      title: "Action Verbs for Daily Work",
      focus: "Core command & polite office verbs",
      shortcut: "Add '-aṇḍi' to any root verb for instant polite office commands: 'pampu' → 'pampaṇḍi' (please send).",
      pacing: ["3 min: Verb roots", "6 min: Audio drill deck", "4 min: Desk request practice", "2 min: Quiz & log"],
      phrases: [
        { en: "Do / Please do", hi: "करो / कीजिए (Karo / Kijiye)", te: "చెయ్యి / చేయండి", roman: "Cheyyi / Chēyaṇḍi" },
        { en: "Send / Please send", hi: "भेजो / भेजिए (Bhejo / Bhejiye)", te: "పంపించు / పంపించండి", roman: "Pampinchu / Pampinchaṇḍi" },
        { en: "Check / Please see", hi: "देखो / देखिए (Dekho / Dekhiye)", te: "చూడు / చూడండి", roman: "Chūḍu / Chūḍaṇḍi" },
        { en: "Listen / Speak", hi: "सुनो / बोलो (Suno / Bolo)", te: "వినండి / మాట్లాడండి", roman: "Vinaṇḍi / Māṭlāḍaṇḍi" }
      ],
      roleplay: "Ask a teammate politely to review the deck (file chūḍaṇḍi) and send the summary mail (mail pampinchaṇḍi).",
      quiz: { q: "What does 'Pampinchaṇḍi' mean?", opts: ["Please listen", "Please send", "Please sit", "Please wait"], ans: 1, note: "'Pampu' / 'pampinchu' = send; add '-aṇḍi' for respect." },
      activity: "Give 4 polite office instructions using '-aṇḍi' verbs aloud."
    },
    {
      day: 7,
      moduleId: "m2",
      duration: "18 min",
      title: "Status & Follow-Up Tenses",
      focus: "Reporting working on it, completed, will do & done",
      shortcut: "Remember: Telugu verbs NEVER change for male/female speakers — only one pattern to memorize!",
      pacing: ["4 min: 3-tense pattern", "6 min: PPT standup examples", "5 min: Daily standup drill", "3 min: Quiz & log"],
      phrases: [
        { en: "I am working on it", hi: "मैं कर रहा / रही हूँ", te: "నేను చేస్తున్నాను", roman: "Nēnu chēstunnānu" },
        { en: "I completed it", hi: "मैंने कर लिया (Maine kar liya)", te: "నేను చేశాను", roman: "Nēnu chēsānu" },
        { en: "I will do it", hi: "मैं करूँगा / करूँगी", te: "నేను చేస్తాను", roman: "Nēnu chēstānu" },
        { en: "It is done / finished", hi: "हो गया (Ho gaya)", te: "అయిపోయింది", roman: "Aipōyindi" }
      ],
      roleplay: "Run a 30-second daily standup with Sumit covering one completed task, one active task, and one upcoming task.",
      quiz: { q: "Which word quickly tells your team 'It is done!'?", opts: ["Chēstānu", "Aipōyindi", "Chūḍaṇḍi", "Raṇḍi"], ans: 1, note: "'Aipōyindi' is the single most useful daily status word in Telugu offices." },
      activity: "Post your real daily standup update in 3 short Telugu lines inside the activity box."
    },
    {
      day: 8,
      moduleId: "m2",
      duration: "18 min",
      title: "Polite Requests, Vendors & Pricing",
      focus: "Prices, invoices, discounts, verification & polite refusal",
      shortcut: "'Vaddu' (नहीं चाहिए) is short and polite when paired with 'aṇḍi' → 'Vaddaṇḍi' (no thank you).",
      pacing: ["3 min: Vendor vocab", "7 min: Slide deck & audio", "5 min: Invoice & pricing roleplay", "3 min: Quiz & log"],
      phrases: [
        { en: "How much is it?", hi: "कितने का है? (Kitne ka hai?)", te: "ఎంత అండి?", roman: "Enta aṇḍi?" },
        { en: "Please give the bill", hi: "बिल दीजिए (Bill dijiye)", te: "బిల్లు ఇవ్వండి", roman: "Billu ivvaṇḍi" },
        { en: "Please reduce slightly", hi: "थोड़ा कम कीजिए", te: "కొంచెం తగ్గించండి", roman: "Koncheṁ tagginchaṇḍi" },
        { en: "No thanks / don't need", hi: "नहीं चाहिए (Nahi chahiye)", te: "వద్దండి", roman: "Vaddaṇḍi" }
      ],
      roleplay: "Negotiate a vendor print order, ask for one verification check ('Okasāri verify chēyaṇḍi'), and collect the bill.",
      quiz: { q: "How do you politely decline something in Telugu?", opts: ["Vaddu / Vaddaṇḍi", "Ivvaṇḍi", "Entha", "Chēyaṇḍi"], ans: 0, note: "'Vaddaṇḍi' means 'No, thank you / not needed' politely." },
      activity: "Roleplay one vendor pricing conversation with a teammate."
    },
    {
      day: 9,
      moduleId: "m2",
      duration: "16 min",
      title: "Calls, Addresses & Hubs",
      focus: "Audio check, sending location, distance & traffic updates",
      shortcut: "Hindi 'sunai de raha hai?' → Telugu 'vinipistundā?' (super crisp one-word check on client calls!).",
      pacing: ["3 min: Call openers", "6 min: Slide deck & audio", "4 min: Phone call simulation", "3 min: Quiz & log"],
      phrases: [
        { en: "Am I audible?", hi: "आवाज़ आ रही है?", te: "వినిపిస్తుందా?", roman: "Vinipistundā?" },
        { en: "Please send the location", hi: "लोकेशन भेज दीजिए", te: "లొకేషన్ పంపించండి", roman: "Location pampinchaṇḍi" },
        { en: "It is near / far", hi: "पास है / दूर है", te: "దగ్గర / దూరం", roman: "Daggara / Dūraṁ" },
        { en: "Traffic is heavy", hi: "ट्रैफिक बहुत है", te: "ట్రాఫిక్ ఎక్కువ ఉంది", roman: "Traffic ekkuva undi" }
      ],
      roleplay: "Call a field coordinator: check audio, ask for exact pin location, and warn you'll be 10 minutes delayed due to heavy traffic.",
      quiz: { q: "Which word asks 'Am I audible?' on a phone call?", opts: ["Vinipistundā?", "Tinnārā?", "Ekkaḍa?", "Aipōyindi"], ans: 0, note: "'Vinipistundā?' literally asks 'Can it be heard?'" },
      activity: "Start your next team voice call by asking 'Vinipistundā?'."
    },
    {
      day: 10,
      moduleId: "m2",
      duration: "16 min",
      title: "Local Hospitality & Tea Breaks",
      focus: "Essential rapport phrase \"Tinnara?\", coffee/tea & spice control",
      shortcut: "'Tinnārā?' (खाना खाया?) is used across Andhra & Telangana as a warm 'How are you doing?' greeting!",
      pacing: ["3 min: Hospitality insight", "6 min: Dining deck & audio", "4 min: Team lunch scenario", "3 min: Quiz & submit"],
      phrases: [
        { en: "Did you eat? (warm check-in)", hi: "खाना खा लिया?", te: "తిన్నారా?", roman: "Tinnārā?" },
        { en: "Shall we have tea / coffee?", hi: "चाय / कॉफ़ी पिएँ?", te: "టీ / కాఫీ తాగుదామా?", roman: "Tea / Coffee tāgudāmā?" },
        { en: "It is delicious!", hi: "बहुत स्वादिष्ट है!", te: "రుచిగా ఉంది!", roman: "Ruchigā undi!" },
        { en: "Less spice please", hi: "कम तीखा (Kam teekha)", te: "కారం తక్కువ", roman: "Kāraṁ takkuva" }
      ],
      roleplay: "Invite Sumit and local teammates for a chai break, compliment the food, and request less spice comfortably.",
      quiz: { q: "Which phrase serves as the ultimate Telugu rapport builder at work?", opts: ["Enta?", "Tinnārā?", "Āgaṇḍi", "Veḷḷu"], ans: 1, note: "Asking 'Tinnārā?' shows genuine personal warmth and care." },
      activity: "Submit your Module 2 summary listing 3 hospitality phrases you practiced."
    },
    {
      day: 11,
      moduleId: "m3",
      duration: "18 min",
      title: "Meeting & Stakeholder Language",
      focus: "Starting times, confirming understanding & polite slow-down",
      shortcut: "'Samajh aaya / nahi aaya' maps directly to 'Arthaṁ ayindi / arthaṁ kālēdu.'",
      pacing: ["3 min: Meeting stems", "7 min: Slide deck & audio", "5 min: Stakeholder mock call", "3 min: Quiz & log"],
      phrases: [
        { en: "When does the meeting start?", hi: "मीटिंग कब शुरू होगी?", te: "మీటింగ్ ఎప్పుడు మొదలవుతుంది?", roman: "Meeting eppuḍu modalavutundi?" },
        { en: "I understood", hi: "मुझे समझ आ गया", te: "నాకు అర్థం అయింది", roman: "Nāku arthaṁ ayindi" },
        { en: "I didn't follow — please clarify", hi: "समझ नहीं आया, फिर से बताइए", te: "అర్థం కాలేదు, మళ్ళీ చెప్పండి", roman: "Arthaṁ kālēdu, maḷḷī cheppaṇḍi" },
        { en: "Please speak slowly", hi: "कृपया धीरे बोलिए", te: "కొంచెం నెమ్మదిగా చెప్పండి", roman: "Koncheṁ nemmadigā cheppaṇḍi" }
      ],
      roleplay: "Politely pause a fast stakeholder briefing in Telugu, ask them to repeat a number slowly, and confirm understanding.",
      quiz: { q: "How do you say 'Please speak slowly'?", opts: ["Koncheṁ nemmadigā cheppaṇḍi", "Chālā dhanyavādālu", "Ruchigā undi", "Ekkaḍa āgāli"], ans: 0, note: "'Nemmadigā' = slowly / calmly." },
      activity: "Practice asking a colleague to clarify one topic politely in Telugu."
    },
    {
      day: 12,
      moduleId: "m3",
      duration: "16 min",
      title: "Nuances: Telangana vs. Andhra",
      focus: "Ear-training for friendly regional variations",
      shortcut: "Think of Telangana vs Andhra Telugu like Mumbai vs Delhi Hindi — mutually loved, slightly distinct rhythm!",
      pacing: ["3 min: Regional overview", "6 min: Side-by-side audio", "4 min: Listening quiz", "3 min: Log reflection"],
      phrases: [
        { en: "Are you well? (Andhra / Telangana)", hi: "कैसे हैं आप?", te: "బాగున్నారా? / మంచిగున్నారా?", roman: "Bāgunnārā? / Manchigunnārā?" },
        { en: "Please come (Standard / Telangana)", hi: "आइए (Aaiye)", te: "రండి / రాండ్రి", roman: "Raṇḍi / Rāṇḍri" },
        { en: "It's awesome! (Regional warmth)", hi: "बहुत बढ़िया!", te: "అదిరిపోయింది / మస్తుగుంది", roman: "Adiripōyindi / Mastugundi" },
        { en: "How are you? (Informal warm)", hi: "कैसे हो?", te: "ఎలా ఉన్నావు / ఎట్ల ఉన్నవ్?", roman: "Elā unnāvu / Eṭla unnav?" }
      ],
      roleplay: "Greet a Hyderabad teammate with 'Manchigunnārā?' and a Vijayawada client with 'Bāgunnārā?' — compare the warmth!",
      quiz: { q: "Which enthusiastic compliment is iconic in Telangana Telugu?", opts: ["Mastugundi!", "Rēpu", "Vaddu", "Ninna"], ans: 0, note: "'Mastugundi' (very nice / awesome) instantly brings smiles in Hyderabad & Warangal!" },
      activity: "Note one Telangana expression and one Andhra expression you want to use this week."
    },
    {
      day: 13,
      moduleId: "m3",
      duration: "18 min",
      title: "Polite Alignment & Problem Solving",
      focus: "Reassuring clients, buying time & calming escalations",
      shortcut: "Sanskrit loanword 'Samasya' (समस्या) is identical in Hindi and Telugu!",
      pacing: ["3 min: Calm connectors", "6 min: PPT deck & audio", "6 min: Escalation mock drill", "3 min: Quiz & log"],
      phrases: [
        { en: "No problem / that's fine", hi: "कोई बात नहीं (Koi baat nahi)", te: "పర్లేదు", roman: "Parlēdu" },
        { en: "We'll look into it", hi: "हम देख लेंगे (Hum dekh lenge)", te: "చూద్దాం", roman: "Chūddāṁ" },
        { en: "Definitely / certainly", hi: "बिल्कुल / ज़रूर", te: "ఖచ్చితంగా", roman: "Khacchitaṅgā" },
        { en: "One moment / no issue", hi: "एक मिनट / कोई समस्या नहीं", te: "ఒక నిమిషం / సమస్య ఏమీ లేదు", roman: "Oka nimiṣaṁ / Samasya ēmi lēdu" }
      ],
      roleplay: "Handle a delayed client delivery calmly using 'Parlēdu', 'Oka nimiṣaṁ', 'Chūddāṁ', and 'Khacchitaṅgā.'",
      quiz: { q: "Which reassuring word means 'No problem / That's completely fine'?", opts: ["Parlēdu", "Ekkuva", "Dūraṁ", "Ninna"], ans: 0, note: "'Parlēdu' is the calmest bridge-builder in any conversation." },
      activity: "Record one reassuring 2-sentence problem-solving response."
    },
    {
      day: 14,
      moduleId: "m3",
      duration: "18 min",
      title: "Connecting Ideas & Wrap-Ups",
      focus: "Flowing naturally using Kāni, Anduke, Taruvāta & Mari",
      shortcut: "Replace Hindi 'lekin / isliye / phir / aur' directly with 'kāni / anduke / taruvāta / mari.'",
      pacing: ["3 min: 4 connector bridges", "6 min: Slide deck & audio", "6 min: 1-min summary drill", "3 min: Quiz & log"],
      phrases: [
        { en: "But / however", hi: "लेकिन (Lekin)", te: "కానీ", roman: "Kānī" },
        { en: "That's why / therefore", hi: "इसलिए (Isliye)", te: "అందుకే", roman: "Andukē" },
        { en: "After that / then", hi: "उसके बाद (Uske baad)", te: "తర్వాత", roman: "Taruvāta" },
        { en: "And / then what?", hi: "और / फिर (Aur / Phir)", te: "మరి", roman: "Mari" }
      ],
      roleplay: "Pair drill with Sumit: Summarize a 1-minute client visit linking 3 points with 'Kānī', 'Andukē', and 'Taruvāta.'",
      quiz: { q: "Which Telugu connector means 'that's why / therefore'?", opts: ["Andukē", "Kānī", "Parlēdu", "Vaddu"], ans: 0, note: "Like Hindi 'isliye', 'andukē' explains cause and effect cleanly." },
      activity: "Write a 3-sentence wrap-up note using at least two connectors."
    },
    {
      day: 15,
      moduleId: "m3",
      duration: "20 min",
      title: "Full South-Region Visit Simulation",
      focus: "End-to-end capstone: Cab → Welcome → Meeting → Lunch → Farewell",
      shortcut: "Bring together all 4 shortcuts: SOV order, Sanskrit roots, gender-free verbs & \"-aṇḍi\" warmth!",
      pacing: ["3 min: Simulation briefing", "7 min: Capstone PPT review", "7 min: Live roleplay with Sumit", "3 min: Final sign-off & Drive log"],
      phrases: [
        { en: "Welcome — please have a seat", hi: "स्वागत है — कृपया बैठिए", te: "స్వాగతం అండి, దయచేసి కూర్చోండి", roman: "Svāgataṁ aṇḍi, dayachēsi kūrchōṇḍi" },
        { en: "I completely understood — no issue", hi: "मुझे पूरा समझ आ गया — कोई समस्या नहीं", te: "నాకు పూర్తిగా అర్థం అయింది, సమస్య లేదు", roman: "Nāku pūrtigā arthaṁ ayindi, samasya lēdu" },
        { en: "The lunch was wonderful!", hi: "खाना बहुत अच्छा था!", te: "భోజనం చాలా బాగుంది!", roman: "Bhōjanaṁ chālā bāgundi!" },
        { en: "Thank you, I'll take your leave", hi: "धन्यवाद, अच्छा चलता हूँ", te: "ధన్యవాదాలు అండి, వెళ్ళొస్తాను", roman: "Dhanyavādālu aṇḍi, veḷḷostānu" }
      ],
      roleplay: "Full 2-minute capstone with Sumit: Airport cab directions → Branch greeting → Standup status → Tea break 'Tinnārā?' → Polite farewell 'Veḷḷostānu aṇḍi!'",
      quiz: { q: "Which capstone phrase smoothly closes a successful client visit?", opts: ["Veḷḷostānu aṇḍi, dhanyavādālu!", "Ekkaḍa āgāli?", "Entha aṇḍi?", "Kāraṁ takkuva"], ans: 0, note: "Congratulations on completing the 15-Day Corporate Spoken Telugu Program!" },
      activity: "Submit your final Day 15 graduation checklist & 2-minute spoken reflection to sivamohanbabu@gmail.com."
    }
  ]
};
