// Complete Traditional Telugu Muggus (Rangoli) Gallery & Interactive Dot-Grid Templates
const MUGGUS_DATA = [
  {
    id: "sankranti-ratham",
    name: "Sankranti Ratham Muggu",
    teluguName: "సంక్రాంతి రథం ముగ్గు",
    roman: "Saṅkrānti Ratham Muggu",
    occasion: "Sankranti & Ratha Saptami",
    difficulty: "Advanced",
    dots: "15 × 15 Dots",
    image: "assets/images/muggu-sankranti-ratham.svg",
    description: "An iconic chariot muggu drawn during Makara Sankranti and Ratha Saptami, symbolizing the Sun God's golden chariot moving northward (Uttarayana). Families traditionally link ratham muggu tails from house to house along the street.",
    materials: ["Biyyam Pindi (Rice flour)", "Pasupu & Kumkuma", "Natural Rangoli Colors", "Clay Diyas"]
  },
  {
    id: "melikala-dots",
    name: "Melikala Chukkala Muggu",
    teluguName: "మెలికల చుక్కల ముగ్గు",
    roman: "Melikala Chukkala Muggu",
    occasion: "Daily Auspicious Morning",
    difficulty: "Intermediate",
    dots: "7 × 7 / 9 × 9 Dots",
    image: "assets/images/muggu-melikala-dots.svg",
    description: "The timeless foundation of Telugu doorstep art! Continuous flowing curved loops weave harmoniously around a symmetrical grid of rice-flour dots (chukkalu), reflecting balance, infinity, and welcoming grace.",
    materials: ["White Rice Flour", "Geru (Red Clay Wash)", "Turmeric & Vermilion dots"]
  },
  {
    id: "lotus-padmam",
    name: "Padmam / Kamala Muggu",
    teluguName: "పద్మం (కమలం) ముగ్గు",
    roman: "Padmam / Kamala Muggu",
    occasion: "Varalakshmi Vratam & Friday Puja",
    difficulty: "Intermediate",
    dots: "8-Petal Radial",
    image: "assets/images/muggu-lotus-padmam.svg",
    description: "The sacred blooming lotus symbolizes purity, serenity, and Goddess Lakshmi's blessings. Petals radiate outward in soft pink, saffron, emerald, and crisp white rice-flour borders.",
    materials: ["Rice Flour", "Rose, Saffron & Green Powder", "Fresh Jasmine Buds"]
  },
  {
    id: "peacock-deepam",
    name: "Nemali & Deepam Muggu",
    teluguName: "నెమలి & దీపం ముగ్గు",
    roman: "Nemali & Dīpam Muggu",
    occasion: "Deepavali & Festive Dusk",
    difficulty: "Advanced",
    dots: "Freehand / 11-Dot Grid",
    image: "assets/images/muggu-deepam-peacock.svg",
    description: "Combining the royal grace of the peacock (Nemali) with the sacred glow of oil lamps (Deepam), this vibrant muggu brings peacock teal, gold, and crimson life to festive courtyards at dusk.",
    materials: ["Peacock Teal & Gold Powders", "White Rice Flour", "Lit Brass Oil Lamp"]
  },
  {
    id: "star-kolam",
    name: "Ashtadala & Shadkona Star Muggu",
    teluguName: "అష్టదళ / షట్కోణ నక్షత్ర ముగ్గు",
    roman: "Aṣṭadala & Ṣaṭkōṇa Muggu",
    occasion: "Ugadi, Puja Room & Festivals",
    difficulty: "Beginner",
    dots: "Symmetrical Geometric",
    image: "assets/images/muggu-star-kolam.svg",
    description: "Sacred intersecting triangles form six-pointed (Shadkona) and eight-pointed (Ashtadala) star mandalas drawn directly at the entrance and puja altar to invite cosmic harmony and focus.",
    materials: ["Pure Rice Flour", "Kaavi Red Border", "Turmeric Gold Accents"]
  },
  {
    id: "gobbemma",
    name: "Gobbemma Sankranti Muggu",
    teluguName: "గొబ్బెమ్మ ముగ్గు",
    roman: "Gobbemma Muggu",
    occasion: "Dhanurmasam & Bhogi / Sankranti",
    difficulty: "Beginner – Intermediate",
    dots: "Circular Mandala",
    image: "assets/images/muggu-gobbemma.svg",
    description: "A joyful centerpiece of Telugu harvest mornings! Young girls gather to sing traditional 'Gobbillo Gobbillo' songs around ornate concentric muggus crowned with flower-studded gobbemmalu.",
    materials: ["Rice Flour", "Marigold & Pumpkin Flowers", "Gobbemmalu", "Pasupu & Kumkuma"]
  },
  {
    id: "sikku-temple",
    name: "Geethala / Sikku Temple Muggu",
    teluguName: "గీతల / మెలికల గుడి ముగ్గు",
    roman: "Gītala / Sikku Muggu",
    occasion: "Temple Courtyards & Daily Ritual",
    difficulty: "Intermediate",
    dots: "5 × 5 Unbroken Loop",
    image: "assets/images/muggu-temple-sikku.svg",
    description: "Drawn with a single unbroken flowing ribbon of rice flour (kudu/sikku), this meditative pattern symbolizes continuity of life and welcomes positive energy across temple stone courtyards.",
    materials: ["Wet or Dry Rice Flour", "Fresh Jasmine Corners", "Kumkuma Dots"]
  }
];

