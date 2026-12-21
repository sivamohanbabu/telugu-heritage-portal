// Comprehensive Global Telugu Learning Guide: About, Grammar, Gunintalu, Conversations, Everyday Sets & Etiquette
const TELUGU_GUIDE = {
  globalStats: [
    { value: "96M+", label: "Total Speakers Worldwide" },
    { value: "575 CE", label: "First Full Telugu Inscription" },
    { value: "2008", label: "Classical Language Status" },
    { value: "SOV", label: "Subject–Object–Verb Order" }
  ],
  overviewCards: [
    {
      title: "Language Family & Roots",
      telugu: "ద్రావిడ భాషా కుటుంబం",
      body: "Telugu belongs to the Dravidian language family—the largest Dravidian language by native speakers. Spoken primarily in Andhra Pradesh and Telangana, it also thrives across diaspora communities in the United States, United Kingdom, Australia, Singapore, Malaysia, and the Middle East."
    },
    {
      title: "Italian of the East",
      telugu: "అజంత భాష (Ajanta)",
      body: "Traditional Telugu words end in open vowel sounds (a, i, u, e, o), creating a natural musical cadence—why European travelers nicknamed it the 'Italian of the East' and why Carnatic music composers chose Telugu for thousands of classical kritis."
    },
    {
      title: "Curved Palm-Leaf Script",
      telugu: "తాళపత్ర లిపి (Abugida)",
      body: "Telugu is written left-to-right in an Abugida script where every consonant carries an inherent 'a' sound unless modified by a vowel mark (Gunintam). Its graceful rounded curves evolved so iron styluses would glide across palm leaves without tearing straight fibers."
    },
    {
      title: "Respect Built Into Grammar",
      telugu: "మర్యాద & సంస్కృతి",
      body: "Unlike English's single 'you', Telugu distinguishes informal 'nuvvu' (friends, younger relatives) from respectful 'mīru' (elders, strangers, colleagues). Adding '-aṇḍi' to verbs and '-gāru' after names signals warmth and dignity."
    }
  ],
  sovExample: {
    english: "I eat a mango.",
    telugu: "నేను మామిడి పండు తింటాను.",
    roman: "Nēnu māmiḍi paṇḍu tiṇṭānu.",
    parts: [
      { role: "Subject", te: "నేను", roman: "Nēnu", en: "I" },
      { role: "Object", te: "మామిడి పండు", roman: "māmiḍi paṇḍu", en: "mango fruit" },
      { role: "Verb (always last)", te: "తింటాను", roman: "tiṇṭānu", en: "eat" }
    ]
  },
  pronunciationTips: [
    {
      title: "Short vs Long Vowels",
      example: "పది (padi = ten) vs పాడి (pāḍi = milk/song)",
      tip: "Holding a vowel twice as long completely changes meaning. Watch pairs like అ/ఆ, ఇ/ఈ, ఉ/ఊ, ఎ/ఏ, ఒ/ఓ.",
      speak: "పది, పాడి"
    },
    {
      title: "Dental vs Retroflex Consonants",
      example: "త (ta — tongue behind teeth) vs ట (ṭa — tongue curled up)",
      tip: "English uses alveolar 't/d'. In Telugu, dental త/ద touches the upper teeth softly; retroflex ట/డ curls the tongue back to the roof of the mouth.",
      speak: "తల, టమాటా"
    },
    {
      title: "Unaspirated vs Aspirated Stops",
      example: "క (ka) vs ఖ (kha) • ప (pa) vs ఫ (pha)",
      tip: "Aspirated letters release a clear puff of air right after the consonant sound. Hold a tissue near your mouth to practice the contrast!",
      speak: "కమలం, ఖడ్గం"
    },
    {
      title: "Pure Phonetic Spelling",
      example: "Read exactly what is written",
      tip: "Unlike English ('though' vs 'through'), Telugu has almost no silent letters. Once you learn the 49 Aksharamala sounds and Gunintalu marks, you can pronounce any Telugu word accurately.",
      speak: "తెలుగు చదవడం చాలా సులభం."
    }
  ],
  etiquette: [
    { term: "నమస్కారం (Namaskāram)", note: "Fold both palms together near the chest. Works respectfully for any age, time of day, or faith." },
    { term: "-గారు (-gāru)", note: "Added after a person's name or title (e.g., రవి గారు / Ravi-gāru, డాక్టర్ గారు) to show courteous respect." },
    { term: "-అండి (-aṇḍi)", note: "Attached to the end of words or sentences (అవునండి = yes politely, కాదండి = no politely, రండి = please come)." },
    { term: "Kinship Greetings", note: "Strangers are warmly called అన్నా (older brother), అక్కా (older sister), అమ్మా (mother), or అంకుల్/ఆంటీ rather than impersonal 'hey'." },
    { term: "Right Hand Tradition", note: "Use your right hand (or both hands) when giving/receiving gifts, prasadam, or food as a gesture of respect." },
    { term: "Footwear & Temples", note: "Always remove footwear before entering Telugu homes, shrines, and puja rooms." }
  ],
  gunintaluMarks: [
    { sign: "", markName: "Talakaṭṭu", teluguName: "తలకట్టు", vowel: "a", suffix: "" },
    { sign: "ా", markName: "Dīrgham", teluguName: "దీర్ఘం", vowel: "ā", suffix: "ా" },
    { sign: "ి", markName: "Guḍi", teluguName: "గుడి", vowel: "i", suffix: "ి" },
    { sign: "ీ", markName: "Guḍi Dīrgham", teluguName: "గుడి దీర్ఘం", vowel: "ī", suffix: "ీ" },
    { sign: "ు", markName: "Kommu", teluguName: "కొమ్ము", vowel: "u", suffix: "ు" },
    { sign: "ూ", markName: "Kommu Dīrgham", teluguName: "కొమ్ము దీర్ఘం", vowel: "ū", suffix: "ూ" },
    { sign: "ృ", markName: "Vaṭrasuḍi", teluguName: "వట్రసుడి", vowel: "ṛ", suffix: "ృ" },
    { sign: "ె", markName: "Etvam", teluguName: "ఎత్వం", vowel: "e", suffix: "ె" },
    { sign: "ే", markName: "Ētvam", teluguName: "ఏత్వం", vowel: "ē", suffix: "ే" },
    { sign: "ై", markName: "Aitvam", teluguName: "ఐత్వం", vowel: "ai", suffix: "ై" },
    { sign: "ొ", markName: "Otvam", teluguName: "ఒత్వం", vowel: "o", suffix: "ొ" },
    { sign: "ో", markName: "Ōtvam", teluguName: "ఓత్వం", vowel: "ō", suffix: "ో" },
    { sign: "ౌ", markName: "Autvam", teluguName: "ఔత్వం", vowel: "au", suffix: "ౌ" },
    { sign: "ం", markName: "Sunnā (Anusvāra)", teluguName: "సున్నా", vowel: "aṁ", suffix: "ం" },
    { sign: "ః", markName: "Visarga", teluguName: "విసర్గ", vowel: "aḥ", suffix: "ః" }
  ],
  gunintaluBases: [
    { c: "క", base: "k" },
    { c: "గ", base: "g" },
    { c: "చ", base: "ch" },
    { c: "జ", base: "j" },
    { c: "ట", base: "ṭ" },
    { c: "డ", base: "ḍ" },
    { c: "త", base: "t" },
    { c: "ద", base: "d" },
    { c: "న", base: "n" },
    { c: "ప", base: "p" },
    { c: "బ", base: "b" },
    { c: "మ", base: "m" },
    { c: "య", base: "y" },
    { c: "ర", base: "r" },
    { c: "ల", base: "l" },
    { c: "వ", base: "v" },
    { c: "స", base: "s" },
    { c: "హ", base: "h" }
  ],
  pronouns: [
    { te: "నేను", roman: "Nēnu", en: "I", usage: "Subject pronoun" },
    { te: "నువ్వు", roman: "Nuvvu", en: "You (informal)", usage: "Friends, children, younger kin" },
    { te: "మీరు", roman: "Mīru", en: "You (respectful / plural)", usage: "Elders, strangers, groups" },
    { te: "అతను", roman: "Atanu", en: "He (informal/neutral)", usage: "Also ఆయన (āyana) for respectful 'he'" },
    { te: "ఆమె", roman: "Āme", en: "She", usage: "Neutral/polite singular" },
    { te: "అది", roman: "Adi", en: "It / That", usage: "Objects, animals, distant things" },
    { te: "ఇది", roman: "Idi", en: "This", usage: "Nearby objects or ideas" },
    { te: "మనం", roman: "Manaṁ", en: "We (inclusive)", usage: "Includes the listener" },
    { te: "మేము", roman: "Mēmu", en: "We (exclusive)", usage: "Excludes the listener" },
    { te: "వారు", roman: "Vāru", en: "They (respectful)", usage: "People (also వాళ్ళు vāḷḷu)" }
  ],
  questionWords: [
    { te: "ఏమిటి?", roman: "Ēmiṭi?", en: "What?" },
    { te: "ఎవరు?", roman: "Evaru?", en: "Who?" },
    { te: "ఎక్కడ?", roman: "Ekkaḍa?", en: "Where?" },
    { te: "ఎప్పుడు?", roman: "Eppuḍu?", en: "When?" },
    { te: "ఎందుకు?", roman: "Enduku?", en: "Why?" },
    { te: "ఎలా?", roman: "Elā?", en: "How?" },
    { te: "ఎంత?", roman: "Enta?", en: "How much / How many?" },
    { te: "ఏది?", roman: "Ēdi?", en: "Which one?" }
  ],
  tenses: [
    { verb: "To eat (తినడం)", past: "నేను తిన్నాను (Nēnu tinnānu)", present: "నేను తింటున్నాను (Nēnu tiṇṭunnānu)", future: "నేను తింటాను (Nēnu tiṇṭānu)", speak: "నేను తిన్నాను. నేను తింటున్నాను. నేను తింటాను." },
    { verb: "To go (వెళ్ళడం)", past: "నేను వెళ్ళాను (Nēnu veḷḷānu)", present: "నేను వెళ్తున్నాను (Nēnu veḷtunnānu)", future: "నేను వెళ్తాను (Nēnu veḷtānu)", speak: "నేను వెళ్ళాను. నేను వెళ్తున్నాను. నేను వెళ్తాను." },
    { verb: "To speak (మాట్లాడటం)", past: "నేను మాట్లాడాను (Nēnu māṭlāḍānu)", present: "నేను మాట్లాడుతున్నాను (Nēnu māṭlāḍutunnānu)", future: "నేను మాట్లాడతాను (Nēnu māṭlāḍatānu)", speak: "నేను మాట్లాడాను. నేను మాట్లాడుతున్నాను. నేను మాట్లాడతాను." },
    { verb: "To learn (నేర్చుకోవడం)", past: "నేను నేర్చుకున్నాను (Nēnu nērchukunnānu)", present: "నేను నేర్చుకుంటున్నాను (Nēnu nērchukuṇṭunnānu)", future: "నేను నేర్చుకుంటాను (Nēnu nērchukuṇṭānu)", speak: "నేను నేర్చుకున్నాను. నేను నేర్చుకుంటున్నాను. నేను నేర్చుకుంటాను." }
  ],
  postpositions: [
    { te: "-లో (-lō)", en: "In / Inside", example: "హైదరాబాద్‌లో (In Hyderabad)" },
    { te: "-పై / -మీద (-pai / -mīda)", en: "On / Above", example: "బల్ల మీద (On the table)" },
    { te: "-కు / -కి (-ku / -ki)", en: "To / For", example: "తిరుపతికి (To Tirupati)" },
    { te: "-నుండి (-nuṇḍi)", en: "From", example: "ఇంటి నుండి (From home)" },
    { te: "-తో (-tō)", en: "With", example: "స్నేహితుడితో (With a friend)" },
    { te: "-వద్ద / -దగ్గర (-daggara)", en: "Near / At", example: "కోట దగ్గర (Near the fort)" }
  ],
  everydaySets: [
    {
      title: "Family (కుటుంబం)",
      items: [
        { te: "అమ్మ", roman: "Amma", en: "Mother" },
        { te: "నాన్న", roman: "Nānna", en: "Father" },
        { te: "అన్నయ్య", roman: "Annayya", en: "Older Brother" },
        { te: "అక్క", roman: "Akka", en: "Older Sister" },
        { te: "తమ్ముడు", roman: "Tammuḍu", en: "Younger Brother" },
        { te: "చెల్లి", roman: "Chelli", en: "Younger Sister" },
        { te: "తాతయ్య", roman: "Tātayya", en: "Grandfather" },
        { te: "అమ్మమ్మ / నాన్నమ్మ", roman: "Ammamma / Nānnamma", en: "Grandmother" }
      ]
    },
    {
      title: "Colors (రంగులు)",
      items: [
        { te: "తెలుపు", roman: "Telupu", en: "White" },
        { te: "నలుపు", roman: "Nalupu", en: "Black" },
        { te: "ఎరుపు", roman: "Erupu", en: "Red" },
        { te: "పసుపు", roman: "Pasupu", en: "Yellow" },
        { te: "ఆకుపచ్చ", roman: "Ākupaccha", en: "Green" },
        { te: "నీలం", roman: "Nīlaṁ", en: "Blue" },
        { te: "నారింజ", roman: "Nāriñja", en: "Orange" },
        { te: "గులాబీ", roman: "Gulābī", en: "Pink" }
      ]
    },
    {
      title: "Days of the Week (వారాలు)",
      items: [
        { te: "ఆదివారం", roman: "Ādivāraṁ", en: "Sunday" },
        { te: "సోమవారం", roman: "Sōmavāraṁ", en: "Monday" },
        { te: "మంగళవారం", roman: "Maṅgaḷavāraṁ", en: "Tuesday" },
        { te: "బుధవారం", roman: "Budhavāraṁ", en: "Wednesday" },
        { te: "గురువారం", roman: "Guruvāraṁ", en: "Thursday" },
        { te: "శుక్రవారం", roman: "Śukravāraṁ", en: "Friday" },
        { te: "శనివారం", roman: "Śanivāraṁ", en: "Saturday" }
      ]
    },
    {
      title: "Time & Core Verbs (సమయం & క్రియలు)",
      items: [
        { te: "ఈరోజు", roman: "Īrōju", en: "Today" },
        { te: "రేపు", roman: "Rēpu", en: "Tomorrow" },
        { te: "నిన్న", roman: "Ninna", en: "Yesterday" },
        { te: "ఇప్పుడు", roman: "Ippuḍu", en: "Now" },
        { te: "రండి", roman: "Raṇḍi", en: "Please come" },
        { te: "చూడండి", roman: "Chūḍaṇḍi", en: "Please look" },
        { te: "చెప్పండి", roman: "Cheppaṇḍi", en: "Please tell" },
        { te: "అర్థమైంది", roman: "Arthamaindi", en: "I understood" }
      ]
    }
  ],
  conversations: [
    {
      title: "First Introduction",
      situation: "Meeting someone warmly anywhere in the world",
      lines: [
        { speaker: "A", te: "నమస్కారం! నా పేరు అరుణ్. మీ పేరు ఏమిటి?", roman: "Namaskāram! Nā pēru Aruṇ. Mī pēru ēmiṭi?", en: "Hello! My name is Arun. What is your name?" },
        { speaker: "B", te: "నమస్కారం అరుణ్ గారు! నా పేరు కావ్య.", roman: "Namaskāram Aruṇ-gāru! Nā pēru Kāvya.", en: "Hello Arun! My name is Kavya." },
        { speaker: "A", te: "మిమ్మల్ని కలవడం చాలా సంతోషంగా ఉంది.", roman: "Mimmalni kalavaḍaṁ chālā santōṣaṅgā undi.", en: "It is very nice to meet you." }
      ]
    },
    {
      title: "Ordering Telugu Food",
      situation: "At a restaurant or family feast",
      lines: [
        { speaker: "Guest", te: "దయచేసి మంచి వేడి పెసరట్టు ఇవ్వండి.", roman: "Dayachēsi manchi vēḍi pesaraṭṭu ivvaṇḍi.", en: "Please give me a nice hot pesarattu." },
        { speaker: "Host", te: "కారం తక్కువ వేయమంటారా?", roman: "Kāraṁ takkuva vēyamaṇṭārā?", en: "Would you like less spice?" },
        { speaker: "Guest", te: "అవునండి, కొంచెం తక్కువ కారం. భోజనం చాలా రుచిగా ఉంది!", roman: "Avunaṇḍi, koncheṁ takkuva kāraṁ. Bhōjanaṁ chālā ruchigā undi!", en: "Yes please, slightly less spice. The food is very delicious!" }
      ]
    },
    {
      title: "Travel & Asking Directions",
      situation: "Visiting palaces and landmarks in AP & Telangana",
      lines: [
        { speaker: "Traveler", te: "క్షమించండి, గోల్కొండ కోటకు దారి ఎటు?", roman: "Kṣaminchaṇḍi, Gōlkoṇḍa kōṭaku dāri eṭu?", en: "Excuse me, which way is Golconda Fort?" },
        { speaker: "Local", te: "నేరుగా వెళ్ళి కుడివైపు తిరగండి.", roman: "Nērugā veḷḷi kuḍivaipu tiragaṇḍi.", en: "Go straight and turn right." },
        { speaker: "Traveler", te: "మీ సహాయానికి చాలా ధన్యవాదాలు!", roman: "Mī sahāyāniki chālā dhanyavādālu!", en: "Thank you very much for your help!" }
      ]
    },
    {
      title: "Learning & Practicing Telugu",
      situation: "Speaking with native speakers patiently",
      lines: [
        { speaker: "Learner", te: "నేను తెలుగు నేర్చుకుంటున్నాను.", roman: "Nēnu Telugu nērchukuṇṭunnānu.", en: "I am learning Telugu." },
        { speaker: "Learner", te: "దయచేసి కొంచెం నెమ్మదిగా చెప్పండి.", roman: "Dayachēsi koncheṁ nemmadigā cheppaṇḍi.", en: "Please speak a little slowly." },
        { speaker: "Learner", te: "దీనిని తెలుగులో ఏమంటారు?", roman: "Dīnini Telugulō ēmaṇṭāru?", en: "What do you call this in Telugu?" }
      ]
    }
  ]
};
