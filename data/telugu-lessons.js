// Complete Telugu Aksharamala, Words, Phrases, Numbers & Quiz Data
const TELUGU_DATA = {
  vowels: [
    { letter: "అ", roman: "a", sound: "a as in about", word: "అమ్మ", wordRoman: "amma", meaning: "Mother" },
    { letter: "ఆ", roman: "ā", sound: "aa as in father", word: "ఆవు", wordRoman: "āvu", meaning: "Cow" },
    { letter: "ఇ", roman: "i", sound: "i as in pin", word: "ఇల్లు", wordRoman: "illu", meaning: "House" },
    { letter: "ఈ", roman: "ī", sound: "ee as in see", word: "ఈక", wordRoman: "īka", meaning: "Feather" },
    { letter: "ఉ", roman: "u", sound: "u as in put", word: "ఉడుత", wordRoman: "uḍuta", meaning: "Squirrel" },
    { letter: "ఊ", roman: "ū", sound: "oo as in moon", word: "ఊరు", wordRoman: "ūru", meaning: "Village / Town" },
    { letter: "ఋ", roman: "ṛ", sound: "ru as in ruby", word: "ఋషి", wordRoman: "ṛṣi", meaning: "Sage" },
    { letter: "ఎ", roman: "e", sound: "e as in get", word: "ఎలుక", wordRoman: "eluka", meaning: "Mouse" },
    { letter: "ఏ", roman: "ē", sound: "ae as in gate", word: "ఏనుగు", wordRoman: "ēnugu", meaning: "Elephant" },
    { letter: "ఐ", roman: "ai", sound: "ai as in aisle", word: "ఐదు", wordRoman: "aidu", meaning: "Five" },
    { letter: "ఒ", roman: "o", sound: "o as in obey", word: "ఒంటె", wordRoman: "oṇṭe", meaning: "Camel" },
    { letter: "ఓ", roman: "ō", sound: "o as in more", word: "ఓడ", wordRoman: "ōḍa", meaning: "Ship" },
    { letter: "ఔ", roman: "au", sound: "ow as in cow", word: "ఔషధం", wordRoman: "auṣadhaṁ", meaning: "Medicine" },
    { letter: "అం", roman: "aṁ", sound: "am as in amber", word: "అంకె", wordRoman: "aṅke", meaning: "Number" },
    { letter: "అః", roman: "aḥ", sound: "aha (aspirated)", word: "నమః", wordRoman: "namaḥ", meaning: "Salutation" }
  ],
  consonants: [
    { letter: "క", roman: "ka", word: "కమలం", wordRoman: "kamalaṁ", meaning: "Lotus" },
    { letter: "ఖ", roman: "kha", word: "ఖడ్గం", wordRoman: "khaḍgaṁ", meaning: "Sword" },
    { letter: "గ", roman: "ga", word: "గజం", wordRoman: "gajaṁ", meaning: "Elephant" },
    { letter: "ఘ", roman: "gha", word: "ఘటం", wordRoman: "ghaṭaṁ", meaning: "Pot" },
    { letter: "చ", roman: "ca", word: "చంద్రుడు", wordRoman: "candruḍu", meaning: "Moon" },
    { letter: "ఛ", roman: "cha", word: "ఛత్రం", wordRoman: "chatraṁ", meaning: "Umbrella" },
    { letter: "జ", roman: "ja", word: "జలము", wordRoman: "jalamu", meaning: "Water" },
    { letter: "ఝ", roman: "jha", word: "ఝషం", wordRoman: "jhaṣaṁ", meaning: "Fish" },
    { letter: "ట", roman: "ṭa", word: "టమాటా", wordRoman: "ṭamāṭā", meaning: "Tomato" },
    { letter: "ఠ", roman: "ṭha", word: "కంఠం", wordRoman: "kaṇṭhaṁ", meaning: "Neck / Voice" },
    { letter: "డ", roman: "ḍa", word: "డబ్బు", wordRoman: "ḍabbu", meaning: "Money" },
    { letter: "ఢ", roman: "ḍha", word: "ఢక్క", wordRoman: "ḍhakka", meaning: "Temple Drum" },
    { letter: "ణ", roman: "ṇa", word: "వీణ", wordRoman: "vīṇa", meaning: "Veena Instrument" },
    { letter: "త", roman: "ta", word: "తెలుగు", wordRoman: "telugu", meaning: "Telugu Language" },
    { letter: "థ", roman: "tha", word: "రథం", wordRoman: "rathaṁ", meaning: "Chariot" },
    { letter: "ద", roman: "da", word: "దీపం", wordRoman: "dīpaṁ", meaning: "Oil Lamp" },
    { letter: "ధ", roman: "dha", word: "ధనుస్సు", wordRoman: "dhanussu", meaning: "Bow" },
    { letter: "న", roman: "na", word: "నెమలి", wordRoman: "nemali", meaning: "Peacock" },
    { letter: "ప", roman: "pa", word: "పండుగ", wordRoman: "paṇḍuga", meaning: "Festival" },
    { letter: "ఫ", roman: "pha", word: "ఫలం", wordRoman: "phalaṁ", meaning: "Fruit" },
    { letter: "బ", roman: "ba", word: "బతుకమ్మ", wordRoman: "batukamma", meaning: "Bathukamma" },
    { letter: "భ", roman: "bha", word: "భవనం", wordRoman: "bhavanaṁ", meaning: "Palace / Mansion" },
    { letter: "మ", roman: "ma", word: "ముగ్గు", wordRoman: "muggu", meaning: "Traditional Rangoli" },
    { letter: "య", roman: "ya", word: "యాత్ర", wordRoman: "yātra", meaning: "Journey / Pilgrimage" },
    { letter: "ర", roman: "ra", word: "రాజమహల్", wordRoman: "rājamahal", meaning: "Royal Palace" },
    { letter: "ల", roman: "la", word: "లత", wordRoman: "lata", meaning: "Creeper / Vine" },
    { letter: "వ", roman: "va", word: "వనం", wordRoman: "vanaṁ", meaning: "Forest / Garden" },
    { letter: "శ", roman: "śa", word: "శంఖం", wordRoman: "śaṅkhaṁ", meaning: "Conch Shell" },
    { letter: "ష", roman: "ṣa", word: "షట్కోణం", wordRoman: "ṣaṭkōṇaṁ", meaning: "Hexagram Star" },
    { letter: "స", roman: "sa", word: "సంక్రాంతి", wordRoman: "saṅkrānti", meaning: "Sankranti Festival" },
    { letter: "హ", roman: "ha", word: "హంస", wordRoman: "haṁsa", meaning: "Swan" },
    { letter: "ళ", roman: "ḷa", word: "తాళం", wordRoman: "tāḷaṁ", meaning: "Rhythm / Lock" },
    { letter: "క్ష", roman: "kṣa", word: "అక్షరం", wordRoman: "akṣaraṁ", meaning: "Letter / Script" },
    { letter: "ఱ", roman: "ṟa", word: "ఱెక్క", wordRoman: "ṟekka", meaning: "Wing" }
  ],
  vocabularyCategories: [
    { id: "all", label: "All Words", telugu: "అన్ని పదాలు" },
    { id: "greetings", label: "Greetings", telugu: "పలకరింపులు" },
    { id: "palaces", label: "Palaces & Heritage", telugu: "కోటలు & వారసత్వం" },
    { id: "muggu", label: "Muggu & Art", telugu: "ముగ్గులు & కళలు" },
    { id: "festivals", label: "Festivals", telugu: "పండుగలు" },
    { id: "food", label: "Cuisine", telugu: "వంటకాలు" },
    { id: "travel", label: "Travel & Numbers", telugu: "ప్రయాణం & అంకెలు" }
  ],
  vocabulary: [
    // Greetings
    { category: "greetings", telugu: "నమస్కారం", roman: "Namaskāram", english: "Hello / Respectful greeting", example: "నమస్కారం! మీరు ఎలా ఉన్నారు?", exampleEn: "Hello! How are you?" },
    { category: "greetings", telugu: "ధన్యవాదాలు", roman: "Dhanyavādālu", english: "Thank you very much", example: "మీ సహాయానికి ధన్యవాదాలు.", exampleEn: "Thank you for your help." },
    { category: "greetings", telugu: "శుభోదయం", roman: "Śubhōdayam", english: "Good morning", example: "అందరికీ శుభోదయం!", exampleEn: "Good morning everyone!" },
    { category: "greetings", telugu: "బాగున్నారా?", roman: "Bāgunnārā?", english: "Are you doing well?", example: "మీరు బాగున్నారా?", exampleEn: "Are you well?" },
    { category: "greetings", telugu: "దయచేసి", roman: "Dayachēsi", english: "Please", example: "దయచేసి లోపలికి రండి.", exampleEn: "Please come inside." },
    { category: "greetings", telugu: "క్షమించండి", roman: "Kṣaminchaṇḍi", english: "Excuse me / Sorry", example: "క్షమించండి, దారి చెప్తారా?", exampleEn: "Excuse me, could you tell me the way?" },
    // Palaces & Heritage
    { category: "palaces", telugu: "రాజభవనం / ప్యాలెస్", roman: "Rājabhavanam", english: "Royal Palace", example: "చౌమహల్లా అందమైన రాజభవనం.", exampleEn: "Chowmahalla is a beautiful royal palace." },
    { category: "palaces", telugu: "కోట", roman: "Kōṭa", english: "Fort / Citadel", example: "గోల్కొండ కోట ఎంతో చారిత్రకమైనది.", exampleEn: "Golconda Fort is very historic." },
    { category: "palaces", telugu: "దేవాలయం / గుడి", roman: "Dēvālayam / Guḍi", english: "Temple", example: "రామప్ప దేవాలయం శిల్పకళ అద్భుతం.", exampleEn: "Ramappa Temple's sculpture art is marvelous." },
    { category: "palaces", telugu: "శిల్పకళ", roman: "Śilpakaḷa", english: "Sculptural Art", example: "లేపాక్షి శిల్పకళ ప్రపంచ ప్రసిద్ధం.", exampleEn: "Lepakshi's sculpture art is world famous." },
    { category: "palaces", telugu: "తోరణం", roman: "Tōraṇam", english: "Festoon / Gateway Arch", example: "కాకతీయ కళా తోరణం తెలంగాణ చిహ్నం.", exampleEn: "Kakatiya Kala Thoranam is the emblem of Telangana." },
    { category: "palaces", telugu: "చరిత్ర", roman: "Charitra", english: "History / Heritage", example: "మన తెలుగు చరిత్ర ఎంతో గొప్పది.", exampleEn: "Our Telugu history is very grand." },
    { category: "palaces", telugu: "వారసత్వం", roman: "Vārasatvam", english: "Cultural Heritage", example: "రామప్ప యునెస్కో వారసత్వ సంపద.", exampleEn: "Ramappa is a UNESCO heritage treasure." },
    { category: "palaces", telugu: "నది", roman: "Nadi", english: "River", example: "కృష్ణా నది తీరంలో అమరావతి ఉంది.", exampleEn: "Amaravati lies on the banks of the Krishna River." },
    // Muggu & Art
    { category: "muggu", telugu: "ముగ్గు", roman: "Muggu", english: "Traditional Rice-Flour Rangoli", example: "సంక్రాంతికి వాకిట్లో అందమైన ముగ్గులు వేస్తారు.", exampleEn: "For Sankranti, beautiful muggus are drawn in courtyards." },
    { category: "muggu", telugu: "చుక్కల ముగ్గు", roman: "Chukkala Muggu", english: "Dot-grid Muggu", example: "ఈ మెలికల చుక్కల ముగ్గు ఎంతో సుందరంగా ఉంది.", exampleEn: "This looped dot-grid muggu looks so lovely." },
    { category: "muggu", telugu: "రథం ముగ్గు", roman: "Ratham Muggu", english: "Chariot Muggu", example: "రథ సప్తమికి రథం ముగ్గు వేయడం ఆనవాయితీ.", exampleEn: "Drawing a chariot muggu on Ratha Saptami is a tradition." },
    { category: "muggu", telugu: "గొబ్బెమ్మ", roman: "Gobbemma", english: "Floral Cow-dung Orb placed in Muggu", example: "ముగ్గు మధ్యలో పసుపు కుంకుమతో గొబ్బెమ్మ పెడతారు.", exampleEn: "A gobbemma with turmeric & kumkuma is placed in the muggu center." },
    { category: "muggu", telugu: "బియ్యం పిండి", roman: "Biyyam Piṇḍi", english: "Rice Flour (used for muggus)", example: "సాంప్రదాయ ముగ్గులను బియ్యం పిండితో వేస్తారు.", exampleEn: "Traditional muggus are drawn using rice flour." },
    { category: "muggu", telugu: "పసుపు - కుంకుమ", roman: "Pasupu - Kuṅkuma", english: "Turmeric & Vermilion", example: "ముగ్గులో పసుపు, కుంకుమ శుభప్రదం.", exampleEn: "Turmeric and vermilion in a muggu are auspicious." },
    { category: "muggu", telugu: "దీపం", roman: "Dīpam", english: "Traditional Oil Lamp", example: "సంధ్యవేళ ముగ్గు దగ్గర దీపం వెలిగిస్తారు.", exampleEn: "At dusk, a lamp is lit beside the muggu." },
    // Festivals
    { category: "festivals", telugu: "సంక్రాంతి", roman: "Saṅkrānti", english: "Harvest Festival (January)", example: "సంక్రాంతి పండుగ మూడు రోజుల వేడుక.", exampleEn: "Sankranti is a three-day festive celebration." },
    { category: "festivals", telugu: "ఉగాది", roman: "Ugādi", english: "Telugu New Year", example: "ఉగాది పచ్చడి షడ్రుచుల సమ్మేళనం.", exampleEn: "Ugadi pachadi is a blend of six tastes." },
    { category: "festivals", telugu: "బతుకమ్మ", roman: "Batukamma", english: "Telangana Flower Festival", example: "బతుకమ్మ బతుకమ్మ ఉయ్యాలో!", exampleEn: "Bathukamma, oh goddess of life!" },
    { category: "festivals", telugu: "బోనాలు", roman: "Bōnālu", english: "Telangana Thanksgiving Festival", example: "హైదరాబాద్‌లో బోనాల వేడుక ఘనంగా జరుగుతుంది.", exampleEn: "Bonalu is celebrated grandly in Hyderabad." },
    { category: "festivals", telugu: "దసరా", roman: "Dasarā", english: "Victory Festival (Navaratri)", example: "దసరా రోజున జమ్మి ఆకు పంచుకుంటారు.", exampleEn: "On Dasara, people exchange jammi leaves." },
    // Food
    { category: "food", telugu: "పులిహోర", roman: "Pulihōra", english: "Tamarind Festive Rice", example: "పండుగలకు పులిహోర తప్పనిసరి.", exampleEn: "Pulihora is a must for festivals." },
    { category: "food", telugu: "గోంగూర పచ్చడి", roman: "Gōṅgūra Pacchaḍi", english: "Sorrel Leaf Chutney (Andhra specialty)", example: "వేడి అన్నంలో గోంగూర పచ్చడి అద్భుతం.", exampleEn: "Gongura chutney with hot rice is amazing." },
    { category: "food", telugu: "పూతరేకులు", roman: "Pūtarēkulu", english: "Paper-thin Jaggery Sweet", example: "ఆత్రేయపురం పూతరేకులు ఎంతో రుచిగా ఉంటాయి.", exampleEn: "Atreyapuram pootharekulu are very delicious." },
    { category: "food", telugu: "బొబ్బట్లు", roman: "Bobbaṭlu", english: "Sweet Stuffed Flatbread", example: "ఉగాదికి నెయ్యితో బొబ్బట్లు వడ్డిస్తారు.", exampleEn: "Bobbatlu with ghee are served for Ugadi." },
    // Travel & Numbers
    { category: "travel", telugu: "దారి ఎటు?", roman: "Dāri eṭu?", english: "Which way is the road?", example: "చార్మినార్‌కు దారి ఎటు?", exampleEn: "Which way to Charminar?" },
    { category: "travel", telugu: "ఎంత దూరం?", roman: "Enta dūram?", english: "How far is it?", example: "ఇక్కడ నుండి అరకు ఎంత దూరం?", exampleEn: "How far is Araku from here?" },
    { category: "travel", telugu: "అందంగా ఉంది", roman: "Andaṅgā undi", english: "It is beautiful", example: "చంద్రగిరి కోట ఎంతో అందంగా ఉంది.", exampleEn: "Chandragiri Fort is very beautiful." },
    { category: "travel", telugu: "ఒకటి (1) - పది (10)", roman: "Okaṭi – Padi", english: "One to Ten", example: "ఒకటి, రెండు, మూడు, నాలుగు, ఐదు...", exampleEn: "One, two, three, four, five..." }
  ],
  numbers: [
    { digit: "1", teluguDigit: "౧", word: "ఒకటి", roman: "Okaṭi" },
    { digit: "2", teluguDigit: "౨", word: "రెండు", roman: "Reṇḍu" },
    { digit: "3", teluguDigit: "౩", word: "మూడు", roman: "Mūḍu" },
    { digit: "4", teluguDigit: "౪", word: "నాలుగు", roman: "Nālugu" },
    { digit: "5", teluguDigit: "౫", word: "ఐదు", roman: "Aidu" },
    { digit: "6", teluguDigit: "౬", word: "ఆరు", roman: "Āru" },
    { digit: "7", teluguDigit: "౭", word: "ఏడు", roman: "Ēḍu" },
    { digit: "8", teluguDigit: "౮", word: "ఎనిమిది", roman: "Enimidi" },
    { digit: "9", teluguDigit: "౯", word: "తొమ్మిది", roman: "Tommidi" },
    { digit: "10", teluguDigit: "౧౦", word: "పది", roman: "Padi" }
  ],
  tracingLetters: [
    { letter: "అ", label: "a (అమ్మ - Mother)" },
    { letter: "ఆ", label: "ā (ఆవు - Cow)" },
    { letter: "ఇ", label: "i (ఇల్లు - House)" },
    { letter: "క", label: "ka (కమలం - Lotus)" },
    { letter: "త", label: "ta (తెలుగు - Telugu)" },
    { letter: "మ", label: "ma (ముగ్గు - Muggu)" },
    { letter: "ర", label: "ra (రథం - Chariot)" },
    { letter: "ద", label: "da (దీపం - Lamp)" },
    { letter: "శ", label: "śa (శంఖం - Conch)" }
  ],
  quizQuestions: [
    {
      prompt: "What does 'నమస్కారం' (Namaskāram) mean?",
      options: ["Hello / Respectful greeting", "Thank you", "Goodbye", "Royal Palace"],
      answer: 0,
      note: "Used respectfully across Andhra Pradesh and Telangana at any time of day."
    },
    {
      prompt: "Which iconic Kakatiya gateway arch is the emblem of Telangana?",
      options: ["Lepakshi Nandi", "Kakatiya Kala Thoranam (Warangal)", "Chandragiri Arch", "Amaravati Stupa"],
      answer: 1,
      note: "Built in the 12th century inside Warangal Fort."
    },
    {
      prompt: "What is the traditional Telugu word for rice-flour doorstep rangoli?",
      options: ["తోరణం (Tōraṇam)", "ముగ్గు (Muggu)", "గోపురం (Gōpuram)", "బొమ్మ (Bomma)"],
      answer: 1,
      note: "Muggus welcome prosperity and feed ants & birds using rice flour."
    },
    {
      prompt: "Which Andhra Pradesh palace near Tirupati served as the Vijayanagara capital?",
      options: ["Falaknuma Palace", "Chandragiri Raja Mahal Palace", "Purani Haveli", "Gadwal Fort"],
      answer: 1,
      note: "Chandragiri Fort houses the grand Raja Mahal and Rani Mahal palaces."
    },
    {
      prompt: "What does 'రాజభవనం' (Rājabhavanam) mean?",
      options: ["Festival", "River", "Royal Palace", "Lotus Flower"],
      answer: 2,
      note: "రాజు (Rāju = King) + భవనం (Bhavanam = Mansion)."
    },
    {
      prompt: "Which Telangana temple is a UNESCO World Heritage Site built with floating bricks?",
      options: ["Tirumala Temple", "Ramappa Temple", "Lepakshi Temple", "Bhadrachalam"],
      answer: 1,
      note: "Ramappa (Rudreshwara) Temple was crafted by the Kakatiya dynasty in 1213 CE."
    },
    {
      prompt: "What is placed at the center of Sankranti muggus with turmeric and vermilion?",
      options: ["గొబ్బెమ్మ (Gobbemma)", "వీణ (Vīṇa)", "పులిహోర (Pulihōra)", "ఓడ (Ōḍa)"],
      answer: 0,
      note: "Gobbemmalu symbolize fertility and festive devotion during Dhanurmasam."
    },
    {
      prompt: "Which phrase asks 'Which way to Charminar?' in Telugu?",
      options: ["చార్మినార్ ఎంత దూరం?", "చార్మినార్‌కు దారి ఎటు?", "మీరు ఎలా ఉన్నారు?", "చార్మినార్ బాగుంది"],
      answer: 1,
      note: "దారి (dāri) means way/road, ఎటు (eṭu) means which direction."
    },
    {
      prompt: "What are the two colors of 'పసుపు - కుంకుమ'?",
      options: ["Blue & White", "Turmeric Yellow & Vermilion Red", "Green & Silver", "Black & Gold"],
      answer: 1,
      note: "Considered auspicious in every Telugu home, muggu, and festival."
    },
    {
      prompt: "What does 'ధన్యవాదాలు' (Dhanyavādālu) mean?",
      options: ["Please", "Sorry", "Thank you", "Good morning"],
      answer: 2,
      note: "The warm polite way to express gratitude in Telugu."
    }
  ],
  dialects: [
    { meaning: "How are you?", telangana: "ఎట్ల ఉన్నవ్? / మంచిగున్నవా?", coastal: "ఎలా ఉన్నారండీ?", rayalaseema: "సక్కగా ఉన్నావా?", uttarandhra: "ఎలా ఉన్నావు?" },
    { meaning: "It is really great!", telangana: "మస్తుగుంది!", coastal: "అదిరిపోయింది!", rayalaseema: "బేష్‌గా ఉంది!", uttarandhra: "భలేగా ఉంది!" },
    { meaning: "Please come here", telangana: "ఇక్కడ రా / రాండ్రి", coastal: "ఇటు రండి", rayalaseema: "ఈడికి రా", uttarandhra: "ఇక్కడికి రా" },
    { meaning: "What happened?", telangana: "ఏమైంది? / ఏం సంగతి?", coastal: "ఏమిటండి విషయం?", rayalaseema: "ఏమి కథ?", uttarandhra: "ఏటి సంగతి?" },
    { meaning: "Home / Village", telangana: "ఊరు / ఇల్లు", coastal: "ఊరు / స్వగ్రామం", rayalaseema: "ఊరు / సీమ", uttarandhra: "ఊరు / ఇల్లు" }
  ],
  literaryGems: [
    { author: "Sri Krishnadevaraya", era: "16th Century • Vijayanagara", quote: "దేశ భాషలందు తెలుగు లెస్స", roman: "Dēśa bhāṣalandu Telugu lessa", meaning: "Among all the languages of the nation, Telugu is the finest." },
    { author: "Vemana (వేమన)", era: "17th Century • Philosopher Poet", quote: "ఉప్పు కప్పురంబు నొక్కపోలిక నుండు", roman: "Uppu kappurambu nokkapōlika nuṇḍu", meaning: "Salt and camphor look alike on the outside, yet taste reveals true worth." },
    { author: "Bammera Pothana (పోతన)", era: "15th Century • Telangana Poet", quote: "పలికెడిది భాగవతమట...", roman: "Palikeḍidi Bhāgavatamaṭa...", meaning: "That which speaks of devotion is the Bhagavatam itself." },
    { author: "Annamacharya (అన్నమయ్య)", era: "15th Century • Rayalaseema", quote: "బ్రహ్మమొక్కటే పరబ్రహ్మమొక్కటే", roman: "Brahmamokkaṭē Parabrahmamokkaṭē", meaning: "All beings share one universal divine spirit." }
  ]
};