// Built-in interactive SVG dot-grid step patterns for the Muggu Studio
const MUGGU_STUDIO_PATTERNS = [
  {
    id: "lotus-grid",
    name: "Padmam (Lotus)",
    telugu: "పద్మం ముగ్గు",
    gridSize: 7,
    guide: "Connect outer diamond dots first, then bloom curved lotus petals outward from the center dot.",
    svgPaths: [
      "M 200 60 Q 260 120 200 200 Q 140 120 200 60 Z",
      "M 340 200 Q 280 260 200 200 Q 280 140 340 200 Z",
      "M 200 340 Q 140 280 200 200 Q 260 280 200 340 Z",
      "M 60 200 Q 120 140 200 200 Q 120 260 60 200 Z",
      "M 299 101 Q 290 190 200 200 Q 210 110 299 101 Z",
      "M 299 299 Q 210 290 200 200 Q 290 210 299 299 Z",
      "M 101 299 Q 110 210 200 200 Q 190 290 101 299 Z",
      "M 101 101 Q 190 110 200 200 Q 110 190 101 101 Z",
      "M 200 165 A 35 35 0 1 0 200 235 A 35 35 0 1 0 200 165 Z"
    ]
  },
  {
    id: "star-shadkona",
    name: "Shadkona Star",
    telugu: "షట్కోణ ముగ్గు",
    gridSize: 5,
    guide: "Draw two overlapping equilateral triangles to form the auspicious six-pointed star, then frame with petals.",
    svgPaths: [
      "M 200 55 L 325 270 L 75 270 Z",
      "M 200 345 L 75 130 L 325 130 Z",
      "M 200 105 A 95 95 0 1 0 200 295 A 95 95 0 1 0 200 105 Z",
      "M 200 32 L 222 55 L 200 78 L 178 55 Z",
      "M 200 322 L 222 345 L 200 368 L 178 345 Z",
      "M 34 200 L 58 178 L 80 200 L 58 222 Z",
      "M 320 200 L 342 178 L 366 200 L 342 222 Z",
      "M 200 168 A 32 32 0 1 0 200 232 A 32 32 0 1 0 200 168 Z"
    ]
  },
  {
    id: "melikala-braid",
    name: "Melikala Loop",
    telugu: "మెలికల చుక్కల ముగ్గు",
    gridSize: 5,
    guide: "Trace continuous infinite loops weaving around the 5×5 dot matrix without lifting your chalk.",
    svgPaths: [
      "M 110 110 C 110 40, 290 40, 290 110 C 360 110, 360 290, 290 290 C 290 360, 110 360, 110 290 C 40 290, 40 110, 110 110 Z",
      "M 200 50 C 260 120, 260 280, 200 350 C 140 280, 140 120, 200 50 Z",
      "M 50 200 C 120 140, 280 140, 350 200 C 280 260, 120 260, 50 200 Z",
      "M 200 110 C 245 110, 290 155, 290 200 C 290 245, 245 290, 200 290 C 155 290, 110 245, 110 200 C 110 155, 155 110, 200 110 Z"
    ]
  },
  {
    id: "deepam-muggu",
    name: "Deepam (Lamp)",
    telugu: "దీపం ముగ్గు",
    gridSize: 7,
    guide: "Place four symmetrical oil lamps facing the cardinal directions around a central kumkuma circle.",
    svgPaths: [
      "M 160 100 Q 200 155 240 100 Q 200 115 160 100 Z",
      "M 200 52 Q 218 78 200 100 Q 182 78 200 52 Z",
      "M 160 300 Q 200 245 240 300 Q 200 285 160 300 Z",
      "M 200 348 Q 218 322 200 300 Q 182 322 200 348 Z",
      "M 100 160 Q 155 200 100 240 Q 115 200 100 160 Z",
      "M 52 200 Q 78 182 100 200 Q 78 218 52 200 Z",
      "M 300 160 Q 245 200 300 240 Q 285 200 300 160 Z",
      "M 348 200 Q 322 182 300 200 Q 322 218 348 200 Z",
      "M 200 148 A 52 52 0 1 0 200 252 A 52 52 0 1 0 200 148 Z",
      "M 200 175 L 225 200 L 200 225 L 175 200 Z"
    ]
  }
];
