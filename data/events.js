// Major Telugu Festivals, Cultural Events & Living Traditions
const EVENTS_DATA = [
  {
    id: "sankranti-event",
    name: "Makara Sankranti (Pedda Panduga)",
    teluguName: "మకర సంక్రాంతి (పెద్ద పండుగ)",
    when: "January (Bhogi • Sankranti • Kanuma)",
    region: "All Regions",
    image: "assets/images/event-sankranti-muggu.jpg",
    description: "The grandest harvest celebration of Telugu homes! Courtyards bloom with colorful Ratham and Chukkala Muggus crowned with Gobbemmalu, Bhogi bonfires, Haridasu hymns, Gangireddu performances, and soaring kites.",
    highlights: ["Bhogi Bonfires & Regu Pallu", "Morning Muggulu Competitions", "Haridasu & Gangireddu", "Ariselu & Sakinalu Feasts"]
  },
  {
    id: "bathukamma-event",
    name: "Bathukamma Floral Festival",
    teluguName: "బతుకమ్మ పండుగ",
    when: "September – October (9 Days)",
    region: "Telangana",
    image: "assets/images/culture-bathukamma.jpg",
    description: "A joyful nine-day celebration honoring Goddess Gauri and nature. Families gather seasonal wild blossoms like Tangedu, Gunugu, and Bantipoolu to sculpt vibrant floral towers and sing circular folk songs.",
    highlights: ["Saddula Bathukamma Finale", "Tangedu & Gunugu Flowers", "Circular Folk Dancing", "Lake Immersion Ceremony"]
  },
  {
    id: "bonalu-event",
    name: "Bonalu Thanksgiving Festival",
    teluguName: "బోనాల జాతర",
    when: "July – August (Ashadam)",
    region: "Telangana",
    image: "assets/images/culture-bonalu.jpg",
    description: "Hyderabad, Golconda, and Secunderabad come alive with drums, rhythmic Potharaju processions, and women carrying beautifully decorated brass pots of sacred cooked rice ('Bonam') to Goddess Mahankali.",
    highlights: ["Golconda & Lashkar Bonalu", "Rangam Oracle Tradition", "Potharaju Drums & Dance", "Decorated Neem-Leaf Pots"]
  },
  {
    id: "ugadi-event",
    name: "Ugadi — Telugu New Year",
    teluguName: "ఉగాది (తెలుగు సంవత్సరాది)",
    when: "March – April (Chaitra Masam)",
    region: "All Regions",
    image: "assets/images/food-ugadi-pachadi.jpg",
    description: "Homes hang fresh green mango-leaf thoranams at every doorway, recite the annual almanac (Panchanga Sravanam), savor six-taste Ugadi Pachadi, and host soulful Kavi Sammelanams celebrating Telugu poetry.",
    highlights: ["Mango-Leaf Thoranams", "Ugadi Pachadi (6 Tastes)", "Panchanga Sravanam", "Kavi Sammelanam Poetry"]
  },
  {
    id: "brahmotsavam-event",
    name: "Tirumala Srivari Brahmotsavam",
    teluguName: "తిరుమల శ్రీవారి బ్రహ్మోత్సవాలు",
    when: "September – October (9 Days)",
    region: "Rayalaseema (Andhra Pradesh)",
    image: "assets/images/tirumala-temple.jpg",
    description: "One of the world's most iconic spiritual festivals atop the sacred Seven Hills, featuring grand Garuda Vahanam processions, classical Nadhaswaram music, Annamacharya sankeertanas, and radiant flower decorations.",
    highlights: ["Garuda Seva Procession", "Chakra Snanam Finale", "Annamayya Devotional Music", "Golden Chariot Darshan"]
  }
];

// Additional Verified Cultural Arts & Craft Cards
const CULTURAL_HIGHLIGHTS = [
  {
    id: "kuchipudi",
    category: "Classical Dance",
    title: "Kuchipudi Classical Dance",
    teluguTitle: "కూచిపూడి నాట్యం",
    image: "assets/images/culture-kuchipudi.jpg",
    description: "Originated in Krishna district, blending expressive abhinaya, brisk footwork on brass plates (Tarangam), and dramatic storytelling rooted in Telugu temple traditions.",
    tags: ["Andhra & Telangana", "Classical Dance", "Tarangam"]
  },
  {
    id: "kalamkari",
    category: "Traditional Painting",
    title: "Srikalahasti & Machilipatnam Kalamkari",
    teluguTitle: "కలంకారీ చిత్రకళ",
    image: "assets/images/culture-kalamkari.jpg",
    description: "Centuries-old pen-drawn and block-printed cotton textile art using organic vegetable dyes to illustrate epics, peacocks, and Tree of Life motifs.",
    tags: ["Natural Dyes", "GI Tagged", "Hand-Painted"]
  },
  {
    id: "pochampally",
    category: "Handloom Heritage",
    title: "Pochampally Ikat Weaves",
    teluguTitle: "పోచంపల్లి ఇక్కత్ పట్టు",
    image: "assets/images/culture-pochampally-ikat.jpg",
    description: "Precision resist-dyed geometric silk and cotton textiles woven in Bhoodan Pochampally—celebrated globally as India's UNWTO Best Tourism Village heritage craft.",
    tags: ["Telangana", "UNESCO / UNWTO", "Handloom Silk"]
  },
  {
    id: "kondapalli",
    category: "Wooden Toy Craft",
    title: "Kondapalli & Etikoppaka Toys",
    teluguTitle: "కొండపల్లి & ఏటికొప్పాక బొమ్మలు",
    image: "assets/images/culture-kondapalli-toys.jpg",
    description: "Vibrant handcrafted softwood figurines depicting Dashavatara, Ambari elephants, and Sankranti village scenes painted with natural lacquer and vegetable pigments.",
    tags: ["GI Tagged Craft", "Tella Poniki Wood", "Eco-Friendly"]
  },
  {
    id: "veena",
    category: "Classical Music",
    title: "Saraswati Veena & Carnatic Heritage",
    teluguTitle: "సరస్వతీ వీణ & కర్ణాటక సంగీతం",
    image: "assets/images/history-veena.jpg",
    description: "Telugu is called the 'Italian of the East' for its vowel-ending musical sweetness—the primary lyrical language of Carnatic giants Tyagaraja, Annamacharya, Kshetrayya, and Ramadasu.",
    tags: ["Italian of the East", "Carnatic Kritis", "Bobbili Veena"]
  }
];
